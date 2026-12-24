
// Przypominajka o lekach. Pyta tylko, czy leki są wzięte. Nie zna dawek i nie mówi, co zrobić z pominiętą dawką.
const dayKey=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
const EARLY=60,OVERNIGHT=6*60; // od ilu minut przed porą można odhaczyć; jak długo po północy pytamy o wczorajszą dawkę
// Godziny „8”, „8.30” i „08:30” zapisujemy tak samo. Zła godzina znika, powtórzona też.
const cleanTimes=a=>[...new Set((a||[]).map(t=>{const m=String(t).trim().match(/^(\d{1,2})(?:[:.](\d{2}))?$/);return m&&+m[1]<24&&+(m[2]||0)<60?m[1].padStart(2,'0')+':'+(m[2]||'00'):''}).filter(Boolean))].sort();
/* Stan każdej dawki: done (wzięte o), due (pora), late (minęły ponad 2 godziny), next (jeszcze nie pora). */
function doses(times,log,now){
 const mk=(back,t)=>{const at=new Date(now.getFullYear(),now.getMonth(),now.getDate()-back,+t.slice(0,2),+t.slice(3)),day=dayKey(at),min=Math.floor((now-at)/6e4),done=log?.[day]?.[t];
  return{day,t,back,min,done,state:done?'done':min<-EARLY?'next':min>=120?'late':'due'}};
 return[...times.map(t=>mk(1,t)).filter(d=>!d.done&&d.min<=OVERNIGHT),...times.map(t=>mk(0,t))]}
// Zapis trzymamy 7 dni.
function mark(log,day,t,value,now){const min=dayKey(new Date(now.getFullYear(),now.getMonth(),now.getDate()-7)),n=Object.fromEntries(Object.entries(log||{}).filter(([k])=>k>=min).map(([k,v])=>[k,{...v}]));
 n[day]={...n[day]};if(value)n[day][t]=value;else delete n[day][t];return n}
// Plik do kalendarza. Bez nazw leków, bo powiadomienie widać na zablokowanym ekranie. Godzina bez strefy, więc działa też w podróży.
const icsFile=(times,now)=>['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Czy moge to zjesc//PL',...times.flatMap(t=>{const h=t.replace(':',''),d=dayKey(now).replace(/-/g,'');
 return['BEGIN:VEVENT',`UID:leki-${h}@czy-moge-zjesc`,`DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART:${d}T${h}00`,'DURATION:PT10M','RRULE:FREQ=DAILY','SUMMARY:Czy leki są wzięte?','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Czy leki są wzięte?','TRIGGER:PT0M','END:VALARM','END:VEVENT']}),'END:VCALENDAR',''].join('\r\n');
