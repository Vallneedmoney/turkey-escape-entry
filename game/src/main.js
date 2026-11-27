// Gobble or Gone: boot + game loop.
// One job: wire input, audio, world and rendering together, and run the loop.
import { FIELD } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, resetWorld, startRun, stepWorld, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7') || 7;

const world = createWorld(seed);
const input = createInput(canvas);
const sfx = createAudio();
let lastStatus = '';

function announce(text) {
  if (text !== lastStatus) {
    lastStatus = text;
    status.textContent = text;
  }
}

function describe() {
  const s = world.state;
  if (world.screen === SCREEN_TITLE) return 'Gobble or Gone. Title screen. Press Space to run.';
  if (world.screen === SCREEN_PLAY) return `Running. Score ${Math.floor(s.distance) + s.bonus}. ${s.lives} lives. ${Math.floor(s.distance)} metres of 1500.`;
  if (world.screen === SCREEN_PAUSED) return 'Paused. Press P to keep running.';
  if (world.screen === SCREEN_OVER) return `Caught! Final score ${Math.floor(s.distance) + s.bonus}. Press R to run again.`;
  if (world.screen === SCREEN_WIN) return `Escaped! Final score ${Math.floor(s.distance) + s.bonus}. Press R to run again.`;
  return '';
}

// Screenshot staging: ?shot=title|play|nearmiss|end|win renders one honest
// frame of the real game, then keeps rendering so the frame is stable.
const shot = params.get('shot');
if (shot) {
  resetWorld(world, seed);
  stageShot(shot, world);
  render(ctx, world);
  announce(describe());
  window.__game = { world, stageShot };
} else {
  let last = performance.now();
  let pauseLatch = false;
  let muteLatch = false;

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    world.time += world.screen === SCREEN_PLAY ? 0 : dt;
    const inp = input.read();
    if (inp.muted && !muteLatch) {
      world.muted = sfx.toggleMute();
    }
    muteLatch = inp.muted;
    if (inp.paused && !pauseLatch) {
      if (world.screen === SCREEN_PLAY) world.screen = SCREEN_PAUSED;
      else if (world.screen === SCREEN_PAUSED) world.screen = SCREEN_PLAY;
    }
    pauseLatch = inp.paused;

    if (world.screen === SCREEN_TITLE) {
      world.time += dt;
      if (inp.anyKey || inp.flap) {
        sfx.unlock();
        startRun(world);
      }
      // Attract mode: the yard scrolls behind the title.
      world.state.distance += 2 * dt;
    } else if (world.screen === SCREEN_PLAY) {
      if (inp.anyKey) sfx.unlock();
      stepWorld(world, inp, dt, sfx);
    } else if (world.screen === SCREEN_PAUSED) {
      if (inp.anyKey) sfx.unlock();
    } else if (world.screen === SCREEN_OVER || world.screen === SCREEN_WIN) {
      world.time += dt;
      if (inp.restart || inp.flap || inp.anyKey) {
        sfx.unlock();
        startRun(world);
      }
    }
    render(ctx, world);
    announce(describe());
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__game = { world, startRun, resetWorld };
}
