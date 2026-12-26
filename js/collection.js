/* বইয়ের পরিচয়ের কার্ড (হলে আর সংগ্রহে একই), আলমারি ধরে বাছা যায় এমন সংগ্রহ, আর একটা বইয়ের বিস্তারিত পাতা। বই js/books.js থেকে আসে। */
{
const $=q=>document.querySelector(q),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
const all=window.BOOKS||[],SH=Object.keys(TEXT.bn.shelf),NS='http://www.w3.org/2000/svg';
window.WHENS=['past','future','unknown'];window.when=null;
/* দৃশ্য ৭: প্রতিবার একই মেজাজের চারটা বই, এলোমেলো করে, আলাদা আলাদা আলমারি থেকে আগে */
const pickOf={};window.booksFor=w=>pickOf[w]||(pickOf[w]=(()=>{const l=all.filter(k=>k.mood===w).map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),seen=new Set(),a=[],b=[];for(const k of l)seen.has(k.shelf)?b.push(k):(seen.add(k.shelf),a.push(k));return a.concat(b).slice(0,4)})());

/* বড় প্রচ্ছদ দরকারের সময় আসে: ফোল্ডার থেকে, অথবা (এক ফাইলের প্রিভিউতে) আলমারি ধরে একটা প্যাক */
const packs={};window.coverSrc=k=>{if(!window.COVER_PACKS)return Promise.resolve(`images/books/${k.id}.webp`);return(packs[k.shelf]||(packs[k.shelf]=new Promise((ok,no)=>{const s=el('script');s.src=`${window.COVER_PACKS===true?"js/covers/":window.COVER_PACKS}${k.shelf}.js`;s.onload=ok;s.onerror=no;document.head.append(s)}))).then(()=>window.COVERS[k.id])};
const sharp=window.IntersectionObserver&&new IntersectionObserver(l=>l.forEach(e=>{if(!e.isIntersecting)return;const c=e.target;sharp.unobserve(c);coverSrc(c.book).then(s=>{const im=el('img');im.alt='';im.decoding='async';im.src=s;return im.decode().then(()=>c.append(im))}).catch(()=>{})}),{rootMargin:'500px'});
const thumb=k=>{const c=el('span','cover'),src=(window.IMG||{})['atlas-'+k.shelf];if(src){const n=all.filter(q=>q.shelf===k.shelf).length,rows=Math.ceil(n/5),r=k.ratio||.667,w=Math.min(1,1.5*r),W=v=>`calc((100% - 28px)*${v.toFixed(3)}`;c.style.cssText=`aspect-ratio:${r};width:${W(w)});margin:${W(1.5-w/r)}) auto 0;background-image:url("${src}");background-size:500% ${rows*100}%;background-position:${(k.cell%5)*25}% ${rows>1?(k.cell/5|0)/(rows-1)*100:0}%`}else c.append(el('b','',tr(k.title)));c.book=k;sharp?sharp.observe(c):0;return c};

/* দেশের মানচিত্র */
const map=k=>{const w=(window.WORLD||{})[k.country];if(!w)return null;const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 1000 455');s.setAttribute('role','img');s.setAttribute('aria-label',UI('mapOf')+tr(k.countryName));const add=(t,a)=>{const e=document.createElementNS(NS,t);for(const q in a)e.setAttribute(q,a[q]);s.append(e);return e};
 add('path',{d:LAND||(LAND=Object.values(WORLD).map(q=>q[0]).join('')),class:'land'});add('path',{d:w[0],class:'here'});add('circle',{cx:w[1],cy:w[2],r:26,class:'ring'});add('circle',{cx:w[1],cy:w[2],r:6,class:'dot'});return s};let LAND='';

window.bookCard=(k,{read})=>{const f=el('div','bcard'),line=el('dl');f.append(el('h2','',tr(k.title)),el('p','by',tr(k.author)));
 const y=k.year==null?'':k.year>=1500?digits(k.year):UI('about2')+(k.year>0?digits(k.year):LANG==='bn'?UI('bce')+digits(-k.year):digits(-k.year)+UI('bce'));
 for(const[a,b]of[[k.year<1500?'written':'year',y],['country',tr(k.countryName)],['language',tr(k.lang)],['genre',tr(k.genre)],['publisher',tr(k.publisher)],['pageCount',k.pageCount?digits(k.pageCount):'']])if(b)line.append(el('dt','',UI(a)),el('dd','',b));
 f.append(line,el('p','about',tr(k.about)));if(tr(k.fact)){const q=el('div','fact');q.append(el('b','',UI('fact')),el('p','',tr(k.fact)));f.append(q)}const m=map(k);if(m)f.append(m);
 const act=el('div','act'),say=el('p','say-so');say.setAttribute('role','status');const no=()=>say.textContent=UI('notYet');const keep=btn('line keep','',()=>{const r=Leaving.toggle(k);say.textContent=r===false?UI('slipFull'):'';mark()}),mark=()=>{const on=Leaving.has(k);keep.textContent=UI(on?'unkeep':'keep');keep.setAttribute('aria-pressed',on)};mark();act.append(keep,btn('btn',UI('read'),read),btn('line',UI('order'),no),btn('line',UI('borrow'),no));f.insertBefore(act,line.nextSibling.nextSibling);f.insertBefore(say,act.nextSibling);[...f.children].forEach((e,i)=>e.style.setProperty('--i',i));return f};

/* ---- list ---- */
const grid=$('#grid'),chips=$('#chips'),more=$('#g-more');let filter=all[0]?SH.find(s=>all.some(k=>k.shelf===s)):'',limit=40;
const draw=()=>{chips.replaceChildren(...['',...SH.filter(s=>all.some(k=>k.shelf===s))].map(w=>{const b=btn('',w?TEXT[LANG].shelf[w]:UI('all'),()=>{filter=w;limit=40;draw()});b.dataset.w=w;b.setAttribute('aria-pressed',w===filter);return b}));
 const l=all.filter(k=>!filter||k.shelf===filter);more.hidden=l.length<=limit;grid.replaceChildren(...l.slice(0,limit).map(k=>{const li=el('li'),b=btn('',null,()=>openBook(k));b.append(thumb(k),el('strong','',tr(k.title)),el('span','by',tr(k.author)));li.append(b);return li}))};
more.onclick=()=>{limit+=40;draw()};window.setWhen=w=>{window.when=w};draw();

/* দৃশ্য ৭-এর প্রশ্নের তিনটা বাটন; 3D না চললে সোজা সংগ্রহে নিয়ে যায় */
const box=el('div');box.id='whens';$('#c2').append(box);const ask=()=>box.replaceChildren(...WHENS.map(w=>btn('btn',TEXT[LANG].when[w],()=>{setWhen(w);if(document.documentElement.classList.contains('flat')||!window.onWhen)$('#books').scrollIntoView();else onWhen()})));ask();

/* ---- one book ---- */
const D=$('#detail'),body=$('#d-body');let now=null,at=-1;
const info=()=>{const c=el('span','cover big'),im=el('img');im.alt='';c.style.background=now.color;c.style.aspectRatio=now.ratio||.667;c.style.minHeight=0;coverSrc(now).then(s=>im.src=s).catch(()=>{});c.append(im);body.className='';body.replaceChildren(c,bookCard(now,{read:()=>{at=0;page()}}));D.setAttribute('aria-label',tr(now.title));at=-1};
const page=()=>{const lock=at>1,p=el('div','leaf'+(lock?' shut':'')),bar=el('div','act'),no=el('p','by',lock?tr(now.title):`${tr(now.title)}, ${UI('page')} ${digits(at+1)} / ${digits(2)}`);no.setAttribute('role','status');
 if(lock){p.innerHTML='<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M13 24v-8a11 11 0 0 1 22 0v8" fill="none" stroke="#a8711c" stroke-width="5"/><rect x="5" y="23" width="38" height="29" rx="4" fill="#c98f2e"/><path d="M24 33a4 4 0 0 1 2 7l1 6h-6l1-6a4 4 0 0 1 2-7z" fill="#3b1f06"/></svg>';p.append(el('b','',UI('locked')),el('p','',UI('lockedText')))}else p.append(el('p','',now.pages[LANG][at]));
 const say=el('p','say-so'),n=()=>say.textContent=UI('notYet');bar.append(btn('line',UI('details'),info));const b=btn('line',UI('prevPage'),()=>{at--;page()});b.disabled=at===0;bar.append(b);if(lock)bar.append(btn('btn',UI('order'),n),btn('line',UI('borrow'),n));else bar.append(btn('btn',UI('nextPage'),()=>{at++;page()}));body.className='reading-now';body.replaceChildren(no,p,bar,say)};
window.openBook=k=>{now=k;info();if(!D.open)D.showModal();D.scrollTop=0};
$('#detail .x').onclick=()=>D.close();D.onclick=e=>{if(e.target===D)D.close()};
Leaving.on(()=>{if(D.open&&at<0){const b=body.querySelector('.keep');if(b){const on=Leaving.has(now);b.textContent=UI(on?'unkeep':'keep');b.setAttribute('aria-pressed',on)}}});
onLang.push(()=>{draw();ask();if(D.open)at<0?info():page()});
}
