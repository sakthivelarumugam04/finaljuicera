# JUICERA

React + Vite, GSAP ScrollTrigger, Lenis, Framer Motion and Three.js (pinned to 0.128.0).

    npm install
    npm run dev

- `src/data.js`: products, flavours, sample prices (INR) and `MEDIA` slots for video clips.
- `src/Transform.jsx`: the pinned bottle flavour transformation.
- `src/Blender.jsx`: the 3D blender. `src/three.js`: fruit and bottle models.
- `src/Shop.jsx`: grid, search, filter, details, cart and checkout.
- `src/scenes.js`: drawn pour, cut and splash scenes (canvas 2D).

## Video clips
Put MP4s in `public/video/` and set the paths in `MEDIA`. `fruit` and `blend` are scrubbed by scroll, so encode them
with frequent keyframes: `ffmpeg -i in.mp4 -an -g 6 -movflags +faststart out.mp4`.

## Notes
Three.js is used directly, not through React Three Fiber. Models are procedural, so there are no GLB files to load.
Pinning uses CSS `position: sticky` with ScrollTrigger driving progress. Checkout is a demo: no payment, no backend.
Contact details and prices are placeholders.
