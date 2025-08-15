// spawn.js — spawns y oleadas
export function spawnATP(G, x, y) {
  const { makeATP, randRange } = G;
  G.state.atpOrbs.push(
    makeATP(
      x !== undefined ? x : randRange(40, G.W - 40),
      y !== undefined ? y : randRange(40, G.H - 40)
    )
  );
}

export function spawnEnemyAt(G, x, y, type, hpAdd = 0, spdMul = 1) {
  const e = G.makeEnemy(x, y, type);
  e.hp += hpAdd;
  e.speed *= spdMul;
  G.state.enemies.push(e);
}

function randomEdgePoint(G, side) {
  const { randRange, W, H } = G;
  if (side === "left")   return { x: -20,  y: randRange(0, H) };
  if (side === "right")  return { x: W+20, y: randRange(0, H) };
  if (side === "top")    return { x: randRange(0, W), y: -20 };
  return { x: G.randRange(0, W), y: H + 20 };
}

// spawn.js — spawns y oleadas
export function scheduleWave(G, wave) {
  const sidesAll = ["left", "right", "top", "bottom"];

  // Más clústeres (ligero aumento con wave)
  const clusters = Math.min(2 + Math.floor(wave / 2), 7);

  const chosen = Array.from({ length: clusters }, () => sidesAll[(G.rand() * sidesAll.length) | 0]);

  const events = [];
  let t = 0;
  for (const side of chosen) {
    const { x, y } = randomEdgePoint(G, side);

    // MÁS enemigos por clúster
    const count = 10 + wave * 6;            // antes: 3 + wave * 2
    const spdMul = 1 + wave * 0.06;        // ligerísimo boost
    const hpAdd = Math.floor(wave * 2.5);  // brutes crecerán con wave

    for (let k = 0; k < count; k++) {
      const dt = (k / count) * 2.6;
      const ox = x + G.randRange(-60, 60);
      const oy = y + G.randRange(-60, 60);

      // 85% kamikaze, 15% brute
      const roll = G.rand();
      const type = roll < 0.85 ? "kamikaze" : "brute";

      events.push({ t: t + dt, x: ox, y: oy, type, hpAdd, spdMul });
    }
    t += 2.2;
  }
  events.sort((a, b) => a.t - b.t);
  return events;
}
