// Gobble or Gone — Tom's Great Escape: shared tuning numbers.
// One job: every magic number the game balances on lives here.
export const FIELD = { width: 960, height: 540 };
export const GROUND_Y = 452; // top of the dirt path the turkey runs on
export const GOAL_DISTANCE = 1500; // metres to the forest gate: reach it and Tom escapes
export const PLAYER = {
  x: 200,
  y: 300,
  width: 64,
  height: 56,
  speed: 300, // px per second, up/down/left/right
  flapBoost: 260, // extra forward speed while flapping
  flapTime: 0.45, // seconds a flap lasts
  flapCooldown: 0.9,
};
export const FARMER = {
  width: 72,
  height: 96,
  lunge: 130, // px the farmer surges forward when Tom is hurt
  catchGap: 46, // gap in px at which the farmer grabs Tom
  warnGap: 190, // gap under which the HUD flashes FARMER CLOSE!
};
export const WORLD = {
  baseSpeed: 150, // world scroll px/s at the start
  maxSpeed: 330, // world scroll px/s at full ramp
  rampPerMetre: 0.09, // extra px/s per metre travelled
  pxPerMetre: 20,
  startLives: 3,
  invulnSeconds: 2.0,
};
export const SPAWN = {
  ovenEvery: [2.6, 4.2], // seconds between ovens (shrinks as speed rises)
  knifeEvery: [1.5, 2.6],
  cornEvery: [0.9, 1.7],
  featherEvery: [14, 22], // a golden feather shows up rarely
};
export const SCORE = { corn: 10, feather: 50, metre: 1 };
