// combat.js — corredores, enemigos, aliados y zonas (kamikaze + brute)
import { spawnATP } from "./spawn.js";

/**
 * Daño de “corredor” al pasar cerca de aristas + pulso viajero.
 * Mantiene compatibilidad con efectos de myelin, signo (GABA) y DA→ATP.
 */
export function corridorEffects(G, enemy, dt) {
  let slow = 0;
  let extraATP = 0;
  const pow = G.netPowerMul || 1;

  for (const ed of G.state.edges) {
    const rad = 10 + ed.myelin * 14;
    const d = G.pointSegDist(enemy.x, enemy.y, ed.a.x, ed.a.y, ed.b.x, ed.b.y);
    if (d < rad) {
      const strength = Math.max(0, ed.w) * (0.4 + ed.myelin);
      enemy.hp -= (6 * strength * dt) * pow;
      if (ed.sign < 0) slow += 0.18 * (0.5 + ed.myelin);
    }

    // pulso viajero
    ed.pulseT += ed.pulseSpeed * dt * 0.25;
    if (ed.pulseT > 1) ed.pulseT -= 1;
    const px = ed.a.x + (ed.b.x - ed.a.x) * ed.pulseT; // ← FIX: usar ed, no e
    const py = ed.a.y + (ed.b.y - ed.a.y) * ed.pulseT; // ← FIX: usar ed, no e
    const pd = Math.hypot(enemy.x - px, enemy.y - py);
    if (pd < 12 + ed.myelin * 6) {
      const hit = 14 * (0.7 + ed.myelin) * (ed.sign > 0 ? 1.0 : 0.6);
      enemy.hp -= (hit * dt) * pow;
      if (ed.a.type === "DA") extraATP += 2 * dt;
    }
  }
  return { slow: Math.min(0.6, slow), extraATP };
}

function nearestStructure(G, x, y) {
  let best = null, bestD = 9999;
  for (const n of G.state.neurons) {
    if (!n.alive) continue;
    const d = Math.hypot(x - n.x, y - n.y);
    if (d < bestD) { bestD = d; best = n; }
  }
  const dg = Math.hypot(x - G.glia.x, y - G.glia.y);
  if (dg < bestD) { best = G.glia; bestD = dg; }
  return best;
}

/**
 * Enemigos:
 * - kamikaze: daño burst al chocar con glía/neurona y se autodestruye.
 * - brute (y otros): mantienen daño continuo por contacto y HP real.
 */
export function updateEnemies(G, dt) {
  const { glia } = G;

  for (const e of G.state.enemies) {
    // target = estructura más cercana (neurona viva o glía)
    const target = nearestStructure(G, e.x, e.y) || { x: G.W / 2, y: G.H / 2 };
    const dx = target.x - e.x, dy = target.y - e.y;
    const d = Math.hypot(dx, dy) || 1;

    // efectos de corredor (daño de red + slow)
    const eff = corridorEffects(G, e, dt);
    const slowMul = e._slowTag && e._slowTag > 0 ? 0.85 : 1.0;
    if (e._slowTag) e._slowTag = Math.max(0, e._slowTag - dt);

    let spd = e.speed * (1 - eff.slow) * slowMul;
    e.x += (dx / d) * spd * dt;
    e.y += (dy / d) * spd * dt;

    if (eff.extraATP > 0) glia.atp = Math.min(glia.atpMax, glia.atp + eff.extraATP);

    // anillos (fx): borde de expansión hace daño
    for (const fx of G.state.effects) {
      if (fx.type !== "ring") continue;
      // no dañar tipos ignorados (p.ej. kamikaze por kamikaze)
      if (fx.ignoreEnemyTypes && fx.ignoreEnemyTypes.includes(e.type)) continue;
      const r = fx.t * 220;
      const dd = Math.hypot(e.x - fx.x, e.y - fx.y);
      if (dd < r + 8 && dd > r - 6) e.hp -= 24;
    }

    // --- Colisión con neuronas
    const nn = G.nearestNeuron(e.x, e.y, 22);
    if (nn && nn.alive && Math.hypot(e.x - nn.x, e.y - nn.y) < nn.r + 8) {
      if (e.type === "kamikaze") {
        // daño instantáneo + autodestrucción
        const burst = e.kdmgNeuron != null ? e.kdmgNeuron : 36;
        nn.hp = Math.max(0, nn.hp - burst);
        e.hp = 0;

        // empujón visual + fx
        e.x += (e.x - nn.x) * 0.8;
        e.y += (e.y - nn.y) * 0.8;
        G.state.effects.push({
          type: "ring",
          x: e.x,
          y: e.y,
          t: 0,
          ignoreEnemyTypes: ["kamikaze"],
        });

        // muerte de neurona → limpia aristas + castiga brain + suelta ATP
        if (nn.hp <= 0 && nn.alive) {
          nn.alive = false;
          for (let i = G.state.edges.length - 1; i >= 0; i--) {
            const ed = G.state.edges[i];
            if (ed.a === nn || ed.b === nn) G.state.edges.splice(i, 1);
          }
          G.brain.hp = Math.max(0, G.brain.hp - 8);
          spawnATP(G, nn.x, nn.y);
        }
      } else {
        // contacto continuo (comportamiento previo)
        nn.hp = Math.max(0, nn.hp - 16 * dt);
        if (nn.hp <= 0 && nn.alive) {
          nn.alive = false;
          for (let i = G.state.edges.length - 1; i >= 0; i--) {
            const ed = G.state.edges[i];
            if (ed.a === nn || ed.b === nn) G.state.edges.splice(i, 1);
          }
          G.brain.hp = Math.max(0, G.brain.hp - 8);
          spawnATP(G, nn.x, nn.y);
        }
        e.x += (e.x - nn.x) * 0.5;
        e.y += (e.y - nn.y) * 0.5;
      }
    }

    // --- Colisión con glía
    const dg2 = Math.hypot(e.x - glia.x, e.y - glia.y);
    if (dg2 < glia.drawR + e.r) {
      if (e.type === "kamikaze") {
        const burstG = e.kdmgGlia != null ? e.kdmgGlia : 22;
        glia.hp = Math.max(0, glia.hp - burstG);
        glia.hurt = 0.35;
        G.state.effects.push({
          type: "ring",
          x: e.x,
          y: e.y,
          t: 0,
          ignoreEnemyTypes: ["kamikaze"],
        });
        e.hp = 0; // autodestrucción
      } else {
        glia.hp = Math.max(0, glia.hp - 18 * dt);
        glia.hurt = 0.3;
        e.x += (e.x - glia.x) * 0.8;
        e.y += (e.y - glia.y) * 0.8;
      }
    }
  }

  // --- limpiar enemigos muertos/fuera
  for (let i = G.state.enemies.length - 1; i >= 0; i--) {
    const E = G.state.enemies[i];
    if (E.hp <= 0 || E.x < -60 || E.x > G.W + 60 || E.y < -60 || E.y > G.H + 60) {
      if (E.hp <= 0) { G.state.score += 5; spawnATP(G, E.x, E.y); }
      G.state.enemies.splice(i, 1);
    }
  }
}

export function updateFriends(G, dt) {
  const F = G.state.friends, E = G.state.enemies;
  for (let i = F.length - 1; i >= 0; i--) {
    const a = F[i];
    a.life -= dt;
    if (a.life <= 0) { F.splice(i, 1); continue; }

    // persigue enemigo más cercano
    let best = null, bestD = 9999;
    for (const e of E) {
      const d = Math.hypot(a.x - e.x, a.y - e.y);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (best) {
      const dx = best.x - a.x, dy = best.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      a.x += (dx / d) * a.speed * dt;
      a.y += (dy / d) * a.speed * dt;
      if (d < a.r + best.r + 2) best.hp -= a.dmg * dt;
    }
  }
}

export function updateZones(G, dt) {
  const Z = G.state.zones;
  for (let i = Z.length - 1; i >= 0; i--) {
    const z = Z[i];
    z.life -= dt;
    if (z.life <= 0) { Z.splice(i, 1); continue; }

    if (z.type === "oligo") {
      for (const e of G.state.edges) {
        const d = G.pointSegDist(z.x, z.y, e.a.x, e.a.y, e.b.x, e.b.y);
        if (d < z.r) {
          e.myelin = Math.min(1, e.myelin + 0.08 * dt);
          e.pulseSpeed = 0.6 + 1.2 * e.myelin;
        }
      }
    } else if (z.type === "astro") {
      for (const n of G.state.neurons) {
        if (!n.alive) continue;
        const d = Math.hypot(z.x - n.x, z.y - n.y);
        if (d < z.r) n.hp = Math.min(n.hpMax, n.hp + 12 * dt);
      }
      z.tick = (z.tick || 0) + dt;
      if (z.tick > 1.2) {
        z.tick = 0;
        spawnATP(
          G,
          z.x + G.randRange(-z.r * 0.6, z.r * 0.6),
          z.y + G.randRange(-z.r * 0.6, z.r * 0.6)
        );
      }
    }
  }
}
