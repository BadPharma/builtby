(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const tbl=$('.tt');if(!tbl)return;
document.documentElement.classList.add('tt-js');
const NAMES=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const mins=s=>{const [h,m]=s.split(':');return +h*60+ +m};
const bodies=$$('tbody',tbl),rows=$$('tbody tr[data-start]',tbl);
let level='All',todayOnly=false,sel=new Date().getDay();
const phone=matchMedia('(max-width:700px)');

// filter chips: level, plus a Today toggle
const chips=$('#tt-chips');chips.hidden=false;
const mk=(txt,fn,pressed)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.setAttribute('aria-pressed',pressed?'true':'false');b.onclick=()=>fn(b);return b};
const lv=['All','Beginner','All levels','Experienced'].map(l=>mk(l==='All'?'All classes':l,b=>{level=l;lv.forEach(x=>x.setAttribute('aria-pressed',x===b));apply()},l==='All'));
const tb=mk('Today only',b=>{todayOnly=!todayOnly;b.setAttribute('aria-pressed',todayOnly);apply()});
chips.append(...lv,tb);

// day buttons: on phones the table shows one day at a time
const days=$('#tt-days');days.hidden=false;
const dbtn=[1,2,3,4,5,6,0].map(d=>{const b=mk(NAMES[d].slice(0,3),()=>{sel=d;apply()});b.dataset.d=d;b.setAttribute('aria-label',NAMES[d]);return b});
days.append(...dbtn);

// book buttons and the pretend booking dialog
const dlg=$('#book'),sc=$('#book-c'),done=$('#tt-done');let opener=null;
rows.forEach(r=>{const day=NAMES[r.closest('tbody').dataset.day];r.dataset.id=`${day} ${r.dataset.start}, ${r.dataset.class}`;
  const b=document.createElement('button');b.type='button';b.className='bk';b.textContent='Book a free first session';
  b.setAttribute('aria-label',`Book a free first session: ${r.dataset.id}`);
  b.onclick=()=>{opener=b;sc.value=r.dataset.id;done.textContent='';dlg.showModal?dlg.showModal():dlg.setAttribute('open','')};
  r.lastElementChild.append(b);sc.append(new Option(r.dataset.id,r.dataset.id))});
const close=()=>{dlg.close?dlg.close():dlg.removeAttribute('open');opener&&opener.focus()};
$('#book-x').onclick=close;
dlg.addEventListener('click',e=>{if(e.target===dlg)close()});
$('#book-f').addEventListener('submit',e=>{e.preventDefault();const f=e.target;
  done.textContent=`Thanks ${f.n.value.trim()}. This is a concept build, so nothing was sent. In a real club we would confirm ${f.c.value} here.`;f.reset();close()});

const clock=()=>{const n=new Date();return{d:n.getDay(),m:n.getHours()*60+n.getMinutes()}};
function apply(){
  const {d:today}=clock();
  bodies.forEach(b=>{const d=+b.dataset.day;let n=0;
    $$('tr[data-start]',b).forEach(r=>{const ok=level==='All'||r.dataset.level===level;r.hidden=!ok;n+=ok});
    b.hidden=!n||(todayOnly&&d!==today)||(phone.matches&&!todayOnly&&d!==sel);
    b.classList.toggle('today',d===today)});
  dbtn.forEach(b=>b.setAttribute('aria-pressed',!todayOnly&&+b.dataset.d===sel));
  days.classList.toggle('off',todayOnly);
  let e=$('#tt-empty');if(!e){e=document.createElement('p');e.id='tt-empty';e.className='status';tbl.after(e)}
  e.textContent=bodies.every(b=>b.hidden)?'No classes match. Try another filter or day.':'';
  mark();
}
// live status: what is on now, and the next class after it
function mark(){
  const {d:today,m:now}=clock();let next=null,on=null;
  rows.forEach(r=>{r.classList.remove('on','nxt');const d=+r.closest('tbody').dataset.day,s=mins(r.dataset.start);
    if(d===today&&now>=s&&now<mins(r.dataset.end))on=r;
    let gap=((d-today+7)%7)*1440+s-now;if(gap<=0)gap+=7*1440;
    if(!next||gap<next.gap)next={r,gap,d}});
  let t='';
  if(on){on.classList.add('on');t=`On now: ${on.dataset.class} until ${on.dataset.end}. `}
  if(next){next.r.classList.add('nxt');const r=next.r;
    t+=`Next: ${r.dataset.class} ${next.gap<1440&&next.d===today?'':NAMES[next.d]+' '}at ${r.dataset.start}, ${$('.s b',r).textContent} spaces.`}
  const st=$('#tt-status');if(st.textContent!==t)st.textContent=t;
}
phone.addEventListener('change',apply);apply();setInterval(mark,30000);

// announcements: pause/play
const pp=$('#news-pp'),nw=$('.news');
if(pp){pp.hidden=false;pp.onclick=()=>{const p=nw.classList.toggle('paused');pp.textContent=p?'Play':'Pause';pp.setAttribute('aria-pressed',p)}}
})();
