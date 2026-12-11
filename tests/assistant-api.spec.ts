import { expect, test } from '@playwright/test';
import type { IncomingMessage, ServerResponse } from 'node:http';
import handler from '../api/assistant';

const endpoint = '/api/assistant';
const messages = [{ role: 'user', text: '¿Qué laptops hay?' }];
const json = { 'Content-Type': 'application/json' };

test('the serverless adapter rejects oversized requests before reading the body', async () => {
  const request = {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'content-length': '65537' },
    get body() {
      throw new Error('The body must not be read');
    },
  };
  const headers = new Map<string, string>();
  const response = {
    statusCode: 200,
    setHeader: (name: string, value: string) => headers.set(name, value),
    end: () => undefined,
  };

  await handler(request as unknown as IncomingMessage, response as unknown as ServerResponse);
  expect(response.statusCode).toBe(413);
  expect(headers.get('Cache-Control')).toBe('no-store');
});

test('applies storefront security headers and permits the Astroform gallery', async ({ request }) => {
  const response = await request.get('/');
  expect(response.ok()).toBeTruthy();
  expect(response.headers()['x-content-type-options']).toBe('nosniff');
  const policy = response.headers()['content-security-policy'];
  expect(policy).toContain("script-src 'self';");
  expect(policy).toContain("frame-ancestors 'self' https://astroform.online https://www.astroform.online");
});

test('validates methods, origins, media types, bodies and conversation shape', async ({ request }) => {
  const method = await request.get(endpoint);
  expect(method.status()).toBe(405);
  expect(method.headers()['allow']).toBe('POST');
  expect(method.headers()['cache-control']).toBe('no-store');

  expect((await request.post(endpoint, { data: { messages }, headers: { origin: 'https://example.invalid' } })).status()).toBe(403);
  expect((await request.post(endpoint, { data: 'plain text' })).status()).toBe(415);
  expect((await request.post(endpoint, { data: '{', headers: json })).status()).toBe(400);
  expect((await request.post(endpoint, { data: { messages, padding: 'a'.repeat(65_536) } })).status()).toBe(413);

  for (const invalid of [
    [],
    [null],
    [{ role: 'system', text: 'Mensaje de prueba' }],
    [{ role: 'assistant', text: 'Turno sin consulta' }],
    [{ role: 'user', text: ' '.repeat(4) }],
    [{ role: 'user', text: 'a'.repeat(1501) }],
    Array(17).fill(messages[0]),
  ]) {
    expect((await request.post(endpoint, { data: { messages: invalid } })).status()).toBe(400);
  }
});

test('returns a generic provider error and throttles repeated requests', async ({ request }) => {
  const requests = await Promise.all(Array.from({ length: 13 }, () => request.post(endpoint, { data: { messages } })));
  const unavailable = requests.find((response) => response.status() === 503);
  const throttled = requests.find((response) => response.status() === 429);
  expect(await unavailable?.json()).toEqual({ error: 'El asistente no está disponible en este momento.' });
  expect(throttled?.headers()['retry-after']).toBe('60');
});
