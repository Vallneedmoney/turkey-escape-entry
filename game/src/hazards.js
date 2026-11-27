// Gobble or Gone: hazards and pickups — ovens, carving knives, corn, feathers.
// One job: everything that spawns at the right edge and scrolls toward Tom.
import { FIELD, GROUND_Y, SPAWN } from './config.js';
import { makeRng } from './random.js';

export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';

export function createHazards(seed) {
  return {
    items: [],
    rng: makeRng(seed),
    ovenTimer: 2.0,
    knifeTimer: 1.2,
    cornTimer: 0.6,
    featherTimer: 9,
    time: 0,
  };
}

function spawn(h, kind, rng) {
  const base = { kind, active: true, passed: false, wobble: rng.range(0, Math.PI * 2) };
  if (kind === KIND_OVEN) {
    return { ...base, x: FIELD.width + 40, y: GROUND_Y - 96, width: 78, height: 96, speed: 0 };
  }
  if (kind === KIND_KNIFE) {
    return {
      ...base,
      x: FIELD.width + 40,
      y: rng.range(130, GROUND_Y - 30),
      width: 74,
      height: 20,
      speed: rng.range(120, 220),
      spin: rng.range(-1.2, 1.2),
    };
  }
  if (kind === KIND_CORN) {
    return { ...base, x: FIELD.width + 40, y: rng.range(140, GROUND_Y - 24), width: 34, height: 46, speed: 0 };
  }
  return { ...base, x: FIELD.width + 40, y: rng.range(140, 320), width: 40, height: 30, speed: 0 };
}

/** Spawn on timers that tighten as the world speeds up; move everything left. */
export function updateHazards(h, scrollSpeed, dt) {
  h.time += dt;
  const pressure = Math.min(1, scrollSpeed / 330); // 0 at start, 1 at full ramp
  h.ovenTimer -= dt;
  if (h.ovenTimer <= 0) {
    h.items.push(spawn(h, KIND_OVEN, h.rng));
    h.ovenTimer = h.rng.range(...SPAWN.ovenEvery) * (1 - pressure * 0.35);
  }
  h.knifeTimer -= dt;
  if (h.knifeTimer <= 0) {
    h.items.push(spawn(h, KIND_KNIFE, h.rng));
    h.knifeTimer = h.rng.range(...SPAWN.knifeEvery) * (1 - pressure * 0.4);
  }
  h.cornTimer -= dt;
  if (h.cornTimer <= 0) {
    // Corn often trails in a little line of three.
    const y = h.rng.range(150, GROUND_Y - 30);
    for (let i = 0; i < 3; i += 1) {
      const c = spawn(h, KIND_CORN, h.rng);
      c.x += i * 52;
      c.y = Math.max(120, Math.min(GROUND_Y - 24, y + (i - 1) * 26));
      h.items.push(c);
    }
    h.cornTimer = h.rng.range(...SPAWN.cornEvery);
  }
  h.featherTimer -= dt;
  if (h.featherTimer <= 0) {
    h.items.push(spawn(h, KIND_FEATHER, h.rng));
    h.featherTimer = h.rng.range(...SPAWN.featherEvery);
  }
  for (const item of h.items) {
    item.x -= (scrollSpeed + (item.speed || 0)) * dt;
    if (item.kind === KIND_KNIFE) {
      item.y += Math.sin(h.time * 3 + item.wobble) * 34 * dt;
      item.wobble += dt;
    }
    if (item.x + item.width < -60) item.active = false;
  }
  h.items = h.items.filter((item) => item.active);
}

/** Shrunken AABB so near misses feel fair. */
export function overlaps(a, b, shrink = 0.72) {
  const aw = a.width * shrink;
  const ah = a.height * shrink;
  const bw = b.width * shrink;
  const bh = b.height * shrink;
  const ax = a.x + (a.width - aw) / 2;
  const ay = a.y + (a.height - ah) / 2;
  const bx = b.x + (b.width - bw) / 2;
  const by = b.y + (b.height - bh) / 2;
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function drawHazards(ctx, h, time) {
  for (const item of h.items) {
    if (item.kind === KIND_OVEN) drawOven(ctx, item, time);
    else if (item.kind === KIND_KNIFE) drawKnife(ctx, item, time);
    else if (item.kind === KIND_CORN) drawCorn(ctx, item);
    else drawFeather(ctx, item, time);
  }
}

function drawOven(ctx, o, time) {
  const cx = o.x + o.width / 2;
  // Heat glow on the ground.
  const flicker = 0.55 + Math.sin(time * 9 + o.x) * 0.12;
  const glow = ctx.createRadialGradient(cx, o.y + o.height, 8, cx, o.y + o.height, 90);
  glow.addColorStop(0, `rgba(255, 120, 20, ${flicker})`);
  glow.addColorStop(1, 'rgba(255, 120, 20, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(o.x - 60, o.y - 20, o.width + 120, o.height + 40);
  // Body.
  ctx.fillStyle = '#23262e';
  ctx.fillRect(o.x, o.y, o.width, o.height);
  ctx.fillStyle = '#3a3f4a';
  ctx.fillRect(o.x + 6, o.y + 6, o.width - 12, 12);
  // Glowing door with a roast silhouette inside.
  ctx.fillStyle = '#ff7a1a';
  ctx.fillRect(o.x + 12, o.y + 30, o.width - 24, 38);
  ctx.fillStyle = '#ffd23d';
  ctx.fillRect(o.x + 18, o.y + 36, o.width - 36, 26);
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(cx, o.y + 50, 16, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Chimney + smoke puffs.
  ctx.fillStyle = '#2c2f38';
  ctx.fillRect(o.x + o.width - 22, o.y - 22, 16, 24);
  ctx.fillStyle = 'rgba(220, 220, 220, 0.55)';
  for (let i = 0; i < 3; i += 1) {
    const p = ((time * 0.5 + i / 3 + o.x * 0.001) % 1);
    ctx.beginPath();
    ctx.arc(o.x + o.width - 14 + Math.sin(p * 6) * 6, o.y - 26 - p * 34, 4 + p * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Warning sign.
  ctx.fillStyle = '#ffd23d';
  ctx.fillRect(o.x + 16, o.y + 74, o.width - 32, 16);
  ctx.fillStyle = '#7a1a00';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT! HOT!', cx, o.y + 86);
}

function drawKnife(ctx, k) {
  ctx.save();
  ctx.translate(k.x + k.width / 2, k.y + k.height / 2);
  ctx.rotate(Math.sin(k.wobble * 0.8) * 0.35 - 0.12);
  // Blade.
  ctx.fillStyle = '#dfe6ee';
  ctx.beginPath();
  ctx.moveTo(-34, -5);
  ctx.lineTo(16, -9);
  ctx.lineTo(34, 0);
  ctx.lineTo(16, 9);
  ctx.lineTo(-34, 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-30, 0);
  ctx.lineTo(14, 0);
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(-36, -6, 14, 12);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-24, -6, 3, 12);
  ctx.restore();
}

function drawCorn(ctx, c) {
  ctx.save();
  ctx.translate(c.x + c.width / 2, c.y + c.height / 2);
  ctx.fillStyle = '#3f7a2e';
  ctx.beginPath();
  ctx.ellipse(-8, 12, 6, 14, -0.5, 0, Math.PI * 2);
  ctx.ellipse(8, 12, 6, 14, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd23d';
  ctx.beginPath();
  ctx.ellipse(0, -2, 11, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  for (let row = -1; row <= 1; row += 1) {
    ctx.fillRect(-7, row * 9 - 2, 14, 2);
  }
  ctx.restore();
}

function drawFeather(ctx, f, time) {
  const bob = Math.sin(time * 3 + f.wobble) * 4;
  ctx.save();
  ctx.translate(f.x + f.width / 2, f.y + f.height / 2 + bob);
  ctx.rotate(Math.sin(time * 2) * 0.25);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
  glow.addColorStop(0, 'rgba(255, 210, 61, 0.55)');
  glow.addColorStop(1, 'rgba(255, 210, 61, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-34, -34, 68, 68);
  ctx.fillStyle = '#ffd23d';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 16, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.ellipse(-2, -4, 4, 10, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(4, 22);
  ctx.stroke();
  ctx.restore();
}
