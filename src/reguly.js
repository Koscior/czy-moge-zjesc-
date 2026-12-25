// Reguły i dane: skład produktów, przepisy na porcje i ocena. Bez AI i bez internetu.
// Ta sama potrawa i te same limity dają zawsze tę samą odpowiedź.

// W 100 g: [sód mg, potas mg, węglowodany g, tłuszcz g, białko g, szybki cukier g, fosfor mg].
// Szybki cukier to cukier dodany oraz cukier z soków. Warzywa „surowe” liczymy tam, gdzie woda z gotowania zostaje w potrawie albo jej nie ma, bo potas nie ma dokąd uciec.
// Źródło: USDA National Nutrient Database SR28 (dane publiczne). Numer produktu w bazie jest w komentarzu.
// Cukier dodany w gotowych słodyczach i wypiekach to szacunek. Polskie produkty mogą się różnić.
const P={
 'pieczarki':[2,356,5.3,0.5,2.2,0,87], // 11261
 'grzyby suszone':[13,1534,75.4,1,9.6,0,294], // 11268
 'ziemniaki':[5,328,20,0.1,1.7,0,40], // 11367
 'marchew':[58,235,8.2,0.2,0.8,0,30], // 11125
 'cebula':[3,166,10.2,0.2,1.4,0,35], // 11283
 'kapusta':[8,196,5.5,0.1,1.3,0,33], // 11110
 'kapusta kiszona':[661,170,4.3,0.1,0.9,0,20], // 11439
 'ogórek kiszony':[809,117,2.4,0.3,0.5,0,16], // 11937
 'ogórek':[2,147,3.6,0.1,0.7,0,24], // 11205
 'buraki':[77,305,10,0.2,1.7,0,38], // 11081
 'pomidor':[5,237,3.9,0.2,0.9,0,24], // 11529
 'koncentrat pomidorowy':[59,1014,18.9,0.5,4.3,0,83], // 11546
 'kalafior':[15,142,4.1,0.5,1.8,0,32], // 11136
 'cukinia':[3,264,2.7,0.4,1.1,0,37], // 11478
 'groszek':[3,271,15.6,0.2,5.4,0,117], // 11305
 'szpinak':[70,466,3.8,0.3,3,0,56], // 11458
 'fasola':[6,561,25.1,0.3,9.7,0,113], // 16050
 'awokado':[7,485,8.5,14.7,2,0,52], // 09037
 'oliwki':[1556,42,3.8,15.3,1,0,4], // 09195
 'jabłko':[1,107,13.8,0.2,0.3,0,11], // 09003
 'banan':[1,358,22.8,0.3,1.1,0,22], // 09040
 'borówki':[1,77,14.5,0.3,0.7,0,12], // 09050
 'śliwki suszone':[2,732,63.9,0.4,2.2,0,69], // 09291
 'jabłka suszone':[87,450,65.9,0.3,0.9,0,38], // 09011
 'rodzynki':[11,749,79.2,0.5,3.1,0,101], // 09298
 'makaron':[5,38,25.2,2.1,4.5,0,76], // 20110
 'ryż':[1,35,28.2,0.3,2.7,0,43], // 20045
 'kasza gryczana':[4,88,19.9,0.6,3.4,0,70], // 20010
 'kasza jęczmienna':[3,93,28.2,0.4,2.3,0,54], // 20006
 'chleb':[603,166,48.3,3.3,8.5,0,125], // 18060
 'bułka tarta':[732,196,72,5.3,13.3,0,165], // 18079
 'mąka':[2,107,76.3,1,10.3,0,108], // 20481
 'płatki owsiane na wodzie':[4,70,12,1.5,2.5,0,77], // 08121
 'dorsz':[78,244,0,0.9,22.8,0,138], // 15016
 'karp':[63,427,0,7.2,22.9,0,531], // 15009
 'śledź w zalewie':[870,69,9.6,18,14.2,0,89], // 15041
 'kurczak':[63,187,0,3,29,0,165], // 05065
 'indyk':[114,297,0,2,29.5,0,253], // 05711
 'schab smażony':[87,390,0,4.6,30.5,0,293], // 10181
 'schab duszony':[67,269,0,4.3,30.5,0,230], // 10067
 'wieprzowina tłusta':[70,259,0,16.3,26.7,0,213], // 10045
 'kiełbasa':[848,189,2,26.6,12.1,0,107], // 07916
 'wędlina':[1143,287,3.8,8.6,16.6,0,153], // 07029
 'boczek':[1684,499,1.7,35.1,33.9,0,388], // 10862
 'jajko':[124,126,1.1,10.6,12.6,0,172], // 01129
 'twaróg':[13,86,2.7,1,12.4,0,134], // 43352
 'ser żółty':[819,121,2.2,27.4,24.9,0,546], // 01022
 'mleko':[47,140,4.8,2,3.3,0,92], // 01079
 'jogurt':[46,155,4.7,3.2,3.5,0,95], // 01116
 'śmietana':[31,125,4.6,19.4,2.4,0,76], // 01056
 'masło':[11,24,0.1,81.1,0.8,0,24], // 01145
 'olej':[0,0,0,100,0,0,0], // 04060
 'majonez':[635,20,0.6,74.8,1,0,21], // 04025
 'wywar z kurczaka':[143,105,3.5,1.2,2.5,0,27], // 06172
 'sól':[38758,8,0,0,0,0,0], // 02047
 'sos sojowy':[5493,435,4.9,0.6,8.1,0,166], // 16123
 'cukier':[1,2,100,0,0,100,0], // 19335
 'miód':[4,52,82.4,0,0.3,82,4], // 19296
 'czekolada gorzka':[20,715,45.9,42.6,7.8,24,308], // 19904
 'kakao':[21,1524,57.9,13.7,19.6,0,734], // 19165
 'cola':[3,5,10.4,0.2,0,10,9], // 14148
 'herbata':[3,37,0.3,0,0,0,1], // 14355
 'mak':[26,719,28.1,41.6,18,0,870], // 02033
 'orzechy włoskie':[2,441,13.7,65.2,15.2,0,346], // 12155
 'sernik':[438,90,25.5,22.5,5.5,20,93], // 18147
 'łosoś':[61,384,0,12.3,22.1,0,252], // 15237
 'makrela':[83,401,0,17.8,23.9,0,278], // 15047
 'tuńczyk w wodzie':[247,179,0,1,19.4,0,139], // 15121
 'pstrąg':[61,450,0,7.4,23.8,0,270], // 15241
 'brokuły':[41,293,7.2,0.4,2.4,0,67], // 11091
 'fasolka szparagowa':[1,146,7.9,0.3,1.9,0,29], // 11053
 'papryka':[4,211,6,0.3,1,0,26], // 11821
 'sałata':[10,141,3,0.1,0.9,0,20], // 11252
 'kapusta pekińska':[9,238,3.2,0.2,1.2,0,29], // 11119
 'rzodkiewka':[39,233,3.4,0.1,0.7,0,20], // 11429
 'por':[10,87,7.6,0.2,0.8,0,17], // 11247
 'seler':[61,173,5.9,0.2,1,0,66], // 11142
 'pietruszka korzeń':[10,367,17,0.3,1.3,0,69], // 11299
 'dynia':[1,230,4.9,0.1,0.7,0,30], // 11423
 'bakłażan':[1,123,8.7,0.2,0.8,0,15], // 11210
 'bób':[5,268,19.6,0.4,7.6,0,125], // 16053
 'kukurydza':[1,218,21,1.5,3.4,0,77], // 11168
 'groch':[2,362,21.1,0.4,8.3,0,99], // 16086
 'chrzan':[420,246,11.3,0.7,1.2,0,31], // 02055
 'gruszka':[1,116,15.2,0.1,0.4,0,12], // 09252
 'truskawki':[1,153,7.7,0.3,0.7,0,24], // 09316
 'maliny':[1,151,11.9,0.7,1.2,0,29], // 09302
 'arbuz':[1,112,7.5,0.1,0.6,0,11], // 09326
 'pomarańcza':[0,181,11.8,0.1,0.9,0,14], // 09200
 'mandarynka':[2,166,13.3,0.3,0.8,0,20], // 09218
 'winogrona':[2,191,18.1,0.2,0.7,0,20], // 09132
 'śliwka':[0,157,11.4,0.3,0.7,0,16], // 09279
 'brzoskwinia':[0,190,9.5,0.2,0.9,0,20], // 09236
 'kiwi':[3,312,14.7,0.5,1.1,0,34], // 09148
 'czereśnie':[0,222,16,0.2,1.1,0,21], // 09070
 'wiśnie':[3,173,12.2,0.3,1,0,15], // 09063
 'ananas':[1,109,13.1,0.1,0.5,0,8], // 09266
 'melon':[16,267,8.2,0.2,0.8,0,15], // 09181
 'kefir':[40,164,4.5,0.9,3.8,0,105], // 01289
 'feta':[917,62,4.1,21.3,14.2,0,337], // 01019
 'mozzarella':[627,76,2.2,22.4,22.2,0,354], // 01026
 'camembert':[842,187,0.5,24.3,19.8,0,347], // 01007
 'wołowina duszona':[56,277,0,7.4,34.7,0,213], // 23602
 'wołowina mielona':[72,318,0,15.4,25.9,0,198], // 23568
 'wątróbka':[76,263,0.9,6.5,24.5,0,405], // 05028
 'kaczka':[65,252,0,11.2,23.5,0,203], // 05142
 'żeberka':[93,320,0,30.3,29.1,0,261], // 10089
 'udko kurczaka':[106,269,0,8.2,24.8,0,230], // 05098
 'pasztet':[697,138,1.5,28,14.2,0,200], // 07055
 'kasza jaglana':[2,62,23.7,1,3.5,0,100], // 20032
 'kuskus':[5,58,23.2,0.2,3.8,0,22], // 20029
 'kasza manna na wodzie':[18,23,10.9,0.3,1.8,0,37], // 08105
 'chleb pszenny':[490,126,49.4,3.3,8.8,0,98], // 18069
 'chleb pełnoziarnisty':[455,254,42.7,3.5,12.4,0,212], // 18075
 'frytki':[210,579,41.4,14.7,3.4,0,125], // 21138
 'chipsy':[527,1196,53.8,34,6.4,0,153], // 19411
 'dżem':[32,77,68.9,0.1,0.4,49,19], // 19297
 'ketchup':[907,281,27.4,0.1,1,21,26], // 11935
 'musztarda':[1104,152,5.8,3.3,3.7,0,108], // 02046
 'sok pomarańczowy':[1,200,10.4,0.2,0.7,8.4,17], // 09206
 'sok jabłkowy':[4,101,11.3,0.1,0.1,9.6,7], // 09016
 'sok pomidorowy':[253,217,3.5,0.3,0.8,0,19], // 11540
 'kawa':[2,49,0,0,0.1,0,3], // 14209
 'lody':[80,199,23.6,11,3.5,17,105], // 19095
 'czekolada mleczna':[79,372,59.4,29.7,7.7,45,208], // 19120
 'orzeszki solone':[410,634,21.3,49.7,24.4,0,363], // 16090
 'pestki słonecznika':[9,645,20,51.5,20.8,0,660], // 12036
 'piernik':[327,439,49.2,16.4,3.9,28,54], // 18116
 'pączek':[455,79,39,18.7,5.9,18,85], // 18256
 'rogalik':[467,118,45.8,21,8.2,8,105], // 18239
 'paluszki':[1240,223,80.4,2.9,10,0,128], // 19047
 'żelatyna':[196,16,0,0.1,85.6,0,39], // 19177
 'ziemniaki surowe':[6,425,17.5,0.1,2,0,57], // 11352
 'ziemniaki pieczone':[5,391,21.6,0.1,2,0,50], // 11363
 'marchew surowa':[69,320,9.6,0.2,0.9,0,35], // 11124
 'buraki surowe':[78,325,9.6,0.2,1.6,0,40], // 11080
 'kalafior surowy':[30,299,5,0.3,1.9,0,44], // 11135
 'brokuły surowe':[33,316,6.6,0.4,2.8,0,66], // 11090
 'dynia surowa':[1,340,6.5,0.1,1,0,44], // 11422
 'seler surowy':[100,300,9.2,0.3,1.5,0,115], // 11141
 'ser topiony':[1671,132,4.8,30.7,18.1,0,641], // 01042
 'soczewica':[2,369,20.1,0.4,9,0,180], // 16070
 'krewetki':[947,170,1.5,1.7,22.8,0,306], // 15151
 'morele suszone':[10,1162,62.6,0.5,3.4,0,71], // 09032
 'orzechy laskowe':[0,680,16.7,60.8,14.9,0,290], // 12120
 'tofu':[14,237,2.8,8.7,17.3,0,190], // 16426
};

// Przepisy na JEDNĄ porcję, w gramach po ugotowaniu. Sprawdzone przez dietetyka w grudniu 2026 (informacja od właściciela).
const amounts=s=>s?s.split(', ').map(x=>{const i=x.lastIndexOf(' ');return[x.slice(0,i),+x.slice(i+1)]}):[];
const KEYS=['sol','pot','cuk','tlu','bia','slo','fos'];
function sum(list){const r=KEYS.map(()=>0);
 for(const[n,g]of list){if(!Object.hasOwn(P,n)||!(g>=0))throw new Error('Nieznany produkt: '+n);P[n].forEach((v,i)=>r[i]+=v*g/100)}
 r[0]*=.0025; // sód w mg na sól w g
 return Object.fromEntries(KEYS.map((k,i)=>[k,Math.round(r[i]*1000)/1000]))}
const scale=(x,f)=>Object.fromEntries(KEYS.map(k=>[k,x[k]*f]));
const plus=xs=>Object.fromEntries(KEYS.map(k=>[k,xs.reduce((a,x)=>a+x[k],0)]));

// [nazwa, porcja, przepis, inne nazwy, zamienniki, [jak zmienić, przepis po zmianie], zakaz]
const D=[
['Krem z pieczarek','mała miseczka (250 g)','pieczarki 80, ziemniaki surowe 50, cebula 20, śmietana 25, masło 5, sól 1.2','zupa pieczarkowa|pieczarkowa|zupa krem z pieczarek','cukinii ryba',['Bez kostki rosołowej i grzanek. Zamiast śmietany łyżka jogurtu, mniej ziemniaków.','pieczarki 60, ziemniaki surowe 15, cebula 15, jogurt 15, olej 3, sól 0.3']],
['Rosół z makaronem','mała miseczka (300 g)','wywar z kurczaka 200, makaron 80, marchew surowa 20, sól 1','rosół|zupa rosół','cukinii kurczak',['Ugotuj bez kostki rosołowej i bez dosalania. Zdejmij tłuszcz, daj mniej makaronu.','wywar z kurczaka 150, makaron 60, marchew surowa 15']],
['Barszcz czerwony','filiżanka (250 ml)','buraki surowe 120, cukier 4, sól 1.2','barszcz|barszcz wigilijny','cukinii ryba',['Bez cukru i kostki, dopraw cytryną i majerankiem. Wypij pół filiżanki.','buraki surowe 60, sól 0.3']],
['Zupa pomidorowa','mała miseczka (300 g)','koncentrat pomidorowy 30, wywar z kurczaka 180, makaron 70, śmietana 15, cukier 2, sól 0.8','pomidorowa|pomidorówka','cukinii kurczak'],
['Żurek','mała miseczka (300 g)','kiełbasa 50, jajko 25, mąka 12, ziemniaki surowe 50, śmietana 20, wywar z kurczaka 150, sól 0.8','żur|żurek z kiełbasą','cukinii jajko'],
['Zupa ogórkowa','mała miseczka (300 g)','ogórek kiszony 60, ziemniaki surowe 70, marchew surowa 20, wywar z kurczaka 150, śmietana 15, sól 0.5','ogórkowa','cukinii'],
['Krupnik','mała miseczka (300 g)','kasza jęczmienna 60, ziemniaki surowe 40, marchew surowa 25, wywar z kurczaka 170, sól 0.7','zupa krupnik','cukinii',['Ugotuj bez kostki rosołowej i bez dosalania, daj mniej ziemniaków.','kasza jęczmienna 60, ziemniaki surowe 20, marchew surowa 20, wywar z kurczaka 130']],
['Śledź solony','1 kawałek (60 g)','śledź w zalewie 60, sól 1.5','śledź|śledzie|śledź w oleju|śledź w śmietanie','ryba jajko'],
['Karp smażony','mały kawałek (100 g)','karp 100, mąka 6, bułka tarta 8, olej 12, sól 1','karp|karp w panierce|smażony karp','ryba kurczak',['Upiecz bez panierki, z cytryną i koperkiem zamiast soli. Zjedz kawałek 70 g.','karp 70']],
['Karp pieczony','mały kawałek (100 g), bez soli','karp 100','pieczony karp','ryba kurczak'],
['Ryba pieczona z ziołami','kawałek wielkości dłoni (110 g), bez soli','dorsz 110, olej 3','ryba pieczona|pieczona ryba|dorsz pieczony|dorsz','kurczak'],
['Pierogi z kapustą i grzybami','3 sztuki (150 g)','mąka 38, kapusta kiszona 40, kapusta 20, grzyby suszone 2, cebula 10, olej 5, sól 0.6','pierogi wigilijne','ryba ryż',['Ugotuj zamiast smażyć, nie dosalaj, zjedz 2 sztuki.','mąka 28, kapusta kiszona 25, kapusta 15, grzyby suszone 1, cebula 7, olej 1']],
['Pierogi ruskie','3 sztuki (150 g)','mąka 38, ziemniaki 45, twaróg 25, cebula 10, masło 8, sól 0.9','ruskie','jajko ryż',['Ugotuj zamiast smażyć, bez okrasy i dosalania, zjedz 2 sztuki.','mąka 28, ziemniaki 30, twaróg 17, cebula 7, sól 0.2']],
['Kapusta z grzybami','3 łyżki (120 g)','kapusta kiszona 100, grzyby suszone 4, cebula 10, olej 5, sól 0.3','kapusta kiszona z grzybami','kalafior'],
['Bigos','mała miseczka (220 g)','kapusta kiszona 90, kapusta 40, kiełbasa 40, wieprzowina tłusta 30, grzyby suszone 2, olej 5, sól 0.2','bigos świąteczny','kurczak kalafior'],
['Gołąbki','1 sztuka z sosem (200 g)','kapusta 60, wieprzowina tłusta 45, ryż 50, koncentrat pomidorowy 15, olej 3, sól 1','gołąbek|gołąbki w sosie pomidorowym','kurczak ryż'],
['Kotlet schabowy','mały kotlet (120 g)','schab smażony 90, mąka 6, bułka tarta 12, jajko 10, olej 12, sól 1','schabowy|schabowy z panierką','kurczak ryba',['Cienki schab uduś bez panierki, dopraw majerankiem zamiast soli.','schab duszony 80, olej 3']],
['Kotlet mielony','1 sztuka (90 g)','wieprzowina tłusta 65, bułka tarta 12, jajko 8, olej 10, sól 0.9','mielony|mielone','kurczak indyk'],
['Gotowana pierś z kurczaka','kawałek wielkości dłoni (100 g), bez soli','kurczak 100','kurczak gotowany|pierś z kurczaka|gotowany kurczak|kurczak','ryba'],
['Kiełbasa','1 kawałek (80 g)','kiełbasa 80','kiełbasa smażona|kiełbasa śląska|kiełbasa wiejska|kiełbasa krakowska|kiełbasa z grilla|kabanos|parówki','kurczak jajko'],
['Wędlina','2 plasterki (40 g)','wędlina 40','szynka|szynka konserwowa','jajko kurczak'],
['Jajko gotowane','1 sztuka','jajko 55','jajko|jajka|jajko na twardo|jajko na miękko','ryba'],
['Twaróg','3 łyżki (80 g), bez soli','twaróg 80','ser biały|biały ser|twarożek','jajko'],
['Ser żółty','2 plasterki (40 g)','ser żółty 40','żółty ser|gouda|ser','twaróg jajko'],
['Jogurt naturalny','mały kubek (150 g)','jogurt 150','jogurt','jabłko'],
['Ziemniaki gotowane','2 małe (150 g)','ziemniaki 150, sól 0.5','ziemniaki|kartofle|ziemniaki z wody','ryż',['Obierz, pokrój w kostkę, ugotuj w dużej ilości wody, wodę odlej i nie sól. Zjedz jednego małego.','ziemniaki 75']],
['Ryż biały','3 łyżki (75 g), bez soli','ryż 75','ryż|ryż gotowany','kalafior'],
['Kasza gryczana','4 łyżki (100 g), bez soli','kasza gryczana 100','kasza|gryczana','ryż'],
['Kalafior gotowany','kilka różyczek (100 g), bez soli','kalafior 100','kalafior','ryż'],
['Buraczki','3 łyżki (100 g)','buraki 100, cukier 3, olej 2, sól 0.5','buraki|buraczki zasmażane|ćwikła','kalafior',['Bez cukru i soli, dopraw cytryną. Zjedz 2 łyżki.','buraki 65']],
['Mizeria','3 łyżki (100 g)','ogórek 85, śmietana 15, sól 0.5','ogórek ze śmietaną|mizeria ze śmietaną','kalafior'],
['Sałatka jarzynowa','3 łyżki (120 g)','ziemniaki 35, marchew 20, groszek 15, ogórek kiszony 20, jajko 15, majonez 15, sól 0.4','sałatka warzywna|jarzynowa','kalafior jajko',['Bez soli, ogórek świeży zamiast kiszonego, połowa majonezu na jogurt.','ziemniaki 30, marchew 25, groszek 15, ogórek 20, jajko 15, majonez 6, jogurt 9']],
['Chleb z masłem','1 kromka (35 g)','chleb 35, masło 5','chleb|kanapka|kanapka z masłem|bułka z masłem','jajko'],
['Jabłko','1 małe (150 g)','jabłko 150','jabłka','herbata'],
['Banan','1 sztuka (120 g)','banan 120','banany','jabłko'],
['Kompot z suszu','szklanka (250 ml)','śliwki suszone 20, jabłka suszone 10, cukier 12','kompot|kompot wigilijny|susz','herbata'],
['Herbata bez cukru','szklanka (250 ml)','herbata 250','gorzka herbata|herbata gorzka|herbata','jabłko'],
['Cola','szklanka (250 ml)','cola 250','coca cola|coca-cola|pepsi','herbata'],
['Sernik','mały kawałek (100 g)','sernik 100','ciasto serowe','jabłko'],
['Makowiec','mały kawałek (80 g)','mąka 22, mak 15, cukier 18, masło 6, rodzynki 8, jajko 6','ciasto z makiem','jabłko'],
['Alkohol','każda ilość','','wino|piwo|wódka|grzaniec|grzane wino|nalewka|likier|szampan|prosecco|koniak|brandy|whisky|rum|gin|bimber|spirytus|drink|ajerkoniak|cydr|wermut|miód pitny','herbata',,'alk'],
['Surowe ryby i owoce morza','każda ilość','','ostrygi|sushi|tatar z łososia|surowa ryba|surowy łosoś|surowe owoce morza','ryba',,'raw'],
['Karambola','każda ilość','','carambola','jabłko borówki',,'kar'],
['Sól potasowa','każda ilość','','sól niskosodowa|sól z potasem','ryba',,'pot'],
['Omlet','z 2 jajek, bez soli','jajko 110, olej 3','omlet z jajek|jajecznica','ryba'],
['Kanapka z jajkiem','pół kromki, bez soli','chleb 20, jajko 55, masło 3','chleb z jajkiem','omlet'],
['Owsianka','mała miseczka na wodzie (180 g)','płatki owsiane na wodzie 180','płatki owsiane','omlet'],
['Borówki','pół szklanki (75 g)','borówki 75','borówki amerykańskie','jabłko'],
['Krem z cukinii','miseczka (250 g), bez kostki rosołowej','cukinia 100, cebula 10, olej 4, sól 0.2','zupa z cukinii','kalafior'],
['Cukinia duszona','4 łyżki (100 g), bez soli','cukinia 100, olej 4','cukinia','kalafior'],
['Indyk duszony z marchewką','mała porcja (105 g), bez soli','indyk 80, marchew surowa 25, olej 3','indyk|indyk duszony|gulasz z indyka','ryba'],
['Barszcz biały','mała miseczka (300 g)','wywar z kurczaka 180, kiełbasa 40, ziemniaki surowe 50, śmietana 20, mąka 8, sól 0.6','biały barszcz','cukinii jajko'],
['Zupa grochowa','mała miseczka (300 g)','groch 120, ziemniaki surowe 50, marchew surowa 20, boczek 10, wywar z kurczaka 100, sól 0.8','grochówka|grochowa','cukinii'],
['Zupa fasolowa','mała miseczka (300 g)','fasola 100, ziemniaki surowe 40, marchew surowa 20, wywar z kurczaka 130, sól 0.9','fasolowa','cukinii'],
['Kapuśniak','mała miseczka (300 g)','kapusta kiszona 80, ziemniaki surowe 50, wieprzowina tłusta 25, wywar z kurczaka 130, sól 0.3','kwaśnica|zupa z kapusty','cukinii'],
['Zupa jarzynowa','mała miseczka (300 g)','marchew surowa 35, kalafior surowy 40, fasolka szparagowa 25, ziemniaki surowe 25, śmietana 10, sól 0.9','zupa warzywna|zupa kalafiorowa|kalafiorowa','cukinii',['Ugotuj bez kostki rosołowej i soli, bez ziemniaków.','marchew surowa 35, kalafior surowy 40, fasolka szparagowa 25, śmietana 10']],
['Zupa brokułowa','mała miseczka (300 g)','brokuły surowe 100, ziemniaki surowe 50, śmietana 20, sól 0.9','brokułowa|krem z brokułów','cukinii',['Bez kostki rosołowej i soli, zamiast ziemniaków kalafior.','brokuły surowe 60, kalafior surowy 50, jogurt 15, olej 3']],
['Krem z dyni','mała miseczka (300 g)','dynia surowa 200, cebula 15, śmietana 20, sól 0.9','zupa dyniowa|zupa z dyni','cukinii',['Bez soli i kostki, pół porcji dyni na marchew.','dynia surowa 80, marchew surowa 40, cebula 10, olej 4']],
['Zupa grzybowa','mała miseczka (300 g)','grzyby suszone 8, makaron 60, marchew surowa 15, śmietana 20, sól 0.9','grzybowa|zupa grzybowa wigilijna','cukinii ryba',['Bez kostki i soli, daj jogurt zamiast śmietany.','grzyby suszone 6, makaron 50, marchew surowa 15, jogurt 15']],
['Zupa rybna','mała miseczka (300 g)','dorsz 70, marchew surowa 25, ziemniaki surowe 40, śmietana 15, sól 0.9','rybna','ryba',['Bez kostki rosołowej i soli, dopraw koperkiem i cytryną.','dorsz 60, marchew surowa 25, ziemniaki surowe 20, jogurt 10']],
['Chłodnik','mała miseczka (300 g)','kefir 180, buraki 60, ogórek 30, rzodkiewka 15, jajko 25, sól 0.7','chłodnik litewski|botwinka','cukinii'],
['Flaki','mała miseczka (300 g)','wołowina duszona 70, wywar z kurczaka 200, marchew surowa 20, mąka 5, sól 1.2','flaczki','cukinii indyk'],
['Uszka z grzybami','6 sztuk (90 g)','mąka 32, grzyby suszone 4, cebula 8, olej 3, sól 0.4','uszka','ryż ryba'],
['Barszcz z uszkami','filiżanka i 4 uszka','buraki surowe 110, cukier 4, mąka 22, grzyby suszone 3, sól 1.3','barszcz czerwony z uszkami','ryba cukinii'],
['Kutia','3 łyżki (80 g)','kasza jęczmienna 40, mak 10, miód 12, rodzynki 8, orzechy włoskie 5','kutia z pszenicy','jabłko'],
['Łazanki','mała miseczka (200 g)','makaron 90, kapusta kiszona 70, kiełbasa 20, cebula 10, olej 5, sól 0.3','łazanki z kapustą','kurczak ryż'],
['Kluski śląskie','4 sztuki (120 g)','ziemniaki 95, mąka 25, sól 0.6','kluski|śląskie','ryż',['Bez soli i sosu, zjedz 2 sztuki.','ziemniaki 48, mąka 12']],
['Kopytka','mała porcja (120 g)','ziemniaki 85, mąka 28, jajko 6, sól 0.7','kopytka z masłem','ryż',['Bez soli i okrasy, zjedz połowę.','ziemniaki 42, mąka 14, jajko 3']],
['Pierogi z mięsem','3 sztuki (150 g)','mąka 38, wołowina mielona 45, cebula 12, olej 4, sól 0.9','pierogi mięsne','kurczak ryż',['Ugotuj, bez okrasy i dosalania, zjedz 2 sztuki.','mąka 25, wołowina mielona 30, cebula 8, sól 0.2']],
['Pierogi leniwe','mała porcja (120 g), bez cukru','twaróg 80, mąka 25, jajko 12, sól 0.3','leniwe|kluski leniwe','twaróg'],
['Pierogi z owocami','3 sztuki (150 g)','mąka 38, truskawki 50, cukier 10, śmietana 15, sól 0.2','pierogi z truskawkami|pierogi z jagodami|pierogi na słodko','jabłko twaróg'],
['Placki ziemniaczane','2 sztuki (120 g)','ziemniaki surowe 120, mąka 10, jajko 12, olej 14, sól 0.8','placki|placki z ziemniaków','cukinia jajko'],
['Placki z cukinii','2 sztuki (120 g), bez soli','cukinia 90, mąka 15, jajko 20, olej 7','placki z cukinią','omlet'],
['Naleśniki z serem','2 sztuki (150 g)','mąka 32, mleko 55, jajko 15, twaróg 60, cukier 8, olej 5, sól 0.2','naleśniki|naleśnik','twaróg jabłko',['Bez cukru w serze i na wierzchu, zjedz 1 sztukę.','mąka 16, mleko 28, jajko 8, twaróg 40, olej 3']],
['Racuchy z jabłkiem','2 sztuki (100 g)','mąka 35, jabłko 30, jogurt 25, jajko 8, cukier 8, olej 10, sól 0.2','racuchy|placki z jabłkami','jabłko'],
['Makaron z sosem pomidorowym','mała miseczka (200 g)','makaron 130, koncentrat pomidorowy 20, cebula 15, olej 5, sól 0.8','makaron z sosem|spaghetti z sosem pomidorowym','ryż kurczak',['Mniej makaronu i sosu, bez soli, z cukinią i bazylią.','makaron 75, koncentrat pomidorowy 8, cukinia 50, olej 4']],
['Spaghetti bolognese','mała miseczka (220 g)','makaron 120, wołowina mielona 50, koncentrat pomidorowy 20, cebula 15, olej 4, sól 1','spaghetti|bolognese','kurczak ryż'],
['Makaron z twarogiem','mała miseczka (170 g), bez soli i cukru','makaron 85, twaróg 70, masło 4','makaron z białym serem','twaróg'],
['Lasagne','mała porcja (200 g)','makaron 80, wołowina mielona 45, koncentrat pomidorowy 15, ser żółty 20, mleko 40, sól 0.8','lazania','kurczak'],
['Pizza','1 kawałek (110 g)','mąka 38, ser żółty 25, koncentrat pomidorowy 8, wędlina 12, olej 3, sól 0.7','kawałek pizzy|pizza margherita','kurczak jajko'],
['Hamburger','1 mała sztuka (150 g)','chleb pszenny 55, wołowina mielona 65, ser żółty 12, ketchup 12, musztarda 5, sól 0.5','burger|cheeseburger','kurczak'],
['Hot dog','1 sztuka (130 g)','chleb pszenny 55, kiełbasa 55, ketchup 12, musztarda 8','hot-dog','kurczak jajko'],
['Kebab','mała porcja (200 g)','udko kurczaka 90, chleb pszenny 60, kapusta 30, majonez 15, sól 1.3','kebab w bułce|gyros','kurczak'],
['Zapiekanka','pół sztuki (120 g)','chleb pszenny 65, pieczarki 25, ser żółty 25, ketchup 12, masło 4','zapiekanka z pieczarkami','jajko'],
['Tost z serem','1 sztuka (70 g)','chleb pszenny 45, ser żółty 22, masło 4','tost|tosty|tost z szynką i serem','jajko'],
['Frytki','mała porcja (90 g)','frytki 90','fryty|frytki z piekarnika','ryż'],
['Chipsy','garść (30 g)','chipsy 30','czipsy|chipsy ziemniaczane','jabłko borówki'],
['Paluszki','garść (25 g)','paluszki 25','słone paluszki|precelki|krakersy','jabłko borówki'],
['Orzeszki solone','garść (25 g)','orzeszki solone 25','orzeszki|orzeszki ziemne|fistaszki','jabłko borówki'],
['Orzechy włoskie','4 sztuki (15 g), bez soli','orzechy włoskie 15','orzechy|orzech włoski','jabłko'],
['Pestki słonecznika','2 łyżki (20 g), bez soli','pestki słonecznika 20','słonecznik|pestki','jabłko'],
['Puree ziemniaczane','4 łyżki (150 g)','ziemniaki 130, mleko 15, masło 6, sól 0.6','puree|purée|ziemniaki tłuczone','ryż',['Pokrojone ziemniaki ugotuj w dużej ilości wody i odlej. Połowę zastąp kalafiorem, nie sól.','ziemniaki 55, kalafior 50, masło 4']],
['Ziemniaki pieczone','2 małe (150 g)','ziemniaki pieczone 150, olej 6, sól 0.6','pieczone ziemniaki|ziemniaki z piekarnika','ryż',['Najpierw podgotuj w dużej ilości wody, bez soli. Zjedz jednego małego.','ziemniaki 75, olej 3']],
['Kasza jaglana','4 łyżki (90 g), bez soli','kasza jaglana 90','jaglana|jaglanka','ryż'],
['Kasza jęczmienna','4 łyżki (75 g), bez soli','kasza jęczmienna 75','pęczak|kasza pęczak|jęczmienna','ryż'],
['Kasza manna','mała miseczka na wodzie (200 g), bez cukru','kasza manna na wodzie 200','manna|grysik','omlet'],
['Kuskus','4 łyżki (90 g), bez soli','kuskus 90','kasza kuskus|couscous','ryż'],
['Ryż z jabłkiem','mała miseczka (170 g)','ryż 90, jabłko 60, cukier 6, masło 4','ryż z jabłkami','jabłko',['Bez cukru, z cynamonem, i mniejsza porcja ryżu.','ryż 50, jabłko 45, masło 3']],
['Płatki kukurydziane z mlekiem','mała miseczka (180 g)','kukurydza 40, mleko 130, cukier 11, sól 0.4','płatki z mlekiem|cornflakes|płatki śniadaniowe','owsianka'],
['Bułka z masłem i wędliną','pół bułki (50 g)','chleb pszenny 30, masło 4, wędlina 15','bułka z szynką|kanapka z szynką|kanapka z wędliną','jajkiem'],
['Kanapka z serem żółtym','1 kromka (60 g)','chleb 35, masło 4, ser żółty 20','kanapka z serem|chleb z serem','jajkiem'],
['Kanapka z twarogiem','1 kromka (75 g), bez soli','chleb 35, twaróg 35, rzodkiewka 10','chleb z twarogiem|kanapka z białym serem','jajkiem'],
['Chleb z dżemem','1 kromka (55 g)','chleb 35, masło 4, dżem 15','kanapka z dżemem|dżem','twaróg jabłko'],
['Bułka pszenna','pół bułki (30 g)','chleb pszenny 30','bułka|kajzerka|chleb pszenny','jajkiem'],
['Chleb razowy','1 kromka (35 g)','chleb pełnoziarnisty 35','chleb pełnoziarnisty|razowiec|chleb żytni razowy','jajkiem'],
['Rogalik','1 mały (50 g)','rogalik 50','croissant|rogal','jabłko'],
['Pasztet','1 plaster (35 g)','pasztet 35','pasztetowa|pasztet drobiowy','jajko twaróg'],
['Boczek','2 plasterki (25 g)','boczek 25','bekon|skwarki','jajko'],
['Kaszanka','1 kawałek (90 g)','kasza gryczana 40, boczek 20, wątróbka 25, sól 0.9','kiszka|krupniok','kurczak'],
['Sałatka z tuńczykiem','4 łyżki (150 g)','tuńczyk w wodzie 55, kukurydza 25, ogórek 30, jajko 20, majonez 15','tuńczyk|tuńczyk z puszki','ryba jajko'],
['Sałatka grecka','mała miseczka (170 g)','pomidor 60, ogórek 50, feta 30, oliwki 12, olej 6','grecka|sałatka z fetą','kalafior jajko'],
['Sałata ze śmietaną','mała miseczka (80 g), bez soli','sałata 65, śmietana 15','sałata|zielona sałata|sałata z jogurtem','kalafior'],
['Surówka z marchewki','3 łyżki (90 g), bez cukru i soli','marchew surowa 65, jabłko 25, olej 2','surówka z marchwi|marchewka z jabłkiem|marchewka|surowa marchewka|marchew','kalafior'],
['Surówka z białej kapusty','3 łyżki (90 g)','kapusta 75, marchew surowa 10, olej 4, sól 0.5','surówka|kapusta biała','kalafior'],
['Surówka z kiszonej kapusty','3 łyżki (90 g)','kapusta kiszona 75, marchew surowa 10, olej 4','kapusta kiszona|kiszona kapusta','kalafior'],
['Kapusta pekińska','3 łyżki (80 g), bez soli','kapusta pekińska 75, jogurt 8','surówka z pekińskiej|pekińska','kalafior'],
['Ogórek kiszony','1 średni (60 g)','ogórek kiszony 60','ogórki kiszone|ogórek małosolny|ogórki małosolne|ogórek konserwowy','mizeria'],
['Ogórek świeży','pół ogórka (100 g), bez soli','ogórek 100','ogórek|ogórek zielony','kalafior'],
['Pomidor','1 mały (100 g), bez soli','pomidor 100','pomidory|pomidor z cebulą','ogórek'],
['Papryka','pół sztuki (80 g)','papryka 80','papryka czerwona|papryka świeża','ogórek'],
['Papryka faszerowana','1 sztuka (220 g)','papryka 100, wołowina mielona 45, ryż 45, koncentrat pomidorowy 12, sól 0.8','faszerowana papryka','kurczak ryż'],
['Brokuły gotowane','kilka różyczek (100 g), bez soli','brokuły 100','brokuły|brokuł','kalafior'],
['Fasolka szparagowa','garść (110 g), bez soli i bułki','fasolka szparagowa 110, olej 3','fasolka','kalafior'],
['Szpinak duszony','3 łyżki (100 g)','szpinak 95, śmietana 10, sól 0.4','szpinak|szpinak ze śmietaną','kalafior'],
['Bób','mała miseczka (120 g), bez soli','bób 120','bób gotowany','kalafior'],
['Kukurydza gotowana','pół kolby (75 g), bez soli','kukurydza 75','kukurydza|kolba kukurydzy','kalafior'],
['Marchewka z groszkiem','3 łyżki (100 g)','marchew surowa 60, groszek 35, masło 4, sól 0.4','marchew z groszkiem|groszek z marchewką','kalafior'],
['Leczo','mała miseczka (220 g)','cukinia 80, papryka 60, pomidor 50, kiełbasa 25, cebula 15, sól 0.6','leczo z kiełbasą|ratatuj','cukinia kurczak',['Bez kiełbasy i soli, mniej pomidora.','cukinia 60, papryka 30, pomidor 20, cebula 10, olej 4']],
['Gulasz wołowy','mała porcja (150 g)','wołowina duszona 80, cebula 20, mąka 5, olej 5, sól 0.9','gulasz|wołowina','indyk',['Bez kostki i soli, dopraw majerankiem i zielem angielskim.','wołowina duszona 75, cebula 15, olej 4']],
['Zrazy','1 sztuka (130 g)','wołowina duszona 80, boczek 8, ogórek kiszony 15, cebula 10, mąka 5, olej 5, sól 0.6','zraz|rolada śląska|rolady','indyk kurczak'],
['Pulpety w sosie','2 sztuki (140 g)','wołowina mielona 75, bułka tarta 8, jajko 8, śmietana 15, sól 0.9','klopsiki|pulpety|klopsy','indyk kurczak'],
['Kurczak pieczony','udko bez skóry (100 g)','udko kurczaka 100, sól 0.7','udko z kurczaka|pieczony kurczak|udko|skrzydełka','ryba',['Zdejmij skórę, natrzyj ziołami zamiast soli. Zjedz mniejszy kawałek.','udko kurczaka 90']],
['Kurczak w panierce','1 mały kotlet (110 g)','kurczak 75, bułka tarta 12, jajko 8, olej 12, sól 0.9','nuggetsy|kurczak smażony|smażony kurczak|kotlet z kurczaka|kotlet drobiowy|panierowany kurczak','gotowany ryba',['Upiecz pierś bez panierki, z ziołami.','kurczak 90, olej 3']],
['Potrawka z kurczaka','mała porcja (170 g)','kurczak 70, marchew surowa 30, śmietana 20, mąka 6, sól 0.8','kurczak w sosie|kurczak w sosie śmietanowym','indyk',['Bez kostki i soli, zamiast śmietany jogurt.','kurczak 70, marchew surowa 25, jogurt 20, mąka 4']],
['Kaczka pieczona','mały kawałek bez skóry (90 g)','kaczka 90, sól 0.6','kaczka','kurczak ryba'],
['Schab pieczony','2 plastry (80 g)','schab duszony 80, sól 0.7','pieczony schab|pieczeń|pieczeń wieprzowa','kurczak ryba',['Dopraw czosnkiem i majerankiem zamiast soli.','schab duszony 80']],
['Żeberka','2 małe (100 g)','żeberka 90, miód 8, sól 1','żeberka w miodzie','kurczak ryba'],
['Wątróbka','mała porcja (90 g)','wątróbka 80, cebula 20, olej 7, sól 0.6','wątróbka drobiowa|wątróbka z cebulą','kurczak'],
['Galaretka z kurczaka','1 mała (150 g)','kurczak 45, marchew 15, groszek 10, żelatyna 3, wywar z kurczaka 70, sól 0.7','galaretka mięsna|galareta|nóżki w galarecie|zimne nogi','kurczak',['Bez kostki i soli, dodaj cytrynę.','kurczak 45, marchew 15, groszek 10, żelatyna 3, wywar z kurczaka 30']],
['Karp w galarecie','1 porcja (140 g)','karp 70, marchew 20, żelatyna 3, sól 0.9','ryba w galarecie','ryba',['Bez soli i kostki, z cytryną. Zjedz mniejszy kawałek.','karp 55, marchew 12, żelatyna 2']],
['Ryba po grecku','mała porcja (180 g)','dorsz 80, marchew surowa 50, seler surowy 15, koncentrat pomidorowy 15, olej 8, sól 0.9','ryba w warzywach','ryba',['Upiecz rybę bez panierki. Sos z marchewki, bez soli, z łyżeczką koncentratu.','dorsz 70, marchew surowa 35, koncentrat pomidorowy 3, olej 5']],
['Łosoś pieczony','mały kawałek (75 g), bez soli','łosoś 75','łosoś|łosoś z piekarnika','kurczak'],
['Łosoś wędzony','2 plastry (40 g)','łosoś 40, sól 1.4','wędzony łosoś','ryba jajko'],
['Makrela wędzona','mały kawałek (70 g)','makrela 70, sól 1.4','makrela|wędzona makrela|szprotki|ryba wędzona','ryba'],
['Pstrąg pieczony','mały kawałek (80 g), bez soli','pstrąg 80','pstrąg','kurczak'],
['Śledź pod pierzynką','3 łyżki (120 g)','śledź w zalewie 35, sól 0.8, buraki 35, ziemniaki 25, jajko 10, majonez 12','szuba|śledź pod szubą','ryba jajko'],
['Jajecznica na boczku','z 2 jajek','jajko 110, boczek 15, masło 5, sól 0.4','jajecznica z boczkiem|jajecznica z kiełbasą','omlet'],
['Jajko w majonezie','1 jajko z łyżką majonezu','jajko 55, majonez 12','jajka w majonezie|jajko faszerowane','jajko'],
['Mozzarella z pomidorem','mała porcja (120 g)','mozzarella 40, pomidor 70, olej 5','caprese|mozzarella','twaróg'],
['Ser pleśniowy','2 plasterki (30 g)','camembert 30','camembert|brie','twaróg'],
['Kefir','szklanka (200 ml)','kefir 200','maślanka|mleko zsiadłe','jogurt'],
['Mleko','szklanka (200 ml)','mleko 200','szklanka mleka','herbata'],
['Gruszka','1 mała (130 g)','gruszka 130','gruszki','jabłko'],
['Truskawki','garść (120 g), bez cukru','truskawki 120','truskawka','jabłko'],
['Maliny','garść (100 g), bez cukru','maliny 100','malina|jeżyny','jabłko'],
['Arbuz','1 plaster (200 g)','arbuz 200','kawałek arbuza','jabłko'],
['Melon','1 plaster (120 g)','melon 120','kawałek melona','jabłko'],
['Pomarańcza','1 mała (130 g)','pomarańcza 130','pomarańcze','jabłko'],
['Mandarynka','2 małe (120 g)','mandarynka 120','mandarynki|klementynka','jabłko'],
['Winogrona','garść (100 g)','winogrona 100','winogrono','borówki'],
['Śliwki','3 sztuki (120 g)','śliwka 120','śliwka','jabłko'],
['Brzoskwinia','1 mała (120 g)','brzoskwinia 120','brzoskwinie|nektarynka','jabłko'],
['Kiwi','1 sztuka (75 g)','kiwi 75','kiwi zielone','jabłko'],
['Czereśnie','garść (120 g)','czereśnie 120','wiśnie|czereśnia','jabłko'],
['Ananas','2 plastry (120 g), świeży','ananas 120','świeży ananas','jabłko'],
['Awokado','pół sztuki (70 g)','awokado 70','pasta z awokado|guacamole','ogórek'],
['Suszone owoce','garść (40 g)','śliwki suszone 20, rodzynki 20','śliwki suszone|rodzynki|daktyle','jabłko borówki'],
['Grejpfrut','każda ilość','','sok grejpfrutowy|grapefruit|pomelo','jabłko',,'gre'],
['Zioła i suplementy','każda ilość','','suplement|suplement diety|zioła|dziurawiec|ostropest|lukrecja|sylimaryna','herbata',,'lek'],
['Piwo bezalkoholowe','każda ilość','','piwo bez alkoholu|piwo 0','herbata',,'bza'],
['Jajko sadzone','1 sztuka, bez soli','jajko 55, olej 5','jajka sadzone','jajko'],
['Ryba smażona','mały kawałek (120 g)','dorsz 95, mąka 6, bułka tarta 8, olej 12, sól 1','dorsz smażony|smażona ryba|ryba w panierce','ryba',['Upiecz bez panierki, z ziołami i cytryną zamiast soli.','dorsz 95, olej 3']],
['Karkówka','1 plaster (100 g)','wieprzowina tłusta 95, olej 3, sól 1','karkówka z grilla|karkówka pieczona','kurczak ryba'],
['Golonka','mała porcja (120 g)','wieprzowina tłusta 115, sól 1.8','golonka pieczona|golonka gotowana','kurczak'],
['Barszcz ukraiński','mała miseczka (300 g)','buraki surowe 60, ziemniaki surowe 40, fasola 30, kapusta 30, marchew surowa 20, śmietana 15, wywar z kurczaka 100, sól 0.8','ukraiński','cukinii'],
['Bulion','filiżanka (250 ml) z kostki','wywar z kurczaka 250, sól 1.5','kostka rosołowa|rosół z kostki|bulion z kostki','herbata'],
['Smalec','1 łyżka (15 g)','olej 13, sól 0.2','smalec ze skwarkami','twaróg'],
['Tort','mały kawałek (110 g)','mąka 22, cukier 26, śmietana 30, jajko 18, masło 6','tort urodzinowy|kawałek tortu|tort śmietanowy','jabłko'],
['Woda','szklanka (250 ml), niegazowana','','woda mineralna|woda niegazowana|woda z cytryną','herbata'],
['Makaron gotowany','mała miseczka (110 g), bez soli i sosu','makaron 110','makaron|kluski z makaronu','ryż'],
['Ser topiony','1 trójkącik (25 g)','ser topiony 25','serek topiony','twaróg jajko'],
['Suszone morele','5 sztuk (40 g)','morele suszone 40','morele suszone|suszona morela','jabłko borówki'],
['Soczewica','mała miseczka (120 g), bez soli','soczewica 120','soczewica gotowana','ryż'],
['Krewetki gotowane','garść (80 g)','krewetki 80','krewetki|owoce morza','ryba'],
['Orzechy laskowe','garść (15 g), bez soli','orzechy laskowe 15','orzech laskowy','jabłko'],
['Tofu','2 plastry (80 g), bez soli','tofu 80','ser sojowy','twaróg jajko'],
['Buraki pieczone','1 mały (100 g), bez soli','buraki surowe 100','pieczone buraki|burak pieczony','kalafior'],
['Fasolka po bretońsku','mała miseczka (250 g)','fasola 130, kiełbasa 40, boczek 10, koncentrat pomidorowy 20, sól 0.8','fasola po bretońsku','kurczak jajko'],
['Kawa','filiżanka (200 ml), bez cukru','kawa 200','kawa czarna|czarna kawa','herbata'],
['Kawa z mlekiem','filiżanka (200 ml), bez cukru','kawa 150, mleko 50','kawa z mlekiem|kawa biała','herbata'],
['Herbata z cukrem','szklanka, 2 łyżeczki cukru','herbata 250, cukier 10','słodka herbata|herbata z miodem','herbata'],
['Kakao','szklanka (200 ml), bez cukru','mleko 190, kakao 6','kakao na mleku','herbata'],
['Sok pomarańczowy','mała szklanka (200 ml)','sok pomarańczowy 200','sok z pomarańczy|sok owocowy','herbata'],
['Sok jabłkowy','mała szklanka (200 ml)','sok jabłkowy 200','sok z jabłek|sok','herbata jabłko'],
['Sok pomidorowy','mała szklanka (200 ml)','sok pomidorowy 200','sok warzywny|sok wielowarzywny','herbata'],
['Pączek','1 sztuka (70 g)','pączek 70','pączki|faworki|donut','jabłko'],
['Szarlotka','mały kawałek (100 g)','jabłko 50, mąka 25, cukier 14, masło 11, sól 0.2','jabłecznik|ciasto z jabłkami','jabłko'],
['Piernik','mały kawałek (60 g)','piernik 60','pierniki|pierniczki|ciasto piernikowe|keks','jabłko'],
['Lody','2 gałki (100 g)','lody 100','lody waniliowe|lód','borówki'],
['Czekolada mleczna','3 kostki (20 g)','czekolada mleczna 20','czekolada','jabłko'],
['Czekolada gorzka','2 kostki (15 g)','czekolada gorzka 15','gorzka czekolada','jabłko'],
['Budyń','mała miseczka (170 g)','mleko 150, mąka 10, cukier 12','budyń waniliowy|kisiel|galaretka owocowa','jogurt'],
['Miód','1 łyżka (20 g)','miód 20','łyżka miodu|syrop klonowy','jabłko'],
['Ketchup','1 łyżka (15 g)','ketchup 15','keczup|sos pomidorowy z butelki','ogórek'],
['Musztarda','1 łyżeczka (8 g)','musztarda 8','łyżeczka musztardy|chrzan','ogórek'],
['Zupka instant','1 opakowanie (300 g)','makaron 150, olej 10, sól 4','zupka chińska|zupa z torebki|gorący kubek|vifon','cukinii'],
['Surowe mięso i jajka','każda ilość','','tatar|tatar wołowy|surowe mięso|surowa wołowina|carpaccio|metka|kogel mogel|surowe jajko|surowe jajka','gotowana',,'raw'],
['Grzyby leśne z niepewnego źródła','każda ilość','','grzyby leśne|dzikie grzyby|grzyby od znajomych','kalafior',,'dzi']
].map(([n,por,r,al,alt,fix,flag])=>({n,por,r:amounts(r),x:sum(amounts(r)),al:al.split('|'),alt:alt.split(' '),fix:fix&&{t:fix[0],r:amounts(fix[1]),x:sum(amounts(fix[1]))},flag}));

// Składniki potraw spoza bazy z typową ilością w jednej porcji. Wartości robocze.
const I=Object.fromEntries(Object.entries({'sól lub kostka rosołowa':'sól 1.6','sól potasowa':['','pot'],'ser żółty':'ser żółty 40','ser biały':'twaróg 60','wędlina lub kiełbasa':'kiełbasa 60','boczek lub skwarki':'boczek 25','kiszonki':'kapusta kiszona 80','oliwki lub kapary':'oliwki 25','sos sojowy':'sos sojowy 12','ryba solona lub wędzona':'śledź w zalewie 60, sól 1.5',
'pieczarki lub grzyby':'pieczarki 60','pomidory':'pomidor 80','koncentrat lub sos pomidorowy':'koncentrat pomidorowy 25','ziemniaki':'ziemniaki surowe 120','buraki':'buraki surowe 100','szpinak lub botwina':'szpinak 100','fasola, groch lub soczewica':'fasola 100','suszone owoce':'śliwki suszone 40','banan':'banan 120','awokado':'awokado 70','orzechy':'orzechy włoskie 25','mak':'mak 15','czekolada lub kakao':'czekolada gorzka 40, cukier 5',
'marchew, cukinia lub kalafior':'marchew surowa 40, cukinia 40','kapusta':'kapusta 80','cebula lub czosnek':'cebula 20','zioła':'','jabłko lub borówki':'jabłko 100',
'makaron':'makaron 120','ryż':'ryż 100','kasza':'kasza gryczana 100','pieczywo':'chleb 50','mąka, ciasto lub panierka':'mąka 30','ciasto na pizzę':'mąka 70, sól 1','cukier, miód lub syrop':'cukier 15',
'mięso chude lub drób':'kurczak 80','mięso tłuste':'wieprzowina tłusta 90','ryba':'dorsz 90','jajka':'jajko 55','mleko lub jogurt':'mleko 120','śmietana lub masło':'śmietana 20, masło 5','olej, mała ilość':'olej 5','smażenie w głębokim tłuszczu':'olej 18',
'alkohol':['','alk'],'surowe mięso, ryba lub owoce morza':['','raw'],'karambola':['','kar'],'dzikie grzyby niewiadomego pochodzenia':['','dzi']}).map(([k,v])=>[k,Array.isArray(v)?{flag:v[1]}:{r:amounts(v)}]));
// Składniki mogą być listą nazw albo obiektem {nazwa: ilość}, gdzie 0.5 to mało, 1 typowo, 2 dużo.
function mix(names){const a=Object.entries(Array.isArray(names)?Object.fromEntries(names.map(n=>[n,1])):names).filter(([n])=>Object.hasOwn(I,n)),
 r=a.flatMap(([n,f])=>(I[n].r||[]).map(([p,g])=>[p,g*f]));return{r,x:sum(r),flag:a.map(([n])=>I[n].flag).find(Boolean),miss:Object.keys(Array.isArray(names)?{}:names).length>a.length||Array.isArray(names)&&names.some(n=>!Object.hasOwn(I,n))}}

// Limity z profilu. Liczba spoza zakresu to najpewniej pomyłka lub inna jednostka, więc traktujemy ją jak brak limitu.
const LIM=[['l_sol','sol',1,10],['l_pot','pot',1000,6000],['l_cuk','cuk',10,150],['l_bia','bia',20,200]];
const SAMPLE={sol:5,pot:2000,cuk:45,bia:70}; // tylko do przykładowej odpowiedzi na ekranie startowym, to nie są zalecenia
let lim={...SAMPLE};
const num=s=>{const m=String(s??'').replace(/(\d)[\s\u00a0](?=\d{3}(?!\d))/g,'$1').replace(',','.').match(/\d+(\.\d+)?/);return m?+m[0]:NaN};
const limitOf=(k,raw)=>{const[,,lo,hi]=LIM.find(l=>l[1]===k),v=num(raw);return v>=lo&&v<=hi?v:0};

// Fakty z profilu, które zaostrzają ocenę. Nigdy jej nie łagodzą.
const FISH=['dorsz','karp','śledź w zalewie','łosoś','makrela','tuńczyk w wodzie','pstrąg'];
const ALG=[ // [nazwa, jak rozpoznać w profilu, produkty, jak rozpoznać w nazwie potrawy]
 ['orzechy',/orzech|orzesz|fistasz|arachid|migdal/,['orzechy włoskie','orzechy laskowe','orzeszki solone'],/orzech|orzesz|fistasz|arachid|migdal|nutell|pralin|marcepan|nerkow|pistacj/],
 ['mleko',/mlek|mlecz|laktoz|nabial|kazein/,['twaróg','ser żółty','ser topiony','mleko','jogurt','śmietana','masło','kefir','feta','mozzarella','camembert','sernik','lody','czekolada mleczna','pączek','rogalik','piernik'],/mlek|mlecz|(^| )ser(a|em|ek|ow|y|nik| |$)|jogurt|smietan|kefir|twarog|maslan/],
 ['jajka',/jaj/,['jajko','majonez','makaron','sernik','lody','pączek','rogalik','piernik'],/jaj|majonez|omlet|(^| )bez(a|y|ow)( |$)/],
 ['gluten',/gluten|pszen|celiak/,['makaron','mąka','chleb','chleb pszenny','chleb pełnoziarnisty','bułka tarta','kuskus','kasza jęczmienna','kasza manna na wodzie','płatki owsiane na wodzie','sernik','piernik','pączek','rogalik','paluszki','sos sojowy'],/makaron|chleb|bulk|pierog|pszen|ciast|nalesnik|pizz/],
 ['ryby',/ryb|dorsz|losos|sledz/,FISH,/ryb|dorsz|losos|sledz|sushi/],
 ['skorupiaki',/skorupiak|krewet|owoce morza|malz/,['krewetki'],/krewet|owoc\w* morza|malz|krab|homar|sushi/],
 ['soja',/soj/,['sos sojowy','tofu'],/soj|tofu|sushi/],
 ['seler',/seler/,['seler','seler surowy','wywar z kurczaka'],/seler/],
 ['gorczyca',/gorczyc|musztard/,['musztarda','majonez'],/musztard|gorczyc/],
 ['sezam',/sezam/,[],/sezam|tahini|chalw|hummus/]];
const PROC=['kiełbasa','wędlina','boczek','pasztet','ser topiony','cola'];
// Leki, przy których potas we krwi może rosnąć: oszczędzające potas, inhibitory ACE, sartany, trimetoprim, preparaty potasu, heparyny, takrolimus i cyklosporyna.
const KMED=/spiron|verospir|eplerenon|inspra|amilorid|tialorid|triamter|finerenon|kerendia|\w{3,}pril|tritace|prestarium|enarenal|\w*sartan|lorista|valsacor|micardis|telmizek|entresto|trimetoprim|biseptol|bactrim|kaldyum|kalipoz|potas|heparyn|enoksaparyn|clexane|neoparin|nadroparyn|fraxiparin|fraxodi|dalteparyn|fragmin|takrolimus|tacrolimus|prograf|advagraf|envarsus|cyklosporyn|ciclospor|sandimmun|equoral/;
const WARF=/warfar|warfin|acenokumar|acenocumar|sintrom/;
let ctx={k:0,fos:0,alg:[],unk:[],med:{},munk:[],cond:{},why:[]};
function setCtx(p={}){const v=k=>num(p[k]),{by:med,unk:munk}=readMeds(p.leki),cond=readHealth(p,med),a=norm(p.alergie||'');
 const alg=ALG.filter(g=>g[1].test(a)),rest=a.split(' ').filter(w=>w.length>3&&!alg.some(g=>g[1].test(w))&&!/^(brak|alerg|uczul|nietoler|zadn|znan|wiem|dotyczy|silna|lekk|bialk|jest|mam|oraz)/.test(w));
 const own=rest.map(w=>[w,Object.keys(P).filter(n=>norm(n).split(' ').some(x=>x.length>3&&x.slice(0,5)===w.slice(0,5)))]);
 for(const[w,ps]of own)if(ps.length)alg.push([w,,ps,new RegExp('(^| )'+w.slice(0,5))]);
 // Dlaczego potas oceniamy ostrzej: wynik, leki albo zaawansowana choroba nerek.
 const why=[v('potas')>5&&'potas we krwi '+p.potas,med.k&&'lek '+med.k.join(', '),cond.dial?'dializy':cond.late&&'eGFR poniżej 30'].filter(Boolean);
 ctx={k:why.length,why,med,munk,cond,fos:v('fosfor')>4.5||cond.dial,alg,unk:own.filter(o=>!o[1].length).map(o=>o[0])};return ctx}
const algIn=(names,text='')=>ctx.alg.filter(g=>names.some(n=>g[2].includes(n))||g[3].test(norm(text))).map(g=>g[0]);

const RANK={ok:0,mid:1,ask:2,no:3},WORD={ok:'Można',mid:'Mało lub po zmianie',no:'Nie',ask:'Zapytaj lekarza'};
const worst=a=>a.reduce((x,y)=>RANK[y]>RANK[x]?y:x,'ok');
const BAN={alk:[['Wątroba','szkodzi wątrobie'],['Cukier','może nagle obniżyć cukier']],raw:[['Wątroba','ryzyko groźnego zakażenia']],pot:[['Nerki','może niebezpiecznie podnieść potas']],kar:[['Nerki','może być trująca przy chorych nerkach']],dzi:[['Wątroba','ryzyko zatrucia']]};
// Tu decyduje lekarz lub farmaceuta, a nie reguła.
const DOC={lek:['Wątroba','ask','może zmieniać działanie leków'],gre:['Leki','ask','grejpfrut zmienia działanie wielu leków'],bza:['Wątroba','ask','może mieć resztki alkoholu']},DOCSUM={lek:'Zapytaj lekarza lub farmaceutę, bo to zależy od leków.',gre:'Zapytaj farmaceutę lub lekarza, czy Twoje leki można łączyć z grejpfrutem.',bza:'Zapytaj lekarza, czy wolno Ci nawet ślady alkoholu.'};
// Progi: jaką część limitu może zająć jedna potrawa (dish) albo cały posiłek (meal). [do tego „można”, powyżej tego „nie”].
// Węglowodany liczymy z limitu na posiłek, resztę z limitu na dobę. Dużo białka nigdy samo nie daje „nie”.
// potK: ostrzejszy próg potasu, gdy potas we krwi przekracza 5,0 mmol/l albo leki mogą go podnosić.
const T={dish:{sol:[.15,.3],pot:[.15,.3],potK:[.1,.2],cuk:[.5,1],bia:[.45,Infinity]},meal:{sol:[.35,.5],pot:[.35,.5],potK:[.25,.4],cuk:[1,1],bia:[.55,Infinity]}};
const TINY={sol:.1,pot:100,cuk:5,bia:3}; // tyle może być bez podanego limitu
const NAME={sol:'soli',pot:'potasu',cuk:'węglowodanów',bia:'białka'};
const FAT=15,SUGAR=[3,10],PHOS=200; // tłuszcz i szybki cukier w porcji w gramach, fosfor w mg
const show1=(k,v)=>k==='sol'?String(Math.round(v*10)/10).replace('.',',')+' g':k==='pot'||k==='fos'?Math.round(v/10)*10+' mg':Math.round(v)+' g';

// x: składniki odżywcze, names: nazwy produktów, name: nazwa potrawy (do alergii)
function judge(x,flag,unsure,whole,names=[],name=''){
 const al=algIn(names,name),extra=al.length?[['Alergia','no','uczulenie: '+al.join(', ')]]:[];
 if(BAN[flag])return{v:'no',parts:[...extra,...BAN[flag].map(([o,w])=>[o,'no',w])]};
 if(DOC[flag]){const m=medPart(names,flag);return{v:al.length||m.length?'no':'ask',parts:[...extra,...(m.length?m:[DOC[flag]])]}}
 const t=T[whole?'meal':'dish'];
 const lv=k=>{const v=x[k],l=lim[k],th=k==='pot'&&ctx.k?t.potK:t[k];if(!l)return[v>SAMPLE[k]*th[1]?'no':v>TINY[k]?'ask':0,(v>SAMPLE[k]*th[1]?'dużo ':'brak limitu ')+NAME[k]];
  const s=v/l;return[s>th[1]?'no':s>th[0]?'mid':0,`${s>th[1]||k==='bia'?'dużo':'sporo'} ${NAME[k]}: ${show1(k,v)}, limit ${k==='cuk'?'na posiłek':'na dobę'} ${show1(k,l)}${k==='pot'&&ctx.k?`. Oceniam ostrzej, powód: ${ctx.why.join(', ')}`:''}`]};
 const part=(tests,good)=>{const hit=tests.filter(t=>t[0]);if(!hit.length)return['ok',good];const v=worst(hit.map(t=>t[0]));return[v,hit.filter(t=>t[0]===v).map(t=>t[1]).join('. ').replace(/\. (\p{L})/gu,(_,c)=>'. '+c.toUpperCase())]};
 const un=[unsure&&'ask','nieznany składnik'],proc=names.some(n=>PROC.includes(n));
 const parts=[['Wątroba',...part([lv('sol'),[x.tlu>FAT&&'mid','dużo tłuszczu: '+Math.round(x.tlu)+' g'],un],'mało soli i tłuszczu')],
  ['Nerki',...part([lv('sol'),lv('pot'),lv('bia'),[proc&&'mid','wyrób przetworzony, może mieć dodany fosfor i potas'],[ctx.fos&&x.fos>PHOS&&'mid','sporo fosforu: '+show1('fos',x.fos)],un],'mieści się w limitach soli, potasu i białka')],
  ['Cukier',...part([[x.slo>=SUGAR[1]?'no':x.slo>=SUGAR[0]&&'mid','szybki cukier: '+Math.round(x.slo)+' g'],lv('cuk'),un],'mało węglowodanów')],...extra];
 parts.push(...medPart(names));
 let v=worst(parts.map(q=>q[1]));if(v==='ok'&&!LIM.every(l=>lim[l[1]]))v='ask';
 return{v,parts}}
const names=d=>(d.r||[]).map(a=>a[0]);
// Kilka potraw naraz: liczy się suma, ale żadna część nie może dostać lepszej oceny niż osobno.
function J0(d){
 if(!d.items)return judge(d.x,d.flag,d.un,0,names(d),d.n);
 const all=judge(d.x,0,0,1,names(d),d.n),each=d.items.map(i=>[i,J0(i)]),org=[...new Set([all,...each.map(e=>e[1])].flatMap(q=>q.parts.map(p=>p[0])))];
 const parts=org.map(o=>{const a=all.parts.find(p=>p[0]===o)||[o,'ok',''],e=each.map(([i,q])=>[i,q.parts.find(p=>p[0]===o)]).filter(q=>q[1]).sort((a,b)=>RANK[b[1][1]]-RANK[a[1][1]])[0];
  return e&&RANK[e[1][1]]>RANK[a[1]]?[o,e[1][1],e[0].n+': '+e[1][2]]:a});
 return{v:worst([all.v,...each.map(e=>e[1].v)]),parts}}
const times=(d,f)=>f===1?d:{...d,f:(d.f||1)*f,fix:0,r:(d.r||[]).map(([n,g])=>[n,g*f]),x:scale(d.x,f),items:d.items?.map(i=>times(i,f))};
// Największa mniejsza porcja, która dostaje „można”.
const smaller=d=>d.flag||d.un||d.x.slo>=SUGAR[1]?'':([[.75,'trzy czwarte'],[.5,'połowę']].find(([f])=>J(times(d,f)).v==='ok')||[])[1]||'';
// Wynik „można” tuż pod progiem: 20% więcej i ocena się zmienia. Przepisy różnią się bardziej, więc mówimy o tym wprost.
const near=d=>!d.flag&&J(d).v==='ok'&&J(times(d,1.2)).v!=='ok';
// Czy ta sama potrawa zwyczajnie posolona dostaje gorszą ocenę.
const salted=d=>{if(d.flag||d.items||!/bez [^(]*(soli|kostki)/.test(d.por))return'';const r=[...d.r,['sól',.8]],v=judge(sum(r),0,0,0,names({r}),d.n).v;return RANK[v]>RANK[J(d).v]?v:''};
