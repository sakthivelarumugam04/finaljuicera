import React, { useEffect, useState } from 'react';
import { MEDIA, JUICES, FLAVOURS } from './data.js';
import { put } from './art.js';
import { heroScene, fruitScene, finaleScene, droplets } from './scenes.js';
import { Scene, FruitField, Story, BottleCanvas } from './bottles.jsx';
import Transform from './Transform.jsx';
import Blender3D from './Blender.jsx';
import SyncButton from './sync.jsx';
import { Products, Details, Cart, Checkout, totals } from './Shop.jsx';
import { hasGsap, gsap, ScrollTrigger, reduced, useSmoothScroll, scrollToId, scrollToY } from './hooks.js';

const KEY = 'juicera-cart';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const words = (text) => text.split(' ').map((w, i) => <React.Fragment key={i}><span className="word"><span>{w}</span></span>{' '}</React.Fragment>);
const LINKS = [['story', 'Our story'], ['flavours', 'Flavours'], ['juices', 'Shop'], ['why', 'Why Juicera']];

function point(c, t, fruit) {
  droplets(c, t, 400, 480, 330, 18, fruit === 'lime' ? '#8fc63d' : fruit === 'orange' ? '#ff9a12' : '#e8394c', 0.8);
  put(c, fruit, 400, 400 + Math.sin(t * 1.3) * 30, 560, Math.sin(t * 0.7) * 0.15);
}

export default function App() {
  const [cart, setCart] = useState(load);
  const [open, setOpen] = useState(false), [menu, setMenu] = useState(false), [juice, setJuice] = useState(null);
  const [query, setQuery] = useState(''), [route, setRoute] = useState(location.hash);
  const checkout = route === '#checkout';
  useSmoothScroll(open || !!juice || checkout);
  const change = (id, d) => setCart((c) => ({ ...c, [id]: Math.max(0, Math.min(99, (c[id] || 0) + d)) }));
  const remove = (id) => setCart((c) => ({ ...c, [id]: 0 }));
  const goto = (hash) => { location.hash = hash; setRoute(hash); };
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} }, [cart]);
  useEffect(() => {
    const onHash = () => setRoute(location.hash);
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); setJuice(null); setMenu(false); } };
    window.addEventListener('hashchange', onHash); window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('keydown', onKey); };
  }, []);
  useEffect(() => {
    if (!hasGsap || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero .word > span', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.12 });
      gsap.from('.hero p, .hero .cta', { y: 30, opacity: 0, duration: 0.9, delay: 0.6, stagger: 0.15 });
      gsap.to('.hero .copy', { yPercent: -25, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: true } });
      gsap.to('.hero > .scene', { yPercent: 18, scale: 0.9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.utils.toArray('.reveal').forEach((el) => gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));
      gsap.from('.card', { y: 90, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.grid', start: 'top 80%' } });
      gsap.fromTo('.marquee > div', { xPercent: 0 }, { xPercent: -45, ease: 'none', scrollTrigger: { trigger: '.shop', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
      gsap.from('.point', { y: 70, opacity: 0, stagger: 0.18, duration: 0.9, scrollTrigger: { trigger: '.points', start: 'top 80%' } });
      gsap.from('.lineup > *', { y: 140, opacity: 0, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.finale', start: 'top 65%' } });
    });
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);
  const go = (id) => { setMenu(false); scrollToId(id); };
  const openSearch = () => { setMenu(false); scrollToId('juices'); document.getElementById('search').focus({ preventScroll: true }); };
  const finale = FLAVOURS.map((f) => JUICES.find((j) => j.id === f.id));
  return (
    <>
      <nav className={menu ? 'menu' : ''}>
        <button className="logo" onClick={() => { setMenu(false); scrollToY(0); }}>JUICERA<i>.</i></button>
        <div className="links">{LINKS.map(([id, name]) => <button key={id} onClick={() => go(id)}>{name}</button>)}</div>
        <div className="actions">
          <button onClick={openSearch}>Search</button>
          <button className="pill" onClick={() => setOpen(true)}>Cart <b>{totals(cart).count}</b></button>
          <button className="burger" aria-expanded={menu} aria-label="Menu" onClick={() => setMenu(!menu)}>{menu ? '✕' : '☰'}</button>
        </div>
      </nav>
      <main>
        <section className="hero">
          <FruitField items={[['orange', 0.06, 0.16, 0.8, 1.4], ['orangeSlice', 0.93, 0.24, 0.85, 1.8], ['orange', 0.95, 0.78, 1.15, 2.2], ['orangeSlice', 0.05, 0.9, 0.9, 2], ['drop', 0.5, 0.2, 0.16, 2.4], ['drop', 0.62, 0.72, 0.12, 1.5], ['drop', 0.84, 0.55, 0.2, 2], ['leaf', 0.44, 0.9, 0.55, 1.2]]} />
          <div className="copy">
            <h1>{words('FRESHNESS IN EVERY DROP.')}</h1>
            <p>Real fruits. Real flavours. Extraordinary freshness.</p>
            <div className="cta"><button className="solid" onClick={() => go('flavours')}>Discover Our Flavours</button><button className="ghost" onClick={() => go('juices')}>Shop Now</button></div>
          </div>
          <Scene draw={heroScene} media={MEDIA.hero} label="Orange juice pouring into a glass surrounded by oranges" />
        </section>

        <Story id="story" className="fresh" height="480vh" draw={fruitScene} media={MEDIA.fruit} title="From fruit to freshness" label="Fruit being sliced, peeled, crushed and juiced"
          steps={[['Sliced', 'Oranges fall, turn and open.'], ['Peeled and cut', 'Mangoes stripped and cubed.'], ['Crushed', 'Strawberries tumble into the blender.'], ['Extracted', 'Through the juicer, into the glass.']]} />

        <Story id="experience" className="blend" height="520vh" media={MEDIA.blend} title="The juicing experience" label="Fruit blended and poured into a glass"
          render={(progress) => <Blender3D progress={progress} />}
          steps={[['Drop', 'Whole fruit tumbles in.'], ['Spin', 'Blades wake up.'], ['Swirl', 'Fruit becomes liquid sunshine.'], ['Pour', 'The blades stop. One glass, filled.']]} />

        <Transform />

        <Products cart={cart} onAdd={change} onView={() => setOpen(true)} onOpen={setJuice} query={query} setQuery={setQuery} />

        <section id="why" className="why">
          <FruitField items={[['strawberry', 0.07, 0.14, 0.7, 1], ['lime', 0.93, 0.18, 0.7, 1.4], ['mango', 0.91, 0.9, 0.8, 1.2], ['pineapple', 0.07, 0.86, 0.75, 1]]} />
          <h2 className="reveal">Why Juicera</h2>
          <div className="points">
            {[['orange', '100% Natural Ingredients', 'Whole fruit, and nothing you would not find in an orchard.'], ['lime', 'No Artificial Preservatives', 'Kept cold and made to be enjoyed fresh.'], ['strawberry', 'Freshly Squeezed Goodness', 'Pressed close to the moment you drink it.']].map(([f, h, d]) => (
              <div className="point" key={h}><Scene draw={(c, t) => point(c, t, f)} label="" /><h3>{h}</h3><p>{d}</p></div>
            ))}
          </div>
        </section>

        <section className="finale">
          <Scene className="splash" draw={finaleScene} media={MEDIA.finale} label="Juice splashing" />
          <h2 className="reveal">WHICH FLAVOUR DEFINES YOU?</h2>
          <p>Discover freshness. Experience happiness.</p>
          <div className="lineup">{finale.map((j) => <button key={j.id} onClick={() => setJuice(j)} aria-label={j.name}><BottleCanvas juice={j} /></button>)}</div>
          <button className="solid light" onClick={() => { setQuery(''); go('juices'); }}>SHOP ALL JUICES</button>
        </section>
      </main>
      <footer className="site">
        <div><b>JUICERA<i>.</i></b><p>Freshness in every drop.</p></div>
        <div><h4>Explore</h4>{LINKS.map(([id, name]) => <button key={id} onClick={() => go(id)}>{name}</button>)}</div>
        <div><h4>Contact</h4><p>hello@juicera.example</p><p>+91 00000 00000</p><p>Coimbatore, India</p></div>
        <div><h4>Follow</h4>
          <div className="social">
            {[['Instagram', 'https://www.instagram.com/', 'M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm5 6a4 4 0 100 8 4 4 0 000-8zm5.5-2.5v.1'], ['Facebook', 'https://www.facebook.com/', 'M14 22v-8h3l.5-4H14V8c0-1 .5-2 2-2h2V2h-3c-3 0-5 2-5 5v3H7v4h3v8'], ['YouTube', 'https://www.youtube.com/', 'M3 7c0-1 1-2 2-2h14c1 0 2 1 2 2v10c0 1-1 2-2 2H5c-1 0-2-1-2-2zm7 2v6l5-3z']].map(([n, u, d]) => (
              <a key={n} href={u} target="_blank" rel="noreferrer" aria-label={n}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d={d} /></svg></a>
            ))}
          </div>
        </div>
        <small>© 2026 JUICERA · Demo store with sample products and contact details.</small>
      </footer>
      <Cart cart={cart} change={change} remove={remove} open={open} close={() => setOpen(false)} checkout={() => { setOpen(false); goto('#checkout'); }} />
      <Details juice={juice} cart={cart} close={() => setJuice(null)} onAdd={change} onView={() => { setJuice(null); setOpen(true); }} />
      <SyncButton />
      {checkout && <Checkout cart={cart} clear={() => setCart({})} exit={() => goto('#store')} />}
    </>
  );
}
