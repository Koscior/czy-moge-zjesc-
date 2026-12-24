import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = () => new Function(readFileSync(new URL('../src/reguly.js', import.meta.url), 'utf8') + ';return{D,I,M:SAMPLE,lim,J,judge,smaller,mix,limitOf,plus,num}')();
const r = load(), dish = n => r.D.find(d => d.n === n), v = (n, m = r) => m.J(m.D.find(d => d.n === n)).v;

test('przykładowe limity dają oczekiwane odpowiedzi', () => {
  for (const [n, w] of Object.entries({ 'Śledź solony': 'no', 'Bigos': 'no', 'Cola': 'no', 'Kompot z suszu': 'no', 'Alkohol': 'no', 'Karp smażony': 'mid', 'Banan': 'mid', 'Ziemniaki gotowane': 'mid', 'Jajko gotowane': 'ok', 'Ryba pieczona z ziołami': 'ok', 'Jabłko': 'ok' }))
    assert.equal(v(n), w, n);
});
test('niższy limit zaostrza ocenę, a wyższy ją łagodzi', () => {
  const m = load();
  m.lim.pot = 1200; assert.equal(v('Banan', m), 'no');
  m.lim.pot = 3000; m.lim.cuk = 60; assert.equal(v('Banan', m), 'ok');
  m.lim.bia = 50; assert.equal(v('Gotowana pierś z kurczaka', m), 'mid');
});
test('brak limitu nigdy nie daje zielonego', () => {
  for (const k of ['sol', 'pot', 'cuk', 'bia']) {
    const m = load(); m.lim[k] = 0;
    for (const d of m.D) assert.notEqual(m.J(d).v, 'ok', k + ' ' + d.n);
    assert.equal(v('Alkohol', m), 'no');
  }
});
test('poprawka i mniejsza porcja nigdy nie są gorsze', () => {
  const rank = { ok: 0, mid: 1, no: 2 };
  for (const d of r.D) if (d.fix) assert.ok(rank[r.judge(d.fix.x).v] <= rank[r.J(d).v] && r.judge(d.fix.x).v !== 'no', d.n);
  assert.equal(r.smaller(dish('Banan')), 'połowę');
  assert.equal(r.smaller(dish('Cola')), '');
});
test('grejpfrut odsyła do lekarza przy każdych limitach', () => {
  assert.equal(v('Grejpfrut'), 'ask');
});
test('zamienniki istnieją', () => {
  const norm = s => s.toLowerCase();
  for (const d of r.D) for (const a of d.alt) assert.ok(r.D.some(x => [x.n, ...x.al].some(k => norm(k).split(' ').includes(a))), d.n + ': ' + a);
});
test('nazwy potraw się nie powtarzają', () => {
  const all = r.D.flatMap(d => [...new Set([d.n, ...d.al].map(s => s.toLowerCase()))]);
  assert.deepEqual(all.filter((x, i) => all.indexOf(x) !== i), []);
});
test('limity: spacje, przecinki i pomyłki w jednostce', () => {
  assert.equal(r.limitOf('pot', '2 000'), 2000);
  assert.equal(r.limitOf('sol', '4,5 g'), 4.5);
  assert.equal(r.limitOf('sol', '2000'), 0);
  assert.equal(r.limitOf('pot', '2.0'), 0);
  assert.equal(r.limitOf('bia', ''), 0);
});
test('składniki spoza bazy są sumowane, a zakazane wygrywają', () => {
  const pizza = r.mix(['ciasto na pizzę', 'ser żółty', 'koncentrat lub sos pomidorowy']);
  assert.equal(r.judge(pizza.x, pizza.flag).v, 'no');
  const w = r.mix(['ryż', 'alkohol']); assert.equal(r.judge(w.x, w.flag).v, 'no');
  const u = r.mix(['ryż']); assert.equal(r.judge(u.x, u.flag, true).v, 'ask');
});
