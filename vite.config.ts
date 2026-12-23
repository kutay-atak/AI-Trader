import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';

// Serves api/ai.ts during `npm run dev`. On Vercel the file runs as a serverless function.
const devApi = (apiKey?: string): Plugin => ({
  name: 'dev-api',
  configureServer(server) {
    process.env.GEMINI_API_KEY ??= apiKey;
    server.middlewares.use('/api/ai', async (req, res, next) => {
      if (req.method !== 'POST') {
        res.statusCode = 405;
        return res.end();
      }
      try {
        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk);
        const {POST} = await server.ssrLoadModule('/api/ai.ts');
        const body = Buffer.concat(chunks).toString();
        const response: Response = await POST(new Request('http://localhost/api/ai', {method: 'POST', body}));
        res.statusCode = response.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(await response.text());
      } catch (error) {
        next(error);
      }
    });
  },
});

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss(), devApi(env.GEMINI_API_KEY)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
