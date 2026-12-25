// Scroll-driven 3D blender. Falls back to the drawn scene without WebGL.
import React, { useEffect, useRef } from 'react';
import { blendScene } from './scenes.js';
import { rand, seg, ease, lerp } from './art.js';
import { useLoop, useNear } from './hooks.js';
import { hasWebGL, THREE, makeFruit, setupRenderer, lights, disposeScene } from './three.js';
import { Scene } from './bottles.jsx';

function build(canvas) {
  const renderer = setupRenderer(canvas), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  lights(scene, renderer);
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(color).convertSRGBToLinear(), roughness: 0.3, ...o });
  const glassMat = () => mat('#ffffff', { transparent: true, opacity: 0.17, metalness: 0.6, roughness: 0.03, side: THREE.DoubleSide, depthWrite: false });
  const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); parent.add(mesh); return mesh; };
  const steel = mat('#d9dde2', { metalness: 0.9, roughness: 0.2 });

  const jar = new THREE.Group(); scene.add(jar);
  add(jar, new THREE.CylinderGeometry(1.35, 0.95, 3, 48, 1, true), glassMat()).renderOrder = 3;
  [[1.35, 1.5], [0.95, -1.5]].forEach(([r, y]) => { add(jar, new THREE.TorusGeometry(r, 0.035, 8, 64), steel, 0, y).rotation.x = Math.PI / 2; });
  add(jar, new THREE.TorusGeometry(0.75, 0.09, 12, 40, Math.PI), glassMat(), -1.2, 0.1).rotation.z = Math.PI / 2;
  const lid = add(jar, new THREE.CylinderGeometry(1.4, 1.4, 0.22, 48), mat('#2a2522', { metalness: 0.4 }), 0, 1.62);
  const blades = new THREE.Group(); blades.position.y = -1.3; jar.add(blades);
  for (let i = 0; i < 4; i++) { const arm = new THREE.Group(); arm.rotation.y = i * Math.PI / 2; add(arm, new THREE.BoxGeometry(0.75, 0.05, 0.2), steel, 0.38, i % 2 ? 0.1 : -0.02).rotation.x = 0.4; blades.add(arm); }
  const juiceMat = mat('#ffc414', { transparent: true, opacity: 0.9, roughness: 0.15 });
  const liquid = add(jar, new THREE.CylinderGeometry(1, 1, 1, 48), juiceMat);
  const rings = [0, 1, 2].map((i) => add(jar, new THREE.TorusGeometry(0.45 + i * 0.2, 0.03, 8, 48, 4.2), mat('#fff2c4', { transparent: true, opacity: 0.65 })));
  const bits = Array.from({ length: 60 }, (_, i) => add(jar, new THREE.SphereGeometry(0.025 + rand(i) * 0.04, 8, 6), mat(i % 3 ? '#ffe9a8' : '#e3263c', { roughness: 0.1 })));
  const names = ['orange', 'mango', 'strawberry', 'orangeSlice', 'kiwi', 'strawberry', 'mangoCube', 'orange'];
  const fruits = names.map((n) => { const f = makeFruit(n); jar.add(f); return f; });

  const base = new THREE.Group(); scene.add(base);
  add(base, new THREE.CylinderGeometry(1.05, 1.35, 1.1, 48), mat('#3a312c', { metalness: 0.7 }), 0, -2.12);
  add(base, new THREE.SphereGeometry(0.14, 20, 16), mat('#ff8a00', { emissive: new THREE.Color('#ff6a00') }), 0, -2.1, 1.2);

  const cup = new THREE.Group(); cup.position.set(1.7, -1.45, 0); scene.add(cup);
  add(cup, new THREE.CylinderGeometry(0.85, 0.65, 2.2, 48, 1, true), glassMat()).renderOrder = 3;
  add(cup, new THREE.TorusGeometry(0.85, 0.03, 8, 64), steel, 0, 1.1).rotation.x = Math.PI / 2;
  const fillMat = mat('#ff7020', { roughness: 0.15 });
  const cupJuice = add(cup, new THREE.CylinderGeometry(1, 1, 1, 48), fillMat);
  const stream = add(scene, new THREE.CylinderGeometry(0.09, 0.13, 1, 16), fillMat);
  const splash = Array.from({ length: 36 }, (_, i) => add(scene, new THREE.SphereGeometry(0.03 + rand(i) * 0.06, 10, 8), fillMat));
  return { renderer, scene, camera, jar, lid, blades, liquid, juiceMat, fillMat, rings, bits, fruits, base, cup, cupJuice, stream, splash, w: 0, h: 0, key: '' };
}

function update(g, t, p, W, H) {
  if (g.w !== W || g.h !== H) { g.w = W; g.h = H; g.renderer.setSize(W, H, false); g.camera.aspect = W / H; g.camera.updateProjectionMatrix(); }
  const drop = seg(p, 0, 0.2), crush = seg(p, 0.24, 0.55), spin = seg(p, 0.2, 0.3) * (1 - seg(p, 0.6, 0.66)), pour = seg(p, 0.7, 0.96), move = ease(seg(p, 0.62, 0.72));
  const fill = 0.62 * ease(crush) * (1 - pour);
  g.juiceMat.color.set('#ffc414').lerp(new THREE.Color('#ff7020'), seg(p, 0.3, 0.6)).convertSRGBToLinear();
  g.fillMat.color.copy(g.juiceMat.color);
  // camera: push in while blending, pull back for the pour
  const dist = (lerp(12.5, 10, ease(seg(p, 0.15, 0.45))) + move * 3) * Math.max(1, 0.8 / g.camera.aspect);
  g.camera.position.set(Math.sin(p * Math.PI * 2) * 1.6, 1.2 - p * 0.6, dist); g.camera.lookAt(0, -0.3, 0);
  g.jar.position.set(lerp(0, -1.5, move) + Math.sin(t * 70) * 0.025 * spin, move * 1.25, 0); g.jar.rotation.z = -move * 1.15;
  g.lid.visible = spin > 0.05 && p < 0.62; g.blades.rotation.y = t * 30 * spin;
  const h = Math.max(0.001, 3 * fill), r = 0.9 + 0.4 * fill;
  g.liquid.visible = fill > 0.005; g.liquid.scale.set(r, h, r); g.liquid.position.y = -1.48 + h / 2;
  const top = -1.48 + h;
  g.rings.forEach((m, i) => { m.visible = spin > 0.2 && crush > 0.2; m.position.y = top - 0.02 - i * 0.04; m.rotation.set(Math.PI / 2, 0, -t * (8 - i * 2)); });
  g.bits.forEach((b, i) => {
    const a = t * (2 + rand(i) * 6) * (0.2 + spin) + i, rr = rand(i + 2) * (r - 0.1);
    b.visible = fill > 0.05 && i < 60 * crush; b.position.set(Math.cos(a) * rr, -1.4 + ((rand(i + 5) + t * 0.1) % 1) * h, Math.sin(a) * rr);
  });
  g.fruits.forEach((f, i) => {
    const d = seg(drop, i * 0.08, i * 0.08 + 0.4), a = t * (5 + i % 3) + i, rr = 0.3 + (i % 3) * 0.22;
    const rest = [((i % 3) - 1) * 0.55, -1.05 + Math.floor(i / 3) * 0.6, rand(i) * 0.6 - 0.3];
    f.visible = d > 0 && crush < 0.98; f.scale.setScalar(0.36 * (1 - crush));
    f.position.set(lerp(rest[0], Math.cos(a) * rr, spin), lerp(lerp(5, rest[1], d * d), -0.7 + (i % 4) * 0.2, spin), lerp(rest[2], Math.sin(a) * rr, spin));
    f.rotation.set(d * 3 + spin * a, spin * a, i);
  });
  g.cup.visible = move > 0; g.cup.scale.setScalar(move);
  const ch = Math.max(0.001, 2 * pour * 0.85); g.cupJuice.visible = pour > 0; g.cupJuice.scale.set(0.65 + ch * 0.085, ch, 0.65 + ch * 0.085); g.cupJuice.position.y = -1.08 + ch / 2;
  const lip = new THREE.Vector3(1.35, 1.5, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), g.jar.rotation.z).add(g.jar.position);
  const end = new THREE.Vector3(1.7, -2.5 + ch, 0), dir = lip.clone().sub(end), pouring = pour > 0 && pour < 1;
  g.stream.visible = pouring; g.stream.position.copy(end).addScaledVector(dir, 0.5); g.stream.scale.set(1 + Math.sin(t * 14) * 0.12, dir.length(), 1);
  g.stream.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  g.splash.forEach((s, i) => {
    const life = (t * (0.6 + rand(i) * 0.6) + rand(i + 1)) % 1, a = rand(i + 2) * 6.28;
    s.visible = pouring || p > 0.96;
    s.position.set(end.x + Math.cos(a) * life * 0.9, end.y + life * (2.2 - life * 2.6), end.z + Math.sin(a) * life * 0.9); s.scale.setScalar(1 - life);
  });
  g.renderer.render(g.scene, g.camera);
}

export default function Blender3D({ progress }) {
  const wrap = useRef(null), canvas = useRef(null), gl = useRef(null);
  const near = useNear(wrap);
  useEffect(() => {
    if (!near || !hasWebGL) return;
    try { gl.current = build(canvas.current); } catch (e) { console.warn('3D unavailable', e); }
    return () => { if (gl.current) disposeScene(gl.current.scene, gl.current.renderer); gl.current = null; };
  }, [near]);
  useLoop(wrap, (t) => { if (gl.current) update(gl.current, t, progress.current, wrap.current.clientWidth, wrap.current.clientHeight); });
  if (!hasWebGL) return <div ref={wrap} className="scene"><Scene draw={blendScene} progress={progress} label="Fruit blended and poured into a glass" /></div>;
  return <div ref={wrap} className="scene"><canvas ref={canvas} role="img" aria-label="3D blender turning fruit into juice" /></div>;
}
