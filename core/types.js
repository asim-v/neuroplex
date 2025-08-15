// core/types.js
export const TYPES = ["Glu", "GABA", "DA", "ACh", "5HT"];
export const TYPE_COLOR = {
  Glu:  "#22d3ee",
  GABA: "#60a5fa",
  DA:   "#fde047",
  ACh:  "#34d399",
  "5HT":"#c084fc",
};

export function attachTypes(G) {
  G.types = TYPES;
  G.typeColor = TYPE_COLOR;
}
