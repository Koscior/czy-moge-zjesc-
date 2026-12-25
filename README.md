# Czy mogę to zjeść?

PWA, która pokazuje, czy danie pasuje do diety przy chorej wątrobie, nerkach i cukrzycy.

Przepisy, porcje i progi sprawdził dietetyk (informacja od właściciela z 25 grudnia 2026). Po każdej ich zmianie potrzebne jest ponowne sprawdzenie. Limity każda osoba wpisuje sama, według zaleceń lekarza. Bez limitów większość odpowiedzi to „Zapytaj lekarza”.

## Jak to działa

- `src/index.html`: cały ekran.
- `src/reguly.js`: skład produktów, przepisy na porcje i stałe reguły. Kolor zawsze liczą reguły, nigdy AI.
- `src/szukaj.js`: rozumienie pytania: odmiana, ilości, całe posiłki, „bez soli”.
- `src/odczyt.js`: przeliczanie i łączenie danych, które AI przepisało ze zdjęć.
- `src/leki.js`: przypominajka „Czy leki są wzięte?” i plik do kalendarza.
- `test/pytania-ai.mjs`: trudne pytania do czatu na prawdziwym AI, uruchamiane ręcznie po zmianie modelu lub zasad.
- `src/dziennik.js`: licznik dnia i dzienniczek wagi.
- `src/platform.js`: zapis profilu w przeglądarce, dyktowanie i połączenie z AI.
- `src/sw.js`: praca bez internetu.
- `netlify/functions/ai.mjs`: mały serwer `/api/ai`, który ukrywa klucz do OpenAI, wymaga kodu rodziny i pilnuje dziennego limitu zapytań.
- `build.mjs`: składa folder `public/`.

## Skąd bierze się kolor

Dla każdej porcji aplikacja sumuje sól, potas, węglowodany, tłuszcz i białko składników (dane USDA SR28), a potem porównuje je z limitami z profilu:

| jedna potrawa | można | mało lub po zmianie | nie | skąd |
|---|---|---|---|---|
| sól (limit na dobę) | do 15% | do 30% | powyżej 30% | FDA: do 5% to mało, od 20% dużo w porcji |
| potas (limit na dobę) | do 15% | do 30% | powyżej 30% | jak wyżej |
| potas, gdy wynik ponad 5,0 mmol/l albo leki go podnoszą | do 10% | do 20% | powyżej 20% | NKF: od 200 mg w porcji to dużo |
| węglowodany (limit na posiłek) | do 50% | do 100% | powyżej 100% | wartość robocza |
| białko (limit na dobę) | do 45% | powyżej 45% | nigdy samo | EASL: nie ograniczać białka przy marskości |
| szybki cukier (dodany lub z soku) | poniżej 3 g | poniżej 10 g | od 10 g | ADA: słodkie napoje i soki zastąpić wodą, liczby robocze |
| tłuszcz | do 15 g | powyżej 15 g | nigdy sam | wartość robocza |

Dokładne granice procentowe są robocze. Zalecenia podają limity na dobę i to, co uznać za dużo w porcji, ale nie podają gotowych progów dla aplikacji.

- **Cały posiłek** („schabowy z ziemniakami i mizerią”): części są sumowane. Sól i potas do 35% można, powyżej 50% nie (przy wysokim potasie 25% i 40%). Całość nigdy nie dostaje lepszej oceny niż jej najgorsza część.
- **Zawsze „nie”**: alkohol, surowe mięso, ryby i jajka, karambola, sól potasowa, niepewne grzyby, składnik z listy alergii.
- **Zawsze „zapytaj lekarza”**: grejpfrut, zioła i suplementy, piwo bezalkoholowe, brak limitu w profilu, nieznany składnik.
- **Najwyżej „mało”**: kiełbasa, wędlina, boczek, pasztet, ser topiony i cola (dodane fosforany), szpinak, brokuły i kapusta przy warfarynie, ponad 200 mg fosforu przy wyniku powyżej 4,5 mg/dl.
- **Nieznane słowo o jedzeniu blokuje ocenę.** Aplikacja pyta o składniki, zamiast zgadywać.
- Warzywa w zupach, sosach i pieczone liczymy jak surowe, bo potas nie ucieka z odlaną wodą.

Progi są w `T`, `FAT`, `SUGAR` i `PHOS` w `src/reguly.js`, a rozumienie pytań w `src/szukaj.js`. Aplikacja nie liczy płynów.

Źródła: [KDIGO 2024](https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf) (sól poniżej 5 g, białko 0,8 g/kg, przy skłonności do wysokiego potasu mniej żywności przetworzonej), [EASL, żywienie w chorobach wątroby](https://pmc.ncbi.nlm.nih.gov/articles/PMC6657019) (białko co najmniej 1,2 g/kg, około 5 g soli przy wodobrzuszu), [BSG/BASL, wodobrzusze](https://pmc.ncbi.nlm.nih.gov/articles/PMC7788190) (sól 5 do 6,5 g, ograniczenie płynów tylko przy sodzie poniżej 125), [NKF, potas](https://www.kidney.org/kidney-topics/potassium-your-ckd-diet), [FDA, etykiety](https://www.fda.gov/food/nutrition-facts-label/how-understand-and-use-nutrition-facts-label), [ADA 2026](https://education.weitzmaninstitute.org/sites/default/files/course/2025-12/Facilitating%20Positive%20Health%20Behaviors%20and%20Well-being%20to%20Improve%20Health%20Outcomes%20-%20Standards%20of%20Care%20in%20Diabetes-2026.pdf), [USDA, potas w ziemniakach](https://www.ars.usda.gov/news-events/news/research-news/2008/potassium-and-potato-preparation/).

## Testy na wymyślonej osobie

`test/pacjentka.mjs` opisuje fikcyjną osobę (72 lata, marskość z wodobrzuszem, eGFR 38, cukrzyca z insuliną, potas 5,3, spironolakton, uczulenie na orzechy), pytania i wymyślone potrawy z oczekiwanymi ocenami. Potwierdzają zgodność z zapisanymi regułami, a nie to, że reguły są dobre dla konkretnej osoby. To może ocenić tylko lekarz lub dietetyk.

## Przypominajka o lekach

Godziny ustawia się w profilu. Na ekranie głównym aplikacja pyta, czy leki są wzięte, od godziny przed porą do odhaczenia. Potem przypomnienie znika, a zapis z przyciskiem „Cofnij” jest w zakładce Dziś. Zapis zostaje na telefonie przez 7 dni. Aplikacja nie zna dawek i przy opóźnieniu odsyła do ulotki, farmaceuty lub lekarza ([zalecenia NHS](https://www.sps.nhs.uk/articles/what-should-people-do-if-they-miss-a-dose-of-their-medicine/)).

Przy zamkniętej stronie nic nie zadzwoni: przeglądarki [nie mają zaplanowanych powiadomień](https://developer.chrome.com/docs/web-platform/notification-triggers). iPhone dostaje więc plik do kalendarza, a Android instrukcję ustawienia budzika. Własne powiadomienia wymagają serwera, który je wysyła, albo aplikacji ze sklepu.

## Licznik dnia, waga i kartka na wizytę

- **Licznik dnia** sumuje potrawy zapisane przyciskiem „Zjedzone”. Gdy kolejna potrawa przekroczyłaby dzienny limit soli lub potasu, ocena spada najwyżej do „mało”. Nigdy się nie poprawia. Potrawy o nieznanym składzie są wymienione jako niepoliczone.
- **Waga**: ostrzeżenie przy wzroście o 2 kg lub więcej w ciągu 7 dni ([ulotka VA](https://hepatitis.va.gov/HEPATITIS/pdf/ascites-fact-sheet.pdf): ponad 5 funtów w tygodniu) albo spadku szybszym niż 0,5 kg na dobę ([BSG/BASL](https://pmc.ncbi.nlm.nih.gov/articles/PMC7788190)). Granice lekarza mają pierwszeństwo.
- **Kartka na wizytę**: wydruk, PDF albo tekst z limitami, lekami, wagą i jedzeniem z 14 dni.

Zapisy są tylko w telefonie i znikają po 30 dniach.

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
3. Aby włączyć AI, dodaj w Project configuration, Environment variables:
   - `OPENAI_API_KEY`: klucz z https://platform.openai.com/api-keys, zaznaczony jako „Contains secret values”,
   - `KOD_RODZINY`: własne hasło, co najmniej 12 znaków,
   - `LIMIT_DZIENNY` (opcjonalnie): liczba zapytań AI na dobę dla całej strony, domyślnie 50.

   Potem opublikuj stronę ponownie i wpisz kod rodziny w aplikacji, w zakładce Profil. W OpenAI ustaw też miesięczny limit wydatków z opcją „Enforce a hard limit”: https://platform.openai.com/settings/organization/limits.

AI (model `gpt-6.2-sol`) tylko wypisuje składniki, przepisuje dane ze zdjęć i rozmawia. Ocenę zawsze wydają stałe reguły.

Darmowy plan Netlify ma 300 kredytów miesięcznie, a jedna publikacja głównej gałęzi kosztuje 15. Poprawki zbieraj więc na osobnej gałęzi: jej podglądy są darmowe. Po wyczerpaniu kredytów strona jest wstrzymana.

Kluczy i danych pacjentów nigdy nie zapisuj w repozytorium. Lokalnie trzymaj klucze w `.env`, który jest pomijany przez git.
