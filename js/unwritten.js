/* দৃশ্য ৬, না-লেখা বই: তাকের ফাঁকা মলাটের নীল বইটা জ্বলে, সামনে এসে খোলে; দর্শক পাতা উল্টে নিজের স্বপ্ন লেখে;
   বই বন্ধ হয়, মলাটে তার নাম ফোটে, আর তাকের বাকি বইগুলো কাঁপতে শুরু করে।
   লেখা বদলাতে js/story.js-এর UNWRITTEN। সময়: নিচের AT, স্ক্রলের পর্দা-মাপে। */
window.makeUnwritten=({V,R,hall,pics,M,sm,VU,GN,ss,mix,still,stage,go,slots})=>{
const AT={hint:[15.6,16.7],wake:[17.2,17.9],out:[18.9,19.6],open:[19.6,20.1],turn1:[20.6,21],write:21,pass:[21.9,22.2],turn2:[22.2,22.7],line:[22.7,23.4],shut:[23.6,24.2],name:[24.2,24.8],burst:[24.8,25.5],calm:[25.95,26.75],away:[26.05,26.75],rise:[32.1,32.85],shelve:[33.4,34.35]};
const X=new V.Vector3(),$=q=>document.querySelector(q),root=document.documentElement,{S,std}=hall,H=.47,W=.345,t=.1,cT=.008,T2=t/2,Wp=W-H*.03,Hp=H*.95,SEG=26,LEAF=2,F='"Noto Serif Bengali",serif',U=new Proxy({},{get:(_,k)=>UNWRITTEN[k]});
const dip=(T2-cT)*.7,surf=x=>-dip*Math.exp(-Math.abs(x)/(Wp*.08)),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),k=(a,T)=>ss(a[0],a[1],T),lin=(a,T)=>clamp((T-a[0])/(a[1]-a[0]));

/* ---- paper ---- */
const PW=860,PH=Math.round(PW*Hp/Wp),aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
const grey=document.createElement('canvas');grey.width=PW;grey.height=PH;{const c=grey.getContext('2d');c.filter='grayscale(1)';c.drawImage(pics.paper,0,0,PW,PH)}
const sheet=draw=>{const a=document.createElement('canvas');a.width=PW;a.height=PH;const c=a.getContext('2d'),t=new V.CanvasTexture(a);t.encoding=V.sRGBEncoding;t.anisotropy=aniso;c.fillStyle='#f8ebcb';c.fillRect(0,0,PW,PH);c.globalAlpha=.26;c.globalCompositeOperation='multiply';c.drawImage(grey,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.strokeStyle='#a8742c';c.lineWidth=3.5;c.strokeRect(44,44,PW-88,PH-88);c.lineWidth=1.4;c.strokeRect(55,55,PW-110,PH-110);t.draw=draw;t.base=draw&&c.getImageData(0,0,PW,PH);draw&&draw(c);return t};
const lines=(c,t,w)=>{const o=[];let l='';for(const k of t.split(/\s+/)){const q=l?l+' '+k:k;if(l&&c.measureText(q).width>w){o.push(l);l=k}else l=q}if(l)o.push(l);return o};
const orn=c=>{c.save();c.translate(PW/2,PH/2);c.strokeStyle=c.fillStyle='#a8742c';c.lineWidth=3;c.globalAlpha=.7;c.beginPath();c.arc(0,0,46,0,7);c.stroke();c.beginPath();c.arc(-12,-8,15,0,7);c.fill();c.beginPath();c.arc(18,10,8,0,7);c.fill();for(const s of[-1,1])c.fillRect(s*70-(s<0?120:0),-1.5,120,3);c.restore()};
const plain=sheet(orn),p1=sheet(c=>{c.textAlign='center';c.fillStyle='#1f0f04';c.font='600 74px '+F;const l=U.first.flatMap(s=>[...lines(c,s,PW-150),'']);l.pop();const lh=112,y=PH/2-(l.length-1)*lh/2+18;l.forEach((s,i)=>c.fillText(s,PW/2,y+i*lh))}),
 p2=sheet(c=>{c.textAlign='center';c.fillStyle='#1f0f04';c.font='600 70px '+F;const l=lines(c,U.ask,PW-140);l.forEach((s,i)=>c.fillText(s,PW/2,215+i*94));const y=215+l.length*94-18;c.fillStyle='#a8742c';c.fillRect(PW/2-80,y,160,3)}),p3=sheet();
/* golden ink: red = letters, green = the moment each part is written */
const inkTex=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;const c=a.getContext('2d'),t=new V.CanvasTexture(a);t.anisotropy=aniso;t.write=(txt,cy,max,s0,wide,weight=600)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.textAlign='center';let s=s0+4,l;do{s-=4;c.font=`${weight} ${s}px `+F;l=Array.isArray(txt)?txt:lines(c,txt,wide)}while(s>30&&(l.length*s*1.55>max||l.some(q=>c.measureText(q).width>wide)));const n=l.length,lh=s*1.55;l.forEach((q,i)=>{const m=c.measureText(q).width/2,g=c.createLinearGradient(w/2-m,0,w/2+m,0);g.addColorStop(0,`rgb(255,${255*i/n|0},0)`);g.addColorStop(1,`rgb(255,${255*(i+1)/n|0},0)`);c.fillStyle=g;c.fillText(q,w/2,cy-(n-1)*lh/2+i*lh+s*.3)});t.needsUpdate=true};return t};
const inkMat=(map,lo,hi,hot)=>sm(VU,`varying vec2 u;varying vec3 w;uniform sampler2D k;uniform float t,r;void main(){vec4 c=texture2D(k,u);float d=r*1.1-c.g/max(c.r,.01),a=c.r*smoothstep(0.,.04,d);if(a<.01)discard;float h=exp(-max(d,0.)*14.)*step(r,.999),b=exp(-pow(fract(t*.11)*2.6-.8-u.x-u.y*.35,2.)*60.);gl_FragColor=vec4(mix(${lo},${hi},u.y)+${hot}*(h*1.2+b*.45),a);}`,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4},{k:{value:map},r:{value:0}});
const GP=['vec3(.17,.058,.001)','vec3(.30,.108,.002)','vec3(1.,.42,.04)'],dreamT=inkTex(PW,PH),lineT=inkTex(PW,PH),nameT=inkTex(760,Math.round(760*H/W)),dreamM=inkMat(dreamT,...GP),lineM=inkMat(lineT,...GP),nameM=inkMat(nameT,'vec3(.75,.42,.10)','vec3(1.,.66,.24)','vec3(1.,.7,.3)');
const writeLast=()=>lineT.write(LAST_LINE,PH*.48,PH*.7,92,PW-150);writeLast();
const writeName=()=>{const n=window.visitor||NO_NAME;nameT.write(n,nameT.image.height*.46,nameT.image.height*.5,120,540);spineName(n)};function spineName(n){const c=spN.image.getContext('2d');c.putImageData(spBase,0,0);c.save();c.translate(55,260);c.rotate(Math.PI/2);c.textAlign='center';c.fillStyle='#f3cd7c';let f=58;do c.font=`600 ${f-=2}px `+F;while(f>16&&c.measureText(n).width>185);c.fillText(n,0,f*.3);c.restore();spN.needsUpdate=true}
{const old=window.onName;window.onName=()=>{old&&old();writeName()}}
let mine='',done=false,dreamR=0;try{mine=localStorage.getItem('lib-dream')||''}catch{}
const writeDream=()=>dreamT.write(mine||U.later,PH*.66,PH*.42,72,PW-170,500);writeDream();

/* ---- the book: midnight blue, nothing on its cover ---- */
const skin=(w,h,frame)=>{const a=document.createElement('canvas');a.width=w;a.height=h;const c=a.getContext('2d');c.fillStyle='#16305f';c.fillRect(0,0,w,h);c.globalCompositeOperation='multiply';c.globalAlpha=.75;c.drawImage(pics.leather,0,0,w,h);c.globalAlpha=1;c.globalCompositeOperation='source-over';const g=c.createRadialGradient(w/2,h/2,h*.1,w/2,h/2,h*.7);g.addColorStop(0,'#3a62a855');g.addColorStop(1,'#02061688');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#d9a548';if(frame){c.lineWidth=5;c.strokeRect(34,34,w-68,h-68);c.lineWidth=2;c.strokeRect(48,48,w-96,h-96)}else{c.lineWidth=4;for(const y of[.08,.12,.3,.7,.88,.92]){c.beginPath();c.moveTo(0,h*y);c.lineTo(w,h*y);c.stroke()}}const t=new V.CanvasTexture(a);t.encoding=V.sRGBEncoding;t.anisotropy=aniso;return t};
const g=new V.Group();S.add(g);const lea=std({color:'#1b3563',roughness:.55}),edge=std({color:'#c9b078',roughness:.95,emissive:'#ffb040',emissiveIntensity:0}),cvT=skin(760,nameT.image.height,1),face=std({map:cvT,roughness:.45,emissive:'#fff',emissiveMap:cvT,emissiveIntensity:.15}),spT=skin(110,520,0),spN=skin(110,520,0),spBase=spN.image.getContext('2d').getImageData(0,0,110,520),spine=std({map:spT,roughness:.45,emissive:'#fff',emissiveMap:spT,emissiveIntensity:.2}),pages=[];
writeName();
const pageM=(map,side=V.DoubleSide)=>{const m=std({map,emissiveMap:map,emissive:'#ffe3b0',emissiveIntensity:0,roughness:.92,side});pages.push(m);return m};
const half=s=>{const q=new V.Group();g.add(q);M(new V.BoxGeometry(W,H,cT),[lea,lea,lea,lea,lea,s<0?face:lea],s*W/2,0,-T2+cT/2,q);const sh=new V.Shape();sh.moveTo(0,-T2+cT);sh.lineTo(s*Wp,-T2+cT);sh.lineTo(s*Wp,surf(Wp));for(let i=15;i>=0;i--)sh.lineTo(s*Wp*i/16,surf(Wp*i/16));const e=new V.ExtrudeGeometry(sh,{depth:Hp,bevelEnabled:false});e.rotateX(Math.PI/2);e.translate(0,Hp/2,0);M(e,edge,0,0,0,q);
 const p=new V.PlaneGeometry(Wp,Hp,SEG,1),a=p.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i)+s*Wp/2;a.setXYZ(i,x,a.getY(i),surf(x)+.0012)}p.computeVertexNormals();q.page=M(p,pageM(s<0?plain:p3),0,0,0,q);return q};
const L=half(-1),Rt=half(1),sp=new V.Group();g.add(sp);M(new V.BoxGeometry(cT,H,t),lea,cT/2,0,0,sp);M(new V.PlaneGeometry(t,H),spine,-.0006,0,0,sp).rotation.y=-Math.PI/2;
const inkL=M(Rt.page.geometry,lineM,0,0,0,Rt),nm=M(new V.PlaneGeometry(W,H),nameM,-W/2,0,-T2-.0006,L);nm.rotation.y=Math.PI;
const leaves=[p1,p2].map((m,i)=>{const p=new V.PlaneGeometry(Wp,Hp,SEG,1),f=M(p,pageM(m,V.FrontSide),0,0,0,g),all=[f,M(p,pageM(plain,V.BackSide),0,0,0,g)];if(i)all.push(M(p,dreamM,0,0,0,g));for(const o of all)o.frustumCulled=false;return{p,all}});
const inks=[inkL,nm,leaves[1].all[2]];
// one leaf, bent as it goes over: p 0 lies right, 1 lies left
const bend=(geo,p,lift)=>{const a=geo.attributes.position,n=SEG+1,ds=Wp/SEG,th=Math.PI*p,c=Math.sin(th);let x=0,z=0;for(let i=0;i<n;i++){const u=i/SEG,lie=surf(u*Wp)+lift,k=th-c*1.05*(u-.25)*(1-.3*u);if(i){x+=Math.cos(k)*ds;z+=Math.sin(k)*ds}const lie0=surf(x)+lift,zz=mix(lie,z+surf(0)*.6,Math.min(1,c*2.2));for(const r of[0,1])a.setXYZ(r*n+i,x,r?-Hp/2:Hp/2,Math.max(zz,lie0))}a.needsUpdate=true;geo.computeVertexNormals()};

/* ---- its place: the bookcase beside the stairs ---- */
const bay=hall.bays.find(b=>b.n.z>.5),K=hall.SH/1775,PX=[528,859],P0=bay.c.clone().add(new V.Vector3((PX[0]-500)*K,(887.5-PX[1])*K,.045)),Q0=new V.Quaternion().setFromRotationMatrix(new V.Matrix4().makeBasis(new V.Vector3(0,0,-1),new V.Vector3(0,1,0),new V.Vector3(1,0,0)));
hall.blank={bay,x0:PX[0]-26,x1:PX[0]+26,y0:PX[1]-95,y1:PX[1]+95};
M(new V.PlaneGeometry(.125,.49),new V.MeshBasicMaterial({color:'#050302'}),P0.x,P0.y,bay.c.z+.004,S);

// where it stays at the end: lying on the table, the name facing the visitor
let P1=P0,Q1=Q0;{const m=hall.table.matrixWorld,q=new V.Quaternion().setFromRotationMatrix(hall.table.matrixWorld).multiply(new V.Quaternion().setFromAxisAngle(new V.Vector3(0,1,0),-.18)).multiply(new V.Quaternion().setFromAxisAngle(new V.Vector3(1,0,0),-Math.PI/2));P1=new V.Vector3(-.36,.986,.35).applyMatrix4(m);P1.y+=T2;Q1=q}
/* ---- glow and sparks ---- */
const add={transparent:true,depthWrite:false,blending:V.AdditiveBlending};
const aura=M(new V.PlaneGeometry(1,1),sm(VU,GN+`varying vec2 u;varying vec3 w;uniform float g;void main(){vec2 p=(u-.5)*2.;float r=length(p),a=atan(p.y,p.x),y=.55+.9*vn(vec2(a*5.+t*.12,t*.05+3.))*vn(vec2(a*11.-t*.09,7.));gl_FragColor=vec4(vec3(1.,.68,.3)*g*(exp(-r*r*16.)*.4+exp(-r*4.2)*.28*y)*smoothstep(1.,.55,r),1.);}`,{...add,depthTest:false},{g:{value:0}}),0,0,0,S);aura.renderOrder=2;
g.traverse(o=>{if(o.isMesh){o.renderOrder=inks.includes(o)?4:3;for(const m of[].concat(o.material))m.transparent=true}});
let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,N=380,sg=new V.BufferGeometry();{const a=new Float32Array(N*3),b=new Float32Array(N);for(let i=0;i<N;i++){a.set([rnd(),rnd(),rnd()],i*3);b[i]=rnd()}sg.setAttribute('position',new V.BufferAttribute(a,3));sg.setAttribute('s',new V.BufferAttribute(b,1))}
const C={value:new V.Vector3()},spM=sm(`attribute float s;uniform float t,H,g,e;uniform vec3 c;varying float a;void main(){vec3 p=position;float y=fract(p.y+t*(.018+.03*s)),q=p.x*6.2832+t*(.1+.22*s)*(s>.5?1.:-1.)+y*3.,r=mix(.22+.45*p.z,.5+4.5*p.z*p.z,e)*(.5+.8*y);vec3 o=vec3(cos(q)*r,(y-.35)*mix(1.3,4.5,e),sin(q)*r*.7);a=g*(1.-(1.-e)*.94*smoothstep(-.06,.1,o.z))*smoothstep(0.,.12,y)*smoothstep(1.,.6,y)*(.5+.5*sin(t*(1.+2.*s)+s*80.));vec4 v=viewMatrix*vec4(c+o,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(H*(.01+.018*s*s)/-v.z,H*.022);}`,'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.72,.34)*(exp(-d*d*20.)*2.6+exp(-d*d*5.)*.3)*a*smoothstep(1.,.7,d),1.);}',add,{H:{value:800},g:{value:0},e:{value:0},c:C});
const sparks=new V.Points(sg,spM);sparks.frustumCulled=false;sparks.renderOrder=7;S.add(sparks);

/* ---- the other books wake: every book of the nearby shelves is its own small piece, lit exactly like the shelf it hides in ---- */
const Q={value:0},live=(()=>{const pos=[],uv=[],nor=[],ce=[],se=[],col=[],ix=[];let n=0;const up=new V.Vector3(0,1,0),r=new V.Vector3(),c=new V.Vector3();
 for(const b of hall.bays){if(b.c.z>-8||b.main)continue;r.crossVectors(up,b.n);for(const s of slots(b)){if(b===bay&&s.x1>hall.blank.x0&&s.x0<hall.blank.x1&&s.y1>hall.blank.y0&&s.y0<hall.blank.y1)continue;const w=(s.x1-s.x0)*K/2,h=(s.y1-s.y0)*K/2,e=rnd();c.copy(b.c).addScaledVector(r,((s.x0+s.x1)/2-500)*K).addScaledVector(up,(887.5-(s.y0+s.y1)/2)*K).addScaledVector(b.n,.003);
  for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){pos.push(c.x+r.x*x*w,c.y+y*h,c.z+r.z*x*w);const px=x<0?s.x0:s.x1;uv.push((b.flip?1000-px:px)/1000,1-(y<0?s.y1:s.y0)/1775);nor.push(b.n.x,b.n.y,b.n.z);ce.push(c.x,c.y,c.z);se.push(e);col.push(b.tint.r,b.tint.g,b.tint.b)}ix.push(n,n+1,n+2,n,n+2,n+3);n+=4}}
 const o=new V.BufferGeometry();for(const[k,a,m]of[['position',pos,3],['uv',uv,2],['normal',nor,3],['ce',ce,3],['se',se,1],['color',col,3]])o.setAttribute(k,new V.Float32BufferAttribute(a,m));o.setIndex(ix);
 const m=std({map:hall.shT,bumpMap:hall.shT,bumpScale:.03,roughness:.55,vertexColors:true,color:new V.Color('#fff').multiplyScalar(1.55),emissive:'#ffb24a',emissiveMap:hall.shT,emissiveIntensity:0}),was=m.onBeforeCompile;m.defines={...m.defines,WAKE:''};
 const tm={value:0};m.userData.tm=tm;m.onBeforeCompile=s=>{was(s);s.uniforms.Q=Q;s.uniforms.wt=tm;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 ce;attribute float se;uniform float Q,wt;').replace('#include <begin_vertex>',`#include <begin_vertex>
 {float j=wt*(17.+13.*se)+se*90.,q=Q*smoothstep(se*.55,se*.55+.35,Q),an=q*.035*sin(j)*step(.25,fract(se*7.));vec3 d=transformed-ce;transformed=ce+d*cos(an)+cross(normal,d)*sin(an)+normal*q*(.012+.045*fract(se*13.)*(.6+.4*sin(wt*2.3+se*50.))+.004*sin(j*1.7));transformed.y+=q*.004*abs(sin(j*1.3));}`)};
 const me=M(o,m,0,0,0,S);me.frustumCulled=false;me.visible=false;return me})();

/* ---- what the visitor does ---- */
let n=0,pos=0,grab=null,T0=0,moved=false,before=0,poke=0,timer=0;const bar=$('#turn'),pt=new V.Vector3(),capt=$('#c1');
const flat=()=>root.classList.contains('flat'),atShelf=()=>T0>17.9&&T0<19&&!flat(),canTurn=()=>T0>19.95&&T0<22.7&&!flat()&&(n===0||done);
const takeB=document.createElement('button');takeB.className='btn';takeB.id='take';takeB.textContent=UI('take');capt.append(takeB);
const fetch=()=>go(20.35,5600);takeB.onclick=fetch;
// stops at the golden sentence, then goes on until the library speaks
const finish=ms=>{go(23.5,ms);clearTimeout(timer);timer=setTimeout(()=>{if(T0>23.4&&T0<23.6)go(27.4,11000)},(still?0:ms)+3200)};
const onward=ms=>{clearTimeout(timer);timer=setTimeout(()=>{if(T0>20.9&&T0<22.6)finish(6500)},ms)};
const turn=d=>{const was=n;n=clamp(n+d,0,done?LEAF:1);poke=2;if(n>was&&n===1&&T0<21.15)go(21.45,1500);if(n===2&&was<2)finish(5500)};
$('#t-next').onclick=()=>turn(1);
const box=()=>{const r=stage.getBoundingClientRect(),o={l:1e9,r:-1e9,t:1e9,b:-1e9},sh=T0<19;for(const x of sh?[0,W]:[-W,W])for(const y of[-H/2,H/2])for(const z of sh?[-T2,T2]:[0]){pt.set(x,y,z).applyMatrix4(g.matrixWorld).project(hall.cam);const a=(pt.x+1)/2*r.width+r.left,b=(1-pt.y)/2*r.height+r.top;o.l=Math.min(o.l,a);o.r=Math.max(o.r,a);o.t=Math.min(o.t,b);o.b=Math.max(o.b,b)}return o};
const over=e=>{const b=box(),m=T0<19?26:8;return e.clientX>b.l-m&&e.clientX<b.r+m&&e.clientY>b.t-m&&e.clientY<b.b+m&&b},ui=e=>e.target.closest('button,a,input,form');
stage.addEventListener('pointerdown',e=>{moved=false;grab=null;if(!(atShelf()||canTurn())||e.button||!e.isPrimary||ui(e))return;const b=over(e);if(b)grab={x:e.clientX,w:b.r-b.l,id:e.pointerId,d:0}});
stage.addEventListener('pointermove',e=>{if(grab&&e.pointerId===grab.id){const dx=e.clientX-grab.x;if(!moved&&Math.abs(dx)>7){moved=true;if(canTurn())try{stage.setPointerCapture(e.pointerId)}catch{}}if(moved&&canTurn()){grab.d=clamp(-dx/Math.min(grab.w*.8,innerWidth*.8),-1,1);pos=clamp(n+grab.d,0,done?LEAF:1);poke=2;stage.style.cursor='grabbing'}}else if((atShelf()||canTurn())&&e.pointerType==='mouse')stage.style.cursor=!ui(e)&&over(e)?atShelf()?'pointer':'grab':''});
stage.addEventListener('pointerup',e=>{if(!grab)return;const h=grab,b=over(e);grab=null;stage.style.cursor='';if(atShelf()){if(!moved&&b)fetch();return}if(moved){if(Math.abs(h.d)>.2)turn(Math.sign(h.d))}else if(b)turn(hall.tall||e.clientX>(b.l+b.r)/2?1:-1);poke=2});
stage.addEventListener('pointercancel',()=>{grab=null;stage.style.cursor='';poke=2});
addEventListener('keydown',e=>{if(!canTurn()||document.querySelector('dialog[open]')||e.target.closest&&e.target.closest('input'))return;const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();turn(d)}});
const form=$('#dream'),inp=$('#d-in');inp.value=mine;
const answer=v=>{mine=v;try{v?localStorage.setItem('lib-dream',v):localStorage.removeItem('lib-dream')}catch{}writeDream();done=true;dreamR=0;poke=2;inp.blur();onward(4300)};
form.onsubmit=e=>{e.preventDefault();const v=inp.value.trim().replace(/\s+/g,' ');if(v)answer(v);else inp.focus()};
$('#d-later').onclick=()=>{inp.value='';answer('')};

const tp=new V.Vector3(),tq=new V.Quaternion(),e1=new V.Quaternion(),P2=new V.Vector3(-2.95,2.3,-21.7);
return{AT,take:fetch,relang(){for(const t of[p1,p2]){const c=t.image.getContext('2d');c.putImageData(t.base,0,0);t.draw(c);t.needsUpdate=true}writeLast();writeDream();writeName();takeB.textContent=UI('take');poke=2},get busy(){return poke>0||Math.abs(pos-n)>.001||done&&dreamR<1},resize(H){spM.uniforms.H.value=H},update(T,time,now){
 const dt=before?clamp((now-before)/1000,0,.06):0;before=now;T0=T;if(poke>0)poke--;
 if(T<20.4&&done){done=false;dreamR=0;clearTimeout(timer)}if(T<AT.open[0])n=pos=0;
 if(T>AT.pass[0]&&!done){done=true;dreamR=lin(AT.pass,T)}if(done)dreamR=still?1:Math.max(Math.min(1,dreamR+dt/2.6),T>AT.pass[1]?1:0);
 const au=lin(AT.turn1,T)+lin(AT.turn2,T);if(au>n)n=Math.ceil(au);if(!(grab&&moved))pos=still?n:pos<n?Math.min(n,pos+dt/.9):Math.max(n,pos-dt/.9);pos=Math.max(pos,au);
 bar.classList.toggle('off',flat()||T<20||T>21||n>0);form.classList.toggle('off',flat()||T<20.9||T>AT.pass[0]||done||pos<.9);
 const hint=ss(AT.hint[0],AT.hint[0]+.35,T)*(1-ss(AT.hint[1]-.4,AT.hint[1],T)),w=k(AT.wake,T),q=k(AT.out,T)*(1-lin(AT.shelve,T)),a=ss(0,.3,q),m=ss(.3,1,q),sh=k(AT.shut,T),o=k(AT.open,T)*(1-sh),bu=k(AT.burst,T)*(1-k(AT.calm,T)),away=k(AT.away,T)*(1-k(AT.rise,T)),home=k(AT.shelve,T),warm=ss(26,26.8,T),pulse=still?1:.9+.1*Math.sin(time*2.4);
 // held in front of the visitor; at the very end it is laid on the table
 const cam=hall.cam,v=2*Math.tan(cam.fov*Math.PI/360),one=cam.aspect<.95,open=k(AT.open,T)*(1-sh),d0=Math.max(H/(.56*v),W/(.6*v*cam.aspect)),d1=one?W/(.88*v*cam.aspect):Math.max(H/(.53*v),W*2/(.8*v*cam.aspect)),d=mix(d0,d1,open)+W*.9*Math.pow(Math.sin(Math.PI*o),1.5);
 cam.updateMatrixWorld();tp.set(W*(one?-.5:mix(-.5,0,o)),v*d*(one?.1:mix(.07,.115,o))+(still?0:Math.sin(time*.9)*.004),-d).applyMatrix4(cam.matrixWorld);tq.copy(cam.quaternion).multiply(e1.setFromAxisAngle(X.set(1,0,0),-.05));
 if(bu>0){X.set(-W/2,0,0).applyQuaternion(cam.quaternion).add(P2);tp.lerp(X,bu)}
 if(away>0){X.set(0,-v*d*1.25*away,0).applyQuaternion(cam.quaternion);tp.add(X)}g.visible=away<.99;const sm1=T>24.6?spN:spT;if(spine.map!==sm1)spine.map=spine.emissiveMap=sm1
 const end=T>30;g.position.copy(end?P1:P0);if(end)g.position.y+=.25*a;else g.position.z+=W*1.05*a+.02*w;g.position.lerp(tp,m);g.position.y+=Math.sin(m*Math.PI)*.08;g.quaternion.slerpQuaternions(end?Q1:Q0,tq,m);
 L.rotation.y=Math.PI*(1-o)+.07*o;Rt.rotation.y=-.07*o;sp.rotation.y=-Math.PI/2*o;sp.position.set(0,0,-T2*o);
 // only the leaves that can be seen are drawn
 const k0=Math.floor(pos+1e-6);L.page.visible=k0<2;Rt.page.visible=k0>=1;leaves.forEach((f,i)=>{const p=ss(0,1,clamp(pos-i)),vis=o>.02&&i>=k0-1&&i<=k0+(pos>k0?1:0);bend(f.p,p,.0028+(p<.5?LEAF-i:i+1)*.0004);for(const x of f.all){x.visible=vis;x.rotation.y=mix(Rt.rotation.y,L.rotation.y,p)}});
 dreamM.uniforms.r.value=ss(0,1,dreamR);if(!dreamR)leaves[1].all[2].visible=false;const lr=k(AT.line,T),nr=k(AT.name,T);lineM.uniforms.r.value=lr;inkL.visible=lr>0&&Rt.page.visible;nameM.uniforms.r.value=nr;nm.visible=nr>0;
 const glow=Math.max(hint*.55,w*(.6+.4*o)*pulse*(1+bu));edge.emissiveIntensity=(Math.max(hint,w)*.8*(1-o)+bu*1.6)*pulse;face.emissiveIntensity=.12+.25*w*(1-.8*home)+.35*bu;spine.emissiveIntensity=.12+Math.max(hint*.9,w*1.1*pulse);for(const x of pages)x.emissiveIntensity=o*.1*pulse;
 X.set(W/2*(1-o),0,0).applyQuaternion(g.quaternion).add(g.position);C.value.copy(X);aura.position.copy(X);aura.quaternion.copy(cam.quaternion);aura.scale.setScalar(mix(mix(2.2,1.5,w),d*v*1.5,m)*(1+1.2*bu));aura.material.uniforms.g.value=glow*mix(1,.8,m);aura.material.uniforms.g.value*=(1-away)*(1-.88*home);aura.visible=glow>.003&&away<.99;
 spM.uniforms.g.value=Math.min(1,w*(.35+.5*m)+hint*.3)*(1-.75*away)*(1-.85*home);spM.uniforms.e.value=bu;sparks.visible=w>0||hint>0;
 const hum=Math.max(bu,.34*ss(26.7,27,T)*(1-ss(27.6,27.9,T)));Q.value=hum;live.visible=hum>0;live.material.userData.tm.value=still?0:time;live.material.emissiveIntensity=hum*(.55+.12*Math.sin(time*3.1));
 hall.bookOn=(w*.35+m*.65+hint*.2)*pulse*mix(.35,1,m)*(1-.52*o)*(1+.8*bu)*(1-away)*(T>31?mix(.55,.3,home):1);hall.flood=Math.max(bu,.42*warm);hall.hush=1-.55*ss(17.5,18.5,T)*(1-Math.max(bu,.7*warm,home));hall.bookPos.copy(X);X.set(.12*o,.16,.5).applyQuaternion(cam.quaternion);hall.bookPos.add(X)}}};
