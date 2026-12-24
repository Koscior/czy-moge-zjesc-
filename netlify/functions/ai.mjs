// Mały serwer dla funkcji AI. Ukrywa klucz do OpenAI i wpuszcza tylko osoby z kodem rodziny.
// Zapisuje wyłącznie liczbę zapytań z danego dnia. Treści zapytań nie zapisuje ani nie loguje.
import OpenAI from 'openai';
import { getStore } from '@netlify/blobs';

const MODEL = 'gpt-6.2-sol';
// Stały adres jest celowy. Gdy brakuje własnego klucza, Netlify podstawia swój klucz i OPENAI_BASE_URL,
// a wtedy AI zużywałoby kredyty hostingu wspólne dla wszystkich stron.
const OPENAI_URL = 'https://api.openai.com/v1';
const DAILY = 50;
const MAX_BODY = 5_500_000;
const MIN_CODE = 12;
const NO_FUNDS = ['credit_balance_exhausted', 'insufficient_quota', 'organization_spend_limit_exceeded', 'project_spend_limit_exceeded', 'api_key_spend_limit_exceeded', 'organization_usage_limit_exceeded'];
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const reply = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

// Nagłówek przenosi tylko ASCII, więc strona koduje polskie litery.
function readCode(request) {
  try { return decodeURIComponent(request.headers.get('x-kod') ?? ''); } catch { return ''; }
}

async function sameCode(a, b) {
  const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [x, y] = [await h(a), await h(b)];
  return x.reduce((d, v, i) => d | (v ^ y[i]), 0) === 0;
}

export function readInput(body) {
  const { messages, images = [] } = body ?? {};
  if (!Array.isArray(messages) || !messages.length || messages.length > 13) return null;
  if (!messages.every(m => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string' && m.content && m.content.length < 30_000)) return null;
  if (messages[0].role !== 'user' || messages.at(-1).role !== 'user') return null;
  if (!Array.isArray(images) || images.length > 4) return null;
  if (!images.every(i => IMAGE_TYPES.includes(i?.type) && typeof i.data === 'string')) return null;
  const out = messages.map(({ role, content }) => ({ role, content }));
  if (images.length) {
    const last = out.at(-1);
    last.content = [
      ...images.map(i => ({ type: 'input_image', image_url: `data:${i.type};base64,${i.data}`, detail: 'high' })),
      { type: 'input_text', text: last.content },
    ];
  }
  return out;
}

// Dolicza zapytanie do dzisiejszej puli. Zapis warunkowy pilnuje, żeby równoczesne zapytania się nie zgubiły.
export async function takeOne(store, limit, now = new Date()) {
  const key = now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' });
  for (let i = 0; i < 8; i++) {
    const entry = await store.getWithMetadata(key, { type: 'json', consistency: 'strong' });
    const used = entry?.data?.n ?? 0;
    if (used >= limit) return false;
    const { modified } = await store.setJSON(key, { n: used + 1 }, entry ? { onlyIfMatch: entry.etag } : { onlyIfNew: true });
    if (modified) return true;
  }
  throw new Error('licznik zajęty');
}

export function dailyLimit(env) {
  const n = Number(env.LIMIT_DZIENNY || DAILY);
  return Number.isInteger(n) && n >= 0 ? n : DAILY;
}

function failure(e, hasImages) {
  if (e instanceof OpenAI.AuthenticationError || e instanceof OpenAI.PermissionDeniedError) return reply(502, { code: 'bad_key' });
  if (e instanceof OpenAI.NotFoundError) return reply(502, { code: 'no_model' });
  if (e instanceof OpenAI.RateLimitError) return reply(429, { code: NO_FUNDS.includes(e.code) || NO_FUNDS.includes(e.type) ? 'no_funds' : 'rate_limited' });
  if (e instanceof OpenAI.BadRequestError) return reply(400, { code: hasImages ? 'image_rejected' : 'bad_request' });
  return reply(502, { code: 'upstream' });
}

export const config = { path: '/api/ai' };

export async function handle(request, env, store) {
  const { origin } = new URL(request.url);
  if (request.method !== 'POST') return reply(405, { code: 'method' });
  if (request.headers.get('origin') !== origin) return reply(403, { code: 'origin' });
  if (!env.OPENAI_API_KEY || env.OPENAI_API_KEY === env.NETLIFY_AI_GATEWAY_KEY || (env.KOD_RODZINY ?? '').length < MIN_CODE) return reply(503, { code: 'sampling_disabled' });
  if (!(await sameCode(readCode(request), env.KOD_RODZINY))) return reply(401, { code: 'bad_code' });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, { code: 'image_rejected' });
  let body;
  try { body = JSON.parse(raw); } catch { return reply(400, { code: 'bad_request' }); }

  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY, organization: null, project: null, baseURL: env.OPENAI_TEST_URL || OPENAI_URL, maxRetries: 0, timeout: 50_000 });
  // Sprawdzenie kodu rodziny sprawdza też klucz. Odczyt nazwy modelu nic nie kosztuje.
  if (body?.ping) {
    try { await client.models.retrieve(MODEL); } catch (e) {
      // Klucz z ograniczonymi prawami może nie widzieć listy modeli, a mimo to działać.
      if (!(e instanceof OpenAI.PermissionDeniedError)) return failure(e);
    }
    return reply(200, { ok: true });
  }
  const input = readInput(body);
  if (!input) return reply(400, { code: 'bad_request' });

  // Bez działającego licznika nie wysyłamy nic, żeby limit zawsze obowiązywał.
  try {
    if (!(await takeOne(store ?? getStore('limit-ai'), dailyLimit(env)))) return reply(429, { code: 'daily_limit' });
  } catch { return reply(503, { code: 'upstream' }); }

  try {
    const r = await client.responses.create({ model: MODEL, input, max_output_tokens: 8000, reasoning: { effort: 'low' }, store: false });
    const parts = r.output.filter(o => o.type === 'message').flatMap(o => o.content);
    const text = parts.filter(p => p.type === 'output_text').map(p => p.text).join('');
    if (parts.some(p => p.type === 'refusal') || r.incomplete_details?.reason === 'content_filter') return reply(422, { code: 'refused' });
    if (!text) return reply(502, { code: 'upstream' });
    return reply(200, { text, truncated: r.status === 'incomplete' });
  } catch (e) { return failure(e, !!body.images?.length); }
}

export default request => handle(request, process.env);
