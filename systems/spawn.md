# spawn.md

## spawnATP(G, x, y)
Genera un orbe de ATP y lo añade a `G.state.atpOrbs`.
- Si `x` o `y` no se especifican, elige posición aleatoria dentro de márgenes (40 px).

## spawnEnemyAt(G, x, y, type, hpAdd = 0, spdMul = 1)
Genera un enemigo (`makeEnemy`) en la posición indicada.
- Ajusta HP (`hpAdd`) y velocidad (`spdMul`).
- Añade a `G.state.enemies`.

## scheduleWave(G, wave)
Genera una lista de eventos de spawn para la oleada `wave`.
- Selecciona de 1 a 6 lados de aparición (`left`, `right`, `top`, `bottom`).
- Cada clúster:
  - Determina posición base (`randomEdgePoint`).
  - Cantidad de enemigos: `3 + wave * 2`.
  - Velocidad multiplicada por `1 + wave * 0.05`.
  - HP extra: `wave * 2`.
  - Tipo: 75% `pathogen`, 25% `microglia`.
  - Cada enemigo aparece con un desfase de tiempo proporcional.
- Ordena eventos por tiempo `t`.
- Retorna lista de eventos.

## randomEdgePoint(G, side)
Función interna.
- Retorna coordenadas fuera de pantalla en el lado indicado, con posición aleatoria en el eje perpendicular.
