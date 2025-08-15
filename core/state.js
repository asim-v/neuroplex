// core.state.js
// Estado, entidades y helpers que dependen de G pero no del DOM.
export function createState() {
  return {
    time: 0,
    score: 0,
    phase: "Prep",      // "Prep" | "Combat"
    phaseT: 0,
    wave: 1,
    neurons: [],
    edges: [],
    enemies: [],
    friends: [],
    zones: [],
    atpOrbs: [],
    effects: [],
    pendingEvents: [],
    waveTotalEvents: 0,
    waveSpawned: 0,
    cds: { 1: 0, 2: 0, 3: 0, 4: 0 },
  };
}

export function createGlia(G) {
  return {
    x: G.W * 0.5,
    y: G.H * 0.5,
    drawR: 12,
    hp: 100,
    hpMax: 100,
    atp: 80,
    atpMax: 140,
    hurt: 0,
  };
}

export function enterPhase(G, name) {
  G.state.phase = name;
  G.state.phaseT = 0;
  const elPhase = document.getElementById("phase");
  if (elPhase) elPhase.textContent = name;
}

export function scheduleCurrentWave(G) {
  G.state.pendingEvents = G.Systems.scheduleWave(G.state.wave);
  G.state.waveTotalEvents = G.state.pendingEvents.length || 0;
  G.state.waveSpawned = 0;
}

export function seedStartLayout(G) {
  const { makeNeuron, types, randRange } = G;
  const cx = G.W * 0.5, cy = G.H * 0.5;

  const N = 5;
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2;
    const r = 120;
    const x = cx + Math.cos(ang) * r + randRange(-10, 10);
    const y = cy + Math.sin(ang) * r + randRange(-10, 10);
    const t = types[i % types.length];
    G.state.neurons.push(makeNeuron(x, y, t, ""));
  }
  if (G.state.neurons.length >= 2) {
    G.Systems.addEdge(G.state.neurons[0], G.state.neurons[1]);
  }
  G.Systems.spawnATP(cx + 60, cy);
  G.Systems.spawnATP(cx - 80, cy - 40);
}
