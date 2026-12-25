
// Dzienniczek: co było zjedzone i ile osoba waży. Tylko na telefonie, 30 dni.
const KEEP=30;
const before=(now,days)=>dayKey(new Date(now.getFullYear(),now.getMonth(),now.getDate()-days));
const recent=(o,now)=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>k>=before(now,KEEP)).sort());
// Zapisujemy gotowe liczby, więc późniejsza zmiana przepisu nie zmienia historii. u: składu nie znamy w całości.
const eaten=(d,now)=>({t:String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),n:d.n[0].toUpperCase()+d.n.slice(1)+(d.f&&d.f!==1?` × ${label(d.f)}`:''),x:d.flag||!d.r?.length&&d.un?null:Object.fromEntries(['sol','pot','cuk','bia'].map(k=>[k,Math.round((d.x[k]||0)*100)/100])),u:!!(d.flag||d.un)});
const dayTotal=list=>({x:Object.fromEntries(['sol','pot','cuk','bia'].map(k=>[k,(list||[]).reduce((a,e)=>a+(e.x?.[k]||0),0)])),unknown:(list||[]).filter(e=>e.u||!e.x).map(e=>e.n)});
// Ile zjedzono dziś. Ustawia ekran, a J() dolicza to do każdej oceny. Licznik może ocenę tylko zaostrzyć.
let today={sol:0,pot:0};
function overDay(d){if(d.flag)return'';const hit=['sol','pot'].filter(k=>lim[k]&&today[k]>0&&d.x[k]>TINY[k]&&today[k]+d.x[k]>lim[k]);
 return hit.map(k=>`razem z tym, co już zjedzone, wyjdzie ${show1(k,today[k]+d.x[k])} ${NAME[k]}, a limit na dobę to ${show1(k,lim[k])}`).join('. ')}
function J(d){const r=J0(d),o=overDay(d);return o?{v:worst([r.v,'mid']),parts:[...r.parts,['Dziś','mid',o]]}:r}
/* Waga: {dzień: kg}. Przybranie ponad 2 kg w tydzień albo spadek ponad 0,5 kg dziennie to powód do telefonu.
   Źródła: VA, ulotka o wodobrzuszu (ponad 5 funtów w tydzień), BSG/BASL 2021 (leki moczopędne: spadek najwyżej 0,5 kg na dobę bez obrzęków). */
const okWeight=v=>v>=30&&v<=250;
function weightNote(log){const a=Object.entries(log||{}).sort(),n=a.length;if(n<2)return{level:'',text:n?'Zapisano. Zważ się znowu za dzień lub dwa, a porównam.':''};
 const at=k=>Date.UTC(...k.split('-').map((x,i)=>i===1?x-1:+x))/864e5,[d1,last]=a[n-1],kg=v=>String(Math.round(v*10)/10).replace('.',','),prev=a.slice(0,-1).filter(([k])=>at(d1)-at(k)<=7);
 if(!prev.length)return{level:'',text:'Poprzedni pomiar jest sprzed ponad tygodnia, więc nie porównuję.'};
 const up=prev.reduce((m,e)=>last-e[1]>last-m[1]?e:m),down=prev.filter(([k,v])=>at(d1)-at(k)>=2&&v-last>=1.5&&(v-last)/(at(d1)-at(k))>.5)[0],days=k=>{const x=at(d1)-at(k);return x===1?'1 dzień':x+' dni'};
 if(last-up[1]>=2)return{level:'up',text:`Waga wzrosła o ${kg(last-up[1])} kg w ${days(up[0])}. To może być zbierająca się woda. Zadzwoń do lekarza lub poradni jeszcze dziś. Przy duszności, gorączce lub bólu brzucha dzwoń na 112.`};
 if(down)return{level:'down',text:`Waga spadła o ${kg(down[1]-last)} kg w ${days(down[0])}. To szybko. Zadzwoń do lekarza, zwłaszcza przy lekach moczopędnych. Nie zmieniaj leków bez niego.`};
 const c=last-prev[0][1];return{level:'',text:`Zmiana w ${days(prev[0][0])}: ${c>0?'+':''}${kg(c)} kg.`}}

// Wyniki badań się starzeją. Po 90 dniach albo bez daty przypominamy, chyba że ktoś odłożył to na później.
const LABS=['potas','egfr','kreatynina','fosfor','sod','albumina','hba1c','glukoza'],OLD=90;
function labsNote(p,now,snooze=''){if(!LABS.some(k=>p[k])||snooze>dayKey(now))return'';
 if(!p.databadan)return'Dopisz datę badań, a przypomnę, gdy wyniki będą stare.';
 const days=Math.round((new Date(dayKey(now)+'T12:00')-new Date(p.databadan+'T12:00'))/864e5);
 return days<0?'Data badań jest z przyszłości. Popraw ją.':days>OLD?`Zapisane wyniki mają ${days} dni i mogą być nieaktualne. Zapytaj lekarza, czy powtórzyć badania.`:''}
