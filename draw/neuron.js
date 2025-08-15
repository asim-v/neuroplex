// draw/neuron.js
import { FONT_BADGE, FONT_LABEL, ensureNeuronGradient, isHighlighted, haloAlphaByDistance, roundRectPath, typeColor } from "./utils.js";

export function drawNeuron(G, n) {
  const { ctx } = G;
  if (!n.alive) return;

  const x = n.x, y = n.y, r = n.r || 10;
  ctx.save();

  // --- Halo de selección: SOLO si está en el par resaltado
  if (isHighlighted(G, n.id)) {
    const alpha = haloAlphaByDistance(G, x, y);
    ctx.beginPath();
    ctx.arc(x, y, r + 10, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(125,211,252,${alpha})`;
    ctx.lineWidth = 6;
    ctx.stroke();
  }

  // --- Glow base + soma
  ctx.shadowColor = "rgba(0,0,0,0.25)";
  ctx.shadowBlur = 6;
  const grad = ensureNeuronGradient(G, n);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.95;
  ctx.fill();
  ctx.globalAlpha = 1.0;

  // --- Contorno tenue
  ctx.beginPath();
  ctx.arc(x, y, r + 1, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // --- Anillo de HP dinámico
  const hpRatio = (n.hp && n.hpMax) ? (n.hp / n.hpMax) : 1;
  const hpClamped = Math.max(0, Math.min(1, hpRatio));
  const hpColor =
    hpClamped > 0.66 ? "rgba(16,185,129,0.95)" :
    hpClamped > 0.33 ? "rgba(234,179,8,0.95)" :
                       "rgba(239,68,68,0.95)";

  ctx.beginPath();
  ctx.arc(
    x, y, r + 5,
    -Math.PI / 2,
    -Math.PI / 2 + Math.PI * 2 * hpClamped
  );
  ctx.strokeStyle = hpColor;
  ctx.lineWidth = 2.25;
  ctx.lineCap = "round";
  ctx.stroke();

  // --- Destello de disparo
  if (n._justFiredAlpha) {
    const a = Math.max(0, Math.min(1, n._justFiredAlpha));
    if (a > 0.01) {
      ctx.save();
      ctx.globalAlpha = a * 0.8;
      ctx.beginPath();
      ctx.arc(x, y, r + 7, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // corona punteada
      const spikes = 10, R = r + 11;
      ctx.globalAlpha = a * 0.6;
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      for (let i = 0; i < spikes; i++) {
        const ang = (i / spikes) * Math.PI * 2;
        const cx2 = x + Math.cos(ang) * R;
        const cy2 = y + Math.sin(ang) * R;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(cx2, cy2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // --- Highlight hover/selección (UI)
  const hovered = !!(G._hoverNeuron && G._hoverNeuron.id === n.id);
  const selected = n._selected === true;
  if (hovered || selected) {
    ctx.beginPath();
    ctx.arc(x, y, r + 9, 0, Math.PI * 2);
    ctx.strokeStyle = hovered ? "rgba(125,211,252,0.55)" : "rgba(196,181,253,0.55)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // --- Badge de tipo (cache de width)
  ctx.shadowColor = "transparent";
  const badgeText = n.type || "";
  if (n._badgeText !== badgeText) {
    ctx.font = FONT_BADGE;
    n._badgeText = badgeText;
    n._badgeWidth = Math.ceil(ctx.measureText(badgeText).width);
  }
  const bw = (n._badgeWidth || 0) + 12;
  const bh = 16;
  const bx = x - bw / 2;
  const by = y - r - bh - 10;

  roundRectPath(ctx, bx, by, bw, bh, 8);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fill();

  // borde badge con color del tipo
  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.strokeStyle = typeColor(G, n.type);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // texto
  ctx.font = FONT_BADGE;
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, Math.round(x - ((n._badgeWidth || 0) / 2)), Math.round(by + bh / 2));

  // --- Label opcional
  if (n.label) {
    ctx.font = FONT_LABEL;
    const lt = n.label;
    const ltw = Math.ceil(ctx.measureText(lt).width);
    const ly = y + r + 16;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(Math.round(x - ltw / 2) - 4, Math.round(ly - 11), ltw + 8, 16);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(lt, Math.round(x - ltw / 2), Math.round(ly));
  }

  ctx.restore();
}
