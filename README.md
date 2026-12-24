# Czy mogę to zjeść?

PWA, która pokazuje, czy danie pasuje do diety przy chorej wątrobie, nerkach i cukrzycy.

**To prototyp.** Oceny potraw i składników w `src/index.html` są robocze i nie zostały sprawdzone przez dietetyka. Aplikacja sprawdza tylko, czy limit jest wpisany. Nie przelicza jego wysokości.

## Jak to działa

- `src/index.html`: cały ekran, baza potraw i stałe reguły. Kolor zawsze liczą reguły, nigdy AI.
- `src/platform.js`: zapis profilu w przeglądarce, dyktowanie i połączenie z AI.
- `src/sw.js`: praca bez internetu.
- `netlify/functions/ai.mjs`: mały serwer `/api/ai`, który ukrywa klucz do Claude i wymaga kodu rodziny.
- `build.mjs`: składa folder `public/`.

## Uruchomienie

Windows: zainstaluj Node.js LTS z https://nodejs.org i kliknij dwukrotnie `start.bat`. Po pobraniu nowej wersji odśwież stronę klawiszem F5.

Z terminala:

    npm install
    npm test
    npm run dev

Podgląd działa pod adresem http://localhost:8787.

## Publikacja na Netlify

1. Netlify: Add new project, Import an existing project, GitHub, wybierz to repozytorium. Ustawienia są w `netlify.toml`.
2. Bez dalszych kroków działa wszystko oprócz AI.
3. Aby włączyć AI, dodaj w Project configuration, Environment variables: `KLUCZ_CLAUDE` (klucz z Claude Console) oraz `KOD_RODZINY` (co najmniej 12 znaków). Potem opublikuj stronę ponownie. W Claude Console ustaw limit wydatków.

Darmowy plan Netlify ma 300 kredytów miesięcznie, a jedna publikacja głównej gałęzi kosztuje 15. Poprawki zbieraj więc na osobnej gałęzi: jej podglądy są darmowe. Po wyczerpaniu kredytów strona jest wstrzymana.

Kluczy i danych pacjentów nigdy nie zapisuj w repozytorium. Lokalnie trzymaj klucze w `.env`, który jest pomijany przez git.
