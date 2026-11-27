// Gobble or Gone: the world — state machine, rules, collisions, scoring.
// One job: the game itself. Rendering lives in render.js, input in input.js.
import { FIELD, GOAL_DISTANCE, GROUND_Y, SCORE, WORLD } from './config.js';
import { createTurkey, updateTurkey } from './turkey.js';
import { createFarmer, updateFarmer } from './farmer.js';
import { createHazards, updateHazards, overlaps, KIND_CORN, KIND_FEATHER } from './hazards.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

export const EVENT_OVER = 1;
export const EVENT_WIN = 2;
export const EVENT_HURT = 4;

export function createWorld(seed = 1) {
  return {
    seed,
    screen: SCREEN_TITLE,
    state: freshState(seed),
    best: 0,
    time: 0,
    flash: '', // transient HUD banner: 'CLOSE ONE!' etc.
    flashTimer: 0,
    muted: false,
  };
}

function freshState(seed) {
  return {
    turkey: createTurkey(),
    farmer: createFarmer(),
    hazards: createHazards(seed),
    distance: 0,
    bonus: 0,
    lives: WORLD.startLives,
    scrollSpeed: WORLD.baseSpeed,
    farmerGap: 260,
    nearMiss: 0,
    over: false,
    won: false,
    cause: '',
  };
}

export function resetWorld(world, seed = 1) {
  world.state = freshState(seed);
  world.screen = SCREEN_TITLE;
  world.time = 0;
  world.flash = '';
  world.flashTimer = 0;
}

export function startRun(world) {
  world.state = freshState(world.seed + Math.floor(Math.random() * 100000));
  world.screen = SCREEN_PLAY;
  world.flash = '';
  world.flashTimer = 0;
}

export function scoreOf(state) {
  return Math.floor(state.distance) * SCORE.metre + state.bonus;
}

/**
 * Advance the run one fixed step. `input` is input.js's read() result.
 * Returns an event bitmask (EVENT_HURT / EVENT_OVER / EVENT_WIN).
 */
export function stepWorld(world, input, dt, sfx) {
  const s = world.state;
  if (world.screen !== SCREEN_PLAY) return 0;
  world.time += dt;
  world.flashTimer = Math.max(0, world.flashTimer - dt);
  if (world.flashTimer === 0) world.flash = '';

  // Speed ramps with distance; the farmer keeps pace just behind it.
  s.scrollSpeed = Math.min(WORLD.maxSpeed, WORLD.baseSpeed + s.distance * WORLD.rampPerMetre);
  s.distance += (s.scrollSpeed * dt) / WORLD.pxPerMetre;

  const flapped = updateTurkey(s.turkey, input, dt, s.scrollSpeed);
  if (flapped && sfx) sfx.flap();

  updateHazards(s.hazards, s.scrollSpeed, dt);

  let events = 0;
  let hurt = false;
  // Pickups and hazards.
  for (const item of s.hazards.items) {
    if (!item.active) continue;
    if (overlaps(s.turkey, item)) {
      if (item.kind === KIND_CORN) {
        item.active = false;
        s.bonus += SCORE.corn;
        if (sfx) sfx.gobble();
      } else if (item.kind === KIND_FEATHER) {
        item.active = false;
        s.bonus += SCORE.feather;
        s.turkey.invuln = Math.max(s.turkey.invuln, 1.5);
        if (sfx) sfx.chime();
      } else if (s.turkey.invuln <= 0) {
        item.active = false;
        hurt = true;
      }
    } else if ((item.kind === 'oven' || item.kind === 'knife') && !item.passed) {
      // A hazard that slips past Tom's nose counts as a near miss.
      const cleared = item.x + item.width < s.turkey.x - 4;
      const closeY = Math.abs(item.y + item.height / 2 - (s.turkey.y + s.turkey.height / 2)) < 90;
      if (cleared && closeY) {
        item.passed = true;
        s.nearMiss += 1;
        s.bonus += 2;
        world.flash = 'CLOSE ONE! +2';
        world.flashTimer = 0.9;
      } else if (cleared) {
        item.passed = true;
      }
    }
  }
  s.hazards.items = s.hazards.items.filter((i) => i.active);

  if (hurt) {
    s.lives -= 1;
    s.turkey.invuln = WORLD.invulnSeconds;
    events |= EVENT_HURT;
    if (sfx) sfx.thud();
  }
  s.farmerGap = updateFarmer(s.farmer, s.turkey, s.scrollSpeed, dt, hurt);

  // The farmer grabs Tom when the gap closes and Tom is low enough to reach.
  const turkeyLow = s.turkey.y + s.turkey.height > GROUND_Y - 80;
  if (s.farmerGap <= 26 && turkeyLow && s.turkey.invuln <= 0) {
    s.lives -= 1;
    s.turkey.invuln = WORLD.invulnSeconds;
    events |= EVENT_HURT;
    if (sfx) sfx.thud();
  }

  if (s.lives <= 0) {
    s.over = true;
    s.cause = 'caught';
    world.screen = SCREEN_OVER;
    world.best = Math.max(world.best, scoreOf(s));
    if (sfx) sfx.caught();
    return events | EVENT_OVER;
  }
  if (s.distance >= GOAL_DISTANCE) {
    s.won = true;
    world.screen = SCREEN_WIN;
    world.best = Math.max(world.best, scoreOf(s));
    if (sfx) sfx.fanfare();
    return events | EVENT_WIN;
  }
  return events;
}

export { FIELD };
