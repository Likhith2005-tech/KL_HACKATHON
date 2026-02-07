import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        configure: (proxy, _options) => {
          proxy.removeAllListeners('error');
          proxy.on('error', (err, _req, _res) => {
            // Suppress ECONNREFUSED logs to console to keep output clean
            // The frontend handles these errors gracefully already
            if ((err as any).code === 'ECONNREFUSED') {
              return;
            }
            console.log('Proxy connection error:', err);
          });
        },
      },
    },
  },
})
