// Feathered Fugitive — bootstrap and game loop. The page reads ?shot=<scene> to
// stage one deterministic frame for a screenshot, ?selftest=1 to play itself with
// the autopilot and report the result, and otherwise runs the game for a person:
// title screen, run, caught-or-escaped screen, restart.
import { VIEW, STEP } from './config.js';
import { createWorld, EVENT_HIT, EVENT_OVER, EVENT_PICKUP, EVENT_SHIELD, EVENT_ZONE } from './world.js';
import { draw, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createInput, attachInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot, autopilotJumps } from './shots.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
const world = createWorld(seed);
const input = createInput();
const audio = createAudio();
attachInput(input, canvas);

let screen = SCREEN_TITLE;
let time = 0;
let bestScore = 0;
try {
  bestScore = Number(window.localStorage.getItem('feathered-fugitive-best') || 0) || 0;
} catch {
  bestScore = 0;
}
world.state.bestScore = bestScore;

// Read-only hook for automated play-tests (never used by the game itself).
window.__game = {
  screen: () => screen,
  snapshot: () => ({
    screen,
    score: Math.floor(world.state.score),
    distanceM: Math.floor(world.state.distancePx / 50),
    lives: world.state.lives,
    over: world.state.over,
    farmerGap: Math.round(world.state.farmerGap),
    speed: Math.round(world.state.speed),
    obstacles: world.state.obstacles.length,
    zone: world.state.zoneIndex,
  }),
};

function saveBest() {
  try {
    window.localStorage.setItem('feathered-fugitive-best', String(Math.floor(bestScore)));
  } catch {
    // Best score is a nicety; a storage failure must never stop the game.
  }
}

function setStatus(text) {
  if (statusLine) statusLine.textContent = text;
}

function playEvents(events) {
  if (events & EVENT_PICKUP) audio.pickup();
  if (events & EVENT_SHIELD) audio.feather();
  if (events & EVENT_HIT) audio.hit();
  if (events & EVENT_ZONE) audio.gobble();
  if (events & EVENT_OVER) {
    if (world.state.over === 'escaped') audio.escaped();
    else audio.caught();
  }
}

function startRun() {
  world.reset(seed);
  world.state.bestScore = bestScore;
  screen = SCREEN_PLAY;
  audio.unlock();
  setStatus('Running! Jump the fences, dodge the knives, outrun the farmer.');
}

// --- Screenshot mode: one staged frame, then stop. ---
const shotName = params.get('shot');
if (shotName) {
  const staged = stageShot(shotName, world);
  world.state.bestScore = Math.max(bestScore, Math.floor(staged.best));
  draw(ctx, world, staged.screen, 2.5);
  document.title = `SHOT ${shotName} ready`;
  window.__shotReady = true;
} else if (params.get('selftest')) {
  // --- Self-test mode: the autopilot plays the real game headlessly. ---
  const errors = [];
  window.addEventListener('error', (event) => errors.push(String(event.message)));
  world.reset(seed);
  const pilot = createInput();
  let steps = 0;
  let overAt = null;
  // Drive with the same autopilot the screenshot scenes use.
  while (steps < 120 * 60) {
    const jumps = autopilotJumps(world, 320);
    for (let j = 0; j < jumps; j += 1) pilot.queueJump();
    const events = world.step(STEP, pilot);
    steps += 1;
    if (events & EVENT_OVER) {
      overAt = steps / 60;
      break;
    }
  }
  const result = {
    steps,
    seconds: +(steps / 60).toFixed(1),
    over: world.state.over,
    overAtSeconds: overAt,
    score: Math.floor(world.state.score),
    distanceM: Math.floor(world.state.distancePx / 50),
    lives: world.state.lives,
    obstaclesSeen: world.state.obstacles.length,
    errors,
  };
  const pre = document.createElement('pre');
  pre.id = 'selftest';
  pre.textContent = JSON.stringify(result);
  document.body.appendChild(pre);
  document.title = `SELFTEST ${JSON.stringify(result)}`;
  draw(ctx, world, world.state.over ? SCREEN_OVER : SCREEN_PLAY, steps / 60);
  window.__shotReady = true;
  window.__selftest = result;
} else {
  // --- Live game loop. ---
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    time += elapsed;
    if (input.consumeMute()) {
      const muted = audio.toggleMute();
      setStatus(muted ? 'Sound off.' : 'Sound on.');
    }
    if (screen === SCREEN_TITLE) {
      if (input.consumeAny()) startRun();
      // The title turkey idles in place; the farm scrolls gently behind it.
      world.state.distancePx += 12 * elapsed;
    } else if (screen === SCREEN_PLAY) {
      accumulator += elapsed;
      let guard = 0;
      while (accumulator >= STEP && guard < 5) {
        const events = world.step(STEP, input);
        playEvents(events);
        accumulator -= STEP;
        guard += 1;
        if (world.state.over) {
          screen = SCREEN_OVER;
          bestScore = Math.max(bestScore, Math.floor(world.state.score));
          world.state.bestScore = bestScore;
          saveBest();
          setStatus(
            world.state.over === 'escaped'
              ? `Escaped! Score ${Math.floor(world.state.score)}. Press R to run again.`
              : `Caught! Score ${Math.floor(world.state.score)}. Press R to run again.`,
          );
          break;
        }
      }
    } else if (screen === SCREEN_OVER) {
      if (input.consumeRestart() || input.consumeAny()) startRun();
    }
    draw(ctx, world, screen, time);
    requestAnimationFrame(frame);
  }
  setStatus('Feathered Fugitive: press Space or click to start the escape.');
  draw(ctx, world, SCREEN_TITLE, 0);
  requestAnimationFrame(frame);
}
