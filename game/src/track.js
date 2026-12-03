// Sunset Sprint — the track: a closed Catmull-Rom spline through the control
// points, sampled into SS_CONFIG.samples points. Progress runs 0..1 clockwise
// from the start/finish line on the top straight.
const SS_TRACK = (() => {
  const N = SS_CONFIG.samples;
  const pts = SS_TRACK_POINTS;
  const n = pts.length;

  // Sample the closed spline: each control-point segment gets its fair share
  // of the 720 samples so the total is exact.
  function buildSamples() {
    const out = [];
    const base = Math.floor(N / n);
    let extra = N - base * n;
    for (let i = 0; i < n; i++) {
      const count = base + (extra > 0 ? 1 : 0);
      if (extra > 0) extra--;
      const p0 = pts[(i - 1 + n) % n];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % n];
      const p3 = pts[(i + 2) % n];
      for (let j = 0; j < count; j++) {
        const t = j / count;
        const t2 = t * t;
        const t3 = t2 * t;
        const x =
          0.5 *
          (2 * p1[0] +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y =
          0.5 *
          (2 * p1[1] +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push({ x, y });
      }
    }
    return out;
  }

  const samples = buildSamples();

  // Total length of the loop, for the minimap and for sanity checks.
  let length = 0;
  for (let i = 0; i < N; i++) {
    const a = samples[i];
    const b = samples[(i + 1) % N];
    length += Math.hypot(b.x - a.x, b.y - a.y);
  }

  function wrapIndex(i) {
    return ((i % N) + N) % N;
  }

  // Point on the centreline at progress p (0..1, wraps).
  function pointAt(p) {
    const f = (((p % 1) + 1) % 1) * N;
    const i = Math.floor(f);
    const t = f - i;
    const a = samples[wrapIndex(i)];
    const b = samples[wrapIndex(i + 1)];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }

  // Direction of travel at progress p, as a unit vector.
  function tangentAt(p) {
    const a = pointAt(p);
    const b = pointAt(p + 0.002);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: dx / len, y: dy / len };
  }

  // Left-hand normal at progress p (unit vector, 90 degrees left of travel).
  function normalAt(p) {
    const t = tangentAt(p);
    return { x: -t.y, y: t.x };
  }

  // Nearest centreline sample to (x, y). The hint is the last known index:
  // search +-90 samples around it first, and fall back to a full scan when
  // the hint is stale or the car is far from the line.
  function nearest(x, y, hint) {
    let best = -1;
    let bestD2 = Infinity;
    const scan = (from, to) => {
      for (let k = from; k <= to; k++) {
        const i = wrapIndex(k);
        const s = samples[i];
        const dx = s.x - x;
        const dy = s.y - y;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestD2) {
          bestD2 = d2;
          best = i;
        }
      }
    };
    if (hint >= 0) scan(hint - 90, hint + 90);
    // If the window found nothing close, the hint was wrong: scan everything.
    if (best < 0 || bestD2 > 400 * 400) {
      bestD2 = Infinity;
      scan(0, N - 1);
    }
    const s = samples[best];
    return {
      index: best,
      progress: best / N,
      dist: Math.sqrt(bestD2),
      x: s.x,
      y: s.y,
    };
  }

  return { samples, length, pointAt, tangentAt, normalAt, nearest, count: N };
})();

// The playtest steers by this handle: the point a little ahead on the line.
window.SS_TRACK = SS_TRACK;
