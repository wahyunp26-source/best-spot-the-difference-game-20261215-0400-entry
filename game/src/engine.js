// Twin Postcards — pure game rules, no DOM, so they can be unit-tested in Node.
import { SCENES, PANEL_W, PANEL_H } from './scenes.js';

export const HEARTS_PER_SCENE = 3;
export const HINTS_PER_SCENE = 3;
export const MISS_TIME_PENALTY = 10; // seconds added to the clock per wrong click

export function createRun(sceneIndex) {
  return {
    sceneIndex,
    found: new Set(),       // indices into scene.diffs already spotted
    hearts: HEARTS_PER_SCENE,
    hints: HINTS_PER_SCENE,
    score: 0,
    combo: 0,               // consecutive finds without a miss
    misses: 0,
    elapsed: 0,             // seconds on this scene
    finished: false,
    failed: false,
  };
}

export function sceneOf(run) { return SCENES[run.sceneIndex]; }
export function remaining(run) { return sceneOf(run).diffs.length - run.found.size; }

// Distance from a normalised panel point to a difference, in panel pixels.
export function diffDistance(diff, nx, ny) {
  const dx = (nx - diff.x) * PANEL_W;
  const dy = (ny - diff.y) * PANEL_H;
  return Math.hypot(dx, dy);
}

// Index of the nearest not-yet-found difference within its click radius,
// or -1 when the click lands on identical artwork.
export function hitTest(run, nx, ny) {
  const diffs = sceneOf(run).diffs;
  let best = -1, bestDist = Infinity;
  for (let i = 0; i < diffs.length; i++) {
    if (run.found.has(i)) continue;
    const dist = diffDistance(diffs[i], nx, ny);
    if (dist <= diffs[i].r * PANEL_W && dist < bestDist) { best = i; bestDist = dist; }
  }
  return best;
}

// Apply one click. Returns an event describing what happened for the UI/audio.
export function applyClick(run, nx, ny) {
  if (run.finished || run.failed) return { type: 'ignored' };
  const idx = hitTest(run, nx, ny);
  if (idx >= 0) {
    run.found.add(idx);
    run.combo += 1;
    const points = 100 + (run.combo - 1) * 25;
    run.score += points;
    if (remaining(run) === 0) {
      run.finished = true;
      const bonus = Math.max(0, 300 - Math.floor(run.elapsed)) + run.hearts * 50 + run.hints * 25;
      run.score += bonus;
      return { type: 'win', index: idx, points, bonus, label: sceneOf(run).diffs[idx].label };
    }
    return { type: 'found', index: idx, points, label: sceneOf(run).diffs[idx].label };
  }
  run.misses += 1;
  run.combo = 0;
  run.hearts -= 1;
  run.elapsed += MISS_TIME_PENALTY;
  run.score = Math.max(0, run.score - 40);
  if (run.hearts <= 0) { run.failed = true; return { type: 'failed' }; }
  return { type: 'miss', hearts: run.hearts };
}

// Spend a hint: returns the index of a random remaining difference, or -1.
export function applyHint(run, rand = Math.random) {
  if (run.finished || run.failed || run.hints <= 0) return -1;
  const left = sceneOf(run).diffs.map((_, i) => i).filter((i) => !run.found.has(i));
  if (!left.length) return -1;
  run.hints -= 1;
  run.score = Math.max(0, run.score - 30);
  return left[Math.min(left.length - 1, Math.floor(rand() * left.length))];
}

// 0..3 stars for a finished scene: speed, hearts kept, hints kept.
export function starsFor(run) {
  if (!run.finished) return 0;
  let stars = 1;
  if (run.hearts >= 2) stars += 1;
  if (run.elapsed <= 150 && run.hints >= 1) stars += 1;
  return stars;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
