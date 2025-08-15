# core/index.md

## Propósito
Punto de entrada de la aplicación.  
- Orquesta la inicialización de módulos.
- Configura HUD, canvas, input y estado de juego.
- Expone API pública en `window.G`.

## Flujo principal
1. **Crear `G` global**:  
   `const G = (window.G = window.G || {});`
2. **Inyectar API**:  
   - `attachUtils`, `attachTypes`, `attachFactories`, `attachQueries`, `attachDraw`.  
   - `initCombos(G)` para reglas de red.
3. **Canvas**: `setupCanvas(G)` → obtiene `cvs`.
4. **HUD**: `cacheHUD()` → guarda en `HUD`.
5. **Controles de HUD**: `bindHUDControls` con `togglePause` y `G.restartGame`.
6. **Input**: `setupInput` con callbacks para habilidades, pausa, reinicio y espacio.

## Funciones internas
### togglePause()
Alterna `G.paused` y actualiza texto del botón de pausa.

### initGame()
- Inicializa estado (`createState`), glía (`createGlia`), `G.build.selType` y cerebro.
- Construye UI de habilidades (`buildAbilityHUD`) y selector de tipo (`buildTypePicker`).
- Llama `seedStartLayout(G)` y `enterPhase(G, "Prep")`.

## API pública en `G`
- **startGame()**:  
  Llama `initGame()`, reinicia loop con `makeTick`, `requestAnimationFrame`.
- **pauseGame()**:  
  Ejecuta `togglePause()`.
- **restartGame()**:  
  Llama `initGame()`, reanuda y restablece texto del botón de pausa.
