// Sunset Sprint — cars: one player car and three AI rivals.
// Physics is a simple arcade model: a scalar speed along the heading,
// steering authority that grows with speed and flips in reverse,
// grass that grips less and drags more, and a top speed a boost can lift.
function makeCar(color, name) {
  return {
    x: 0,
    y: 0,
    angle: 0,
    speed: 0,
    lap: 1,
    progress: 0,
    hint: -1,
    dist: 0,
    offroad: false,
    boostUntil: 0,
    boostReady: 0,
    name: name || '',
    color: color || '#ffb020',
    // Lap bookkeeping: a lap only counts after the car passed halfway.
    passedHalf: false,
    lapStart: 0,
    finished: false,
    finishTime: 0,
    // AI only.
    cruise: 0,
    offset: 0,
  };
}

// Place a car on the grid: progress along the line, lateral offset in px.
function placeOnGrid(car, progress, offset) {
  const p = SS_TRACK.pointAt(progress);
  const n = SS_TRACK.normalAt(progress);
  const t = SS_TRACK.tangentAt(progress);
  car.x = p.x + n.x * offset;
  car.y = p.y + n.y * offset;
  car.angle = Math.atan2(t.y, t.x);
  car.speed = 0;
  car.progress = progress;
  car.hint = Math.round(progress * SS_TRACK.count);
  car.dist = Math.abs(offset);
  car.offroad = false;
  car.passedHalf = false;
  car.lap = 1;
  car.finished = false;
  car.boostUntil = 0;
  car.boostReady = 0;
}

// Refresh a car's progress and distance from the centreline after it moves.
function refreshTrack(car) {
  const near = SS_TRACK.nearest(car.x, car.y, car.hint);
  car.hint = near.index;
  car.progress = near.progress;
  car.dist = near.dist;
  car.offroad = near.dist > SS_CONFIG.roadHalf;
}

// The player car: steer, accelerate, brake, drag, grass. Returns nothing;
// the race module reads the car's speed and position.
function updatePlayer(car, dt, now) {
  const c = SS_CONFIG;
  const steerIn = SS_INPUT.steer();
  const throttleIn = SS_INPUT.throttle();
  const boosting = now < car.boostUntil;
  const top = (car.offroad ? c.grassTop : c.topSpeed) + (boosting ? c.boostExtra : 0);

  // Steering authority grows with speed and flips when reversing.
  const authority = Math.min(1, Math.abs(car.speed) / 180) * (car.offroad ? c.grassGrip : 1);
  const dir = car.speed < 0 ? -1 : 1;
  car.angle += steerIn * c.steer * authority * dir * dt;

  if (throttleIn > 0) {
    car.speed += c.accel * dt;
  } else if (throttleIn < 0) {
    car.speed -= c.brake * dt;
    if (car.speed < -c.reverseMax) car.speed = -c.reverseMax;
  }
  // Drag always pulls towards zero; grass adds more.
  let drag = c.drag;
  if (car.offroad) drag += c.grassDrag;
  car.speed -= car.speed * drag * dt;
  if (car.speed > top) car.speed = top;
  if (car.speed < -c.reverseMax) car.speed = -c.reverseMax;

  car.x += Math.cos(car.angle) * car.speed * dt;
  car.y += Math.sin(car.angle) * car.speed * dt;
  // Keep the car inside the world.
  car.x = Math.max(20, Math.min(SS_CONFIG.worldW - 20, car.x));
  car.y = Math.max(20, Math.min(SS_CONFIG.worldH - 20, car.y));
  refreshTrack(car);
}

// An AI rival: chase a point ahead on its own racing line, brake for big
// bends, hold its cruise speed, and rubber-band to the player so the field
// stays close for a whole race.
function updateAI(car, dt, playerTotal) {
  const c = SS_CONFIG;
  // Rubber band: faster when a quarter lap or more behind, slower when ahead.
  const total = (car.lap - 1) + car.progress;
  let cruise = car.cruise;
  if (playerTotal - total > 0.25) cruise *= 1.07;
  else if (total - playerTotal > 0.25) cruise *= 0.95;

  const lookSamples = 26 + car.speed * 0.045;
  const ahead = SS_TRACK.pointAt(car.progress + lookSamples / SS_TRACK.count);
  const n = SS_TRACK.normalAt(car.progress + lookSamples / SS_TRACK.count);
  const tx = ahead.x + n.x * car.offset;
  const ty = ahead.y + n.y * car.offset;
  const want = Math.atan2(ty - car.y, tx - car.x);
  let diff = want - car.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;

  const authority = Math.min(1, Math.abs(car.speed) / 180);
  const turn = Math.max(-1, Math.min(1, diff * 2.2));
  car.angle += turn * c.steer * authority * dt;

  // Brake for a sharp bend or when over cruise speed.
  if (Math.abs(diff) > 0.55 || car.speed > cruise) {
    car.speed -= c.brake * 0.55 * dt;
  } else {
    car.speed += c.accel * 0.8 * dt;
  }
  if (car.speed > cruise) car.speed = cruise;
  if (car.speed < 0) car.speed = 0;

  car.x += Math.cos(car.angle) * car.speed * dt;
  car.y += Math.sin(car.angle) * car.speed * dt;
  car.x = Math.max(20, Math.min(SS_CONFIG.worldW - 20, car.x));
  car.y = Math.max(20, Math.min(SS_CONFIG.worldH - 20, car.y));
  refreshTrack(car);
}

// Two cars that overlap push apart. Returns true when the player was in it.
function collideCars(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy);
  const min = 26;
  if (d >= min || d === 0) return false;
  const nx = dx / d;
  const ny = dy / d;
  const push = (min - d) / 2;
  a.x -= nx * push;
  a.y -= ny * push;
  b.x += nx * push;
  b.y += ny * push;
  const avg = (a.speed + b.speed) / 2;
  a.speed = avg * 0.92;
  b.speed = avg * 0.92;
  return true;
}
