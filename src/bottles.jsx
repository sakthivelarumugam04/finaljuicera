import React, { useEffect, useRef, useState } from 'react';
import { put } from './art.js';
import { useLoop, useProgress, fit } from './hooks.js';
import { hasWebGL, THREE, makeFruit, makeBottle, setupRenderer, lights, disposeScene } from './three.js';

// Scroll-scrubbed (with progress) or looping video when a clip is supplied, drawn canvas otherwise.
export function Scene({ draw, progress, media, label, className = '' }) {
  const ref = useRef(null);
  useLoop(ref, (t) => {
    const el = ref.current;
    if (media) {
      if (progress && el.duration && !el.seeking) el.currentTime = progress.current * (el.duration - 0.05);
      return;
    }
    const [c, w, h] = fit(el); const s = Math.min(w, h) / 800;
    c.translate((w - 800 * s) / 2, (h - 800 * s) / 2); c.scale(s, s);
    draw(c, t, progress ? progress.current : 0);
  });
  return (
    <div className={'scene ' + className} role="img" aria-label={label}>
      {media ? <video ref={ref} src={media} autoPlay={!progress} preload={progress ? 'auto' : 'metadata'} muted loop playsInline /> : <canvas ref={ref} />}
    </div>
  );
}

// Floating, rotating fruit: Three.js when available, drawn sprites otherwise.
export function FruitField({ items }) {
  const wrap = useRef(null), canvas = useRef(null), gl = useRef(null), mouse = useRef([0, 0]);
  useEffect(() => {
    const move = (e) => { mouse.current = [e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5]; };
    window.addEventListener('pointermove', move, { passive: true });
    if (hasWebGL) {
      try {
        const renderer = setupRenderer(canvas.current), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
        camera.position.z = 14; lights(scene, renderer);
        const meshes = items.map(([name]) => { const m = makeFruit(name); m.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(m); return m; });
        gl.current = { renderer, scene, camera, meshes, w: 0, h: 0 };
      } catch (e) { console.warn('3D unavailable', e); }
    }
    return () => { window.removeEventListener('pointermove', move); if (gl.current) disposeScene(gl.current.scene, gl.current.renderer); gl.current = null; };
  }, []);
  useLoop(wrap, (t) => {
    const box = wrap.current.getBoundingClientRect(), W = wrap.current.clientWidth, H = wrap.current.clientHeight;
    const scroll = -box.top / window.innerHeight, [mx, my] = mouse.current, narrow = W < 760;
    const g = gl.current;
    if (g) {
      if (g.w !== W || g.h !== H) { g.w = W; g.h = H; g.renderer.setSize(W, H, false); g.camera.aspect = W / H; g.camera.updateProjectionMatrix(); }
      const vh = 2 * Math.tan((35 * Math.PI) / 360) * 14, vw = vh * g.camera.aspect;
      g.meshes.forEach((m, i) => {
        const [, x, y, size, depth = 1] = items[i];
        const intro = 1 - Math.pow(1 - Math.min(1, Math.max(0, t - i * 0.12) / 1.4), 3);
        m.position.set((x - 0.5) * vw * (narrow ? 1.18 : 1) + mx * depth, (0.5 - y) * vh + Math.sin(t * 0.8 + i) * 0.25 - my * depth + scroll * depth * 2 + (1 - intro) * 8, depth - 1);
        m.rotation.set(Math.sin(t * 0.4 + i) * 0.4, t * 0.25 + i, Math.sin(t * 0.3 + i * 2) * 0.3);
        m.scale.setScalar(size * (narrow ? 0.55 : 1));
      });
      g.renderer.render(g.scene, g.camera);
    } else {
      const [c, w, h] = fit(canvas.current);
      items.forEach(([name, x, y, size, depth = 1], i) => put(c, name === 'drop' ? 'orangeSlice' : name, (0.5 + (x - 0.5) * (narrow ? 1.18 : 1)) * w + mx * depth * 30, y * h + Math.sin(t * 0.8 + i) * 14 - my * depth * 30 - scroll * depth * 120, size * (name === 'drop' ? 40 : 150) * (narrow ? 0.6 : 1), Math.sin(t * 0.3 + i) * 0.4));
    }
  });
  return <div className="field" ref={wrap} aria-hidden="true"><canvas ref={canvas} /></div>;
}

// One shared WebGL renderer paints every bottle, so six cards cost one GL context.
let shared = null;
function bottleRenderer() {
  if (shared || !hasWebGL) return shared;
  try {
    const el = document.createElement('canvas'), renderer = setupRenderer(el);
    renderer.setSize(360, 480, false);
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 0.75, 0.1, 50);
    camera.position.set(0, 0.35, 8); camera.lookAt(0, 0, 0); lights(scene, renderer);
    shared = { el, renderer, scene, camera, bottles: {} };
  } catch (e) { console.warn('3D unavailable', e); }
  return shared;
}
export function flatBottle(c, x, y, h, juice) {
  const w = h * 0.4;
  const path = () => { c.beginPath(); c.moveTo(x - w * 0.2, y - h * 0.42); c.lineTo(x - w * 0.2, y - h * 0.3); c.quadraticCurveTo(x - w / 2, y - h * 0.22, x - w / 2, y - h * 0.08); c.lineTo(x - w / 2, y + h * 0.44); c.quadraticCurveTo(x - w / 2, y + h / 2, x - w * 0.3, y + h / 2); c.lineTo(x + w * 0.3, y + h / 2); c.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2, y + h * 0.44); c.lineTo(x + w / 2, y - h * 0.08); c.quadraticCurveTo(x + w / 2, y - h * 0.22, x + w * 0.2, y - h * 0.3); c.lineTo(x + w * 0.2, y - h * 0.42); c.closePath(); };
  const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(0.3, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(0,0,0,.25)');
  path(); c.fillStyle = juice.color; c.fill(); c.fillStyle = g; c.fill();
  c.fillStyle = '#2a1a0c'; c.fillRect(x - w * 0.24, y - h / 2, w * 0.48, h * 0.09);
  c.fillStyle = '#fff8ec'; c.fillRect(x - w / 2, y, w, h * 0.24);
  c.fillStyle = '#1f1408'; c.textAlign = 'center'; c.font = `800 ${w * 0.2}px "Outfit Variable", sans-serif`; c.fillText('JUICERA', x, y + h * 0.14);
}

// A product bottle with floating ingredients. tilt is a ref holding pointer offsets.
export function BottleCanvas({ juice, tilt, className }) {
  const canvas = useRef(null);
  useLoop(canvas, (t) => {
    const [c, w, h] = fit(canvas.current), [a, b] = juice.fruit, s = Math.min(w, h), [tx, ty] = tilt?.current || [0, 0];
    put(c, a, w * 0.19, h * 0.3 + Math.sin(t + 1) * 8, s * 0.3, Math.sin(t * 0.5) * 0.3, 0.95);
    put(c, b, w * 0.83, h * 0.25 + Math.sin(t * 0.9) * 9, s * 0.22, t * 0.2);
    const R = bottleRenderer();
    if (R) {
      if (!R.bottles[juice.id]) R.bottles[juice.id] = makeBottle(juice);
      const bottle = R.bottles[juice.id]; R.scene.add(bottle);
      bottle.rotation.set(ty * 0.3, Math.sin(t * 0.7) * 0.35 + tx * 2.2, -0.06);
      R.renderer.render(R.scene, R.camera); R.scene.remove(bottle);
      const bw = Math.min(w, h * 0.75); c.drawImage(R.el, (w - bw) / 2, (h - bw / 0.75) / 2, bw, bw / 0.75);
    } else flatBottle(c, w / 2 + tx * 16, h / 2, h * 0.84, juice);
    put(c, a, w * 0.8, h * 0.78 + Math.sin(t * 1.2 + 2) * 7, s * 0.34, 0.2);
    put(c, b, w * 0.18, h * 0.82 + Math.sin(t + 3) * 7, s * 0.2, -t * 0.25);
  });
  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}

export function Story({ id, className, height, draw, media, label, title, steps, render }) {
  const ref = useRef(null); const [step, setStep] = useState(0);
  const progress = useProgress(ref, (p) => setStep(Math.min(steps.length - 1, Math.floor(p * steps.length))));
  return (
    <section id={id} ref={ref} className={'story ' + className} style={{ height }}>
      <div className="sticky">
        <div className="copy">
          <h2 className="reveal">{title}</h2>
          <ol>{steps.map(([h, d], i) => <li key={h} className={i === step ? 'on' : ''}><b>{h}</b><span>{d}</span></li>)}</ol>
        </div>
        {render && !media ? render(progress) : <Scene draw={draw} progress={progress} media={media} label={label} />}
      </div>
    </section>
  );
}

