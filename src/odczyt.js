
// Dane przepisane przez AI ze zdjęć. AI tylko przepisuje liczbę i jednostkę z kartki, a przelicza je ten plik.
const CONV={kreatynina:[[/mol/,v=>v/88.4]],glukoza:[[/mmol/,v=>v*18]],fosfor:[[/mmol/,v=>v*3.1]],albumina:[[/^g\/l$/,v=>v/10]],hba1c:[[/mmol/,v=>v*.0915+2.15]],
 l_sol:[[/^mg/,v=>v/1000]],l_pot:[[/mmol/,v=>v*39.1],[/^g/,v=>v*1000]],l_cuk:[[/ww|wymien/,v=>v*10]]};
const SODIUM=[[/mmol/,v=>v*.05844],[/^mg/,v=>v*.0025],[/^g/,v=>v*2.5]]; // limit sodu na limit soli
const isDay=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')&&!isNaN(new Date(s)),plDay=s=>s.split('-').reverse().join('.');
const show2=(k,v)=>k==='l_pot'?String(Math.round(v)):String(Math.round(v*10)/10).replace('.',',');
const PORY={rano:'08:00',poludnie:'13:00',wieczor:'20:00',noc:'22:00'};
// Łączy odczyty kilku paczek zdjęć. Przy tym samym badaniu wygrywa nowszy wynik.
function mergeRead(list){const out={liczby:{},wybor:{},tekst:{},pory:[],nieczytelne:[]},arr=x=>Array.isArray(x)?x.map(String):[];
 for(const r of list){for(const[k,x]of Object.entries(r?.liczby||{})){if(!x||typeof x!=='object')continue;const d=isDay(x.d)?x.d:isDay(r.data)?r.data:'',o=out.liczby[k];if(!o||d>=o.d)out.liczby[k]={w:x.w,j:x.j,d}}
  for(const[k,v]of Object.entries(r?.wybor||{}))if(v&&v!=='Nie wiem')out.wybor[k]=v;
  for(const[k,v]of Object.entries(r?.tekst||{}))if(typeof v==='string'&&v.trim()&&!(out.tekst[k]||'').includes(v.trim()))out.tekst[k]=(out.tekst[k]?out.tekst[k]+'\n':'')+v.trim();
  out.pory.push(...arr(r?.pory));out.nieczytelne.push(...arr(r?.nieczytelne))}
 return out}
/* Zamienia odczyt na pola profilu: set = [pole, wartość, opis dla człowieka], times = godziny leków, bad = nieczytelne. */
function readFields(r,F,weight){const set=[],n=r.liczby,labs=Object.keys(n).filter(k=>LABS.includes(k)&&n[k].d).map(k=>n[k].d).sort(),newest=labs.pop()||'';
 const raw=x=>`Na kartce: ${x.w} ${x.j||'(brak jednostki)'}.`,ok=x=>x&&!isNaN(num(x.w)),unit=x=>String(x.j||'').trim().toLowerCase();
 const conv=(x,rules)=>{const c=(rules||[]).find(q=>q[0].test(unit(x)));return c&&c[1](num(x.w))};
 for(const[k,,t]of F){
  if(t==='n'){const x=n[k],kg=num(n.waga?.w)||num(weight);
   if(k==='l_sol'&&!ok(x)&&ok(n.l_sod)){const v=conv(n.l_sod,SODIUM);if(v)set.push([k,show2(k,v),`Na kartce: sód ${n.l_sod.w} ${n.l_sod.j}. Przeliczone na sól.`]);continue}
   if(!ok(x))continue;
   if(k==='l_bia'&&/kg/.test(unit(x))){if(kg>=30)set.push([k,show2(k,Math.round(num(x.w)*kg)),`Na kartce: ${x.w} ${x.j}. Przeliczone dla wagi ${String(kg).replace('.',',')} kg.`]);continue}
   const v=conv(x,CONV[k]),old=LABS.includes(k)&&x.d&&newest&&(new Date(newest)-new Date(x.d))/864e5>30?` Wynik z ${plDay(x.d)}, starszy niż pozostałe.`:'';
   set.push([k,v===undefined?String(x.w):show2(k,v),raw(x)+old])}
  else if(Array.isArray(t)){const v=r.wybor[k];if(t.includes(v))set.push([k,v,''])}
  else if(t==='a'){if(r.tekst[k])set.push([k,r.tekst[k],''])}}
 if(newest)set.push(['databadan',newest,'']);
 return{set,times:cleanTimes(r.pory.map(p=>PORY[norm(p)]||p)),bad:[...new Set(r.nieczytelne)]}}
