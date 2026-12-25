// Product grid, search and filter, details modal, cart drawer and checkout.
import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { JUICES } from './data.js';
import { BottleCanvas } from './bottles.jsx';

export const DELIVERY = 49, FREE_FROM = 499; // sample values
export const totals = (cart) => {
  const lines = JUICES.filter((j) => cart[j.id] > 0).map((j) => ({ ...j, qty: cart[j.id] }));
  const subtotal = lines.reduce((s, j) => s + j.price * j.qty, 0);
  const delivery = !subtotal || subtotal >= FREE_FROM ? 0 : DELIVERY;
  return { lines, subtotal, delivery, total: subtotal + delivery, count: lines.reduce((s, j) => s + j.qty, 0) };
};

function Stepper({ value, onChange, label }) {
  return (
    <div className="stepper">
      <button type="button" aria-label={'Decrease ' + label} onClick={() => onChange(-1)}>−</button>
      <em>{value}</em>
      <button type="button" aria-label={'Increase ' + label} onClick={() => onChange(1)}>+</button>
    </div>
  );
}

// Not in the cart: pick a quantity, then add. In the cart: the stepper IS the cart quantity.
function Buy({ juice, inCart, onChange, onView }) {
  const [qty, setQty] = useState(1);
  const add = () => { onChange(juice.id, qty); setQty(1); };
  return (
    <div className="buy">
      <strong>₹{juice.price}</strong>
      {inCart ? (
        <>
          <Stepper value={inCart} label={juice.name + ' in cart'} onChange={(d) => onChange(juice.id, d)} />
          <button className="add in" onClick={onView}>In cart · View</button>
        </>
      ) : (
        <>
          <Stepper value={qty} label="quantity" onChange={(d) => setQty((q) => Math.min(20, Math.max(1, q + d)))} />
          <button className="add" onClick={add}>Add to Cart</button>
        </>
      )}
    </div>
  );
}

function Card({ juice, inCart, onAdd, onView, onOpen }) {
  const tilt = useRef([0, 0]), card = useRef(null);
  const move = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = card.current.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    tilt.current = [x, y]; card.current.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-8px)`;
  };
  const leave = () => { tilt.current = [0, 0]; card.current.style.transform = ''; };
  return (
    <article className="card" ref={card} onPointerMove={move} onPointerLeave={leave} style={{ '--tint': juice.tint, '--juice': juice.color }}>
      <button className="peek" onClick={() => onOpen(juice)} aria-label={'View details for ' + juice.name}><BottleCanvas juice={juice} tilt={tilt} /></button>
      <h3>{juice.name}</h3><p>{juice.desc}</p>
      <small>{juice.ingredients.join(' · ')}</small>
      <Buy juice={juice} inCart={inCart} onChange={onAdd} onView={onView} />
    </article>
  );
}

export function Products({ cart, onAdd, onView, onOpen, query, setQuery }) {
  const [family, setFamily] = useState('All');
  const q = query.trim().toLowerCase();
  const list = JUICES.filter((j) => (family === 'All' || j.family === family) && (j.name + ' ' + j.ingredients.join(' ')).toLowerCase().includes(q));
  return (
    <section id="juices" className="shop">
      <h2 className="reveal">Explore our juices</h2>
      <div className="marquee" aria-hidden="true"><div>{[...JUICES, ...JUICES].map((j, i) => <span key={i} style={{ color: j.color }}>{j.name}</span>)}</div></div>
      <div className="tools">
        <input id="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search juice or ingredient" aria-label="Search juices" />
        <div className="chips" role="group" aria-label="Filter by flavour">
          {['All', 'Citrus', 'Tropical', 'Berry', 'Green'].map((f) => <button key={f} aria-pressed={f === family} onClick={() => setFamily(f)}>{f}</button>)}
        </div>
      </div>
      <div className="grid">{list.map((j) => <Card key={j.id} juice={j} inCart={cart[j.id] || 0} onAdd={onAdd} onView={onView} onOpen={onOpen} />)}</div>
      {!list.length && <p className="none">No juice matches that. <button onClick={() => { setQuery(''); setFamily('All'); }}>Show all</button></p>}
    </section>
  );
}

export function Details({ juice, cart, close, onAdd, onView }) {
  return (
    <AnimatePresence>
      {juice && (
        <motion.div key="details" className="modal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <motion.div className="sheet" role="dialog" aria-modal="true" aria-label={juice.name} data-lenis-prevent initial={{ y: 60, scale: 0.95 }} animate={{ y: 0, scale: 1 }} exit={{ y: 40 }} onClick={(e) => e.stopPropagation()} style={{ '--tint': juice.tint, '--juice': juice.color }}>
            <button className="x" onClick={close} aria-label="Close details">✕</button>
            <BottleCanvas juice={juice} />
            <div>
              <h3>{juice.name}</h3><p>{juice.desc}</p>
              <dl><dt>Ingredients</dt><dd>{juice.ingredients.join(', ')}</dd><dt>Size</dt><dd>{juice.size}</dd><dt>Keep</dt><dd>Refrigerated. Shake before drinking.</dd></dl>
              <Buy key={juice.id} juice={juice} inCart={cart[juice.id] || 0} onChange={onAdd} onView={onView} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Cart({ cart, change, remove, open, close, checkout }) {
  const { lines, subtotal, delivery, total } = totals(cart);
  return (
    <AnimatePresence>
      {open && <motion.div key="shade" className="shade" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
      {open && (
        <motion.aside key="drawer" className="drawer" aria-label="Cart" data-lenis-prevent initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.35 }}>
          <header><h3>Your freshness</h3><button onClick={close} aria-label="Close cart">✕</button></header>
          {!lines.length && <p className="empty">Your cart is empty. Pick a bottle to begin.</p>}
          {lines.map((j) => (
            <div className="line" key={j.id}>
              <i style={{ background: j.color }} />
              <div><b>{j.name}</b><span>₹{j.price * j.qty}</span><button className="remove" onClick={() => remove(j.id)}>Remove</button></div>
              <Stepper value={j.qty} label={j.name} onChange={(d) => change(j.id, d)} />
            </div>
          ))}
          <footer>
            <p><span>Subtotal</span><span>₹{subtotal}</span></p>
            <p><span>Delivery</span><span>{delivery ? '₹' + delivery : 'Free'}</span></p>
            <p className="grand"><span>Total</span><strong>₹{total}</strong></p>
            <button className="solid" disabled={!lines.length} onClick={checkout}>Checkout</button>
          </footer>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

const FIELDS = [
  ['name', 'Full name', { autoComplete: 'name' }],
  ['email', 'Email', { type: 'email', autoComplete: 'email' }],
  ['phone', 'Mobile number', { type: 'tel', autoComplete: 'tel', pattern: '[0-9+ ]{10,15}', title: '10 to 15 digits' }],
  ['address', 'Delivery address', { autoComplete: 'street-address' }],
  ['city', 'City', { autoComplete: 'address-level2' }],
  ['pin', 'PIN code', { inputMode: 'numeric', pattern: '[0-9]{6}', title: '6 digits', autoComplete: 'postal-code' }],
];

export function Checkout({ cart, clear, exit }) {
  const [form, setForm] = useState({}), [order, setOrder] = useState(null);
  const live = totals(cart), shown = order || live;
  const submit = (e) => {
    e.preventDefault();
    setOrder({ ...live, id: 'JC-' + Date.now().toString(36).toUpperCase().slice(-6), name: form.name, city: form.city });
    clear();
  };
  return (
    <div className="checkout" data-lenis-prevent>
      <button className="back" onClick={exit}>← Back to store</button>
      {!shown.lines.length ? (
        <div className="done"><h2>Your cart is empty</h2><button className="solid" onClick={exit}>Browse juices</button></div>
      ) : (
        <div className="columns">
          {order ? (
            <div className="done"><h2>Demo order placed</h2><p>Thanks, {order.name}. Reference {order.id}, delivery to {order.city}.</p><p className="note">This is a demo store: nothing was charged or sent, and your details were not saved.</p><button className="solid" onClick={exit}>Keep browsing</button></div>
          ) : (
            <form onSubmit={submit}>
              <h2>Checkout</h2>
              <p className="note">Demo store. No payment is taken and nothing leaves your browser.</p>
              {FIELDS.map(([k, label, props]) => (
                <label key={k} htmlFor={'co-' + k}>{label}<input id={'co-' + k} required value={form[k] || ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} {...props} /></label>
              ))}
              <button className="solid" type="submit">Place demo order · ₹{live.total}</button>
            </form>
          )}
          <aside className="summary">
            <h3>Order summary</h3>
            {shown.lines.map((j) => <p key={j.id}><span>{j.qty} × {j.name}</span><span>₹{j.qty * j.price}</span></p>)}
            <p><span>Subtotal</span><span>₹{shown.subtotal}</span></p>
            <p><span>Delivery</span><span>{shown.delivery ? '₹' + shown.delivery : 'Free'}</span></p>
            <p className="grand"><span>Total</span><strong>₹{shown.total}</strong></p>
          </aside>
        </div>
      )}
    </div>
  );
}
