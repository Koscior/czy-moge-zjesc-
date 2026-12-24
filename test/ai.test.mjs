import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { handle, readInput, takeOne, dailyLimit } from '../netlify/functions/ai.mjs';
import { memoryStore } from './licznik.mjs';

let answer, seen, auth, calls = 0;
const ok = (content, extra = {}) => ({ status: 200, body: { id: 'r', object: 'response', status: 'completed', output: [{ type: 'reasoning', id: 'x', summary: [] }, { type: 'message', role: 'assistant', content }], usage: {}, ...extra } });
const text = t => [{ type: 'output_text', text: t, annotations: [] }];
const bad = (status, code) => ({ status, body: { error: { message: 'x', type: 'x', code } } });
const api = createServer((req, res) => {
  let b = ''; req.on('data', d => b += d); req.on('end', () => {
    calls++; auth = req.headers.authorization; seen = { url: req.url, body: b ? JSON.parse(b) : null };
    res.writeHead(answer.status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(answer.body));
  });
});
await new Promise(r => api.listen(0, r));
test.after(() => api.close());
test.beforeEach(() => { answer = ok(text('Koperek.')); });

const env = { OPENAI_API_KEY: 'test', KOD_RODZINY: 'żółty-karp-na-stole', OPENAI_TEST_URL: `http://127.0.0.1:${api.address().port}` };
const send = (body, { kod = env.KOD_RODZINY, origin = 'https://x.pl', e = env, store = memoryStore() } = {}) => {
  const b = JSON.stringify(body);
  return handle(new Request('https://x.pl/api/ai', { method: 'POST', body: b, headers: { origin, 'x-kod': encodeURIComponent(kod) } }), e, store);
};
const q = { messages: [{ role: 'user', content: 'Czym doprawić zupę?' }] };

test('odpowiada na pytanie i pomija bloki myślenia', async () => {
  const r = await send(q);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { text: 'Koperek.', truncated: false });
  assert.equal(seen.url, '/responses');
  assert.equal(auth, 'Bearer test');
  assert.equal(seen.body.store, false);
});
test('zdjęcie trafia przed tekstem', async () => {
  await send({ ...q, images: [{ type: 'image/jpeg', data: 'AAAA' }] });
  assert.deepEqual(seen.body.input[0].content.map(c => c.type), ['input_image', 'input_text']);
  assert.equal(seen.body.input[0].content[0].image_url, 'data:image/jpeg;base64,AAAA');
});
test('zły kod, brak kodu i obca strona są odrzucane', async () => {
  assert.equal((await send(q, { kod: 'zly' })).status, 401);
  assert.equal((await send(q, { kod: '' })).status, 401);
  assert.equal((await send(q, { origin: 'https://inna.pl' })).status, 403);
});
test('bez klucza lub z krótkim kodem AI jest wyłączone', async () => {
  assert.equal((await send(q, { e: { ...env, OPENAI_API_KEY: '' } })).status, 503);
  assert.equal((await send(q, { kod: '1234', e: { ...env, KOD_RODZINY: '1234' } })).status, 503);
});
test('klucz podstawiony przez Netlify nie włącza AI', async () => {
  assert.equal((await send(q, { e: { ...env, NETLIFY_AI_GATEWAY_KEY: 'test' } })).status, 503);
});
test('dzienny limit zatrzymuje zapytania przed wysłaniem do OpenAI', async () => {
  const store = memoryStore(), e = { ...env, LIMIT_DZIENNY: '2' };
  assert.equal((await send(q, { e, store })).status, 200);
  assert.equal((await send(q, { e, store })).status, 200);
  const before = calls, r = await send(q, { e, store });
  assert.equal(r.status, 429);
  assert.equal((await r.json()).code, 'daily_limit');
  assert.equal(calls, before);
});
test('równoczesne zapytania nie przekraczają limitu', async () => {
  const store = memoryStore();
  const r = await Promise.all(Array.from({ length: 6 }, () => takeOne(store, 4).catch(() => false)));
  assert.equal(r.filter(Boolean).length, 4);
});
test('limit odnawia się o północy czasu polskiego', async () => {
  const store = memoryStore();
  assert.equal(await takeOne(store, 1, new Date('2026-12-24T22:59:00Z')), true);
  assert.equal(await takeOne(store, 1, new Date('2026-12-24T22:59:30Z')), false);
  assert.equal(await takeOne(store, 1, new Date('2026-12-24T23:00:00Z')), true);
});
test('awaria licznika wstrzymuje AI, a błędny limit wraca do domyślnego', async () => {
  const before = calls;
  assert.equal((await send(q, { store: { getWithMetadata: async () => { throw new Error('x'); } } })).status, 503);
  assert.equal(calls, before);
  assert.deepEqual([undefined, '', 'abc', '-1', '0', '20'].map(LIMIT_DZIENNY => dailyLimit({ LIMIT_DZIENNY })), [50, 50, 50, 50, 0, 20]);
});
test('sprawdzenie kodu sprawdza też klucz i nie zużywa limitu', async () => {
  const e = { ...env, LIMIT_DZIENNY: '0' };
  assert.equal((await send({ ping: true }, { e })).status, 200);
  assert.equal(seen.url, '/models/gpt-6.2-sol');
  answer = bad(401, 'invalid_api_key');
  assert.equal((await (await send({ ping: true }, { e })).json()).code, 'bad_key');
  answer = bad(403, null);
  assert.equal((await send({ ping: true }, { e })).status, 200);
});
test('ucięta i pusta odpowiedź', async () => {
  answer = ok(text('Kop'), { status: 'incomplete', incomplete_details: { reason: 'max_output_tokens' } });
  assert.deepEqual(await (await send(q)).json(), { text: 'Kop', truncated: true });
  answer = ok([], { status: 'incomplete', incomplete_details: { reason: 'max_output_tokens' } });
  assert.equal((await send(q)).status, 502);
});
test('odmowa i limit mają własne komunikaty', async () => {
  answer = ok([{ type: 'refusal', refusal: 'nie' }]);
  assert.equal((await (await send(q)).json()).code, 'refused');
  answer = bad(429, 'rate_limit_exceeded');
  assert.equal((await (await send(q)).json()).code, 'rate_limited');
  answer = bad(429, 'credit_balance_exhausted');
  assert.equal((await (await send(q)).json()).code, 'no_funds');
});
test('odrzuca uszkodzone i za duże zapytanie', async () => {
  const h = { origin: 'https://x.pl', 'x-kod': encodeURIComponent(env.KOD_RODZINY) };
  const go = body => handle(new Request('https://x.pl/api/ai', { method: 'POST', body, headers: h }), env);
  assert.equal((await go('{')).status, 400);
  assert.equal((await go('x'.repeat(6_000_000))).status, 413);
});
test('odrzuca złe dane wejściowe', () => {
  for (const b of [null, {}, { messages: [] }, { messages: [{ role: 'system', content: 'x' }] }, { messages: [{ role: 'user', content: [] }] }, { ...q, images: [{ type: 'image/gif', data: 'A' }] }])
    assert.equal(readInput(b), null);
});
