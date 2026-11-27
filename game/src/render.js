// Gobble or Gone: everything drawn — farmyard, HUD, title and end screens.
// One job: what the player sees. Rules live in world.js.
import { FIELD, GOAL_DISTANCE, GROUND_Y } from './config.js';
import { drawTurkey } from './turkey.js';
import { drawFarmer } from './farmer.js';
import { drawHazards } from './hazards.js';
import { scoreOf, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

function sky(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, '#ff9a3d');
  g.addColorStop(0.45, '#ffb85c');
  g.addColorStop(0.75, '#ffe1a1');
  g.addColorStop(1, '#fff3cf');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#fff0b8';
  ctx.beginPath();
  ctx.arc(820, 92, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 184, 0.45)';
  ctx.beginPath();
  ctx.arc(820, 92, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const x = ((i * 260 + time * 12) % (FIELD.width + 220)) - 110;
    const y = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(x, y, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 34, y + 5, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function farmBackdrop(ctx, scroll) {
  ctx.fillStyle = '#c98a3d';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(240, 290, 480, 330);
  ctx.quadraticCurveTo(720, 368, 960, 330);
  ctx.lineTo(960, 470);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b5772f';
  ctx.beginPath();
  ctx.moveTo(0, 372);
  ctx.quadraticCurveTo(300, 340, 620, 372);
  ctx.quadraticCurveTo(820, 392, 960, 368);
  ctx.lineTo(960, 470);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();
  // Red barn, parallax-slow.
  const bx = 120 - ((scroll * 0.25) % 1400);
  ctx.fillStyle = '#a93226';
  ctx.fillRect(bx, 268, 150, 104);
  ctx.fillStyle = '#7e241a';
  ctx.beginPath();
  ctx.moveTo(bx - 12, 270);
  ctx.lineTo(bx + 75, 218);
  ctx.lineTo(bx + 162, 270);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4e3c2';
  ctx.fillRect(bx + 58, 300, 34, 72);
  ctx.strokeStyle = '#f4e3c2';
  ctx.lineWidth = 3;
  ctx.strokeRect(bx + 58, 300, 34, 72);
  ctx.beginPath();
  ctx.moveTo(bx + 58, 300);
  ctx.lineTo(bx + 92, 372);
  ctx.moveTo(bx + 92, 300);
  ctx.lineTo(bx + 58, 372);
  ctx.stroke();
  // Windmill, further still.
  const wx = 700 - ((scroll * 0.15) % 1400);
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.moveTo(wx - 16, 372);
  ctx.lineTo(wx + 16, 372);
  ctx.lineTo(wx + 8, 250);
  ctx.lineTo(wx - 8, 250);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f4e3c2';
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + 0.5;
    ctx.beginPath();
    ctx.moveTo(wx, 252);
    ctx.lineTo(wx + Math.cos(a) * 46, 252 + Math.sin(a) * 46);
    ctx.stroke();
  }
  // Fence posts scrolling at full speed, then the dirt path.
  ctx.fillStyle = '#8a6d3b';
  const offset = scroll % 90;
  for (let x = -offset; x < FIELD.width + 90; x += 90) {
    ctx.fillRect(x, 396, 10, 56);
  }
  ctx.fillStyle = '#a8763e';
  ctx.fillRect(0, 412, FIELD.width, 8);
  ctx.fillStyle = '#d9a05b';
  ctx.fillRect(0, GROUND_Y, FIELD.width, FIELD.height - GROUND_Y);
  ctx.fillStyle = '#c98d4b';
  for (let i = 0; i < 14; i += 1) {
    const x = ((i * 173 + scroll * 1.0) % (FIELD.width + 120)) - 60;
    ctx.beginPath();
    ctx.ellipse(x, 492 + (i % 3) * 14, 26, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Hay bales rolling past.
  ctx.fillStyle = '#e8c832';
  for (let i = 0; i < 3; i += 1) {
    const x = ((i * 420 + 200 - scroll) % (FIELD.width + 300)) - 150;
    ctx.beginPath();
    ctx.arc(x, 428, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b89a1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, 428, 17, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawHud(ctx, world) {
  const s = world.state;
  const score = scoreOf(s);
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(28, 20, 16, 0.82)';
  ctx.fillRect(0, 0, FIELD.width, 64);
  ctx.fillStyle = '#ffd23d';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${score}`, 18, 28);
  ctx.fillStyle = '#fff3cf';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`BEST ${world.best}`, 18, 52);
  // Distance progress to the forest gate.
  const barX = 250;
  const barW = 380;
  const progress = Math.min(1, s.distance / GOAL_DISTANCE);
  ctx.fillStyle = '#fff3cf';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`DISTANCE  ${Math.floor(s.distance)} m / ${GOAL_DISTANCE} m`, barX + barW / 2, 24);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(barX, 34, barW, 14);
  ctx.fillStyle = '#7ec850';
  ctx.fillRect(barX, 34, barW * progress, 14);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('🌲 FOREST GATE', barX + barW + 62, 46);
  // Lives as hearts.
  ctx.textAlign = 'right';
  ctx.font = '26px sans-serif';
  let hearts = '';
  for (let i = 0; i < 3; i += 1) hearts += i < s.lives ? '❤' : '🖤';
  ctx.fillText(hearts, FIELD.width - 18, 42);
  // Farmer proximity warning.
  if (world.screen === SCREEN_PLAY && s.farmerGap < 190) {
    const blink = Math.floor(world.time * 6) % 2 === 0;
    if (blink) {
      ctx.fillStyle = '#ff3b30';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚠ FARMER CLOSE! RUN! ⚠', FIELD.width / 2, 96);
    }
  }
  // Transient banner (near miss).
  if (world.flash) {
    ctx.fillStyle = '#ffd23d';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.flash, FIELD.width / 2, 128);
  }
  ctx.restore();
}

function panel(ctx, title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(28, 20, 16, 0.78)';
  ctx.fillRect(130, 84, 700, 372);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(130, 84, 700, 372);
  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(title, FIELD.width / 2, 150);
  ctx.fillStyle = '#fff3cf';
  ctx.font = '20px sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, FIELD.width / 2, 196 + i * 34);
  });
  ctx.restore();
}

function drawTitle(ctx, world) {
  panel(ctx, 'GOBBLE OR GONE', [
    "Tom the turkey is on the Thanksgiving menu —",
    'outrun the farmer, dodge the oven and the carving knife,',
    'grab corn on the way, and reach the forest gate 1500 m away!',
    '',
    'MOVE  Arrow keys / WASD / mouse      FLAP  Space / click',
    'PAUSE  P      MUTE  M',
  ], '#ffd23d');
  // Tom, front and centre under the panel, mid-stride on the path.
  drawTurkey(ctx, { ...world.state.turkey, x: 448, y: 462 }, world.time);
  if (Math.floor(world.time * 2) % 2 === 0) {
    ctx.fillStyle = '#ffd23d';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▶ PRESS SPACE ◀', FIELD.width / 2, 430);
  }
}

function drawEnd(ctx, world, won) {
  const s = world.state;
  if (won) {
    panel(ctx, 'ESCAPED!', [
      'Tom burst through the forest gate —',
      'no Thanksgiving dinner this year!',
      '',
      `FINAL SCORE  ${scoreOf(s)}      BEST  ${world.best}`,
      `DISTANCE  ${Math.floor(s.distance)} m      NEAR MISSES  ${s.nearMiss}`,
      '',
      'PRESS R OR SPACE TO RUN AGAIN',
    ], '#7ec850');
  } else {
    panel(ctx, 'CAUGHT!', [
      'The farmer got Tom — Thanksgiving dinner is served...',
      '...unless you run faster next time.',
      '',
      `FINAL SCORE  ${scoreOf(s)}      BEST  ${world.best}`,
      `DISTANCE  ${Math.floor(s.distance)} m of ${GOAL_DISTANCE} m`,
      '',
      'PRESS R OR SPACE TO RUN AGAIN',
    ], '#ff3b30');
  }
}

export function render(ctx, world) {
  const s = world.state;
  const scroll = world.screen === SCREEN_PLAY ? s.distance * 20 : world.time * 40;
  sky(ctx, world.time);
  farmBackdrop(ctx, scroll);
  if (world.screen === SCREEN_TITLE) {
    drawHazards(ctx, s.hazards, world.time);
    drawFarmer(ctx, s.farmer);
    drawTitle(ctx, world);
    return;
  }
  drawHazards(ctx, s.hazards, world.time);
  drawFarmer(ctx, s.farmer);
  drawTurkey(ctx, s.turkey, world.time);
  drawHud(ctx, world);
  if (world.screen === SCREEN_PAUSED) {
    panel(ctx, 'PAUSED', ['Tom is catching his breath.', '', 'PRESS P TO KEEP RUNNING'], '#fff3cf');
  } else if (world.screen === SCREEN_OVER) {
    drawEnd(ctx, world, false);
  } else if (world.screen === SCREEN_WIN) {
    drawEnd(ctx, world, true);
  }
}
