
/* Choroby i leki z profilu, brane pod uwagę jednocześnie.
   Zasada: mogą ocenę tylko zaostrzyć albo dopisać wyjaśnienie. Nigdy jej nie łagodzą i nie mówią nic o dawkach.
   Źródła są w README. Lek, którego tu nie ma, jest wymieniony w profilu jako niesprawdzony. */
const MEDS=[ // [id, jak rozpoznać, zasada pokazywana w profilu]
 ['k',KMED,'może podnosić potas. Dlatego potas oceniam ostrzej. Nie używaj soli potasowej.'],
 ['war',WARF,'zależy od witaminy K. Szpinak, sałatę, brokuły i kapustę jedz stale w podobnej ilości, a nie raz dużo, raz wcale. Nie pij soku grejpfrutowego ani żurawinowego.'],
 ['gre',/s[iy]m[wv]a|zocor|vasilip|ator[wv]a|atoris|sortis|tulip|torvacard|lo[wv]astat|felodyp|plendil|nifedyp|cordafen|nimodyp|amiodaron|cordarone|opacorden|karbamazep|tegretol|amizepin|neurotop|takrolimus|tacrolimus|prograf|advagraf|envarsus|cyklosporyn|ciclospor|sandimmun|equoral|syrolimus|rapamune|kolchicyn|colchicum|buspiron|cylostazol|cilostazol|werapamil|verapamil|staveran|isoptin|ranolazyn|ranexa|s[iy]ldenafil|tadalafil|budezonid|entocort|diazepam|relanium/,'nie łączy się z grejpfrutem i pomelo. Mogą nasilić działanie leku.'],
 ['nab',/cypro|cipro|proxacin|norfloks|norflox|nolicin|(^| )tetracykl|oksytetracykl|oxytetracycl/,'słabiej działa z nabiałem. Zachowaj 2 godziny odstępu od mleka, jogurtu, kefiru i sera.'],
 ['tar',/le[wv]ot[hy]*ro[kx]|euthyrox|letrox|eltroxin/,'zwykle bierze się na czczo, 30 do 60 minut przed śniadaniem, kawą i herbatą.'],
 ['kos',/alendron|r[iy]zedron|ibandron|fosamax|ostenil|ostemax|ostolek|actonel|bonviva/,'bierze się na czczo i popija tylko wodą z kranu. Jedzenie, kawa, mleko i sok dopiero po czasie podanym w ulotce, zwykle co najmniej 30 minut.'],
 ['fer',/zelaz|ferr|hemofer|sorbifer|tardyferon|ascofer/,'słabiej się wchłania z herbatą, kawą, nabiałem i jajkami. Zachowaj 2 godziny odstępu.'],
 ['lin',/linezolid|zyvoxid/,'nie łączy się z dojrzałymi serami, wędlinami, podrobami, rybami w zalewie i sosem sojowym. Mogą gwałtownie podnieść ciśnienie.'],
 ['lit',/(^| )(litu|lithium|lit|litowy)( |$)/,'zależy od soli i wody. Nie zmieniaj nagle ilości soli ani płynów. Przy diecie z małą ilością soli zapytaj lekarza o kontrolę litu.'],
 ['moc',/furosemid|torasemid|diuver|trifas|toramide|hydrochloro|indapamid|tertensif|chlortalidon/,'usuwa wodę z organizmu i może zmieniać potas. Pilnuj limitu soli. Nie jedz więcej potasu bez zgody lekarza.'],
 ['ins',/insulin|lantus|toujeo|abasaglar|tresiba|levemir|novorapid|novomix|humalog|humulin|liprolog|gensulin|polhumin|apidra|fiasp|insulatard|actrapid|mixtard|ryzodeg/,'może obniżyć cukier za mocno. Nie pomijaj posiłków.'],
 ['su',/gli(mep|kla|cla|piz|kwi|ben)|amaryl|diaprel|diagen|symglic|glibetic|repaglinid/,'może obniżyć cukier za mocno. Nie pomijaj posiłków.'],
 ['aka',/akarboz|acarbos|glucobay|adeksa/,'spowalnia trawienie zwykłego cukru. Przy niskim cukrze weź glukozę z apteki, a nie słodką herbatę.']];
const NOMED=/^(tablet|kaps|rano|wieczor|poludn|noc|przed|po|na|co|dwa|raz|razy|dziennie|dorazn|brak|nie|zadn|kropl|syrop|zastrzyk|wedlug|jesli|przy|sniadani|obiad|kolacj|posil|jedzeni|mg|jedn|pol|leki|lek|suplement|oraz|w|z|i|od|do|czczo|saszet|amp|dawk)/;
// Każdy wpis osobno: które zasady pasują i jakim słowem ktoś nazwał lek.
function readMeds(text){const by={},unk=[];
 for(const line of String(text||'').split(/[\n,;]+/)){const t=norm(line);if(!t)continue;const raw=line.split(/[\s()/]+/).filter(x=>norm(x)),ws=raw.map(norm),say=i=>raw[i].replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,'').toLowerCase();let hit=0;
  for(const[id,re]of MEDS)if(re.test(t)){hit=1;const i=ws.findIndex(w=>re.test(w)),w=i<0?t:say(i);(by[id]??=[]).includes(w)||by[id].push(w)}
  const w=ws[0];if(!hit&&/^[a-z]/.test(w)&&w.length>3&&!NOMED.test(w)&&!unk.includes(say(0)))unk.push(say(0))}
 return{by,unk}}
const YES=v=>v==='Tak';
function readHealth(p,by){const v=k=>num(p[k]),ins=YES(p.insulina)||!!by.ins,egfr=v('egfr'),dial=YES(p.dializy);
 return{mar:p.watroba==='Marskość'||YES(p.wodobrzusze)&&/^(Zapalenie|Inna choroba)$/.test(p.watroba||''),liv:!!p.watroba&&!/^(Nie wiem|Zdrowa)$/.test(p.watroba),asc:YES(p.wodobrzusze),enc:YES(p.encefalopatia),dial,
  ckd:dial||egfr>0&&egfr<60,late:dial||egfr>0&&egfr<30,dm:ins||!!by.su||!!by.aka||/^(Typ|Inna)/.test(p.cukrzyca||''),low:ins||!!by.su}}

// Leki, które zmieniają samą ocenę potrawy.
const TYR=[['no',['ser żółty','ser topiony','camembert','feta','kiełbasa','wędlina','boczek','pasztet','wątróbka','sos sojowy','tofu','śledź w zalewie']],['mid',['śmietana','jogurt','kefir','czekolada gorzka']]];
const VITK=['szpinak','sałata','brokuły','brokuły surowe','kapusta'];
const said=id=>ctx.med[id].join(', ');
function medPart(names,flag){const hit=[];
 if(flag==='gre'&&(ctx.med.gre||ctx.med.war))hit.push(['no',`grejpfrut może niebezpiecznie nasilić działanie leku: ${[...new Set([...(ctx.med.gre||[]),...(ctx.med.war||[])])].join(', ')}`]);
 if(ctx.med.war&&names.some(n=>VITK.includes(n)))hit.push(['mid',`dużo witaminy K. Przy leku ${said('war')} jedz stale podobną ilość`]);
 if(ctx.med.lin)for(const[v,ps]of TYR){const x=names.filter(n=>ps.includes(n));if(x.length)hit.push([v,`${x.join(', ')} przy leku ${said('lin')} może gwałtownie podnieść ciśnienie`])}
 return hit.length?[['Leki',worst(hit.map(h=>h[0])),hit.map((h,i)=>i?h[1][0].toUpperCase()+h[1].slice(1):h[1]).join('. ')]]:[]}

// Wyjaśnienie pod oceną: co zdecydowało i gdzie zalecenia dla dwóch chorób się rozchodzą.
const WHO={'Wątroba':['wątroba','wątroby'],'Nerki':['nerki','nerek',1],'Cukier':['cukier','cukru'],'Alergia':['alergia'],'Leki':['leki','',1],'Dziś':['to, co już dziś zjedzone']};
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' i '+a.at(-1);
function decided(r){const three=r.parts.filter(p=>WHO[p[0]][1]),good=three.filter(p=>p[1]==='ok').map(p=>WHO[p[0]][1]);
 if(r.v==='ok')return'To danie pasuje jednocześnie do wątroby, nerek i cukru.';
 const bad=r.parts.filter(p=>p[1]===r.v).map(p=>p[0]);if(!good.length||!bad.length||r.v==='ask')return'';
 return`Ocenę ${bad.length>1||WHO[bad[0]][2]?'obniżają':'obniża'} ${list(bad.map(o=>WHO[o][0]))}. Dla ${list(good)} danie jest w porządku, ale liczy się najostrzejsza ocena.`}
const DAIRY=['mleko','jogurt','kefir','twaróg','śmietana','ser żółty','ser topiony','feta','mozzarella','camembert','lody','sernik'];
const PROT='Białko: wątroba go potrzebuje, a chore nerki źle znoszą jego nadmiar. Dlatego liczy się limit od lekarza. Nie ograniczaj białka bez jego zgody.';
function whyNotes(d,r){const c=ctx.cond,m=ctx.med,out=[decided(r)],g=ps=>(d.r||[]).reduce((a,[n,x])=>a+(ps.includes(n)?x:0),0),has=ps=>(d.r||[]).some(([n])=>ps.includes(n)),dairy=g(DAIRY)>=30;
 if(r.v!=='no'||!d.flag){
  if(d.x.bia>=15&&c.mar&&c.ckd)out.push(c.dial?'Białko: przy marskości i przy dializach jest bardzo potrzebne. Ile dokładnie, ustala lekarz lub dietetyk.':PROT);
  if(m.nab&&dairy)out.push(`Leki: ${said('nab')} i nabiał rozdziel o 2 godziny. Razem lek działa słabiej.`);
  if(m.fer&&(dairy||has(['kawa','herbata','jajko'])))out.push(`Leki: ${said('fer')} weź 2 godziny przed tym daniem lub po nim. Razem słabiej się wchłania.`);
  if(m.tar&&has(['kawa','herbata']))out.push(`Leki: ${said('tar')} weź 30 do 60 minut przed kawą lub herbatą.`);
  if(m.kos&&(dairy||has(['kawa','herbata','sok pomarańczowy','sok jabłkowy','sok pomidorowy'])))out.push(`Leki: ${said('kos')} popija się tylko wodą. To danie dopiero po czasie podanym w ulotce.`)}
 if(c.low&&d.x.slo>=SUGAR[0])out.push('Wyjątek: gdy cukier spadnie poniżej 70, coś słodkiego jest potrzebne od razu.'+(m.aka?' Przy akarbozie musi to być glukoza z apteki.':c.ckd&&d.r?.some(([n])=>/^sok (pom|pomi)/.test(n))?' Przy chorych nerkach lepsza jest glukoza lub cukier niż ten sok, bo sok ma dużo potasu.':''));
 return out.filter(Boolean)}

// Karta „Na co uważać”: wszystkie choroby i leki z profilu razem. [nagłówek, zdania]
function careList(p={}){const c=ctx.cond,m=ctx.med,kg=num(p.waga),out=[];
 const ill=[c.mar?'marskość lub zaawansowana choroba wątroby':c.liv&&'choroba wątroby',c.asc&&'wodobrzusze lub obrzęki',c.enc&&'epizody splątania',c.dial?'dializy':c.ckd&&'chore nerki',c.dm&&'cukrzyca'].filter(Boolean),a=[];
 if(c.mar&&c.ckd&&!c.dial)a.push(PROT+(lim.bia&&kg>=30?` Twój limit to ${(lim.bia/kg).toFixed(1).replace('.',',')} g na kilogram wagi. Zalecenia ogólne to 1,2 do 1,5 g przy marskości i około 0,8 g przy chorych nerkach, więc upewnij się, że lekarz brał pod uwagę obie choroby.`:''));
 else if(c.dial)a.push('Dializy zabierają białko, więc potrzeba go więcej niż przed dializami. Ilość ustala lekarz lub dietetyk.');
 else if(c.mar)a.push('Przy marskości białko jest potrzebne. Nie ograniczaj go bez zgody lekarza.');
 if(c.asc||c.ckd)a.push('Sól zatrzymuje wodę i obciąża '+(c.asc&&c.ckd?'wątrobę i nerki':c.asc?'organizm przy wodobrzuszu':'nerki')+'.'+(lim.sol>(c.ckd?5:6.5)?` Twój limit to ${show1('sol',lim.sol)}, a zwykle zaleca się ${c.ckd?'mniej niż 5 g':'5 do 6,5 g'}. Potwierdź go u lekarza.`:' Pilnuj limitu na cały dzień.'));
 if(ctx.why.length)a.push('Potas oceniam ostrzej. Powód: '+ctx.why.join(', ')+'.');
 if(c.dial)a.push('Fosfor: uważaj na wędliny, sery topione, colę i podroby.');
 if(c.mar)a.push('Nie rób długich przerw w jedzeniu. Jedz śniadanie i małą przekąskę przed snem'+(c.dm?', dobraną z lekarzem do leków na cukier':'')+'.');
 if(c.enc)a.push('Przy epizodach splątania nie głoduj i nie obcinaj białka. Nowe splątanie lub senność: dzwoń na 112.');
 if(c.low&&c.ckd)a.push('Niski cukier przy chorych nerkach: lepsza glukoza lub cukier niż sok pomarańczowy, bo sok ma dużo potasu.');
 if(ill.length)out.push(['Choroby: '+ill.join(', '),a]);
 const ms=MEDS.filter(([id])=>m[id]).map(([id,,t])=>[said(id),t]);
 if(ms.length)out.push(['Leki',ms.map(([w,t])=>w[0].toUpperCase()+w.slice(1)+': '+t)]);
 if(ctx.munk.length)out.push(['Nie sprawdzam jedzenia dla tych leków',[ctx.munk.join(', ')+'. Zapytaj farmaceutę lub lekarza, czy trzeba czegoś unikać. Sprawdź też, czy nazwa jest dobrze zapisana.']]);
 return out}
