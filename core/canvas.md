# core/canvas.md

## setupCanvas(G)
Inicializa el canvas principal y lo adapta a la resolución de pantalla (DPR-safe).  
- Requiere: elemento `<canvas id="game">` en el DOM.  
- Asigna: `G.ctx` (contexto 2D), `G.W`, `G.H`.  
- Incluye función interna `resize()` que:
  - Calcula `dpr` (devicePixelRatio).
  - Ajusta dimensiones físicas y CSS del canvas.
  - Aplica `setTransform` para escalar dibujo.
- Añade listener a `window.resize`.
- Retorna: `{ cvs, ctx, resize }`.

## drawZones(G)
Dibuja zonas (`G.state.zones`) como círculos semitransparentes.  
- Cada zona: `(x, y, r, type)`.  
- `type === "oligo"` → azul `#60a5fa`.  
- Otro tipo → verde `#34d399`.  
- Opacidad global: `0.12`.
