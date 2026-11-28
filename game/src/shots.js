// Screenshot scenes behind ?shot=title|play|kitchen|end, and the autopilot that
// drives them. Each scene plays the real rules forward from a fresh world for a
// fixed number of steps, so the frame is what a short game really looks like and
// the same seed always gives the same frame. The end scene's pilot reacts late,
// so it is caught out once the knives speed up, as a hurried player is.
import { GROUND_Y, STEP, TURKEY } from './config.js';
import { createInput } from './input.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 4;
const PLAY_SECONDS = 26;
const KITCHEN_SECONDS = 100;
const END_LIMIT_SECONDS = 600;
const HORIZON_PLAY = 320;
const HORIZON_END = 90;

/**
 * How the autopilot decides, each step: how many jumps to queue (0 or 1).
 * A jump lasts ~0.71 s and the turkey's feet clear an obstacle's top only
 * between ~0.12 s and ~0.59 s of the jump, so it fires when the obstacle is
 * about 0.15 s of run ahead of the turkey's front (64 px + 0.15 s of speed):
 * the whole overlap with the obstacle then falls inside the high part of the
 * arc, and the turkey lands just past the far edge. The swinging knife is
 * the exception: the turkey only jumps when the blade will be low at the
 * moment it reaches the pivot (then the jump carries it over the blade);
 * when the blade will be mid-arc, staying on the ground is safe and jumping
 * into it is not.
 */
export function autopilotJumps(world, horizonPx) {
  const s = world.state;
  const player = s.player;
  const speed = s.speed;
  let nearest = null;
  for (const obstacle of s.obstacles) {
    if (obstacle.x + obstacle.w < TURKEY.x) continue;
    if (nearest === null || obstacle.x < nearest.x) nearest = obstacle;
  }
  let jump = false;
  if (nearest !== null) {
    const dx = nearest.x - TURKEY.x;
    if (dx <= horizonPx) {
      const jumpAt = TURKEY.width + 0.15 * speed;
      if (nearest.type === 'fence' || nearest.type === 'hay' || nearest.type === 'oven' || nearest.type === 'mud') {
        jump = dx < jumpAt;
      } else if (nearest.type === 'knifeSwing') {
        const tArrive = Math.max(0, (nearest.x + nearest.w / 2 - TURKEY.x) / speed);
        let angle = nearest.angle + nearest.angleVel * tArrive;
        const span = 1.9; // the swing bounces between -0.95 and +0.95 radians
        angle = ((angle + 0.95) % (2 * span) + 2 * span) % (2 * span) - 0.95;
        if (angle > 0.95) angle = span - angle;
        const bladeLow = Math.abs(angle) < 0.66;
        jump = bladeLow && dx < 190;
      } else if (nearest.type === 'knifeDrop') {
        jump = nearest.state === 'stuck' && dx < jumpAt;
      }
    }
  }
  if (!jump && player.onGround && nearest === null) {
    // Grab a high snack only when the road ahead is clear.
    for (const pickup of s.pickups) {
      const dx = pickup.x - TURKEY.x;
      if (dx > 0 && dx < 130 && pickup.y < GROUND_Y - 100) {
        jump = true;
        break;
      }
    }
  }
  if (jump) {
    if (player.onGround) return 1;
    // Second jump near the apex only for the oven: a double jump stays
    // airborne ~0.95 s, which can carry the turkey onto the next obstacle when
    // the gaps are tight, so it is never spent on fences, hay or knives.
    if (nearest !== null && nearest.type === 'oven' && player.jumpsUsed === 1 && player.y < 470) return 1;
  }
  return 0;
}

function drive(world, seconds, horizonPx) {
  const input = createInput();
  for (let index = 0; index < seconds / STEP; index += 1) {
    const jumps = autopilotJumps(world, horizonPx);
    for (let j = 0; j < jumps; j += 1) input.queueJump();
    const events = world.step(STEP, input);
    if (events & 4) break; // EVENT_OVER
  }
}

/**
 * Set `world` to the named scene (title, play, kitchen or end; any other name is
 * title) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    drive(world, TITLE_SECONDS, HORIZON_PLAY);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const seconds = name === 'play' ? PLAY_SECONDS : name === 'kitchen' ? KITCHEN_SECONDS : END_LIMIT_SECONDS;
  const horizon = name === 'end' ? HORIZON_END : HORIZON_PLAY;
  drive(world, seconds, horizon);
  const over = world.state.over !== null;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
