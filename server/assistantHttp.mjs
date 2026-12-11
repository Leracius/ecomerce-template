import { handleAssistantRequest } from './assistantService.mjs';

export const MAX_BODY_BYTES = 64 * 1024;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_CLIENT = 12;
const MAX_REQUESTS_PER_INSTANCE = 120;
const MAX_IN_FLIGHT = 8;
let windowEnds = 0;
let requestCount = 0;
let inFlight = 0;
const requestsByClient = new Map();

/** @returns {Promise<{status: number, headers?: Record<string, string>, payload: object}>} */
export async function assistantHttp({ method, headers = {}, readBody, client = 'unknown' }) {
  if (method !== 'POST') {
    return { status: 405, headers: { Allow: 'POST' }, payload: { error: 'Método no permitido.' } };
  }
  if (headers['sec-fetch-site'] === 'cross-site' ||
      (headers.origin && headers.origin !== `https://${headers.host}` &&
       !(process.env.VERCEL !== '1' && headers.origin === `http://${headers.host}`))) {
    return { status: 403, payload: { error: 'Origen no permitido.' } };
  }
  if (!/^application\/json(?:\s*;|$)/i.test(String(headers['content-type'] ?? ''))) {
    return { status: 415, payload: { error: 'Se requiere application/json.' } };
  }
  if (Number(headers['content-length']) > MAX_BODY_BYTES) {
    return { status: 413, payload: { error: 'La solicitud es demasiado grande.' } };
  }
  let body;
  try {
    body = readBody();
    if (Buffer.byteLength(typeof body === 'string' ? body : JSON.stringify(body) ?? '') > MAX_BODY_BYTES) {
      return { status: 413, payload: { error: 'La solicitud es demasiado grande.' } };
    }
    if (typeof body === 'string') body = JSON.parse(body);
  } catch {
    return { status: 400, payload: { error: 'JSON inválido.' } };
  }
  const now = Date.now();
  if (now >= windowEnds) {
    windowEnds = now + WINDOW_MS;
    requestCount = 0;
    requestsByClient.clear();
  }
  const used = requestsByClient.get(client) ?? 0;
  if (used >= MAX_REQUESTS_PER_CLIENT || requestCount >= MAX_REQUESTS_PER_INSTANCE ||
      inFlight >= MAX_IN_FLIGHT) {
    return { status: 429, headers: { 'Retry-After': '60' }, payload: { error: 'Demasiadas consultas. Intentá en un minuto.' } };
  }
  requestCount++;
  requestsByClient.set(client, used + 1);
  inFlight++;
  try {
    return await handleAssistantRequest(body);
  } finally {
    inFlight--;
  }
}
