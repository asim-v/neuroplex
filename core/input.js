// core/input.js
// Input desacoplado. Expone objeto input y setupInput con callbacks.
export const input = {
  mouseX: 0,
  mouseY: 0,
  space: false,
  keys: {},
};

export function setupInput({ cvs, onAbility, onPause, onRestart, onSpace }) {
  const updateMouse = (e) => {
    input.mouseX = e.clientX;
    input.mouseY = e.clientY;
  };
  cvs.addEventListener("mousemove", updateMouse, { passive: true });

  window.addEventListener("keydown", (e) => {
    input.keys[e.key.toLowerCase()] = true;
    if (e.key === " ") {
      input.space = true;
      onSpace?.();
    }
    const k = e.key;
    if (k === "1" || k === "2" || k === "3" || k === "4") onAbility?.(Number(k));

    if (k.toLowerCase() === "p") onPause?.();
    if (k.toLowerCase() === "r") onRestart?.();
  });

  window.addEventListener("keyup", (e) => {
    input.keys[e.key.toLowerCase()] = false;
    if (e.key === " ") input.space = false;
  });
}
