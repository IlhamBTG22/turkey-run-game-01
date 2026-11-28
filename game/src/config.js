// Gobble Dash — shared constants: the playfield, the turkey's physics, the
// three stages of the escape, and the autumn palette every scene is drawn in.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 468;
export const TURKEY_X = 210;
export const PX_PER_METER = 46;

export const GRAVITY = 2400; // px/s^2
export const JUMP_VELOCITY = 880;
export const FLAP_VELOCITY = 620;
export const MAX_FALL = 1500;

export const START_HEARTS = 3;
export const CORN_SCORE = 10;
export const GOLDEN_CORN_SCORE = 50;
export const DISTANCE_SCORE_PER_METER = 1;

export const FARMER_MAX_GAP = 340; // px of breathing room at most
export const FARMER_START_GAP = 250;
export const FARMER_CATCH_GAP = 6;

// Each stage: how far to run, how fast the world scrolls, how often hazards
// and corn appear, and the colours of sky, land and accents.
export const STAGES = [
  {
    name: 'Stage 1 · The Farmyard',
    lengthMeters: 420,
    speed: 265,
    hazardEvery: [1.5, 2.4], // seconds between hazards, min..max
    cornEvery: [1.1, 2.0],
    hazards: ['fence', 'knife', 'puddle'],
    sky: ['#ffd9a0', '#ff9e64'],
    far: '#c96f3f',
    mid: '#a8542c',
    ground: '#7c4a21',
    groundTop: '#a06a33',
    accent: '#ffb347',
    indoor: false,
  },
  {
    name: 'Stage 2 · The Cornfield',
    lengthMeters: 520,
    speed: 315,
    hazardEvery: [1.2, 2.0],
    cornEvery: [1.0, 1.8],
    hazards: ['fence', 'knife', 'fox', 'puddle'],
    sky: ['#ffc98a', '#f07f4a'],
    far: '#b85a30',
    mid: '#8f4423',
    ground: '#6e3f1c',
    groundTop: '#8f5c28',
    accent: '#ffd23f',
    indoor: false,
  },
  {
    name: 'Stage 3 · The Kitchen',
    lengthMeters: 620,
    speed: 360,
    hazardEvery: [1.0, 1.8],
    cornEvery: [1.1, 2.0],
    hazards: ['oven', 'knife', 'fox', 'fence'],
    sky: ['#5a3a52', '#3a2438'],
    far: '#4a2f42',
    mid: '#38222f',
    ground: '#4c3a44',
    groundTop: '#6b5560',
    accent: '#ff7b54',
    indoor: true,
  },
];

export const COLORS = {
  turkeyBody: '#f4e3c2',
  turkeyWing: '#d9b77c',
  turkeyTail: ['#c0392b', '#e67e22', '#f1c40f', '#8e5a2b', '#a93226'],
  beak: '#f39c12',
  wattle: '#e74c3c',
  farmerSkin: '#f2c79b',
  farmerShirt: '#b03a2e',
  farmerPants: '#2e4a62',
  farmerHat: '#e8c96a',
  corn: '#ffd23f',
  cornDark: '#e0a81e',
  heart: '#e74c3c',
  heartEmpty: 'rgba(255,255,255,0.25)',
  ink: '#2b1608',
  paper: '#fff6e5',
};
