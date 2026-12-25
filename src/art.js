// Procedural fruit artwork: used for canvas scenes, 3D textures and the no-WebGL fallback.
const TAU = Math.PI * 2;
export const rand = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const ease = (t) => t * t * (3 - 2 * t);
export const lerp = (a, b, t) => a + (b - a) * t;

function ball(c, x, y, rx, ry, light, mid, dark) {
  const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.4, rx * 0.08, x, y, Math.max(rx, ry) * 1.08);
  g.addColorStop(0, light); g.addColorStop(0.55, mid); g.addColorStop(1, dark);
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
}
function pores(c, x, y, r, n, color) {
  c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const a = rand(i) * TAU, d = Math.sqrt(rand(i + 9)) * r;
    c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.5 + rand(i + 3), 0, TAU); c.fill();
  }
}
export function leaf(c, x, y, len, angle, color = '#4f9a2a') {
  c.save(); c.translate(x, y); c.rotate(angle);
  const g = c.createLinearGradient(0, -len * 0.3, len, len * 0.3);
  g.addColorStop(0, '#8fd14f'); g.addColorStop(1, color); c.fillStyle = g;
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -len * 0.42, len, 0); c.quadraticCurveTo(len * 0.5, len * 0.42, 0, 0); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = Math.max(1, len * 0.025);
  c.beginPath(); c.moveTo(len * 0.05, 0); c.lineTo(len * 0.85, 0); c.stroke(); c.restore();
}
function citrusSlice(c, rind, pith, pulpA, pulpB) {
  const m = 128;
  c.fillStyle = rind; c.beginPath(); c.arc(m, m, 124, 0, TAU); c.fill();
  c.fillStyle = pith; c.beginPath(); c.arc(m, m, 110, 0, TAU); c.fill();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const g = c.createRadialGradient(m, m, 10, m, m, 100);
    g.addColorStop(0, pulpA); g.addColorStop(1, pulpB); c.fillStyle = g;
    c.beginPath(); c.moveTo(m + Math.cos(a + 0.31) * 16, m + Math.sin(a + 0.31) * 16);
    c.arc(m, m, 100, a + 0.05, a + TAU / 10 - 0.05); c.closePath(); c.fill();
    for (let j = 0; j < 14; j++) {
      const aa = a + 0.1 + rand(i * 20 + j) * 0.42, d = 30 + rand(i * 33 + j) * 62;
      c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath();
      c.ellipse(m + Math.cos(aa) * d, m + Math.sin(aa) * d, 7, 2, aa, 0, TAU); c.fill();
    }
  }
}
const painters = {
  orange(c) { ball(c, 128, 134, 108, 108, '#ffd27a', '#ff8c0a', '#c24f00'); pores(c, 128, 134, 102, 420, 'rgba(160,60,0,.28)'); leaf(c, 128, 32, 82, -0.35); },
  orangeSlice(c) { citrusSlice(c, '#ff8a00', '#ffe9c4', '#ffd35a', '#ff8d05'); },
  limeSlice(c) { citrusSlice(c, '#5c9a1c', '#eef8d0', '#e4f59a', '#93c332'); },
  lime(c) { ball(c, 128, 128, 104, 96, '#e1f59a', '#8ec32f', '#44740f'); pores(c, 128, 128, 92, 320, 'rgba(40,80,0,.3)'); },
  mango(c) {
    c.save(); c.translate(128, 132); c.rotate(-0.55); ball(c, 0, 0, 118, 86, '#fff08a', '#ffb400', '#e0600c');
    const g = c.createRadialGradient(60, -30, 5, 60, -30, 100); g.addColorStop(0, 'rgba(226,50,40,.7)'); g.addColorStop(1, 'rgba(226,50,40,0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 118, 86, 0, 0, TAU); c.fill(); c.restore(); leaf(c, 168, 48, 70, -0.6);
  },
  strawberry(c) {
    const g = c.createRadialGradient(95, 90, 10, 128, 130, 140);
    g.addColorStop(0, '#ff7b7b'); g.addColorStop(0.5, '#e3263c'); g.addColorStop(1, '#8d0c22'); c.fillStyle = g;
    c.beginPath(); c.moveTo(128, 240); c.bezierCurveTo(40, 188, 8, 70, 72, 52); c.bezierCurveTo(105, 40, 151, 40, 184, 52); c.bezierCurveTo(248, 70, 216, 188, 128, 240); c.fill();
    for (let row = 0; row < 6; row++) for (let k = 0; k < 6 - Math.floor(row / 2); k++) {
      const n = 6 - Math.floor(row / 2), x = 128 + (k - (n - 1) / 2) * (29 - row), y = 82 + row * 24 + (k % 2) * 7;
      c.fillStyle = '#ffd76a'; c.beginPath(); c.ellipse(x, y, 3, 5, 0, 0, TAU); c.fill();
    }
    for (let i = 0; i < 6; i++) leaf(c, 128, 56, 62, -Math.PI * 1.05 + i * 0.66, '#2f7a20');
  },
  pineapple(c) {
    for (let i = 0; i < 9; i++) leaf(c, 128, 86, 84 - Math.abs(i - 4) * 7, -Math.PI / 2 + (i - 4) * 0.24, '#2c6e2a');
    ball(c, 128, 164, 70, 88, '#ffe57a', '#f2b10d', '#a76400');
    c.save(); c.beginPath(); c.ellipse(128, 164, 70, 88, 0, 0, TAU); c.clip(); c.strokeStyle = 'rgba(120,70,0,.55)'; c.lineWidth = 3;
    for (let i = -8; i < 9; i++) { c.beginPath(); c.moveTo(20, 164 + i * 28 - 80); c.lineTo(236, 164 + i * 28 + 80); c.stroke(); c.beginPath(); c.moveTo(20, 164 + i * 28 + 80); c.lineTo(236, 164 + i * 28 - 80); c.stroke(); }
    c.restore();
  },
  watermelon(c) {
    const half = (r, col) => { c.fillStyle = col; c.beginPath(); c.arc(128, 70, r, 0, Math.PI); c.fill(); };
    half(124, '#2f7d32'); half(111, '#dff2c4'); half(100, '#f4475c');
    for (let i = 0; i < 14; i++) { c.fillStyle = '#2b1410'; c.beginPath(); c.ellipse(60 + (i % 7) * 23, 95 + Math.floor(i / 7) * 30 + rand(i) * 8, 3.5, 6.5, rand(i) - 0.5, 0, TAU); c.fill(); }
  },
  cucumber(c) {
    c.fillStyle = '#35701f'; c.beginPath(); c.arc(128, 128, 112, 0, TAU); c.fill();
    c.fillStyle = '#d9efb0'; c.beginPath(); c.arc(128, 128, 100, 0, TAU); c.fill();
    for (let i = 0; i < 24; i++) { const a = (i % 12) / 12 * TAU, d = i < 12 ? 52 : 30; c.fillStyle = '#f4f8d8'; c.beginPath(); c.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 9, 4, a, 0, TAU); c.fill(); }
  },
  leaf(c) { leaf(c, 24, 196, 230, -0.65); },
  kiwi(c) {
    c.fillStyle = '#8a5a2b'; c.beginPath(); c.arc(128, 128, 114, 0, TAU); c.fill();
    const g = c.createRadialGradient(128, 128, 20, 128, 128, 106); g.addColorStop(0, '#eef7b8'); g.addColorStop(0.35, '#a5d63a'); g.addColorStop(1, '#5e9a17');
    c.fillStyle = g; c.beginPath(); c.arc(128, 128, 104, 0, TAU); c.fill();
    c.fillStyle = '#f6f8cf'; c.beginPath(); c.ellipse(128, 128, 30, 24, 0, 0, TAU); c.fill();
    c.fillStyle = '#1d1a0c'; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, d = 46 + rand(i) * 14; c.beginPath(); c.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 6, 3, a, 0, TAU); c.fill(); }
  },
  greenApple(c) {
    ball(c, 102, 140, 76, 90, '#eaffa0', '#9ccc2c', '#4d7d0d'); ball(c, 154, 140, 76, 90, '#eaffa0', '#9ccc2c', '#4d7d0d'); ball(c, 128, 142, 72, 84, '#efffb0', '#a4d430', '#6c9a18');
    c.strokeStyle = '#5b3a16'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 72); c.quadraticCurveTo(126, 40, 144, 24); c.stroke(); leaf(c, 134, 52, 72, -0.25);
  },
  mint(c) { leaf(c, 128, 150, 118, -1.6); leaf(c, 128, 160, 104, -2.7, '#2f7d32'); leaf(c, 128, 160, 104, -0.4, '#2f7d32'); leaf(c, 128, 170, 80, 1.9); },
  mangoCube(c) {
    const face = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
    face([[128, 30], [220, 78], [128, 128], [36, 78]], '#ffe14d'); face([[36, 78], [128, 128], [128, 230], [36, 180]], '#ffb400'); face([[220, 78], [128, 128], [128, 230], [220, 180]], '#ef8e00');
  },
};
const cache = {};
export function sprite(name) {
  if (!cache[name]) {
    const el = document.createElement('canvas'); el.width = el.height = 256;
    painters[name](el.getContext('2d')); cache[name] = el;
  }
  return cache[name];
}
export function put(c, name, x, y, size, rot = 0, alpha = 1) {
  if (alpha <= 0 || size <= 0) return;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot);
  c.drawImage(sprite(name), -size / 2, -size / 2, size, size); c.restore();
}
