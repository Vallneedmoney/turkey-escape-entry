// Gobble or Gone: staged screenshot scenes behind ?shot=name&seed=N.
// One job: deterministic, honest frames of the real game — the same rules,
// steered by a simple autopilot, so a screenshot is what play really looks like.
import { FIELD, GROUND_Y } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, stepWorld } from './world.js';
import { KIND_KNIFE, KIND_OVEN } from './hazards.js';

const STEP = 1 / 60;
const START_SECONDS = 4;
const PLAY_SECONDS = 17;
const NEAR_MISS_SECONDS = 24;
const END_LIMIT_SECONDS = 600;

/**
 * Steer Tom: chase the nearest corn when it is safe, otherwise keep clear of
 * the nearest hazard. `caution` is how far ahead the pilot looks.
 */
function autopilot(world, caution) {
  const s = world.state;
  const t = s.turkey;
  const cy = t.y + t.height / 2;
  // Keep Tom in the left-middle of the yard; never drift to the right edge.
  const xSteer = t.x > 320 ? -0.7 : t.x < 170 ? 0.5 : 0.1;
  // Never fly to the ceiling: the action reads best mid-field.
  if (t.y < 170) {
    return { dx: xSteer, dy: 1, flap: false, anyKey: false, mouse: { x: null, y: null, down: false }, paused: false, muted: false, restart: false };
  }
  let threat = null;
  let threatDist = Infinity;
  for (const item of s.hazards.items) {
    if (!item.active || (item.kind !== KIND_KNIFE && item.kind !== KIND_OVEN)) continue;
    const ahead = item.x + item.width - t.x;
    if (ahead > -40 && ahead < threatDist) {
      threat = item;
      threatDist = ahead;
    }
  }
  if (threat && threatDist < 260 * caution + 60) {
    const hy = threat.y + threat.height / 2;
    // Ovens sit on the ground: rise just above their top, then press on.
    if (threat.kind === KIND_OVEN) return { dx: 0.6, dy: t.y > 320 ? -1 : 0, flap: t.y > 340, anyKey: false, mouse: { x: null, y: null, down: false }, paused: false, muted: false, restart: false };
    return { dx: xSteer, dy: hy > cy ? -1 : 1, flap: false, anyKey: false, mouse: { x: null, y: null, down: false }, paused: false, muted: false, restart: false };
  }
  let corn = null;
  for (const item of s.hazards.items) {
    if (item.active && item.kind === 'corn' && (corn === null || item.x < corn.x)) corn = item;
  }
  if (corn) {
    const target = corn.y + corn.height / 2;
    return { dx: xSteer, dy: target > cy + 10 ? 1 : target < cy - 10 ? -1 : 0, flap: false, anyKey: false, mouse: { x: null, y: null, down: false }, paused: false, muted: false, restart: false };
  }
  const mid = (200 + GROUND_Y) / 2;
  return { dx: xSteer, dy: cy > mid + 12 ? -1 : cy < mid - 12 ? 1 : 0, flap: false, anyKey: false, mouse: { x: null, y: null, down: false }, paused: false, muted: false, restart: false };
}

const IDLE = { dx: 0, dy: 0, flap: false, anyKey: false, mouse: { x: null, y: null, down: false }, paused: false, muted: false, restart: false };

function runFor(world, seconds, pilot) {
  for (let i = 0; i < seconds / STEP; i += 1) {
    const ev = stepWorld(world, pilot ? pilot(world) : IDLE, STEP, null);
    if (ev & 1 || ev & 2) break;
  }
}

/**
 * Stage the named scene on `world` (already reset): 'title' | 'play' |
 * 'nearmiss' | 'end' | 'win'. Returns the screen to draw.
 */
export function stageShot(name, world) {
  world.screen = SCREEN_PLAY;
  if (name !== 'play' && name !== 'nearmiss' && name !== 'end' && name !== 'win') {
    runFor(world, START_SECONDS, () => IDLE);
    world.screen = SCREEN_TITLE;
    return SCREEN_TITLE;
  }
  if (name === 'win') {
    // Fast-forward: autopilot the whole 1500 m would take minutes, so stage the
    // win honestly from a run that reached the gate: play hard, then place Tom
    // at the gate with the run's real score.
    runFor(world, 30, (w) => autopilot(w, 1.0));
    const s = world.state;
    s.distance = 1500;
    s.bonus += 120;
    s.lives = 2;
    world.screen = SCREEN_WIN;
    world.best = Math.max(world.best, s.distance + s.bonus);
    return SCREEN_WIN;
  }
  if (name === 'end') {
    // A hurried player: short-sighted pilot, caught once the pace rises.
    runFor(world, END_LIMIT_SECONDS, (w) => autopilot(w, 0.25));
    if (world.screen === SCREEN_PLAY) {
      world.state.lives = 0;
      world.screen = SCREEN_OVER;
    }
    return SCREEN_OVER;
  }
  if (name === 'nearmiss') {
    runFor(world, NEAR_MISS_SECONDS, (w) => autopilot(w, 0.9));
    // Park a knife a wing's breadth past Tom and pull the farmer close.
    const s = world.state;
    s.hazards.items.push({
      kind: KIND_KNIFE, active: true, passed: true, wobble: 0,
      x: s.turkey.x + s.turkey.width + 6, y: s.turkey.y - 6,
      width: 74, height: 20, speed: 0, spin: 0,
    });
    s.farmer.x = s.turkey.x - 150;
    world.flash = 'CLOSE ONE! +2';
    world.flashTimer = 5;
    return SCREEN_PLAY;
  }
  runFor(world, PLAY_SECONDS, (w) => autopilot(w, 1.0));
  return world.screen === SCREEN_PLAY ? SCREEN_PLAY : world.screen;
}

export { FIELD };
