// index.js — ensambla Systems en window.G
import { spawnATP, spawnEnemyAt, scheduleWave } from "./spawn.js";
import { addEdge, myelinateAtPosition, networkIntegrity, nearEdge } from "./edges.js";
import { springPhysics, PHYS } from "./physics.js";
import { corridorEffects, updateEnemies, updateFriends, updateZones } from "./combat.js";
import { updateNeurons, computeNetPower, autoWiring } from "./neurons.js";

(function () {
  const G = (window.G = window.G || {});
  G.Systems = {
    // spawns & waves
    spawnATP: (x, y) => spawnATP(G, x, y),
    spawnEnemyAt: (x, y, type, hpAdd, spdMul) => spawnEnemyAt(G, x, y, type, hpAdd, spdMul),
    scheduleWave: (wave) => scheduleWave(G, wave),

    // edges & build
    addEdge: (a, b) => addEdge(G, a, b),
    myelinateAtPosition: (x, y, dt) => myelinateAtPosition(G, x, y, dt),
    networkIntegrity: () => networkIntegrity(G),
    nearEdge: (x, y) => nearEdge(G, x, y),

    // physics
    springPhysics: (dt) => springPhysics(G, dt),
    PHYS, // ← puedes tunear desde consola: G.Systems.PHYS.repelK = 200;

    // AI & combat
    corridorEffects: (enemy, dt) => corridorEffects(G, enemy, dt),
    updateEnemies: (dt) => updateEnemies(G, dt),
    updateFriends: (dt) => updateFriends(G, dt),
    updateZones: (dt) => updateZones(G, dt),

    // neuron life / metrics
    updateNeurons: (dt) => updateNeurons(G, dt),
    computeNetPower: () => computeNetPower(G),
    autoWiring: (dt) => autoWiring(G, dt),
  };
})();
