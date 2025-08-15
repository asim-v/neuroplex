// edges.js — aristas, mielina e integridad
export function addEdge(G, a, b) {
  const exists = G.state.edges.find(e => e.a === a && e.b === b);
  if (exists) return false;

  const baseCost = 24;
  const discount = (a.type === "ACh" ? 0.2 : 0);
  const cost = Math.max(8, Math.round(baseCost * (1 - discount)));
  if (G.glia.atp < cost) return false;

  G.glia.atp -= cost;
  const e = G.makeEdge(a, b);
  G.state.edges.push(e);
  G.state.score += 4;
  return true;
}

export function nearEdge(G, x, y) {
  let best = null, bestD = 9999;
  for (const e of G.state.edges) {
    const d = G.pointSegDist(x, y, e.a.x, e.a.y, e.b.x, e.b.y);
    if (d < bestD) { bestD = d; best = e; }
  }
  return { edge: best, dist: bestD };
}

export function myelinateAtPosition(G, x, y, dt) {
  const obj = nearEdge(G, x, y);
  const edge = obj.edge, dist = obj.dist;
  if (!edge || dist > 14) return false;

  const rate = 0.4;
  const atpRate = 14;
  if (G.glia.atp <= 0) return false;

  const dmy = Math.min(rate * dt, 1 - edge.myelin);
  const cost = atpRate * dt;
  if (G.glia.atp < cost) return false;

  edge.myelin = G.clamp(edge.myelin + dmy, 0, 1);
  edge.pulseSpeed = 0.6 + 1.2 * edge.myelin;
  G.glia.atp -= cost;
  G.state.score += dmy * 6;
  return true;
}

export function networkIntegrity(G) {
  let s = 0;
  for (const e of G.state.edges) {
    s += Math.max(0, e.w) * (1 + e.myelin);
    if (e.a.type === "5HT" || e.b.type === "5HT") s += 0.05;
  }
  return s;
}
