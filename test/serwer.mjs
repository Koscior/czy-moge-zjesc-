// Lokalny podgląd: pliki z public/ razem z nagłówkami z _headers oraz funkcja /api/ai.
import { createServer } from 'node:http';
import { exec } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { handle } from '../netlify/functions/ai.mjs';
import { memoryStore } from './licznik.mjs';

if (existsSync('.env')) process.loadEnvFile('.env');
const store = memoryStore();
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', webmanifest: 'application/manifest+json', png: 'image/png', woff2: 'font/woff2' };
const common = Object.fromEntries(readFileSync('public/_headers', 'utf8').split('/sw.js')[0].split('\n').filter(l => l.startsWith('  ')).map(l => { const i = l.indexOf(':'); return [l.slice(2, i), l.slice(i + 2)]; }));
createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://x');
  if (pathname === '/api/ai') {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const r = await handle(new Request('http://' + req.headers.host + req.url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }), process.env, store);
    res.writeHead(r.status, Object.fromEntries(r.headers));
    return res.end(await r.text());
  }
  const file = 'public' + (pathname === '/' ? '/index.html' : pathname);
  if (pathname.includes('..') || pathname === '/_headers' || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { ...common, 'content-type': TYPES[file.split('.').pop()] });
  res.end(readFileSync(file));
}).on('error', e => {
  console.error(e.code === 'EADDRINUSE' ? 'Port 8787 jest zajęty. Strona pewnie już działa w innym oknie: http://localhost:8787' : e);
  process.exit(1);
}).listen(8787, 'localhost', () => {
  console.log('http://localhost:8787');
  if (process.argv.includes('--otworz') && process.platform === 'win32') exec('start "" http://localhost:8787');
});
