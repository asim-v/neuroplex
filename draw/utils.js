// draw/utils.js
export const FONT_BADGE = "11px system-ui, -apple-system, Segoe UI, Roboto";
export const FONT_LABEL = "12px system-ui, -apple-system, Segoe UI, Roboto";

// Devuelve el color por tipo, con fallback
export function typeColor(G, t) {
  return (G.typeColor && G.typeColor[t]) || "#7dd3fc";
}

// Cachea gradiente por (r, x|0, y|0)
export function ensureNeuronGradient(G, n) {
  const { ctx } = G;
  const r = n.r || 10;
  const kx = n.x | 0, ky = n.y | 0;
  const key = r + "|" + kx + "|" + ky;
  if (n._grad && n._gradKey === key) return n._grad;

  const g = ctx.createRadialGradient(kx, ky, 2, kx, ky, r);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(1, typeColor(G, n.type));
  n._grad = g;
  n._gradKey = key;
  return g;
}

// Redondeado simple para badges
export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ¿está resaltada (iluminada) esta neurona?
export function isHighlighted(G, id) {
  const S = G._highlightSet;
  return !!(S && id && S.has(id));
}

// Alpha del halo según distancia a la glía
export function haloAlphaByDistance(G, x, y, aMin = 0.16, aMax = 0.34) {
  const dG = Math.hypot(G.glia.x - x, G.glia.y - y);
  // más cerca → más alpha; atenuamos a partir de ~90px
  const t = Math.max(0, Math.min(1, 1 - dG / 90));
  return aMin + (aMax - aMin) * (t * t);
}
