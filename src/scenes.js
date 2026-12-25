// Canvas scenes drawn in an 800 x 800 space. t = seconds, p = scroll progress 0..1.
import { put, leaf, rand, seg, ease, lerp, clamp } from './art.js';
const TAU = Math.PI * 2;

export function droplets(c, t, cx, cy, spread, n, color, power = 1) {
  for (let i = 0; i < n; i++) {
    const life = (t * (0.35 + rand(i) * 0.35) + rand(i + 5)) % 1;
    const dir = (rand(i + 11) - 0.5) * 2;
    const x = cx + dir * spread * life, y = cy - (150 + rand(i + 2) * 190) * power * life + 380 * power * life * life;
    const r = (3 + rand(i + 7) * 9) * (1 - life * 0.6);
    c.globalAlpha = 1 - life * life; c.fillStyle = color;
    c.beginPath(); c.ellipse(x, y, r * 0.8, r, -dir * life, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.3, r * 0.22, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}
export function stream(c, t, x0, y0, x1, y1, w, color) {
  if (w <= 0 || y1 <= y0) return;
  const path = (width, style, offset) => {
    c.strokeStyle = style; c.lineWidth = width; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const k = i / 24, x = lerp(x0, x1, Math.sin(k * Math.PI / 2)) + Math.sin(k * 14 - t * 9) * 3 * k + offset, y = lerp(y0, y1, k);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  };
  path(w, color, 0); path(w * 0.22, 'rgba(255,255,255,.55)', -w * 0.18);
}
export function glass(c, t, x, top, wTop, h, fill, color, wave = 1) {
  const wBot = wTop * 0.72, bottom = top + h;
  const half = (y) => lerp(wTop, wBot, (y - top) / h) / 2;
  const shell = () => { c.beginPath(); c.moveTo(x - wTop / 2, top); c.lineTo(x - wBot / 2, bottom - 18); c.quadraticCurveTo(x - wBot / 2, bottom, x - wBot / 2 + 24, bottom); c.lineTo(x + wBot / 2 - 24, bottom); c.quadraticCurveTo(x + wBot / 2, bottom, x + wBot / 2, bottom - 18); c.lineTo(x + wTop / 2, top); };
  const sh = c.createRadialGradient(x, bottom + 6, 10, x, bottom + 6, wTop * 0.7);
  sh.addColorStop(0, 'rgba(90,40,0,.28)'); sh.addColorStop(1, 'rgba(90,40,0,0)');
  c.fillStyle = sh; c.beginPath(); c.ellipse(x, bottom + 6, wTop * 0.7, 26, 0, 0, TAU); c.fill();
  c.save(); shell(); c.closePath(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill(); c.clip();
  if (fill > 0) {
    const level = bottom - 20 - (h - 34) * fill;
    const g = c.createLinearGradient(x - wTop / 2, 0, x + wTop / 2, 0);
    g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(0.3, 'rgba(255,255,255,.22)'); g.addColorStop(0.65, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)');
    c.beginPath(); c.moveTo(x - wTop, bottom);
    for (let i = 0; i <= 40; i++) { const px = x - wTop / 2 + wTop * i / 40; c.lineTo(px, level + Math.sin(i * 0.45 + t * 4) * 6 * wave + Math.sin(i * 0.9 - t * 6) * 3 * wave); }
    c.lineTo(x + wTop, bottom); c.closePath(); c.fillStyle = color; c.fill(); c.fillStyle = g; c.fill();
    for (let i = 0; i < 28; i++) {
      const k = (t * (0.08 + rand(i) * 0.14) + rand(i + 1)) % 1, by = lerp(bottom - 20, level + 12, k), bx = x + (rand(i + 4) - 0.5) * half(by) * 1.6;
      c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.arc(bx, by, 1.5 + rand(i + 8) * 4, 0, TAU); c.fill();
    }
  }
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 6; shell(); c.stroke();
  c.strokeStyle = 'rgba(160,100,40,.3)'; c.lineWidth = 1.5; shell(); c.stroke();
  c.beginPath(); c.ellipse(x, top, wTop / 2, 16, 0, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 14; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - wTop / 2 + 30, top + 42); c.lineTo(x - wBot / 2 + 26, bottom - 50); c.stroke();
  for (let i = 0; i < 34; i++) {
    const y = top + 50 + rand(i + 40) * (h - 90), px = x + (rand(i + 60) - 0.5) * half(y) * 1.8, r = 1.5 + rand(i + 80) * 4;
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(px, y, r * 0.75, r, 0, 0, TAU); c.fill();
  }
}

export function heroScene(c, t) {
  const fill = 0.12 + 0.66 * ease(seg(t, 0.4, 6.5));
  const level = 730 - 20 - (470 - 34) * fill;
  put(c, 'orangeSlice', 190, 560 + Math.sin(t) * 12, 190, t * 0.12);
  put(c, 'orange', 640, 610 + Math.sin(t * 0.8 + 2) * 14, 220, 0.15);
  stream(c, t, 520, -40, 410, level, 30 + Math.sin(t * 7) * 3, '#ff9a0c');
  glass(c, t, 400, 260, 310, 470, fill, '#ff9208', 1.2);
  stream(c, t, 520, -40, 418, 262, 30, '#ff9a0c');
  droplets(c, t, 405, Math.max(level, 270), 190, 26, '#ffa51f', 0.85);
  put(c, 'orangeSlice', 548, 268, 130, 0.5);
}

function halfOrange(c, x, y, rot, side) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.rect(side < 0 ? -140 : 0, -140, 140, 280); c.clip(); put(c, 'orange', 0, 0, 270); c.restore();
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(0.3, 1); put(c, 'orangeSlice', 0, 6, 232); c.restore();
}

export function fruitScene(c, t, p) {
  const stage = Math.min(3, Math.floor(p * 4)), k = clamp(p * 4 - stage);
  const fade = Math.min(1, seg(k, 0, 0.1) + (stage === 0 ? 1 : 0)) * (stage === 3 ? 1 : 1 - seg(k, 0.92, 1));
  c.save(); c.globalAlpha = fade;
  if (stage === 0) {
    const cut = ease(seg(k, 0.35, 0.75));
    if (k < 0.35) { const f = ease(seg(k, 0, 0.22)); put(c, 'orange', 400, lerp(-160, 400, f), 270, (1 - f) * 5); }
    else { halfOrange(c, 400 - cut * 130, 400 + cut * 30, -cut * 0.35, -1); halfOrange(c, 400 + cut * 130, 400 + cut * 30, cut * 0.35, 1); droplets(c, t, 400, 420, 260, Math.round(36 * cut), '#ff9a0c'); }
    const y = lerp(-240, 560, ease(seg(k, 0.12, 0.42))), a = 1 - seg(k, 0.5, 0.65);
    c.globalAlpha = fade * a;
    const g = c.createLinearGradient(380, 0, 430, 0); g.addColorStop(0, '#f8fbff'); g.addColorStop(1, '#9aa4ad');
    c.fillStyle = g; c.beginPath(); c.moveTo(392, y - 300); c.lineTo(428, y - 260); c.lineTo(428, y); c.quadraticCurveTo(410, y + 14, 392, y); c.fill();
  } else if (stage === 1) {
    put(c, 'mango', 400, 410, 440, Math.sin(t) * 0.03);
    const peel = ease(seg(k, 0.1, 0.55));
    // juicy flesh revealed as the peel curls away
    c.save(); c.translate(400, 420); c.rotate(-0.55); c.beginPath(); c.rect(-220, -160, 440 * peel, 320); c.clip();
    const g = c.createRadialGradient(-50, -40, 10, 0, 0, 190); g.addColorStop(0, '#fff3a0'); g.addColorStop(1, '#ffad00');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 192, 138, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 3;
    for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(-190, i * 24); c.quadraticCurveTo(0, i * 36, 190, i * 24); c.stroke(); }
    c.restore();
    for (let i = 0; i < 4; i++) {
      const s = seg(peel, i * 0.18, i * 0.18 + 0.45); if (!s) continue;
      c.save(); c.translate(260 + i * 90, 470 - i * 45 + s * s * 330); c.rotate(s * (i % 2 ? 2.4 : -2.4));
      c.strokeStyle = i > 1 ? '#e8631c' : '#f7a10a'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 55, 0.2, 2.6); c.stroke(); c.restore();
    }
    const cut = ease(seg(k, 0.6, 0.9));
    for (let i = 0; i < 9 && cut > 0; i++) put(c, 'mangoCube', 400 + (i % 3 - 1) * 105 * cut, 420 + (Math.floor(i / 3) - 1) * 90 * cut + cut * cut * 90, 100 * cut, (i - 4) * 0.08 * cut);
  } else if (stage === 2) {
    const crush = seg(k, 0.55, 0.9), spin = seg(k, 0.45, 0.6), level = 620 - 230 * ease(crush);
    const jar = () => { c.beginPath(); c.moveTo(235, 250); c.lineTo(290, 630); c.lineTo(510, 630); c.lineTo(565, 250); };
    c.save(); jar(); c.clip(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(200, 240, 400, 400);
    if (crush > 0) { c.fillStyle = '#e3263c'; c.beginPath(); c.moveTo(200, 640); for (let i = 0; i <= 20; i++) c.lineTo(200 + i * 20, level + Math.sin(i * 0.8 + t * 9) * 9); c.lineTo(600, 640); c.fill(); }
    c.restore();
    for (let i = 0; i < 7; i++) {
      const f = seg(k, i * 0.05, i * 0.05 + 0.25); if (!f) continue;
      const a = t * 7 + i * 1.3, x = lerp(330 + (i % 3) * 70, 400 + Math.cos(a) * 90, spin), y = lerp(lerp(-80, 585 - Math.floor(i / 3) * 70, f * f), 560 + Math.sin(a) * 30, spin);
      put(c, 'strawberry', x, y, 110 * (1 - crush * 0.9), spin * a, 1 - seg(crush, 0.7, 1));
    }
    c.strokeStyle = '#9aa3ab'; c.lineWidth = 8; jar(); c.stroke(); c.fillStyle = '#2a2522'; c.fillRect(270, 630, 260, 90);
    if (crush > 0) droplets(c, t, 400, level, 150, Math.round(24 * crush), '#e3263c', 0.5);
  } else {
    const names = ['orange', 'mango', 'strawberry', 'orangeSlice', 'lime'];
    for (let i = 0; i < 9; i++) {
      const f = seg(k, i * 0.055, i * 0.055 + 0.28);
      if (f > 0 && f < 1) put(c, names[i % 5], 270 + (rand(i) - 0.5) * 190 * (1 - f), lerp(-90, 230, f * f), 120, f * 5 + i);
    }
    const g = c.createLinearGradient(130, 0, 410, 0); g.addColorStop(0, '#d8dde2'); g.addColorStop(0.45, '#ffffff'); g.addColorStop(1, '#8e969e');
    c.fillStyle = g; c.beginPath(); c.moveTo(130, 220); c.lineTo(410, 220); c.lineTo(350, 330); c.lineTo(190, 330); c.fill();
    c.fillRect(180, 325, 180, 270); c.fillRect(150, 595, 240, 90); c.fillRect(355, 400, 110, 34);
    c.fillStyle = '#ff7a00'; c.beginPath(); c.arc(270, 640, 18, 0, TAU); c.fill();
    // transparent chamber showing juice flowing through the juicer
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(205, 345, 130, 210);
    const lv = 545 - 150 * seg(k, 0.05, 0.4); c.fillStyle = '#ff9a1c'; c.beginPath(); c.moveTo(210, 550); for (let i = 0; i <= 12; i++) c.lineTo(210 + i * 10, lv + Math.sin(i + t * 8) * 6); c.lineTo(330, 550); c.fill();
    stream(c, t, 270, 330, 270, lv, 22, '#ff9a1c'); c.strokeStyle = '#8e969e'; c.lineWidth = 5; c.strokeRect(205, 345, 130, 210);
    const pour = seg(k, 0.25, 0.95);
    glass(c, t, 540, 440, 190, 250, pour * 0.85, '#ff8f1f');
    if (pour > 0 && pour < 1) { stream(c, t, 462, 418, 540, 680 - 216 * pour * 0.85, 20, '#ff8f1f'); droplets(c, t, 540, 660 - 200 * pour, 100, 16, '#ff9d2e', 0.45); }
  }
  c.restore();
}

export function blendScene(c, t, p) {
  const drop = seg(p, 0, 0.2), crush = seg(p, 0.24, 0.55), pour = seg(p, 0.68, 0.97), move = ease(seg(p, 0.62, 0.72));
  const spin = seg(p, 0.2, 0.3) * (1 - seg(p, 0.6, 0.68));
  const fill = 0.62 * ease(crush) * (1 - pour);
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`;
  const juice = mix([255, 196, 20], [255, 112, 32], seg(p, 0.3, 0.6));
  const names = ['orange', 'mango', 'strawberry', 'orangeSlice', 'lime', 'strawberry', 'mango', 'orange'];
  if (pour > 0 || move > 0) glass(c, t, 560, 450, 220, 290, pour * 0.82, juice, 1 + (1 - seg(p, 0.95, 1)));

  c.save();
  c.translate(lerp(400, 250, move), lerp(400, 300, move)); c.rotate(move * 1.05); c.translate(-400, -400);
  if (spin > 0) c.translate(Math.sin(t * 60) * 3 * spin, 0);
  const jar = () => { c.beginPath(); c.moveTo(250, 170); c.lineTo(295, 600); c.lineTo(505, 600); c.lineTo(550, 170); };
  c.save(); jar(); c.closePath(); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill(); c.clip();
  if (fill > 0) {
    const level = 600 - 420 * fill, depth = 55 * spin;
    c.fillStyle = juice; c.beginPath(); c.moveTo(200, 620); c.lineTo(200, level);
    for (let i = 0; i <= 40; i++) { const u = i / 40; c.lineTo(250 + 300 * u, level + Math.sin(u * Math.PI) * depth + Math.sin(u * 12 + t * 8) * 7); }
    c.lineTo(600, 620); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 6; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const y = 590 - i * 28; if (y < level + depth) continue; const a = t * (6 - i * 0.3) * spin + i * 1.7; c.beginPath(); c.ellipse(400, y, 60 + i * 9, 13, 0, a, a + 2); c.stroke(); }
  }
  for (let i = 0; i < 8; i++) {
    const f = seg(drop, i * 0.08, i * 0.08 + 0.4); if (!f) continue;
    const restX = 330 + (i % 3) * 72 + rand(i) * 20, restY = 545 - Math.floor(i / 3) * 75;
    const a = t * (5 + i % 3) + i, r = 40 + (i % 4) * 22;
    const x = lerp(restX, 400 + Math.cos(a) * r, spin), y = lerp(lerp(-120, restY, f * f), 510 - (i % 4) * 40 + Math.sin(a) * 30, spin);
    put(c, names[i], x, y, 110 * (1 - crush * 0.95), f * 3 + spin * a, 1 - seg(crush, 0.7, 1));
  }
  c.translate(400, 578);
  for (let i = 0; i < 4; i++) {
    const a = t * 28 * spin + i * Math.PI / 2;
    c.fillStyle = 'rgba(225,232,238,.95)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 78, Math.sin(a) * 20 - 12); c.lineTo(Math.cos(a + 0.35) * 40, Math.sin(a + 0.35) * 12); c.fill();
  }
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 7; jar(); c.stroke();
  c.lineWidth = 22; c.strokeStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(285, 210); c.lineTo(318, 560); c.stroke();
  c.lineWidth = 16; c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(255, 230); c.bezierCurveTo(165, 250, 190, 460, 282, 470); c.stroke();
  const base = c.createLinearGradient(280, 0, 520, 0); base.addColorStop(0, '#2a2522'); base.addColorStop(0.4, '#8c817a'); base.addColorStop(1, '#171412');
  c.fillStyle = base; c.fillRect(285, 596, 230, 36); if (!move) { c.beginPath(); c.moveTo(295, 632); c.lineTo(505, 632); c.lineTo(545, 750); c.lineTo(255, 750); c.fill(); c.fillStyle = '#ff8a00'; c.beginPath(); c.arc(400, 695, 17, 0, TAU); c.fill(); }
  if (spin > 0.2 && p < 0.62) { c.fillStyle = '#2a2522'; c.fillRect(240, 140, 320, 32); }
  c.restore();

  if (pour > 0 && pour < 1) {
    const level = 720 - 256 * pour * 0.82;
    stream(c, t, 470, 345, 560, level, 26, juice);
    droplets(c, t, 560, level, 150, 30, juice, 0.65);
  }
  if (spin > 0) droplets(c, t, 400, 190, 220, Math.round(14 * spin), juice, 0.4);
  if (p > 0.95) droplets(c, t, 560, 455, 170, 22, juice, 0.6);
}

export function finaleScene(c, t) {
  const color = '#ffb21c';
  // splash crown: tapered jets with a bead at each tip
  for (let i = 0; i < 17; i++) {
    const u = (i - 8) / 8, pulse = 1 + Math.sin(t * 2.2 + i * 1.7) * 0.12;
    const bx = 400 + u * 190, tx = 400 + u * 345, ty = 660 - (100 + Math.abs(u) * 170 + rand(i) * 90) * pulse;
    c.fillStyle = i % 2 ? '#ff8a00' : color;
    c.beginPath(); c.moveTo(bx - 34, 665); c.quadraticCurveTo(bx + u * 60, 610, tx - 4, ty); c.lineTo(tx + 4, ty); c.quadraticCurveTo(bx + u * 100 + 10, 630, bx + 34, 665); c.fill();
    c.beginPath(); c.arc(tx, ty, 8 + rand(i + 3) * 9, 0, TAU); c.fill();
  }
  c.fillStyle = color; c.beginPath(); c.ellipse(400, 668, 260, 38, 0, 0, TAU); c.fill();
  droplets(c, t, 400, 560, 390, 70, color, 1.25);
  glass(c, t, 400, 250, 280, 450, 0.8, '#ff9208', 1.4);
  put(c, 'orangeSlice', 530, 258, 140, 0.4); leaf(c, 270, 250, 90, -2.4);
  put(c, 'strawberry', 130, 640 + Math.sin(t) * 10, 150, -0.3); put(c, 'mango', 680, 650 + Math.sin(t + 2) * 10, 190, 0.2);
}
