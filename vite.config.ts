import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import {defineConfig} from 'vite';

/**
 * Vite configuration for the browser app.
 *
 * Images and other static files live in public/ and are copied to dist/
 * unchanged by Vite itself. There is no custom copy step.
 * See docs/DEVELOPER_HANDOVER.md, section "Asset management".
 */
export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    build: {
      // Vite 8 uses rolldownOptions (rollupOptions is its deprecated name).
      // Vendor code is split so the homepage loads only what it needs and
      // heavy forms/validation code loads with the enquiry modal.
      rolldownOptions: {
        output: {
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return undefined;
            // framer-motion imports React, and rolldown copies the CommonJS React build
            // into any other chunk that imports it. Keeping React and framer-motion in one
            // chunk leaves a single React instance (a separate motion chunk duplicated it).
            if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler|framer-motion|motion-dom|motion-utils)\//.test(id)) return 'vendor-react';
            return undefined;
          },
        },
      },
    },
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
        '@shared': fileURLToPath(new URL('./shared', import.meta.url)),
      },
    },
    server: {
      // Hot reload is on by default. Set DISABLE_HMR=true to turn it and file
      // watching off, for example when running the server unattended.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
