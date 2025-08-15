// draw/index.js
import { drawNeuron } from "./neuron.js";
import { drawGlia } from "./glia.js";
import { drawEdge } from "./edge.js";
import { drawEnemy } from "./enemy.js";
import { drawATP } from "./atp.js";
import { drawBG } from "./bg.js";

export function attachDraw(G) {
  G.draw = {
    neuron: (n) => drawNeuron(G, n),
    glia:   ()  => drawGlia(G),
    edge:   (e) => drawEdge(G, e),
    enemy:  (e) => drawEnemy(G, e),
    atp:    (o) => drawATP(G, o),
    bg:     ()  => drawBG(G),
  };
}
