// draw/atp.js
export function drawATP(G, o) {
  const { ctx } = G;
  ctx.beginPath();
  ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(253,224,71,0.9)";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(o.x, o.y, o.r + 3, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.15)";
  ctx.stroke();
}
