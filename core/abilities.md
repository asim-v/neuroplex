# core/abilities.md

## tryUseAbility(G, slot)
Intenta usar la habilidad en el `slot` indicado.  
- Requiere: `G.abilities[slot]` con `.use()` y `.cd`, `G.state.cds`, `G.glia`, `G.state.effects`.  
- Éxito: ejecuta `use()`, aplica cooldown y añade efecto visual `"ring"` en la posición de la glía.  
- Retorna: `true` si se usó, `false` en cualquier otro caso.

## autoConnectBestNear(G)
Conecta automáticamente la neurona más cercana a la glía con la mejor neurona compatible disponible.  
- Requiere: `G.nearestNeuron`, `G.state.neurons`, `G.compatScore`, `G.Systems.addEdge`.  
- Lógica: busca ancla cercana (radio 48), filtra vivas y compatibles, selecciona mayor `score` y conecta.  
- No retorna valor.
