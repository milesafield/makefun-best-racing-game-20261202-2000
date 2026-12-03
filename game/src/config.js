// Sunset Sprint — tuning numbers and palette.
// Every value here is the game's own: a sunset top-down 2D canvas racer,
// 3 laps around a closed loop, 3 AI rivals, coins, boost pads, tyre stacks.
const SS_CONFIG = {
  canvasW: 1280,
  canvasH: 720,
  worldW: 1600,
  worldH: 1000,
  roadHalf: 58,
  samples: 720,
  laps: 3,
  // Player car physics (pixels, seconds, radians).
  accel: 430, // px/s^2
  brake: 640, // px/s^2
  reverseMax: 150, // px/s
  topSpeed: 540, // px/s on road
  grassTop: 210, // px/s on grass
  steer: 2.9, // rad/s at full authority
  drag: 0.35, // 1/s
  grassGrip: 0.45, // steering authority multiplier off road
  grassDrag: 1.1, // extra 1/s drag off road
  kmh: 0.52, // speed display: |speed| * kmh = km/h
  // Coins, boost pads, tyre stacks.
  coinCount: 26,
  coinRadius: 34,
  coinScore: 100,
  coinBoost: 45,
  boostTime: 1.1, // seconds of extra top speed
  boostExtra: 130, // extra top speed while boosting
  boostCooldown: 2, // seconds before the same pad fires again
  tyreRadius: 20,
  tyreHitCooldown: 1, // seconds before the same stack fires again
  tyreSlow: 0.45, // speed multiplier on a hit
  tyrePenalty: 50,
  // Scoring.
  lapBonus: 500,
  placeBonus: [3000, 2000, 1200, 600], // P1..P4
  timeBonusBase: 12000,
  timeBonusRate: 40, // per second of race time
  // Camera: follow the player with a look-ahead, scale world to screen.
  cameraLook: 90,
  cameraScale: 1.2,
};

// The three AI rivals: name, colour, cruise speed, lateral offset from the line.
const SS_AIS = [
  { name: 'Mara', color: '#e5484d', cruise: 438, offset: -26 },
  { name: 'Juno', color: '#22d3ee', cruise: 424, offset: 24 },
  { name: 'Pip', color: '#a78bfa', cruise: 410, offset: 0 },
];

// Track control points: a clockwise loop. Top fast straight, right hairpin,
// bottom chicane, left big curve back to the start/finish on the top straight.
const SS_TRACK_POINTS = [
  [300, 180],
  [700, 165],
  [1100, 180],
  [1360, 280],
  [1460, 480],
  [1340, 680],
  [1060, 820],
  [760, 790],
  [460, 840],
  [210, 660],
  [170, 360],
];

// Boost pads and tyre stacks sit at fixed progress points along the track.
const SS_BOOST_SPOTS = [0.12, 0.38, 0.62, 0.88];
const SS_TYRE_SPOTS = [0.08, 0.2, 0.31, 0.45, 0.55, 0.7, 0.81, 0.93];

const SS_PALETTE = {
  grassA: '#3f9e4d',
  grassB: '#379147',
  sand: '#e8d28a',
  asphalt: '#3a3f46',
  asphaltEdge: '#2f333a',
  edge: '#f5f5f5',
  center: '#ffd23f',
  kerbRed: '#e5484d',
  kerbWhite: '#ffffff',
  finishDark: '#111111',
  finishLight: '#f8f8f8',
  startText: '#ffffff',
  boost: '#39d353',
  boostArrow: '#d1ffd6',
  tyre: '#22242a',
  tyreRing: '#565b66',
  coin: '#ffd23f',
  coinEdge: '#e8a91c',
  player: '#ffb020',
  playerDark: '#c47f0e',
  hud: '#ffffff',
  hudDim: '#d8dee9',
  hudPanel: 'rgba(10, 14, 22, 0.55)',
  title: '#ffd23f',
  button: '#ffb020',
  buttonHover: '#ffc94d',
  buttonText: '#1a1206',
};
