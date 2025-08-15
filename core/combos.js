// core/combos.js
// Reglas de combinaciones, compatibilidad y buffs de red.

export function initCombos(G) {
  // Tabla de pesos por par (quién -> a quién). >1 favorece, <1 penaliza.
  // Ajusta a gusto para balancear.
  const WEIGHT = {
    "Glu->Glu": 1.00,   // cadenas excitadoras
    "Glu->GABA": 1.20,  // feedforward inhibitorio eficiente
    "Glu->DA": 0.90,    // excita modulador con menor preferencia
    "Glu->ACh": 1.00,
    "Glu->5HT": 0.90,

    "GABA->Glu": 1.30,  // control fuerte
    "GABA->GABA": 0.70, // menos frecuente
    "GABA->DA": 0.80,
    "GABA->ACh": 0.90,
    "GABA->5HT": 0.90,

    "DA->Glu": 1.10,    // neuromodulación preferente sobre excit.
    "DA->GABA": 1.10,
    "DA->DA": 0.80,
    "DA->ACh": 1.00,
    "DA->5HT": 1.00,

    "ACh->Glu": 1.15,   // alerta/atención: acelera respuesta
    "ACh->GABA": 1.05,
    "ACh->DA": 1.00,
    "ACh->ACh": 0.90,
    "ACh->5HT": 1.00,

    "5HT->Glu": 0.90,   // estabiliza, baja excitabilidad
    "5HT->GABA": 1.05,
    "5HT->DA": 1.00,
    "5HT->ACh": 1.00,
    "5HT->5HT": 0.90,
  };

  // Efectos directos por par en la arista creada (suaves, acumulables con myelina)
  // Campos soportados:
  //  - wAdd: suma al peso visual/funcional de la arista
  //  - pulseSpeedMul: multiplica velocidad de "pulso"
  //  - tag: etiqueta para debug/FX
  const EDGE_EFFECT = {
    "Glu->Glu":  { wAdd: +0.25, pulseSpeedMul: 1.15, tag: "exc_chain" },
    "Glu->GABA": { wAdd: +0.15, pulseSpeedMul: 1.05, tag: "ff_inhibit" },
    "GABA->Glu": { wAdd: +0.20, pulseSpeedMul: 1.00, tag: "fb_control" },
    "GABA->GABA":{ wAdd: -0.10, pulseSpeedMul: 0.95, tag: "ii_sparse" },

    "DA->*":     { wAdd: +0.05, pulseSpeedMul: 1.05, tag: "dopamod" },
    "ACh->*":    { wAdd: +0.10, pulseSpeedMul: 1.10, tag: "attn" },
    "5HT->*":    { wAdd:  0.00, pulseSpeedMul: 0.95, tag: "stabil" },
  };

  function key(aType, bType) { return `${aType}->${bType}`; }

  function pairWeight(aType, bType) {
    return WEIGHT[key(aType, bType)] ??  // par específico
           WEIGHT[key(aType, "*")] ??    // comodín por origen
           WEIGHT[key("*", bType)] ??    // comodín por destino
           1.0;
  }

  function edgeEffectFor(aType, bType) {
    return EDGE_EFFECT[key(aType, bType)] ??
           EDGE_EFFECT[key(aType, "*")] ??
           null;
  }

  // Se llama desde makeEdge o desde Systems.addEdge
  function applyPairEffect(e) {
    const eff = edgeEffectFor(e.a.type, e.b.type);
    if (!eff) return;
    if (typeof eff.wAdd === "number") e.w = (e.w ?? 0.5) + eff.wAdd;
    if (typeof eff.pulseSpeedMul === "number") e.pulseSpeed = (e.pulseSpeed ?? 0.6) * eff.pulseSpeedMul;
    if (eff.tag) {
      e.tags = e.tags || [];
      if (!e.tags.includes(eff.tag)) e.tags.push(eff.tag);
    }
  }

  // Buffs dinámicos por frame a nivel neurona usando aristas existentes.
  // Evitamos tocar Systems: ajustamos fireRate y excitability sobre sus bases.
  function update(G, dt) {
    const neurons = G.state?.neurons || [];
    const edges   = G.state?.edges || [];

    // Reset de buffs por neurona
    for (const n of neurons) {
      if (n._baseFireRate == null) n._baseFireRate = n.fireRate ?? 1.0;
      if (n._baseExcit   == null) n._baseExcit   = n.excitability ?? 1.0;
      n._buff = { fireMul: 1.0, excitMul: 1.0 };
    }

    // Aplicar efectos según origen de las aristas
    for (const e of edges) {
      const src = e.a, dst = e.b;
      if (!src?.alive || !dst?.alive) continue;

      switch (src.type) {
        case "Glu":
          dst._buff.excitMul *= 1.08;   // sube excitabilidad local
          break;
        case "GABA":
          dst._buff.fireMul  *= 0.92;   // baja frecuencia de disparo
          dst._buff.excitMul *= 0.94;
          break;
        case "DA":
          dst._buff.fireMul  *= 1.08;   // motivación/respuesta
          // pequeña regen a la glía por lazo dopaminérgico
          G.glia.atp = Math.min(G.glia.atpMax, G.glia.atp + 0.6 * dt);
          break;
        case "ACh":
          dst._buff.fireMul  *= 1.10;   // atención/alerta
          break;
        case "5HT":
          dst._buff.excitMul *= 0.92;   // estabiliza
          break;
      }
    }

    // Aplicar buffs efectivos
    for (const n of neurons) {
      n.fireRate      = n._baseFireRate * n._buff.fireMul;
      n.excitability  = n._baseExcit    * n._buff.excitMul;
    }

    // Composición global para HUD
    _compTimer += dt;
    if (_compTimer > 0.5) {
      _compTimer = 0;
      G.lastComp = computeComposition(G);
    }
  }

  let _compTimer = 0;

  function computeComposition(G) {
    const neurons = G.state?.neurons || [];
    const cnt = { Glu:0, GABA:0, DA:0, ACh:0, "5HT":0, total:0 };
    for (const n of neurons) {
      if (!n.alive) continue;
      cnt[n.type] = (cnt[n.type] ?? 0) + 1;
      cnt.total++;
    }
    const exc = cnt.Glu, inh = cnt.GABA;
    const efrac = (exc + inh) ? exc / (exc + inh) : 0;
    const modTotal = cnt.DA + cnt.ACh + cnt["5HT"];
    return {
      counts: cnt,
      efrac,
      modFrac: modTotal && cnt.total ? modTotal / cnt.total : 0,
    };
  }

  // Exponer API
  G.Combos = {
    pairWeight,
    applyPairEffect,
    update,
  };
}
