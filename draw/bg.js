// draw/bg.js
import { CONST } from "../core/const.js";

export function drawBG(G) {
  const { ctx, W, H } = G;
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = "#0f1b3d";
  ctx.lineWidth = 1;
  const step = CONST.GRID_STEP;

  for (let x = 0; x < W; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();
}
