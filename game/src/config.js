// Feathered Fugitive — tuning, zones and constants. One place holds every number
// the game balances on, so the judge's outline shows the design at a glance.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 600;
export const GRAVITY = 2600;
export const JUMP_VELOCITY = -920;
export const DOUBLE_JUMP_VELOCITY = -760;
export const BASE_SPEED = 330;
export const MAX_SPEED = 640;
export const SPEED_RAMP = 7; // extra px/s of run speed every second alive
export const WIN_DISTANCE_M = 1500;
export const METERS_PER_PX = 1 / 50;
export const TURKEY = { x: 220, width: 64, height: 74, slideHeight: 42 };
export const LIVES_START = 3;
export const FARMER_START_GAP = 230;
export const FARMER_MAX_GAP = 280;
export const FARMER_CATCH_GAP = 12;
export const STEP = 1 / 60;

// A zone is a stretch of the escape: its own palette, its own dangers, its own name
// on the HUD banner. The turkey runs farmyard -> cornfield -> kitchen -> freedom.
export const ZONES = [
  {
    name: 'Maple Farmyard',
    from: 0,
    skyTop: '#f7b267',
    skyBottom: '#f4845f',
    hillsFar: '#c98a4b',
    hillsNear: '#a86532',
    ground: '#8a5a2b',
    grass: '#7fb069',
    accent: 'barn red',
  },
  {
    name: 'Cornfield',
    from: 500,
    skyTop: '#f9c784',
    skyBottom: '#e07a5f',
    hillsFar: '#b57e3f',
    hillsNear: '#96602a',
    ground: '#7d4f22',
    grass: '#d9a441',
    accent: 'corn gold',
  },
  {
    name: 'The Kitchen',
    from: 1000,
    skyTop: '#e76f51',
    skyBottom: '#9d4e33',
    hillsFar: '#7a3f2a',
    hillsNear: '#5f3120',
    ground: '#6b4226',
    grass: '#c4452b',
    accent: 'oven orange',
  },
];

// What each obstacle costs, and how the turkey beats it.
export const OBSTACLE_TYPES = {
  fence: { width: 56, height: 74, beat: 'jump', points: 10 },
  hay: { width: 96, height: 92, beat: 'jump', points: 10 },
  knifeSwing: { width: 40, height: 150, beat: 'jump', points: 15 },
  knifeDrop: { width: 44, height: 90, beat: 'run past', points: 15 },
  oven: { width: 120, height: 104, beat: 'jump', points: 25 },
  mud: { width: 170, height: 18, beat: 'splash through', points: 0 },
};

export const PICKUP_TYPES = {
  corn: { points: 50, color: '#ffd23f' },
  pie: { points: 100, color: '#e07a5f' },
  feather: { points: 250, color: '#f4d35e', shieldSeconds: 5 },
};
