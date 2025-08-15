// Aesthetic-only enemy visuals: more organic pathogens & amoeboid microglia
(function () {
  const G = window.G = (window.G || {});
  const V = G.Visuals = (G.Visuals || {});

  function enemy(ctx, e) {
    const t = performance.now() * 0.001 + e.phase;
    if (e.type === 'pathogen') {
      // Spiky virion-like
      const spikes = 10;
      const base = e.r + 4 + Math.sin(t * 3) * 2;
      ctx.save(); ctx.translate(e.x, e.y);
      ctx.beginPath();
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2 + t * 0.6;
        const r1 = base * 0.6; const r2 = base * 1.2;
        const x1 = Math.cos(a) * r1, y1 = Math.sin(a) * r1;
        const x2 = Math.cos(a) * r2, y2 = Math.sin(a) * r2;
        ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, base * 0.7, 0, Math.PI * 2); ctx.fillStyle = 'rgba(244,63,94,0.9)'; ctx.fill();
      ctx.restore();
    } else {
      // Amoeboid microglia with pseudopods
      const arms = 6; const R = e.r + 4 + Math.sin(t * 2) * 1.5;
      ctx.save(); ctx.translate(e.x, e.y);
      ctx.beginPath();
      for (let i = 0; i <= arms; i++) {
        const a = (i / arms) * Math.PI * 2 + Math.sin(t + i) * 0.2;
        const r = R + Math.sin(t * 3 + i) * 3;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fillStyle = 'rgba(251,113,133,0.88)'; ctx.fill();
      ctx.restore();
    }
  }

  V.enemy = enemy;
})();
