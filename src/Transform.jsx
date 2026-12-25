// Pinned bottle: one model, four flavours, driven by scroll.
import React, { useEffect, useRef, useState } from 'react';
import { FLAVOURS } from './data.js';
import { put, rand, lerp, clamp, ease } from './art.js';
import { useProgress, useLoop, useNear, fit, scrollToY } from './hooks.js';
import { hasWebGL, THREE, makeFruit, makeBottle, setupRenderer, lights, disposeScene } from './three.js';
import { flatBottle } from './bottles.jsx';

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const blend = (key, m) => {
  const i = Math.min(2, Math.floor(m)), k = m - i, a = rgb(FLAVOURS[i][key]), b = rgb(FLAVOURS[i + 1][key]);
  return '#' + a.map((v, n) => Math.round(lerp(v, b[n], k)).toString(16).padStart(2, '0')).join('');
};
// hold each flavour, then ease into the next
const mixOf = (p) => { const f = p * 3, i = Math.min(2, Math.floor(f)); return i + ease(clamp((f - i - 0.3) / 0.4)); };
const ITEMS = FLAVOURS.flatMap((f, fi) => Array.from({ length: 6 }, (_, i) => ({ fi, i, name: f.fruit[i % f.fruit.length] })));
const spot = (i) => [[-0.34, 0.27], [0.33, 0.3], [-0.3, -0.03], [0.32, 0.0], [-0.29, -0.31], [0.3, -0.29]][i];

export default function Transform() {
  const section = useRef(null), stage = useRef(null), canvas = useRef(null), gl = useRef(null), mouse = useRef(0);
  const [active, setActive] = useState(0);
  const progress = useProgress(section, (p) => setActive(Math.round(mixOf(p))));
  const near = useNear(section);

  useEffect(() => {
    if (!near || !hasWebGL) return;
    try {
      const renderer = setupRenderer(canvas.current), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
      camera.position.z = 11; lights(scene, renderer);
      const bottle = makeBottle(FLAVOURS[0]); scene.add(bottle);
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), new THREE.ShadowMaterial({ opacity: 0.18 }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -2.15; floor.receiveShadow = true; scene.add(floor);
      const fruits = ITEMS.map((it) => { const m = makeFruit(it.name); m.traverse((o) => { if (o.isMesh) o.castShadow = true; }); scene.add(m); return m; });
      gl.current = { renderer, scene, camera, bottle, fruits, w: 0, h: 0 };
    } catch (e) { console.warn('3D unavailable', e); }
    return () => { if (gl.current) disposeScene(gl.current.scene, gl.current.renderer); gl.current = null; };
  }, [near]);

  useLoop(stage, (t) => {
    const p = progress.current, m = mixOf(p), color = blend('color', m), idx = Math.round(m), alpha = clamp(Math.abs(m - Math.floor(m) - 0.5) * 4);
    stage.current.style.background = `radial-gradient(circle at 50% 46%, ${blend('from', m)} 0, ${blend('from', m)} 14%, ${blend('to', m)} 90%)`;
    const level = 0.93 - Math.sin((m % 1) * Math.PI) * 0.18 + Math.sin(t * 1.6) * 0.012;
    const W = stage.current.clientWidth, H = stage.current.clientHeight, narrow = W < 820;
    const turn = p * Math.PI * 2, tilt = Math.sin(p * Math.PI * 4) * 0.13;
    const g = gl.current;
    if (g) {
      if (g.w !== W || g.h !== H) { g.w = W; g.h = H; g.renderer.setSize(W, H, false); g.camera.aspect = W / H; g.camera.updateProjectionMatrix(); }
      const vh = 2 * Math.tan((32 * Math.PI) / 360) * 11, vw = vh * g.camera.aspect;
      g.bottle.rotation.set(0.04 + mouse.current * 0.02, turn + Math.sin(t * 0.6) * 0.08, tilt + mouse.current * 0.1);
      g.bottle.scale.setScalar(narrow ? 0.92 : 1.3); g.bottle.position.y = narrow ? 0.05 : 0;
      g.bottle.userData.update(t, color, FLAVOURS[idx].name, alpha, level);
      g.fruits.forEach((f, n) => {
        const { fi, i } = ITEMS[n], w = ease(clamp(1 - Math.abs(m - fi))), [sx, sy] = spot(i), out = 1 + (1 - w) * 1.4;
        f.visible = w > 0.01;
        f.position.set(sx * vw * out * (narrow ? 1.05 : 0.62), sy * vh * out * (narrow ? 0.85 : 1) + Math.sin(t * 0.9 + n) * 0.18, rand(n) * 2 - 1);
        f.rotation.set(t * 0.2 + n, t * 0.3 + p * 4 + n, Math.sin(t * 0.4 + n) * 0.4);
        f.scale.setScalar(w * (narrow ? 0.34 : 0.55) * (0.8 + rand(n + 4) * 0.45));
      });
      g.renderer.render(g.scene, g.camera);
    } else {
      const [c, w, h] = fit(canvas.current), s = Math.min(w, h);
      ITEMS.forEach(({ fi, i, name }, n) => {
        const k = ease(clamp(1 - Math.abs(m - fi))), [sx, sy] = spot(i), out = 1 + (1 - k) * 1.4;
        put(c, name, w / 2 + sx * w * out * (narrow ? 1.05 : 0.58), h / 2 - sy * h * out * 0.95 + Math.sin(t + n) * 9, s * (0.12 + rand(n) * 0.06) * k, Math.sin(t * 0.4 + n), k);
      });
      c.save(); c.translate(w / 2, h / 2); c.rotate(tilt); c.scale(0.55 + Math.abs(Math.cos(turn)) * 0.45, 1);
      flatBottle(c, 0, 0, Math.min(h * (narrow ? 0.5 : 0.68), w * 1.5), { color }); c.restore();
    }
  });

  const go = (k) => { const el = section.current; scrollToY(el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * (k / 3) + (k ? 1 : 0)); };
  const f = FLAVOURS[active];
  return (
    <section id="flavours" ref={section} className="transform">
      <div className="sticky" ref={stage} onPointerMove={(e) => { if (e.pointerType === 'mouse') mouse.current = e.clientX / window.innerWidth - 0.5; }}>
        <canvas ref={canvas} aria-label={'JUICERA bottle filled with ' + f.name} role="img" />
        <div className="flavour-title" key={f.id}><h2>{f.line}</h2></div>
        <div className="flavour-info" key={f.name}><h3>{f.name}</h3><p>{f.desc}</p></div>
        <div className="dots" role="group" aria-label="Choose a flavour">
          {FLAVOURS.map((x, k) => <button key={x.id} aria-pressed={k === active} onClick={() => go(k)}><i style={{ background: x.color }} /><span>{x.name}</span></button>)}
        </div>
      </div>
    </section>
  );
}
