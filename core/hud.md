# core/hud.md

## cacheHUD()
Obtiene y retorna referencias a los elementos DOM del HUD.  
- Claves: habilidades, barra/porcentaje de oleada, puntaje, tiempo, ATP, barras de HP, integridad de red, controles, selector de tipo, etc.

## buildAbilityHUD(G, HUD, tryUseAbility)
Construye la UI de las habilidades en el HUD.  
- Crea 4 filas (slots 1–4) con nombre, costo y barra de enfriamiento.  
- Asigna `click` para ejecutar `tryUseAbility(slot)`.  
- Guarda referencias en `G._abilityUI` para actualización de estado.

## bindHUDControls(G, HUD, { onPause, onRestart })
Asocia eventos de los botones de pausa y reinicio a funciones provistas.

## buildTypePicker(G, HUD)
Configura el selector de tipo de neurona.  
- `click` en botón con `data-type` → actualiza `G.build.selType` y resalta activo.  
- Atajos de teclado: `[` y `]` rotan entre tipos (`Glu`, `GABA`, `DA`, `ACh`, `5HT`).  
- Si existe UI de habilidad 1, actualiza su etiqueta con el tipo seleccionado.

## updateHUD(G, HUD)
Actualiza el contenido del HUD según estado de juego.  
- Puntaje, tiempo, ATP y barra de ATP.  
- HP del cerebro y su barra.  
- Integridad de red y su barra.  
- Conteo de aristas, número de oleada y fase.  
- Estado de cada habilidad (cooldown, energía suficiente, clases CSS y título).  
- Progreso de oleada (`elWaveBar` y `elWavePct`).  
- Relación E/I (`elEIRatio`) usando `G.lastComp` si disponible.
