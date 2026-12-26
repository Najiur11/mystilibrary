{
const q=s=>document.querySelector(s),el=(t,x)=>{const e=document.createElement(t);if(x)e.textContent=x;return e};
window.visitor='';try{visitor=localStorage.getItem('lib-name')||''}catch{}
const of=n=>LANG==='en'?n+'’s':/[\u09be-\u09cc]$/.test(n)?n+'র':/[\u0995-\u09b9\u09dc-\u09df\u09bc]$/.test(n)?n+'ের':n+'-এর';
STORY.forEach((s,i)=>{const a=el('article');a.className='cap off';a.id='c'+i;{const p=el('p');p.className='say';a.append(el('h2'),p);if(s.then){const k=el('p');k.className='say then';a.append(k)}}q('#caps').append(a);
  const b=el('button');b.dataset.go=i;b.append(el('i'));q('#dots').append(b);
  const li=el('li'),c=el('button');c.dataset.go=i;li.append(c);q('#menu ol').append(li)});
window.setName=()=>{const n=visitor||NO_NAME;const put=x=>x.replaceAll('{নামের}',of(n)).replaceAll('{নাম}',n).replaceAll("{name's}",of(n)).replaceAll('{name}',n);STORY.forEach((s,i)=>{q('#c'+i+' .say').textContent=put(s.text);if(s.then)q('#c'+i+' .then').textContent=put(s.then)});window.onName?.()};
for(const [t,h] of [['books','#books'],['about','#about'],['contact','#contact']]){const li=el('li'),a=el('a');a.dataset.t=t;a.href=h;a.onclick=()=>q('#menu').close();li.append(a);q('#menu ol').append(li)}
/* every fixed text on the page */
const paint=()=>{document.documentElement.lang=LANG;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=UI(e.dataset.t));document.querySelectorAll('[data-a]').forEach(e=>e.setAttribute('aria-label',UI(e.dataset.a)));document.querySelectorAll('[data-p]').forEach(e=>e.placeholder=UI(e.dataset.p));
 STORY.forEach((s,i)=>{const h=q('#c'+i+' h2');if(h)h.textContent=s.title;for(const b of document.querySelectorAll(`[data-go="${i}"]`)){if(b.closest('#menu'))b.textContent=s.title;else{b.title=s.title;b.setAttribute('aria-label',s.title)}}});
 const s=q('#sound');s.querySelector('span').textContent=UI(s.getAttribute('aria-pressed')==='true'?'soundOff':'soundOn');q('#lang').lang=LANG==='bn'?'en':'bn';q('#end p').textContent=END_LINE;setName()};
paint();
window.setLang=l=>{useLang(l);try{localStorage.setItem('lib-lang',LANG)}catch{}paint();onLang.forEach(f=>f())};
q('#lang').onclick=()=>setLang(LANG==='bn'?'en':'bn');
q('#scenes').onclick=()=>q('#menu').showModal();q('.x').onclick=()=>q('#menu').close();q('#menu').onclick=e=>{if(e.target===q('#menu'))q('#menu').close()};
}
