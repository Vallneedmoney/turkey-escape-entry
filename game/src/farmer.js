// Gobble or Gone: the farmer — the chase.
// One job: the pursuer. He runs along the ground from the left, surges when
// Tom is hurt, and grabs Tom when the gap closes while Tom is low enough
// to reach. Tom can buy room by flying high — but the knives own the sky.
import { FARMER, GROUND_Y } from './config.js';

export function createFarmer() {
  return {
    x: -90, // off the left edge, closing in
    y: 380,
    width: FARMER.width,
    height: FARMER.height,
    runPhase: 0,
    mood: 'chasing', // chasing | grabbing
  };
}

/** Farmer speed trails the scroll speed, so Tom can pull away by running well. */
export function updateFarmer(f, turkey, scrollSpeed, dt, hurt) {
  if (hurt) f.x += FARMER.lunge;
  const targetGap = 150;
  const gap = turkey.x - f.x;
  const chase = scrollSpeed * 0.94 + (gap > targetGap ? 26 : 0) - (gap < 90 ? 30 : 0);
  f.x += chase * dt;
  f.x = Math.min(f.x, turkey.x - FARMER.catchGap + 8);
  f.y = GROUND_Y - FARMER.height + 14; // the farmer runs on the ground, always
  f.runPhase += dt * 11;
  f.mood = gap < FARMER.catchGap + 30 ? 'grabbing' : 'chasing';
  return gap;
}

/** Draw the farmer: straw hat, red shirt, blue overalls, pitchfork raised. */
export function drawFarmer(ctx, f) {
  const cx = f.x + f.width / 2;
  const cy = f.y + f.height / 2;
  const stride = Math.sin(f.runPhase) * 8;
  ctx.save();
  ctx.translate(cx, cy);
  // Pitchfork, raised and waving.
  ctx.save();
  ctx.rotate(-0.5 + Math.sin(f.runPhase * 0.5) * 0.06);
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(26, 30);
  ctx.lineTo(44, -52);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(44 + i * 7, -52);
    ctx.lineTo(44 + i * 7, -66);
    ctx.stroke();
  }
  ctx.restore();
  // Legs.
  ctx.strokeStyle = '#2f4d7a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.lineTo(-8 + stride, 34);
  ctx.moveTo(8, 8);
  ctx.lineTo(8 - stride, 34);
  ctx.stroke();
  // Overalls + red shirt.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-20, -22, 40, 34);
  ctx.fillStyle = '#33507e';
  ctx.fillRect(-20, -6, 40, 20);
  ctx.fillStyle = '#e8c832';
  ctx.fillRect(-8, -6, 4, 12);
  ctx.fillRect(4, -6, 4, 12);
  // Arms reaching forward.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(14, -14);
  ctx.lineTo(30, -2);
  ctx.moveTo(14, -8);
  ctx.lineTo(28, 6);
  ctx.stroke();
  // Head: angry eyes, big moustache.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -32, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(5, -36, 2.2, 0, Math.PI * 2);
  ctx.arc(12, -36, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(2, -41);
  ctx.lineTo(8, -39);
  ctx.moveTo(9, -39);
  ctx.lineTo(15, -41);
  ctx.stroke();
  ctx.fillStyle = '#5d3a1a';
  ctx.beginPath();
  ctx.ellipse(8, -26, 8, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e8c832';
  ctx.beginPath();
  ctx.ellipse(0, -44, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -58, 26, 15);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-13, -47, 26, 4);
  ctx.restore();
}
