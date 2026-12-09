import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { campusPulseApiMiddleware } from './server/aiService';

function campusPulseServerPlugin(): Plugin {
  return {
    name: 'campuspulse-ai-server',
    configureServer(server) {
      server.middlewares.use(campusPulseApiMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(campusPulseApiMiddleware());
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), campusPulseServerPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          radix: [
            '@radix-ui/react-dialog',
            '@radix-ui/react-scroll-area',
            '@radix-ui/react-select',
            '@radix-ui/react-separator',
            '@radix-ui/react-slot',
            '@radix-ui/react-switch',
            '@radix-ui/react-tabs',
            '@radix-ui/react-tooltip',
          ],
          icons: ['lucide-react'],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
