// Zastępuje na zwykłej stronie funkcje, które w prototypie dawał claude.ai.
// Profil, historia i potrawy zostają w pamięci tej przeglądarki. AI działa dopiero po wpisaniu kodu rodziny.
{
const PRE='zjesc:',get=k=>{try{return JSON.parse(localStorage.getItem(PRE+k))}catch{return null}};
const put=(k,v)=>localStorage.setItem(PRE+k,JSON.stringify(v));
const fail=code=>Object.assign(new Error(code),{code});
const code=()=>get('kod')||'';
// Bez kodu formularz stoi na górze Profilu, w miejscu zdjęć. Po włączeniu schodzi na dół.
// Wielkość tekstu ustawiamy od razu, żeby strona nie skakała po wczytaniu.
{const n=get('conf')?.size;if(n>100)document.documentElement.style.fontSize=n+'%'}
// Link z zaproszeniem (#kod=...) sam wpisuje kod rodziny. Część po # nie trafia na serwer.
const invite=location.hash.match(/^#kod=(.+)$/);if(invite){try{put('kod',decodeURIComponent(invite[1]).trim())}catch{}history.replaceState(null,'',location.pathname)}
const showAi=()=>{const on=!!code(),k=document.getElementById('kodf');document.documentElement.classList.toggle('ai',on);
 if(k)on?document.getElementById('prof').append(k):document.getElementById('photos').before(k)};showAi();

async function call(body,signal,kod=code()){
 let r;try{r=await fetch('/api/ai',{method:'POST',signal,headers:{'content-type':'application/json','x-kod':encodeURIComponent(kod)},body:JSON.stringify(body)})}
 catch(e){throw fail(e.name==='AbortError'?'cancelled':'offline')}
 const j=await r.json().catch(()=>({}));if(!r.ok)throw fail(j.code||'upstream');return j}
// Zdjęcia zmniejszamy na telefonie: szybciej, taniej i bez danych o miejscu zrobienia.
async function shrink(f){let b;try{b=await createImageBitmap(f,{imageOrientation:'from-image'})}catch{throw fail('image_rejected')}
 const k=Math.min(1,1900/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);
 c.getContext('2d').drawImage(b,0,0,c.width,c.height);b.close();return{type:'image/jpeg',data:c.toDataURL('image/jpeg',.82).split(',')[1]}}
const list=x=>typeof x==='string'?[{role:'user',content:x}]:x;
const sample=async(x,o={})=>{const r=await call({messages:list(x)},o.signal);o.onText?.({text:r.text});return r};
sample.limits=async()=>({images:{maxCount:4}});
sample.json=async(x,o={})=>{const images=[];for(const f of o.images||[])images.push(await shrink(f));
 const{text}=await call({messages:list(x),images},o.signal),m=text.match(/\{[\s\S]*\}/);try{return JSON.parse(m[0])}catch{throw fail('bad_json')}};

const db={doc:p=>{const k=p.split('/').pop();return{
 get:async()=>{const v=get(k);return{exists:v!==null,data:()=>v,metadata:{fromCache:false}}},
 set:async v=>{put(k,v);navigator.storage?.persist?.().catch(()=>{})}}}};

const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function dictation(){if(!SR)return null;const h={};let r;
 return{onState:f=>h.s=f,onPartial:f=>h.p=f,onFinal:f=>h.f=f,stop:async()=>r?.stop(),
 start:()=>new Promise((ok,no)=>{r=new SR();r.lang='pl-PL';r.interimResults=true;
  r.onstart=()=>{h.s?.({state:'listening'});ok()};r.onend=()=>h.s?.({state:'idle'});
  r.onerror=e=>no(fail(e.error==='not-allowed'?'not_granted':e.error));
  r.onresult=e=>{const x=e.results[e.results.length-1];h[x.isFinal?'f':'p']?.({text:x[0].transcript})};r.start()})}}

window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>'ja'}:n==='sample'?(code()?sample:null):n==='dictation'?dictation():null};

document.addEventListener('DOMContentLoaded',()=>{showAi();
 const $=i=>document.getElementById(i),st=$('kodst'),MSG={bad_code:'Kod się nie zgadza.',sampling_disabled:'Serwer AI nie jest jeszcze włączony.',offline:'Brak internetu. Spróbuj później.',bad_key:'Kod jest dobry, ale OpenAI odrzuca klucz. Sprawdź OPENAI_API_KEY w Netlify.',no_model:'Kod jest dobry, ale klucz OpenAI nie ma dostępu do modelu.'};
 if(code())$('kod').value=code();
 // Zapisuje kod po sprawdzeniu. Zwraca pusty tekst albo opis błędu.
 window.familyCode=async k=>{if(!k){const had=code();put('kod','');showAi();return had?'':'Wpisz kod rodziny.'}
  try{await call({ping:true},undefined,k);put('kod',k);$('kod').value=k;showAi();return''}catch(x){return MSG[x.code]||'Coś poszło nie tak. Spróbuj jeszcze raz.'}};
 $('kodf').onsubmit=async e=>{e.preventDefault();const k=$('kod').value.trim();
  if(!k){put('kod','');showAi();st.textContent='Funkcje AI są wyłączone.';return}
  st.textContent='Sprawdzam…';const m=await window.familyCode(k);st.textContent=m||'Gotowe. Czat i zdjęcia są włączone.';
  if(!m){$('labst').textContent='Kod przyjęty. Możesz już dodać zdjęcia wyników. Czat jest w menu na górze.';$('photos').scrollIntoView();$('photos').querySelector('h3').focus({preventScroll:true})}};
 let ask;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;$('install').hidden=false});
 $('install').onclick=()=>{ask?.prompt();$('install').hidden=true};
 addEventListener('appinstalled',()=>{$('install').hidden=true});
});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
}
