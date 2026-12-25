// Tiny relay for scroll sync: Server-Sent Events out, POST in. No extra dependencies.
const rooms = new Map(); // room -> { clients: Map<id, res>, last }

export function syncRelay(req, res) {
  const q = new URL(req.url, 'http://localhost').searchParams;
  const name = (q.get('room') || 'juicera').slice(0, 40), id = (q.get('id') || '').slice(0, 20);
  if (!rooms.has(name)) rooms.set(name, { clients: new Map(), last: null });
  const room = rooms.get(name);
  const write = (client, data) => client.write(`data: ${JSON.stringify(data)}\n\n`);
  const count = () => room.clients.forEach((c) => write(c, { peers: room.clients.size }));

  if (req.method === 'POST') {
    let body = '';
    req.on('data', (d) => { body += d; if (body.length > 500) req.destroy(); });
    req.on('end', () => {
      try {
        const { s, p, n } = JSON.parse(body); room.last = { s: Number(s), p: Number(p), n: Number(n) };
        room.clients.forEach((c, other) => { if (other !== id) write(c, { pos: room.last }); });
        res.statusCode = 204;
      } catch { res.statusCode = 400; }
      res.end();
    });
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  room.clients.set(id, res);
  count();
  if (room.last) write(res, { pos: room.last });
  req.on('close', () => { room.clients.delete(id); count(); if (!room.clients.size) rooms.delete(name); });
}
