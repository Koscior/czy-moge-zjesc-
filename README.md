# Czy mogę to zjeść?

PWA, która pokazuje, czy danie pasuje do diety przy chorej wątrobie, nerkach i cukrzycy.

**To prototyp.** Przepisy, porcje i progi są robocze i nie zostały sprawdzone przez dietetyka.

## Jak to działa

- `src/index.html`: cały ekran.
- `src/reguly.js`: skład produktów, przepisy na porcje i stałe reguły. Kolor zawsze liczą reguły, nigdy AI.
- `src/platform.js`: zapis profilu w przeglądarce, dyktowanie i połączenie z AI.
- `src/sw.js`: praca bez internetu.
- `netlify/functions/ai.mjs`: mały serwer `/api/ai`, który ukrywa klucz do Claude i wymaga kodu rodziny.
- `build.mjs`: składa folder `public/`.

## Skąd bierze się kolor

Dla każdej porcji aplikacja sumuje sól, potas, węglowodany, tłuszcz i białko składników (dane USDA SR28), a potem porównuje je z limitami z profilu:

| | można | mało lub po zmianie | nie |
|---|---|---|---|
| sól, potas (limit na dobę) | do 15% | do 30% | powyżej 30% |
| węglowodany (limit na posiłek) | do 50% | do 100% | powyżej 100% |
| białko (limit na dobę) | do 45% | powyżej 45% | nigdy samo |
| cukier dodany | poniżej 3 g | poniżej 10 g | od 10 g |
| tłuszcz | do 15 g | powyżej 15 g | nigdy sam |

Progi są w `T`, `FAT` i `SUGAR` w `src/reguly.js`. Bez podanego limitu odpowiedź brzmi „Zapytaj lekarza”. Aplikacja nie sumuje całego dnia i nie uwzględnia wyników badań ani leków.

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
