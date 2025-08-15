// neurons.js — actividad neuronal y potencia de red
import { networkIntegrity } from "./edges.js";

function neuronTypeTick(G, n, dt) {
  const rate = Math.max(0.15, (n.fireRate || 0.8) * (n.excitability || 1));
  n.fireT = (n.fireT || 0) + dt * rate;

  if (n.fireT >= 1) {
    n.fireT -= 1;
    n._justFiredAlpha = 0.6;

    if (n.type === "Glu") {
      for (const e of G.state.enemies) {
        const d = Math.hypot(e.x - n.x, e.y - n.y);
        if (d < 90) e.hp -= 10 * dt;
      }
    } else if (n.type === "GABA") {
      for (const e of G.state.enemies) {
        const d = Math.hypot(e.x - n.x, e.y - n.y);
        if (d < 90) e._slowTag = Math.max(e._slowTag || 0, 0.5);
      }
    } else if (n.type === "DA") {
      if (G.rand() < 0.35) G.state.atpOrbs.push(G.makeATP(n.x + G.randRange(-12, 12), n.y + G.randRange(-12, 12)));
    } else if (n.type === "ACh") {
      for (const e of G.state.edges) if (e.a === n || e.b === n) e.pulseT = Math.min(1, e.pulseT + 0.25);
      for (const k of [1, 2, 3, 4]) G.state.cds[k] = Math.max(0, G.state.cds[k] - 0.15);
    } else if (n.type === "5HT") {
      for (const m of G.state.neurons) {
        if (!m.alive) continue;
        const d = Math.hypot(m.x - n.x, m.y - n.y);
        if (d < 120) m.hp = Math.min(m.hpMax, m.hp + 8);
      }
    }
  }

  if (n._justFiredAlpha) {
    n._justFiredAlpha = Math.max(0, n._justFiredAlpha - dt * 1.8);
    if (n._justFiredAlpha === 0) n._justFiredAlpha = null;
  }
}

export function updateNeurons(G, dt) {
  for (const n of G.state.neurons) {
    if (!n.alive) continue;
    neuronTypeTick(G, n, dt);
  }
}

function computeComposition(G) {
  const alive = G.state.neurons.filter(n => n.alive);
  const total = alive.length || 0;
  const counts = { Glu: 0, GABA: 0, DA: 0, ACh: 0, '5HT': 0 };
  for (const n of alive) counts[n.type] = (counts[n.type] || 0) + 1;

  const exc = counts.Glu || 0;
  const inh = counts.GABA || 0;
  const eiDen = Math.max(1, exc + inh);
  const efrac = exc / eiDen;
  const diversity = Object.values(counts).filter(v => v > 0).length / 5;

  return { total, counts, efrac, diversity };
}

export function computeNetPower(G) {
  const list = G.state.neurons.filter(n => n.alive);
  const N = list.length || 0;
  if (!N) {
    G.netPowerMul = 1; G.netStability = 1;
    G.lastComp = { efrac: 0.8, diversity: 0, total: 0, counts: {} };
    return 1;
  }

  let sumHP = 0;
  const typeSet = new Set();
  for (const n of list) { sumHP += (n.hp / n.hpMax); typeSet.add(n.type); }
  const avgHP = sumHP / N;

  const comp = computeComposition(G);
  G.lastComp = comp;
  const { efrac, diversity } = comp;

  const integrity = Math.max(0.5, networkIntegrity(G) / 10);

  const a = 1.6, k = 12;
  const qtyBoost = 1 + a * (1 - Math.exp(-N / k));

  const eiTarget = 0.8, eiWidth = 0.25;
  const eiDelta = Math.abs(efrac - eiTarget);
  const eiBonus = Math.max(0.6, 1 - Math.pow(eiDelta / eiWidth, 1.5) * 0.7);

  const stability = Math.max(0.5, 1 - Math.pow(eiDelta / (eiWidth * 1.2), 1.3));
  G.netStability = stability;

  const mul = qtyBoost
    * (0.7 + 0.6 * avgHP)
    * (0.8 + 0.7 * diversity)
    * (0.7 + 0.3 * integrity)
    * eiBonus;

  G.netPowerMul = Math.max(0.7, Math.min(3.2, mul));
  return G.netPowerMul;
}

// opcional (desactivado): auto-cableado
export function autoWiring(/* G, dt */) {
  // Dejado intencionalmente en blanco (tu lógica anterior estaba comentada).
}
