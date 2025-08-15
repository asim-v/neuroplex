# visuals-neurons.md

## Descripción
Agrega en `G.Visuals.neuron` una función para dibujar neuronas con efectos estéticos adicionales:
- Halo de brillo dinámico según conectividad local.
- Ramas dendríticas animadas.

## Funciones internas
### localStrength(n)
Calcula la fuerza local de una neurona `n`:
- Suma los pesos (`w`) de aristas conectadas a `n`.
- Añade bonificación por mielina (`1 + myelin * 0.8`).

## neuron(ctx, n)
Dibuja efectos adicionales sobre una neurona:
- **Glow**: brillo proporcional a `localStrength`.
- **Halo pulsante**: círculo exterior que varía con el tiempo y la fuerza local.
- **Dendritas**: líneas curvas (`arms` entre 5 y 11) que se extienden desde la neurona con animación suave.

## Uso
Se llama con:
```js
G.Visuals.neuron(ctx, neuronObj);
