# edges.md

## addEdge(G, a, b)
Crea una arista desde `a` hacia `b`.
- Rechaza si ya existe la conexión o si ATP insuficiente.
- Costo base `24`, con descuento de `20%` si origen es `"ACh"`, mínimo `8`.
- Resta ATP, crea arista (`G.makeEdge`), añade a `G.state.edges`, suma puntaje.
- Retorna `true` si se creó, `false` si no.

## nearEdge(G, x, y)
Encuentra la arista más cercana al punto `(x, y)`.
- Retorna `{ edge, dist }`.

## myelinateAtPosition(G, x, y, dt)
Aumenta la mielina de la arista más cercana a `(x, y)` si está dentro de `14 px`.
- Requiere ATP suficiente (`14 * dt`).
- Incrementa `edge.myelin` hasta máximo `1`.
- Ajusta `pulseSpeed` según mielina.
- Resta ATP y suma puntaje proporcional.
- Retorna `true` si se mielinizó, `false` si no.

## networkIntegrity(G)
Calcula un valor de integridad de red sumando:
- Peso positivo (`w`) de aristas, multiplicado por `(1 + myelin)`.
- Bonificación extra si alguna neurona en la arista es `"5HT"`.
