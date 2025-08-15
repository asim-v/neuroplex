// draw/enemy.js
import { CONST } from "../core/const.js";

export function drawEnemy(G, e) {
  const { ctx } = G;
  // Wobble escalar por tipo
  const wobbleS = (e.wobbleMul != null ? e.wobbleMul : 1.0);
  e.phase += CONST.ENEMY_WOBBLE * wobbleS;
  const wob = wobbleS * (2 + Math.sin(e.phase) * 1.5);
  const r = e.r + wob;

  ctx.save();

  if (e.type === "kamikaze") {
    // Dardo/triángulo apuntando al movimiento (aprox usando glía como dirección)
    const dx = (G.glia.x - e.x), dy = (G.glia.y - e.y);
    const ang = Math.atan2(dy, dx);
    const L = Math.max(10, r + 6);
    const W = Math.max(6, r * 0.8);

    ctx.translate(e.x, e.y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(L, 0);
    ctx.lineTo(-L * 0.5, W);
    ctx.lineTo(-L * 0.5, -W);
    ctx.closePath();
    ctx.fillStyle = "rgba(244,63,94,0.95)"; // rojo
    ctx.fill();

    ctx.restore();
    return;
  }

  // Brute / genéricos: círculo con radios
  ctx.beginPath();
  ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
  ctx.fillStyle = (e.type === "brute") ? "#a78bfa" : "#fb7185"; // brute morado, generic rosa
  ctx.globalAlpha = 0.9;
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + e.phase * 0.3;
    const dx2 = Math.cos(a) * (r + 6);
    const dy2 = Math.sin(a) * (r + 6);
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(e.x + dx2, e.y + dy2);
    ctx.stroke();
  }
  ctx.restore();
}
