// Mały serwer dla funkcji AI. Ukrywa klucz do Claude i wpuszcza tylko osoby z kodem rodziny.
// Nic nie zapisuje i nie loguje treści zapytań. Reszta strony to zwykłe pliki z folderu public.
import Anthropic from '@anthropic-ai/sdk';

// Własna nazwa klucza celowo omija Netlify AI Gateway, który zużywa kredyty hostingu i może wstrzymać stronę.
const MODEL = 'claude-opus-5-6';
const MAX_BODY = 5_500_000;
const MIN_CODE = 12;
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
      ...images.map(i => ({ type: 'image', source: { type: 'base64', media_type: i.type, data: i.data } })),
      { type: 'text', text: last.content },
    ];
  }
  return out;
}

export const config = { path: '/api/ai' };

export async function handle(request, env) {
  const { origin } = new URL(request.url);
  if (request.method !== 'POST') return reply(405, { code: 'method' });
  if (request.headers.get('origin') !== origin) return reply(403, { code: 'origin' });
  if (!env.KLUCZ_CLAUDE || (env.KOD_RODZINY ?? '').length < MIN_CODE) return reply(503, { code: 'sampling_disabled' });
  if (!(await sameCode(readCode(request), env.KOD_RODZINY))) return reply(401, { code: 'bad_code' });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return reply(413, { code: 'image_rejected' });
  let body;
  try { body = JSON.parse(raw); } catch { return reply(400, { code: 'bad_request' }); }
  if (body?.ping) return reply(200, { ok: true });
  const messages = readInput(body);
  if (!messages) return reply(400, { code: 'bad_request' });

  const client = new Anthropic({ apiKey: env.KLUCZ_CLAUDE, authToken: null, baseURL: env.CLAUDE_URL || 'https://api.anthropic.com', maxRetries: 0, timeout: 50_000 });
  try {
    const r = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 8000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      messages,
    });
    if (r.stop_reason === 'refusal') return reply(422, { code: 'refused' });
    const text = r.content.filter(b => b.type === 'text').map(b => b.text).join('');
    return reply(200, { text, truncated: r.stop_reason === 'max_tokens' });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return reply(429, { code: 'rate_limited' });
    if (e instanceof Anthropic.BadRequestError) return reply(400, { code: body.images?.length ? 'image_rejected' : 'bad_request' });
    return reply(502, { code: 'upstream' });
  }
}

export default request => handle(request, process.env);
