import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clamp } from './art.js';

export const hasGsap = !!(gsap && ScrollTrigger);
if (hasGsap) gsap.registerPlugin(ScrollTrigger);
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export { gsap, ScrollTrigger };

let lenis = null;
export function useSmoothScroll(locked) {
  useEffect(() => {
    if (typeof Lenis !== 'function' || reduced()) return;
    lenis = new Lenis({ lerp: 0.1 });
    let id = 0;
    const raf = (time) => { lenis.raf(time); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    if (hasGsap) lenis.on('scroll', ScrollTrigger.update);
    return () => { cancelAnimationFrame(id); lenis.destroy(); lenis = null; };
  }, []);
  useEffect(() => { if (locked) lenis?.stop(); else lenis?.start(); document.body.style.overflow = locked ? 'hidden' : ''; }, [locked]);
}
export function scrollToY(y) {
  if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo({ top: y, behavior: reduced() ? 'auto' : 'smooth' });
}
// Used when mirroring another device: quick glide, no long easing.
export function followTo(y) { if (lenis) lenis.scrollTo(y, { lerp: 0.25 }); else window.scrollTo({ top: y, behavior: 'auto' }); }
export const scrollToId = (id) => { const el = document.getElementById(id); if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY); };

// True once the element is close to the viewport, so heavy 3D is built lazily.
export function useNear(ref) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '900px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return near;
}

// Scroll progress (0..1) through a tall section with a sticky stage.
export function useProgress(ref, onChange) {
  const progress = useRef(0);
  useEffect(() => {
    const el = ref.current;
    const set = (v) => { progress.current = v; onChange?.(v); };
    if (hasGsap) {
      const o = { p: 0 };
      const tween = gsap.to(o, { p: 1, ease: 'none', onUpdate: () => set(o.p), scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
      return () => { tween.scrollTrigger?.kill(); tween.kill(); };
    }
    const read = () => { const r = el.getBoundingClientRect(); set(clamp(-r.top / Math.max(1, r.height - window.innerHeight))); };
    read(); window.addEventListener('scroll', read, { passive: true }); window.addEventListener('resize', read);
    return () => { window.removeEventListener('scroll', read); window.removeEventListener('resize', read); };
  }, []);
  return progress;
}

// Runs frame(seconds) only while the element is on screen.
export function useLoop(ref, frame) {
  const fn = useRef(frame); fn.current = frame;
  useEffect(() => {
    let id = 0, visible = false; const start = performance.now();
    const tick = (now) => { fn.current(reduced() ? 7 : (now - start) / 1000); if (visible) id = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(id); if (visible) id = requestAnimationFrame(tick); }, { rootMargin: '100px' });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(id); };
  }, []);
}

export function fit(canvas) {
  const d = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
  const c = canvas.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  return [c, w, h];
}
