# entities/queries.md

## nearestNeuron(G, x, y, tol, aliveOnly = true)
Busca la neurona más cercana a `(x, y)` dentro de un radio `tol`.
- Si `aliveOnly` es `true`, ignora neuronas no vivas.
- Retorna la neurona más cercana o `null`.

## compatScore(G, a, b)
Evalúa si `a` y `b` pueden conectarse y asigna un puntaje.
- Condiciones de rechazo: mismo id (`self`), distancia mayor a `MAX_EDGE_LEN` (`distance`), grado de salida de `a` mayor a `OUTDEG_LIMIT` (`degree`).
- Calcula puntaje base con ajustes por tipo.
- Si existe `G.Combos.pairWeight`, lo aplica.
- Retorna `{ ok: boolean, reason: string, score?: number }`.

## nearEdge(G, x, y)
Busca la arista más cercana al punto `(x, y)`.
- Calcula distancia mínima usando `pointSegDist`.
- Retorna `{ edge, dist }`.

## attachQueries(G)
Asigna en `G`:
- `nearestNeuron(x, y, tol, aliveOnly)`
- `compatScore(a, b)`
- `nearEdge(x, y)`
