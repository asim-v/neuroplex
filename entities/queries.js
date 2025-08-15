// entities/queries.js
import { CONST } from "../core/const.js";
import { pointSegDist } from "../core/utils.js";

export function nearestNeuron(G, x, y, tol, aliveOnly = true) {
  const list = G.state?.neurons || [];
  let best = null, bestD = tol || 1e9;
  for (let i = 0, n = list.length; i < n; i++) {
    const m = list[i];
    if (aliveOnly && !m.alive) continue;
    const d = Math.hypot(x - m.x, y - m.y);
    if (d < bestD) { bestD = d; best = m; }
  }
  return best;
}

export function compatScore(G, a, b) {
  if (!a || !b || a.id === b.id) return { ok: false, reason: "self" };

  const dx = a.x - b.x, dy = a.y - b.y;
  const max2 = CONST.MAX_EDGE_LEN * CONST.MAX_EDGE_LEN;
  if (dx * dx + dy * dy > max2) return { ok: false, reason: "distance" };

  const edges = G.state?.edges || [];
  let outDeg = 0;
  for (let i = 0; i < edges.length; i++) if (edges[i].a === a) outDeg++;
  if (outDeg >= CONST.OUTDEG_LIMIT) return { ok: false, reason: "degree" };

  // base
  let score = 1.0;
  if (a.type === "ACh") score += 0.2;
  if (a.type === "GABA" && b.type === "GABA") score -= 0.2;
  if (a.type === "DA") score += 0.1;

  // ponderación por par (si existe)
  if (G.Combos?.pairWeight) score *= G.Combos.pairWeight(a.type, b.type);

  return { ok: score > 0.4, reason: "ok", score };
}

export function nearEdge(G, x, y) {
  const edges = G.state?.edges || [];
  let best = null, bestD = 1e9;
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    const d = pointSegDist(x, y, e.a.x, e.a.y, e.b.x, e.b.y);
    if (d < bestD) { bestD = d; best = e; }
  }
  return { edge: best, dist: bestD };
}

export function attachQueries(G) {
  G.nearestNeuron = (x,y,tol,aliveOnly=true) => nearestNeuron(G, x,y,tol,aliveOnly);
  G.compatScore   = (a,b) => compatScore(G, a,b);
  G.nearEdge      = (x,y) => nearEdge(G, x,y);
}
