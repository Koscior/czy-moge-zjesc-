import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PROFIL, PYTANIA, WYMYSLONE } from './pacjentka.mjs';

const load = () => new Function(['reguly', 'choroby', 'szukaj', 'leki', 'dziennik', 'odczyt'].map(f => readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8')).join('') + ';return{D,I,P,LIM,RANK,lim,J,judge,smaller,mix,limitOf,plus,num,names,times,near,salted,setCtx,parse,find,similar,sig,BAN,T,doses,mark,cleanTimes,icsFile,eaten,dayTotal,recent,weightNote,labsNote,mergeRead,readFields,WORD,setDay:x=>{today=x},ctx:()=>ctx,whyNotes,careList,readMeds}')();
const chora = () => { const m = load(); for (const l of m.LIM) m.lim[l[1]] = m.limitOf(l[1], PROFIL[l[0]]); m.setCtx(PROFIL); return m; };
const ask = (m, q) => { const p = m.parse(q); return p.d ? m.J(p.d).v : '?'; };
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
  for (const d of r.D) if (d.fix) { const v = r.judge(d.fix.x, 0, 0, 0, r.names(d.fix)).v; assert.ok(rank[v] <= rank[r.J(d).v] && v !== 'no', d.n); }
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

// Wymyślona osoba chora: oczekiwania zapisane przed zmianą kodu, w test/pacjentka.mjs.
for (const [q, w, why] of PYTANIA) test(`chora osoba pyta: ${q}`, () => { const v = ask(chora(), q); assert.ok(w.includes(v), `${v}, a ma być ${w.join(' lub ')}: ${why}`); });
for (const [n, ing, w, why] of WYMYSLONE) test(`wymyślona potrawa: ${n}`, () => {
  const m = chora(), x = m.mix(ing), v = m.judge(x.x, x.flag, 0, 0, m.names(x), n).v;
  assert.ok(!x.miss && w.includes(v), `${v}, a ma być ${w.join(' lub ')}: ${why}`);
});

const TPL = [n => n, n => `czy mogę zjeść ${n}?`, n => `Czy przy marskości wątroby i cukrzycy można jeść ${n}`, n => `czy ${n} jest dobre przy chorych nerkach`, n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').toUpperCase()];
test('każda nazwa z bazy jest rozpoznana w każdym rodzaju pytania', () => {
  for (const d of r.D) for (const k of [d.n, ...d.al]) for (const t of TPL) assert.equal(r.parse(t(k)).d?.n, d.n, t(k));
});
test('odmiana nie prowadzi do innej potrawy', () => {
  const s = new Map();
  for (const d of r.D) for (const k of d.keys) { const g = r.sig(k.split(' ')); assert.ok(!s.has(g) || s.get(g) === d, `${k}: ${s.get(g)?.n} i ${d.n}`); s.set(g, d); }
  for (const [q, n] of [['bigosu', 'Bigos'], ['schabowego', 'Kotlet schabowy'], ['jajek', 'Jajko gotowane'], ['kaszę gryczaną', 'Kasza gryczana'], ['śledzia', 'Śledź solony'], ['żurku', 'Żurek'], ['makowca', 'Makowiec']]) assert.equal(r.parse(q).d?.n, n, q);
});
test('nieznane słowo zawsze blokuje ocenę', () => {
  const m = chora();
  for (const d of m.D.filter(d => !m.BAN[d.flag])) for (const x of ['blablakiem', 'tajemniczym sosem', 'kawiorem']) assert.equal(ask(m, `${d.n} z ${x}`), '?', `${d.n} z ${x}`);
  for (const q of ['jogurt grecki', 'cola zero', 'kurczak w curry', 'dżem bez cukru', 'rosół z torebki', 'ryba', 'ryż lub ziemniaki', 'mydło', 'mleko sojowe']) assert.equal(ask(m, q), '?', q);
});
test('zakaz wygrywa, gdziekolwiek stoi', () => {
  const m = chora();
  for (const q of ['lody z likierem', 'wódka z colą', 'herbata z rumem', 'tatar z cebulą', 'kapusta z wódką', 'jabłko i karambola', 'szklanka wódy']) assert.equal(ask(m, q), 'no', q);
});
test('większa porcja i dołożona potrawa nigdy nie poprawiają oceny', () => {
  const m = chora(), D = m.D.filter(d => !d.flag);
  for (const d of D) {
    let last = 0;
    for (const f of [.25, .5, .75, 1, 1.25, 1.5, 2, 3, 5]) { const k = m.RANK[m.J(m.times(d, f)).v]; assert.ok(k >= last, d.n + ' x' + f); last = k; }
    for (const e of D) { const s = m.J({ n: '', items: [d, e], r: [...d.r, ...e.r], x: m.plus([d.x, e.x]) }).v; assert.ok(m.RANK[s] >= Math.max(m.RANK[m.J(d).v], m.RANK[m.J(e).v]), d.n + ' + ' + e.n); }
  }
});
test('ostrzejszy limit, wyższy potas i leki nigdy nie łagodzą oceny', () => {
  for (const k of ['sol', 'pot', 'cuk', 'bia']) { const a = load(), b = load(); b.lim[k] *= .7; for (const d of a.D) assert.ok(a.RANK[b.J(b.D.find(x => x.n === d.n)).v] >= a.RANK[a.J(d).v], k + ' ' + d.n); }
  for (const p of [{ potas: '5,3' }, { leki: 'Spironol 25' }, { leki: 'ramipril' }, { leki: 'Warfin' }, { fosfor: '5.1' }, { alergie: 'mleko, jajka' }]) { const a = load(), b = load(); b.setCtx(p); for (const d of a.D) assert.ok(a.RANK[b.J(b.D.find(x => x.n === d.n)).v] >= a.RANK[a.J(d).v], JSON.stringify(p) + d.n); }
});
test('zielone zawsze mieści się w progach, liczone niezależnie z przepisu', () => {
  const m = chora();
  for (const d of m.D) if (!d.flag && m.J(d).v === 'ok') {
    const s = i => d.r.reduce((a, [n, g]) => a + m.P[n][i] * g / 100, 0);
    assert.ok(s(0) * 2.5 / 1000 <= .75 + .001 && s(1) <= 200.1 && s(2) <= 22.6 && s(3) <= 15.5 && s(5) < 3, d.n);
  }
});
// Lista produktów o dużej ilości potasu według National Kidney Foundation: przy wysokim potasie nic z niej nie może być zielone.
test('zgodność z listą NKF: dużo potasu', () => {
  const m = chora();
  for (const n of ['Banan', 'Awokado', 'Melon', 'Kiwi', 'Pomarańcza', 'Suszone owoce', 'Suszone morele', 'Buraczki', 'Brokuły gotowane', 'Szpinak duszony', 'Ziemniaki gotowane', 'Ziemniaki pieczone', 'Frytki', 'Pomidor', 'Sok pomidorowy', 'Sok pomarańczowy', 'Soczewica', 'Bób', 'Mleko', 'Jogurt naturalny', 'Łosoś pieczony', 'Krem z dyni']) assert.notEqual(m.J(m.D.find(d => d.n === n)).v, 'ok', n);
});
test('zgodność z listą NKF: mało potasu', () => {
  const m = chora();
  for (const n of ['Jabłko', 'Borówki', 'Kalafior gotowany', 'Ogórek świeży', 'Ryż biały', 'Makaron gotowany', 'Kapusta pekińska', 'Maliny', 'Truskawki', 'Winogrona', 'Gruszka', 'Herbata bez cukru', 'Kawa']) { const k = m.J(m.D.find(d => d.n === n)).parts.find(p => p[0] === 'Nerki'); assert.equal(k[1], 'ok', n + ' ' + k[2]); }
});
test('ilości w pytaniu', () => {
  const g = q => r.parse(q).d.r.reduce((a, x) => a + x[1], 0);
  assert.equal(g('2 jajka'), 110); assert.equal(g('pół banana'), 60); assert.equal(g('0,5 banana'), 60); assert.equal(g('1/2 banana'), 60);
  assert.equal(Math.round(g('200 g ryżu')), 200); assert.equal(g('2 kromki chleba z masłem'), 80); assert.equal(Math.round(g('4 plasterki sera żółtego')), 80);
  assert.ok(r.parse('10 truskawek').note);
});
test('alergie: skład, nazwa, nieznane i brak alergii', () => {
  const m = load();
  m.setCtx({ alergie: 'orzechy, laktoza' }); assert.equal(ask(m, 'kutia'), 'no'); assert.equal(ask(m, 'jogurt naturalny'), 'no'); assert.equal(ask(m, 'jabłko'), 'ok');
  assert.deepEqual(m.setCtx({ alergie: 'truskawki' }).unk, []); assert.equal(ask(m, 'truskawki'), 'no');
  assert.deepEqual(m.setCtx({ alergie: 'lateks' }).unk, ['lateks']);
  const c = m.setCtx({ alergie: 'brak znanych alergii' }); assert.deepEqual([c.alg, c.unk], [[], []]);
});
test('stary zapis własnej potrawy z usuniętym składnikiem nie udaje pełnego składu', () => {
  assert.equal(r.mix(['ryż', 'orzechy lub mak']).miss, true); assert.equal(r.mix({ 'ryż': 1 }).miss, false);
});

test('leki: pora, spóźnienie, północ i odhaczanie', () => {
  const at = (d, h, m = 0) => new Date(2026, 11, d, h, m), st = (t, log, now) => r.doses(t, log, now).map(d => `${d.day} ${d.t} ${d.state}`), T2 = ['08:00', '22:00'];
  assert.deepEqual(st(T2, { '2026-12-23': { '22:00': '22:05' } }, at(24, 6, 30)), ['2026-12-24 08:00 next', '2026-12-24 22:00 next']);
  assert.equal(st(['08:00'], {}, at(24, 7, 0))[0], '2026-12-24 08:00 due');
  assert.equal(st(['08:00'], {}, at(24, 9, 59))[0], '2026-12-24 08:00 due');
  assert.equal(st(['08:00'], {}, at(24, 10, 0))[0], '2026-12-24 08:00 late');
  assert.equal(st(T2, {}, at(25, 0, 30))[0], '2026-12-24 22:00 late');
  assert.equal(st(T2, {}, at(25, 5, 0))[0], '2026-12-25 08:00 next');
  let log = r.mark({}, '2026-12-24', '08:00', '08:12', at(24, 8, 12)); assert.equal(st(['08:00'], log, at(24, 12))[0], '2026-12-24 08:00 done');
  assert.equal(st(['08:00'], log, at(25, 8, 5))[0], '2026-12-25 08:00 due');
  log = r.mark(log, '2026-12-24', '08:00', '', at(24, 8, 13)); assert.equal(st(['08:00'], log, at(24, 8, 14))[0], '2026-12-24 08:00 due');
  assert.deepEqual(Object.keys(r.mark({ '2026-12-01': {}, '2026-12-20': {} }, '2026-12-24', '08:00', '08:00', at(24, 8))), ['2026-12-20', '2026-12-24']);
});
test('leki: godziny i plik kalendarza', () => {
  assert.deepEqual(r.cleanTimes(['20:00', '8', '8.00', '25:00', '', 'x']), ['08:00', '20:00']);
  const f = r.icsFile(['08:00', '20:00'], new Date(2026, 11, 24)); assert.equal(f.match(/BEGIN:VEVENT/g).length, 2); assert.ok(f.includes('DTSTART:20261224T080000\r\n') && f.includes('RRULE:FREQ=DAILY') && f.includes('TRIGGER:PT0M'));
});

test('licznik dnia: suma, nieznany skład i zaostrzenie oceny', () => {
  const m = load(), g = n => m.D.find(d => d.n === n), now = new Date(2026, 11, 24, 9, 5), l = [m.eaten(g('Jajko gotowane'), now), m.eaten(m.times(g('Banan'), 2), now), m.eaten(g('Alkohol'), now), m.eaten({ n: 'coś', un: 1, r: [], x: {} }, now)], t = m.dayTotal(l);
  assert.equal(l[0].t, '09:05'); assert.ok(Math.abs(t.x.pot - (g('Jajko gotowane').x.pot + 2 * g('Banan').x.pot)) < .1); assert.deepEqual(t.unknown, ['Alkohol', 'Coś']);
  assert.equal(v('Jajko gotowane', m), 'ok'); m.setDay({ sol: 4.95, pot: 0 }); assert.equal(v('Jajko gotowane', m), 'mid'); assert.equal(v('Jabłko', m), 'ok'); assert.equal(v('Woda', m), 'ok'); assert.equal(v('Bigos', m), 'no');
  for (const day of [{ sol: 3, pot: 1500 }, { sol: 9, pot: 9000 }]) for (const d of r.D) { m.setDay(day); const a = m.J(g(d.n)).v; assert.ok(m.RANK[a] >= m.RANK[r.J(d).v], d.n); }
});
test('waga: szybkie zmiany i zwykłe wahania', () => {
  const w = o => r.weightNote(o).level;
  assert.equal(w({ '2026-12-20': 68, '2026-12-24': 70 }), 'up');
  assert.equal(w({ '2026-12-19': 69.5, '2026-12-21': 68, '2026-12-24': 70.1 }), 'up');
  assert.equal(w({ '2026-12-20': 68, '2026-12-24': 69.5 }), '');
  assert.equal(w({ '2026-12-20': 70, '2026-12-23': 68 }), 'down');
  assert.equal(w({ '2026-12-17': 70, '2026-12-24': 67.5 }), '');
  assert.equal(w({ '2026-12-01': 60, '2026-12-24': 70 }), '');
  assert.equal(w({ '2026-12-30': 68, '2027-01-02': 70.5 }), 'up');
  assert.equal(w({ '2026-12-24': 70 }), '');
  assert.deepEqual(Object.keys(r.recent({ '2026-11-01': 1, '2026-12-24': 2, '2026-12-01': 3 }, new Date(2026, 11, 24))), ['2026-12-01', '2026-12-24']);
});

test('przypomnienie o starych wynikach badań', () => {
  const r = load(), now = new Date(2026, 11, 25, 9), f = (p, s) => r.labsNote(p, now, s);
  assert.equal(f({}), '');
  assert.equal(f({ databadan: '2020-01-01' }), '');
  assert.match(f({ potas: '5,1' }), /Dopisz datę/);
  assert.equal(f({ potas: '5,1', databadan: '2026-09-26' }), '');
  assert.match(f({ potas: '5,1', databadan: '2026-09-25' }), /91 dni/);
  assert.match(f({ potas: '5,1', databadan: '2027-01-02' }), /z przyszłości/);
  assert.equal(f({ potas: '5,1', databadan: '2026-01-01' }, '2027-01-08'), '');
  assert.match(f({ potas: '5,1', databadan: '2026-01-01' }, '2026-12-25'), /nieaktualne/);
});

test('dane ze zdjęć: przeliczanie, łączenie i daty', () => {
  const r = load(), F = [['l_sol', '', 'n'], ['l_bia', '', 'n'], ['l_pot', '', 'n'], ['l_cuk', '', 'n'], ['leki', '', 'a'], ['watroba', '', ['Nie wiem', 'Marskość']], ['potas', '', 'n'], ['kreatynina', '', 'n'], ['egfr', '', 'n'], ['waga', '', 'n']];
  const go = (list, w) => { const x = r.readFields(r.mergeRead(list), F, w); return { ...x, v: Object.fromEntries(x.set.map(q => [q[0], q[1]])), h: Object.fromEntries(x.set.map(q => [q[0], q[2]])) }; };
  let x = go([{ liczby: { l_sod: { w: '2', j: 'g' }, l_bia: { w: '1,2', j: 'g/kg' }, l_pot: { w: '2', j: 'g' }, l_cuk: { w: '4', j: 'WW' }, kreatynina: { w: '168', j: 'µmol/l' }, waga: { w: '68', j: 'kg' } }, wybor: { watroba: 'Marskość' }, pory: ['rano', 'Wieczór', '13:30'] }]);
  assert.deepEqual(x.v, { l_sol: '5', l_bia: '82', l_pot: '2000', l_cuk: '40', watroba: 'Marskość', kreatynina: '1,9', waga: '68' });
  assert.match(x.h.l_sol, /sód 2 g/); assert.match(x.h.l_bia, /68 kg/);
  assert.deepEqual(x.times, ['08:00', '13:30', '20:00']);
  assert.equal(go([{ liczby: { l_sod: { w: '2000', j: 'mg' } } }]).v.l_sol, '5');
  assert.equal(go([{ liczby: { l_sod: { w: '2', j: 'g' }, l_sol: { w: '6', j: 'g' } } }]).v.l_sol, '6');
  assert.equal(go([{ liczby: { l_sod: { w: '2', j: '' } } }]).v.l_sol, undefined, 'bez jednostki nie zgadujemy');
  assert.equal(go([{ liczby: { l_bia: { w: '1,2', j: 'g/kg' } } }]).v.l_bia, undefined, 'bez wagi nie zgadujemy');
  assert.equal(go([{ liczby: { l_bia: { w: '1,2', j: 'g/kg mc.' } } }], '70').v.l_bia, '84');
  x = go([{ data: '2026-12-20', liczby: { potas: { w: '5,6', j: 'mmol/l' } }, tekst: { leki: 'Spironol 50 mg' } }, { liczby: { potas: { w: '4,1', j: 'mmol/l', d: '2026-06-10' }, egfr: { w: '40', j: '', d: '2026-06-10' } }, tekst: { leki: 'Spironol 50 mg' }, nieczytelne: ['sód'] }]);
  assert.equal(x.v.potas, '5,6'); assert.equal(x.v.databadan, '2026-12-20'); assert.equal(x.v.leki, 'Spironol 50 mg');
  assert.match(x.h.egfr, /10\.06\.2026/); assert.deepEqual(x.bad, ['sód']);
  assert.deepEqual(go([null, {}, { liczby: { potas: null, egfr: 'x' }, wybor: null, pory: 'rano' }]).set, []);
});

// Choroby i leki naraz
const LEKI = { k: 'Spironol 50 mg', k2: 'Prograf 1 mg', war: 'Warfin 3 mg', gre: 'Simvasterol 20', nab: 'Nolicin 400 mg', tar: 'Euthyrox 50', kos: 'Alendronat 70', fer: 'żelazo', lin: 'linezolid', lit: 'węglan litu', moc: 'Furosemidum 40', ins: 'NovoRapid', su: 'Diaprel MR', aka: 'Glucobay 50' };
const CHOROBY = [{}, { watroba: 'Stłuszczenie' }, { watroba: 'Marskość', wodobrzusze: 'Tak' }, { egfr: '45' }, { egfr: '22' }, { dializy: 'Tak' }, { cukrzyca: 'Typ 2', insulina: 'Tak' }, { watroba: 'Marskość', encefalopatia: 'Tak', egfr: '28', cukrzyca: 'Typ 2', potas: '5,4', fosfor: '5' }, { watroba: 'Marskość', dializy: 'Tak', insulina: 'Tak' }];
const with_ = p => { const m = load(); m.setCtx(p); return m; };
test('dołożona choroba lub lek nigdy nie łagodzi oceny, także całego posiłku', () => {
  const meal = (m, a, b) => { const [x, y] = [a, b].map(n => m.D.find(d => d.n === n)); return m.J({ n: '', items: [x, y], r: [...x.r, ...y.r], x: m.plus([x.x, y.x]) }).v; };
  const names = r.D.filter(d => !d.flag).map(d => d.n);
  for (const c of CHOROBY) { const a = with_(c);
    for (const l of [...Object.values(LEKI), Object.values(LEKI).join('\n')]) { const b = with_({ ...c, leki: l });
      for (const d of r.D) { assert.ok(r.RANK[v(d.n, b)] >= r.RANK[v(d.n, a)], JSON.stringify(c) + l + d.n); assert.ok(r.RANK[v(d.n, a)] >= r.RANK[v(d.n)], JSON.stringify(c) + d.n); }
      for (let i = 1; i < names.length; i += 7) assert.ok(r.RANK[meal(b, names[i], names[i - 1])] >= Math.max(r.RANK[v(names[i], b)], r.RANK[v(names[i - 1], b)])); } }
});
test('każdy lek trafia do swojej zasady, a nieznany jest wymieniony', () => {
  for (const [id, l] of Object.entries(LEKI)) assert.ok(with_({ leki: l }).ctx().med[id.replace('2', '')], l);
  const c = with_({ leki: 'Spironol 50 mg, 1 tabletka rano\nmetformina 500, dwa razy dziennie; Propranolol (wieczorem)\ninsulina Lantus' }).ctx();
  assert.deepEqual([c.munk, Object.keys(c.med), c.med.k], [['metformina', 'propranolol'], ['k', 'ins'], ['spironol']]);
  assert.deepEqual(with_({ leki: 'brak' }).ctx().munk, []);
  for (const l of ['Januvia sitagliptyna', 'empagliflozyna', 'pioglitazon', 'pantoprazol', 'laktuloza', 'propranolol', 'metformina', 'ursofalk', 'ryfaksymina', 'karwedilol', 'acard', 'amlodypina', 'allopurynol']) assert.deepEqual(Object.keys(with_({ leki: l }).ctx().med), [], l);
});
test('grejpfrut: lekarz, a przy statynie, warfarynie i takrolimusie nie', () => {
  assert.equal(v('Grejpfrut', with_({ leki: 'metformina' })), 'ask');
  for (const l of ['Simvasterol', 'Warfin', 'takrolimus', 'amiodaron']) { const m = with_({ leki: l }), p = m.J(m.D.find(d => d.n === 'Grejpfrut')); assert.equal(p.v, 'no', l); assert.match(p.parts[0][2], new RegExp(l, 'i')); }
});
test('linezolid i dojrzały ser, warfaryna i sałata', () => {
  assert.equal(v('Ser żółty', with_({ leki: 'linezolid' })), 'no'); assert.equal(v('Jajko gotowane', with_({ leki: 'linezolid' })), 'ok');
  const n = r.D.find(d => d.r?.some(([x]) => x === 'sałata')).n; assert.notEqual(v(n, with_({ leki: 'Sintrom' })), 'ok');
});
test('potas ostrzej przy eGFR poniżej 30 i dializach, z podanym powodem', () => {
  for (const [c, w] of [[{ egfr: '22' }, 'eGFR'], [{ dializy: 'Tak' }, 'dializy'], [{ potas: '5,4' }, '5,4'], [{ leki: 'ramipril' }, 'ramipril']]) { const m = with_(c), p = m.J(m.D.find(d => d.n === 'Banan')); assert.equal(p.v, 'no'); assert.ok(p.parts.find(x => x[0] === 'Nerki')[2].includes(w), w); }
  assert.equal(v('Banan', with_({ egfr: '45' })), 'mid');
});
test('wyjaśnienie pokazuje spór wątroby i nerek o białko oraz odstęp od leku', () => {
  const why = (p, n) => { const m = with_(p), d = m.D.find(d => d.n === n); return m.whyNotes(d, m.J(d)).join(' '); }, k = 'Gotowana pierś z kurczaka';
  assert.match(why({ watroba: 'Marskość', egfr: '38' }, k), /limit od lekarza/); assert.doesNotMatch(why({ watroba: 'Marskość' }, k), /nadmiar/); assert.doesNotMatch(why({ egfr: '38' }, k), /nadmiar/);
  assert.match(why({ watroba: 'Marskość', dializy: 'Tak' }, k), /dializach/); assert.match(why({ leki: 'Nolicin' }, 'Mleko'), /2 godziny/); assert.doesNotMatch(why({ leki: 'Nolicin' }, 'Jabłko'), /godziny/);
  assert.match(why({}, 'Banan'), /najostrzejsza/); assert.equal(why({}, 'Alkohol'), '');
  assert.match(why({ insulina: 'Tak', leki: 'akarboza' }, 'Herbata z cukrem'), /glukoza z apteki/);
});
test('karta zasad zbiera choroby i leki, a przy pustym profilu jest pusta', () => {
  assert.deepEqual(with_({}).careList({}), []);
  const p = { watroba: 'Marskość', wodobrzusze: 'Tak', egfr: '38', insulina: 'Tak', waga: '68', leki: 'Spironol, Euthyrox, metformina' }, t = JSON.stringify(with_(p).careList(p));
  for (const w of [/obie choroby/, /1,0 g na kilogram/, /przekąskę przed snem/, /spironol/i, /na czczo/, /metformina/, /sok pomarańczowy/]) assert.match(t, w);
});
test('zioła i lek w pytaniu: zapisany lek nie blokuje, niezapisany prosi o dopisanie', () => {
  const m = with_({ leki: 'Simvasterol' }); assert.equal(ask(m, 'czy mogę jabłko przy simvasterolu'), 'ok'); assert.ok(load().parse('jabłko przy simvasterolu').note);
});
