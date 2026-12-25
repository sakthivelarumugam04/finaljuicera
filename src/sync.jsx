// Scroll sync between devices. The position is "section + progress through it",
// so a phone and a laptop land on the same scene despite different layouts.
import React, { useEffect, useState } from 'react';
import { followTo } from './hooks.js';

const SECTIONS = ['.hero', '#story', '#experience', '#flavours', '#juices', '#why', '.finale', 'footer.site'];

function tops() {
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const list = SECTIONS.map((s) => document.querySelector(s)).filter(Boolean).map((el) => Math.min(max, el.getBoundingClientRect().top + window.scrollY));
  return [...list, max];
}
export function readPosition() {
  const t = tops(), y = window.scrollY;
  let i = 0; while (i < t.length - 2 && y >= t[i + 1]) i++;
  const span = t[i + 1] - t[i];
  return { s: i, p: span > 0 ? Math.min(1, Math.max(0, (y - t[i]) / span)) : 0 };
}
export function toY({ s, p }) {
  const t = tops(), i = Math.min(t.length - 2, Math.max(0, s | 0));
  return t[i] + (t[i + 1] - t[i]) * Math.min(1, Math.max(0, +p || 0));
}

// Transport 1: inside a Claude artifact, the built-in live room.
async function artifactLink(onPosition, onCount) {
  const room = await window.claude.use('room');
  if (!room) return null;
  const seen = {};
  const stop = room.onPeers(({ peers }) => {
    const others = peers.filter((p) => !p.sameTab && p.presence.on);
    onCount(others.length);
    others.forEach((p) => {
      const pos = p.presence.pos;
      if (pos && seen[p.peer] !== pos.n) { seen[p.peer] = pos.n; onPosition(pos); }
    });
  }, () => onCount(0));
  room.presence({ on: true }).catch(() => {});
  return { send: (pos) => room.presence({ pos }).catch(() => {}), close: () => { stop(); room.presence({ on: null, pos: null }).catch(() => {}); } };
}

// Transport 2: your own server (see sync-relay.js). Devices with the same ?room= are linked.
function serverLink(onPosition, onCount) {
  const room = new URLSearchParams(location.search).get('room') || 'juicera';
  const id = Math.random().toString(36).slice(2, 10);
  const url = `/sync?room=${encodeURIComponent(room)}&id=${id}`;
  const events = new EventSource(url);
  events.onmessage = (e) => { const m = JSON.parse(e.data); if (m.pos) onPosition(m.pos); else onCount(m.peers - 1); };
  events.onerror = () => onCount(0);
  let busy = false, next = null;
  const send = async (pos) => {
    next = pos; if (busy) return; busy = true;
    while (next) { const body = JSON.stringify(next); next = null; try { await fetch(url, { method: 'POST', body }); } catch { break; } }
    busy = false;
  };
  return { send, close: () => events.close() };
}

export default function SyncButton() {
  // const [on, setOn] = useState(() => { try { return sessionStorage.getItem('juicera-sync') === '1'; } catch { return false; } });
  const on = true;
  const [others, setOthers] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try { sessionStorage.setItem('juicera-sync', on ? '1' : '0'); } catch {}
    if (!on) { setOthers(0); return; }
    let link = null, closed = false, leading = false, timer = 0, n = Date.now();
    const overlay = () => document.body.style.overflow === 'hidden'; // cart, details or checkout open
    const apply = (pos) => { if (overlay()) return; leading = false; followTo(toY(pos)); };
    // Only the device being touched sends, so followers never echo back.
    const take = (e) => { if (!e.target.closest?.('.sync')) leading = true; };
    const send = () => { timer = 0; if (leading && link && !overlay()) link.send({ ...readPosition(), n: ++n }); };
    const onScroll = () => { if (leading && !timer) timer = setTimeout(send, 50); };
    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    inputs.forEach((t) => window.addEventListener(t, take, { passive: true }));
    window.addEventListener('scroll', onScroll, { passive: true });
    const connect = window.claude?.use ? artifactLink : serverLink;
    Promise.resolve(connect(apply, setOthers)).then((l) => { if (closed) l?.close(); else { link = l; setFailed(!l); } }).catch(() => setFailed(true));
    return () => {
      closed = true; clearTimeout(timer); link?.close();
      inputs.forEach((t) => window.removeEventListener(t, take));
      window.removeEventListener('scroll', onScroll);
    };
  }, [on]);

  // const label = !on ? 'Sync scroll: off' : failed ? 'Sync unavailable here' : others ? `Synced with ${others} device${others > 1 ? 's' : ''}` : 'Waiting for another device';
  // return <button className={'sync' + (on && others ? ' linked' : '')} aria-pressed={on} onClick={() => setOn((v) => !v)}><i />{label}</button>;
  return null;
}
