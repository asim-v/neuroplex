# index.md (guía de integración)

## Qué es
Neuroplex v3 es un juego modular en JS. Los módulos `core/*`, `entities/*`, `draw/*` y `systems/*` inyectan API en `window.G` y `window.G.Systems`. Este HTML funciona como “pegamento” y define el HUD/controles.

---

## Estructura mínima de archivos
- **core/**: `index.js` (bootstrap), `canvas.js`, `input.js`, `hud.js`, `loop.js`, `state.js`, `types.js`, `utils.js`, `combos.js`, `const.js`
- **draw/**: `primitives.js`
- **entities/**: `factory.js`, `queries.js`
- **systems/**: `index.js` (ensambla `Systems`)
- **gameplay**: `spawn.js`, `combat.js`, `physics.js`, `neurons.js`, `edges.js`
- **extras (opcionales)**: `visuals-neurons.js`, `visuals-enemies.js`
- **data/UI**: `abilities-def.js`, `styles.css`
- **index.html**: layout del canvas, HUD y overlay

---

## Orden de carga (scripts)
1) `visuals-*.js` *(opcionales, no-modular)*  
2) `abilities-def.js` *(define `G.abilities`)*  
3) `systems/index.js` *(ensambla `G.Systems` a partir de módulos de gameplay)*  
4) `core/index.js` *(bootstrap final: canvas, HUD, input, loop)*

> El orden es importante: `core/index.js` asume que `G.Systems`, `G.abilities`, `draw/queries/factories/types/utils` ya existen.

---

## Flujo de arranque
1. **HTML** crea el layout (canvas `#game`, HUD, overlay).  
2. **core/index.js**:
   - Inyecta utilidades/tipos/fábricas/queries/draw → `G.*`
   - `initCombos(G)`
   - `setupCanvas(G)` y `cacheHUD()`
   - `setupInput(...)` y `bindHUDControls(...)`
   - Define `G.startGame / pauseGame / restartGame`
3. **Overlay “Iniciar”** llama `G.startGame()`:
   - `createState()`, `createGlia()`, `buildAbilityHUD()`, `buildTypePicker()`
   - `seedStartLayout()`, `enterPhase("Prep")`
   - Arranca `requestAnimationFrame(makeTick(...))`

---

## Ciclo de juego (tick)
- Movimiento de glía (sigue cursor), mielinización bajo cursor, recolección de ATP  
- Cooldowns de habilidades, autoconexión con `Espacio`  
- Fases/oleadas: `Prep → Combat → Prep` con `scheduleCurrentWave()`  
- Sistemas: `computeNetPower()`, `updateNeurons()`, `autoWiring()`, `springPhysics()`, `updateEnemies/Friends/Zones()`  
- Combos/buffs: `G.Combos.update(G, dt)`  
- HUD y `drawFrame()`

---

## Sistemas expuestos (`G.Systems`)
- **spawns**: `spawnATP`, `spawnEnemyAt`, `scheduleWave`  
- **edges**: `addEdge`, `myelinateAtPosition`, `networkIntegrity`, `nearEdge`  
- **physics**: `springPhysics`, `PHYS`  
- **combat**: `corridorEffects`, `updateEnemies`, `updateFriends`, `updateZones`  
- **neuronal**: `updateNeurons`, `computeNetPower`, `autoWiring`

---

## Controles
- **Mouse**: la glía sigue el cursor.  
- **Teclado**: `1–4` habilidades, `P` pausa, `R` reinicio, `Espacio` autoconectar.  
- **HUD**: clic en habilidad ≡ usar habilidad.  
- **Type picker**: clic o `[` `]` para cambiar tipo de neurona a crear.

---

## Habilidades (`abilities-def.js`)
Slots `1–4` con `{ name, cost, cd, use() }`.  
- 1: crear neurona (tipo actual del picker)  
- 2: zona “oligo” (mielina)  
- 3: parche “astro” (cura/ATP)  
- 4: invocar microglía aliada

---

## HTML requerido (ids principales)
- Canvas: `#game`  
- HUD: `#abilities #wavepct #wavebar #score #time #atp #atpbar #brainhp #brainbar #netval #netbar #wave #phase #edgesCount #eiratio`  
- Controles: `#btnPause #btnRestart`  
- Overlay: `#overlay #btnStart`

---

## Visuales opcionales
- `visuals-neurons.js` y `visuals-enemies.js` añaden `G.Visuals.neuron/enemy` (solo estética).  
- El render base usa `draw/primitives.js`; si existen `G.Visuals.*`, puedes llamarlos adicionalmente desde tu pipeline de dibujo.

---

## Notas
- DPR-safe: `core/canvas.js` ajusta `setTransform` según `devicePixelRatio`.  
- Performance: física usa hash espacial; gradientes de neurona se cachean por posición entera.  
- Balance: pesos/efectos por tipo se gestionan en `core/combos.js`.  
