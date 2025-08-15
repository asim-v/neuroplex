# core/input.md

## input
Objeto global para estado de entrada.
- **mouseX**, **mouseY**: posición actual del ratón.
- **space**: `true` si la barra espaciadora está presionada.
- **keys**: mapa de teclas activas (`{ tecla: boolean }`).

## setupInput({ cvs, onAbility, onPause, onRestart, onSpace })
Configura manejo de entrada de usuario.
- **Mouse**:  
  - `mousemove` en `cvs` → actualiza `input.mouseX` y `input.mouseY`.
- **Teclado (`keydown`)**:
  - Guarda estado en `input.keys`.
  - `" "` → `input.space = true` y ejecuta `onSpace()`.
  - `"1"`, `"2"`, `"3"`, `"4"` → ejecuta `onAbility(slot)`.
  - `"p"` → ejecuta `onPause()`.
  - `"r"` → ejecuta `onRestart()`.
- **Teclado (`keyup`)**:
  - Actualiza `input.keys`.
  - `" "` → `input.space = false`.
