// Gobble or Gone: Tom the turkey — movement and drawing.
// One job: the player. Everything about Tom's body lives in drawTurkey.
import { FIELD, GROUND_Y, PLAYER } from './config.js';

export function createTurkey() {
  return {
    x: PLAYER.x,
    y: PLAYER.y,
    width: PLAYER.width,
    height: PLAYER.height,
    vx: 0,
    vy: 0,
    flapTimer: 0,
    flapCooldown: 0,
    invuln: 0,
    runPhase: 0,
    facing: 1,
  };
}

/** Move Tom from input; returns true when a fresh flap started. */
export function updateTurkey(t, input, dt, scrollSpeed) {
  const speed = PLAYER.speed;
  let dx = input.dx;
  let dy = input.dy;
  // Mouse steers Tom toward the pointer when no keys are held.
  if (dx === 0 && dy === 0 && input.mouse.x !== null) {
    const cx = t.x + t.width / 2;
    const cy = t.y + t.height / 2;
    const mx = input.mouse.x - cx;
    const my = input.mouse.y - cy;
    const dist = Math.hypot(mx, my);
    if (dist > 14) {
      dx = mx / dist;
      dy = my / dist;
    }
  }
  const len = Math.hypot(dx, dy) || 1;
  dx /= len;
  dy /= len;

  let flapped = false;
  if (input.flap && t.flapCooldown <= 0) {
    t.flapTimer = PLAYER.flapTime;
    t.flapCooldown = PLAYER.flapCooldown;
    flapped = true;
  }
  t.flapTimer = Math.max(0, t.flapTimer - dt);
  t.flapCooldown = Math.max(0, t.flapCooldown - dt);
  t.invuln = Math.max(0, t.invuln - dt);

  const boost = t.flapTimer > 0 ? PLAYER.flapBoost : 0;
  t.x += (dx * speed + boost) * dt;
  t.y += dy * speed * dt;
  // Tom stays in the yard: off the top of the screen, off the path's bottom,
  // and never further right than the fence line.
  t.x = Math.max(70, Math.min(FIELD.width - 170, t.x));
  t.y = Math.max(96, Math.min(GROUND_Y - 6, t.y));
  t.runPhase += dt * (6 + scrollSpeed / 40 + (boost > 0 ? 8 : 0));
  return flapped;
}

/** Draw Tom: fanned tail, brown body, red wattle, running legs. */
export function drawTurkey(ctx, t, time) {
  const cx = t.x + t.width / 2;
  const cy = t.y + t.height / 2;
  const bob = Math.sin(t.runPhase * 2) * 2;
  const blink = t.invuln > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  ctx.translate(cx, cy + bob);
  // Fanned tail feathers.
  const tailColors = ['#b3541e', '#d97b29', '#8c3b12', '#e8a33d', '#a34d16'];
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.34 - Math.PI / 2 + 0.25);
    ctx.fillStyle = tailColors[i + 2];
    ctx.beginPath();
    ctx.ellipse(0, -34, 11, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4e3c2';
    ctx.beginPath();
    ctx.ellipse(0, -52, 5, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs, mid-stride.
  const stride = Math.sin(t.runPhase) * 9;
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 14);
  ctx.lineTo(-6 + stride, 26);
  ctx.moveTo(6, 14);
  ctx.lineTo(6 - stride, 26);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#93582a';
  ctx.beginPath();
  ctx.ellipse(-4, 6, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping harder while boosting.
  const wingLift = t.flapTimer > 0 ? -14 : Math.sin(t.runPhase) * 3;
  ctx.fillStyle = '#5d3717';
  ctx.beginPath();
  ctx.ellipse(-2, -2 + wingLift * 0.4, 18, 11, -0.5 + wingLift * 0.02, 0, Math.PI * 2);
  ctx.fill();
  // Head + beak + wattle.
  ctx.fillStyle = '#8c5a2b';
  ctx.beginPath();
  ctx.arc(24, -20, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(34, -24);
  ctx.lineTo(46, -19);
  ctx.lineTo(34, -15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(28, -8, 4, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(28, -23, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
