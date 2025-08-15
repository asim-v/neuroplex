// Aesthetic-only neuron visuals: extra glow & dendritic branches based on local connectivity
(function () {
  const G = window.G = (window.G || {});
  const V = G.Visuals = (G.Visuals || {});

  function localStrength(n) {
    // Sum of attached edge weights, with myelin bonus
    let s = 0; for (const e of G.state.edges) { if (e.a === n || e.b === n) { s += Math.max(0, e.w) * (1 + e.myelin * 0.8); } }
    return s;
  }

  function neuron(ctx, n) {
    const s = localStrength(n);
    const glow = Math.min(1, 0.15 + s * 0.04); // stronger network => brighter glow
    const t = performance.now() * 0.001;
    // Pulsing outer halo
    ctx.save();
    const pulse = 6 + Math.sin(t * 2 + (n.x + n.y) * 0.01) * 2 + s * 0.5;
    ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 6 + pulse * 0.2, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(125,211,252,${0.12 + glow * 0.25})`; ctx.lineWidth = 4; ctx.stroke();
    // Simple dendritic branches (esthetic):
    ctx.globalAlpha = 0.25 + glow * 0.35;
    const arms = 5 + Math.min(6, Math.floor(s));
    for (let i = 0; i < arms; i++) {
      const a = (i / arms) * Math.PI * 2 + (t * 0.4);
      const len = 18 + s * 3 + Math.sin(t * 1.5 + i) * 2;
      ctx.beginPath(); ctx.moveTo(n.x, n.y);
      ctx.quadraticCurveTo(n.x + Math.cos(a + 0.5) * len * 0.6, n.y + Math.sin(a + 0.5) * len * 0.6, n.x + Math.cos(a) * len, n.y + Math.sin(a) * len);
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.restore();
  }

  V.neuron = neuron;
})();
