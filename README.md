# JUICERA

React + Vite, GSAP ScrollTrigger, Lenis, Framer Motion and Three.js (pinned to 0.128.0).

    npm install
    npm run dev

- `src/data.js`: products, flavours, sample prices (INR) and `MEDIA` slots for video clips.
- `src/Transform.jsx`: the pinned bottle flavour transformation.
- `src/Blender.jsx`: the 3D blender. `src/three.js`: fruit and bottle models.
- `src/Shop.jsx`: grid, search, filter, details, cart and checkout.
- `src/scenes.js`: drawn pour, cut and splash scenes (canvas 2D).

## Scroll sync between devices
1. `npm run dev`, then open the `Network:` address it prints on both devices (same Wi-Fi).
2. Tap **Sync scroll** on both. Scroll either one and the other follows.

Add `?room=anything` to the address on both to keep a separate pair. The relay lives in the Vite dev and preview
servers (`sync-relay.js`). A static host cannot run it: deploy `syncRelay` on a Node server there.
It has no authentication, so anyone who can reach the server and knows the room name can join.

## Video clips
Put MP4s in `public/video/` and set the paths in `MEDIA`. `fruit` and `blend` are scrubbed by scroll, so encode them
with frequent keyframes: `ffmpeg -i in.mp4 -an -g 6 -movflags +faststart out.mp4`.

## Notes
Three.js is used directly, not through React Three Fiber. Models are procedural, so there are no GLB files to load.
Pinning uses CSS `position: sticky` with ScrollTrigger driving progress. Checkout is a demo: no payment, no backend.
Contact details and prices are placeholders.
