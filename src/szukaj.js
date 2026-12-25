// Rozumienie pytania: z „czy przy cukrzycy mogę zjeść schabowego z ziemniakami?” robi listę potraw z bazy.
// Zasada: jeśli choć jedno słowo o jedzeniu jest nieznane, nie ma oceny. Lepiej dopytać, niż zgadnąć.
function norm(s){return s.toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim()}
const dist=(a,b)=>{let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=r[0];r[0]=i;for(let j=1;j<=b.length;j++){const t=r[j];r[j]=Math.min(r[j]+1,r[j-1]+1,p+(a[i-1]!==b[j-1]));p=t}}return r[b.length]};
// Prosty rdzeń słowa, żeby „bigosu”, „jabłek” i „gryczaną” trafiały w „bigos”, „jabłko” i „gryczana”.
const stem=w=>w.replace(/(?<=^.{3,})(iego|iemu|iami|iach|ymi|imi|ami|ach|ego|emu|iem|iej|ych|ich|ej|em|ym|im|om|ow|ii|ia|ie|iu|io|a|e|i|o|u|y)$/,'').replace(/(?<=^.{2,})iec$/,'c').replace(/(?<=^.{2,})(ek|ec|ier)$/,m=>m==='ier'?'r':m[1]);
const LINK=/^(z|ze|i|oraz|w|we|na|do|od|dla|plus|a|po)$/;
const sig=ws=>ws.filter(w=>!LINK.test(w)).map(stem).sort().join(' ');
const keys=d=>d.keys=[d.n,...d.al].map(norm);
// Sam przymiotnik po innej potrawie zwykle ją opisuje („jogurt grecki”), a nie oznacza drugiej potrawy.
const ADJ=/^(pomidorow|ogorkow|grochow|fasolow|grzybow|brokulow|pieczarkow|jarzynow|kalafiorow|rybn|greck|rusk|slask|jaglan|jeczmienn|gryczan|ukrainsk|pekinsk|leniw|mielon)$/;
let index;const reindex=()=>{index=new Map();for(const d of D)for(const k of keys(d)){const s=sig(k.split(' '));if(!index.has(s))index.set(s,d)}};reindex();
// Słowa pytania, które nic nie mówią o jedzeniu.
const FILL=new Set(`czy ja mi mam sie moge moga mozna wolno moglbym moglabym chce chcialbym chcialabym zjesc jesc zje jem jadac pic wypic napic sprobowac to jest sa ten ta te takim taka taki takiej tej tym jak czym co problemie problem problemach przy diecie dieta chorobie choroba choroby chorej chorym chore chorych chory chora watroba watroby watrobie watrobe marskosci marskosc nerki nerek nerkach nerkami nerka cukrzycy cukrzyca cukrzyce niewydolnosci niewydolnosc wodobrzuszu wodobrzusze stluszczeniu stluszczenie dializach dializy dializie cukrzyk cukrzykowi osoba osobie osobom starsza starszej babcia babci dziadek dziadka mama mamy mojej moja moj dobre dobry dobra zdrowe zdrowy zdrowa bezpieczne bezpieczny bezpieczna szkodzi szkodliwe dozwolone dozwolony zakazane polecane dzis dzisiaj teraz jutro wieczorem rano obiad obiadu sniadanie sniadania kolacje kolacja kolacji deser swieta swieto swiatecznie wigilie wigilii sylwestra sylwester troche malo malutki maly mala male malego malej jednak tylko jeszcze prosze typowy typowa zwykly zwykla zwykle dodatku dodatkiem dodatek bardzo byc bylo ile czasem codziennie mieć miec kawalek kawalka kawalkiem`.split(/\s+/));
const NUM={pol:.5,polowa:.5,polowe:.5,polowka:.5,jeden:1,jedna:1,jedno:1,jedna:1,dwa:2,dwie:2,dwoch:2,trzy:3,trzech:3,cztery:4,czterech:4,piec:5,szesc:6,siedem:7,osiem:8,dziewiec:9,dziesiec:10,duzo:2,duzy:2,duza:2,duze:2,duzego:2,duzej:2,podwojna:2,podwojny:2};
const UNIT=new Set('szt sztuk plaster plasterk plastr kromk lyzk lyzeczk szklank kubk kubeczk kubek garsc garstk misk miseczk talerz talerzyk porcj kostk galk filizank kieliszk lampk opakowan g gram ml dag deko'.split(' ')),TOUCH=new Set('kieliszk lampk'.split(' '));
// Dodatki, które doliczamy do potrawy: [produkt, gramy].
const ADD=Object.fromEntries(Object.entries({'cukier słodzony słodzona słodzone':'cukier 10','masło':'masło 5','śmietana':'śmietana 20','majonez':'majonez 15','sól solony solona słony słona osolony posolony posolone':'sól 0.8','olej oliwa':'olej 5','sos sojowy':'sos sojowy 12','cebula cebulka':'cebula 20','cytryna koperek pietruszka szczypiorek zioła pieprz czosnek cynamon bazylia majeranek oregano tymianek imbir':''}).flatMap(([k,v])=>k==='sos sojowy'?[]:k.split(' ').map(w=>[stem(norm(w)),amounts(v)])));
const CUT={sol:['sól'],cukr:['cukier','miód'],masl:['masło'],smietan:['śmietana'],majonez:['majonez'],bekon:['boczek'],bocz:['boczek'],boczk:['boczek'],ser:['ser żółty','feta','mozzarella'],cebul:['cebula'],ziemniak:['ziemniaki','ziemniaki surowe'],kielbas:['kiełbasa'],makaron:['makaron'],panierk:['bułka tarta']};
const label=f=>String(Math.round(f*100)/100).replace('.',',');

// Ile porcji z bazy oznacza „3 plasterki” albo „200 g”. null: nie da się przeliczyć.
function portions(d,n,unit){const por=norm(d.por),g=d.por.match(/\((\d+) (?:g|ml)\)/)?.[1];
 if(/^(g|gram|ml|dag|deko)$/.test(unit||''))return g?n*(/^d/.test(unit)?10:1)/g:null;
 const m=por.match(/^(?:z )?(\d+|pol) (\w+)/),c=m?(m[1]==='pol'?.5:+m[1]):por.startsWith('szklanka')||por.startsWith('mala szklanka')||por.startsWith('filizanka')?1:0,u=m?stem(m[2]):stem(por.split(' ')[0]);
 if(!unit)return c?n/c:null;
 return c&&(u===unit||/^sztuk|^szt/.test(unit)&&/^(mal|sredn|sztuk|jajk)/.test(u))?n/c:n>1?n:unit==='porcj'?n:1}

/* Zwraca {d, rest, found, note}. d: potrawa albo złożony posiłek, gotowe do oceny. rest: słowa, których nie znamy. found: rozpoznane części. */
function parse(q){
 const raw=q.replace(/wód(?=[aęyą]( |$))/gi,'wódk').replace(/½|1\/2/g,' pol ').replace(/(\d)[.,](\d)/g,'$1p$2').replace(/[,;+&]/g,' oraz ');
 const w=norm(raw).split(' ').filter(Boolean),items=[],rest=[],cut=[];let n=null,unit=null,either=false,note='';
 for(let i=0;i<w.length;){
  let hit=null,L=Math.min(7,w.length-i);
  if(!LINK.test(w[i]))for(;L>0;L--){const ws=w.slice(i,i+L);if(LINK.test(ws[L-1]))continue;hit=index.get(sig(ws));if(hit&&L===1&&ADJ.test(stem(w[i]))&&items.length&&i&&!LINK.test(w[i-1]))hit=null;if(hit)break}
  if(hit){let f=1;if(n!==null){const p=portions(hit,n,unit);if(p===null)note=`Nie umiem przeliczyć ilości. Ocena dotyczy porcji: ${hit.por}. Zmień ją niżej.`;else f=p}
   items.push(f===1?hit:times(hit,f));n=unit=null;i+=L;continue}
  const t=w[i],s=stem(t);
  if(t==='bez'&&w[i+1]){let j=i+1;while(FILL.has(w[j]))j++;const c=stem(w[j]||'');if(CUT[c])cut.push(c);else rest.push('bez '+(w[j]||''));i=j+1;continue}
  if(/^(lub|albo|czy)$/.test(t)&&items.length){either=true;i++;continue}
  if(LINK.test(t)||FILL.has(t)){i++;continue}
  if(t in NUM||/^\d+(p\d+)?$/.test(t)){n=t in NUM?NUM[t]:+t.replace('p','.');i++;continue}
  if(UNIT.has(s)||UNIT.has(t)){if(n===null&&/^(g|gram|ml|dag|deko)$/.test(s))rest.push(t);else{if(n===null)n=1;unit=UNIT.has(s)?s:t}i++;continue}
  if(Object.hasOwn(ADD,s)){const p=items[items.length-1],r=ADD[s];if(p&&!p.flag){const all=[...p.r,...r];items[items.length-1]={...p,n:p.n+(r.length?' + '+r[0][0]:''),r:all,x:sum(all),fix:0,mod:1}}else if(!p)items.push({n:r.length?'Dodatek: '+r[0][0]:'Przyprawy bez soli',por:'typowa ilość',r,x:sum(r),al:[],alt:['jajko']});i++;continue}
  // „przy spironolaktonie”: lek zapisany w profilu już zaostrza ocenę, a niezapisany trzeba najpierw dopisać.
  const mg=t.length>3&&MEDS.filter(g=>g[1].test(t));if(mg?.length){if(!mg.every(g=>ctx.med[g[0]])){rest.push(t);note='Dopisz ten lek w profilu. Od niego zależy odpowiedź.'}i++;continue}
  rest.push(t);i++}
 // „bez soli”: odejmujemy produkt z przepisu. Cukru, który jest w gotowym wyrobie, odjąć się nie da.
 for(const c of cut)items.forEach((d,k)=>{if(d.flag)return;if(c==='cukr'&&d.r.some(([p])=>P[p][5]&&!CUT.cukr.includes(p))){rest.push('bez cukru');return}
  const r=d.r.filter(([p])=>!CUT[c].includes(p));if(r.length<d.r.length)items[k]={...d,n:d.n+' bez '+(c==='sol'?'soli':c==='cukr'?'cukru':CUT[c][0]),r,x:sum(r),fix:0,mod:1}});
 const bad=items.find(d=>BAN[d.flag]&&!rest.some(r=>/^bez/.test(r)));
 const al=algIn([],norm(q)); // sam wyraz „orzechowe” wystarczy, żeby ostrzec uczulonego
 let d=null;
 if(bad)d=bad;
 else if(!items.length&&al.length)d={n:q.trim()[0].toUpperCase()+q.trim().slice(1),por:'każda ilość',r:[],x:sum([]),al:[],alt:['jabłko'],un:1};
 else if(!rest.length&&!either&&items.length===1)d=items[0];
 else if(!rest.length&&!either&&items.length>1){const r=items.flatMap(i=>i.r||[]);d={n:items.map((i,k)=>k?i.n[0].toLowerCase()+i.n.slice(1):i.n).join(', '),por:'cały posiłek',items,r,x:plus(items.map(i=>i.x)),al:[],alt:[],flag:undefined}}
 if(d&&d.items&&d.items.some(i=>i.flag))d={...d,alt:[]};
 return{d:d&&(d.items||d.mod||d.f||!d.keys)?{...d,q}:d,rest,found:items,either,note}}
const find=q=>D.find(d=>d.keys.includes(norm(q)))||parse(q).d;
// Podobne nazwy są tylko podpowiedzią: człowiek musi potwierdzić, o którą potrawę chodzi.
function similar(q){q=norm(q).split(' ').filter(w=>!FILL.has(w)).join(' ');if(q.length<3)return[];
 return D.map(d=>[d,Math.min(...d.keys.map(k=>k.startsWith(q)?0:k.includes(' '+q)?1:q.length>3&&dist(q,k)<=Math.ceil(q.length/5)?2:
  q.length>3&&q.split(' ').some(w=>w.length>3&&k.split(' ').some(x=>x.length>3&&(stem(w)===stem(x)||dist(w,x)<=(w.length>5?1:0))))?3:9))])
 .filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]).slice(0,5).map(x=>x[0])}
