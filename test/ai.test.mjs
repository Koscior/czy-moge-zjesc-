import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { handle, readInput } from '../netlify/functions/ai.mjs';

let answer = { status: 200, stop: 'end_turn' }, seen;
const api = createServer((req, res) => {
  let b = ''; req.on('data', d => b += d); req.on('end', () => {
    seen = JSON.parse(b);
    res.writeHead(answer.status, { 'content-type': 'application/json' });
    res.end(JSON.stringify(answer.status === 200
      ? { id: 'm', type: 'message', role: 'assistant', model: seen.model, content: [{ type: 'thinking', thinking: '', signature: 'x' }, { type: 'text', text: 'Koperek.' }], stop_reason: answer.stop, usage: {} }
      : { type: 'error', error: { type: 'x', message: 'x' } }));
  });
});
await new Promise(r => api.listen(0, r));
test.after(() => api.close());

const env = { KLUCZ_CLAUDE: 'test', KOD_RODZINY: 'żółty-karp-na-stole', CLAUDE_URL: `http://127.0.0.1:${api.address().port}` };
const send = (body, { kod = env.KOD_RODZINY, origin = 'https://x.pl', e = env } = {}) => {
  const b = JSON.stringify(body);
  return handle(new Request('https://x.pl/api/ai', { method: 'POST', body: b, headers: { origin, 'x-kod': encodeURIComponent(kod) } }), e);
};
const q = { messages: [{ role: 'user', content: 'Czym doprawić zupę?' }] };

test('odpowiada na pytanie i pomija bloki myślenia', async () => {
  answer = { status: 200, stop: 'end_turn' };
  const r = await send(q);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { text: 'Koperek.', truncated: false });
});
test('zdjęcie trafia przed tekstem', async () => {
  await send({ ...q, images: [{ type: 'image/jpeg', data: 'AAAA' }] });
  assert.deepEqual(seen.messages[0].content.map(c => c.type), ['image', 'text']);
});
test('zły kod, brak kodu i obca strona są odrzucane', async () => {
  assert.equal((await send(q, { kod: 'zly' })).status, 401);
  assert.equal((await send(q, { kod: '' })).status, 401);
  assert.equal((await send(q, { origin: 'https://inna.pl' })).status, 403);
});
test('bez klucza lub z krótkim kodem AI jest wyłączone', async () => {
  assert.equal((await send(q, { e: { ...env, KLUCZ_CLAUDE: '' } })).status, 503);
  assert.equal((await send(q, { kod: '1234', e: { ...env, KOD_RODZINY: '1234' } })).status, 503);
});
test('odmowa i limit mają własne komunikaty', async () => {
  answer = { status: 200, stop: 'refusal' };
  assert.equal((await (await send(q)).json()).code, 'refused');
  answer = { status: 429 };
  assert.equal((await (await send(q)).json()).code, 'rate_limited');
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
