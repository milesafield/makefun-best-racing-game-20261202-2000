// Sunset Sprint — deterministic screenshot states (?shot=start|play|end).
// A shot is a frozen frame: the state is built once and never simulated,
// so a screenshot is the same every time it is taken.
function clampCamera(x, y) {
  const cfg = SS_CONFIG;
  const hw = cfg.canvasW / 2 / cfg.cameraScale;
  const hh = cfg.canvasH / 2 / cfg.cameraScale;
  return {
    x: Math.max(hw, Math.min(cfg.worldW - hw, x)),
    y: Math.max(hh, Math.min(cfg.worldH - hh, y)),
  };
}

function applyShot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  resetRace();
  GAME.frozen = true;

  if (shot === 'start') {
    // Title screen: the grid is set and the rivals wait on the start
    // straight behind the title.
    GAME.state = 'title';
    const spots = [0.995, 0.03, 0.07];
    GAME.ais.forEach((ai, i) => {
      const p = SS_TRACK.pointAt(spots[i]);
      const t = SS_TRACK.tangentAt(spots[i]);
      ai.x = p.x;
      ai.y = p.y;
      ai.angle = Math.atan2(t.y, t.x);
      ai.speed = 0;
      ai.progress = spots[i];
      ai.lap = 1;
      ai.hint = Math.round(spots[i] * SS_TRACK.count);
    });
    GAME.camera = { x: 560, y: 300 };
  } else if (shot === 'play') {
    // Mid-race, lap 2: the player is mid-pack, chasing the leaders.
    GAME.state = 'racing';
    GAME.race.raceTime = 68.42;
    GAME.race.lapTimes = [33.5];
    GAME.race.coinsGot = 9;
    GAME.race.playerPosition = 2;
    GAME.score = 2450;
    const p = GAME.player;
    const pp = SS_TRACK.pointAt(0.55);
    const pt = SS_TRACK.tangentAt(0.55);
    p.x = pp.x;
    p.y = pp.y;
    p.angle = Math.atan2(pt.y, pt.x);
    p.speed = 430;
    p.progress = 0.55;
    p.lap = 2;
    p.passedHalf = true;
    p.lapStart = 34.92;
    p.hint = Math.round(0.55 * SS_TRACK.count);
    const aiSpots = [0.58, 0.52, 0.49];
    GAME.ais.forEach((ai, i) => {
      const ap = SS_TRACK.pointAt(aiSpots[i]);
      const at = SS_TRACK.tangentAt(aiSpots[i]);
      ai.x = ap.x;
      ai.y = ap.y;
      ai.angle = Math.atan2(at.y, at.x);
      ai.speed = 420;
      ai.progress = aiSpots[i];
      ai.lap = 2;
      ai.hint = Math.round(aiSpots[i] * SS_TRACK.count);
    });
    for (let i = 0; i < 9; i++) GAME.coins[i].got = true;
    GAME.camera = clampCamera(
      p.x + Math.cos(p.angle) * SS_CONFIG.cameraLook,
      p.y + Math.sin(p.angle) * SS_CONFIG.cameraLook,
    );
  } else if (shot === 'end') {
    // Results: the player won, P1, total 84.36 s, 21 coins, 11840 points.
    GAME.state = 'finished';
    GAME.race.raceTime = 84.36;
    GAME.race.lapTimes = [27.9, 28.1, 28.36];
    GAME.race.coinsGot = 21;
    GAME.race.finalScore = 11840;
    GAME.race.playerPosition = 1;
    GAME.score = 3600;
    const p = GAME.player;
    const pp = SS_TRACK.pointAt(0.02);
    const pt = SS_TRACK.tangentAt(0.02);
    p.x = pp.x;
    p.y = pp.y;
    p.angle = Math.atan2(pt.y, pt.x);
    p.speed = 0;
    p.progress = 0.02;
    p.lap = 4;
    p.hint = Math.round(0.02 * SS_TRACK.count);
    const aiSpots = [0.97, 0.94, 0.9];
    const aiTimes = [86.12, 88.45, 91.03];
    GAME.ais.forEach((ai, i) => {
      const ap = SS_TRACK.pointAt(aiSpots[i]);
      const at = SS_TRACK.tangentAt(aiSpots[i]);
      ai.x = ap.x;
      ai.y = ap.y;
      ai.angle = Math.atan2(at.y, at.x);
      ai.speed = 0;
      ai.progress = aiSpots[i];
      ai.lap = 3;
      ai.finished = true;
      ai.finishTime = aiTimes[i];
      ai.hint = Math.round(aiSpots[i] * SS_TRACK.count);
    });
    for (let i = 0; i < 21; i++) GAME.coins[i].got = true;
    GAME.standings = [
      { name: 'You', time: 84.36, total: 3.02, me: true },
      { name: 'Mara', time: 86.12, total: 2.97, me: false },
      { name: 'Juno', time: 88.45, total: 2.94, me: false },
      { name: 'Pip', time: 91.03, total: 2.9, me: false },
    ];
    GAME.camera = clampCamera(
      p.x + Math.cos(p.angle) * SS_CONFIG.cameraLook,
      p.y + Math.sin(p.angle) * SS_CONFIG.cameraLook,
    );
  }
  return true;
}
