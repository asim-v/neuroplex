// physics.js — resortes + separación estable con spatial hash (refactor)
export const PHYS = {
  // Resortes
  baseK: 1.6,          // fuerza base (más suave)
  restLenBase: 100,    // longitud objetivo base
  restLenMyelin: 36,   // cuánto acorta la mielina la longitud objetivo

  // Amortiguamiento
  dampBase: 0.9,       // como antes (compat)
  dampDyn: 6.0,        // amortiguamiento exponencial extra según dt y velocidad

  // Separación (posición, no velocidad)
  repelK: 160,         // compat (no se usa directamente en impulso ahora)
  sepStrength: 0.55,   // fuerza de proyección por solapamiento
  sepMax: 8,           // corrección máxima por par y frame (px)
  densitySoftening: 0.6, // reduce separación en alta densidad/alto grado

  // Hash espacial / límites
  cell: 40,            // celda un poco mayor para vecindad
  vmax: 200,
  margin: 24,
};

const Grid = { map: new Map(), keys: [], cell: PHYS.cell };
const gridKey = (cx, cy) => (cx << 16) ^ cy;

function gridClear() {
  for (let i = 0; i < Grid.keys.length; i++) Grid.map.set(Grid.keys[i], []);
  Grid.keys.length = 0;
}
function gridInsert(list) {
  const cs = Grid.cell;
  for (let i = 0; i < list.length; i++) {
    const n = list[i]; if (!n.alive) continue;
    const cx = (n.x / cs) | 0, cy = (n.y / cs) | 0;
    const key = gridKey(cx, cy);
    let bucket = Grid.map.get(key);
    if (!bucket) { bucket = []; Grid.map.set(key, bucket); Grid.keys.push(key); }
    bucket.push(i);
  }
}
function forEachNeighborIndex(list, i, fn) {
  const cs = Grid.cell, a = list[i];
  const cx = (a.x / cs) | 0, cy = (a.y / cs) | 0;
  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const bucket = Grid.map.get(gridKey(cx + ox, cy + oy));
      if (!bucket) continue;
      for (let k = 0; k < bucket.length; k++) {
        const j = bucket[k];
        if (j === i) continue;
        fn(j);
      }
    }
  }
}

export function springPhysics(G, dt) {
  const list = G.state.neurons;
  if (!list?.length) return;

  // --- 1) Grado por neurona (para normalizar resortes y pesos de corrección)
  const deg = new Map();
  for (const e of G.state.edges) {
    deg.set(e.a, (deg.get(e.a) || 0) + 1);
    deg.set(e.b, (deg.get(e.b) || 0) + 1);
  }

  // --- 2) Resortes (fuerza simétrica, normalizada por grado)
  for (const e of G.state.edges) {
    const a = e.a, b = e.b;
    const dx = b.x - a.x, dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 1;

    const ga = Math.max(1, deg.get(a) || 1);
    const gb = Math.max(1, deg.get(b) || 1);

    // Longitud objetivo más estable
    const L0 =
      (PHYS.restLenBase
       - PHYS.restLenMyelin * (e.myelin || 0))
      - 6 * Math.min(ga, gb); // nodos muy conectados prefieren estar un poco más cerca

    const kNorm = PHYS.baseK / Math.sqrt(ga * gb);
    const f = (d - L0) * kNorm;
    const fx = (dx / d) * f, fy = (dy / d) * f;

    a.vx += fx * dt; a.vy += fy * dt;
    b.vx -= fx * dt; b.vy -= fy * dt;
  }

  // --- 3) Separación estable (proyección posicional + amortiguamiento normal)
  gridClear(); gridInsert(list);
  for (let i = 0; i < list.length; i++) {
    const a = list[i]; if (!a.alive) continue;
    const ar = a.personalR || 28;

    forEachNeighborIndex(list, i, (j) => {
      if (j <= i) return;
      const b = list[j]; if (!b.alive) return;

      const dx = b.x - a.x, dy = b.y - a.y;
      const d2 = dx * dx + dy * dy;
      const br = b.personalR || 28;
      const minD = ar + br;
      if (d2 >= minD * minD) return;

      const d = Math.sqrt(Math.max(1e-6, d2));
      const overlap = minD - d;
      if (overlap <= 0) return;

      // Peso por "masa": nodos con alto grado se mueven menos
      const ga = Math.max(1, deg.get(a) || 1);
      const gb = Math.max(1, deg.get(b) || 1);
      let wa = 1 / (1 + ga), wb = 1 / (1 + gb);
      const wsum = wa + wb; wa /= wsum; wb /= wsum;

      // Suavizado por densidad/grado para evitar “avalancha” de repulsión
      const densitySoft = 1 / (1 + PHYS.densitySoftening * (ga + gb) * 0.15);

      // Corrección posicional limitada
      const corr = Math.min(overlap, PHYS.sepMax) * PHYS.sepStrength * densitySoft;
      const nx = dx / (d || 1), ny = dy / (d || 1);
      a.x -= nx * corr * wa; a.y -= ny * corr * wa;
      b.x += nx * corr * wb; b.y += ny * corr * wb;

      // Amortiguar velocidad relativa en la normal para matar ciclos
      const rvx = a.vx - b.vx, rvy = a.vy - b.vy;
      const relN = rvx * nx + rvy * ny; // componente en la normal
      if (relN > 0) {
        const dampN = Math.min(relN, 20) * 0.65 * densitySoft;
        a.vx -= nx * dampN * wa; a.vy -= ny * dampN * wa;
        b.vx += nx * dampN * wb; b.vy += ny * dampN * wb;
      }
    });
  }

  // --- 4) Ancla suave al centroide (con estabilidad de red)
  let cx = 0, cy = 0, cnt = 0;
  for (const n of list) { if (!n.alive) continue; cx += n.x; cy += n.y; cnt++; }
  if (cnt > 0) { cx /= cnt; cy /= cnt; }
  const tetherBase = 0.6;
  const tetherK = tetherBase * (G.netStability != null ? G.netStability : 1);
  const tether = tetherK * 0.001;
  for (const n of list) {
    if (!n.alive) continue;
    n.vx += (cx - n.x) * tether;
    n.vy += (cy - n.y) * tether;
  }

  // --- 5) Amortiguamiento, límites y actualización de posiciones
  for (const n of list) {
    if (!n.alive) continue;

    // Micro-ruido coherente suave (igual que antes, reducido)
    const t = G.state.time;
    n.vx += Math.sin((n.x + n.y + t) * 0.002) * 2.0 * dt;
    n.vy += Math.cos((n.x - n.y + t) * 0.002) * 2.0 * dt;

    // Amortiguamiento: base^grado + exponencial dependiente de dt y velocidad
    const gdeg = Math.max(0, deg.get(n) || 0);
    const base = Math.pow(PHYS.dampBase, 1 + 0.08 * gdeg);
    const vmag = Math.hypot(n.vx, n.vy);
    const dyn = Math.exp(-PHYS.dampDyn * dt * Math.min(1, vmag / PHYS.vmax));
    const net = (0.85 + 0.15 * (G.netStability || 1));
    const damp = base * dyn * net;

    n.vx *= damp; n.vy *= damp;

    // Clamp de velocidad
    const v = Math.hypot(n.vx, n.vy);
    if (v > PHYS.vmax) {
      const s = PHYS.vmax / v;
      n.vx *= s; n.vy *= s;
    }

    // Bordes (fuerza suave + clamp)
    const m = PHYS.margin, W = G.W, H = G.H;
    if (n.x < m)           n.vx += (m - n.x) * 2.2 * dt;
    if (n.x > W - m)       n.vx -= (n.x - (W - m)) * 2.2 * dt;
    if (n.y < m)           n.vy += (m - n.y) * 2.2 * dt;
    if (n.y > H - m)       n.vy -= (n.y - (H - m)) * 2.2 * dt;

    // Integración (semi-implícita)
    n.x = Math.max(10, Math.min(W - 10, n.x + n.vx));
    n.y = Math.max(10, Math.min(H - 10, n.y + n.vy));
  }
}
