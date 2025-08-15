// core/abilities.js
// Uso de habilidades y autoconnección
export function tryUseAbility(G, slot) {
  const a = G.abilities[slot];
  if (!a) return false;
  if (G.state.cds[slot] > 0) return false;
  const ok = a.use.call(a);
  if (ok) {
    G.state.cds[slot] = a.cd;
    G.state.effects.push({ type: "ring", x: G.glia.x, y: G.glia.y, t: 0 });
  }
  return ok;
}

// Conecta las dos neuronas iluminadas por cercanía (radio ≈ halo visual)
// Fallback: ancla cercana + mejor compatible (como antes), pero con radio 90.
export function autoConnectHighlightedPair(G, radius = 90) {
  const gx = G.glia.x, gy = G.glia.y;
  const neurons = G.state.neurons;

  // 1) Candidatas cercanas a la glía (coincide con dG < 90 del halo)
  const near = [];
  for (const n of neurons) {
    if (!n.alive) continue;
    const d = Math.hypot(gx - n.x, gy - n.y);
    if (d <= radius) near.push({ n, d });
  }

  // Caso A: hay al menos 2 “iluminadas” → conecta las dos más cercanas
  if (near.length >= 2) {
    near.sort((a, b) => a.d - b.d);
    const a = near[0].n;
    const b = near[1].n;
    const { ok } = G.compatScore(a, b);
    if (ok) {
      const added = G.Systems.addEdge(a, b);
      if (added) G.state.effects.push({ type: "ring", x: gx, y: gy, t: 0 });
      return added;
    }
    // si no son compatibles, intenta la más cercana + mejor compatible
  }

  // Caso B (fallback): ancla más cercana dentro del radio + su mejor pareja
  let anchor = null, bestD = Infinity;
  for (const n of neurons) {
    if (!n.alive) continue;
    const d = Math.hypot(gx - n.x, gy - n.y);
    if (d <= radius && d < bestD) { bestD = d; anchor = n; }
  }
  if (!anchor) return false;

  let best = null, bestScore = -1;
  for (const n of neurons) {
    if (!n.alive || n === anchor) continue;
    const { ok, score } = G.compatScore(anchor, n);
    if (!ok) continue;
    if (score > bestScore) { bestScore = score; best = n; }
  }
  if (!best) return false;

  const added = G.Systems.addEdge(anchor, best);
  if (added) G.state.effects.push({ type: "ring", x: gx, y: gy, t: 0 });
  return added;
}
