// Gobble or Gone: keyboard + mouse input.
// One job: turn keys, mouse and touch into one small intent object per frame.
export function createInput(canvas) {
  const keys = new Set();
  let mouse = { x: null, y: null, down: false };
  let flapQueued = false;
  let anyKeyQueued = false;

  function key(e) {
    return e.key.length === 1 ? e.key.toLowerCase() : e.key;
  }

  window.addEventListener('keydown', (e) => {
    const k = key(e);
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (!e.repeat) {
      anyKeyQueued = true;
      if (k === ' ' || k === 'w' || k === 'arrowup') flapQueued = true;
    }
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => keys.delete(key(e)));
  window.addEventListener('blur', () => keys.clear());

  function point(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }
  canvas.addEventListener('pointermove', (e) => {
    mouse = { ...point(e), down: mouse.down };
  });
  canvas.addEventListener('pointerdown', (e) => {
    mouse = { ...point(e), down: true };
    flapQueued = true;
    anyKeyQueued = true;
  });
  canvas.addEventListener('pointerup', () => {
    mouse = { ...mouse, down: false };
  });

  return {
    /** Movement intent for this frame: {dx, dy} in -1..1, plus one-shot flags. */
    read() {
      let dx = 0;
      let dy = 0;
      if (keys.has('arrowleft') || keys.has('a')) dx -= 1;
      if (keys.has('arrowright') || keys.has('d')) dx += 1;
      if (keys.has('arrowup')) dy -= 1;
      if (keys.has('arrowdown') || keys.has('s')) dy += 1;
      const flap = flapQueued;
      const anyKey = anyKeyQueued;
      flapQueued = false;
      anyKeyQueued = false;
      return {
        dx,
        dy,
        flap,
        anyKey,
        mouse: { ...mouse },
        paused: keys.has('p') || keys.has('escape'),
        muted: keys.has('m'),
        restart: keys.has('r'),
      };
    },
    isDown(k) {
      return keys.has(k);
    },
  };
}
