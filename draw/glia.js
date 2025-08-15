// draw/glia.js
export function drawGlia(G) {
  const { ctx, glia } = G;
  const x = glia.x, y = glia.y;
  const baseR = 10;
  const growth = 12 * (glia.atp / glia.atpMax);
  const r = baseR + growth;
  glia.drawR = r;

  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);

  const inner = glia.hp < 35 ? 0.7 : 0.9;
  const bright = glia.hp < 50 ? 0.75 : 1.0;
  const g = ctx.createRadialGradient(x|0, y|0, 2, x|0, y|0, r);
  g.addColorStop(0, `rgba(255,255,255,${inner})`);
  g.addColorStop(1, "#34d399");

  ctx.fillStyle = g;
  ctx.globalAlpha = bright;
  ctx.fill();
  ctx.globalAlpha = 1;

  const ring = glia.hurt > 0 ? "rgba(239,68,68,0.8)" : "rgba(52,211,153,0.6)";
  ctx.beginPath();
  ctx.arc(x, y, r + 2, 0, Math.PI * 2);
  ctx.strokeStyle = ring;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}
