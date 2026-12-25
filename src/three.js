// Three.js models: fruits, bottles, lighting.
import * as THREE from 'three';
import { sprite, rand } from './art.js';

export const hasWebGL = (() => {
  try { return !!(THREE && THREE.WebGLRenderer) && !!document.createElement('canvas').getContext('webgl'); } catch { return false; }
})();

const lin = (hex) => new THREE.Color(hex).convertSRGBToLinear();
function texture(w, h, paint) {
  const el = document.createElement('canvas'); el.width = w; el.height = h; paint(el.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(el); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}
function skin(a, b, dots, n) {
  return texture(512, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = dots; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(rand(i) * w, rand(i + 1) * h, 0.6 + rand(i + 2) * 1.6, 0, 7); c.fill(); }
  });
}
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0, ...o });

export function setupRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}
export function lights(scene, renderer) {
  const room = new THREE.Scene(); room.background = lin('#8a6a4a');
  [['#ffffff', 0, 6, 0], ['#ffb055', -6, 1, 1], ['#fff1d0', 6, 2, -1], ['#ff6070', 0, -5, 3]].forEach(([col, x, y, z]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(4, 4, 4), new THREE.MeshBasicMaterial({ color: lin(col) })); m.position.set(x, y, z); room.add(m);
  });
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(room, 0.04).texture; pm.dispose();
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x8a4b20, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(3, 5, 4); key.castShadow = true; scene.add(key);
  const rim = new THREE.DirectionalLight(0xffa040, 0.9); rim.position.set(-4, 1, -3); scene.add(rim);
}

function leafMesh(scale = 1) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.5, 0.42, 1, 0); s.quadraticCurveTo(0.5, -0.42, 0, 0);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 20), std({ color: lin('#4c9a2a'), side: THREE.DoubleSide }));
  m.scale.setScalar(scale); return m;
}
function sliceMesh(name, rind) {
  const face = new THREE.CanvasTexture(sprite(name)); face.encoding = THREE.sRGBEncoding;
  const cap = std({ map: face, roughness: 0.25 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.22, 48), [std({ color: lin(rind) }), cap, cap]);
  m.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(m); return g;
}
function sphere(map, sx, sy, sz, rough = 0.42) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), std({ map, bumpMap: map, bumpScale: 0.025, roughness: rough }));
  m.scale.set(sx, sy, sz); return m;
}
export function makeFruit(name) {
  const g = new THREE.Group();
  if (name === 'orangeSlice') return sliceMesh(name, '#ff8a00');
  if (name === 'limeSlice') return sliceMesh(name, '#5c9a1c');
  if (name === 'cucumber') return sliceMesh(name, '#35701f');
  if (name === 'orange' || name === 'lime') {
    const o = name === 'orange';
    g.add(sphere(skin(o ? '#ff9a14' : '#a5d63a', o ? '#f36f00' : '#5f9418', o ? 'rgba(150,60,0,.45)' : 'rgba(30,70,0,.45)', 1600), 1, o ? 0.96 : 0.9, 1));
    const l = leafMesh(o ? 1 : 0.7); l.position.y = 0.92; l.rotation.set(-0.5, 0.3, 0.35); g.add(l);
  } else if (name === 'mango') {
    const s = sphere(skin('#e8501c', '#ffc21a', 'rgba(255,255,200,.5)', 500), 1.25, 0.92, 0.82, 0.35); s.rotation.z = 0.5; g.add(s);
    const l = leafMesh(0.9); l.position.set(0.6, 0.8, 0); l.rotation.z = 0.8; g.add(l);
  } else if (name === 'strawberry') {
    const pts = [[0.01, -1.2], [0.35, -0.95], [0.72, -0.35], [0.9, 0.25], [0.78, 0.7], [0.45, 0.88], [0.01, 0.82]].map(([x, y]) => new THREE.Vector2(x, y));
    const map = texture(512, 256, (c, w, h) => {
      c.fillStyle = '#e3263c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd76a';
      for (let r = 0; r < 9; r++) for (let k = 0; k < 18; k++) { c.beginPath(); c.ellipse(k * 30 + (r % 2) * 15, r * 30 + 12, 3, 5, 0, 0, 7); c.fill(); }
    });
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 40), std({ map, roughness: 0.28 })));
    for (let i = 0; i < 7; i++) { const l = leafMesh(0.75); const a = (i / 7) * Math.PI * 2; l.position.y = 0.85; l.rotation.set(-Math.PI / 2 + 0.25, a, 0, 'YXZ'); g.add(l); }
  } else if (name === 'pineapple') {
    const map = texture(512, 256, (c, w, h) => {
      c.fillStyle = '#f2ae12'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a5200'; c.lineWidth = 5;
      for (let i = -12; i < 24; i++) { c.beginPath(); c.moveTo(i * 40, 0); c.lineTo(i * 40 + 256, h); c.stroke(); c.beginPath(); c.moveTo(i * 40 + 256, 0); c.lineTo(i * 40, h); c.stroke(); }
    });
    g.add(sphere(map, 0.75, 1.05, 0.75, 0.6));
    for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.95, 6), std({ color: lin('#2f7d2c') })); const a = i * 2.4, t = 0.15 + (i % 4) * 0.13; c.position.set(Math.cos(a) * t, 1.3, Math.sin(a) * t); c.rotation.set(Math.sin(a) * t, 0, -Math.cos(a) * t); g.add(c); }
  }
  else if (name === 'kiwi') return sliceMesh('kiwi', '#8a5a2b');
  else if (name === 'mangoCube') { const m = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), std({ map: skin('#ffe14d', '#ff9d00', 'rgba(255,255,255,.5)', 300), roughness: 0.22 })); g.add(m); }
  else if (name === 'greenApple') {
    const pts = [[0.01, -0.85], [0.45, -0.98], [0.9, -0.55], [1.02, 0.1], [0.85, 0.7], [0.45, 0.95], [0.01, 0.72]].map(([x, y]) => new THREE.Vector2(x, y));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 40), std({ map: skin('#c2e64a', '#79aa1e', 'rgba(255,255,220,.6)', 700), roughness: 0.25 })));
    const l = leafMesh(0.8); l.position.y = 0.95; l.rotation.z = 0.5; g.add(l);
  } else if (name === 'mint') { for (let i = 0; i < 5; i++) { const l = leafMesh(1.1 - i * 0.08); l.rotation.set(-0.3, i * 0.4, i * 1.26); g.add(l); } }
  else if (name === 'drop') {
    g.add(new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), std({ color: lin('#ffb52e'), roughness: 0.03, metalness: 0.2, transparent: true, opacity: 0.75 })));
  } else g.add(leafMesh(1.6));
  return g;
}

function paintLabel(c, w, h, color, title, alpha) {
  c.clearRect(0, 0, w, h); c.fillStyle = '#fff8ec'; c.fillRect(0, 0, w, h); c.fillStyle = color; c.fillRect(0, h - 34, w, 34); c.textAlign = 'center';
  // three copies so a name faces the camera every 120 degrees
  for (let i = 0; i < 3; i++) {
    const x = w * (2 * i + 1) / 6;
    c.fillStyle = '#1f1408'; c.font = '800 66px "Outfit Variable", sans-serif'; c.fillText('JUICERA', x, 130);
    c.globalAlpha = alpha; c.font = '600 26px "Outfit Variable", sans-serif'; c.fillText(title.toUpperCase(), x, 196); c.globalAlpha = 1;
  }
}
export function makeBottle(juice) {
  const g = new THREE.Group();
  const v = (list, dy = 0) => list.map(([x, y]) => new THREE.Vector2(x, y + dy));
  const shell = [[0, -1.7], [0.66, -1.7], [0.76, -1.55], [0.76, 0.55], [0.66, 0.9], [0.34, 1.25], [0.3, 1.6], [0, 1.6]];
  const liquid = [[0, -1.62], [0.62, -1.62], [0.7, -1.5], [0.7, 0.53], [0.61, 0.85], [0.3, 1.2], [0, 1.2]];
  const juiceMat = std({ color: lin(juice.color), roughness: 0.25, emissive: lin(juice.color), emissiveIntensity: 0.08 });
  const body = new THREE.Mesh(new THREE.LatheGeometry(v(liquid, 1.62), 48), juiceMat); body.position.y = -1.62; body.castShadow = true; g.add(body);
  g.add(new THREE.Mesh(new THREE.LatheGeometry(v(shell), 48), std({ color: 0xffffff, roughness: 0.02, metalness: 0.5, transparent: true, opacity: 0.22, depthWrite: false })));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.3, 40), std({ color: lin('#2a1a0c'), roughness: 0.25, metalness: 0.6 })); cap.position.y = 1.72; g.add(cap);
  const label = texture(1024, 320, (c, w, h) => paintLabel(c, w, h, juice.color, juice.name, 1));
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.775, 0.775, 1.15, 64, 1, true, -Math.PI, Math.PI * 2), std({ map: label, roughness: 0.55 })); wrap.position.y = -0.55; g.add(wrap);
  const bubbles = Array.from({ length: 26 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.018 + rand(i) * 0.028, 10, 8), std({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.75 })); g.add(m); return m;
  });
  let key = '';
  g.userData = {
    update(t, color, title, alpha, level) {
      juiceMat.color.set(color).convertSRGBToLinear(); juiceMat.emissive.copy(juiceMat.color);
      body.scale.y = level;
      bubbles.forEach((b, i) => {
        const k = (t * (0.07 + rand(i + 2) * 0.1) + rand(i + 3)) % 1, a = (rand(i + 7) - 0.5) * 2.4;
        const top = -1.62 + 2.55 * level; b.position.set(Math.sin(a) * 0.715, -1.5 + (top + 1.5) * k, Math.cos(a) * 0.715);
        b.visible = b.position.y > 0.08 || b.position.y < -1.15;
      });
      const next = color + title + alpha.toFixed(2);
      if (next !== key) { key = next; const el = label.image; paintLabel(el.getContext('2d'), el.width, el.height, color, title, alpha); label.needsUpdate = true; }
    },
  };
  g.userData.update(0, juice.color, juice.name, 1, 1);
  return g;
}

// Release GPU resources when a scene unmounts.
export function disposeScene(scene, renderer) {
  scene?.traverse((o) => {
    o.geometry?.dispose();
    [].concat(o.material || []).forEach((m) => { m.map?.dispose(); m.dispose(); });
  });
  scene?.environment?.dispose(); renderer?.dispose();
}
export { THREE };
