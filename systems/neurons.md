# neurons.md

## neuronTypeTick(G, n, dt)
Actualiza el temporizador y acciones de disparo de una neurona según su tipo:
- **Glu**: daña enemigos a <90 px.
- **GABA**: aplica `_slowTag` a enemigos a <90 px.
- **DA**: probabilidad (35%) de generar ATP cerca.
- **ACh**: acelera `pulseT` en aristas conectadas y reduce cooldowns globales.
- **5HT**: regenera HP de neuronas vivas en radio <120 px.
- Gestiona `_justFiredAlpha` para efectos visuales.

## updateNeurons(G, dt)
Itera sobre neuronas vivas y llama `neuronTypeTick` para cada una.

## computeComposition(G)
Calcula composición de la red:
- `total`: cantidad de neuronas vivas.
- `counts`: número por tipo.
- `efrac`: fracción excitadora (Glu / (Glu+GABA)).
- `diversity`: proporción de tipos presentes (0 a 1).

## computeNetPower(G)
Calcula el multiplicador de potencia de la red (`G.netPowerMul`) y estabilidad (`G.netStability`):
- Basado en cantidad de neuronas, HP promedio, diversidad, integridad de red, equilibrio E/I.
- Guarda última composición en `G.lastComp`.
- Retorna el multiplicador calculado.

## autoWiring()
Función vacía para lógica futura de cableado automático.
