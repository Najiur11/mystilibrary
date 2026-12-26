/* হলের ভেতর চারদিকে তাকানো, আলমারির সামনে যাওয়া, বই সামনে এনে ঘুরিয়ে দেখা আর খুলে দুটো পাতা পড়া */
window.makeBrowse=({desk,V,R,hall,pics,M,sm,VU,ss,mix,stage,still,unwritten,calling})=>{
const {S,cam,bays,SW,SH,std}=hall,$=s=>document.querySelector(s),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),root=document.documentElement;
const UP=new V.Vector3(0,1,0),X=new V.Vector3(1,0,0),PX=1000,PY=1775,K=SH/PY,lib=window.makeBook3D({V,R,hall,pics,M});

/* ---- every book in the bookcase picture: left, top, right, bottom in its 1000 x 1775 pixels ---- */
const SLOT=(()=>{const o=[],v=(y0,y1,...x)=>{for(let i=0;i<x.length-1;i++)o.push([x[i],y0,x[i+1],y1])},h=(...r)=>r.forEach(a=>o.push([...a,1]));
 v(175,294,71,97,123,150,175,203);h([207,174,382,211],[206,211,382,243],[202,243,385,270],[201,271,385,294],[440,168,558,198],[387,199,560,239],[388,239,560,270],[388,271,560,294]);v(166,294,564,594,620,654);
 v(372,510,91,127,162,197,233);o.push([234,365,268,510],[269,363,298,510]);v(369,510,299,327,354,378,403);o.push([404,377,433,510],[435,373,467,510],[470,358,504,510],[508,359,536,510],[538,357,573,510],[576,358,610,510],[612,360,638,510]);
 h([74,582,270,621],[70,651,260,689],[272,589,439,615],[275,616,444,650],[267,650,443,688],[266,689,443,724]);o.push([446,615,475,728],[476,612,507,728],[508,612,538,728],[539,596,566,728],[566,596,597,728],[598,576,642,726]);
 v(782,952,97,128,161,195,230);h([240,783,443,818],[236,819,443,854],[238,855,431,889],[229,890,444,926],[226,928,445,952]);v(802,952,445,475,513,541,560,585);o.push([586,810,614,952],[615,809,649,952]);
 o.push([72,1022,131,1207]);v(1021,1209,132,161,200,239,278,320);h([336,1076,510,1110],[318,1112,521,1146],[316,1148,522,1178],[314,1179,516,1209],[530,1014,662,1041],[526,1042,662,1073],[526,1075,662,1108]);
 v(1252,1447,69,98,137,178,217,256);h([257,1272,464,1316],[255,1317,464,1358],[254,1361,464,1406],[251,1408,464,1447]);v(1250,1447,464,500,535,574,616);
 v(1504,1697,70,112,159,201,246,293,346);v(1505,1697,421,471,515,558,600,642);
 for(const a of o.slice())if(a[2]<=336)o.push([PX-a[2],a[1],PX-a[0],a[3],a[4]]);
 const row=a=>[330,540,755,980,1235,1475,1800].findIndex(y=>a[3]<y);return o.sort((a,b)=>row(a)-row(b)||a[0]-b[0]||a[1]-b[1])})();
const shown=b=>b.slots||(b.slots=SLOT.map((a,i)=>b.flip?{i,x0:PX-a[2],x1:PX-a[0],y0:a[1],y1:a[3],h:a[4]}:{i,x0:a[0],x1:a[2],y0:a[1],y1:a[3],h:a[4]}).sort((a,c)=>a.i-c.i));
// in a subject case every book has its own spot; elsewhere the leather books of the picture carry the titles of that subject
const spots=b=>b.main?b.spots:b.list.length?shown(b).filter(s=>!(hall.blank&&b===hall.blank.bay&&s.x1>hall.blank.x0&&s.x0<hall.blank.x1&&s.y1>hall.blank.y0&&s.y0<hall.blank.y1)).map(s=>(s.k=b.list[(s.i*7+b.i*3)%b.list.length],s)):[];
const right=b=>new V.Vector3().crossVectors(UP,b.n),at=(b,x,y,out=0)=>b.c.clone().addScaledVector(right(b),(x-PX/2)*K).addScaledVector(UP,(PY/2-y)*K).addScaledVector(b.n,out);

/* ---- titles stamped on the leather spines, only for the bookcase in front of the visitor ---- */
let stamp=null;const big=Math.min(innerWidth,innerHeight)>=600?1.8:1.1;
const drawStamp=o=>{const{b,c,w,h}=o,u=big;c.setTransform(1,0,0,1,0,0);c.save();if(b.flip){c.translate(w,0);c.scale(-1,1)}c.drawImage(pics.shelf,0,0,w,h);c.restore();
 for(const s of spots(b)){const x=s.x0*u,y=s.y0*u,sw=(s.x1-s.x0)*u,sh=(s.y1-s.y0)*u,long=s.h?sw:sh,wide=s.h?sh:sw;c.save();c.globalCompositeOperation='color';c.globalAlpha=.75;c.fillStyle=s.k.color;c.fillRect(x,y,sw,sh);c.globalCompositeOperation='source-over';c.translate(x+sw/2,y+sh/2);if(!s.h)c.rotate(Math.PI/2);
  c.globalAlpha=.8;c.fillStyle=lib.shade(s.k.color,.42);c.fillRect(-long*.36,-wide*.43,long*.72,wide*.86);c.globalAlpha=1;c.fillStyle='#f0cd85';c.textAlign='center';const f=lib.fit(c,tr(s.k.title),long*.68,wide*.82,wide*.52,600,1.1,6);if(f.l.length*f.lh>wide){f.l=[f.l[0]]}f.l.forEach((q,i)=>c.fillText(q,0,(i-(f.l.length-1)/2)*f.lh+f.s*.3,long*.7));c.restore()}
 o.t.needsUpdate=true};
const setStamp=b=>{if(stamp){S.remove(stamp.m);stamp.m.geometry.dispose();stamp.m.material.dispose();stamp.t.dispose();stamp=null}if(!b||b.main||!b.list.length)return;const a=document.createElement('canvas');a.width=PX*big;a.height=PY*big;const t=new V.CanvasTexture(a);t.encoding=V.sRGBEncoding;t.anisotropy=8;const m=M(new V.PlaneGeometry(SW,SH),std({map:t,transparent:true,opacity:0,alphaTest:0,roughness:.55,color:new V.Color(b.tint).multiplyScalar(1.55)}),0,0,0,S);m.position.copy(b.c).addScaledVector(b.n,.004);m.lookAt(m.position.clone().add(b.n));m.renderOrder=.4;stamp={b,c:a.getContext('2d'),w:a.width,h:a.height,t,m};drawStamp(stamp)};

/* ---- a book on its way out of the shelf ---- */
let open=[],busy=0;
/* the books the visitor takes along (js/leaving.js) leave their place on the shelf and gather on the table */
const kept=k=>!!window.Leaving&&Leaving.has(k),places=k=>hall.cases.filter(b=>b.shelf===k.shelf&&b.spots).flatMap(b=>b.spots.filter(s=>s.k===k).map(s=>[b,s]));
const settle=()=>{for(const k of window.BOOKS||[])if(k.was!==kept(k)&&(k.was||kept(k))){k.was=kept(k);if(!open.some(o=>o.k===k))for(const[b,s]of places(k))hall.hide(b,s.i,k.was)}desk&&desk.sync();busy=2};
const toDesk=o=>{const p=desk&&desk.place(o.k);if(!p)return false;desk.wait(o.k,true);o.desk=true;o.p0=p.p;o.q0=p.q;o.H0=p.h;o.T0=p.h;return true};
function build(b,s,k=s.k){const o=lib.make(k);Object.assign(o,{b,s,q:0,to:1,yaw:0,pitch:0,yv:0,pv:0,f:0,ft:0,p:0,pg:0,side:0});
 if(s.face){o.H0=s.H;o.T0=.05/o.t;o.q0=s.qb;o.p0=s.c.clone().add(new V.Vector3(-s.W/2,0,0).applyQuaternion(s.qb));o.gone=v=>hall.hide(b,s.i,v||kept(k))}
 else{const w=(s.x1-s.x0)*K,hh=(s.y1-s.y0)*K;o.H0=s.h?w:hh;o.T0=Math.max(.04,s.h?hh:w)/o.t;const y=s.h?right(b):UP.clone(),x=b.n.clone().negate(),z=new V.Vector3().crossVectors(x,y);o.q0=new V.Quaternion().setFromRotationMatrix(new V.Matrix4().makeBasis(x,y,z));o.p0=at(b,(s.x0+s.x1)/2,(s.y0+s.y1)/2,.002);
  const gap=M(new V.PlaneGeometry(w,hh),sm(VU,'varying vec2 u;varying vec3 w;void main(){float e=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);gl_FragColor=vec4(vec3(.012,.007,.005)*(.4+e*(1.-u.y)),1.);}'),0,0,0,S);gap.position.copy(at(b,(s.x0+s.x1)/2,(s.y0+s.y1)/2,.007));gap.lookAt(gap.position.clone().add(b.n));gap.renderOrder=.5;gap.visible=false;o.gone=v=>gap.visible=v;const kill=o.kill;o.kill=()=>{kill();S.remove(gap);gap.geometry.dispose();gap.material.dispose()}}
 S.add(o.g);o.g.visible=false;return o}

/* ---- where we are: hall, in front of a bookcase, holding a book, or reading it ---- */
let bay=null,book=null,k=1,dur=1,lockY=0,time0=0,T=0;const from={p:new V.Vector3(),q:new V.Quaternion()},look={y:0,p:0,ty:0,tp:0},dp=new V.Vector3(),dq=new V.Quaternion(),m4=new V.Matrix4(),e1=new V.Quaternion();
const inHall=()=>T>13.75&&T<17.5&&!root.classList.contains('flat'),one=()=>cam.aspect<.95,lastPage=()=>one()?2:1,isLocked=()=>book&&book.ft&&book.pg===lastPage();
const start=d=>{from.p.copy(cam.position);from.q.copy(cam.quaternion);k=still?1:0;dur=d;busy=2};
const ui=$('#browse'),name=$('#b-name'),note=$('#b-note'),btn=i=>$('#b-'+i),card=$('#card');
function sync(){const n=bay?book?book.ft?'open':'book':'shelf':'';stage.classList.toggle('reading',!!bay);ui.classList.toggle('off',!bay);ui.dataset.mode=n;ui.classList.toggle('locked',!!isLocked());const show=n==='book';card.classList.toggle('off',!show);if(!bay)return;
 const L=(p,q,b)=>{btn('prev').setAttribute('aria-label',UI(p));btn('next').setAttribute('aria-label',UI(q));btn('back').textContent=UI(b)};btn('order').textContent=UI('order');btn('borrow').textContent=UI('borrow');btn('prev').disabled=btn('next').disabled=false;
 if(n==='open'){name.textContent=tr(book.k.title);note.textContent=isLocked()?UI('lockedText'):UI('page')+' '+digits(Math.min(2,book.pg+1))+' / '+digits(2);L('prevPage','nextPage','closeBook');btn('prev').disabled=book.pg===0;btn('next').disabled=book.pg===lastPage()}
 else if(book){name.textContent=tr(book.k.title);note.textContent='';L('prevBook','nextBook','shelfBack')}
 else{const h=hover&&hover.s&&hover.s.k;name.textContent=h?tr(h.title):TEXT[LANG].shelf[bay.shelf];note.textContent=h?tr(h.author):UI(bay.list.length?'pickNote':'soon');L('prevShelf','nextShelf','hall')}}
const fillCard=()=>{card.replaceChildren(window.bookCard(book.k,{read:openIt}));card.scrollTop=0;requestAnimationFrame(room)};
// upright phones: the free height between the menu bar and the card, so that the whole book is seen
let free1=.35,mid1=.245;const room=()=>{const H=stage.clientHeight,bar=$('#f-bar'),a=bar?bar.offsetTop+bar.offsetHeight:0,b=card.offsetTop;if(!H||b<a+80)return;free1=Math.min(.35,(b-a-20)/H*.87);mid1=.5-(a+b)/2/H;busy=2};addEventListener('resize',()=>book&&room());
const goBay=b=>{if(!bay)lockY=scrollY;putBack();start(bay?1.1:1.5);bay=b;hover=null;setStamp(b);sync()};
const putBack=()=>{if(book){book.to=0;book.ft=0;if(kept(book.k))toDesk(book);book.yaw%=Math.PI*2;book=null}};
const take=s=>{if(book&&book.s===s)return;putBack();const old=open.find(o=>o.b===bay&&o.s===s&&!o.desk);if(old){old.to=1;book=old;old.yaw=old.pitch=0}else{book=build(bay,s);open.push(book)}book.pg=0;hover=null;busy=2;fillCard();sync()};
const openIt=()=>{if(!book)return;book.drawPages();book.ft=1;book.pg=0;busy=2;sync();btn('next').focus({preventScroll:true})};
const turn=d=>{if(!book||!book.ft)return;book.pg=clamp(book.pg+d,0,lastPage());busy=2;sync()};
const leave=quick=>{if(!bay)return;putBack();bay=null;hover=null;look.y=look.ty=0;look.p=look.tp=0;start(quick?.01:1.3);if(quick){open.forEach(o=>{o.gone(false);o.kill()});open=[]}sync()};
const back=()=>{if(book&&book.ft){book.ft=0;book.pg=0;busy=2;sync()}else if(book){putBack();busy=2;sync()}else leave()};
// the arrows go from subject to subject
const beside=d=>{const l=hall.cases;if(!l.length)return null;let i=l.indexOf(bay);if(i<0){i=l.findIndex(b=>b.shelf===bay.shelf);if(i>=0&&d>0)return l[i];if(i<0)i=0}return l[(i+d+l.length)%l.length]};
const step=d=>{if(book&&book.ft)turn(d);else if(book){const l=spots(bay);take(l[(l.indexOf(book.s)+d+l.length)%l.length])}else{const b=beside(d);if(b&&b!==bay)goBay(b)}};
btn('back').onclick=back;btn('prev').onclick=()=>step(-1);btn('next').onclick=()=>step(1);for(const i of['order','borrow'])btn(i).onclick=()=>note.textContent=UI('notYet');
$('#near').onclick=()=>{const f=new V.Vector3();cam.getWorldDirection(f);let w=null,bs=-1e9;for(const b of hall.cases.length?hall.cases:bays){const d=b.c.clone().sub(cam.position),l=d.length(),v=d.normalize().dot(f)*2-Math.abs(l-6)*.25;if(v>bs)bs=v,w=b}goBay(w);btn('next').focus({preventScroll:true})};

/* ---- pointing: in the hall a drag turns the head, with a book in hand it turns the book or its pages; a clean tap chooses ---- */
const ray=new V.Raycaster(),nd=new V.Vector2();let hover=null,down=null,dragged=false;
{const p=M(new V.PlaneGeometry(6.4,9),new V.MeshBasicMaterial(),-1.7,4.5,-23.3,hall.hit);p.visible=false;p.userData.i=bays.findIndex(b=>b.n.z>.5);
 // the shelves in the picture of the door wall lead to the nearest real bookcase
 if(!bays.some(b=>b.shelf==='law'))for(const s of[-1,1]){const q=M(new V.PlaneGeometry(3.2,6),new V.MeshBasicMaterial(),s*3.75,3,hall.Z0+1.4,hall.hit);q.lookAt(0,3,hall.Z0-1);q.visible=false;q.userData.i=bays.findIndex(b=>b.n.x===-s&&b.c.y<4)}}
const aim=(x,y)=>{const r=stage.getBoundingClientRect();nd.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);ray.setFromCamera(nd,cam)};
const pick=(x,y)=>{aim(x,y);const h=ray.intersectObjects(hall.hit.children)[0];if(!h)return null;const b=bays[h.object.userData.i];if(!bay)return{b};if(b!==bay)return null;
 const px=h.uv.x*PX,py=(1-h.uv.y)*PY,u=hall.blank;if(b===u.bay&&px>u.x0-12&&px<u.x1+12&&py>u.y0&&py<u.y1)return{b,s:{...u,blank:true}};let w=null,bd=60;for(const s of spots(b)){const d=Math.hypot(Math.max(s.x0-px,0,px-s.x1),Math.max(s.y0-py,0,py-s.y1));if(d<bd)bd=d,w=s}return w&&{b,s:w}};
const onBook=(x,y)=>{aim(x,y);const h=ray.intersectObject(book.g,true).find(q=>q.object.visible);return h?h.point.project(cam):null};
const free=e=>!e.target.closest('button,a,input,form,#browse,#card');
stage.addEventListener('pointerdown',e=>{dragged=false;down=inHall()&&free(e)&&e.isPrimary&&!e.button?{x:e.clientX,y:e.clientY,ty:look.ty,tp:look.tp,yaw:book?book.yaw:0,pitch:book?book.pitch:0,id:e.pointerId}:null});
stage.addEventListener('pointermove',e=>{if(down&&e.pointerId===down.id){const dx=e.clientX-down.x,dy=e.clientY-down.y;if(!dragged&&Math.hypot(dx,dy)>7){dragged=true;if(!bay||book)try{stage.setPointerCapture(e.pointerId)}catch{}}
   if(dragged&&book&&!book.ft){book.yaw=down.yaw+dx*.0105;book.pitch=clamp(down.pitch+dy*.006,-.6,.6);busy=2;stage.style.cursor='grabbing'}
   else if(dragged&&!bay){const f=(e.pointerType==='mouse'?3.4:5.2)*Math.tan(cam.fov*Math.PI/360)/stage.clientHeight;look.ty=down.ty+dx*f;look.tp=clamp(down.tp+dy*f,-.55,.62);hover=null;busy=2;stage.style.cursor='grabbing'}return}
 if(e.pointerType!=='mouse')return;if(!inHall()||!free(e)){if(hover){hover=null;sync()}stage.style.cursor='';return}if(book){stage.style.cursor=onBook(e.clientX,e.clientY)?book.ft?'pointer':'grab':'';return}const h=k<1?null:pick(e.clientX,e.clientY);if((h&&h.b)!==(hover&&hover.b)||(h&&h.s)!==(hover&&hover.s)){busy=2;hover=h;if(bay)sync()}hover=h;stage.style.cursor=h?'pointer':bay?'':'grab'});
stage.addEventListener('pointerup',e=>{if(down&&dragged&&book&&book.ft){const dx=e.clientX-down.x;if(Math.abs(dx)>40)turn(dx<0?1:-1)}down=null;stage.style.cursor=''});stage.addEventListener('pointercancel',()=>{down=null;stage.style.cursor=''});stage.addEventListener('pointerleave',()=>{if(!down&&hover){hover=null;busy=2;sync()}});
stage.addEventListener('click',e=>{if(dragged){dragged=false;return}if(!inHall()||!free(e))return;if(book){const p=onBook(e.clientX,e.clientY);if(p){if(book.ft)turn(one()||p.x>0?1:-1);else if(Math.cos(book.yaw)>0)openIt();else{book.yaw=0;busy=2}}return}const h=pick(e.clientX,e.clientY);if(!h)return;if(!bay)goBay(h.b);else if(h.s&&h.s.blank){leave();book6.take()}else if(h.s)take(h.s)});
// while at a bookcase the page must not scroll away underneath
const hold=e=>{if(bay&&e.cancelable&&!e.target.closest('#card'))e.preventDefault()};addEventListener('wheel',hold,{passive:false});stage.addEventListener('touchmove',hold,{passive:false});
addEventListener('scroll',()=>{if(bay&&Math.abs(scrollY-lockY)>innerHeight*.3)leave(true)},{passive:true});
addEventListener('keydown',e=>{if(!inHall()||document.querySelector('dialog[open]')||e.target.closest&&e.target.closest('input'))return;const lr=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(bay){if(e.key==='Escape')back();else if(lr)step(lr);else if(!book&&(e.key==='ArrowDown'||e.key==='Enter'&&!e.target.closest('button,a'))&&spots(bay)[0])take(spots(bay)[0]);if(/^(Arrow|Page|Home|End)|^ $/.test(e.key)&&!(e.key===' '&&e.target.closest('button,a'))&&!e.target.closest('#card'))e.preventDefault()}
 else if(lr){look.ty-=lr*.5;busy=2;e.preventDefault()}});

/* soft golden edge around whatever the pointer is on */
const hiM=sm(VU,'varying vec2 u;varying vec3 w;uniform vec2 s;uniform float a;void main(){vec2 d=min(u,1.-u)*s;float e=min(d.x,d.y);gl_FragColor=vec4(vec3(1.,.68,.28)*(smoothstep(.0,.004,e)*(exp(-e*38.)*.55)+.05)*a,1.);}',{transparent:true,depthWrite:false,blending:V.AdditiveBlending},{s:{value:new V.Vector2(1,1)},a:{value:0}}),hi=M(new V.PlaneGeometry(1,1),hiM,0,0,0,S);hi.renderOrder=2;hi.visible=false;

const ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
function shelfPose(b,ms){const v=2*Math.tan(cam.fov*Math.PI/360),d=b.wall?Math.max(4.2/v,2.65/(v*cam.aspect)):Math.max(SH*1.25/v,SW*1.02/(v*cam.aspect));dp.copy(b.c).addScaledVector(b.n,d);if(b.wall)dp.y=2.92;else dp.y+=SH*(hall.tall?-.01:.02);dp.addScaledVector(right(b),ms[0]*.35);m4.lookAt(dp,dp.clone().sub(b.n).addScaledVector(right(b),-ms[0]*.05),UP);dq.setFromRotationMatrix(m4)}
const tp=new V.Vector3(),tq=new V.Quaternion(),vf=new V.Vector3(),vo=new V.Vector3(),off=new V.Vector3(),HV=.5;
const book6=unwritten(shown),call=calling(shown,build);
if(window.Leaving){Leaving.on(k=>{if(book&&book.k===k&&bay){if(kept(k)){putBack();sync()}else fillCard()}settle()});settle()}
return{call,relock(y){lockY=y},relang(){hall.relang();if(stamp)drawStamp(stamp);open.forEach(o=>o.redraw());call.relang();if(book)fillCard();sync();busy=2},get active(){return !!bay||k<1||open.length>0},get busy(){return busy>0||book6.busy||call.busy||k<1||open.some(o=>o.q!==o.to||o.busy||Math.abs(o.f-o.ft)>.001)||Math.abs(look.ty-look.y)>.001},look,goBay,take,leave,openIt,turn,bays,spots,state:()=>({bay:bay&&bay.i,shelf:bay&&bay.shelf,book:book&&book.k.id,open:book&&book.ft,pg:book&&book.pg,k,yaw:look.y}),screen(b,s){const p=at(b,s?(s.x0+s.x1)/2:500,s?(s.y0+s.y1)/2:900).project(cam),r=stage.getBoundingClientRect();return[(p.x+1)/2*r.width+r.left,(1-p.y)/2*r.height+r.top,p.z]},skip(){k=1;for(const o of open){o.q=o.to;o.f=o.ft;o.p=o.pg>0?1:0;o.side=o.pg===1?1:0}look.y=look.ty;look.p=look.tp},
 pose(nT,time,ms,now){const dt=time0?clamp((now-time0)/1000,0,.12):.016;time0=now;const dT=Math.abs(nT-T);T=nT;if(busy>0)busy--;$('#look').classList.toggle('off',!inHall()||!!bay);
  stage.classList.toggle('turned',!bay&&Math.abs(look.y)>.45);
  // walking on turns the head gently back to the way ahead
  if(dT>1e-4&&!down){const w=2*Math.PI,n=Math.round(look.ty/w)*w;look.ty-=n;look.y-=n;const f=Math.exp(-dT*1.5);look.ty*=f;look.tp*=f}
  const s=still?1:1-Math.exp(-dt*9);look.y+=(look.ty-look.y)*s;look.p+=(look.tp-look.p)*s;
  hall.walk(T,ms);cam.quaternion.premultiply(e1.setFromAxisAngle(UP,look.y)).multiply(e1.setFromAxisAngle(X,look.p));const wz=cam.position.z;
  if(bay)shelfPose(bay,ms);else{dp.copy(cam.position);dq.copy(cam.quaternion)}
  if(k<1){k=Math.min(1,k+dt/dur);const a=ease(k);cam.position.lerpVectors(from.p,dp,a);cam.quaternion.slerpQuaternions(from.q,dq,a)}else{cam.position.copy(dp);cam.quaternion.copy(dq);if(!bay&&stamp&&!open.length)setStamp(null)}
  if(stamp){const m=stamp.m.material;m.opacity=clamp(m.opacity+(bay===stamp.b?1:-1)*(still?1:dt*1.4),0,1)}
  // the covers of the chosen bookcase stand in clearer light
  for(const b of hall.cases){const m=b.fronts.material;if(m.emissiveMap)m.emissiveIntensity+=((b===bay?.5:.16)-m.emissiveIntensity)*(still?1:1-Math.exp(-dt*4))}
  cam.updateMatrixWorld();
  for(const l of hall.ladders){const b=bay&&Math.abs(bay.n.x)>.5&&-bay.n.x*l.s>0&&Math.abs(bay.c.z-l.home)<1.9?bay:null,t=b?b.c.z+(l.home>=b.c.z?2.1:-2.1):l.home;l.g.position.z+=(t-l.g.position.z)*(still?1:1-Math.exp(-dt*3.2))}
  const nt=!(bay&&Math.abs(cam.position.z-hall.TZ)<3.2&&k>.45);hall.table.visible=nt;hall.rays.visible=!bay;
  // books on their way out, or back
  let rd=0;const v=2*Math.tan(cam.fov*Math.PI/360),ph=one(),as=cam.aspect,g1=still?1:1-Math.exp(-dt*10);
  for(const o of open.slice()){o.q=still?o.to:clamp(o.q+(o.to?dt/1.7:-dt/1.2),0,1);if(!o.to&&o.q<=0){o.gone(false);if(o.desk)desk.wait(o.k,false);o.kill();open.splice(open.indexOf(o),1);continue}
   o.f=still?o.ft:clamp(o.f+(o.ft>o.f?dt/1.15:-dt/.8)*(o.ft===o.f?0:1),0,1);if(Math.abs(o.f-o.ft)<.012)o.f=o.ft;const pt=o.pg>0?1:0;o.p=still?pt:clamp(o.p+(pt>o.p?dt/.85:pt<o.p?-dt/.85:0),0,1);if(Math.abs(o.p-pt)<.012)o.p=pt;o.side+=((o.pg===1?1:0)-o.side)*g1;o.yv+=(o.yaw-o.yv)*g1;o.pv+=(o.pitch-o.pv)*g1;
   const q=o.q,a=ss(0,.3,q),m=ss(o.s.face?.05:.22,1,q),f=ease(o.f),w=o.W*HV;rd=Math.max(rd,m);o.g.visible=true;o.gone(q>.004);o.set(f,ease(o.p));
   // in the hand: beside its details, slowly swaying; or open in the middle
   const da=ph?HV/(free1*v):Math.max(HV/(.62*v),w/(.3*v*as)),db=ph?Math.max(HV/(.62*v),w/(.86*v*as)):Math.max(HV/(.68*v),w*2/(.78*v*as));
   const sway=still||down?0:Math.sin(time*.7)*.16*(1-f),yaw=(o.yv+.3+sway)*(1-f)+(1-m)*(o.s.face?-.9:0),pit=o.pv*(1-f)-.04;
   tq.copy(cam.quaternion).multiply(e1.setFromAxisAngle(X,pit)).multiply(e1.setFromAxisAngle(UP,yaw));
   vf.set(ph?0:-.225*v*da*as,(ph?mid1:.035)*v*da,-da);off.set(w/2,0,0).applyAxisAngle(UP,yaw).applyAxisAngle(X,pit);vf.sub(off);vo.set(ph?w*(o.side-.5):0,(ph?.07:.045)*v*db,-db);tp.lerpVectors(vf,vo,f).applyMatrix4(cam.matrixWorld);
   const sc=mix(o.H0,HV,m);o.g.scale.set(sc,sc,mix(o.T0,HV,m));o.g.position.copy(o.p0).addScaledVector(o.desk?UP:o.b.n,(o.s.face?.25:o.W*o.H0*1.05)*a).lerp(tp,m);o.g.position.y+=Math.sin(m*Math.PI)*.1;o.g.quaternion.slerpQuaternions(o.q0,tq,m)}
  // a soft light: on the chosen bookcase, then on the book
  const bl=bay?ease(k):0;book6.update(T,time,now);hall.dim=(1-.62*rd)*hall.hush;hall.hand=mix(3.4*bl,.95,rd);if(bay||rd){tp.set(ph?-.25:-.5,.42,.12).applyMatrix4(cam.matrixWorld);if(bay)hall.handPos.copy(bay.c).addScaledVector(bay.n,2.1).setY(bay.c.y+.5).lerp(tp,rd);else hall.handPos.copy(tp)}
  call.update(T,time);
  hi.visible=!!hover&&!book;if(hi.visible){const x=hover.s,b=hover.b,w=x?(x.x1-x.x0)*K:SW,h=x?(x.y1-x.y0)*K:SH;hi.scale.set(w,h,1);if(x&&x.face){hi.position.copy(x.c).addScaledVector(b.n,.04);hi.quaternion.copy(x.qb)}else{hi.position.copy(x?at(b,(x.x0+x.x1)/2,(x.y0+x.y1)/2,.012):b.c.clone().addScaledVector(b.n,.12));hi.quaternion.setFromRotationMatrix(m4.lookAt(b.n,new V.Vector3(),UP))}hiM.uniforms.s.value.set(w,h);hiM.uniforms.a.value=x?1.6:.8}
  hall.light(nt?T:Math.min(T,15),time,Math.min(wz,bay?bay.c.z+7:wz))}}};
