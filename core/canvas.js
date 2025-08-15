// core/canvas.js
// Canvas y resize DPR-safe
export function setupCanvas(G) {
  const cvs = document.getElementById("game");
  const ctx = cvs.getContext("2d");
  G.ctx = ctx;

  function resize() {
    const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const w = window.innerWidth;
    const h = window.innerHeight;
    cvs.width = Math.floor(w * dpr);
    cvs.height = Math.floor(h * dpr);
    cvs.style.width = w + "px";
    cvs.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    G.W = w; G.H = h;
  }
  window.addEventListener("resize", resize, { passive: true });
  resize();

  return { cvs, ctx, resize };
}

export function drawZones(G) {
  const ctx = G.ctx, Z = G.state.zones;
  for (const z of Z) {
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.beginPath();
    ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
    ctx.fillStyle = z.type === "oligo" ? "#60a5fa" : "#34d399";
    ctx.fill();
    ctx.restore();
  }
}
