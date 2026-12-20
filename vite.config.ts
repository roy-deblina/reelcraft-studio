import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
// @ts-expect-error ESM Node auth helper shared with production Docker server
import { handleAuthRequest, loadLocalEnvFile } from './server/auth.mjs';

function reelcraftAuthDevPlugin(): Plugin {
  return {
    name: 'reelcraft-auth-dev-middleware',
    configureServer(server) {
      loadLocalEnvFile(process.cwd());
      server.middlewares.use(async (req, res, next) => {
        try {
          const handled = await handleAuthRequest(req, res);
          if (!handled) {
            next();
          }
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), reelcraftAuthDevPlugin()],
  server: {
    port: 5173,
    host: true,
  },
});
