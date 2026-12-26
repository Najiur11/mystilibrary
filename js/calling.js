/* দৃশ্য ৭ আর ৮: লাইব্রেরি নাম ধরে ডাকে, দর্শক একটা দিক বাছে, সেই দিকের চারটা বই তাক থেকে এগিয়ে এসে সামনে সারি বাঁধে।
   বইয়ে চাপ দিলে বিস্তারিত পাতা খোলে (js/collection.js)। সময়: নিচের AT, স্ক্রলের পর্দা-মাপে। */
window.makeCalling=({V,hall,M,sm,VU,ss,mix,still,stage,go,shown,build})=>{
const AT={ease:[27.95,28.6],row:[29.05,29.95],back:[31.4,32.15]},$=q=>document.querySelector(q),{S,cam}=hall,K=hall.SH/1775,UP=new V.Vector3(0,1,0),X=new V.Vector3();
const bay=hall.blank.bay,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),flat=()=>document.documentElement.classList.contains('flat');
// upright books around the empty place, four for each answer
const free=shown(bay).filter(s=>!s.h&&s.y0>360&&s.y1<1460&&(s.x1<hall.blank.x0||s.x0>hall.blank.x1||s.y1<hall.blank.y0||s.y0>hall.blank.y1));
const spots=g=>[[.12,430],[.42,870],[.72,430],[.8,1110]].map(([x,y],i)=>{const want=[(x+g*.07)*1000,g===1?[870,1110,870,1330][i]:g===2?[1110,430,1110,870][i]:y];let b=null,d=1e9;for(const s of free){const q=Math.abs((s.x0+s.x1)/2-want[0])+3*Math.abs((s.y0+s.y1)/2-want[1])+(s.x1-s.x0<30?60:0);if(q<d)d=q,b=s}return b}).filter((s,i,a)=>a.indexOf(s)===i);
const glowM=()=>sm(VU,'varying vec2 u;varying vec3 w;uniform float g;void main(){vec2 p=(u-.5)*2.;gl_FragColor=vec4(vec3(1.,.66,.28)*g*(exp(-dot(p*vec2(2.6,1.7),p*vec2(2.6,1.7))*1.6))*smoothstep(1.,.6,length(p)),1.);}',{transparent:true,depthWrite:false,blending:V.AdditiveBlending},{g:{value:0}});
let row=[],key='',T0=0,hover=null,poke=0,timer=0,down=null;
const make=()=>{const w=window.WHENS.indexOf(window.when),g=w<0?window.WHENS.length-1:w,id='g'+g;if(key===id)return;clear();key=id;const l=window.booksFor(window.WHENS[g]),sp=spots(g);
 row=l.slice(0,sp.length).map((k,i)=>{const s=sp[i],o=build(bay,{...s,face:false},k);o.lift=0;o.halo=M(new V.PlaneGeometry(.75,1.15),glowM(),o.p0.x,o.p0.y,o.p0.z+.03,S);o.halo.renderOrder=2;return o});poke=2};
const clear=()=>{for(const o of row){o.kill();S.remove(o.halo);o.halo.geometry.dispose();o.halo.material.dispose()}row=[];key='';hover=null};
const inRow=()=>T0>29.85&&T0<31.45&&!flat();

/* the question */
window.onWhen=()=>{go(28.8,3600);wait(28.8,5200,30.55,4600)};
// carry on by itself after a pause, unless the visitor has moved
const wait=(at,ms,to,dur)=>{clearTimeout(timer);timer=setTimeout(()=>{if(Math.abs(scrollY/stage.clientHeight+(window.CUT||0)-at)<.02&&!document.querySelector('dialog[open]'))go(to,dur)},(still?0:3600)+ms)};
const more=document.createElement('button');more.className='btn';more.id='to-end';more.type='button';more.textContent=UI('toEnd');more.onclick=()=>{go(36.4,11000);wait(36.4,still?6000:13500,37.8,5000)};$('#c3').append(more);

/* choosing a book in the row */
const ray=new V.Raycaster(),nd=new V.Vector2(),pick=e=>{const r=stage.getBoundingClientRect();nd.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(nd,cam);let b=null,d=1e9;for(const o of row){const h=ray.intersectObject(o.g,true)[0];if(h&&h.distance<d)d=h.distance,b=o}return b},ui=e=>e.target.closest('button,a,input,form');
stage.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!inRow())return;const h=ui(e)?null:pick(e);if(h!==hover){hover=h;poke=2}stage.style.cursor=h?'pointer':''});
stage.addEventListener('pointerdown',e=>{down=inRow()&&!ui(e)&&e.isPrimary?{x:e.clientX,y:e.clientY}:null});
stage.addEventListener('click',e=>{if(!down||!inRow()||ui(e)||Math.hypot(e.clientX-down.x,e.clientY-down.y)>9)return;const o=pick(e);if(o)window.openBook(o.k)});

const tp=new V.Vector3(),tq=new V.Quaternion(),e1=new V.Quaternion();
return{AT,relang(){more.textContent=UI('toEnd');row.forEach(o=>o.redraw());poke=2},screen(i){const p=row[i].g.getWorldPosition(new V.Vector3());p.copy(new V.Vector3(row[i].W/2,0,0).applyMatrix4(row[i].g.matrixWorld)).project(cam);const r=stage.getBoundingClientRect();return[(p.x+1)/2*r.width+r.left,(1-p.y)/2*r.height+r.top]},get busy(){return poke>0||row.some(o=>o.busy||Math.abs(o.lift-(o===hover?1:0))>.01)},update(T,time){
 T0=T;if(poke>0)poke--;$('#c2').classList.toggle('told',T>27.95);if(!inRow()&&hover){hover=null;stage.style.cursor=''}
 if(T<27.5||T>32.3){if(row.length)clear();return}make();
 const v=2*Math.tan(cam.fov*Math.PI/360),tall=cam.aspect<.95,n=row.length,q=ss(...AT.row,T)*(1-ss(...AT.back,T)),near=ss(...AT.ease,T)*(1-ss(AT.back[1]-.1,AT.back[1]+.1,T)),d=1.7,h=tall?.235:.4;cam.updateMatrixWorld();
 row.forEach((o,i)=>{const late=clamp(q*1.36-i*.12),a=Math.max(near*.42,ss(0,.3,late)),m=ss(.22,1,late),H=h*v*d,k=mix(o.H0,H,m),W=o.W*k,cols=tall?2:n,rows=Math.ceil(n/cols),c=i%cols,r=i/cols|0,gx=tall?H*.7*1.16:Math.min(H*.7*1.24,v*d*cam.aspect*.84/n);
  o.lift+=((o===hover?1:0)-o.lift)*(still?1:.16);
  tp.set((c-(cols-1)/2)*gx-W/2,v*d*(tall?(rows>1?.275-r*.268:.15):.125)+o.lift*.02+(still?0:Math.sin(time*.8+i*1.7)*.005),-d+o.lift*.09).applyMatrix4(cam.matrixWorld);
  tq.copy(cam.quaternion).multiply(e1.setFromAxisAngle(UP,(still?0:Math.sin(time*.5+i)*.05)-o.lift*.1));
  o.g.visible=true;o.gone(near>.01||q>0);o.g.scale.set(k,k,mix(o.T0,H,m));o.g.position.copy(o.p0).addScaledVector(bay.n,o.W*o.H0*1.03*a).lerp(tp,m);o.g.position.y+=Math.sin(m*Math.PI)*.1;o.g.quaternion.slerpQuaternions(o.q0,tq,m);
  o.set(0,0);
  o.halo.position.z=o.p0.z+.03+o.W*o.H0*a*.2;o.halo.material.uniforms.g.value=near*(1-m)*(still?.75:.72+.1*Math.sin(time*2.2+i*2))});
 // one soft lamp over the visitor's shoulder
 const l=Math.max(near*.9,q);if(l>0){tp.set(-.1,.5,.55).applyMatrix4(cam.matrixWorld);hall.handPos.copy(X.copy(bay.c).addScaledVector(bay.n,1.8)).lerp(tp,q);hall.hand=mix(3*near,2.9,q)}
 hall.dim*=1-.45*q}}};
