// Twin Postcards — all artwork is hand-drawn vector shapes on canvas.
// paintScene(ctx, scene, variant, t) draws one 600x512 postcard.
// variant 0 = left picture, variant 1 = right picture. The ONLY differences
// between the two variants are the seven catalogued elements drawn by the
// per-scene diff painters at the exact coordinates from scenes.js.
// Ambient motion (t, seconds) is identical for both variants, and every
// scattered detail uses a fixed seed, so no accidental difference can appear.
import { PANEL_W as W, PANEL_H as H } from './scenes.js';

// ---------- tiny deterministic helpers ----------
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const TAU = Math.PI * 2;
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill();
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function rrect(c, x, y, w, h, r, fill) {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function poly(c, pts, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}
function skyGrad(c, stops) {
  const g = c.createLinearGradient(0, 0, 0, H);
  stops.forEach((col, i) => g.addColorStop(i / (stops.length - 1), col));
  rect(c, 0, 0, W, H, g);
}
function cloud(c, x, y, s, fill, alpha = 0.9) {
  c.save(); c.globalAlpha = alpha;
  ell(c, x, y, 34 * s, 15 * s, fill); ell(c, x - 24 * s, y + 5 * s, 24 * s, 11 * s, fill);
  ell(c, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill); ell(c, x + 2 * s, y - 9 * s, 22 * s, 13 * s, fill);
  c.restore();
}
function bird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function person(c, x, y, s, shirt, skin = '#f2c49b', hat = null) {
  circ(c, x, y - 16 * s, 6 * s, skin);
  rrect(c, x - 6 * s, y - 11 * s, 12 * s, 16 * s, 5 * s, shirt);
  line(c, x - 3 * s, y + 5 * s, x - 5 * s, y + 17 * s, '#3a3f58', 4 * s);
  line(c, x + 3 * s, y + 5 * s, x + 6 * s, y + 17 * s, '#3a3f58', 4 * s);
  line(c, x - 6 * s, y - 6 * s, x - 12 * s, y + 3 * s, shirt, 4 * s);
  line(c, x + 6 * s, y - 6 * s, x + 12 * s, y + 1 * s, shirt, 4 * s);
  if (hat) { ell(c, x, y - 21 * s, 10 * s, 3.4 * s, hat); rrect(c, x - 6 * s, y - 28 * s, 12 * s, 8 * s, 3 * s, hat); }
}
function tree(c, x, y, s, leaf, trunk = '#6b4632') {
  rect(c, x - 4 * s, y - 34 * s, 8 * s, 36 * s, trunk);
  circ(c, x, y - 52 * s, 26 * s, leaf); circ(c, x - 20 * s, y - 38 * s, 18 * s, leaf);
  circ(c, x + 20 * s, y - 38 * s, 18 * s, leaf); circ(c, x, y - 70 * s, 17 * s, leaf);
}
function pine(c, x, y, s, col = '#2e7d52') {
  rect(c, x - 3 * s, y - 14 * s, 6 * s, 15 * s, '#5d4030');
  tri(c, x - 22 * s, y - 12 * s, x + 22 * s, y - 12 * s, x, y - 52 * s, col);
  tri(c, x - 17 * s, y - 34 * s, x + 17 * s, y - 34 * s, x, y - 70 * s, col);
  tri(c, x - 12 * s, y - 54 * s, x + 12 * s, y - 54 * s, x, y - 86 * s, col);
}
function house(c, x, y, w, h, wall, roof, win = '#ffe9a8') {
  rect(c, x, y - h, w, h, wall);
  tri(c, x - 6, y - h, x + w + 6, y - h, x + w / 2, y - h - w * 0.42, roof);
  const cols = Math.max(1, Math.floor(w / 26));
  for (let i = 0; i < cols; i++) for (let j = 0; j < Math.floor(h / 34); j++)
    rrect(c, x + 9 + i * 26, y - h + 12 + j * 34, 13, 17, 2, win);
  rrect(c, x + w / 2 - 8, y - 26, 16, 26, 3, '#5d4030');
}
function lampPost(c, x, y, s, glow, t) {
  line(c, x, y, x, y - 62 * s, '#2c3049', 4 * s);
  const flick = 0.85 + 0.15 * Math.sin(t * 3 + x);
  const g = c.createRadialGradient(x, y - 68 * s, 2, x, y - 68 * s, 34 * s);
  g.addColorStop(0, glow); g.addColorStop(1, 'rgba(255,210,120,0)');
  c.save(); c.globalAlpha = flick; circ(c, x, y - 68 * s, 34 * s, g); c.restore();
  circ(c, x, y - 68 * s, 8 * s, '#ffe6a8');
  tri(c, x - 11 * s, y - 74 * s, x + 11 * s, y - 74 * s, x, y - 86 * s, '#2c3049');
}
function flag(c, x, y, s, col, t) {
  line(c, x, y, x, y - 44 * s, '#4a4a5a', 3 * s);
  const w = Math.sin(t * 4 + x * 0.05) * 3 * s;
  poly(c, [[x, y - 44 * s], [x + 30 * s, y - 38 * s + w], [x, y - 30 * s]], col);
}
function stars(c, seed, n, ymax) {
  const rnd = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = rnd() * W, y = rnd() * ymax, r = 0.8 + rnd() * 1.6;
    circ(c, x, y, r, 'rgba(255,255,240,0.85)');
  }
}
function grain(c, seed) { // paper-postcard speckle, identical on both panels
  const rnd = seeded(seed);
  for (let i = 0; i < 260; i++) circ(c, rnd() * W, rnd() * H, 1, 'rgba(255,255,255,0.05)');
}

// ---------- Scene 1 · Dawn Harbour ----------
function paintHarbour(c, v, t, d) {
  skyGrad(c, ['#2e4a7a', '#e8836b', '#f7b267', '#ffe3b3']);
  circ(c, 470, 150, 46, '#fff3c4'); circ(c, 470, 150, 62, 'rgba(255,220,150,0.35)');
  cloud(c, 120 + Math.sin(t * 0.1) * 6, 62, 1.1, '#ffd9c0', 0.85);
  cloud(c, 330, 44, 0.8, '#ffe8d0', 0.8); cloud(c, 540, 84, 0.95, '#ffd0b8', 0.8);
  for (let i = 0; i < 6; i++) bird(c, 70 + i * 78, 96 + (i % 3) * 22 + Math.sin(t * 2 + i) * 3, 0.8, '#33415e');
  // far headland + town silhouette
  poly(c, [[0, 268], [150, 226], [320, 258], [470, 232], [600, 262], [600, 300], [0, 300]], '#7a5a72');
  const townCols = ['#f4a261', '#e76f51', '#f2cc8f', '#e9c46a', '#d98a68'];
  for (let i = 0; i < 9; i++) house(c, 196 + i * 44, 292, 38, 44 + (i % 3) * 14, townCols[i % 5], '#8a4a52');
  // clock tower (diff 4 sits on its face)
  rect(c, 300, 168, 24, 124, '#f2e3c8'); tri(c, 294, 168, 330, 168, 312, 132, '#b84a4a');
  // sea
  const sea = c.createLinearGradient(0, 292, 0, H);
  sea.addColorStop(0, '#3d7ea6'); sea.addColorStop(1, '#1d4e6e'); rect(c, 0, 292, W, H - 292, sea);
  const rnd = seeded(11);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W, y = 302 + rnd() * 150, len = 10 + rnd() * 26;
    line(c, x + Math.sin(t * 1.4 + i) * 4, y, x + len, y, 'rgba(255,230,180,0.35)', 2);
  }
  ell(c, 470, 330, 60, 8, 'rgba(255,214,140,0.5)');
  // lighthouse on the left rocks
  poly(c, [[18, 330], [130, 330], [104, 292], [44, 292]], '#5a4a5e');
  for (let i = 0; i < 5; i++) rect(c, 78 - i * 1.5, 268 - i * 22, 30 + i * 3, 22, i % 2 ? '#f6f0e2' : '#d94f4f');
  rect(c, 72, 140, 42, 12, '#33415e');
  // quay foreground
  poly(c, [[0, 512], [0, 428], [600, 398], [600, 512]], '#8a6a58');
  poly(c, [[0, 512], [0, 452], [600, 424], [600, 512]], '#75573f');
  for (let i = 0; i < 14; i++) line(c, i * 46, 512, i * 46 + 26, 430, 'rgba(0,0,0,0.18)', 3);
  // moored boats (hulls shared; the red sail is diff 2)
  const boat = (x, y, s, hull) => {
    poly(c, [[x - 42 * s, y], [x + 42 * s, y], [x + 28 * s, y + 18 * s], [x - 28 * s, y + 18 * s]], hull);
    line(c, x, y, x, y - 66 * s, '#5d4030', 4 * s);
    tri(c, x + 3 * s, y - 62 * s, x + 3 * s, y - 6 * s, x + 34 * s, y - 6 * s, '#fff6e0');
  };
  boat(96, 368, 0.9, '#2a7f8f'); boat(500, 356, 0.8, '#c95d3a'); boat(330, 382, 0.7, '#46648c');
  // crates, ropes, people, lamps on the quay
  for (let i = 0; i < 5; i++) rrect(c, 128 + i * 30, 452 - (i % 2) * 24, 28, 24, 3, i % 2 ? '#b07a4a' : '#96683e');
  person(c, 238, 452, 1.05, '#d94f4f', '#f2c49b', '#f7d154');
  person(c, 272, 458, 0.95, '#2a7f8f'); person(c, 452, 440, 1.0, '#46648c', '#c98a5e', '#e76f51');
  lampPost(c, 196, 446, 1, 'rgba(255,214,140,0.55)', t);
  lampPost(c, 548, 424, 0.95, 'rgba(255,214,140,0.55)', t);
  flag(c, 392, 438, 1, '#2a9d8f', t);
  // diffs
  const P = (i) => [d[i].x * W, d[i].y * H];
  let [x, y] = P(0); // lighthouse lamp: lit gold vs dark teal
  if (v === 0) { circ(c, x, y, 26, 'rgba(255,226,140,0.45)'); circ(c, x, y, 11, '#ffe98a'); }
  else { circ(c, x, y, 11, '#27586b'); circ(c, x - 3, y - 3, 3.5, '#7fb8c9'); }
  [x, y] = P(1); if (v === 0) bird(c, x, y, 1.5, '#26324e'); // extra gull only on the left
  [x, y] = P(2); // big sail: red vs cream, same boat at centre
  poly(c, [[x - 40, y + 44], [x + 44, y + 44], [x + 28, y + 64], [x - 26, y + 64]], '#8a4a2e');
  line(c, x, y + 44, x, y - 42, '#5d4030', 5);
  tri(c, x - 4, y - 40, x - 4, y + 40, x - 38, y + 40, v === 0 ? '#d93a3a' : '#fff1d6');
  tri(c, x + 4, y - 34, x + 4, y + 40, x + 34, y + 40, v === 0 ? '#fff1d6' : '#d93a3a');
  [x, y] = P(3); // barrel present vs gone
  if (v === 0) { rrect(c, x - 15, y - 24, 30, 44, 8, '#9a6636'); line(c, x - 15, y - 8, x + 15, y - 8, '#5d4030', 4); line(c, x - 15, y + 8, x + 15, y + 8, '#5d4030', 4); }
  else { rrect(c, x - 16, y + 8, 32, 12, 4, '#6e5138'); }
  [x, y] = P(4); // clock face: hands at dawn vs noon
  circ(c, x, y, 17, '#fff8e6'); c.strokeStyle = '#8a4a52'; c.lineWidth = 3;
  c.beginPath(); c.arc(x, y, 17, 0, TAU); c.stroke();
  if (v === 0) { line(c, x, y, x + 9, y + 6, '#33415e', 3.4); line(c, x, y, x - 4, y - 12, '#33415e', 3.4); }
  else { line(c, x, y, x, y - 13, '#33415e', 3.4); line(c, x, y, x + 11, y + 2, '#33415e', 3.4); }
  circ(c, x, y, 3, '#b84a4a');
  [x, y] = P(5); // awning stripes swap colour
  for (let i = 0; i < 6; i++) poly(c, [[x - 42 + i * 14, y - 8], [x - 28 + i * 14, y - 8], [x - 24 + i * 14, y + 16], [x - 38 + i * 14, y + 16]], (i % 2 === 0) === (v === 0) ? '#d94f4f' : '#fff6e0');
  rect(c, x - 40, y + 16, 80, 34, '#6e5138');
  [x, y] = P(6); // cat by the crates, only on the right
  if (v === 1) {
    ell(c, x, y + 8, 17, 10, '#3a3f58'); circ(c, x - 15, y - 2, 9, '#3a3f58');
    tri(c, x - 22, y - 8, x - 17, y - 16, x - 13, y - 8, '#3a3f58');
    tri(c, x - 12, y - 9, x - 8, y - 16, x - 5, y - 8, '#3a3f58');
    c.strokeStyle = '#3a3f58'; c.lineWidth = 5; c.beginPath();
    c.arc(x + 20, y + 2, 11, -0.4, 1.8); c.stroke();
    circ(c, x - 18, y - 3, 1.8, '#ffd166'); circ(c, x - 12, y - 3, 1.8, '#ffd166');
  }
}

// ---------- Scene 2 · Night Market ----------
function paintMarket(c, v, t, d) {
  skyGrad(c, ['#141b3d', '#33255e', '#6d3b6e']);
  stars(c, 23, 90, 200);
  circ(c, 84, 62, 26, '#fdf3d0'); circ(c, 96, 54, 22, '#1c2450');
  // rooftops behind the lane
  for (let i = 0; i < 6; i++) {
    const x = i * 104 - 10, h = 120 + (i % 3) * 34;
    rect(c, x, 300 - h, 96, h, i % 2 ? '#241d4a' : '#2c2356');
    tri(c, x - 6, 300 - h, x + 102, 300 - h, x + 48, 262 - h, '#191238');
    const rnd = seeded(40 + i);
    for (let k = 0; k < 8; k++) if (rnd() > 0.35) rrect(c, x + 10 + rnd() * 70, 312 - h + rnd() * (h - 40), 11, 14, 2, '#ffd98a');
  }
  // cobbled lane
  poly(c, [[0, 512], [0, 356], [600, 356], [600, 512]], '#3d2c52');
  const rnd = seeded(31);
  for (let i = 0; i < 120; i++) ell(c, rnd() * W, 366 + rnd() * 140, 16 + rnd() * 14, 6, 'rgba(255,220,170,0.10)');
  ell(c, 300, 452, 240, 44, 'rgba(255,190,110,0.13)');
  // stalls left and right
  const stall = (x, y, colA, colB) => {
    rect(c, x, y, 128, 86, '#5a3d2e'); rect(c, x + 8, y + 34, 112, 10, '#7a5638');
    for (let i = 0; i < 8; i++) poly(c, [[x - 8 + i * 18, y - 34], [x + 10 + i * 18, y - 34], [x + 16 + i * 18, y], [x - 2 + i * 18, y]], i % 2 ? colA : colB);
    for (let i = 0; i < 5; i++) { circ(c, x + 20 + i * 24, y + 26, 9, ['#ff9e5e', '#ffd166', '#ef476f', '#8ac926', '#ffca3a'][i]); }
    for (let i = 0; i < 4; i++) rrect(c, x + 14 + i * 30, y + 52, 22, 26, 3, ['#b07a4a', '#96683e', '#a5713f', '#8a5f36'][i]);
  };
  stall(18, 300, '#ef476f', '#fff1d6'); stall(454, 300, '#118ab2', '#fff1d6');
  stall(150, 330, '#ffd166', '#e76f51');
  // lantern strings across the lane
  const stringLights = (y0, sag, seed) => {
    c.strokeStyle = 'rgba(20,16,40,0.9)'; c.lineWidth = 2.4; c.beginPath();
    c.moveTo(-6, y0); c.quadraticCurveTo(300, y0 + sag * 2, 606, y0 - 8); c.stroke();
    const cols = ['#ff6b6b', '#ffd166', '#4dd0e1', '#ff9ecf', '#a7e08b'];
    for (let i = 0; i < 11; i++) {
      const u = (i + 0.5) / 11, x = -6 + u * 612;
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + sag * 2) + u * u * (y0 - 8);
      const sway = Math.sin(t * 1.6 + i + seed) * 2;
      circ(c, x + sway, y + 13, 15, 'rgba(255,200,110,0.22)');
      ell(c, x + sway, y + 13, 9, 11, cols[(i + seed) % 5]);
      line(c, x + sway, y + 24, x + sway, y + 30, '#ffd166', 2);
    }
  };
  stringLights(118, 34, 0); stringLights(176, 28, 2);
  // crowd
  person(c, 210, 452, 1.15, '#ef476f'); person(c, 258, 466, 1.0, '#ffd166', '#c98a5e');
  person(c, 420, 458, 1.1, '#118ab2', '#8a5a3b', '#ef476f'); person(c, 468, 470, 0.95, '#8ac926');
  person(c, 330, 478, 0.9, '#ff9ecf'); person(c, 140, 472, 1.0, '#4dd0e1', '#c98a5e', '#ffd166');
  lampPost(c, 96, 448, 1.05, 'rgba(255,214,140,0.6)', t);
  lampPost(c, 512, 448, 1.05, 'rgba(255,214,140,0.6)', t);
  // diffs
  const P = (i) => [d[i].x * W, d[i].y * H];
  let [x, y] = P(0); // giant lantern: red vs teal
  line(c, x, y - 58, x, y - 30, '#14102e', 3);
  circ(c, x, y, 44, v === 0 ? 'rgba(255,107,107,0.30)' : 'rgba(77,208,225,0.30)');
  ell(c, x, y, 27, 31, v === 0 ? '#ff5252' : '#22b8cf');
  for (let i = -2; i <= 2; i++) { c.strokeStyle = 'rgba(120,20,40,0.45)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, Math.abs(i) * 9 + 6, 31, 0, 0, TAU); c.stroke(); }
  rect(c, x - 12, y - 36, 24, 7, '#ffd166'); rect(c, x - 12, y + 30, 24, 7, '#ffd166');
  line(c, x, y + 37, x, y + 52, '#ffd166', 3);
  [x, y] = P(1); // hanging sign: present vs bare pole
  line(c, x, y - 44, x, y + 44, '#2c2138', 5);
  if (v === 0) {
    rrect(c, x - 24, y - 30, 48, 58, 6, '#ffd166');
    rrect(c, x - 18, y - 22, 36, 10, 3, '#b83a48'); rrect(c, x - 18, y - 6, 36, 10, 3, '#b83a48');
    circ(c, x, y + 16, 8, '#b83a48');
  }
  [x, y] = P(2); flag(c, x - 14, y + 30, 1.15, v === 0 ? '#ffd166' : '#ef476f', t);
  [x, y] = P(3); // bowl stack: tall vs short
  const bowls = v === 0 ? 5 : 2;
  for (let i = 0; i < bowls; i++) {
    c.fillStyle = i % 2 ? '#f4f1de' : '#118ab2'; c.beginPath();
    c.arc(x, y + 22 - i * 11, 20 - i * 1.5, 0.15 * Math.PI, 0.85 * Math.PI); c.fill();
  }
  rect(c, x - 30, y + 24, 60, 8, '#5a3d2e');
  [x, y] = P(4); // little dog only on the right
  if (v === 1) {
    ell(c, x, y + 8, 20, 11, '#e8b06e'); circ(c, x - 20, y - 2, 10, '#e8b06e');
    ell(c, x - 26, y - 8, 5, 9, '#b87a3e', 0.5); circ(c, x - 23, y - 4, 2, '#2c2138');
    line(c, x - 12, y + 16, x - 12, y + 28, '#e8b06e', 5); line(c, x + 12, y + 16, x + 12, y + 28, '#e8b06e', 5);
    c.strokeStyle = '#e8b06e'; c.lineWidth = 5; c.beginPath(); c.arc(x + 24, y, 10, -1.2, 0.6); c.stroke();
    rrect(c, x - 16, y + 2, 12, 6, 3, '#ef476f');
  }
  [x, y] = P(5); // bulb string: lit warm vs cool blue
  c.strokeStyle = '#14102e'; c.lineWidth = 2.2; c.beginPath();
  c.moveTo(x - 52, y - 18); c.quadraticCurveTo(x, y + 16, x + 52, y - 18); c.stroke();
  for (let i = 0; i < 5; i++) {
    const u = (i + 0.5) / 5, bx = x - 52 + u * 104;
    const by = (1 - u) * (1 - u) * (y - 18) + 2 * (1 - u) * u * (y + 16) + u * u * (y - 18);
    circ(c, bx, by + 8, 11, v === 0 ? 'rgba(255,209,102,0.35)' : 'rgba(100,170,255,0.35)');
    circ(c, bx, by + 8, 5.5, v === 0 ? '#ffd166' : '#7ec8ff');
  }
  [x, y] = P(6); // parasol colour swap
  line(c, x, y + 40, x, y - 6, '#4a3428', 4);
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i / 6) * Math.PI, a2 = Math.PI + ((i + 1) / 6) * Math.PI;
    poly(c, [[x, y - 6], [x + Math.cos(a1) * 46, y - 6 + Math.sin(a1) * 30], [x + Math.cos(a2) * 46, y - 6 + Math.sin(a2) * 30]],
      i % 2 === 0 ? (v === 0 ? '#ef476f' : '#118ab2') : '#fff6e0');
  }
}

// ---------- Scene 3 · Mountain Train ----------
function paintTrain(c, v, t, d) {
  skyGrad(c, ['#7ec8e3', '#cdeffd', '#fff6d8']);
  circ(c, 66, 60, 30, '#fff3b0'); circ(c, 66, 60, 44, 'rgba(255,243,176,0.4)');
  cloud(c, 210 + Math.sin(t * 0.08) * 8, 56, 1.05, '#ffffff', 0.95);
  cloud(c, 470, 40, 0.8, '#ffffff', 0.9); cloud(c, 540, 110, 0.7, '#ffffff', 0.85);
  for (let i = 0; i < 4; i++) bird(c, 300 + i * 62, 92 + (i % 2) * 18, 0.75, '#3a5a78');
  // layered peaks with snow caps
  const peak = (x, base, w, h, col) => {
    poly(c, [[x - w / 2, base], [x, base - h], [x + w / 2, base]], col);
    poly(c, [[x - w * 0.16, base - h * 0.72], [x, base - h], [x + w * 0.16, base - h * 0.72],
             [x + w * 0.07, base - h * 0.78], [x, base - h * 0.70], [x - w * 0.07, base - h * 0.80]], '#ffffff');
  };
  peak(120, 300, 300, 190, '#8fb6cc'); peak(432, 300, 330, 238, '#7498b8'); peak(300, 306, 260, 150, '#9cc2d4');
  // green slopes
  poly(c, [[0, 512], [0, 330], [220, 292], [430, 326], [600, 300], [600, 512]], '#5da86b');
  poly(c, [[0, 512], [0, 420], [300, 386], [600, 414], [600, 512]], '#47875a');
  const rnd = seeded(53);
  for (let i = 0; i < 26; i++) pine(c, 16 + rnd() * 568, 330 + rnd() * 66, 0.55 + rnd() * 0.5, i % 3 ? '#2e7d52' : '#3a9a63');
  for (let i = 0; i < 90; i++) circ(c, rnd() * W, 420 + rnd() * 84, 2.4, ['#ffd166', '#ff9ecf', '#ffffff'][i % 3]);
  // viaduct + track
  rect(c, 0, 372, W, 10, '#8a7a68');
  for (let i = 0; i < 7; i++) { rect(c, 22 + i * 86, 382, 16, 62, '#7a6a58'); }
  line(c, 0, 368, W, 368, '#4a4a5a', 4); line(c, 0, 376, W, 376, '#4a4a5a', 3);
  for (let i = 0; i < 24; i++) rect(c, i * 26, 366, 12, 12, '#6b4a32');
  // train: two carriages + locomotive (number plate is diff 2)
  const carriage = (x, col) => {
    rrect(c, x, 306, 104, 52, 8, col); rect(c, x, 306, 104, 12, '#3a3f58');
    for (let i = 0; i < 4; i++) rrect(c, x + 10 + i * 25, 324, 17, 20, 3, '#d8f4ff');
    circ(c, x + 22, 364, 11, '#2c3049'); circ(c, x + 82, 364, 11, '#2c3049');
    circ(c, x + 22, 364, 4.5, '#c9ced6'); circ(c, x + 82, 364, 4.5, '#c9ced6');
  };
  carriage(56, '#e76f51'); carriage(172, '#2a9d8f');
  // steam puffs (identical on both panels)
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.25 + i / 5) % 1;
    cloud(c, 330 - u * 90, 268 - u * 44, 0.35 + u * 0.55, '#ffffff', 0.85 - u * 0.5);
  }
  // station platform bottom-left, people, sign
  rect(c, 0, 452, 300, 60, '#c9b896'); rect(c, 0, 452, 300, 8, '#a8946e');
  house(c, 356, 470, 92, 66, '#f2e3c8', '#b84a4a');
  person(c, 96, 442, 1.05, '#46648c', '#f2c49b', '#d94f4f');
  person(c, 138, 448, 0.95, '#e9c46a', '#8a5a3b');
  person(c, 508, 462, 1.0, '#2a9d8f');
  lampPost(c, 262, 456, 0.95, 'rgba(255,230,170,0.4)', t);
  tree(c, 556, 470, 0.95, '#3a9a63'); tree(c, 30, 486, 0.8, '#2e7d52');
  // diffs
  const P = (i) => [d[i].x * W, d[i].y * H];
  let [x, y] = P(0); flag(c, x, y + 26, 1.2, v === 0 ? '#d93a3a' : '#2a9d8f', t);
  [x, y] = P(1); // balloon only on the right
  if (v === 1) {
    c.save(); c.beginPath(); c.ellipse(x, y, 30, 36, 0, 0, TAU); c.clip();
    const stripes = ['#ef476f', '#ffd166', '#118ab2', '#ffd166', '#ef476f'];
    for (let i = 0; i < 5; i++) rect(c, x - 30 + i * 12, y - 38, 12, 76, stripes[i]);
    c.restore();
    c.strokeStyle = 'rgba(90,40,60,0.35)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(x, y, 30, 36, 0, 0, TAU); c.stroke();
    line(c, x - 16, y + 30, x - 9, y + 50, '#5d4030', 2); line(c, x + 16, y + 30, x + 9, y + 50, '#5d4030', 2);
    rrect(c, x - 11, y + 50, 22, 16, 3, '#96683e');
  }
  [x, y] = P(2); // locomotive body centred on the diff point
  rrect(c, x - 74, y - 34, 128, 58, 10, '#d94f4f');
  rrect(c, x - 74, y - 62, 52, 36, 6, '#b83a3a'); rrect(c, x - 66, y - 56, 34, 24, 4, '#d8f4ff');
  rect(c, x + 34, y - 58, 18, 30, '#3a3f58'); rect(c, x + 30, y - 66, 26, 10, '#3a3f58');
  rect(c, x - 74, y + 8, 128, 10, '#f7d154');
  circ(c, x - 44, y + 30, 15, '#2c3049'); circ(c, x + 6, y + 30, 15, '#2c3049'); circ(c, x + 44, y + 32, 11, '#2c3049');
  circ(c, x - 44, y + 30, 6, '#c9ced6'); circ(c, x + 6, y + 30, 6, '#c9ced6');
  circ(c, x + 58, y - 14, 9, '#ffe98a');
  circ(c, x - 2, y - 12, 17, '#fff6e0');
  c.fillStyle = '#b83a3a'; c.font = 'bold 24px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(v === 0 ? '7' : '3', x - 2, y - 11);
  [x, y] = P(3); // signal lamp green vs red
  line(c, x, y + 44, x, y - 26, '#3a3f58', 5);
  rrect(c, x - 13, y - 40, 26, 40, 6, '#2c3049');
  circ(c, x, y - 28, 8, v === 0 ? '#3a3f58' : '#ff5252');
  circ(c, x, y - 8, 8, v === 0 ? '#51e07a' : '#3a3f58');
  [x, y] = P(4); // bench flowers present vs plain bench
  rect(c, x - 44, y + 6, 88, 9, '#8a5f36'); rect(c, x - 44, y - 16, 88, 8, '#8a5f36');
  rect(c, x - 40, y + 15, 8, 20, '#5d4030'); rect(c, x + 32, y + 15, 8, 20, '#5d4030');
  if (v === 0) for (let i = 0; i < 7; i++) {
    const fx = x - 38 + i * 13;
    line(c, fx, y + 6, fx, y - 8, '#2e7d52', 2.4);
    circ(c, fx, y - 12, 6, ['#ef476f', '#ffd166', '#ff9ecf'][i % 3]); circ(c, fx, y - 12, 2.4, '#fff6e0');
  }
  [x, y] = P(5); // one pine taller on the left, a sapling on the right
  if (v === 0) pine(c, x, y + 42, 1.05, '#1f6b43');
  else pine(c, x, y + 42, 0.42, '#1f6b43');
  [x, y] = P(6); // crossing sign: X vs triangle
  line(c, x, y + 42, x, y - 8, '#5a5a6e', 5);
  if (v === 0) {
    c.save(); c.translate(x, y - 22); c.rotate(Math.PI / 4);
    rrect(c, -26, -7, 52, 14, 4, '#f4f1de'); rrect(c, -7, -26, 14, 52, 4, '#f4f1de');
    c.restore(); circ(c, x, y - 22, 6, '#d93a3a');
  } else {
    tri(c, x - 26, y - 4, x + 26, y - 4, x, y - 48, '#ffd166');
    c.fillStyle = '#3a3f58'; c.font = 'bold 26px Georgia, serif'; c.textAlign = 'center';
    c.fillText('!', x, y - 14);
  }
}

// ---------- Scene 4 · Coral Reef ----------
function paintReef(c, v, t, d) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a9dc4'); g.addColorStop(0.45, '#117a9e'); g.addColorStop(1, '#0b3d66');
  rect(c, 0, 0, W, H, g);
  // sun rays through the water
  c.save(); c.globalAlpha = 0.16;
  for (let i = 0; i < 6; i++) poly(c, [[60 + i * 96, 0], [110 + i * 96, 0], [70 + i * 96, H], [6 + i * 96, H]], '#fff8d0');
  c.restore();
  ell(c, 300, 6, 330, 26, 'rgba(220,250,255,0.55)');
  // distant reef silhouettes + sand floor
  poly(c, [[0, 512], [0, 400], [140, 372], [300, 402], [460, 376], [600, 404], [600, 512]], '#0e5a7d');
  poly(c, [[0, 512], [0, 452], [200, 432], [420, 450], [600, 438], [600, 512]], '#e8d29a');
  const rnd = seeded(67);
  for (let i = 0; i < 70; i++) circ(c, rnd() * W, 452 + rnd() * 54, 2 + rnd() * 3, 'rgba(160,120,70,0.35)');
  // corals, fans, kelp
  const coral = (x, y, s, col) => {
    c.strokeStyle = col; c.lineCap = 'round';
    const branch = (bx, by, len, ang, w, depth) => {
      if (depth === 0 || len < 6) { circ(c, bx, by, w * 0.9, col); return; }
      const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
      line(c, bx, by, ex, ey, col, w);
      branch(ex, ey, len * 0.72, ang - 0.45, w * 0.75, depth - 1);
      branch(ex, ey, len * 0.72, ang + 0.4, w * 0.75, depth - 1);
    };
    branch(x, y, 30 * s, -Math.PI / 2, 8 * s, 4);
  };
  coral(70, 470, 1.15, '#ff7a6b'); coral(540, 476, 1.0, '#ff9ecf'); coral(452, 486, 0.8, '#ffa94d');
  coral(150, 492, 0.75, '#c77dff');
  const kelp = (x, y, s, col) => {
    c.strokeStyle = col; c.lineWidth = 7 * s; c.lineCap = 'round'; c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x - 14 * s + Math.sin(t + x) * 5, y - 50 * s, x + 16 * s, y - 96 * s, x + Math.sin(t * 0.9 + x) * 8, y - 140 * s);
    c.stroke();
    for (let i = 0; i < 5; i++) ell(c, x + (i % 2 ? 12 : -12) * s, y - 26 * s - i * 26 * s, 13 * s, 6 * s, col, i % 2 ? 0.6 : -0.6);
  };
  kelp(36, 500, 1.05, '#2e9e6b'); kelp(574, 504, 0.95, '#35b57a'); kelp(486, 496, 0.7, '#2e9e6b');
  // ambient fish + jellyfish
  const fish = (x, y, s, col, dir = 1) => {
    ell(c, x, y, 17 * s, 9 * s, col);
    tri(c, x - dir * 15 * s, y, x - dir * 28 * s, y - 10 * s, x - dir * 28 * s, y + 10 * s, col);
    circ(c, x + dir * 9 * s, y - 2 * s, 2.6 * s, '#10304a');
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.4 * s;
    c.beginPath(); c.arc(x + dir * 2 * s, y, 7 * s, -1.1, 1.1); c.stroke();
  };
  for (let i = 0; i < 7; i++) fish(90 + i * 72 + Math.sin(t * 0.8 + i * 2) * 9, 120 + (i % 3) * 44, 0.8, ['#ffd166', '#ff9e5e', '#4dd0e1'][i % 3], i % 2 ? -1 : 1);
  const jelly = (x, y, s, col) => {
    c.save(); c.globalAlpha = 0.75;
    c.fillStyle = col; c.beginPath(); c.arc(x, y, 20 * s, Math.PI, 0); c.fill();
    c.strokeStyle = col; c.lineWidth = 3 * s;
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(x + i * 8 * s, y);
      c.quadraticCurveTo(x + i * 8 * s + Math.sin(t * 2 + i) * 5, y + 22 * s, x + i * 8 * s, y + 42 * s); c.stroke();
    }
    c.restore();
  };
  jelly(120, 250 + Math.sin(t * 0.7) * 8, 0.9, '#ff9ecf');
  jelly(500, 210 + Math.cos(t * 0.6) * 8, 0.7, '#b8a9ff');
  // rocks + shells
  ell(c, 210, 478, 58, 24, '#5a7a8c'); ell(c, 396, 488, 66, 22, '#4a6a7c');
  for (let i = 0; i < 8; i++) {
    const x = 60 + i * 68;
    c.fillStyle = i % 2 ? '#ffd9e0' : '#fff1d6'; c.beginPath(); c.arc(x, 496, 11, Math.PI, 0); c.fill();
    line(c, x, 496, x - 8, 487, 'rgba(180,120,110,0.6)', 2); line(c, x, 496, x + 8, 487, 'rgba(180,120,110,0.6)', 2);
  }
  // diffs
  const P = (i) => [d[i].x * W, d[i].y * H];
  let [x, y] = P(0); // turtle only on the left
  if (v === 0) {
    ell(c, x, y, 42, 27, '#3a9a63'); ell(c, x, y, 33, 20, '#57b57e');
    for (let i = -1; i <= 1; i++) { c.strokeStyle = '#2e7d52'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(x + i * 17, y, 10, 15, 0, 0, TAU); c.stroke(); }
    circ(c, x + 48, y - 4, 12, '#7ac74f'); circ(c, x + 52, y - 7, 2.6, '#10304a');
    ell(c, x - 30, y + 24, 15, 7, '#7ac74f', 0.7); ell(c, x + 28, y + 25, 15, 7, '#7ac74f', -0.7);
    ell(c, x - 32, y - 22, 14, 7, '#7ac74f', -0.7);
  }
  [x, y] = P(1); // fish school: five vs two
  const nFish = v === 0 ? 5 : 2;
  for (let i = 0; i < nFish; i++) fish(x - 34 + (i % 3) * 34, y - 16 + Math.floor(i / 3) * 30, 0.72, '#ffd166', 1);
  [x, y] = P(2); // chest: open with gold vs shut
  rrect(c, x - 40, y - 4, 80, 40, 6, '#7a4a2e');
  line(c, x - 40, y + 12, x + 40, y + 12, '#5d3520', 4);
  rect(c, x - 6, y - 4, 12, 40, '#c9a227');
  if (v === 0) {
    poly(c, [[x - 40, y - 4], [x - 52, y - 40], [x + 30, y - 46], [x + 40, y - 4]], '#8a5a36');
    for (let i = 0; i < 9; i++) circ(c, x - 28 + i * 7, y - 8 - (i % 3) * 5, 6, '#ffd94d');
    circ(c, x, y + 14, 8, '#ffd94d'); circ(c, x, y + 14, 3.4, '#8a6a10');
  } else {
    poly(c, [[x - 40, y - 4], [x - 34, y - 26], [x + 34, y - 26], [x + 40, y - 4]], '#8a5a36');
    circ(c, x, y + 14, 8, '#9aa3ad'); circ(c, x, y + 14, 3.4, '#5a636e');
  }
  [x, y] = P(3); // starfish present vs pebble
  if (v === 0) {
    c.fillStyle = '#ff9e4d'; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * TAU, r = i % 2 ? 11 : 26;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
    for (let i = 0; i < 6; i++) circ(c, x + Math.cos(i) * 12, y + Math.sin(i * 2.1) * 10, 2.4, '#ffe3b3');
  } else ell(c, x, y + 8, 20, 11, '#7a8a94');
  [x, y] = P(4); // anemone colour swap
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU, len = 20 + (i % 3) * 6;
    line(c, x, y + 14, x + Math.cos(a) * len, y + 14 + Math.sin(a) * len - 8, v === 0 ? '#c77dff' : '#ff7a6b', 5);
    circ(c, x + Math.cos(a) * len, y + 14 + Math.sin(a) * len - 8, 4.4, v === 0 ? '#e0aaff' : '#ffb3a0');
  }
  ell(c, x, y + 16, 24, 11, v === 0 ? '#9d4edd' : '#e05a4a');
  [x, y] = P(5); // clam with pearl vs empty
  c.fillStyle = '#b8a9d9'; c.beginPath(); c.arc(x, y + 14, 30, Math.PI, 0); c.fill();
  c.fillStyle = '#8f7cc4'; c.beginPath(); c.arc(x, y + 14, 30, 0.12 * Math.PI, 0.88 * Math.PI); c.fill();
  ell(c, x, y + 14, 27, 9, '#e6dcff');
  if (v === 0) { circ(c, x, y + 4, 11, '#ffffff'); circ(c, x - 4, y, 3.6, '#ffe9f4'); }
  [x, y] = P(6); // bubble column: many vs few
  const nBub = v === 0 ? 7 : 2;
  for (let i = 0; i < nBub; i++) {
    const bx = x + Math.sin(i * 2.4) * 12, by = y + 34 - i * 15;
    c.strokeStyle = 'rgba(230,250,255,0.9)'; c.lineWidth = 2;
    c.beginPath(); c.arc(bx, by, 4 + (i % 3) * 2.4, 0, TAU); c.stroke();
    circ(c, bx - 2, by - 2, 1.6, 'rgba(255,255,255,0.95)');
  }
}

// ---------- Scene 5 · Autumn Village ----------
function paintVillage(c, v, t, d) {
  skyGrad(c, ['#8ec9e8', '#fde8c8', '#fff3d6']);
  circ(c, 540, 64, 30, '#fff0b0'); circ(c, 540, 64, 45, 'rgba(255,240,176,0.4)');
  cloud(c, 130 + Math.sin(t * 0.07) * 7, 58, 1.0, '#ffffff', 0.92);
  cloud(c, 360, 42, 0.75, '#ffffff', 0.88);
  for (let i = 0; i < 5; i++) bird(c, 200 + i * 54, 104 + (i % 2) * 16, 0.7, '#5a6a7a');
  // rolling hills in autumn colours
  poly(c, [[0, 512], [0, 300], [180, 258], [380, 296], [600, 262], [600, 512]], '#d98a4a');
  poly(c, [[0, 512], [0, 372], [220, 336], [440, 366], [600, 342], [600, 512]], '#b86a38');
  poly(c, [[0, 512], [0, 448], [300, 420], [600, 446], [600, 512]], '#8a5a30');
  // winding path
  poly(c, [[268, 512], [300, 420], [330, 356], [356, 512]], '#e8d0a0');
  const rnd = seeded(83);
  for (let i = 0; i < 130; i++) ell(c, rnd() * W, 360 + rnd() * 146, 6 + rnd() * 7, 3.4, ['#e76f51', '#f4a261', '#e9c46a', '#c95d3a'][i % 4], rnd() * 3);
  // cottages
  house(c, 52, 392, 104, 84, '#f6e3c2', '#a84a3a');
  house(c, 404, 402, 96, 76, '#f2d8b8', '#8a5a3a');
  house(c, 238, 356, 76, 60, '#fbeed2', '#b85a3a');
  // fences
  const fence = (x0, y, n) => {
    line(c, x0, y - 16, x0 + n * 26, y - 16, '#8a6a48', 4);
    line(c, x0, y - 4, x0 + n * 26, y - 4, '#8a6a48', 4);
    for (let i = 0; i <= n; i++) { rect(c, x0 + i * 26 - 3, y - 28, 6, 32, '#a07a52'); tri(c, x0 + i * 26 - 4, y - 28, x0 + i * 26 + 4, y - 28, x0 + i * 26, y - 36, '#a07a52'); }
  };
  fence(16, 452, 6); fence(430, 458, 6);
  // maple trees
  const maple = (x, y, s, cols) => {
    rect(c, x - 5 * s, y - 52 * s, 10 * s, 54 * s, '#6b4632');
    line(c, x, y - 44 * s, x - 26 * s, y - 72 * s, '#6b4632', 6 * s);
    line(c, x, y - 48 * s, x + 26 * s, y - 76 * s, '#6b4632', 6 * s);
    const r2 = seeded(x | 0);
    for (let i = 0; i < 16; i++) circ(c, x + (r2() - 0.5) * 84 * s, y - 78 * s + (r2() - 0.5) * 52 * s, (15 + r2() * 13) * s, cols[i % cols.length]);
  };
  maple(196, 428, 1.05, ['#e76f51', '#f4a261', '#e9c46a']);
  maple(352, 440, 0.9, ['#d94f4f', '#f4a261', '#e76f51']);
  maple(566, 420, 0.8, ['#e9c46a', '#f4a261', '#e76f51']);
  maple(66, 330, 0.62, ['#e76f51', '#e9c46a', '#d94f4f']);
  // falling leaves (identical drift on both panels)
  for (let i = 0; i < 22; i++) {
    const lx = ((i * 97 + t * 22) % 640) - 20;
    const ly = ((i * 61 + t * 34) % 470) + 30;
    ell(c, lx, ly, 6, 3.4, ['#e76f51', '#f4a261', '#e9c46a'][i % 3], t + i);
  }
  person(c, 300, 462, 1.05, '#a84a3a', '#f2c49b', '#e9c46a');
  person(c, 486, 470, 0.95, '#46648c', '#8a5a3b');
  lampPost(c, 168, 470, 0.95, 'rgba(255,230,170,0.35)', t);
  // diffs
  const P = (i) => [d[i].x * W, d[i].y * H];
  let [x, y] = P(0); // windmill: four sails vs three
  poly(c, [[x - 26, y + 96], [x - 13, y - 6], [x + 13, y - 6], [x + 26, y + 96]], '#e8dcc2');
  rrect(c, x - 10, y + 62, 20, 34, 4, '#6b4632'); rrect(c, x - 8, y + 22, 16, 20, 3, '#ffe9a8');
  const sails = v === 0 ? 4 : 3;
  for (let i = 0; i < sails; i++) {
    const a = (i / sails) * TAU + 0.5 + Math.sin(t * 0.4) * 0.04;
    const ex = x + Math.cos(a) * 52, ey = y - 14 + Math.sin(a) * 52;
    line(c, x, y - 14, ex, ey, '#8a6a48', 5);
    poly(c, [[x + Math.cos(a) * 18, y - 14 + Math.sin(a) * 18], [ex, ey],
             [ex + Math.cos(a + 1.57) * 17, ey + Math.sin(a + 1.57) * 17]], i % 2 ? '#d94f4f' : '#fff6e0');
  }
  circ(c, x, y - 14, 8, '#a84a3a');
  [x, y] = P(1); // pumpkin present vs hay bale
  if (v === 0) {
    ell(c, x, y + 10, 27, 21, '#e87a2e');
    for (let i = -2; i <= 2; i++) { c.strokeStyle = '#c95d1e'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(x + i * 9, y + 10, 9, 20, 0, 0, TAU); c.stroke(); }
    rect(c, x - 4, y - 18, 8, 12, '#5a7d3a');
  } else {
    ell(c, x, y + 12, 28, 17, '#e9c46a');
    for (let i = 0; i < 4; i++) line(c, x - 24 + i * 14, y - 2, x - 18 + i * 14, y + 26, '#c9a227', 3);
  }
  [x, y] = P(2); // chimney smoke puffs vs none
  rect(c, x - 11, y + 6, 22, 40, '#9a6a58'); rect(c, x - 15, y, 30, 10, '#7a5240');
  if (v === 0) for (let i = 0; i < 4; i++) {
    const u = (t * 0.18 + i / 4) % 1;
    cloud(c, x + u * 34, y - 16 - u * 52, 0.28 + u * 0.4, '#ffffff', 0.9 - u * 0.55);
  }
  [x, y] = P(3); // bicycle colour swap
  const bikeCol = v === 0 ? '#d93a3a' : '#2a7f8f';
  for (const wx of [x - 30, x + 30]) {
    c.strokeStyle = '#3a3f58'; c.lineWidth = 4; c.beginPath(); c.arc(wx, y + 22, 17, 0, TAU); c.stroke();
    circ(c, wx, y + 22, 3.4, '#8a93a3');
  }
  line(c, x - 30, y + 22, x - 4, y - 6, bikeCol, 5); line(c, x - 4, y - 6, x + 30, y + 22, bikeCol, 5);
  line(c, x - 30, y + 22, x + 8, y + 22, bikeCol, 5); line(c, x + 8, y + 22, x - 4, y - 6, bikeCol, 5);
  line(c, x + 24, y - 12, x + 30, y + 22, bikeCol, 5);
  line(c, x + 16, y - 16, x + 32, y - 16, '#3a3f58', 4);
  rrect(c, x - 16, y - 14, 20, 7, 3, '#6b4632');
  rrect(c, x + 18, y - 4, 24, 18, 3, '#c9a86a');
  [x, y] = P(4); // leaf pile: big vs small
  const pile = v === 0 ? 1 : 0.45;
  ell(c, x, y + 16, 46 * pile, 20 * pile, '#e76f51');
  ell(c, x - 16 * pile, y + 8, 30 * pile, 16 * pile, '#f4a261');
  ell(c, x + 14 * pile, y + 6, 26 * pile, 15 * pile, '#e9c46a');
  for (let i = 0; i < 8; i++) ell(c, x + Math.cos(i * 2.2) * 30 * pile, y + 4 + Math.sin(i * 1.7) * 10 * pile, 7, 4, ['#d94f4f', '#f4a261', '#e9c46a'][i % 3], i);
  [x, y] = P(5); // scarecrow hat swap
  line(c, x, y + 46, x, y - 26, '#6b4632', 6);
  line(c, x - 34, y - 8, x + 34, y - 14, '#6b4632', 5);
  rrect(c, x - 17, y - 24, 34, 42, 6, '#7a9a4d');
  circ(c, x, y - 36, 13, '#f2d8a0');
  circ(c, x - 4.5, y - 38, 2, '#3a3f58'); circ(c, x + 4.5, y - 38, 2, '#3a3f58');
  c.strokeStyle = '#3a3f58'; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 33, 6, 0.2, Math.PI - 0.2); c.stroke();
  if (v === 0) { ell(c, x, y - 47, 21, 5, '#e9c46a'); rrect(c, x - 12, y - 62, 24, 16, 4, '#e9c46a'); }
  else { poly(c, [[x - 15, y - 44], [x + 15, y - 44], [x + 3, y - 74]], '#a84a3a'); circ(c, x + 3, y - 74, 5, '#ffd166'); }
  [x, y] = P(6); // kite only on the left
  if (v === 0) {
    const kx = x + Math.sin(t * 1.2) * 5, ky = y + Math.cos(t * 1.5) * 4;
    poly(c, [[kx, ky - 30], [kx + 22, ky], [kx, ky + 38], [kx - 22, ky]], '#ef476f');
    poly(c, [[kx, ky - 30], [kx + 22, ky], [kx, ky]], '#ffd166');
    poly(c, [[kx, ky], [kx - 22, ky], [kx, ky + 38]], '#118ab2');
    c.strokeStyle = 'rgba(90,80,90,0.7)'; c.lineWidth = 1.8; c.beginPath();
    c.moveTo(kx, ky + 38); c.quadraticCurveTo(kx - 26, ky + 84, kx - 6, ky + 128); c.stroke();
    for (let i = 0; i < 4; i++) tri(c, kx - 14 + i * 3, ky + 62 + i * 20, kx - 2 + i * 3, ky + 70 + i * 20, kx - 12 + i * 3, ky + 78 + i * 20, ['#ef476f', '#ffd166', '#118ab2', '#8ac926'][i]);
  }
}

// ---------- Scene 6 · Desert Oasis ----------
function paintOasis(c, v, t, d) {
  skyGrad(c, ['#3a6ea8', '#f2c078', '#ffe9bd']);
  cloud(c, 110 + Math.sin(t * 0.06) * 6, 52, 0.9, '#fff6e0', 0.85);
  cloud(c, 500, 66, 0.75, '#fff6e0', 0.8);
  for (let i = 0; i < 4; i++) bird(c, 150 + i * 90, 120 + (i % 2) * 20, 0.8, '#6a4a3a');
  // dune layers
  poly(c, [[0, 512], [0, 300], [200, 248], [420, 292], [600, 256], [600, 512]], '#eebd7e');
  poly(c, [[0, 512], [0, 380], [240, 330], [470, 372], [600, 348], [600, 512]], '#e0a85e');
  poly(c, [[0, 512], [0, 452], [300, 424], [600, 448], [600, 512]], '#cf9046');
  const rnd = seeded(97);
  for (let i = 0; i < 70; i++) {
    const lx = rnd() * W, ly = 320 + rnd() * 180;
    line(c, lx, ly, lx + 18 + rnd() * 30, ly - 3 - rnd() * 5, 'rgba(160,100,50,0.22)', 2);
  }
  // oasis pool
  ell(c, 300, 442, 168, 42, '#2a9dc4'); ell(c, 300, 436, 150, 34, '#3ec6c6');
  for (let i = 0; i < 12; i++) line(c, 190 + i * 20 + Math.sin(t * 1.5 + i) * 4, 428 + (i % 3) * 12, 206 + i * 20, 428 + (i % 3) * 12, 'rgba(255,255,255,0.5)', 2.4);
  ell(c, 300, 442, 178, 46, 'rgba(0,0,0,0)'); // keep pool edge soft
  // palms
  const palm = (x, y, s, lean) => {
    c.strokeStyle = '#8a6a48'; c.lineWidth = 10 * s; c.lineCap = 'round'; c.beginPath();
    c.moveTo(x, y); c.quadraticCurveTo(x + lean * 20 * s, y - 70 * s, x + lean * 44 * s, y - 128 * s); c.stroke();
    const tx = x + lean * 44 * s, ty = y - 128 * s;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI - Math.PI * 0.95;
      c.strokeStyle = i % 2 ? '#2e9e6b' : '#35b57a'; c.lineWidth = 6 * s; c.beginPath();
      c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a) * 52 * s, ty + Math.sin(a) * 40 * s - 16 * s,
                         tx + Math.cos(a) * 78 * s, ty + Math.sin(a) * 52 * s + 22 * s);
      c.stroke();
    }
    circ(c, tx - 8 * s, ty + 8 * s, 7 * s, '#c98a3a'); circ(c, tx + 8 * s, ty + 9 * s, 7 * s, '#b87a2e');
  };
  palm(150, 452, 1.05, 1); palm(452, 458, 0.95, -1); palm(84, 470, 0.75, 1); palm(528, 474, 0.7, -1);
  // grass tufts + rocks around the pool
  for (let i = 0; i < 16; i++) {
    const x = 140 + i * 22, y = 470 + (i % 3) * 12;
    for (let k = -2; k <= 2; k++) line(c, x, y, x + k * 5, y - 20 - Math.abs(k) * -3, '#4da65e', 3);
  }
  ell(c, 118, 486, 34, 15, '#b87a4e'); ell(c, 500, 492, 40, 16, '#a86a3e');
  person(c, 246, 478, 1.0, '#f4f1de', '#8a5a3b', '#d94f4f');
  person(c, 352, 484, 0.92, '#118ab2', '#c98a5e', '#f4f1de');
  // diffs
  const P = (i) => [d[i].x * W, d[i].y * H];
  let [x, y] = P(0); // sun disc: plain vs ringed
  circ(c, x, y, 52, 'rgba(255,214,120,0.35)');
  circ(c, x, y, 36, '#ffd94d');
  if (v === 1) {
    c.strokeStyle = '#ff9e4d'; c.lineWidth = 7;
    c.beginPath(); c.arc(x, y, 47, 0, TAU); c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      line(c, x + Math.cos(a) * 56, y + Math.sin(a) * 56, x + Math.cos(a) * 70, y + Math.sin(a) * 70, '#ff9e4d', 6);
    }
  }
  [x, y] = P(1); // camel with saddle blanket swap
  ell(c, x, y + 16, 46, 24, '#d9a05e');
  ell(c, x - 14, y - 8, 20, 17, '#d9a05e'); ell(c, x + 16, y - 6, 18, 15, '#d9a05e');
  c.strokeStyle = '#d9a05e'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath();
  c.moveTo(x + 38, y + 2); c.quadraticCurveTo(x + 58, y - 22, x + 56, y - 44); c.stroke();
  ell(c, x + 60, y - 48, 15, 10, '#d9a05e', -0.3);
  circ(c, x + 64, y - 52, 2.6, '#3a2a1a'); ell(c, x + 50, y - 58, 5, 8, '#c98a4a', 0.4);
  for (const lx of [-32, -14, 22, 38]) {
    line(c, x + lx, y + 32, x + lx + (lx > 0 ? 4 : -4), y + 74, '#c98a4a', 9);
    ell(c, x + lx + (lx > 0 ? 6 : -6), y + 76, 9, 4.5, '#b87a3e');
  }
  c.strokeStyle = '#c98a4a'; c.lineWidth = 6; c.beginPath();
  c.moveTo(x - 46, y + 6); c.quadraticCurveTo(x - 58, y + 30, x - 52, y + 50); c.stroke();
  rrect(c, x - 26, y - 24, 52, 30, 7, v === 0 ? '#c0392b' : '#118ab2');
  for (let i = 0; i < 5; i++) tri(c, x - 24 + i * 11, y + 6, x - 14 + i * 11, y + 6, x - 19 + i * 11, y + 16, '#ffd166');
  circ(c, x, y - 9, 8, '#ffd166');
  [x, y] = P(2); // same palm both sides; the left crown carries extra fronds
  palm(x - 37, y + 112, 0.85, 1);
  if (v === 0) {
    for (let i = 0; i < 5; i++) {
      const a = -2.6 + i * 0.55;
      c.strokeStyle = '#1f7a4d'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + Math.cos(a) * 46, y + Math.sin(a) * 38 - 14,
                         x + Math.cos(a) * 72, y + Math.sin(a) * 50 + 20);
      c.stroke();
    }
    circ(c, x - 10, y + 12, 8, '#c0392b'); circ(c, x + 8, y + 14, 8, '#e76f51'); circ(c, x, y + 20, 8, '#c0392b');
  }
  [x, y] = P(3); // clay jars: three vs one
  const jar = (jx, jy, s, col) => {
    ell(c, jx, jy, 15 * s, 19 * s, col); rect(c, jx - 7 * s, jy - 26 * s, 14 * s, 10 * s, col);
    ell(c, jx, jy - 27 * s, 9 * s, 4 * s, '#8a5a36');
    line(c, jx - 14 * s, jy - 4 * s, jx + 14 * s, jy - 4 * s, '#ffd166', 3 * s);
  };
  jar(x, y + 10, 1.05, '#c96a3a');
  if (v === 0) { jar(x - 34, y + 16, 0.8, '#b85a30'); jar(x + 34, y + 16, 0.85, '#d97a44'); }
  [x, y] = P(4); // tent doorway open vs closed
  poly(c, [[x - 58, y + 52], [x, y - 44], [x + 58, y + 52]], '#f0e2c4');
  poly(c, [[x - 58, y + 52], [x, y - 44], [x - 18, y + 52]], '#e0cda6');
  line(c, x, y - 44, x, y - 62, '#8a6a48', 4); flag(c, x, y - 34, 0.62, '#c0392b', t);
  if (v === 0) poly(c, [[x - 17, y + 52], [x, y - 8], [x + 17, y + 52]], '#4a3428');
  else { poly(c, [[x - 17, y + 52], [x, y - 8], [x + 17, y + 52]], '#c9a86a'); line(c, x, y - 8, x, y + 52, '#8a6a48', 3.4); }
  for (let i = 0; i < 5; i++) tri(c, x - 52 + i * 24, y + 40, x - 34 + i * 24, y + 40, x - 43 + i * 24, y + 52, '#c0392b');
  [x, y] = P(5); flag(c, x, y + 34, 1.05, v === 0 ? '#118ab2' : '#ffd166', t);
  [x, y] = P(6); // desert fox only on the right
  if (v === 1) {
    ell(c, x, y + 10, 24, 13, '#e8873a'); circ(c, x - 24, y, 11, '#e8873a');
    tri(c, x - 32, y - 8, x - 29, y - 22, x - 23, y - 9, '#e8873a');
    tri(c, x - 21, y - 10, x - 16, y - 23, x - 13, y - 9, '#e8873a');
    tri(c, x - 34, y + 2, x - 24, y - 3, x - 24, y + 8, '#fff6e0');
    circ(c, x - 27, y - 3, 2.2, '#3a2a1a');
    ell(c, x + 30, y + 6, 17, 9, '#e8873a', -0.5); ell(c, x + 42, y, 8, 6, '#fff6e0', -0.5);
    line(c, x - 14, y + 20, x - 14, y + 34, '#c96a2e', 5); line(c, x + 14, y + 20, x + 14, y + 34, '#c96a2e', 5);
  }
}

const PAINTERS = {
  harbour: paintHarbour, market: paintMarket, train: paintTrain,
  reef: paintReef, village: paintVillage, oasis: paintOasis,
};

// Draw one postcard panel. `scene` is a catalogue entry from scenes.js.
export function paintScene(ctx, scene, variant, t) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  PAINTERS[scene.id](ctx, variant, t, scene.diffs);
  grain(ctx, 7);
  // soft vignette so panels read as printed postcards
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,12,30,0.20)');
  rect(ctx, 0, 0, W, H, g);
  ctx.restore();
}
