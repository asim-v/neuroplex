//core/hud.js
// HUD: cache de nodos, render y widgets (habilidades, typepicker, barras)
export function cacheHUD() {
    return {
        elAbilities: document.getElementById("abilities"),
        elWavePct: document.getElementById("wavepct"),
        elWaveBar: document.getElementById("wavebar"),
        elScore: document.getElementById("score"),
        elTime: document.getElementById("time"),
        elATP: document.getElementById("atp"),
        elATPBar: document.getElementById("atpbar"),
        elBrainHP: document.getElementById("brainhp"),
        elBrainBar: document.getElementById("brainbar"),
        elNetVal: document.getElementById("netval"),
        elNetBar: document.getElementById("netbar"),
        elWave: document.getElementById("wave"),
        elPhase: document.getElementById("phase"),
        elEdgesCount: document.getElementById("edgesCount"),
        btnPause: document.getElementById("btnPause"),
        btnRestart: document.getElementById("btnRestart"),
        typePicker: document.getElementById("typepicker"),
        elEIRatio: document.getElementById("eiratio"),
        elTypeChart: document.getElementById("typeChart"),
        elTypeCounts: document.getElementById("typecounts"),
    };
}

export function buildAbilityHUD(G, HUD, tryUseAbility) {
    const root = HUD.elAbilities;
    if (!root) return;
    root.innerHTML = "";
    G._abilityUI = {};
    [1, 2, 3, 4].forEach((slot) => {
        const a = G.abilities[slot];
        const row = document.createElement("div");
        row.className = "ability";
        row.dataset.slot = String(slot);
        row.innerHTML = `
      <div class="meta">
        <kbd>${slot}</kbd>
        <span class="label">${a.name}</span>
        <span class="muted cost">${a.cost} ATP</span>
      </div>
      <div class="bar sm"><i id="ab${slot}cd"></i></div>
    `;
        row.addEventListener("click", () => tryUseAbility(slot));
        root.appendChild(row);
        G._abilityUI[slot] = { row, bar: row.querySelector(`#ab${slot}cd`) };
    });
}

export function bindHUDControls(G, HUD, { onPause, onRestart }) {
    HUD.btnPause?.addEventListener("click", onPause);
    HUD.btnRestart?.addEventListener("click", onRestart);
}

export function buildTypePicker(G, HUD) {
    const picker = HUD.typePicker;
    if (!picker) return;
    picker.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-type]");
        if (!btn) return;
        const t = btn.getAttribute("data-type");
        G.build = G.build || {};
        G.build.selType = t;
        picker.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (G._abilityUI?.[1]) {
            G._abilityUI[1].row.querySelector(".label").textContent = `Crear neurona (${t})`;
        }
    });

    const typeOrder = ["Glu", "GABA", "DA", "ACh", "5HT"];
    window.addEventListener("keydown", (e) => {
        const k = e.key;
        if (k !== "[" && k !== "]") return;
        const cur = (G.build && G.build.selType) || "Glu";
        let idx = typeOrder.indexOf(cur);
        idx = k === "]" ? (idx + 1) % typeOrder.length : (idx - 1 + typeOrder.length) % typeOrder.length;
        const next = typeOrder[idx];
        G.build.selType = next;
        picker?.querySelectorAll("button").forEach((b) => {
            b.classList.toggle("active", b.getAttribute("data-type") === next);
        });
        if (G._abilityUI?.[1]) {
            G._abilityUI[1].row.querySelector(".label").textContent = `Crear neurona (${next})`;
        }
    });
}

export function updateHUD(G, HUD) {
    const s = G.state, g = G.glia;

    HUD.elScore.textContent = "Puntaje: " + Math.floor(s.score);
    HUD.elTime.textContent = " | " + s.time.toFixed(1) + "s";

    HUD.elATP.textContent = Math.floor(g.atp);
    HUD.elATPBar.style.width = Math.round((g.atp / g.atpMax) * 100) + "%";

    const bhp = G.brain.hp / G.brain.hpMax;
    HUD.elBrainHP.textContent = Math.round(bhp * 100) + "%";
    HUD.elBrainBar.style.width = Math.round(bhp * 100) + "%";

    const net = G.Systems.networkIntegrity();
    HUD.elNetVal.textContent = net.toFixed(1);
    HUD.elNetBar.style.width = Math.max(0, Math.min(100, Math.round(net))) + "%";

    HUD.elEdgesCount.textContent = G.state.edges.length;
    HUD.elWave.textContent = s.wave;
    HUD.elPhase.textContent = s.phase;

    if (G._abilityUI) {
        [1, 2, 3, 4].forEach((slot) => {
            const ui = G._abilityUI[slot];
            const a = G.abilities[slot];
            const cdRem = G.state.cds[slot] || 0;
            const cdTot = a.cd || 0.0001;
            const pct = cdRem > 0 ? Math.min(100, Math.round((cdRem / cdTot) * 100)) : 0;
            ui.bar.style.width = pct + "%";

            const enoughATP = G.glia.atp >= a.cost;
            ui.row.classList.toggle("cooling", cdRem > 0);
            ui.row.classList.toggle("nrg-low", !enoughATP);
            ui.row.classList.toggle("ready", cdRem <= 0 && enoughATP);
            ui.row.title = cdRem > 0 ? `En enfriamiento: ${cdRem.toFixed(1)}s` : (enoughATP ? "Listo" : "ATP insuficiente");
        });
    }

    // Progreso de oleada
    let wp = 0;
    if (s.phase === "Prep") {
        const PREP_DUR = 6;
        wp = Math.min(1, s.phaseT / PREP_DUR);
    } else if (s.phase === "Combat") {
        const total = s.waveTotalEvents || 0;
        const spawned = s.waveSpawned || 0;
        const alive = s.enemies.length || 0;
        const defeated = Math.max(0, spawned - alive);
        const spawnedFrac = total ? spawned / total : 0;
        const defeatedFrac = total ? defeated / total : 0;
        wp = Math.min(1, 0.5 * spawnedFrac + 0.5 * defeatedFrac);
    }
    HUD.elWaveBar.style.width = Math.round(wp * 100) + "%";
    HUD.elWavePct.textContent = Math.round(wp * 100) + "%";

    if (HUD.elEIRatio && G.lastComp) {
        const efrac = G.lastComp.efrac ?? 0;
        const perc = Math.round(efrac * 100);
        HUD.elEIRatio.textContent = `${perc}% E (Glu) / ${100 - perc}% I (GABA)`;
    }
    // --- Gráfica de tipos (barra apilada + leyenda)
    if (HUD.elTypeChart && G.lastComp) {
        const ctx = HUD.elTypeChart.getContext("2d");
        const W = HUD.elTypeChart.width;
        const H = HUD.elTypeChart.height;
        ctx.clearRect(0, 0, W, H);

        const TYPES = ["Glu", "GABA", "DA", "ACh", "5HT"];
        const counts = (G.lastComp.counts || {});
        const total = (G.lastComp.total != null ? G.lastComp.total
            : (counts.total != null ? counts.total
                : TYPES.reduce((s, t) => s + (counts[t] || 0), 0)));

        // Leyenda (arriba)
        ctx.font = "10px system-ui, -apple-system, Segoe UI, Roboto";
        ctx.textBaseline = "top";
        let lx = 8, ly = 6;
        for (const t of TYPES) {
            const v = counts[t] || 0;
            if (v <= 0) continue;
            const col = (G.typeColor && G.typeColor[t]) || "#888";
            ctx.fillStyle = col;
            ctx.fillRect(lx, ly + 3, 8, 8);
            ctx.fillStyle = "rgba(255,255,255,0.92)";
            const label = `${t} ${v}`;
            ctx.fillText(label, lx + 12, ly);
            lx += ctx.measureText(label).width + 24;
            if (lx > W - 80) { lx = 8; ly += 14; }
        }

        // Barra apilada (abajo)
        const pad = 8;
        const barW = W - pad * 2;
        const barH = 12;
        const y = H - pad - barH;

        // fondo tenue + borde
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        ctx.fillRect(pad, y, barW, barH);
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.strokeRect(pad, y, barW, barH);

        // segmentos apilados
        let x = pad;
        for (let i = 0; i < TYPES.length; i++) {
            const t = TYPES[i];
            const v = counts[t] || 0;
            if (!total || v <= 0) continue;
            const col = (G.typeColor && G.typeColor[t]) || "#888";
            // Para que cierre exacto, el último ocupa lo que falte
            const w = (i === TYPES.length - 1)
                ? (pad + barW - x)
                : Math.round(barW * (v / total));
            if (w > 0) {
                ctx.fillStyle = col;
                ctx.fillRect(x, y, w, barH);
                x += w;
            }
        }

        // contador total
        if (HUD.elTypeCounts) {
            HUD.elTypeCounts.textContent = total ? `${total} neuronas` : "—";
        }
    }


}
