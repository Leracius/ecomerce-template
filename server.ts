import 'dotenv/config';
import path from 'path';
import express from 'express';
import { assistantHttp, MAX_BODY_BYTES } from './server/assistantHttp.mjs';
import deploymentConfig from './vercel.json' with { type: 'json' };

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.all('/api/assistant', (req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    next();
  }, express.text({ type: 'application/json', limit: MAX_BODY_BYTES, inflate: false }), async (req, res, next) => {
    try {
      const result = await assistantHttp({
        method: req.method,
        headers: req.headers,
        readBody: () => req.body,
        client: req.ip,
      });
      res.set(result.headers ?? {}).status(result.status).json(result.payload);
    } catch (error) {
      next(error);
    }
  });
  app.use('/api/assistant', (error: { status?: number }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const status = error.status === 413 || error.status === 415 ? error.status : 500;
    res.status(status).json({ error: 'No se pudo procesar la solicitud.' });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use((_req, res, next) => {
      for (const { key, value } of deploymentConfig.headers[0].headers) res.setHeader(key, value);
      next();
    });
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || '127.0.0.1';
  app.listen(port, host, () => {
    console.log(`Electro server running on http://${host}:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
