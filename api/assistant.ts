import type { IncomingMessage, ServerResponse } from 'node:http';
import { isIP } from 'node:net';
import { assistantHttp } from '../server/assistantHttp.mjs';

export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  // Vercel provides this header. Express uses the socket address instead.
  const forwarded = req.headers['x-vercel-forwarded-for'];
  const client = typeof forwarded === 'string' && isIP(forwarded) ? forwarded : undefined;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  try {
    const result = await assistantHttp({
      method: req.method,
      headers: req.headers,
      readBody: () => req.body,
      client,
    });
    for (const [name, value] of Object.entries(result.headers ?? {})) {
      res.setHeader(name, value);
    }
    res.statusCode = result.status;
    res.end(JSON.stringify(result.payload));
  } catch {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: 'No se pudo procesar la solicitud.' }));
  }
}
