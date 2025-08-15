# core/state.md

## createState()
Crea y retorna un objeto de estado inicial del juego.
- Campos: tiempo, puntaje, fase (`Prep` o `Combat`), oleada, listas de entidades (`neurons`, `edges`, `enemies`, etc.), efectos, eventos pendientes, contadores de oleada y cooldowns de habilidades (`cds`).

## createGlia(G)
Crea y retorna el objeto glía (jugador).
- Posición inicial: centro del canvas (`G.W`, `G.H`).
- Radio de dibujo (`drawR`), HP y ATP con valores máximos, estado de daño (`hurt`).

## enterPhase(G, name)
Cambia la fase del juego (`G.state.phase`) y reinicia `phaseT`.
- Actualiza el elemento DOM `#phase` si existe.

## scheduleCurrentWave(G)
Genera eventos de la oleada actual mediante `G.Systems.scheduleWave`.
- Llena `G.state.pendingEvents`, `waveTotalEvents` y reinicia `waveSpawned`.

## seedStartLayout(G)
Crea una disposición inicial de neuronas y recursos.
- Coloca `N = 5` neuronas en círculo alrededor del centro, con leve aleatoriedad.
- Conecta las dos primeras neuronas.
- Genera dos orbes de ATP en posiciones cercanas.
