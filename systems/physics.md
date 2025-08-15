# physics.md

## PHYS
Parámetros ajustables de la física:
- **baseK**: fuerza base de resortes.
- **dampBase**: amortiguamiento base (aumenta con el grado).
- **repelK**: fuerza de separación.
- **cell**: tamaño de celda para hash espacial.
- **vmax**: velocidad máxima.
- **margin**: margen contra bordes.

## springPhysics(G, dt)
Simula física de neuronas:
1. **Grados por neurona**: cuenta conexiones para normalizar fuerza de resortes.
2. **Resortes**: aplica fuerza entre neuronas conectadas, longitud objetivo disminuye con mielina.
3. **Separación**: usa hash espacial para aplicar repulsión si están demasiado cerca (`personalR`).
4. **Anclaje al centroide**: atrae suavemente neuronas vivas hacia el centro.
5. **Dinámica y límites**:
   - Añade oscilación suave.
   - Aplica amortiguamiento dependiente de grado y `netStability`.
   - Limita velocidad a `vmax`.
   - Rechazo en bordes con fuerza proporcional.
   - Actualiza posiciones dentro de límites.
