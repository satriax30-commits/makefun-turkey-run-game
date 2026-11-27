// stages.js — the escape route: three stages that grow harder from the
// farmyard to the kitchen. Each stage has its own palette, run speed,
// hazard spacing, and a name shown on the HUD and the stage banner.

export const ESCAPE_DISTANCE = 1200;

export const STAGES = [
  {
    id: 'farmyard',
    name: 'STAGE 1 — THE FARMYARD',
    until: 400,
    speed: 300,
    spawnGap: 300,
    sky: ['#f7c873', '#f2a65a'],
    ground: '#b98a4e',
    grass: '#7fae3f',
    banner: 'Run, Gus! The farmer is right behind you!',
  },
  {
    id: 'barnyard',
    name: 'STAGE 2 — THE BARNYARD',
    until: 900,
    speed: 380,
    spawnGap: 250,
    sky: ['#f09a4e', '#e07840'],
    ground: '#a87a42',
    grass: '#6d9c33',
    banner: 'Through the barn — knives on the ground!',
  },
  {
    id: 'kitchen',
    name: 'STAGE 3 — THE KITCHEN',
    until: ESCAPE_DISTANCE,
    speed: 460,
    spawnGap: 210,
    sky: ['#8c4a2f', '#5e2f22'],
    ground: '#6b4a2f',
    grass: '#4a3a2c',
    banner: 'The oven is lit! Dodge the knives — the woods are close!',
  },
];

export function stageFor(distance) {
  for (const s of STAGES) {
    if (distance < s.until) return s;
  }
  return STAGES[STAGES.length - 1];
}

export function stageIndexFor(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].until) return i;
  }
  return STAGES.length - 1;
}
