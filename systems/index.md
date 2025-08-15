# index.md (ensamblado de Systems)

## Propósito
Agrega en `window.G.Systems` una API unificada que conecta los subsistemas del juego.

## API disponible

### Spawns & oleadas
- **spawnATP(x, y)** → genera un orbe de ATP.
- **spawnEnemyAt(x, y, type, hpAdd, spdMul)** → genera enemigo en posición.
- **scheduleWave(wave)** → programa eventos de una oleada.

### Aristas & construcción
- **addEdge(a, b)** → crea arista de `a` a `b`.
- **myelinateAtPosition(x, y, dt)** → mieliniza arista cercana.
- **networkIntegrity()** → calcula integridad de red.
- **nearEdge(x, y)** → obtiene arista más cercana.

### Física
- **springPhysics(dt)** → actualiza física tipo resorte.
- **PHYS** → objeto de parámetros físicos ajustables.

### IA & combate
- **corridorEffects(enemy, dt)** → efectos de aristas sobre enemigo.
- **updateEnemies(dt)** → actualiza enemigos.
- **updateFriends(dt)** → actualiza aliados.
- **updateZones(dt)** → actualiza zonas.

### Vida neuronal / métricas
- **updateNeurons(dt)** → actualiza estado y disparos de neuronas.
- **computeNetPower()** → recalcula potencia de red.
- **autoWiring(dt)** → cableado automático de neuronas.
