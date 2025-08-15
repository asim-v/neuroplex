# core/utils.md

## setSeed(s)
Establece la semilla (`_seed`) para el generador de números aleatorios reproducible.

## rand()
Genera un número pseudoaleatorio en `[0, 1)`, usando LCG con la semilla interna.

## randRange(a, b)
Retorna un número aleatorio en el rango `[a, b)`.

## clamp(x, a, b)
Restringe `x` para que esté entre `a` y `b`.

## pointSegDist(px, py, x1, y1, x2, y2)
Calcula la distancia mínima entre un punto `(px, py)` y un segmento definido por `(x1, y1)`–`(x2, y2)`.

## uuid()
Genera un identificador único (UUID v4) siguiendo RFC 4122.
- Usa `crypto.getRandomValues` si está disponible, de lo contrario `Math.random`.

## attachUtils(G)
Asigna a `G` las utilidades:
- `rand`, `randRange`, `clamp`, `pointSegDist`, `setSeed`.
