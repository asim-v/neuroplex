# core/combos.md

## initCombos(G)
Inicializa reglas de compatibilidad y efectos de red.

### Datos internos
- **WEIGHT**: tabla de pesos por tipo de conexión (`origen->destino`).  
  - >1 favorece, <1 penaliza.
- **EDGE_EFFECT**: efectos inmediatos al crear arista.  
  - `wAdd`: ajuste al peso.
  - `pulseSpeedMul`: multiplicador de velocidad de pulso.
  - `tag`: etiqueta de debug/FX.

### Funciones internas
- **key(aType, bType)**: genera clave `"aType->bType"`.
- **pairWeight(aType, bType)**: devuelve peso según `WEIGHT`, con comodines o `1.0` por defecto.
- **edgeEffectFor(aType, bType)**: devuelve efecto desde `EDGE_EFFECT` o `null`.
- **applyPairEffect(e)**: aplica efecto directo a una arista `e` según tipos de neuronas.
- **update(G, dt)**:  
  - Resetea buffs de neuronas.
  - Itera aristas y ajusta `fireRate` y `excitability` del destino según tipo de origen.
  - Aplica regeneración de `atp` a la glía en conexiones dopaminérgicas.
  - Actualiza composición global (`G.lastComp`) cada 0.5 s.
- **computeComposition(G)**: cuenta neuronas vivas por tipo, calcula fracción excitadora (`efrac`) y fracción moduladora (`modFrac`).

### API expuesta en `G.Combos`
- `pairWeight(aType, bType)`: peso de compatibilidad.
- `applyPairEffect(e)`: efecto inmediato en arista creada.
- `update(G, dt)`: aplicación de buffs dinámicos por frame.
