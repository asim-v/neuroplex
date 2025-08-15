// core/utils.js
let _seed = 20250814; // reproducible; puedes exponer setter

export function setSeed(s) { _seed = (s | 0) || 0; }
export function rand() {
  _seed = (_seed * 1664525 + 1013904223) | 0;
  return (_seed >>> 0) / 4294967296;
}
export function randRange(a, b) { return a + (b - a) * rand(); }
export function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }

// distancia punto-segmento (para hover en edges)
export function pointSegDist(px, py, x1, y1, x2, y2) {
  const A = px - x1, B = py - y1, C = x2 - x1, D = y2 - y1;
  const dot = A * C + B * D, len = C * C + D * D;
  let t = len ? dot / len : 0;
  t = t < 0 ? 0 : (t > 1 ? 1 : t);
  const xx = x1 + t * C, yy = y1 + t * D;
  return Math.hypot(px - xx, py - yy);
}

// UUID v4 (RFC 4122) – polyfill seguro
export function uuid() {
  const bytes = (typeof crypto !== "undefined" && crypto.getRandomValues)
    ? crypto.getRandomValues(new Uint8Array(16))
    : Uint8Array.from({ length: 16 }, () => (Math.random() * 256) | 0);

  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant

  const hex = Array.from(bytes, b => b.toString(16).padStart(2,"0"));
  return (
    hex.slice(0,4).join("") + "-" +
    hex.slice(4,6).join("") + "-" +
    hex.slice(6,8).join("") + "-" +
    hex.slice(8,10).join("") + "-" +
    hex.slice(10,16).join("")
  );
}

// Inyector para compatibilidad con window.G
export function attachUtils(G) {
  G.rand = rand;
  G.randRange = randRange;
  G.clamp = clamp;
  G.pointSegDist = pointSegDist;
  G.setSeed = setSeed;
}
