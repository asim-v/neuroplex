# visuals-enemies.md

## Descripción
Agrega en `G.Visuals.enemy` una función para dibujar enemigos con estilos más orgánicos, diferenciando entre `pathogen` y `microglia`.

## enemy(ctx, e)
Dibuja un enemigo según su tipo:

### Tipo `"pathogen"`
- Apariencia similar a un virión con púas.
- `spikes = 10`.
- Radio base oscilante (`base`), púas alternando entre radios interno y externo.
- Círculo central relleno en rojo (`rgba(244,63,94,0.9)`).
- Líneas de púas en blanco semitransparente.

### Otro tipo (microglía)
- Apariencia ameboide con pseudópodos.
- `arms = 6`.
- Forma irregular animada con senos y cosenos para simular movimiento de brazos.
- Relleno rosado (`rgba(251,113,133,0.88)`).

## Uso
Se llama con:
```js
G.Visuals.enemy(ctx, enemyObj);
