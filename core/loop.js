// core/loop.js
// Bucle principal, actualización y dibujo
import { input } from "./input.js";
import { autoConnectHighlightedPair } from "./abilities.js";
import { drawZones } from "./canvas.js";
import { updateHUD } from "./hud.js";
import { enterPhase, scheduleCurrentWave } from "./state.js";

export function collectATP(G, dt) {
    const g = G.glia;
    const list = G.state.atpOrbs;
    for (let i = list.length - 1; i >= 0; i--) {
        const o = list[i];
        o.t += dt;
        const dx = g.x - o.x, dy = g.y - o.y;
        const d = Math.hypot(dx, dy);
        if (d < 160) {
            const pull = (160 - d) * 0.5 * dt;
            o.x += (dx / (d || 1)) * pull;
            o.y += (dy / (d || 1)) * pull;
        }
        if (d < g.drawR + o.r + 4) {
            g.atp = Math.min(g.atpMax, g.atp + o.val);
            list.splice(i, 1);
        }
    }
}

export function drawFrame(G, dt) {
    const ctx = G.ctx;
    G.draw.bg();
    drawZones(G);

    for (const e of G.state.edges) G.draw.edge(e);
    for (const n of G.state.neurons) if (n.alive) G.draw.neuron(n);
    for (const e of G.state.enemies) G.draw.enemy(e);
    for (const o of G.state.atpOrbs) G.draw.atp(o);
    G.draw.glia();

    // FX simples (anillos)
    for (let i = G.state.effects.length - 1; i >= 0; i--) {
        const fx = G.state.effects[i];
        if (fx.type !== "ring") continue;
        fx.t += dt || 0.016;
        const r = fx.t * 220;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 0.35 - fx.t * 0.3);
        ctx.beginPath(); ctx.arc(fx.x, fx.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(125,211,252,0.9)";
        ctx.lineWidth = 3; ctx.stroke();
        ctx.restore();
        if (fx.t > 1.2) G.state.effects.splice(i, 1);
    }
}
function updateHighlights(G, radius = 90, requireTwo = true) {
    const gx = G.glia.x, gy = G.glia.y;
    const inRange = [];

    for (const n of G.state.neurons) {
        if (!n.alive) continue;
        const d = Math.hypot(gx - n.x, gy - n.y);
        if (d <= radius) inRange.push({ n, d });
    }

    inRange.sort((a, b) => a.d - b.d);

    // Toma las 2 más cercanas (si no hay 2, o vaciamos o permitimos 1)
    const pick = inRange.slice(0, 2).map(o => o.n);

    if (requireTwo && pick.length < 2) {
        G._highlightList = null;
        G._highlightSet = null;
    } else {
        G._highlightList = pick;
        G._highlightSet = new Set(pick.map(n => n.id));
    }
}

export function makeTick(G, HUD) {
    let lastTS = 0;

    function tick(ts) {
        G._loopHandle = requestAnimationFrame(tick);
        if (!lastTS) lastTS = ts;
        let dt = (ts - lastTS) / 1000;
        lastTS = ts;
        dt = Math.min(dt, 0.033);

        if (G.paused || !G.state) {
            drawFrame(G, 0);
            return;
        }

        // tiempo global
        G.state.time += dt;

        // glía sigue cursor con lerp independiente de FPS
        const g = G.glia;
        const lerp = 1 - Math.pow(0.001, dt);
        g.x += (input.mouseX - g.x) * lerp;
        g.y += (input.mouseY - g.y) * lerp;
        if (g.hurt > 0) g.hurt = Math.max(0, g.hurt - dt);

        // mielina/ATP
        G.Systems.myelinateAtPosition(g.x, g.y, dt);
        collectATP(G, dt);

        // cooldowns de habilidades
        for (const k of [1, 2, 3, 4]) {
            if (G.state.cds[k] > 0) G.state.cds[k] = Math.max(0, G.state.cds[k] - dt);
        }

        // espacio = autoconnexión por pulsación
        if (input.space) { autoConnectHighlightedPair(G); input.space = false; }

        // fases/oleadas
        G.state.phaseT += dt;
        if (G.state.phase === "Prep") {
            if (G.state.phaseT > 6) {
                scheduleCurrentWave(G);
                enterPhase(G, "Combat");
            }
        } else if (G.state.phase === "Combat") {
            while (G.state.pendingEvents.length && G.state.pendingEvents[0].t <= G.state.phaseT) {
                const ev = G.state.pendingEvents.shift();
                G.Systems.spawnEnemyAt(ev.x, ev.y, ev.type, ev.hpAdd, ev.spdMul);
                G.state.waveSpawned = (G.state.waveSpawned || 0) + 1;
            }
            if (G.state.pendingEvents.length === 0 && G.state.enemies.length === 0) {
                G.state.wave += 1;
                const elWave = document.getElementById("wave");
                if (elWave) elWave.textContent = G.state.wave;
                enterPhase(G, "Prep");
            }
        }

        // cálculo de potencia/actividad
        G._powTimer = (G._powTimer || 0) + dt;
        if (G._powTimer > 0.2) { G._powTimer = 0; G.Systems.computeNetPower(); }
        G.Systems.updateNeurons(dt);
        G.Systems.autoWiring(dt);

        // física + enemigos/amigos/zonas
        G.Systems.springPhysics(dt);
        G.Systems.updateEnemies(dt);
        G.Systems.updateFriends(dt);
        G.Systems.updateZones(dt);
        if (G.Combos?.update) G.Combos.update(G, dt);
        // HUD + Dibujo
        updateHighlights(G, 90, true);

        // espacio = autoconnexión por pulsación
        if (input.space) { autoConnectHighlightedPair(G); input.space = false; }



        updateHUD(G, HUD);
        drawFrame(G, dt);
    }

    return tick;
}
