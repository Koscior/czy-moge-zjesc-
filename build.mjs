// Składa folder public/ z plików w src/. Bez bundlera: jeden ekran, jeden skrypt, jeden plik offline.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const out = (f, s) => writeFileSync(new URL('public/' + f, import.meta.url), s);
rmSync(new URL('public', import.meta.url), { recursive: true, force: true });
mkdirSync(new URL('public', import.meta.url));

let html = read('src/index.html');
const swap = (from, to) => {
  if (html.split(from).length !== 2) throw new Error('Nie znaleziono dokładnie jednego miejsca: ' + from.slice(0, 60));
  html = html.replace(from, () => to);
};

const script = html.slice(html.indexOf('<script>{') + 8, html.lastIndexOf('</script>'));
swap('<script>' + script + '</script>', '<script src="/app.js"></script>');
swap('<script>\n/*REGULY*/\n</script>', '<script src="/reguly.js"></script>');
swap(html.match(/<meta name="claude:search"[^>]*>/)[0], '<meta name="description" content="Sprawdź, czy danie pasuje do diety przy chorej wątrobie, nerkach i cukrzycy. Prototyp z przykładowymi ocenami.">\n<meta name="robots" content="noindex">');
swap(html.match(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/)[0], `<meta name="theme-color" content="#7d1844">
<link rel="manifest" href="/manifest.webmanifest"><link rel="icon" href="/ikona-192.png"><link rel="apple-touch-icon" href="/ikona-180.png">
<script src="/platform.js"></script>`);
swap('<style>\n:root{', `<style>
@font-face{font-family:Figtree;src:url(/figtree-ext.woff2) format("woff2");font-weight:300 900;font-display:swap;unicode-range:U+0100-02BA,U+1E00-1E9F,U+20A0-20C0}
@font-face{font-family:Figtree;src:url(/figtree.woff2) format("woff2");font-weight:300 900;font-display:swap;unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2122,U+2190-2193}
html:not(.ai) :is([data-go=chat],.ai-only,#f .pick){display:none}html:not(.ai) nav{grid-template-columns:repeat(3,minmax(0,1fr))}
:root{`);
swap('<div class="note"><h3>Najłatwiej: dodaj zdjęcia</h3>', '<div class="note ai-only" id="photos"><h3 tabindex="-1">Najłatwiej: dodaj zdjęcia</h3>');
swap('<form id="pf"></form></section>', `<form id="pf"></form>
<p class="small">Profil jest zapisany tylko w tej przeglądarce. Zniknie po wyczyszczeniu jej danych. Czat wysyła treść profilu do OpenAI, a zdjęcia i nazwy nieznanych potraw też tam trafiają. Bez kodu rodziny nic nie jest wysyłane.</p>
<form id="kodf" class="note"><h3>Dodawanie zdjęć i czat</h3><p>Wpisz kod rodziny, a włączysz dodawanie zdjęć wyników, rozpoznawanie potraw ze zdjęcia i czat.</p><label for="kod">Kod rodziny</label><input id="kod" type="password" autocomplete="off" maxlength="80"><div class="row"><button>Zapisz kod</button></div><p id="kodst" role="status"></p></form></section>`);
swap('<div id="histbox" hidden>', '<button type="button" id="install" hidden>Zainstaluj na telefonie</button><div id="histbox" hidden>');
out('index.html', html);
out('app.js', script);
out('reguly.js', read('src/reguly.js') + read('src/szukaj.js') + read('src/leki.js') + read('src/dziennik.js'));
out('platform.js', read('src/platform.js'));
out('manifest.webmanifest', JSON.stringify({
  id: '/', name: 'Czy mogę to zjeść?', short_name: 'Mogę zjeść?', lang: 'pl', start_url: '/', scope: '/', display: 'standalone',
  background_color: '#7d1844', theme_color: '#7d1844',
  icons: [
    { src: '/ikona-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/ikona-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/ikona-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 1));
for (const f of ['ikona-180.png', 'ikona-192.png', 'ikona-512.png', 'figtree.woff2', 'figtree-ext.woff2'])
  cpSync(new URL('src/' + f, import.meta.url), new URL('public/' + f, import.meta.url));
out('_headers', `/*
  Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Robots-Tag: noindex
/sw.js
  Cache-Control: no-cache
`);

const files = ['/', '/reguly.js', '/app.js', '/platform.js', '/manifest.webmanifest', '/figtree.woff2', '/figtree-ext.woff2', '/ikona-180.png', '/ikona-192.png', '/ikona-512.png'];
const hash = createHash('sha256');
for (const f of files) hash.update(readFileSync(new URL('public' + (f === '/' ? '/index.html' : f), import.meta.url)));
out('sw.js', read('src/sw.js').replace('__WERSJA__', hash.digest('hex').slice(0, 12)).replace('__PLIKI__', JSON.stringify(files)));
console.log('Gotowe: public/');
