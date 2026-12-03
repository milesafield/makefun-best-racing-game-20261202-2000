// Sunset Sprint — keyboard and mouse input.
// Arrow keys / WASD drive, Space brakes, Enter confirms, R restarts,
// P or Escape pauses. Clickable buttons register their screen rectangles
// here so the canvas can answer mouse clicks and hover.
const SS_INPUT = (() => {
  const keys = {};
  const mouse = { x: 0, y: 0 };
  let buttons = [];

  function isDown(code) {
    return !!keys[code];
  }

  // Steering: -1 left, +1 right. Throttle: +1 accelerate, -1 brake/reverse.
  function steer() {
    let s = 0;
    if (isDown('ArrowLeft') || isDown('KeyA')) s -= 1;
    if (isDown('ArrowRight') || isDown('KeyD')) s += 1;
    return s;
  }

  function throttle() {
    let t = 0;
    if (isDown('ArrowUp') || isDown('KeyW')) t += 1;
    if (isDown('ArrowDown') || isDown('KeyS') || isDown('Space')) t -= 1;
    return t;
  }

  function pressed(code) {
    return !!keys[code];
  }

  function clearKey(code) {
    keys[code] = false;
  }

  // Buttons are drawn by the renderer and registered each frame with their
  // screen rectangle and an action; a click runs the topmost button hit.
  function setButtons(list) {
    buttons = list;
  }

  function hoveredButton() {
    for (const b of buttons) {
      if (
        mouse.x >= b.x &&
        mouse.x <= b.x + b.w &&
        mouse.y >= b.y &&
        mouse.y <= b.y + b.h
      ) {
        return b;
      }
    }
    return null;
  }

  function bind(canvas, onKey) {
    window.addEventListener('keydown', (e) => {
      if (
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'Space'
      ) {
        e.preventDefault();
      }
      if (!e.repeat) {
        keys[e.code] = true;
        if (onKey) onKey(e.code);
      }
    });
    window.addEventListener('keyup', (e) => {
      keys[e.code] = false;
    });
    window.addEventListener('blur', () => {
      for (const k of Object.keys(keys)) keys[k] = false;
    });
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * SS_CONFIG.canvasW;
      mouse.y = ((e.clientY - r.top) / r.height) * SS_CONFIG.canvasH;
    });
    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * SS_CONFIG.canvasW;
      mouse.y = ((e.clientY - r.top) / r.height) * SS_CONFIG.canvasH;
      const b = hoveredButton();
      if (b) b.action();
    });
  }

  return {
    keys,
    mouse,
    isDown,
    steer,
    throttle,
    pressed,
    clearKey,
    setButtons,
    hoveredButton,
    bind,
  };
})();
