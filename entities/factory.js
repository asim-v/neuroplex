// entities/factory.js
import { uuid, randRange } from "../core/utils.js";

export function makeEnemy(x, y, type) {
  // Compat: si llega "pathogen", trátalo como kamikaze
  const t = (type === "pathogen") ? "kamikaze" : type;

  if (t === "kamikaze") {
    return {
      x, y,
      r: 7,
      hp: 1,                                // morirá por colisión (burst), el HP es irrelevante
      speed: randRange(88, 128),            // rápido
      type: "kamikaze",
      phase: randRange(0, Math.PI * 2),
      kdmgNeuron: 38,                       // daño instantáneo a neurona
      kdmgGlia: 24,                         // daño instantáneo a glía
      wobbleMul: 0.4,                       // casi sin “wobble” (parece dardo)
    };
  }

  if (t === "brute") {
    return {
      x, y,
      r: 11,
      hp: 46,                               // base, además se le sumará hpAdd en spawn
      speed: randRange(36, 52),             // lento y pesado
      type: "brute",
      phase: randRange(0, Math.PI * 2),
      wobbleMul: 1.0,
    };
  }

  // Fallback genérico (antes: "microglia" u otros)
  return {
    x, y,
    r: 8,
    hp: 22,
    speed: randRange(42, 70),
    type: t || "generic",
    phase: randRange(0, Math.PI * 2),
    wobbleMul: 1.0,
  };
}

export function makeNeuron(x, y, type, label) {
  return {
    id: uuid(),
    x, y,
    r: 10,
    type,
    label: label || "",
    alive: true,
    hp: 100,
    hpMax: 100,
    vx: 0, vy: 0,

    // dinámica neuronal
    fireRate: 0.6 + Math.random() * 0.4,
    fireT: 0,
    excitability: 1.0,

    // colisión suave
    personalR: 28 + Math.random() * 6,

    // caches de render
    _gradKey: "",
    _grad: null,
    _badgeText: null,
    _badgeWidth: 0,
  };
}

export function makeEdge(a, b, G) {
  const sign = a.type === "GABA" ? -1 : 1;
  const w = 0.5 + (a.type === "ACh" ? 0.1 : 0);
  const e = {
    a, b, w,
    myelin: 0,
    sign,
    pulseT: 0,
    pulseSpeed: 0.6,
    tags: [],
  };
  if (G?.Combos?.applyPairEffect) G.Combos.applyPairEffect(e);
  return e;
}


export function makeATP(x, y) {
  return { x, y, r: 6, t: 0, val: randRange(16, 30) };
}

export function makeAllyMicroglia(x, y) {
  return { x, y, r: 9, speed: 120, dmg: 28, life: 12 };
}

export function attachFactories(G) {
  G.makeNeuron = (x,y,t,label) => makeNeuron(x,y,t,label);
  G.makeEdge = (a,b) => makeEdge(a,b,G);
  G.makeEnemy = makeEnemy;
  G.makeATP = makeATP;
  G.makeAllyMicroglia = makeAllyMicroglia;
}
