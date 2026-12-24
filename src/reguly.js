// Reguły i dane: skład produktów, przepisy na porcje i ocena. Bez AI i bez internetu.
// Ta sama potrawa i te same limity dają zawsze tę samą odpowiedź.

// W 100 g: [sód mg, potas mg, węglowodany g, tłuszcz g, białko g, cukier dodany g].
// Źródło: USDA National Nutrient Database SR28 (dane publiczne). Numer produktu w bazie jest w komentarzu.
// Cukier dodany w sernik i czekolada gorzka to szacunek. Polskie produkty mogą się różnić.
const P={
 'pieczarki':[2,356,5.3,0.5,2.2], // 11261
 'grzyby suszone':[13,1534,75.4,1,9.6], // 11268
 'ziemniaki':[5,328,20,0.1,1.7], // 11367
 'marchew':[58,235,8.2,0.2,0.8], // 11125
 'cebula':[3,166,10.2,0.2,1.4], // 11283
 'kapusta':[8,196,5.5,0.1,1.3], // 11110
 'kapusta kiszona':[661,170,4.3,0.1,0.9], // 11439
 'ogórek kiszony':[809,117,2.4,0.3,0.5], // 11937
 'ogórek':[2,147,3.6,0.1,0.7], // 11205
 'buraki':[77,305,10,0.2,1.7], // 11081
 'pomidor':[5,237,3.9,0.2,0.9], // 11529
 'koncentrat pomidorowy':[59,1014,18.9,0.5,4.3], // 11546
 'kalafior':[15,142,4.1,0.5,1.8], // 11136
 'cukinia':[3,264,2.7,0.4,1.1], // 11478
 'groszek':[3,271,15.6,0.2,5.4], // 11305
 'szpinak':[70,466,3.8,0.3,3], // 11458
 'fasola':[6,561,25.1,0.3,9.7], // 16050
 'awokado':[7,485,8.5,14.7,2], // 09037
 'oliwki':[1556,42,3.8,15.3,1], // 09195
 'jabłko':[1,107,13.8,0.2,0.3], // 09003
 'banan':[1,358,22.8,0.3,1.1], // 09040
 'borówki':[1,77,14.5,0.3,0.7], // 09050
 'śliwki suszone':[2,732,63.9,0.4,2.2], // 09291
 'jabłka suszone':[87,450,65.9,0.3,0.9], // 09011
 'rodzynki':[11,749,79.2,0.5,3.1], // 09298
 'makaron':[5,38,25.2,2.1,4.5], // 20110
 'ryż':[1,35,28.2,0.3,2.7], // 20045
 'kasza gryczana':[4,88,19.9,0.6,3.4], // 20010
 'kasza jęczmienna':[3,93,28.2,0.4,2.3], // 20006
 'chleb':[603,166,48.3,3.3,8.5], // 18060
 'bułka tarta':[732,196,72,5.3,13.3], // 18079
 'mąka':[2,107,76.3,1,10.3], // 20481
 'płatki owsiane na wodzie':[4,70,12,1.5,2.5], // 08121
 'dorsz':[78,244,0,0.9,22.8], // 15016
 'karp':[63,427,0,7.2,22.9], // 15009
 'śledź w zalewie':[870,69,9.6,18,14.2], // 15041
 'kurczak':[63,187,0,3,29], // 05065
 'indyk':[114,297,0,2,29.5], // 05711
 'schab smażony':[87,390,0,4.6,30.5], // 10181
 'schab duszony':[67,269,0,4.3,30.5], // 10067
 'wieprzowina tłusta':[70,259,0,16.3,26.7], // 10045
 'kiełbasa':[848,189,2,26.6,12.1], // 07916
 'wędlina':[1143,287,3.8,8.6,16.6], // 07029
 'boczek':[1684,499,1.7,35.1,33.9], // 10862
 'jajko':[124,126,1.1,10.6,12.6], // 01129
 'twaróg':[13,86,2.7,1,12.4], // 43352
 'ser żółty':[819,121,2.2,27.4,24.9], // 01022
 'mleko':[47,140,4.8,2,3.3], // 01079
 'jogurt':[46,155,4.7,3.2,3.5], // 01116
 'śmietana':[31,125,4.6,19.4,2.4], // 01056
 'masło':[11,24,0.1,81.1,0.8], // 01145
 'olej':[0,0,0,100,0], // 04060
 'majonez':[635,20,0.6,74.8,1], // 04025
 'wywar z kurczaka':[143,105,3.5,1.2,2.5], // 06172
 'sól':[38758,8,0,0,0], // 02047
 'sos sojowy':[5493,435,4.9,0.6,8.1], // 16123
 'cukier':[1,2,100,0,0,100], // 19335
 'miód':[4,52,82.4,0,0.3,82], // 19296
 'czekolada gorzka':[20,715,45.9,42.6,7.8,24], // 19904
 'kakao':[21,1524,57.9,13.7,19.6], // 19165
 'cola':[3,5,10.4,0.2,0,10], // 14148
 'herbata':[3,37,0.3,0,0], // 14355
 'mak':[26,719,28.1,41.6,18], // 02033
 'orzechy włoskie':[2,441,13.7,65.2,15.2], // 12155
 'sernik':[438,90,25.5,22.5,5.5,20], // 18147
};

// Przepisy na JEDNĄ porcję, w gramach po ugotowaniu. To wartości robocze do sprawdzenia przez dietetyka.
const amounts=s=>s?s.split(', ').map(x=>{const i=x.lastIndexOf(' ');return[x.slice(0,i),+x.slice(i+1)]}):[];
const KEYS=['sol','pot','cuk','tlu','bia','slo'];
function sum(list){const r=[0,0,0,0,0,0];
 for(const[n,g]of list){if(!Object.hasOwn(P,n)||!(g>=0))throw new Error('Nieznany produkt: '+n);P[n].forEach((v,i)=>r[i]+=v*g/100)}
 r[0]*=.0025; // sód w mg na sól w g
 return Object.fromEntries(KEYS.map((k,i)=>[k,Math.round(r[i]*1000)/1000]))}
const scale=(x,f)=>Object.fromEntries(KEYS.map(k=>[k,x[k]*f]));
const plus=xs=>Object.fromEntries(KEYS.map(k=>[k,xs.reduce((a,x)=>a+x[k],0)]));

// [nazwa, porcja, przepis, inne nazwy, zamienniki, [jak zmienić, przepis po zmianie], zakaz]
const D=[
['Krem z pieczarek','mała miseczka (250 g)','pieczarki 80, ziemniaki 50, cebula 20, śmietana 25, masło 5, sól 1.2','zupa pieczarkowa|pieczarkowa|zupa krem z pieczarek','cukinii ryba',['Bez kostki rosołowej i grzanek. Zamiast śmietany łyżka jogurtu, mniej ziemniaków.','pieczarki 60, ziemniaki 15, cebula 15, jogurt 15, olej 3, sól 0.3']],
['Rosół z makaronem','mała miseczka (300 g)','wywar z kurczaka 200, makaron 80, marchew 20, sól 1','rosół|zupa rosół','cukinii kurczak',['Ugotuj bez kostki rosołowej i bez dosalania. Zdejmij tłuszcz, daj mniej makaronu.','wywar z kurczaka 150, makaron 60, marchew 15']],
['Barszcz czerwony','filiżanka (250 ml)','buraki 120, cukier 4, sól 1.2','barszcz|barszcz wigilijny','cukinii ryba',['Bez cukru i kostki, dopraw cytryną i majerankiem. Wypij pół filiżanki.','buraki 60, sól 0.3']],
['Zupa pomidorowa','mała miseczka (300 g)','koncentrat pomidorowy 30, wywar z kurczaka 180, makaron 70, śmietana 15, cukier 2, sól 0.8','pomidorowa|pomidorówka','cukinii kurczak'],
['Żurek','mała miseczka (300 g)','kiełbasa 50, jajko 25, mąka 12, ziemniaki 50, śmietana 20, wywar z kurczaka 150, sól 0.8','żur|żurek z kiełbasą','cukinii jajko'],
['Zupa ogórkowa','mała miseczka (300 g)','ogórek kiszony 60, ziemniaki 70, marchew 20, wywar z kurczaka 150, śmietana 15, sól 0.5','ogórkowa','cukinii'],
['Krupnik','mała miseczka (300 g)','kasza jęczmienna 60, ziemniaki 40, marchew 25, wywar z kurczaka 170, sól 0.7','zupa krupnik','cukinii',['Ugotuj bez kostki rosołowej i bez dosalania, daj mniej ziemniaków.','kasza jęczmienna 60, ziemniaki 20, marchew 20, wywar z kurczaka 130']],
['Śledź solony','1 kawałek (60 g)','śledź w zalewie 60, sól 1.5','śledź|śledzie|śledź w oleju|śledź w śmietanie','ryba jajko'],
['Karp smażony','mały kawałek (100 g)','karp 100, mąka 6, bułka tarta 8, olej 12, sól 1','karp|karp w panierce|smażony karp','ryba kurczak',['Upiecz bez panierki, z cytryną i koperkiem zamiast soli. Zjedz kawałek 70 g.','karp 70']],
['Karp pieczony','mały kawałek (100 g), bez soli','karp 100','pieczony karp','ryba kurczak'],
['Ryba pieczona z ziołami','kawałek wielkości dłoni (110 g), bez soli','dorsz 110, olej 3','ryba pieczona|pieczona ryba|dorsz pieczony|dorsz','kurczak'],
['Pierogi z kapustą i grzybami','3 sztuki (150 g)','mąka 38, kapusta kiszona 40, kapusta 20, grzyby suszone 2, cebula 10, olej 5, sól 0.6','pierogi wigilijne','ryba ryż',['Ugotuj zamiast smażyć, nie dosalaj, zjedz 2 sztuki.','mąka 28, kapusta kiszona 25, kapusta 15, grzyby suszone 1, cebula 7, olej 1']],
['Pierogi ruskie','3 sztuki (150 g)','mąka 38, ziemniaki 45, twaróg 25, cebula 10, masło 8, sól 0.9','ruskie','jajko ryż',['Ugotuj zamiast smażyć, bez okrasy i dosalania, zjedz 2 sztuki.','mąka 28, ziemniaki 30, twaróg 17, cebula 7, sól 0.2']],
['Kapusta z grzybami','3 łyżki (120 g)','kapusta kiszona 100, grzyby suszone 4, cebula 10, olej 5, sól 0.3','kapusta z grochem|kapusta kiszona z grzybami','kalafior'],
['Bigos','mała miseczka (220 g)','kapusta kiszona 90, kapusta 40, kiełbasa 40, wieprzowina tłusta 30, grzyby suszone 2, olej 5, sól 0.2','bigos świąteczny','kurczak kalafior'],
['Gołąbki','1 sztuka z sosem (200 g)','kapusta 60, wieprzowina tłusta 45, ryż 50, koncentrat pomidorowy 15, olej 3, sól 1','gołąbek|gołąbki w sosie pomidorowym','kurczak ryż'],
['Kotlet schabowy','mały kotlet (120 g)','schab smażony 90, mąka 6, bułka tarta 12, jajko 10, olej 12, sól 1','schabowy|schabowy z panierką','kurczak ryba',['Cienki schab uduś bez panierki, dopraw majerankiem zamiast soli.','schab duszony 80, olej 3']],
['Kotlet mielony','1 sztuka (90 g)','wieprzowina tłusta 65, bułka tarta 12, jajko 8, olej 10, sól 0.9','mielony|mielone','kurczak indyk'],
['Gotowana pierś z kurczaka','kawałek wielkości dłoni (100 g), bez soli','kurczak 100','kurczak gotowany|pierś z kurczaka|gotowany kurczak|kurczak','ryba'],
['Kiełbasa','1 kawałek (80 g)','kiełbasa 80','kiełbasa smażona|kiełbasa z grilla|kabanos|parówki','kurczak jajko'],
['Wędlina','2 plasterki (40 g)','wędlina 40','szynka|szynka konserwowa','jajko kurczak'],
['Jajko gotowane','1 sztuka','jajko 55','jajko|jajka|jajko na twardo|jajko na miękko','ryba'],
['Twaróg','3 łyżki (80 g), bez soli','twaróg 80','ser biały|biały ser|twarożek','jajko'],
['Ser żółty','2 plasterki (40 g)','ser żółty 40','żółty ser|gouda','twaróg jajko'],
['Jogurt naturalny','mały kubek (150 g)','jogurt 150','jogurt','jabłko'],
['Ziemniaki gotowane','2 małe (150 g)','ziemniaki 150, sól 0.5','ziemniaki|kartofle|ziemniaki z wody','ryż',['Obierz, pokrój w kostkę, ugotuj w dużej ilości wody, wodę odlej i nie sól. Zjedz jednego małego.','ziemniaki 75']],
['Ryż biały','3 łyżki (75 g), bez soli','ryż 75','ryż|ryż gotowany','kalafior'],
['Kasza gryczana','4 łyżki (100 g), bez soli','kasza gryczana 100','kasza|gryczana','ryż'],
['Kalafior gotowany','kilka różyczek (100 g), bez soli','kalafior 100','kalafior','ryż'],
['Buraczki','3 łyżki (100 g)','buraki 100, cukier 3, olej 2, sól 0.5','buraki|buraczki zasmażane|ćwikła','kalafior',['Bez cukru i soli, dopraw cytryną. Zjedz 2 łyżki.','buraki 65']],
['Mizeria','3 łyżki (100 g)','ogórek 85, śmietana 15, sól 0.5','ogórek ze śmietaną|mizeria ze śmietaną','kalafior'],
['Sałatka jarzynowa','3 łyżki (120 g)','ziemniaki 35, marchew 20, groszek 15, ogórek kiszony 20, jajko 15, majonez 15, sól 0.4','sałatka warzywna|jarzynowa','kalafior jajko',['Bez soli, ogórek świeży zamiast kiszonego, połowa majonezu na jogurt.','ziemniaki 30, marchew 25, groszek 15, ogórek 20, jajko 15, majonez 6, jogurt 9']],
['Chleb z masłem','1 kromka (35 g)','chleb 35, masło 5','chleb|kanapka z masłem|bułka z masłem|kromka chleba','jajko'],
['Jabłko','1 małe (150 g)','jabłko 150','jabłka','herbata'],
['Banan','1 sztuka (120 g)','banan 120','banany','jabłko'],
['Kompot z suszu','szklanka (250 ml)','śliwki suszone 20, jabłka suszone 10, cukier 12','kompot|kompot wigilijny|susz','herbata'],
['Herbata bez cukru','szklanka (250 ml)','herbata 250','gorzka herbata|herbata gorzka|herbata','jabłko'],
['Cola','szklanka (250 ml)','cola 250','coca cola|coca-cola|pepsi','herbata'],
['Sernik','mały kawałek (100 g)','sernik 100','ciasto serowe','jabłko'],
['Makowiec','mały kawałek (80 g)','mąka 22, mak 15, cukier 18, masło 6, rodzynki 8, jajko 6','ciasto z makiem','jabłko'],
['Alkohol','każda ilość','','wino|piwo|wódka|grzaniec|nalewka|likier|szampan|koniak|whisky','herbata',,'alk'],
['Surowe ryby i owoce morza','każda ilość','','ostrygi|sushi|tatar z łososia|surowa ryba|surowe owoce morza','ryba',,'raw'],
['Karambola','każda ilość','','carambola','jabłko borówki',,'kar'],
['Sól potasowa','każda ilość','','sól niskosodowa|sól z potasem','ryba',,'pot'],
['Omlet','z 2 jajek, bez soli','jajko 110, olej 3','omlet z jajek|jajecznica','ryba'],
['Kanapka z jajkiem','pół kromki, bez soli','chleb 20, jajko 55, masło 3','chleb z jajkiem','omlet'],
['Owsianka','mała miseczka na wodzie (180 g)','płatki owsiane na wodzie 180','płatki owsiane','omlet'],
['Borówki','pół szklanki (75 g)','borówki 75','borówki amerykańskie','jabłko'],
['Krem z cukinii','miseczka (250 g), bez kostki rosołowej','cukinia 100, cebula 10, olej 4, sól 0.2','zupa z cukinii','kalafior'],
['Cukinia duszona','4 łyżki (100 g), bez soli','cukinia 100, olej 4','cukinia','kalafior'],
['Indyk duszony z marchewką','mała porcja (105 g), bez soli','indyk 80, marchew 25, olej 3','indyk|indyk duszony|gulasz z indyka','ryba']
].map(([n,por,r,al,alt,fix,flag])=>({n,por,x:sum(amounts(r)),al:al.split('|'),alt:alt.split(' '),fix:fix&&{t:fix[0],x:sum(amounts(fix[1]))},flag}));

// Składniki potraw spoza bazy z typową ilością w jednej porcji. Wartości robocze.
const I=Object.fromEntries(Object.entries({'sól lub kostka rosołowa':'sól 1.6','sól potasowa':['','pot'],'ser żółty':'ser żółty 40','ser biały':'twaróg 60','wędlina lub kiełbasa':'kiełbasa 60','boczek lub skwarki':'boczek 25','kiszonki':'kapusta kiszona 80','oliwki lub kapary':'oliwki 25','sos sojowy':'sos sojowy 12','ryba solona lub wędzona':'śledź w zalewie 60, sól 1.5',
'pieczarki lub grzyby':'pieczarki 60','pomidory':'pomidor 80','koncentrat lub sos pomidorowy':'koncentrat pomidorowy 25','ziemniaki':'ziemniaki 120','buraki':'buraki 100','szpinak lub botwina':'szpinak 100','fasola, groch lub soczewica':'fasola 100','suszone owoce':'śliwki suszone 40','banan':'banan 120','awokado':'awokado 70','orzechy lub mak':'mak 25','czekolada lub kakao':'czekolada gorzka 40, cukier 5',
'marchew, cukinia lub kalafior':'marchew 40, cukinia 40','kapusta':'kapusta 80','cebula lub czosnek':'cebula 20','zioła':'','jabłko lub borówki':'jabłko 100',
'makaron':'makaron 120','ryż':'ryż 100','kasza':'kasza gryczana 100','pieczywo':'chleb 50','mąka, ciasto lub panierka':'mąka 30','ciasto na pizzę':'mąka 70, sól 1','cukier, miód lub syrop':'cukier 15',
'mięso chude lub drób':'kurczak 80','mięso tłuste':'wieprzowina tłusta 90','ryba':'dorsz 90','jajka':'jajko 55','mleko lub jogurt':'mleko 120','śmietana lub masło':'śmietana 20, masło 5','olej, mała ilość':'olej 5','smażenie w głębokim tłuszczu':'olej 18',
'alkohol':['','alk'],'surowe mięso, ryba lub owoce morza':['','raw'],'karambola':['','kar'],'dzikie grzyby niewiadomego pochodzenia':['','dzi']}).map(([k,v])=>[k,Array.isArray(v)?{x:sum([]),flag:v[1]}:{x:sum(amounts(v))}]));
function mix(names){const a=names.filter(n=>Object.hasOwn(I,n)).map(n=>I[n]);return{x:plus([sum([]),...a.map(i=>i.x)]),flag:a.map(i=>i.flag).find(Boolean)}}

// Limity z profilu. Liczba spoza zakresu to najpewniej pomyłka lub inna jednostka, więc traktujemy ją jak brak limitu.
const LIM=[['l_sol','sol',1,10],['l_pot','pot',1000,6000],['l_cuk','cuk',10,150],['l_bia','bia',20,200]];
const SAMPLE={sol:5,pot:2000,cuk:45,bia:70}; // przykład dla pustego profilu, to nie są zalecenia
let lim={...SAMPLE};
const num=s=>{const m=String(s??'').replace(/(\d)[\s\u00a0](?=\d{3}(?!\d))/g,'$1').replace(',','.').match(/\d+(\.\d+)?/);return m?+m[0]:NaN};
const limitOf=(k,raw)=>{const[,,lo,hi]=LIM.find(l=>l[1]===k),v=num(raw);return v>=lo&&v<=hi?v:0};

const RANK={ok:0,mid:1,ask:2,no:3},WORD={ok:'Można',mid:'Mało lub po zmianie',no:'Nie',ask:'Zapytaj lekarza'};
const worst=a=>a.reduce((x,y)=>RANK[y]>RANK[x]?y:x,'ok');
const BAN={alk:[['Wątroba','szkodzi wątrobie'],['Cukier','może nagle obniżyć cukier']],raw:[['Wątroba','ryzyko groźnego zakażenia']],pot:[['Nerki','może niebezpiecznie podnieść potas']],kar:[['Nerki','może być trująca przy chorych nerkach']],dzi:[['Wątroba','ryzyko zatrucia']]};
// Progi: jaką część limitu może zająć jedna potrawa (dish) albo cały posiłek (meal). [do tego „można”, powyżej tego „nie”].
// Węglowodany liczymy z limitu na posiłek, resztę z limitu na dobę. Dużo białka nigdy samo nie daje „nie”.
const T={dish:{sol:[.15,.3],pot:[.15,.3],cuk:[.5,1],bia:[.45,Infinity]},meal:{sol:[.35,.5],pot:[.35,.5],cuk:[1,1],bia:[.55,Infinity]}};
const TINY={sol:.1,pot:100,cuk:5,bia:3}; // tyle może być bez podanego limitu
const NAME={sol:'soli',pot:'potasu',cuk:'węglowodanów',bia:'białka'};
const FAT=15,SUGAR=[3,10]; // tłuszcz i cukier dodany w porcji, w gramach
const show1=(k,v)=>k==='sol'?String(Math.round(v*10)/10).replace('.',',')+' g':k==='pot'?Math.round(v/10)*10+' mg':Math.round(v)+' g';

function judge(x,flag,unsure,whole){
 if(BAN[flag])return{v:'no',parts:BAN[flag].map(([o,w])=>[o,'no',w])};
 const t=T[whole?'meal':'dish'];
 const lv=k=>{const v=x[k],l=lim[k];if(!l)return[v>SAMPLE[k]*t[k][1]?'no':v>TINY[k]?'ask':0,(v>SAMPLE[k]*t[k][1]?'dużo ':'brak limitu ')+NAME[k]];
  const s=v/l;return[s>t[k][1]?'no':s>t[k][0]?'mid':0,`${s>t[k][1]||k==='bia'?'dużo':'sporo'} ${NAME[k]}: ${show1(k,v)}, limit ${k==='cuk'?'na posiłek':'na dobę'} ${show1(k,l)}`]};
 const part=(tests,good)=>{const hit=tests.filter(t=>t[0]);if(!hit.length)return['ok',good];const v=worst(hit.map(t=>t[0]));return[v,hit.filter(t=>t[0]===v).map(t=>t[1]).join('. ').replace(/\. (\p{L})/gu,(_,c)=>'. '+c.toUpperCase())]};
 const un=[unsure&&'ask','nieznany składnik'];
 const parts=[['Wątroba',...part([lv('sol'),[x.tlu>FAT&&'mid','dużo tłuszczu: '+Math.round(x.tlu)+' g'],un],'mało soli i tłuszczu')],
  ['Nerki',...part([lv('sol'),lv('pot'),lv('bia'),un],'mieści się w limitach soli, potasu i białka')],
  ['Cukier',...part([[x.slo>=SUGAR[1]?'no':x.slo>=SUGAR[0]&&'mid','dodany cukier: '+Math.round(x.slo)+' g'],lv('cuk'),un],'mało węglowodanów')]];
 let v=worst(parts.map(q=>q[1]));if(v==='ok'&&!LIM.every(l=>lim[l[1]]))v='ask';
 return{v,parts}}
const J=d=>judge(d.x,d.flag,d.un);
// Największa mniejsza porcja, która dostaje „można”.
const smaller=d=>d.flag||d.un||d.x.slo>=SUGAR[1]?'':([[.75,'trzy czwarte'],[.5,'połowę']].find(([f])=>judge(scale(d.x,f)).v==='ok')||[])[1]||'';
