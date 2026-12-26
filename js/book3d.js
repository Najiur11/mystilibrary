/* একটা আসল বইয়ের 3D মডেল: সামনে আসল প্রচ্ছদ, পিঠ আর পেছন প্রচ্ছদের রঙে, ভেতরে দুটো পাতা, তারপর তালা।
   উচ্চতা ১ ধরে বানানো; যে ব্যবহার করে সে g.scale দিয়ে মাপ ঠিক করে। */
window.makeBook3D=({V,R,hall,pics,M})=>{
const {std}=hall,F='"Noto Serif Bengali",serif',aniso=Math.min(8,R.capabilities.getMaxAnisotropy()),mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const small=Math.min(innerWidth,innerHeight)<600,PW=small?640:860;
const paperG=document.createElement('canvas');paperG.width=430;paperG.height=620;{const c=paperG.getContext('2d');c.drawImage(pics.paper,0,0,430,620);try{const d=c.getImageData(0,0,430,620),a=d.data;for(let i=0;i<a.length;i+=4)a[i]=a[i+1]=a[i+2]=a[i]*.3+a[i+1]*.6+a[i+2]*.1;c.putImageData(d,0,0)}catch{}}
const lines=(c,t,w)=>{const o=[];for(const p of String(t).split('\n')){let l='';for(const k of p.split(/\s+/)){const q=l?l+' '+k:k;if(l&&c.measureText(q).width>w){o.push(l);l=k}else l=q}o.push(l)}return o};
// text that always fits: the size goes down until it does
const fit=(c,t,w,h,max,weight,lh=1.5,min=14)=>{let s=max+2,l;do{s-=2;c.font=`${weight} ${s}px ${F}`;l=lines(c,t,w)}while(s>min&&(l.length*s*lh>h||l.some(q=>c.measureText(q).width>w)));return{l,s,lh:s*lh}};
const put=(c,f,x,y)=>{f.l.forEach((q,i)=>c.fillText(q,x,y+f.s*.85+i*f.lh));return y+f.l.length*f.lh};
const canvas=(w,h)=>{const a=document.createElement('canvas');a.width=Math.round(w);a.height=Math.round(h);const t=new V.CanvasTexture(a);t.encoding=V.sRGBEncoding;t.anisotropy=aniso;return[a.getContext('2d'),t,a.width,a.height]};
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16);return`rgb(${[n>>16,n>>8&255,n&255].map(v=>Math.min(255,v*k)|0)})`};
const light=hex=>{const n=parseInt(hex.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)>150};
const cloth=(c,w,h,hex)=>{c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle=hex;c.fillRect(0,0,w,h);c.globalCompositeOperation='multiply';c.globalAlpha=.35;c.drawImage(pics.leather,0,0,w,h);c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const sheet=(c,w,h,left)=>{c.fillStyle='#f3e4c0';c.fillRect(0,0,w,h);c.globalAlpha=.28;c.globalCompositeOperation='multiply';c.drawImage(paperG,0,0,w,h);c.globalAlpha=1;c.globalCompositeOperation='source-over';const g=c.createLinearGradient(left?w:0,0,left?w*.8:w*.2,0);g.addColorStop(0,'#3a210c77');g.addColorStop(1,'#3a210c00');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#a8742c';const u=w/860;c.lineWidth=2.5*u;c.strokeRect(44*u,44*u,w-88*u,h-88*u);c.lineWidth=1.2*u;c.strokeRect(54*u,54*u,w-108*u,h-108*u)};
const lock=(c,x,y,s)=>{const g=c.createLinearGradient(x,y-s,x,y+s);g.addColorStop(0,'#f7d589');g.addColorStop(.5,'#c98f2e');g.addColorStop(1,'#8a5a16');c.strokeStyle=c.fillStyle=g;c.lineWidth=s*.2;c.beginPath();c.arc(x,y-s*.25,s*.42,Math.PI,0);c.lineTo(x+s*.42,y+s*.1);c.moveTo(x-s*.42,y-s*.25);c.lineTo(x-s*.42,y+s*.1);c.stroke();c.beginPath();const r=s*.12,a=x-s*.66,b=y,w=s*1.32,h=s;c.moveTo(a+r,b);c.arcTo(a+w,b,a+w,b+h,r);c.arcTo(a+w,b+h,a,b+h,r);c.arcTo(a,b+h,a,b,r);c.arcTo(a,b,a+w,b,r);c.fill();c.fillStyle='#3b1f06';c.beginPath();c.arc(x,y+s*.42,s*.13,0,7);c.fill();c.fillRect(x-s*.055,y+s*.45,s*.11,s*.28)};

const edgeM=std({color:'#cdb688',roughness:.95});
const make=(k,s={})=>{
 const W=clamp(k.ratio||.66,.5,1.3),t=s.t||clamp(.07+(k.pageCount||260)/5200,.085,.17),cT=.012,T2=t/2,Wp=W-.022,Hp=.955,SEG=24,g=new V.Group(),mats=[],tx=[],keep=m=>(mats.push(m),m),dip=(T2-cT)*.75,surf=x=>-dip*Math.exp(-Math.abs(x)/(Wp*.08));
 const ink=light(k.color)?'#2b1a0c':'#f6dfae',lea=keep(std({color:k.color,roughness:.6})),CH=small?700:1000;let dead=false,changed=2;
 const tex=(w,h)=>{const q=canvas(w,h);tx.push(q[1]);return q};
 const [cc,cT_,cw,ch]=tex(CH*W,CH),[bc,bT,bw,bh]=tex(CH*.7*W,CH*.7),[sc,sT,sw,sh]=tex(Math.max(48,CH*t),CH);
 const drawCover=im=>{if(im){cc.drawImage(im,0,0,cw,ch)}else{cloth(cc,cw,ch,k.color);cc.fillStyle=ink;cc.textAlign='center';put(cc,fit(cc,tr(k.title),cw*.8,ch*.4,ch*.075,600),cw/2,ch*.25);put(cc,fit(cc,tr(k.author),cw*.8,ch*.12,ch*.04,500),cw/2,ch*.75)}cT_.needsUpdate=true;changed=2};
 const drawBack=()=>{cloth(bc,bw,bh,k.color);bc.textAlign='center';bc.fillStyle=ink;let y=put(bc,fit(bc,tr(k.title),bw*.78,bh*.2,bh*.05,600,1.4),bw/2,bh*.12);bc.fillRect(bw/2-bw*.1,y+bh*.02,bw*.2,1.5);put(bc,fit(bc,tr(k.about),bw*.76,bh*.5,bh*.032,500,1.6,10),bw/2,y+bh*.06);bc.font=`600 ${bh*.024}px "Cormorant Garamond",serif`;bc.fillText('MystiLibrary',bw/2,bh*.92);bT.needsUpdate=true};
 const drawSpine=()=>{cloth(sc,sw,sh,k.color);sc.strokeStyle=ink;sc.globalAlpha=.7;sc.lineWidth=2;for(const y of[.045,.06,.94,.955]){sc.beginPath();sc.moveTo(0,sh*y);sc.lineTo(sw,sh*y);sc.stroke()}sc.globalAlpha=1;sc.save();sc.translate(sw/2,sh/2);sc.rotate(Math.PI/2);sc.fillStyle=ink;sc.textAlign='center';let f=fit(sc,tr(k.title),sh*.54,sw*.9,sw*.5,600,1.15);f.l.forEach((q,i)=>sc.fillText(q,-sh*.13,(i-(f.l.length-1)/2)*f.lh+f.s*.32));f=fit(sc,tr(k.author),sh*.24,sw*.8,sw*.3,500,1.15,9);f.l.forEach((q,i)=>sc.fillText(q,sh*.3,(i-(f.l.length-1)/2)*f.lh+f.s*.32));sc.restore();sT.needsUpdate=true};
 const covM=keep(std({map:cT_,roughness:.42})),bacM=keep(std({map:bT,roughness:.55})),spiM=keep(std({map:sT,roughness:.5})),pages=[];
 const half=d=>{const q=new V.Group();g.add(q);M(new V.BoxGeometry(W,1,cT),[lea,lea,lea,lea,lea,d<0?covM:bacM],d*W/2,0,-T2+cT/2,q);const h=new V.Shape();h.moveTo(0,-T2+cT);h.lineTo(d*Wp,-T2+cT);h.lineTo(d*Wp,surf(Wp));for(let i=12;i>=0;i--)h.lineTo(d*Wp*i/12,surf(Wp*i/12));const e=new V.ExtrudeGeometry(h,{depth:Hp,bevelEnabled:false});e.rotateX(Math.PI/2);e.translate(0,Hp/2,0);M(e,edgeM,0,0,0,q);
  const p=new V.PlaneGeometry(Wp,Hp,SEG,1),a=p.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i)+d*Wp/2;a.setXYZ(i,x,a.getY(i),surf(x)+.0015)}p.computeVertexNormals();q.page=M(p,edgeM,0,0,0,q);return q};
 const L=half(-1),Rr=half(1),sp=new V.Group();g.add(sp);M(new V.BoxGeometry(cT,1,t),lea,cT/2,0,0,sp);M(new V.PlaneGeometry(t,1),spiM,-.0008,0,0,sp).rotation.y=-Math.PI/2;
 const lg=new V.PlaneGeometry(Wp,Hp,SEG,1);let leaf=[],pt=null,open=-1,turn=-1;
 const bend=p=>{const a=lg.attributes.position,n=SEG+1,ds=Wp/SEG,th=Math.PI*p,c=Math.sin(th);let x=0,z=0;for(let i=0;i<n;i++){const u=i/SEG,b=th-c*1.05*(u-.25)*(1-.3*u);if(i){x+=Math.cos(b)*ds;z+=Math.sin(b)*ds}const lie=surf(x)+.004,zz=Math.max(lie,mix(lie,z+surf(0)*.6,Math.min(1,c*2.2)));for(const r of[0,1])a.setXYZ(r*n+i,x,r?-Hp/2:Hp/2,zz)}a.needsUpdate=true;lg.computeVertexNormals()};
 /* title page, two readable pages, and the locked one */
 const drawPages=()=>{if(!pt){const h=PW*Hp/Wp;pt=[0,1,2,3].map(()=>tex(PW,h));pages.push(...pt.map((q,i)=>keep(std({map:q[1],emissiveMap:q[1],emissive:'#ffe3b0',emissiveIntensity:.05,roughness:.92,side:i===1?V.FrontSide:i===2?V.BackSide:V.DoubleSide}))));{const q=pt[2][1];q.wrapS=V.RepeatWrapping;q.repeat.x=-1;q.offset.x=1}L.page.material=pages[0];Rr.page.material=pages[3];leaf=[M(lg,pages[1],0,0,0,g),M(lg,pages[2],0,0,0,g)];leaf.forEach(o=>o.frustumCulled=false)}
  const[a,b,c,d]=pt,w=a[2],h=a[3],u=w/860,x=a[0];sheet(x,w,h,true);x.textAlign='center';x.fillStyle='#2a1606';let y=put(x,fit(x,tr(k.title),w*.72,h*.34,76*u,600,1.4),w/2,h*.2);x.fillStyle='#a8742c';x.fillRect(w/2-80*u,y+26*u,160*u,3*u);x.fillStyle='#4a2c12';put(x,fit(x,tr(k.author),w*.7,h*.16,46*u,500,1.45),w/2,y+64*u);x.font=`600 ${38*u}px "Cormorant Garamond",serif`;x.fillText('MystiLibrary',w/2,h*.88);
  const txt=(k.pages&&k.pages[LANG])||['',''];[b,c].forEach((q,i)=>{const e=q[0];sheet(e,w,h,i===1);e.fillStyle='#2a1606';e.textAlign='left';put(e,fit(e,txt[i]||'',w-170*u,h-250*u,small?50*u:45*u,500,1.62,16),85*u,95*u);e.textAlign='center';e.fillStyle='#7a5426';e.font=`500 ${28*u}px ${F}`;e.fillText(digits(i+1),w/2,h-76*u)});
  const e=d[0];sheet(e,w,h,false);e.save();e.beginPath();e.rect(60*u,60*u,w-120*u,h-120*u);e.clip();
  // unreadable on purpose: soft grey lines, no real words behind them
  let r=7;const nx=()=>(r=(r*16807)%2147483647)/2147483647;for(let i=0;i<22;i++){const Y=h*.08+i*h*.04;let X=85*u;while(X<w-150*u){const l=(30+nx()*110)*u,G=e.createLinearGradient(0,Y-15*u,0,Y+15*u);G.addColorStop(0,'#5a3a1a00');G.addColorStop(.5,'#5a3a1a66');G.addColorStop(1,'#5a3a1a00');e.fillStyle=G;e.fillRect(X,Y-15*u,l,30*u);X+=l+20*u}}
  const G=e.createRadialGradient(w/2,h*.46,20*u,w/2,h*.46,h*.42);G.addColorStop(0,'#f6e8c8');G.addColorStop(.55,'#f6e8c8e8');G.addColorStop(1,'#f6e8c800');e.fillStyle=G;e.fillRect(0,0,w,h);e.restore();lock(e,w/2,h*.36,100*u);e.textAlign='center';e.fillStyle='#2a1606';e.font=`600 ${58*u}px ${F}`;e.fillText(UI('locked'),w/2,h*.36+190*u);put(e,fit(e,UI('lockedText'),w*.66,h*.2,40*u,500,1.5),w/2,h*.36+225*u);
  pt.forEach(q=>q[1].needsUpdate=true);changed=2};
 const o={k,g,W,t,Wp,L,Rr,get busy(){return changed>0},drawPages,
  redraw(){drawBack();drawSpine();if(!img)drawCover();if(pt)drawPages()},
  /* f: 0 closed, 1 open; p: 0 the leaf lies right, 1 it lies left */
  set(f,p){if(changed>0)changed--;if(f!==open){open=f;L.rotation.y=Math.PI*(1-f)+.05*f;Rr.rotation.y=-.05*f;sp.rotation.y=-Math.PI/2*f;sp.position.z=-T2*f}if(leaf.length){leaf.forEach(q=>{q.visible=f>.02;q.rotation.y=mix(Rr.rotation.y,L.rotation.y,p)});if(p!==turn)bend(turn=p)}},
  kill(){dead=true;g.parent&&g.parent.remove(g);g.traverse(q=>q.geometry&&q.geometry.dispose());tx.forEach(q=>q.dispose());mats.forEach(m=>m.dispose())}};
 let img=null;drawBack();drawSpine();
 // first the small picture from the shelf, then the full one
 const at=pics['atlas-'+k.shelf];if(at&&k.cell!=null){const cols=5,cwid=at.width/cols,chei=cwid*1.5;cc.drawImage(at,(k.cell%cols)*cwid,(k.cell/cols|0)*chei,cwid,chei,0,0,cw,ch);cT_.needsUpdate=true}else drawCover();
 window.coverSrc(k).then(src=>{if(!src||dead)return;const im=new Image();im.onload=()=>{if(!dead){img=im;drawCover(im)}};im.src=src}).catch(()=>{});
 o.set(0,0);return o};
return{make,fit,put,shade,light}};
