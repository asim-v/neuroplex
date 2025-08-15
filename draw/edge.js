// draw/edge.js
export function drawEdge(G, e) {
  const { ctx } = G;

  // línea base
  ctx.beginPath();
  ctx.moveTo(e.a.x, e.a.y);
  ctx.lineTo(e.b.x, e.b.y);
  const alpha = 0.25 + 0.35 * Math.max(0, e.w) / 2 + 0.3 * e.myelin;
  ctx.strokeStyle = `rgba(236,72,153,${alpha})`;
  ctx.lineWidth = 2 + e.myelin * 3;
  ctx.stroke();

  // halo grueso (myelina)
  ctx.save();
  ctx.globalAlpha = 0.06 + e.myelin * 0.06;
  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 10 + e.myelin * 14;
  ctx.beginPath();
  ctx.moveTo(e.a.x, e.a.y);
  ctx.lineTo(e.b.x, e.b.y);
  ctx.stroke();
  ctx.restore();

  // pulso viajero
  const t = e.pulseT;
  const px = e.a.x + (e.b.x - e.a.x) * t;
  const py = e.a.y + (e.b.y - e.a.y) * t;
  ctx.beginPath();
  ctx.arc(px, py, 3 + e.myelin * 2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(125,211,252,0.9)";
  ctx.fill();
}
