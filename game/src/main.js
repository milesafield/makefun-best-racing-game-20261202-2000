// Sunset Sprint — boot and main loop.
(function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  resetRace();
  applyShot();

  SS_INPUT.bind(canvas, (code) => {
    if (code === 'Enter') {
      if (GAME.state === 'title' || GAME.state === 'finished') startRace();
    } else if (code === 'KeyR') {
      if (
        GAME.state === 'finished' ||
        GAME.state === 'racing' ||
        GAME.state === 'paused'
      ) {
        startRace();
      }
    } else if (code === 'KeyP' || code === 'Escape') {
      if (GAME.state === 'racing') GAME.state = 'paused';
      else if (GAME.state === 'paused') GAME.state = 'racing';
    }
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!GAME.frozen) updateRace(dt);
    render(ctx);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
