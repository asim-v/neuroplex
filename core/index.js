//core/index.js
// Punto de entrada: orquesta módulos y expone API pública en window.G
import { setupCanvas } from "./canvas.js";
import { setupInput } from "./input.js";
import { cacheHUD, buildAbilityHUD, bindHUDControls, buildTypePicker } from "./hud.js";
import { createState, createGlia, enterPhase, seedStartLayout } from "./state.js";
import { tryUseAbility } from "./abilities.js";
import { makeTick } from "./loop.js";
import { CONST } from "./const.js";
import { attachUtils } from "./utils.js";
import { attachTypes } from "./types.js";
import { attachFactories } from "../entities/factory.js";
import { attachQueries } from "../entities/queries.js";
import { attachDraw } from "../draw/index.js";
import { initCombos } from "./combos.js"; // <— nuevo
(function () {
    const G = (window.G = window.G || {});
    // Asegúrate que G.Systems, G.draw, G.makeNeuron, G.types, etc. se hayan cargado antes.

    // Inyecta API pública en G (compatibilidad)
    attachUtils(G);
    attachTypes(G);
    attachFactories(G);
    attachQueries(G);
    attachDraw(G);
    if (initCombos) initCombos(G);

    // Canvas
    const { cvs } = setupCanvas(G);

    // HUD
    const HUD = cacheHUD();

    initCombos(G);

    // Controles (UI)
    function togglePause() {
        G.paused = !G.paused;
        if (HUD.btnPause) HUD.btnPause.textContent = G.paused ? "Reanudar (P)" : "Pausa (P)";
    }
    bindHUDControls(G, HUD, {
        onPause: togglePause,
        onRestart: () => G.restartGame(),
    });

    // Input
    setupInput({
        cvs,
        onAbility: (slot) => { if (!G.paused && G.state) tryUseAbility(G, slot); },
        onPause: togglePause,
        onRestart: () => G.restartGame(),
        onSpace: () => { /* el manejo real ocurre en el loop para una por pulsación */ },
    });

    // API pública
    function initGame() {
        G.state = createState();
        G.glia = createGlia(G);
        G.build = { selType: "Glu" };
        G.brain = { hp: 100, hpMax: 100 };

        buildAbilityHUD(G, HUD, (slot) => tryUseAbility(G, slot));
        buildTypePicker(G, HUD);

        seedStartLayout(G);
        enterPhase(G, "Prep");
    }

    G.startGame = function () {
        initGame();
        cancelAnimationFrame(G._loopHandle);
        G.paused = false;
        const tick = makeTick(G, HUD);
        G._loopHandle = requestAnimationFrame(tick);
    };

    G.pauseGame = function () {
        togglePause();
    };

    G.restartGame = function () {
        initGame();
        G.paused = false;
        if (HUD.btnPause) HUD.btnPause.textContent = "Pausa (P)";
    };
})();
