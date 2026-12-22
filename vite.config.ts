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
