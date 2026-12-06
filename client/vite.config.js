import net from 'node:net';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function isBackendAvailable(host = '127.0.0.1', port = 5000, timeoutMs = 150) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    const done = (ok) => {
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => done(true));
    socket.once('timeout', () => done(false));
    socket.once('error', () => done(false));
  });
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        async bypass(req, res) {
          const available = await isBackendAvailable('127.0.0.1', 5000);
          if (!available && res) {
            res.statusCode = 503;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                success: false,
                statusCode: 503,
                message: 'Backend API server is not running on port 5000.',
              })
            );
            return req.url;
          }
          return undefined;
        },
      },
    },
  },
});
