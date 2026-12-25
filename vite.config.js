import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { syncRelay } from './sync-relay.js';

const scrollSync = {
  name: 'scroll-sync',
  configureServer: (server) => { server.middlewares.use('/sync', syncRelay); },
  configurePreviewServer: (server) => { server.middlewares.use('/sync', syncRelay); },
};

// host: true lets a phone on the same Wi-Fi open the site.
export default defineConfig({ plugins: [react(), scrollSync], server: { host: true }, preview: { host: true } });
