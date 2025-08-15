// abilities-def.js
(function () {
  const G = (window.G = window.G || {});

  // Cada habilidad: { name, cost, cd, use() }
  // `use()` debe devolver true si se ejecutó correctamente.
  G.abilities = {
    1: {
      name: "Crear neurona (Glu)",
      cost: 20,
      cd: 1.5,
      use() {
        // Ejemplo: crea una neurona en la posición de la glía
        if (G.glia.atp < this.cost) return false;
        const t = (G.build && G.build.selType) || "Glu";
        const neuron = G.makeNeuron(G.glia.x, G.glia.y, t, "");
        G.state.neurons.push(neuron);
        G.glia.atp -= this.cost;
        return true;
      },
    },
    2: {
      name: "Campo oligodendro",
      cost: 25,
      cd: 6,
      use() {
        if (G.glia.atp < this.cost) return false;
        // Lógica de ejemplo: mieliniza en área
        G.Systems.addZone(G.glia.x, G.glia.y, "oligo");
        G.glia.atp -= this.cost;
        return true;
      },
    },
    3: {
      name: "Parche astroglial",
      cost: 30,
      cd: 8,
      use() {
        if (G.glia.atp < this.cost) return false;
        // Lógica de ejemplo: cura glía y añade ATP
        G.glia.hp = Math.min(G.glia.hpMax, G.glia.hp + 20);
        G.glia.atp = Math.min(G.glia.atpMax, G.glia.atp + 15);
        return true;
      },
    },
    4: {
      name: "Microglía aliada",
      cost: 40,
      cd: 10,
      use() {
        if (G.glia.atp < this.cost) return false;
        // Lógica de ejemplo: invoca un aliado que ataca enemigos
        G.Systems.spawnFriend(G.glia.x, G.glia.y);
        G.glia.atp -= this.cost;
        return true;
      },
    },
  };
})();
