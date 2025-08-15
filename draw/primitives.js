// draw/primitives.js
import { CONST } from "../core/const.js";

const FONT_BADGE = "11px system-ui, -apple-system, Segoe UI, Roboto";
const FONT_LABEL = "12px system-ui, -apple-system, Segoe UI, Roboto";

// Cachea gradiente por (r, x|0, y|0) para evitar reprosición cara cada frame.
// Nota: si las neuronas se mueven, actualiza cuando cambien sus coords enteras.
function ensureNeuronGradient(G, n) {
  const { ctx } = G;
  const r = n.r || 10;
  const kx = n.x | 0, ky = n.y | 0;
  const key = r + "|" + kx + "|" + ky;
  if (n._grad && n._gradKey === key) return n._grad;

  const g = ctx.createRadialGradient(kx, ky, 2, kx, ky, r);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(1, G.typeColor[n.type] || "#7dd3fc");
  n._grad = g;
  n._gradKey = key;
  return g;
}

export function drawNeuron(G, n) {
  const { ctx } = G;
  if (!n.alive) return;

  const x = n.x, y = n.y, r = n.r || 10;
  ctx.save();

  // Halo de compatibilidad si la glía está cerca
  const glia = G.glia;
  const dG = Math.hypot(glia.x - x, glia.y - y);
  if (dG < 90) {
    let best = null, bestScore = 0;
    const list = G.state?.neurons || [];
    const max2 = CONST.MAX_EDGE_LEN * CONST.MAX_EDGE_LEN;
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (m === n || !m.alive) continue;
      const sc = G.compatScore(n, m);
      if (!sc.ok) continue;
      const dx = m.x - n.x, dy = m.y - n.y;
      if ((dx*dx + dy*dy) >= max2) continue;
      if (sc.score > bestScore) { bestScore = sc.score; best = m; }
    }
    if (best) {
      const alpha = Math.min(0.28, 0.12 + 0.22 * bestScore);
      ctx.beginPath();
      ctx.arc(x, y, r + 10, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(125,211,252,${alpha})`;
      ctx.lineWidth = 6;
      ctx.stroke();
    }
  }

  // Glow base + soma
  ctx.shadowColor = "rgba(0,0,0,0.25)";
  ctx.shadowBlur = 6;
  const grad = ensureNeuronGradient(G, n);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.globalAlpha = 0.95;
  ctx.fill();
  ctx.globalAlpha = 1.0;

  // Contorno tenue
  ctx.beginPath();
  ctx.arc(x, y, r + 1, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Anillo de HP dinámico
  const hpRatio = (n.hp && n.hpMax) ? (n.hp / n.hpMax) : 1;
  const hpColor =
    hpRatio > 0.66 ? "rgba(16,185,129,0.95)" :
    hpRatio > 0.33 ? "rgba(234,179,8,0.95)" :
                     "rgba(239,68,68,0.95)";

  ctx.beginPath();
  ctx.arc(
    x, y, r + 5,
    -Math.PI / 2,
    -Math.PI / 2 + Math.PI * 2 * Math.max(0, Math.min(1, hpRatio))
  );
  ctx.strokeStyle = hpColor;
  ctx.lineWidth = 2.25;
  ctx.lineCap = "round";
  ctx.stroke();

  // Destello de disparo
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

  // Highlight de estado (hover/selección)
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

  // Badge de tipo (cache de width)
  ctx.shadowColor = "transparent";
  const badgeText = n.type || "";
  if (n._badgeText !== badgeText) {
    ctx.font = FONT_BADGE;
    n._badgeText = badgeText;
    n._badgeWidth = Math.ceil(ctx.measureText(badgeText).width);
  }
  const bw = n._badgeWidth + 12;
  const bh = 16;
  const bx = x - bw / 2;
  const by = y - r - bh - 10;
  const radius = 8;

  // fondo badge
  ctx.beginPath();
  ctx.moveTo(bx + radius, by);
  ctx.arcTo(bx + bw, by, bx + bw, by + bh, radius);
  ctx.arcTo(bx + bw, by + bh, bx, by + bh, radius);
  ctx.arcTo(bx, by + bh, bx, by, radius);
  ctx.arcTo(bx, by, bx + bw, by, radius);
  ctx.closePath();
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fill();

  // borde badge con color del tipo
  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.strokeStyle = G.typeColor[n.type] || "#ffffff";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // texto
  ctx.font = FONT_BADGE;
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeText, Math.round(x - (n._badgeWidth / 2)), Math.round(by + bh / 2));

  // Label opcional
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

export function drawEnemy(G, e) {
  const { ctx } = G;
  e.phase += CONST.ENEMY_WOBBLE;
  const wob = 2 + Math.sin(e.phase) * 1.5;
  const r = e.r + wob;

  ctx.save();
  ctx.beginPath();
  ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
  ctx.fillStyle = e.type === "pathogen" ? "#f43f5e" : "#fb7185";
  ctx.globalAlpha = 0.9;
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + e.phase * 0.3;
    const dx = Math.cos(a) * (r + 6);
    const dy = Math.sin(a) * (r + 6);
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(e.x + dx, e.y + dy);
    ctx.stroke();
  }
  ctx.restore();
}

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

export function attachDraw(G) {
  G.draw = {
    neuron: (n) => drawNeuron(G, n),
    glia:   ()  => drawGlia(G),
    edge:   (e) => drawEdge(G, e),
    enemy:  (e) => drawEnemy(G, e),
    atp:    (o) => drawATP(G, o),
    bg:     ()  => drawBG(G),
  };
}
