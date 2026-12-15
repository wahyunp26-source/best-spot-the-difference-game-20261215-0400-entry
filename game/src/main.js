// Twin Postcards — UI shell: renders the two postcards, markers, twin
// magnifier and hint pulses; routes mouse + keyboard into engine.js rules.
import { SCENES, PANEL_W, PANEL_H, TOTAL_DIFFS } from './scenes.js';
import { paintScene } from './art.js';
import {
  createRun, applyClick, applyHint, remaining, starsFor, formatClock,
} from './engine.js';
import { SoundBox } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const PANEL_X = [10, 638];            // left / right postcard origins on the stage
const PANEL_Y = 30;
const sound = new SoundBox();

// offscreen copies of each panel, so the magnifier can zoom real pixels
const panelCanvas = [0, 1].map(() => {
  const c = document.createElement('canvas');
  c.width = PANEL_W; c.height = PANEL_H;
  return c;
});

const progress = SCENES.map(() => 0); // best stars per postcard
let run = createRun(0);
let totalScore = 0;
let mouse = null;          // {panel, nx, ny} while hovering a postcard
let crosshair = null;      // {nx, ny} keyboard aim, shown after arrow keys
let hintFx = null;         // {index, until} pulsing hint ring
let missFx = null;         // {panel, nx, ny, until} red X
let foundFx = null;        // {index, until} expanding ring on a fresh find
let toastTimer = 0;
let lastPaintKey = '';

const $ = (id) => document.getElementById(id);
const scene = () => SCENES[run.sceneIndex];

// ---------- scene tabs ----------
function buildTabs() {
  const nav = $('scene-tabs');
  nav.innerHTML = '';
  SCENES.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tab' + (i === run.sceneIndex ? ' active' : '');
    const stars = [1, 2, 3].map((n) =>
      `<span class="${progress[i] >= n ? '' : 'off'}">★</span>`).join('');
    b.innerHTML = `<span class="num">POSTCARD ${i + 1} · ${s.diffs.length} SECRETS</span>` +
      `<span class="name">${s.name}</span><span class="stars">${stars}</span>`;
    b.addEventListener('click', () => { sound.click(); startScene(i); });
    nav.appendChild(b);
  });
}

// ---------- HUD ----------
function refreshHud(pop = false) {
  const left = remaining(run);
  $('counter-found').textContent = `${run.found.size} / ${scene().diffs.length} FOUND`;
  $('counter-remain').textContent = left === 1 ? '1 REMAINS' : `${left} REMAIN`;
  $('stat-time').textContent = formatClock(run.elapsed);
  $('stat-score').textContent = String(totalScore + run.score);
  $('stat-hearts').textContent = '♥'.repeat(run.hearts) + '♡'.repeat(3 - run.hearts);
  $('stat-hints').textContent = '✦'.repeat(run.hints) + '·'.repeat(3 - run.hints);
  $('scene-place').textContent = `${scene().place} · ${TOTAL_DIFFS} secrets in all`;
  if (pop) {
    const el = $('counter');
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  }
}

function toast(text, bad = false, ms = 2400) {
  const el = $('toast');
  el.textContent = text;
  el.className = bad ? 'bad' : '';
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

// ---------- flow ----------
function startScene(i) {
  run = createRun(i);
  run.elapsedBase = 0;
  startStamp = performance.now();
  frozenElapsed = null;
  hintFx = missFx = foundFx = null;
  $('overlay').hidden = true;
  $('toast').hidden = true;
  buildTabs();
  refreshHud();
  lastPaintKey = '';
}

function showOverlay(won) {
  const stars = starsFor(run);
  if (won) progress[run.sceneIndex] = Math.max(progress[run.sceneIndex], stars);
  $('overlay-title').textContent = won ? `${scene().name} — complete!` : 'Out of hearts…';
  $('overlay-stars').textContent = won ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '♡ ♡ ♡';
  $('overlay-text').textContent = won
    ? `All ${scene().diffs.length} differences found in ${formatClock(run.elapsed)} ` +
      `with ${run.hearts} heart${run.hearts === 1 ? '' : 's'} to spare. Scene score ${run.finalScore ?? run.score}.`
    : `The postcards keep ${remaining(run)} secret${remaining(run) === 1 ? '' : 's'} — for now. ` +
      'Wrong clicks cost a heart and 10 seconds.';
  $('overlay-map').innerHTML = SCENES.map((s, i) =>
    `<div><span>${i + 1}. ${s.name}</span><span class="st">${'★'.repeat(progress[i])}${'☆'.repeat(3 - progress[i])}</span></div>`).join('');
  $('btn-next').textContent = run.sceneIndex < SCENES.length - 1 ? 'Next postcard →' : 'Back to No. 1 ↺';
  $('overlay').hidden = false;
  buildTabs();
}

function mark(nx, ny, panel) {
  const ev = applyClick(run, nx, ny);
  if (ev.type === 'found' || ev.type === 'win') {
    foundFx = { index: ev.index, until: performance.now() + 900 };
    sound.found(run.combo);
    toast(`✓ Found: ${ev.label}  +${ev.points}${run.combo > 1 ? `  · combo ×${run.combo}` : ''}`);
    refreshHud(true);
    if (ev.type === 'win') {
      run.finalScore = run.score;
      totalScore += run.score; run.score = 0;
      sound.win();
      refreshHud();
      setTimeout(() => showOverlay(true), 850);
    }
  } else if (ev.type === 'miss' || ev.type === 'failed') {
    run.elapsedBase = (run.elapsedBase || 0) + 10; // engine already added it; keep it against the clock
    missFx = { panel, nx, ny, until: performance.now() + 800 };
    sound.miss();
    toast(ev.type === 'failed' ? '✗ No hearts left!' : `✗ Identical there — heart lost, +10s`, true);
    refreshHud();
    if (ev.type === 'failed') { sound.fail(); setTimeout(() => showOverlay(false), 700); }
  }
}

function useHint() {
  const idx = applyHint(run);
  if (idx < 0) { toast(run.hints <= 0 ? 'No hints left on this postcard' : 'Nothing left to hint', true); return; }
  hintFx = { index: idx, until: performance.now() + 3000 };
  sound.hint();
  toast(`✦ Hint: look near “${scene().diffs[idx].label}”`, false, 3000);
  refreshHud();
}

// ---------- input ----------
function panelPoint(ev) {
  const r = canvas.getBoundingClientRect();
  const x = (ev.clientX - r.left) * (canvas.width / r.width);
  const y = (ev.clientY - r.top) * (canvas.height / r.height);
  for (let p = 0; p < 2; p++) {
    const nx = (x - PANEL_X[p]) / PANEL_W;
    const ny = (y - PANEL_Y) / PANEL_H;
    if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) return { panel: p, nx, ny };
  }
  return null;
}
canvas.addEventListener('mousemove', (ev) => { mouse = panelPoint(ev); });
canvas.addEventListener('mouseleave', () => { mouse = null; });
canvas.addEventListener('click', (ev) => {
  sound.ensure();
  const pt = panelPoint(ev);
  if (pt) mark(pt.nx, pt.ny, pt.panel);
});

window.addEventListener('keydown', (ev) => {
  const k = ev.key;
  if (k >= '1' && k <= '6') { startScene(Number(k) - 1); return; }
  if (k === 'h' || k === 'H') { useHint(); return; }
  if (k === 'r' || k === 'R') { startScene(run.sceneIndex); return; }
  if (k === 'm' || k === 'M') { toggleSound(); return; }
  const step = ev.shiftKey ? 0.012 : 0.035;
  if (!crosshair) crosshair = { nx: 0.5, ny: 0.5 };
  if (k === 'ArrowLeft') crosshair.nx = Math.max(0, crosshair.nx - step);
  else if (k === 'ArrowRight') crosshair.nx = Math.min(1, crosshair.nx + step);
  else if (k === 'ArrowUp') crosshair.ny = Math.max(0, crosshair.ny - step);
  else if (k === 'ArrowDown') crosshair.ny = Math.min(1, crosshair.ny + step);
  else if (k === 'Enter' || k === ' ') { sound.ensure(); mark(crosshair.nx, crosshair.ny, 0); }
  else return;
  ev.preventDefault();
});

function toggleSound() {
  const muted = sound.toggleMute();
  $('btn-sound').innerHTML = muted ? '♪ Muted <kbd>M</kbd>' : '♪ Sound <kbd>M</kbd>';
}
$('btn-hint').addEventListener('click', useHint);
$('btn-restart').addEventListener('click', () => startScene(run.sceneIndex));
$('btn-sound').addEventListener('click', toggleSound);
$('btn-replay').addEventListener('click', () => startScene(run.sceneIndex));
$('btn-next').addEventListener('click', () => startScene((run.sceneIndex + 1) % SCENES.length));

// ---------- drawing ----------
function drawPostcardFrame(p) {
  const x = PANEL_X[p], y = PANEL_Y;
  // airmail edge: alternating red / blue dashes around cream paper
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#f6ecd8';
  ctx.beginPath(); ctx.roundRect(x - 10, y - 10, PANEL_W + 20, PANEL_H + 20, 12); ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x - 10, y - 10, PANEL_W + 20, PANEL_H + 20, 12); ctx.clip();
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = i % 2 ? '#2a6ea8' : '#d94f4f';
    ctx.save(); ctx.translate(x - 14 + i * 15.4, y - 12); ctx.rotate(0.6); ctx.fillRect(0, 0, 9, 14); ctx.restore();
    ctx.save(); ctx.translate(x - 14 + i * 15.4, y + PANEL_H + 2); ctx.rotate(0.6); ctx.fillRect(0, 0, 9, 14); ctx.restore();
  }
  ctx.restore();
  ctx.drawImage(panelCanvas[p], x, y);
  ctx.strokeStyle = 'rgba(38,50,78,0.35)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, PANEL_W, PANEL_H);
  // panel caption pill inside the top corner
  const label = p === 0 ? '✉ ORIGINAL' : '✉ THE COPY';
  ctx.font = 'bold 13px Verdana, sans-serif';
  const w = ctx.measureText(label).width + 22;
  const lx = p === 0 ? x + 10 : x + PANEL_W - w - 10;
  ctx.fillStyle = 'rgba(16,24,44,0.78)';
  ctx.beginPath(); ctx.roundRect(lx, y + 10, w, 26, 13); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = '#ffe9b8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + w / 2, y + 24);
}

function ring(p, nx, ny, radius, colour, width, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.strokeStyle = colour; ctx.lineWidth = width;
  ctx.beginPath(); ctx.arc(PANEL_X[p] + nx * PANEL_W, PANEL_Y + ny * PANEL_H, radius, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawMarkers(now) {
  const diffs = scene().diffs;
  for (const i of run.found) {
    for (let p = 0; p < 2; p++) {
      ring(p, diffs[i].x, diffs[i].y, 30, 'rgba(255,255,255,0.9)', 6);
      ring(p, diffs[i].x, diffs[i].y, 30, '#22b85c', 3.6);
      const cx = PANEL_X[p] + diffs[i].x * PANEL_W, cy = PANEL_Y + diffs[i].y * PANEL_H;
      ctx.fillStyle = '#22b85c'; ctx.beginPath(); ctx.arc(cx + 24, cy - 24, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx + 18.5, cy - 24); ctx.lineTo(cx + 22.5, cy - 20); ctx.lineTo(cx + 30, cy - 29); ctx.stroke();
    }
  }
  if (foundFx && now < foundFx.until) {
    const u = 1 - (foundFx.until - now) / 900;
    for (let p = 0; p < 2; p++)
      ring(p, diffs[foundFx.index].x, diffs[foundFx.index].y, 30 + u * 46, '#51e07a', 4, 1 - u);
  }
  if (hintFx && now < hintFx.until) {
    const d = diffs[hintFx.index];
    const pulse = 0.5 + 0.5 * Math.sin(now / 160);
    for (let p = 0; p < 2; p++) {
      ring(p, d.x, d.y, 52 + pulse * 14, '#ffd166', 5, 0.55 + pulse * 0.45);
      ring(p, d.x, d.y, 66 + pulse * 18, '#ffd166', 2.5, 0.35);
      const cx = PANEL_X[p] + d.x * PANEL_W, cy = PANEL_Y + d.y * PANEL_H - 84;
      ctx.fillStyle = '#ffd166'; ctx.font = 'bold 26px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('✦', cx, cy + Math.sin(now / 200) * 4);
    }
  }
  if (missFx && now < missFx.until) {
    const { panel, nx, ny } = missFx;
    const cx = PANEL_X[panel] + nx * PANEL_W, cy = PANEL_Y + ny * PANEL_H;
    ctx.strokeStyle = '#ff4757'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy - 15); ctx.lineTo(cx + 15, cy + 15);
    ctx.moveTo(cx + 15, cy - 15); ctx.lineTo(cx - 15, cy + 15);
    ctx.stroke();
    ring(panel, nx, ny, 26, '#ff4757', 3.5, 0.8);
  }
}

function drawMagnifier() {
  if (!mouse || run.finished || run.failed) return;
  const R = 74, zoom = 2.1;
  for (let p = 0; p < 2; p++) {
    const cx = PANEL_X[p] + mouse.nx * PANEL_W;
    const cy = PANEL_Y + mouse.ny * PANEL_H;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(panelCanvas[p],
      mouse.nx * PANEL_W - R / zoom, mouse.ny * PANEL_H - R / zoom, (2 * R) / zoom, (2 * R) / zoom,
      cx - R, cy - R, 2 * R, 2 * R);
    ctx.restore();
    ctx.strokeStyle = p === mouse.panel ? '#ffd166' : 'rgba(255,209,102,0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(38,50,78,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, R + 3, 0, Math.PI * 2); ctx.stroke();
    // handle on the hovered lens only
    if (p === mouse.panel) {
      ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + R * 0.72, cy + R * 0.72);
      ctx.lineTo(cx + R * 0.72 + 34, cy + R * 0.72 + 34);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawCrosshair() {
  if (!crosshair) return;
  for (let p = 0; p < 2; p++) {
    const cx = PANEL_X[p] + crosshair.nx * PANEL_W;
    const cy = PANEL_Y + crosshair.ny * PANEL_H;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#26324e'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy); ctx.lineTo(cx - 12, cy); ctx.moveTo(cx + 12, cy); ctx.lineTo(cx + 30, cy);
    ctx.moveTo(cx, cy - 30); ctx.lineTo(cx, cy - 12); ctx.moveTo(cx, cy + 12); ctx.lineTo(cx, cy + 30);
    ctx.stroke();
  }
}

let startStamp = performance.now();
let frozenElapsed = null; // screenshot presets pin the clock
function frame(now) {
  const t = now / 1000;
  if (!run.finished && !run.failed && frozenElapsed === null) {
    run.elapsed = (now - startStamp) / 1000 + (run.elapsedBase || 0);
    if (Math.floor(run.elapsed) !== frame.lastSecond) {
      frame.lastSecond = Math.floor(run.elapsed);
      $('stat-time').textContent = formatClock(run.elapsed);
    }
  }
  // repaint panels at ~24fps for ambient motion; identical t for both
  const key = `${run.sceneIndex}:${Math.floor(t * 24)}`;
  if (key !== lastPaintKey) {
    lastPaintKey = key;
    for (let p = 0; p < 2; p++) paintScene(panelCanvas[p].getContext('2d'), scene(), p, t);
  }
  // desk backdrop
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#1d2c4c'); g.addColorStop(1, '#131f38');
  ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawPostcardFrame(0);
  drawPostcardFrame(1);
  // centre divider badge
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(canvas.width / 2, PANEL_Y + PANEL_H / 2, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#40260a'; ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('≠', canvas.width / 2, PANEL_Y + PANEL_H / 2 + 1);
  drawMarkers(now);
  drawMagnifier();
  drawCrosshair();
  requestAnimationFrame(frame);
}

// ---------- screenshot presets (?shot=1..4) ----------
// Deterministic mid-game states used to render the store screenshots:
// found markers on both panels, differences still hiding, counter mid-count.
function applyShotPreset(n) {
  const presets = {
    1: { scene: 0, found: [0, 2, 4], score: 375, time: 48, hearts: 3, hints: 3, toast: '✓ Found: the red boat sail  +125' },
    2: { scene: 1, found: [0, 6], score: 225, time: 63, hearts: 3, hints: 2, toast: '✓ Found: the parasol colour  +125' },
    3: { scene: 3, found: [0, 2], score: 225, time: 57, hearts: 2, hints: 2, hint: 5, lens: [0.64, 0.58], toast: '✦ Hint: look near “a pearl in the clam”' },
    4: { scene: 4, found: [0, 1, 2, 3, 4, 5, 6], score: 1240, time: 96, hearts: 3, hints: 2, win: true, stars: [3, 2, 3, 2] },
  };
  const p = presets[n];
  if (!p) return false;
  startScene(p.scene);
  p.found.forEach((i) => run.found.add(i));
  run.combo = p.found.length;
  run.score = p.win ? 0 : p.score;
  if (p.win) { totalScore = p.score; run.finalScore = 865; run.finished = true; }
  run.elapsed = p.time; run.elapsedBase = p.time; frozenElapsed = p.time;
  run.hearts = p.hearts; run.hints = p.hints;
  if (p.stars) p.stars.forEach((s, i) => { progress[i] = s; });
  if (p.hint !== undefined) hintFx = { index: p.hint, until: performance.now() + 60000 };
  if (p.lens) mouse = { panel: 0, nx: p.lens[0], ny: p.lens[1] };
  refreshHud();
  buildTabs();
  if (p.win) showOverlay(true);
  else toast(p.toast, false, 60000);
  return true;
}

const params = new URLSearchParams(location.search);
if (!applyShotPreset(Number(params.get('shot')))) {
  const startAt = Math.min(5, Math.max(0, Number(params.get('scene') || 1) - 1));
  startScene(startAt);
}
startStamp = performance.now();
requestAnimationFrame(frame);
