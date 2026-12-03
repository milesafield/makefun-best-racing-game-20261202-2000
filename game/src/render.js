// Sunset Sprint — everything drawn: the track, cars, particles, HUD,
// minimap and every screen. All art is procedural Canvas; no images,
// no fonts, no sounds are loaded from anywhere.
function fmtTime(t) {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  const c = Math.floor((t * 100) % 100);
  return (
    String(m).padStart(2, '0') +
    ':' +
    String(s).padStart(2, '0') +
    '.' +
    String(c).padStart(2, '0')
  );
}

function drawTrack(ctx) {
  const cfg = SS_CONFIG;
  const P = SS_PALETTE;
  const S = SS_TRACK.samples;
  const N = SS_TRACK.count;

  // Grass: two-tone vertical stripes across the whole world.
  ctx.fillStyle = P.grassA;
  ctx.fillRect(0, 0, cfg.worldW, cfg.worldH);
  ctx.fillStyle = P.grassB;
  for (let x = 0; x < cfg.worldW; x += 160) {
    ctx.fillRect(x, 0, 80, cfg.worldH);
  }

  // Sand on the outside of the hairpin (right side, around progress 0.33).
  ctx.fillStyle = P.sand;
  ctx.beginPath();
  ctx.ellipse(1500, 480, 110, 190, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Road: a white ribbon first, asphalt over it, so 3 px white edges remain.
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(S[0].x, S[0].y);
    for (let i = 1; i < N; i++) ctx.lineTo(S[i].x, S[i].y);
    ctx.closePath();
  };
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  path();
  ctx.strokeStyle = P.edge;
  ctx.lineWidth = cfg.roadHalf * 2;
  ctx.stroke();
  path();
  ctx.strokeStyle = P.asphalt;
  ctx.lineWidth = cfg.roadHalf * 2 - 6;
  ctx.stroke();
  // Yellow dashed centreline.
  path();
  ctx.strokeStyle = P.center;
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 22]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Red-white kerbs on the outside of the two sharp bends.
  drawKerbs(ctx, 0.3, 0.38);
  drawKerbs(ctx, 0.56, 0.64);

  // Finish line: a 6x2 checker across the road at progress 0, then START.
  const p0 = SS_TRACK.pointAt(0);
  const t0 = SS_TRACK.tangentAt(0);
  const n0 = SS_TRACK.normalAt(0);
  ctx.save();
  ctx.translate(p0.x, p0.y);
  ctx.rotate(Math.atan2(t0.y, t0.x));
  const cellW = (cfg.roadHalf * 2) / 6;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 6; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? P.finishDark : P.finishLight;
      ctx.fillRect(-8 + r * 8, -cfg.roadHalf + c * cellW, 8, cellW);
    }
  }
  ctx.restore();
  const sp = SS_TRACK.pointAt(0.012);
  const st = SS_TRACK.tangentAt(0.012);
  ctx.save();
  ctx.translate(sp.x, sp.y);
  ctx.rotate(Math.atan2(st.y, st.x));
  ctx.fillStyle = P.startText;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('START', 0, 0);
  ctx.restore();
}

// Kerb segments along the outer edge of the road between two progress points.
// "Outer" is the side pointing away from the track's centroid.
function drawKerbs(ctx, from, to) {
  const P = SS_PALETTE;
  const cx = 800;
  const cy = 500;
  const N = SS_TRACK.count;
  const i0 = Math.floor(from * N);
  const i1 = Math.floor(to * N);
  let k = 0;
  for (let i = i0; i < i1; i += 3) {
    const p = SS_TRACK.pointAt(i / N);
    const t = SS_TRACK.tangentAt(i / N);
    const n = SS_TRACK.normalAt(i / N);
    const outward = (p.x - cx) * n.x + (p.y - cy) * n.y > 0 ? 1 : -1;
    const ex = p.x + n.x * outward * (SS_CONFIG.roadHalf + 5);
    const ey = p.y + n.y * outward * (SS_CONFIG.roadHalf + 5);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(Math.atan2(t.y, t.x));
    ctx.fillStyle = k % 2 === 0 ? P.kerbRed : P.kerbWhite;
    ctx.fillRect(-7, -6, 14, 12);
    ctx.restore();
    k++;
  }
}

function drawCar(ctx, car, isPlayer) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(1, 3, 19, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Acceleration flame behind the car.
  if (isPlayer && SS_INPUT.throttle() > 0 && Math.abs(car.speed) > 120) {
    const flick = 10 + Math.random() * 8;
    ctx.fillStyle = '#ff9f43';
    ctx.beginPath();
    ctx.moveTo(-16, -4);
    ctx.lineTo(-16 - flick, 0);
    ctx.lineTo(-16, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(-16 - flick * 0.55, 0);
    ctx.lineTo(-16, 2);
    ctx.closePath();
    ctx.fill();
  }
  // Wheels.
  ctx.fillStyle = '#14161a';
  ctx.fillRect(8, -11, 9, 4);
  ctx.fillRect(8, 7, 9, 4);
  ctx.fillRect(-13, -11, 9, 4);
  ctx.fillRect(-13, 7, 9, 4);
  // Body: long nose, cockpit, rear wing.
  ctx.fillStyle = car.color;
  ctx.beginPath();
  ctx.moveTo(19, 0);
  ctx.lineTo(10, -7);
  ctx.lineTo(-12, -7);
  ctx.lineTo(-15, -4);
  ctx.lineTo(-15, 4);
  ctx.lineTo(-12, 7);
  ctx.lineTo(10, 7);
  ctx.closePath();
  ctx.fill();
  // Rear wing.
  ctx.fillStyle = '#1d2026';
  ctx.fillRect(-19, -11, 4, 22);
  // Cockpit and helmet.
  ctx.fillStyle = '#20242c';
  ctx.beginPath();
  ctx.ellipse(-1, 0, 6, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(2, 0, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Name tag above AI cars.
  if (!isPlayer) {
    ctx.save();
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = 'rgba(10,14,22,0.65)';
    const w = ctx.measureText(car.name).width + 10;
    ctx.fillRect(car.x - w / 2, car.y - 34, w, 17);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(car.name, car.x, car.y - 18);
    ctx.restore();
  }
}

function drawWorld(ctx) {
  const P = SS_PALETTE;
  drawTrack(ctx);

  // Boost pads: green triple chevrons along the direction of travel.
  for (const pad of GAME.pads) {
    const t = SS_TRACK.tangentAt(pad.progress);
    ctx.save();
    ctx.translate(pad.x, pad.y);
    ctx.rotate(Math.atan2(t.y, t.x));
    ctx.fillStyle = P.boost;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 14 - 4, -13);
      ctx.lineTo(i * 14 + 8, 0);
      ctx.lineTo(i * 14 - 4, 13);
      ctx.lineTo(i * 14 + 1, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Tyre stacks: dark rings at the roadside.
  for (const stack of GAME.stacks) {
    ctx.fillStyle = P.tyreRing;
    ctx.beginPath();
    ctx.arc(stack.x, stack.y, SS_CONFIG.tyreRadius + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.tyre;
    ctx.beginPath();
    ctx.arc(stack.x, stack.y, SS_CONFIG.tyreRadius - 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3e47';
    ctx.beginPath();
    ctx.arc(stack.x - 4, stack.y - 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Coins: gold, gently pulsing with race time.
  const pulse = 1 + 0.08 * Math.sin(GAME.race.raceTime * 5);
  for (const coin of GAME.coins) {
    if (coin.got) continue;
    ctx.fillStyle = P.coinEdge;
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, 11 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.coin;
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, 8 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(coin.x - 2, coin.y - 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Particles.
  for (const pt of GAME.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Cars: AI first, player on top.
  for (const ai of GAME.ais) drawCar(ctx, ai, false);
  drawCar(ctx, GAME.player, true);
}

function drawMinimap(ctx) {
  const P = SS_PALETTE;
  const x0 = SS_CONFIG.canvasW - 220;
  const y0 = 16;
  const w = 204;
  const h = 128;
  ctx.fillStyle = P.hudPanel;
  ctx.fillRect(x0 - 8, y0 - 8, w + 16, h + 16);
  const S = SS_TRACK.samples;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of S) {
    if (s.x < minX) minX = s.x;
    if (s.y < minY) minY = s.y;
    if (s.x > maxX) maxX = s.x;
    if (s.y > maxY) maxY = s.y;
  }
  const sx = w / (maxX - minX);
  const sy = h / (maxY - minY);
  const sc = Math.min(sx, sy);
  const ox = x0 + (w - (maxX - minX) * sc) / 2;
  const oy = y0 + (h - (maxY - minY) * sc) / 2;
  const map = (x, y) => [ox + (x - minX) * sc, oy + (y - minY) * sc];
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  S.forEach((s, i) => {
    const [mx, my] = map(s.x, s.y);
    if (i === 0) ctx.moveTo(mx, my);
    else ctx.lineTo(mx, my);
  });
  ctx.closePath();
  ctx.stroke();
  const dot = (car, color, r) => {
    const [mx, my] = map(car.x, car.y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
  };
  for (const ai of GAME.ais) dot(ai, ai.color, 3.5);
  dot(GAME.player, '#ffffff', 4.5);
}

function drawHUD(ctx) {
  const P = SS_PALETTE;
  const r = GAME.race;
  ctx.textBaseline = 'alphabetic';
  // Top-left panel: lap, time, position, score.
  ctx.fillStyle = P.hudPanel;
  ctx.fillRect(16, 16, 250, 96);
  ctx.fillStyle = P.hud;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LAP ' + Math.min(GAME.player.lap, 3) + '/3', 30, 46);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = P.hudDim;
  ctx.fillText(fmtTime(r.raceTime), 30, 74);
  ctx.fillText('P' + r.playerPosition + '/4', 150, 74);
  ctx.fillStyle = P.hud;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('SCORE ' + GAME.score, 30, 100);
  // Top-centre: coins.
  ctx.fillStyle = P.hudPanel;
  ctx.fillRect(SS_CONFIG.canvasW / 2 - 70, 16, 140, 40);
  ctx.fillStyle = P.coin;
  ctx.beginPath();
  ctx.arc(SS_CONFIG.canvasW / 2 - 44, 36, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.hud;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(r.coinsGot + '/' + SS_CONFIG.coinCount, SS_CONFIG.canvasW / 2 - 26, 43);
  // Minimap top-right.
  drawMinimap(ctx);
  // Bottom-right speedometer.
  const kmh = Math.round(Math.abs(GAME.player.speed) * SS_CONFIG.kmh);
  ctx.fillStyle = P.hudPanel;
  ctx.fillRect(SS_CONFIG.canvasW - 240, SS_CONFIG.canvasH - 96, 224, 80);
  ctx.fillStyle = P.hud;
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(String(kmh), SS_CONFIG.canvasW - 76, SS_CONFIG.canvasH - 40);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = P.hudDim;
  ctx.fillText('km/h', SS_CONFIG.canvasW - 28, SS_CONFIG.canvasH - 40);
  const frac = Math.min(1, Math.abs(GAME.player.speed) / SS_CONFIG.topSpeed);
  ctx.fillStyle = '#2a2f38';
  ctx.fillRect(SS_CONFIG.canvasW - 224, SS_CONFIG.canvasH - 30, 192, 8);
  ctx.fillStyle = frac > 0.85 ? P.boost : P.title;
  ctx.fillRect(SS_CONFIG.canvasW - 224, SS_CONFIG.canvasH - 30, 192 * frac, 8);
  // Off-road warning.
  if (GAME.player.offroad && GAME.state === 'racing') {
    ctx.fillStyle = '#ffb020';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OFF TRACK — SLOW!', SS_CONFIG.canvasW / 2, 84);
  }
  // Centre flash.
  if (GAME.flash && GAME.race.raceTime < GAME.flash.until) {
    const left = GAME.flash.until - GAME.race.raceTime;
    ctx.globalAlpha = Math.min(1, left * 2);
    ctx.fillStyle = P.title;
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(GAME.flash.text, SS_CONFIG.canvasW / 2, SS_CONFIG.canvasH / 2 - 120);
    ctx.globalAlpha = 1;
  }
}

function drawButton(ctx, b, label) {
  const hovered = SS_INPUT.hoveredButton() === b;
  ctx.fillStyle = hovered ? SS_PALETTE.buttonHover : SS_PALETTE.button;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = SS_PALETTE.buttonText;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

function drawTitle(ctx) {
  const W = SS_CONFIG.canvasW;
  const H = SS_CONFIG.canvasH;
  ctx.fillStyle = 'rgba(8, 10, 18, 0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = SS_PALETTE.title;
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText('SUNSET SPRINT', W / 2, 190);
  ctx.fillStyle = '#ffffff';
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText('3 laps. 3 rivals. 26 coins. One sunset.', W / 2, 240);
  ctx.fillStyle = '#d8dee9';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Arrows / WASD to drive  ·  P to pause  ·  R to restart', W / 2, 300);
  ctx.fillText('Coins +100  ·  Green pads boost  ·  Tyre stacks -50', W / 2, 332);
  const b = { x: W / 2 - 130, y: 380, w: 260, h: 58, action: () => startRace() };
  SS_INPUT.setButtons([b]);
  drawButton(ctx, b, 'START RACE');
  ctx.fillStyle = '#9aa3b2';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('or press Enter', W / 2, 470);
}

function drawCountdown(ctx) {
  const n = Math.max(1, Math.ceil(GAME.countdownT));
  ctx.fillStyle = 'rgba(8, 10, 18, 0.35)';
  ctx.fillRect(0, 0, SS_CONFIG.canvasW, SS_CONFIG.canvasH);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 120px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(n), SS_CONFIG.canvasW / 2, SS_CONFIG.canvasH / 2 + 40);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(8, 10, 18, 0.6)';
  ctx.fillRect(0, 0, SS_CONFIG.canvasW, SS_CONFIG.canvasH);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', SS_CONFIG.canvasW / 2, 260);
  const resume = { x: SS_CONFIG.canvasW / 2 - 130, y: 310, w: 260, h: 54, action: () => { GAME.state = 'racing'; } };
  const restart = { x: SS_CONFIG.canvasW / 2 - 130, y: 380, w: 260, h: 54, action: () => startRace() };
  SS_INPUT.setButtons([resume, restart]);
  drawButton(ctx, resume, 'RESUME');
  drawButton(ctx, restart, 'RESTART');
}

function drawResults(ctx) {
  const r = GAME.race;
  const W = SS_CONFIG.canvasW;
  ctx.fillStyle = 'rgba(8, 10, 18, 0.62)';
  ctx.fillRect(0, 0, W, SS_CONFIG.canvasH);
  ctx.textAlign = 'center';
  ctx.fillStyle = SS_PALETTE.title;
  ctx.font = 'bold 52px system-ui, sans-serif';
  ctx.fillText('P' + r.playerPosition + '  —  RACE COMPLETE', W / 2, 130);
  const best = r.lapTimes.length ? Math.min(...r.lapTimes) : 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Total  ' + fmtTime(r.raceTime) + '     Best lap  ' + fmtTime(best), W / 2, 185);
  ctx.fillText('Coins  ' + r.coinsGot + '/' + SS_CONFIG.coinCount + '     Final score  ' + r.finalScore, W / 2, 222);
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('STANDINGS', W / 2, 280);
  ctx.font = '20px system-ui, sans-serif';
  GAME.standings.forEach((row, i) => {
    const time = row.time == null ? '—' : fmtTime(row.time);
    ctx.fillStyle = row.me ? SS_PALETTE.title : '#d8dee9';
    ctx.fillText((i + 1) + '.  ' + row.name + '     ' + time, W / 2, 316 + i * 32);
  });
  const b = { x: W / 2 - 130, y: 480, w: 260, h: 58, action: () => startRace() };
  SS_INPUT.setButtons([b]);
  drawButton(ctx, b, 'RACE AGAIN');
  ctx.fillStyle = '#9aa3b2';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('or press R', W / 2, 570);
}

// Camera: follow the player with a look-ahead, clamped inside the world.
function updateCamera() {
  if (GAME.frozen) return;
  const cfg = SS_CONFIG;
  const p = GAME.player;
  if (GAME.state === 'title') {
    GAME.camera.x = 560;
    GAME.camera.y = 300;
    return;
  }
  const tx = p.x + Math.cos(p.angle) * cfg.cameraLook;
  const ty = p.y + Math.sin(p.angle) * cfg.cameraLook;
  const hw = cfg.canvasW / 2 / cfg.cameraScale;
  const hh = cfg.canvasH / 2 / cfg.cameraScale;
  GAME.camera.x = Math.max(hw, Math.min(cfg.worldW - hw, tx));
  GAME.camera.y = Math.max(hh, Math.min(cfg.worldH - hh, ty));
}

function render(ctx) {
  const cfg = SS_CONFIG;
  updateCamera();
  ctx.clearRect(0, 0, cfg.canvasW, cfg.canvasH);
  ctx.save();
  ctx.scale(cfg.cameraScale, cfg.cameraScale);
  ctx.translate(cfg.canvasW / 2 / cfg.cameraScale - GAME.camera.x, cfg.canvasH / 2 / cfg.cameraScale - GAME.camera.y);
  drawWorld(ctx);
  ctx.restore();
  if (GAME.state === 'title') {
    drawHUD(ctx);
    drawTitle(ctx);
  } else if (GAME.state === 'countdown') {
    drawHUD(ctx);
    drawCountdown(ctx);
  } else if (GAME.state === 'paused') {
    drawHUD(ctx);
    drawPaused(ctx);
  } else if (GAME.state === 'finished') {
    drawHUD(ctx);
    drawResults(ctx);
  } else {
    SS_INPUT.setButtons([]);
    drawHUD(ctx);
  }
}
