// Sunset Sprint — the race: state machine, coins, boost pads, tyre stacks,
// scoring, laps, particles, flashes and the camera. The whole game lives in
// one object, GAME, exposed as window.SunsetSprint for the playtest.
const GAME = {
  state: 'title', // title | countdown | racing | paused | finished
  frozen: false, // a ?shot= state: render it, never simulate it
  player: makeCar(SS_PALETTE.player, 'You'),
  ais: [],
  race: { coinsGot: 0, raceTime: 0, finalScore: 0, playerPosition: 4, lapTimes: [] },
  coins: [],
  pads: [],
  stacks: [],
  particles: [],
  score: 0,
  countdownT: 0,
  flash: null, // { text, until }
  bumpReady: 0,
  camera: { x: 550, y: 300 },
  standings: [],
};

// Total progress (laps + fraction) used to rank cars.
function totalProgress(car) {
  return (car.lap - 1) + car.progress;
}

function setFlash(text, seconds) {
  GAME.flash = { text, until: GAME.race.raceTime + seconds };
}

function spawnParticles(x, y, count, color, speed, life, size) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.4 + Math.random() * 0.6);
    GAME.particles.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: life * (0.6 + Math.random() * 0.4),
      maxLife: life,
      color,
      size: size * (0.6 + Math.random() * 0.8),
    });
  }
  if (GAME.particles.length > 220) {
    GAME.particles.splice(0, GAME.particles.length - 220);
  }
}

function buildCoins() {
  GAME.coins = [];
  for (let i = 0; i < SS_CONFIG.coinCount; i++) {
    const progress = i / SS_CONFIG.coinCount;
    const side = i % 2 === 0 ? -26 : 26;
    const p = SS_TRACK.pointAt(progress);
    const n = SS_TRACK.normalAt(progress);
    GAME.coins.push({
      x: p.x + n.x * side,
      y: p.y + n.y * side,
      progress,
      got: false,
    });
  }
}

function buildPads() {
  GAME.pads = SS_BOOST_SPOTS.map((progress) => {
    const p = SS_TRACK.pointAt(progress);
    return { x: p.x, y: p.y, progress, ready: 0 };
  });
}

function buildStacks() {
  GAME.stacks = SS_TYRE_SPOTS.map((progress, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const p = SS_TRACK.pointAt(progress);
    const n = SS_TRACK.normalAt(progress);
    return {
      x: p.x + n.x * side * (SS_CONFIG.roadHalf + 16),
      y: p.y + n.y * side * (SS_CONFIG.roadHalf + 16),
      progress,
      ready: 0,
    };
  });
}

function resetRace() {
  GAME.player = makeCar(SS_PALETTE.player, 'You');
  GAME.ais = SS_AIS.map((def) => {
    const car = makeCar(def.color, def.name);
    car.cruise = def.cruise;
    car.offset = def.offset;
    return car;
  });
  placeOnGrid(GAME.player, 0.975, -26);
  const grid = [
    [0.962, -26],
    [0.949, 26],
    [0.936, -26],
  ];
  GAME.ais.forEach((car, i) => placeOnGrid(car, grid[i][0], grid[i][1]));
  GAME.race.coinsGot = 0;
  GAME.race.raceTime = 0;
  GAME.race.finalScore = 0;
  GAME.race.playerPosition = 4;
  GAME.race.lapTimes = [];
  GAME.score = 0;
  GAME.particles = [];
  GAME.flash = null;
  GAME.bumpReady = 0;
  GAME.standings = [];
  buildCoins();
  buildPads();
  buildStacks();
}

function startRace() {
  resetRace();
  GAME.state = 'countdown';
  GAME.countdownT = 3;
}

function playerPosition() {
  const mine = totalProgress(GAME.player);
  let ahead = 0;
  for (const ai of GAME.ais) {
    if (totalProgress(ai) > mine) ahead++;
  }
  return ahead + 1;
}

// A car crossed the start line forward. For the player it is a lap (or the
// finish); for an AI it just keeps the field honest.
function onLineCross(car, isPlayer) {
  if (!car.passedHalf) return;
  car.passedHalf = false;
  car.lap += 1;
  if (isPlayer) {
    GAME.race.lapTimes.push(GAME.race.raceTime - (car.lapStart || 0));
    car.lapStart = GAME.race.raceTime;
    if (car.lap > SS_CONFIG.laps) {
      finishRace();
      return;
    }
    GAME.score += SS_CONFIG.lapBonus;
    setFlash('LAP ' + car.lap + '/' + SS_CONFIG.laps, 1.6);
  } else if (car.lap > SS_CONFIG.laps && !car.finished) {
    // An AI that finished keeps its time for the standings.
    car.finished = true;
    car.finishTime = GAME.race.raceTime;
  }
}

function finishRace() {
  GAME.state = 'finished';
  GAME.race.playerPosition = playerPosition();
  const timeBonus = Math.max(
    0,
    SS_CONFIG.timeBonusBase - GAME.race.raceTime * SS_CONFIG.timeBonusRate,
  );
  GAME.race.finalScore =
    GAME.score +
    SS_CONFIG.placeBonus[GAME.race.playerPosition - 1] +
    Math.round(timeBonus);
  const rows = [
    { name: 'You', time: GAME.race.raceTime, total: totalProgress(GAME.player), me: true },
  ];
  for (const ai of GAME.ais) {
    rows.push({
      name: ai.name,
      time: ai.finished ? ai.finishTime : null,
      total: totalProgress(ai),
      me: false,
    });
  }
  rows.sort((a, b) => b.total - a.total);
  GAME.standings = rows;
}

function updateCarLap(car, prevProgress, isPlayer) {
  const d = car.progress - prevProgress;
  if (d < -0.5) {
    // Forward wrap across the line.
    onLineCross(car, isPlayer);
  } else if (d > 0.5) {
    // Backwards across the line: never a lap.
    car.passedHalf = false;
  } else if (prevProgress < 0.5 && car.progress >= 0.5) {
    // Crossed halfway going forward. (A car that starts at progress 0.975
    // has not passed halfway: it is about to cross the line for the start,
    // not for a lap.)
    car.passedHalf = true;
  }
}

function updateRace(dt) {
  const now = GAME.race.raceTime;
  if (GAME.state === 'title') {
    // Attract mode: the AI cars circle the track behind the title.
    for (const ai of GAME.ais) {
      const prev = ai.progress;
      updateAI(ai, dt, totalProgress(ai));
      updateCarLap(ai, prev, false);
    }
    return;
  }
  if (GAME.state === 'countdown') {
    GAME.countdownT -= dt;
    if (GAME.countdownT <= 0) {
      GAME.state = 'racing';
      setFlash('GO!', 1.2);
    }
    return;
  }
  if (GAME.state !== 'racing') return;

  GAME.race.raceTime += dt;
  const t = GAME.race.raceTime;
  const p = GAME.player;

  const prevP = p.progress;
  updatePlayer(p, dt, t);
  updateCarLap(p, prevP, true);
  if (GAME.state !== 'racing') return; // the player may have finished

  const playerTotal = totalProgress(p);
  for (const ai of GAME.ais) {
    const prev = ai.progress;
    updateAI(ai, dt, playerTotal);
    updateCarLap(ai, prev, false);
  }
  GAME.race.playerPosition = playerPosition();

  // Coins: collect, score, a little speed kick, a gold burst.
  for (const coin of GAME.coins) {
    if (coin.got) continue;
    if (Math.hypot(coin.x - p.x, coin.y - p.y) < SS_CONFIG.coinRadius) {
      coin.got = true;
      GAME.race.coinsGot += 1;
      GAME.score += SS_CONFIG.coinScore;
      p.speed = Math.min(p.speed + SS_CONFIG.coinBoost, SS_CONFIG.topSpeed + 130);
      spawnParticles(coin.x, coin.y, 10, SS_PALETTE.coin, 160, 0.5, 3);
    }
  }

  // Boost pads: 1.1 s of extra top speed, then a 2 s cooldown per pad.
  for (const pad of GAME.pads) {
    if (t < pad.ready) continue;
    if (Math.hypot(pad.x - p.x, pad.y - p.y) < 42) {
      p.boostUntil = t + SS_CONFIG.boostTime;
      pad.ready = t + SS_CONFIG.boostCooldown;
      setFlash('BOOST!', 1);
      spawnParticles(p.x, p.y, 12, SS_PALETTE.boost, 200, 0.5, 3);
    }
  }

  // Tyre stacks: bounce off, lose speed and points, sparks. One hit a second.
  for (const stack of GAME.stacks) {
    if (t < stack.ready) continue;
    const dx = p.x - stack.x;
    const dy = p.y - stack.y;
    const d = Math.hypot(dx, dy);
    if (d < SS_CONFIG.tyreRadius + 13) {
      stack.ready = t + SS_CONFIG.tyreHitCooldown;
      p.speed *= SS_CONFIG.tyreSlow;
      GAME.score = Math.max(0, GAME.score - SS_CONFIG.tyrePenalty);
      const nx = d === 0 ? 1 : dx / d;
      const ny = d === 0 ? 0 : dy / d;
      p.x = stack.x + nx * (SS_CONFIG.tyreRadius + 14);
      p.y = stack.y + ny * (SS_CONFIG.tyreRadius + 14);
      setFlash('CRASH! -50', 1.2);
      spawnParticles(stack.x, stack.y, 16, '#ff9f43', 260, 0.6, 3);
    }
  }

  // Bumping an AI car: both lose a little speed, no points either way.
  for (const ai of GAME.ais) {
    if (collideCars(p, ai) && t >= GAME.bumpReady) {
      GAME.bumpReady = t + 1;
      setFlash('BUMP!', 0.8);
      spawnParticles(p.x, p.y, 6, '#ffffff', 140, 0.35, 2);
    }
  }

  // Grass dust while off the road.
  if (p.offroad && Math.abs(p.speed) > 120 && Math.random() < 0.5) {
    GAME.particles.push({
      x: p.x - Math.cos(p.angle) * 14,
      y: p.y - Math.sin(p.angle) * 14,
      vx: -Math.cos(p.angle) * 40 + (Math.random() - 0.5) * 60,
      vy: -Math.sin(p.angle) * 40 + (Math.random() - 0.5) * 60,
      life: 0.6,
      maxLife: 0.6,
      color: '#cbb37a',
      size: 4,
    });
  }

  // Particles age out.
  for (let i = GAME.particles.length - 1; i >= 0; i--) {
    const pt = GAME.particles[i];
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 1 - 2 * dt;
    pt.vy *= 1 - 2 * dt;
    if (pt.life <= 0) GAME.particles.splice(i, 1);
  }
}

// The debug handle the playtest drives: live state, player and race numbers.
window.SunsetSprint = GAME;
