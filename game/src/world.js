// Feathered Fugitive — the simulation: the turkey, the farmer, the obstacles, the
// pickups, the zones. No drawing here, no input here: step() takes the input and
// returns what happened, so the game, the screenshots and the tests all run the
// same rules.
import {
  VIEW, GROUND_Y, GRAVITY, JUMP_VELOCITY, DOUBLE_JUMP_VELOCITY,
  BASE_SPEED, MAX_SPEED, SPEED_RAMP, WIN_DISTANCE_M, METERS_PER_PX,
  TURKEY, LIVES_START, FARMER_START_GAP, FARMER_MAX_GAP, FARMER_CATCH_GAP,
  ZONES, OBSTACLE_TYPES, PICKUP_TYPES,
} from './config.js';
import { makeRandom } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_OVER = 4;
export const EVENT_ZONE = 8;
export const EVENT_SHIELD = 16;

function obstacleForZone(random, zoneIndex) {
  const table = [
    ['fence', 'fence', 'hay', 'knifeDrop', 'mud', 'fence', 'hay'],
    ['fence', 'hay', 'knifeSwing', 'knifeDrop', 'mud', 'hay', 'knifeSwing'],
    ['oven', 'knifeSwing', 'knifeDrop', 'oven', 'hay', 'knifeSwing', 'mud'],
  ];
  return random.pick(table[zoneIndex]);
}

export function createWorld(seed) {
  const world = {
    state: null,
    random: makeRandom(seed),
    seed,
    reset(nextSeed) {
      if (nextSeed !== undefined) {
        world.seed = nextSeed;
        world.random = makeRandom(nextSeed);
      }
      world.state = {
        time: 0,
        distancePx: 0,
        speed: BASE_SPEED,
        score: 0,
        lives: LIVES_START,
        farmerGap: FARMER_START_GAP,
        shieldTime: 0,
        invulnTime: 0,
        player: { y: GROUND_Y, vy: 0, jumpsUsed: 0, sliding: false, onGround: true },
        obstacles: [],
        pickups: [],
        particles: [],
        zoneIndex: 0,
        bannerTime: 0,
        over: null,
        bestScore: 0,
        distanceSinceSpawn: 0,
        nextGap: 500,
        mudSlow: false,
      };
    },
    // One fixed step. Returns a bitmask of EVENT_* so the caller can play sounds.
    step(dt, input) {
      const s = world.state;
      if (s.over) return EVENT_NONE;
      let events = EVENT_NONE;
      s.time += dt;
      s.speed = Math.min(MAX_SPEED, BASE_SPEED + s.time * SPEED_RAMP);
      const inMud = s.obstacles.some(
        (o) => o.type === 'mud' && o.x < TURKEY.x + TURKEY.width && o.x + o.w > TURKEY.x && s.player.onGround,
      );
      s.mudSlow = inMud;
      const runSpeed = inMud ? s.speed * 0.55 : s.speed;
      s.distancePx += runSpeed * dt;
      const distanceM = s.distancePx * METERS_PER_PX;

      // The farmer: clean running opens the gap, mud and stumbles close it.
      s.farmerGap = Math.min(FARMER_MAX_GAP, s.farmerGap + (inMud ? -45 : 3) * dt);

      // Zone changes get a banner and a gobble.
      const zoneIndex = distanceM >= ZONES[2].from ? 2 : distanceM >= ZONES[1].from ? 1 : 0;
      if (zoneIndex !== s.zoneIndex) {
        s.zoneIndex = zoneIndex;
        s.bannerTime = 2.5;
        events |= EVENT_ZONE;
      }
      if (s.bannerTime > 0) s.bannerTime -= dt;
      if (s.shieldTime > 0) s.shieldTime -= dt;
      if (s.invulnTime > 0) s.invulnTime -= dt;

      // --- Player physics: jump, double jump, slide. ---
      const player = s.player;
      const jumps = input.consumeJump();
      for (let i = 0; i < jumps; i += 1) {
        if (player.onGround && player.jumpsUsed === 0) {
          player.vy = JUMP_VELOCITY;
          player.jumpsUsed = 1;
          player.onGround = false;
          player.sliding = false;
        } else if (!player.onGround && player.jumpsUsed === 1) {
          player.vy = DOUBLE_JUMP_VELOCITY;
          player.jumpsUsed = 2;
        }
      }
      player.sliding = input.slideHeld && player.onGround;
      player.vy += GRAVITY * dt;
      const wasAirborne = !player.onGround;
      player.y += player.vy * dt;
      if (player.y >= GROUND_Y) {
        if (wasAirborne && player.vy > 500) world.spawnDust(TURKEY.x + 20, GROUND_Y, 6);
        player.y = GROUND_Y;
        player.vy = 0;
        player.jumpsUsed = 0;
        player.onGround = true;
      } else {
        player.onGround = false;
      }

      // --- Spawning: obstacles and pickups march in from the right. ---
      s.distanceSinceSpawn += runSpeed * dt;
      if (s.distanceSinceSpawn >= s.nextGap) {
        s.distanceSinceSpawn = 0;
        // Space obstacles in running time, not pixels, so the gaps feel the
        // same as the speed rises (and stay jumpable: a single jump covers
        // ~0.71 s of run, so the next obstacle is never closer than 0.9 s).
        s.nextGap = world.random.range(0.9, 1.6) * s.speed;
        world.spawnPattern();
      }

      // --- Move and age everything. ---
      for (const obstacle of s.obstacles) {
        obstacle.x -= runSpeed * dt;
        if (obstacle.type === 'knifeSwing') {
          obstacle.angle += obstacle.angleVel * dt;
          if (obstacle.angle > 0.95 || obstacle.angle < -0.95) obstacle.angleVel *= -1;
        }
        if (obstacle.type === 'knifeDrop' && obstacle.state === 'falling') {
          obstacle.vy += 3200 * dt;
          obstacle.y += obstacle.vy * dt;
          if (obstacle.y >= GROUND_Y - obstacle.h) {
            obstacle.y = GROUND_Y - obstacle.h;
            obstacle.state = 'stuck';
            world.spawnDust(obstacle.x + 10, GROUND_Y, 4);
          }
        }
        if (obstacle.type === 'oven') {
          obstacle.flameTime += dt;
          if (world.random.next() < dt * 14) {
            s.particles.push({
              x: obstacle.x + world.random.range(8, obstacle.w - 8),
              y: obstacle.y - 4,
              vx: world.random.range(-12, 12),
              vy: world.random.range(-90, -40),
              life: world.random.range(0.3, 0.7),
              maxLife: 0.7,
              size: world.random.range(3, 7),
              color: world.random.pick(['#ffb703', '#fb8500', '#ff5d3b']),
            });
          }
        }
      }
      for (const pickup of s.pickups) pickup.x -= runSpeed * dt;
      for (const particle of s.particles) {
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 300 * dt;
        particle.life -= dt;
      }
      s.particles = s.particles.filter((p) => p.life > 0);
      s.obstacles = s.obstacles.filter((o) => o.x + o.w > -80);
      s.pickups = s.pickups.filter((p) => p.x > -60);

      // --- Collisions: the turkey's box against every obstacle and pickup. ---
      const height = player.sliding ? TURKEY.slideHeight : TURKEY.height;
      const top = player.y - height;
      const turkey = { x: TURKEY.x, y: top, w: TURKEY.width, h: height };
      const vulnerable = s.invulnTime <= 0;
      for (const obstacle of s.obstacles) {
        if (obstacle.cleared) continue;
        if (obstacle.x > TURKEY.x + TURKEY.width) continue;
        if (obstacle.x + obstacle.w < TURKEY.x) {
          obstacle.cleared = true;
          s.score += OBSTACLE_TYPES[obstacle.type].points;
          continue;
        }
        if (obstacle.type === 'mud') continue;
        let hit = false;
        if (obstacle.type === 'knifeSwing') {
          const blade = world.swingBlade(obstacle);
          const closestX = Math.max(turkey.x, Math.min(blade.x, turkey.x + turkey.w));
          const closestY = Math.max(turkey.y, Math.min(blade.y, turkey.y + turkey.h));
          const dx = blade.x - closestX;
          const dy = blade.y - closestY;
          hit = dx * dx + dy * dy < 26 * 26;
        } else if (obstacle.type === 'knifeDrop' && obstacle.state === 'falling') {
          hit = obstacle.x < turkey.x + turkey.w && obstacle.x + obstacle.w > turkey.x
            && obstacle.y < turkey.y + turkey.h && obstacle.y + obstacle.h > turkey.y;
        } else {
          hit = obstacle.x < turkey.x + turkey.w && obstacle.x + obstacle.w > turkey.x
            && obstacle.y < turkey.y + turkey.h && obstacle.y + obstacle.h > turkey.y;
        }
        if (hit && vulnerable) {
          if (s.shieldTime > 0) {
            s.shieldTime = 0;
            s.invulnTime = 1.0;
            s.farmerGap = Math.max(FARMER_CATCH_GAP + 30, s.farmerGap - 20);
            events |= EVENT_SHIELD;
            world.spawnBurst(TURKEY.x + 32, top + 20, '#f4d35e', 14);
          } else {
            s.lives -= 1;
            s.invulnTime = 1.2;
            s.farmerGap = Math.max(FARMER_CATCH_GAP + 20, s.farmerGap - 70);
            events |= EVENT_HIT;
            world.spawnBurst(TURKEY.x + 32, top + 20, '#e63946', 16);
            if (s.lives <= 0) {
              s.over = 'caught';
              events |= EVENT_OVER;
              return events;
            }
          }
        }
      }
      for (const pickup of s.pickups) {
        if (pickup.taken) continue;
        if (pickup.x < turkey.x + turkey.w && pickup.x + 34 > turkey.x
          && pickup.y < turkey.y + turkey.h && pickup.y + 34 > turkey.y) {
          pickup.taken = true;
          const def = PICKUP_TYPES[pickup.kind];
          s.score += def.points;
          if (def.shieldSeconds) s.shieldTime = def.shieldSeconds;
          events |= EVENT_PICKUP;
          world.spawnBurst(pickup.x + 17, pickup.y + 17, def.color, 10);
        }
      }
      s.pickups = s.pickups.filter((p) => !p.taken);

      // --- Score, win, and the farmer catching up. ---
      s.score += runSpeed * dt * 0.06;
      if (distanceM >= WIN_DISTANCE_M) {
        s.over = 'escaped';
        events |= EVENT_OVER;
        return events;
      }
      if (s.farmerGap <= FARMER_CATCH_GAP) {
        s.over = 'caught';
        events |= EVENT_OVER;
      }
      return events;
    },
    swingBlade(obstacle) {
      const pivotX = obstacle.x + obstacle.w / 2;
      const pivotY = 330;
      const rope = 190;
      return {
        x: pivotX + Math.sin(obstacle.angle) * rope,
        y: pivotY + Math.cos(obstacle.angle) * rope,
        pivotX,
        pivotY,
      };
    },
    spawnPattern() {
      const s = world.state;
      const type = obstacleForZone(world.random, s.zoneIndex);
      const x = VIEW.width + 60;
      if (type === 'knifeSwing') {
        s.obstacles.push({ type, x, y: 0, w: 40, h: 150, angle: -0.8, angleVel: 1.5 });
      } else if (type === 'knifeDrop') {
        s.obstacles.push({ type, x: x + 120, y: -140, w: 44, h: 90, vy: 0, state: 'falling' });
      } else if (type === 'oven') {
        s.obstacles.push({ type, x, y: GROUND_Y - OBSTACLE_TYPES.oven.height, w: 120, h: 132, flameTime: 0 });
      } else if (type === 'mud') {
        s.obstacles.push({ type, x, y: GROUND_Y - 18, w: 170, h: 18 });
      } else {
        const def = OBSTACLE_TYPES[type];
        s.obstacles.push({ type, x, y: GROUND_Y - def.height, w: def.width, h: def.height });
      }
      // A snack often rides just past an obstacle: risk a jump, earn the corn.
      const roll = world.random.next();
      if (roll < 0.55) {
        const kind = roll < 0.4 ? 'corn' : roll < 0.5 ? 'pie' : 'feather';
        s.pickups.push({ kind, x: x + 150, y: kind === 'corn' ? GROUND_Y - 150 : GROUND_Y - 90, taken: false });
      } else if (roll < 0.75) {
        s.pickups.push({ kind: 'corn', x: x + 90, y: GROUND_Y - 60, taken: false });
      }
    },
    spawnDust(x, y, count) {
      const s = world.state;
      for (let i = 0; i < count; i += 1) {
        s.particles.push({
          x: x + world.random.range(-14, 14), y: y - world.random.range(0, 6),
          vx: world.random.range(-50, 30), vy: world.random.range(-70, -10),
          life: world.random.range(0.25, 0.5), maxLife: 0.5,
          size: world.random.range(2, 5), color: '#d9c1a3',
        });
      }
    },
    spawnBurst(x, y, color, count) {
      const s = world.state;
      for (let i = 0; i < count; i += 1) {
        s.particles.push({
          x, y,
          vx: world.random.range(-160, 160), vy: world.random.range(-200, 40),
          life: world.random.range(0.3, 0.7), maxLife: 0.7,
          size: world.random.range(3, 6), color,
        });
      }
    },
  };
  world.reset();
  return world;
}
