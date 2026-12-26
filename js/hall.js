/* দৃশ্য ৫: লাইব্রেরির ভেতরের হল। scene.js এটাকে চালায়, ঘোরা আর বই বাছা js/browse.js-এ।
   hall ছবিটা একটা 3D ঘরের মেঝে, খিলান আর শেষ দেয়ালে প্রজেক্ট করা, তাই ক্যামেরা ভেতরে হাঁটতে পারে।
   VP = ছবির মিলনবিন্দু (বাঁ থেকে, ওপর থেকে), FO = ছবির ক্যামেরার ফোকাস; hall ছবি বদলালে এগুলো মেলাতে হবে।
   দুই পাশের সব আলমারি shelf ছবি থেকে। পেছনের দরজার দেয়াল back ছবি থেকে, একইভাবে প্রজেক্ট করা (BV, BF, BD)। */
window.makeHall=({V,R,tex,pics,rnd,sm,VU,GN,M,dust,ss,mix,key3})=>{
const S=new V.Scene(),cam=new V.PerspectiveCamera(52,1,.05,120);
S.background=new V.Color('#010204');S.fog=new V.FogExp2('#04070c',.012);
const VP=[.5005,.6002],FO=[.65,1.1374],EYE=2.41,W=5,CORN=8.5,APEX=13.4,BACK=23.4;
const SH=4.5,SW=SH*pics.shelf.width/pics.shelf.height,N=14,X1=4.55,ZE=-BACK+.05,Z0=ZE+N*SW,LEN=N*SW,ZM=Z0-LEN/2,FRONT=Z0+2.7,TZ=-16.5;
// the picture of the door wall: vanishing point, focal length (in picture widths and heights), camera distance from the door
const BV=[.5,.6469],BF=[.9615,.625],BD=11.76;

/* ---- light: every wall lamp is one entry here, so any number of them stays cheap ---- */
const lamps=[];for(let i=0;i<N;i+=2)for(const s of[-1,1])if(i)lamps.push({s,pos:[s*(X1-.4),3.35,Z0-i*SW],on:0});
const DOOR=lamps.length,DESK=DOOR+1,HAND=DOOR+2,BOOK=DOOR+3,LAWS=DOOR+4,NL=DOOR+6,FL={value:new V.Vector2()}; // then the lamp over the door, the reading lamp, a soft light held near the open book, the unwritten book of scene 6, and the law books in the wall beside the door (these two light the books only). FL = how far and how strongly its light has flooded the hall
const LW={value:Array.from({length:NL},()=>new V.Vector4())},LV={value:Array.from({length:NL},()=>new V.Vector4())},LC={value:Array.from({length:NL},()=>new V.Vector4())},LN={value:0},LB={value:new V.Vector3()},TINT=Array.from({length:NL},(_,i)=>new V.Color(i===HAND||i>=LAWS?'#fff0dc':i===BOOK?'#ffdba6':i===DESK?'#ffb866':'#ffbd78'));
// only the lamps that can reach what is in view are sent to the graphics card (LN of them), which keeps the hall quick
const lit=m=>{m.onBeforeCompile=s=>{s.uniforms.LV=LV;s.uniforms.LC=LC;s.uniforms.LN=LN;s.uniforms.LB=LB;s.uniforms.FL=FL;s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform vec4 LV[${NL}],LC[${NL}];uniform int LN;uniform vec3 LB;uniform vec2 FL;`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
if(FL.y>.001){vec3 d=LB+vViewPosition;float r=length(d);reflectedLight.directDiffuse+=material.diffuseColor*vec3(1.,.7,.4)*FL.y*smoothstep(FL.x,FL.x-5.,r)*smoothstep(.6,2.5,r)*(.62+.38*dot(normal,d/r));}
for(int i=0;i<${NL};i++){if(i>=LN)break;vec3 d=LV[i].xyz+vViewPosition;float r2=dot(d,d);if(r2>90.)continue;vec3 l=d*inversesqrt(r2);float f=smoothstep(90.,30.,r2)*LV[i].w/(r2+LC[i].w);
 reflectedLight.directDiffuse+=material.diffuseColor*LC[i].rgb*f*max(0.,dot(normal,l)*.85+.15);
 reflectedLight.directSpecular+=material.specularColor*LC[i].rgb*f*pow(max(0.,dot(normal,normalize(l+normalize(vViewPosition)))),mix(90.,6.,material.roughness))*mix(6.,.5,material.roughness);}`)};return m};
const std=o=>lit(new V.MeshStandardMaterial(o)),box=(p,w,h,d,m,x,y,z)=>M(new V.BoxGeometry(w,h,d),m,x,y,z,p);
const env=(()=>{const e=new V.Scene();e.background=new V.Color('#05070c');for(const[c,k,w,h,x,y,z]of[['#ffb866',5,2,4,6,2,2],['#ffb866',4,2,4,-6,2,-1],['#6f8fd0',1.2,6,3,0,7,-3],['#ffcf90',2,5,1,0,1,7]]){const m=new V.Mesh(new V.PlaneGeometry(w,h),new V.MeshBasicMaterial({color:new V.Color(c).multiplyScalar(k),side:V.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}return new V.PMREMGenerator(R).fromScene(e,.04).texture})();
const woodT=tex(pics.table,{rep:[1,1]}),wood=std({map:woodT,color:'#6b4128',roughness:.5}),woodD=std({map:woodT,color:'#3a2114',roughness:.6}),gold=std({color:'#c8923c',metalness:.95,roughness:.3,envMap:env,envMapIntensity:.6});

/* ---- the room, painted by the photograph ---- */
const hallT=tex(pics.hall);hallT.generateMipmaps=false;hallT.minFilter=V.LinearFilter;hallT.wrapS=hallT.wrapT=V.ClampToEdgeWrapping;
const backT=tex(pics.back);backT.wrapS=backT.wrapT=V.ClampToEdgeWrapping;
const room=sm('varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',GN+`varying vec3 w;uniform sampler2D m,bk;uniform vec2 FL;uniform vec4 L[${NL}];
vec3 at(vec3 p){vec2 q=vec2(${VP[0]}+${FO[0]}*p.x/p.z,1.-(${VP[1]}-${FO[1]}*(p.y-${EYE})/p.z));vec3 c=texture2D(m,clamp(q,.002,.998)).rgb;float l=max(c.r,max(c.g,c.b));return c*(1.-.88*smoothstep(.12,.6,l));}
void main(){if(w.z>${(FRONT-.02).toFixed(3)}&&cameraPosition.z>${(FRONT-.02).toFixed(3)})discard;float d=-w.z;vec3 c;
 {float need=max(${FO[0]}*abs(w.x)/.497,w.y>${EYE}?${FO[1]}*(w.y-${EYE})/.597:${FO[1]}*(${EYE}-w.y)/.396);
 /* where the photograph ends, the room repeats two bays deeper */
 float f=(need-d)/6.,k=max(0.,ceil(f)),b=f>-.25?smoothstep(.75,1.,fract(f)):0.;
 c=mix(at(vec3(w.xy,min(d+k*6.,${BACK.toFixed(1)}))),at(vec3(w.xy,min(d+(k+1.)*6.,${BACK.toFixed(1)}))),b);}
 /* towards the door the second photograph takes over */
 float bd=w.z-${(FRONT-BD).toFixed(3)};vec2 bu=vec2(${BV[0]}-${BF[0]}*w.x/max(bd,.1),1.-${BV[1]}+${BF[1]}*(w.y-${EYE})/max(bd,.1)),bo=smoothstep(vec2(0.),vec2(.06),bu)*smoothstep(vec2(1.),vec2(.94),bu);
 float bm=smoothstep(${(FRONT-7).toFixed(2)},${(FRONT-2.9).toFixed(2)},w.z)*(w.z>${(FRONT-2.8).toFixed(2)}?1.:bo.x*bo.y);if(bm>0.){vec3 e=texture2D(bk,clamp(bu,.002,.998)).rgb;float l=max(e.r,max(e.g,e.b));e*=(1.-.7*smoothstep(.2,.9,l))*vec3(1.1,1.,.92);c=mix(c,e,bm);}
 vec3 a=vec3(1.15);for(int i=0;i<${LAWS};i++){vec3 q=w-L[i].xyz;a+=L[i].w*(i==${DESK}?vec3(1.1,.62,.27):vec3(.45,.4,.34))/(1.+dot(q,q)*(i==${DESK}?.3:.16));}
 a+=vec3(7.,4.9,2.6)*FL.y*smoothstep(FL.x,FL.x-5.,distance(w,L[${BOOK}].xyz));c*=a;
 if(w.y<.01){
  /* flagstones, sharper than the photograph from close up */
  vec2 g=vec2(w.x/1.15,w.z/.85);g.x+=.5*mod(floor(g.y),2.);vec2 e=abs(fract(g)-.5);float gr=smoothstep(.488,.47,e.x)*smoothstep(.485,.462,e.y),st=.72+.35*vn(floor(g)*7.3)+.4*(vn(w.xz*5.)-.5)+.3*(vn(w.xz*23.)-.5);c*=mix(1.,(.35+.65*gr)*st*.95,smoothstep(17.,6.,distance(cameraPosition,w))*(1.-bm));
  /* furniture darkens the floor it stands on */
  float s=max(smoothstep(3.4,4.35,abs(w.x)),smoothstep(-22.,-22.9,w.z)*step(w.x,-1.7));c*=1.-.82*s*(1.-bm);
 }
 gl_FragColor=vec4(c*mix(1.,.55,smoothstep(8.5,13.4,w.y)),1.);}`,{side:V.DoubleSide},{m:{value:hallT},bk:{value:backT},L:LW,FL});
{const prof=[[-W,0],[-W,CORN]];for(let i=1;i<16;i++){const u=i/16*2-1,a=Math.abs(u);prof.push([u*W,CORN+(APEX-CORN)*(1-Math.pow(a,1.7))])}prof.push([W,CORN],[W,0],[-W,0]);
 const v=[];for(let i=0;i<prof.length-1;i++){const[a,b]=prof[i],[c,d]=prof[i+1];v.push(a,b,FRONT,c,d,FRONT,c,d,-BACK,a,b,FRONT,c,d,-BACK,a,b,-BACK)}
 for(const s of[-1,1])v.push(s*4.75,0,Z0-.1,s*3.5,0,FRONT,s*3.5,APEX,FRONT,s*4.75,0,Z0-.1,s*3.5,APEX,FRONT,s*4.75,APEX,Z0-.1);
 for(const z of[-BACK,FRONT])v.push(-W,0,z,W,0,z,W,APEX,z,-W,0,z,W,APEX,z,-W,APEX,z);
 const g=new V.BufferGeometry();g.setAttribute('position',new V.Float32BufferAttribute(v,3));M(g,room,0,0,0,S).frustumCulled=false}

/* ---- bookcases. Each entry of bays can be walked up to: centre, direction it faces, mirrored or not ---- */
const shT=tex(pics.shelf),shM=std({map:shT,bumpMap:shT,bumpScale:.03,roughness:.55,alphaTest:.5,color:new V.Color('#fff').multiplyScalar(1.55)});
const flip=g=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));return g};
/* সাতটা বিষয়ের আলমারি: বিষয়, বাঁ (-1) বা ডান (1) দিক, দরজা থেকে কত নম্বর */
const MAIN=[['bangla',-1,5],['english',1,5],['history',-1,7],['science',1,7],['children',-1,9],['religion',1,9],['world',-1,11]],LIST=Object.fromEntries(MAIN.map(m=>[m[0],(window.BOOKS||[]).filter(k=>k.shelf===m[0])]));
const bays=[];const UPY=SH*1.5+.12;
for(let i=0;i<N;i++)for(const s of[-1,1])for(const t of[0,1])bays.push({c:new V.Vector3(s*X1,t?UPY:SH/2+.02,Z0-(i+.5)*SW),n:new V.Vector3(-s,0,0),flip:(i+t+(s>0))%2===1,side:s,col:i,top:t});
bays.push({c:new V.Vector3(-3.12,SH/2+.02,ZE+.42),n:new V.Vector3(0,0,1),flip:false,side:-1,col:13,top:0});
// a bookcase belongs to the nearest subject on its side; the seven subject cases themselves show covers
for(const b of bays){const m=MAIN.filter(q=>q[1]===b.side).sort((p,q)=>Math.abs(p[2]-b.col)-Math.abs(q[2]-b.col))[0];b.shelf=m[0];b.list=LIST[m[0]];b.main=!b.top&&m[2]===b.col&&b.n.z<.5&&b.list.length>0;b.shut=!b.top&&m[2]===b.col&&b.n.z<.5}

/* আইনের বই: হলের দরজার দুই পাশে, দেয়ালের নিজের তাকেই (back ছবির তাক)। দুই পাশে দুই ভাগ।
   ROWS = ছবির তাকগুলো দেয়ালে কোথায়: [দরজার কোণ থেকে শুরু, শেষ, শুরুতে উচ্চতা, শেষে উচ্চতা] মিটারে; back ছবি বদলালে মেলাতে হবে */
const LAW=(window.BOOKS||[]).filter(k=>k.shelf==='law'),law=[],MID=1.635,ROWS={
 '-1':[[.47,1.38,3.467,3.52],[1.78,2.8,3.55,3.667],[.47,1.38,2.687,2.687],[1.78,2.8,2.627,2.64],[.47,1.38,1.827,1.787],[1.78,2.8,1.753,1.70]],
 '1':[[1.7,2.77,3.62,3.727],[.45,1.3,3.5,3.6],[1.7,2.77,2.667,2.68],[.45,1.3,2.653,2.653],[1.7,2.77,1.78,1.753],[.45,1.3,1.847,1.82]]};
if(LAW.length)for(const s of[-1,1]){const h=Math.ceil(LAW.length/2),n=new V.Vector3(-s*2.8,0,-1.25).normalize(),L=Math.hypot(1.25,2.8),b={c:new V.Vector3(s*(3.5+1.25*MID/L),SH/2+.02,FRONT-2.8*MID/L),n,flip:false,side:s,col:-1,top:0,shelf:'law',list:s<0?LAW.slice(0,h):LAW.slice(h),main:true,shut:true,wall:true};bays.push(b);law.push(b)}

{const q=new V.Quaternion(),m=new V.Matrix4(),one=new V.Vector3(1,1,1),zz=new V.Vector3(0,0,1),col=new V.Color();for(const f of[false,true]){const l=bays.filter(b=>b.flip===f&&!b.main),g=new V.PlaneGeometry(SW,SH),im=new V.InstancedMesh(f?flip(g):g,shM,l.length);l.forEach((b,i)=>{im.setMatrixAt(i,m.compose(b.c,q.setFromUnitVectors(zz,b.n),one));b.tint=new V.Color(.86+rnd()*.24,.84+rnd()*.2,.82+rnd()*.2);im.setColorAt(i,b.tint)});im.frustumCulled=false;S.add(im)}}
const hit=new V.Group();S.add(hit);bays.forEach((b,i)=>{const m=M(new V.PlaneGeometry(SW,SH),new V.MeshBasicMaterial(),b.c.x,b.c.y,b.c.z,hit);m.lookAt(b.c.clone().add(b.n));m.userData.i=i;m.visible=false;b.i=i});
const post=(x,z,along)=>{const a=along?.16:.36,b=along?.36:.16;box(S,a,2*SH+.1,b,wood,x,SH+.05,z);box(S,a+.12,.42,b+.12,wood,x,.21,z);box(S,a+.1,.2,b+.1,wood,x,SH-.3,z)};
for(const s of[-1,1]){
 box(S,.08,2*SH+.2,LEN,woodD,s*(X1+.22),SH+.1,ZM);for(let i=0;i<=N;i++)post(s*(X1+.02),Z0-i*SW);
 box(S,.3,.12,LEN,wood,s*(X1+.0),.06,ZM);
 box(S,.75,.16,LEN,wood,s*(X1-.1),SH+.02,ZM);box(S,.05,.05,LEN,gold,s*(X1-.47),SH+.02,ZM);box(S,.07,.07,LEN,wood,s*(X1-.4),SH+.95,ZM);box(S,.8,.35,LEN,wood,s*(X1+.05),2*SH+.2,ZM);box(S,.95,.09,LEN,wood,s*(X1),2*SH+.41,ZM)}
/* the bookcase beside the stairs */
{const z=ZE+.42;for(const x of[-3.12-SW/2-.06,-3.12+SW/2+.06]){box(S,.16,SH+.1,.42,wood,x,SH/2+.05,z-.05);box(S,.26,.42,.5,wood,x,.21,z-.05)}box(S,SW+.5,.2,.62,wood,-3.12,SH+.12,z-.05);box(S,SW+.3,.05,.5,gold,-3.12,SH-.01,z-.04);box(S,SW,SH,.05,woodD,-3.12,SH/2,z-.2)}
{const n=[],bal=new V.LatheGeometry([[.05,0],[.03,.1],[.065,.4],[.028,.75],[.05,.98]].map(p=>new V.Vector2(...p)),8);for(let z=Z0-.15;z>ZE;z-=.34)n.push([-X1+.4,z],[X1-.4,z]);
 const im=new V.InstancedMesh(bal,wood,n.length),m=new V.Matrix4(),q=new V.Quaternion(),k=new V.Vector3(.8,.86,.8);n.forEach((p,i)=>im.setMatrixAt(i,m.compose(new V.Vector3(p[0],SH+.08,p[1]),q,k)));im.frustumCulled=false;S.add(im)}
/* wall lamps */
for(const l of lamps){const s=l.s,g=new V.Group();g.position.set(...l.pos);S.add(g);l.m=new V.MeshBasicMaterial({side:V.DoubleSide});M(new V.CylinderGeometry(.075,.15,.24,20,1,true),l.m,0,0,0,g);M(new V.CylinderGeometry(.018,.03,.12,10),gold,0,-.16,0,g);box(g,.28,.03,.03,gold,s*.14,-.2,0);M(new V.CylinderGeometry(.085,.085,.03,20),gold,s*.2,-.2,0,g).rotation.z=Math.PI/2}

const blob=(p,w,h,x,z,a,y=.02)=>{const m=M(new V.PlaneGeometry(w,h),sm(VU,`varying vec2 u;varying vec3 w;void main(){vec2 p=abs(u-.5)*2.;gl_FragColor=vec4(0.,0.,0.,${a.toFixed(2)}*smoothstep(1.,.35,p.x)*smoothstep(1.,.35,p.y));}`,{transparent:true,depthWrite:false}),x,y,z,p);m.rotation.x=-Math.PI/2;m.renderOrder=3;return m};
/* ---- ladders on the brass rail; wood from the ladder in the picture. They roll aside when their shelf is chosen ---- */
const ladders=[];{const a=document.createElement('canvas');a.width=16;a.height=1024;a.getContext('2d').drawImage(pics.ladder,17,20,10,1400,0,0,16,1024);const t=new V.CanvasTexture(a);t.encoding=V.sRGBEncoding;const lw=std({map:t,color:new V.Color('#fff').multiplyScalar(1.25),roughness:.55});
 const foot=X1-.47-1.02,top=X1-.5,h=4.62,ang=Math.atan((top-foot)/h),len=h/Math.cos(ang)+.12;
 for(const[s,z]of[[-1,1.2],[1,-4.35],[1,7.4]]){const g=new V.Group();g.position.z=z;S.add(g);const l=new V.Group();l.position.set(s*foot,0,0);l.rotation.z=-s*ang;g.add(l);for(const k of[-.3,.3])box(l,.1,len,.055,lw,0,len/2,k);for(let i=1;i<14;i++)box(l,.075,.035,.56,lw,0,i*.33,0);
  for(const k of[-.3,.3]){box(g,.14,.07,.1,gold,s*foot,.035,k);blob(g,.5,.3,s*foot,k,.8);box(g,.1,.08,.05,gold,s*(top+.02),SH+.05,k)}
  // its soft shadow on the books
  const sh=M(new V.PlaneGeometry(1,SH),sm(VU,'varying vec2 u;varying vec3 w;void main(){vec2 q=u;q.x=abs(q.x-.5);float r=smoothstep(.09,.0,abs(q.x-.3)),k=smoothstep(.16,.0,abs(fract(u.y*13.6)-.5))*step(q.x,.3);gl_FragColor=vec4(0.,0.,0.,.5*max(r,k*.8)*smoothstep(0.,.5,u.y));}',{transparent:true,depthWrite:false}),s*(X1-.02),SH/2,.12,g);sh.rotation.y=-s*Math.PI/2;sh.renderOrder=1;ladders.push({g,s,home:z})}}

/* ---- the reading table, modelled in 3D; carving and turned legs use the wood of the picture ---- */
const table=new V.Group();table.position.z=TZ;table.rotation.y=.42;table.scale.setScalar(1.22);S.add(table);
{const P=.001736,legT=tex(pics.leg);legT.wrapS=V.MirroredRepeatWrapping;const bright=new V.Color('#fff').multiplyScalar(1.5),legM=std({map:legT,color:bright,roughness:.45}),apT=tex(pics.apron),apM=std({map:apT,bumpMap:apT,bumpScale:.02,color:bright,roughness:.5}),rT=tex(pics.rail),rM=std({map:rT,bumpMap:rT,bumpScale:.02,color:bright,roughness:.5}),topM=std({map:woodT,color:'#93683f',roughness:.36,envMap:env,envMapIntensity:.25});
 const R1=[[515,42],[523,35],[531,37],[539,35],[547,27],[555,24],[571,25],[579,29],[587,35],[595,38],[603,36],[611,28],[619,31],[630,40],[645,45],[655,43],[667,31],[675,30],[683,31],[691,33],[699,36],[707,39],[715,42],[723,44],[739,44.5],[755,44],[763,43],[771,39],[779,33],[787,27],[795,24],[803,29],[811,33],[819,36],[828,42]],R2=[[904,42],[907,40],[915,36],[923,38],[931,38],[939,32],[947,27],[955,27],[963,25],[971,20],[976,14],[977,0]];
 const lathe=r=>{const g=new V.LatheGeometry(r.map(p=>new V.Vector2(p[1]*P,(977-p[0])*P)).reverse(),28),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*2,p.getY(i)/P/530);return g};
 const block=(y0,y1)=>{const h=(y1-y0)*P,g=new V.BoxGeometry(.156,h,.156);g.translate(0,(977-(y0+y1)/2)*P,0);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,.02+u.getX(i)*.62,p.getY(i)/P/530);return g};
 const g1=lathe(R1),g2=lathe(R2),b1=block(445,517),b2=block(827,905),lx=.72,lz=.44;
 for(const x of[-lx,lx])for(const z of[-lz,lz]){for(const g of[g1,g2,b1,b2])M(g,legM,x,0,z,table);blob(table,.42,.42,x,z,.9,.018)}
 const T=.925;for(const s of[-1,1]){const a=M(new V.PlaneGeometry(2*lx-.14,.125),apM,0,T-.075,s*(lz+.045),table);if(s<0)a.rotation.y=Math.PI;const b=M(new V.PlaneGeometry(2*lz-.14,.125),apM,s*(lx+.045),T-.075,0,table);b.rotation.y=s*Math.PI/2;
  const r=M(new V.PlaneGeometry(2*lx-.14,.11),rM,0,.19,s*(lz+.036),table);if(s<0)r.rotation.y=Math.PI;box(table,2*lx-.14,.11,.07,legM,0,.19,s*lz);const q=M(new V.PlaneGeometry(2*lz-.14,.11),rM,s*(lx+.036),.19,0,table);q.rotation.y=s*Math.PI/2;box(table,.07,.11,2*lz-.14,legM,s*lx,.19,0)}
 box(table,2*lx,.14,2*lz,woodD,0,T-.075,0);
 const sh=new V.Shape(),a=.93,b=.64,r=.12;sh.moveTo(-a+r,-b);sh.lineTo(a-r,-b);sh.quadraticCurveTo(a,-b,a,-b+r);sh.lineTo(a,b-r);sh.quadraticCurveTo(a,b,a-r,b);sh.lineTo(-a+r,b);sh.quadraticCurveTo(-a,b,-a,b-r);sh.lineTo(-a,-b+r);sh.quadraticCurveTo(-a,-b,-a+r,-b);
 const tg=new V.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelThickness:.018,bevelSize:.022,bevelSegments:4,curveSegments:8});tg.rotateX(-Math.PI/2);{const u=tg.attributes.uv,p=tg.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*.55+.5,p.getZ(i)*.55+.5+p.getY(i))}M(tg,topM,0,T+.012,0,table);
 blob(table,2.7,2.1,0,0,.72,.012);
 const Y=T+.06,br=std({color:'#b39a68',metalness:1,roughness:.27,envMap:env,envMapIntensity:.9}),L=new V.Group();L.position.set(-.36,Y,-.12);table.add(L);const lt=(p,n=40)=>new V.LatheGeometry(p.map(q=>new V.Vector2(...q)),n);
 M(lt([[0,0],[.205,0],[.212,.015],[.2,.03],[.195,.07],[.17,.12],[.12,.155],[.06,.175],[.032,.2],[.028,.235],[.05,.26],[.05,.275],[.025,.295],[.022,.38]]),br,0,0,0,L);
 const dome=lt([[.24,.335],[.246,.34],[.236,.352],[.225,.42],[.19,.5],[.13,.56],[.06,.595],[.02,.605],[.02,.63],[.03,.645],[.016,.665],[0,.68]],14);br.side=V.DoubleSide;M(dome,br,0,0,0,L);
 table.userData.bulb=M(new V.SphereGeometry(.045,16,12),new V.MeshBasicMaterial(),0,.39,0,L);
 const bk=new V.Group();bk.position.set(.32,Y,.16);bk.rotation.y=-.3;table.add(bk);const le=std({color:'#c08a55',roughness:.7,map:tex(pics.leather)}),pe=std({color:'#c9b283',roughness:.95});box(bk,.44,.014,.32,le,0,.007,0);box(bk,.42,.07,.295,pe,.004,.048,0);box(bk,.44,.014,.32,le,0,.09,0);box(bk,.016,.09,.32,le,-.216,.048,0);blob(bk,.6,.46,.02,0,.6,.002);blob(L,.56,.56,0,0,.6,.002)}
table.updateMatrixWorld(true);const deskL=new V.Vector3(-.36,1.32,-.12).applyMatrix4(table.matrixWorld);

/* halos, moonlight, dust */
const all=lamps.map(l=>l.pos).concat([[0,7.35,FRONT-.25],deskL.toArray(),[-4.2,8.45,FRONT-1.75],[4.2,8.45,FRONT-1.75]]),on=new Float32Array(all.length),hg=new V.BufferGeometry();hg.setAttribute('position',new V.Float32BufferAttribute(all.flat(),3));const onA=new V.BufferAttribute(on,1);hg.setAttribute('on',onA);
const hm=sm('uniform float H;attribute float on;varying float a;void main(){a=on;vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(H*2.2/-v.z,H*.5);}','varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.6,.24)*(exp(-d*d*60.)*.6+exp(-d*d*8.)*.12)*a*smoothstep(1.,.6,d),1.);}',{transparent:true,depthWrite:false,blending:V.AdditiveBlending},{H:{value:800}});
const hp=new V.Points(hg,hm);hp.frustumCulled=false;hp.renderOrder=6;S.add(hp);
const ray=c=>sm(VU,GN+`varying vec2 u;varying vec3 w;void main(){float a=smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x)*smoothstep(0.,.35,u.y)*smoothstep(1.02,.8,u.y);a*=.4+.9*vn(vec2(u.x*9.+t*.06,1.));gl_FragColor=vec4(${c}*a,1.);}`,{transparent:true,depthWrite:false,side:V.DoubleSide,blending:V.AdditiveBlending});
const rays=new V.Group();S.add(rays);const rB=ray('vec3(.35,.55,1.)*.022');for(const[x,z]of[[-2.2,-13],[-1.6,-19],[1.8,5]]){const p=M(new V.PlaneGeometry(2.4,13),rB,x,6,z,rays);p.rotation.z=x<0?.42:-.42;p.rotation.y=x<0?.25:-.25;p.renderOrder=5}
S.add(new V.HemisphereLight('#8fa4d8','#2a1608',.85));
const dD=dust(230,.05,'#ffc668');dD.material.uniforms.lo.value.set(-4.2,.2,-22);dD.material.uniforms.hi.value.set(4.2,8,13);dD.renderOrder=7;S.add(dD);

/* ---- the seven subject bookcases: real shelves, every book with its cover to the front, a brass-lettered plate on top ---- */
const cases=bays.filter(b=>b.main),named=bays.filter(b=>b.shut),hide=[];const plates=[];
{const KP=SH/1775,q=new V.Quaternion(),m=new V.Matrix4(),p=new V.Vector3(),e=new V.Vector3(),tilt=new V.Quaternion().setFromAxisAngle(new V.Vector3(1,0,0),-.13),boards=[],trims=[],all=[],shade=[],shadeUv=[],e1=new V.Quaternion(),ax=new V.Vector3();
 for(const b of cases){const r=new V.Vector3().crossVectors(new V.Vector3(0,1,0),b.n);b.q=new V.Quaternion().setFromRotationMatrix(m.makeBasis(r,new V.Vector3(0,1,0),b.n));b.r=r;b.spots=[];
  const at=(x,y,z)=>new V.Vector3().copy(b.c).addScaledVector(r,x).setY(y).addScaledVector(b.n,z),put=(l,x,y,z,w,h,d)=>l.push([at(x,y,z),b.q,w,h,d]);
  if(b.wall){const per=Math.ceil(b.list.length/6);b.list.forEach((k,i)=>{const o=ROWS[b.side][i/per|0],n=Math.min(per,b.list.length-(i/per|0)*per),f=(i%per+.5)/n,wide=(o[1]-o[0])/n,H=Math.min(.55,wide*.86/(k.ratio||.66)),W=H*(k.ratio||.66),a=b.side<0?f:1-f,s=mix(o[0],o[1],a),x=b.side*(MID-s),t=.04,lean=.07,
    y=mix(o[2],o[3],a)+H/2*Math.cos(lean)+.004,c=at(x,y,.05),qb=b.q.clone().multiply(e1.setFromAxisAngle(ax.set(0,0,1),-b.side*Math.atan((o[3]-o[2])/(o[1]-o[0])))).multiply(e1.setFromAxisAngle(ax.set(1,0,0),-lean)),lx=x/KP+500,ly=887.5-(y-b.c.y)/KP;
    b.spots.push({i,k,x0:lx-W/2/KP,x1:lx+W/2/KP,y0:ly-H/2/KP,y1:ly+H/2/KP,H,W,c,qb,face:true});all.push({b,k,c,qb,W,H,t,i});for(const[u,v]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const w=at(x+(u-.5)*(W+.2),y+(v-.5)*(H+.16),.012);shade.push(w.x,w.y,w.z);shadeUv.push(u,v)}});continue}
  put(boards,0,SH/2,-.15,SW,SH,.03,1);for(let i=0;i<5;i++){put(boards,0,.4+i*.83,-.02,SW-.1,.045,.26);put(trims,0,.4+i*.83,.115,SW-.12,.018,.012)}put(boards,0,.2,.07,SW-.1,.36,.05);put(boards,0,4.12,.03,SW-.1,.7,.05);
  const n=b.list.length,cols=Math.max(n<=12?3:5,Math.ceil(n/4)),pitch=(SW-.3)/cols;b.list.forEach((k,i)=>{const row=i/cols|0,inRow=Math.min(cols,n-row*cols),H=Math.min(.63,pitch*.88/(k.ratio||.66)),W=H*(k.ratio||.66),x=(i%cols-(inRow-1)/2)*pitch,y0=.4+(3-row)*.83+.024,y=y0+H/2*Math.cos(.13)+.004,t=.05;
   const c=at(x,y,.035),qb=b.q.clone().multiply(tilt),lx=x/KP+500,ly=887.5-(y-b.c.y)/KP;b.spots.push({i,k,x0:lx-W/2/KP,x1:lx+W/2/KP,y0:ly-H/2/KP,y1:ly+H/2/KP,H,W,c,qb,face:true});all.push({b,k,c,qb,W,H,t,i})})}
 const inst=(l,mat)=>{const im=new V.InstancedMesh(new V.BoxGeometry(1,1,1),mat,Math.max(1,l.length));l.forEach((a,i)=>im.setMatrixAt(i,m.compose(a[0],a[1],e.set(a[2],a[3],a[4]))));im.count=l.length;im.frustumCulled=false;S.add(im);return im};
 inst(boards,wood);inst(trims,gold);
 if(shade.length){const g=new V.BufferGeometry();g.setAttribute('position',new V.Float32BufferAttribute(shade,3));g.setAttribute('uv',new V.Float32BufferAttribute(shadeUv,2));const m=M(g,sm(VU,'varying vec2 u;varying vec3 w;void main(){vec2 p=abs(u-.5)*2.;gl_FragColor=vec4(0.,0.,0.,.75*smoothstep(1.,.6,p.x)*smoothstep(1.,.7,p.y));}',{transparent:true,depthWrite:false,side:V.DoubleSide}),0,0,0,S);m.frustumCulled=false;m.renderOrder=1}
 const body=inst(all.map(a=>[a.c,a.qb,a.W,a.H,a.t]),std({color:'#ffffff',roughness:.7})),col=new V.Color();all.forEach((a,i)=>body.setColorAt(i,col.set(a.k.color||'#5a3a22')));
 for(const b of cases){const im=pics['atlas-'+b.shelf],l=all.filter(a=>a.b===b),pos=[],uv=[],nor=[],ix=[];let map=null,rows=1;
  if(im){rows=im.height/(im.width/5*1.5);let src=im;if(!PHONE&&Math.min(innerWidth,innerHeight)<600){src=document.createElement('canvas');src.width=im.width*.5|0;src.height=im.height*.5|0;src.getContext('2d').drawImage(im,0,0,src.width,src.height)}map=tex(src)}
  l.forEach((a,j)=>{for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.set(x*a.W/2,y*a.H/2,a.t/2+.002).applyQuaternion(a.qb).add(a.c);pos.push(p.x,p.y,p.z);e.set(0,0,1).applyQuaternion(a.qb);nor.push(e.x,e.y,e.z);const c=a.k.cell%5,w=a.k.cell/5|0,d=.004;uv.push((c+(x<0?d:1-d))/5,1-(w+(y<0?1-d:d))/rows)}const n=j*4;ix.push(n,n+1,n+2,n,n+2,n+3)});
  const g=new V.BufferGeometry();g.setAttribute('position',new V.Float32BufferAttribute(pos,3));g.setAttribute('uv',new V.Float32BufferAttribute(uv,2));g.setAttribute('normal',new V.Float32BufferAttribute(nor,3));g.setIndex(ix);
  b.fronts=M(g,std(map?{map,color:'#8f8f8f',emissiveMap:map,emissive:'#ffdfb0',emissiveIntensity:.16,roughness:.6}:{color:'#5a3a22'}),0,0,0,S);b.fronts.frustumCulled=false;b.ix=ix.slice()}
 // a book that has been taken out leaves its place empty
 hide.push((b,i,v)=>{const a=all.findIndex(q=>q.b===b&&q.i===i),o=all[a],z=v?0:1;body.setMatrixAt(a,m.compose(o.c,o.qb,e.set(o.W*z,o.H*z,o.t*z)));body.instanceMatrix.needsUpdate=true;const ia=b.fronts.geometry.index;for(let k=0;k<6;k++)ia.setX(i*6+k,v?i*4:b.ix[i*6+k]);ia.needsUpdate=true});
 for(const b of named){const a=document.createElement('canvas'),HT=b.wall?512:230;a.width=1024;a.height=HT;const t=new V.CanvasTexture(a);t.encoding=V.sRGBEncoding;t.anisotropy=8;const r=new V.Vector3().crossVectors(new V.Vector3(0,1,0),b.n),o=M(b.wall?new V.PlaneGeometry(.34,.17):new V.PlaneGeometry(1.78,.4),std({map:t,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:.5,roughness:.4}),0,0,0,S);o.quaternion.setFromRotationMatrix(m.makeBasis(r,new V.Vector3(0,1,0),b.n));o.position.copy(b.c).setY(b.wall?3.05:4.12).addScaledVector(b.n,b.wall?.02:.062);if(b.wall)o.position.addScaledVector(r,b.side<0?-.055:.1);
  plates.push(()=>{const c=a.getContext('2d'),g=c.createLinearGradient(0,0,0,HT);g.addColorStop(0,'#24160c');g.addColorStop(1,'#120a05');c.fillStyle=g;c.fillRect(0,0,1024,HT);c.strokeStyle='#d9a548';c.lineWidth=8;c.strokeRect(14,14,996,HT-28);c.lineWidth=2;c.strokeRect(30,30,964,HT-60);c.fillStyle='#f3cd7c';c.textAlign='center';let f=b.wall?300:106;do c.font=`600 ${f-=4}px "Noto Serif Bengali",serif`;while(c.measureText(TEXT[LANG].shelf[b.shelf]).width>900);c.fillText(TEXT[LANG].shelf[b.shelf],512,HT/2+f*.33);t.needsUpdate=true})}
 plates.forEach(f=>f())}
let tall=false;const v3=new V.Vector3(),me0=new V.Matrix4();
const hall={cases,hide:(...a)=>hide[0](...a),relang(){plates.forEach(f=>f())},S,cam,bays,hit,SW,SH,lit,std,env,shT,ladders,table,rays,HAND,TZ,Z0,get tall(){return tall},hand:0,dim:1,handPos:new V.Vector3(),bookOn:0,flood:0,hush:1,bookPos:new V.Vector3(),
 resize(a,H,t){cam.aspect=a;tall=t;cam.fov=t?64:52;hm.uniforms.H.value=H;dD.material.uniforms.H.value=H},
 walk(T,ms){
  if(window.GatePath&&T<GatePath.end){ // still coming in from the porch: the same path as js/front-gate.js
   GatePath.pose(cam,T,window.gateLook||{yaw:0,pitch:0},true);const w=ss(12.5,14.2,T);if(w){me0.copy(cam.matrixWorld);cam.position.x+=ms[0]*.5*w;cam.position.y-=ms[1]*.3*w;cam.rotateY(ms[0]*.009*w);cam.rotateX(-ms[1]*.013*w)}return}
  cam.fov=tall?64:52;
  const c=key3(T,[[13.2,[0,2.9,9],[0,4.1,-10]],[14.4,[0,2.6,2.4],[0,3.7,-20]],[15.4,[0,2.45,-2.6],[0,3.3,-22]],[16.9,[0,tall?3.1:2.9,tall?-10.4:-11.6],[0,tall?1.1:1.35,TZ]],
   // scene 6: past the table to the bookcase beside the stairs, and at the very end a few steps back
   [18.75,[-3,2.35,-19.6],[-3.12,2.3,-23]],[24.8,[-3.05,2.35,-19.75],[-3.12,2.3,-23]],[25.7,[-1.75,2.65,-17.7],[-3.55,2.85,-23.3]],[26.8,[-2.75,2.4,-18.9],[-3.12,2.35,-23]],[29,[-2.95,2.4,-19.1],[-3.12,2.35,-23]],[32.5,[-2.95,2.35,-19.3],[-3.12,2.3,-23]],[33.4,[-1.75,2.7,-16.6],[-1.5,1.7,-20.2]],
   // back at the table, where the card lies
   [34.4,tall?[-.02,3.25,-13.75]:[-.2,2.62,-14.25],tall?[-.1,.75,TZ+.15]:[-.48,.98,TZ+.1]],[35.7,tall?[-.02,3.15,-13.95]:[-.2,2.55,-14.4],tall?[-.1,.8,TZ+.15]:[-.48,1,TZ+.1]]]),end=ss(16,17,T);
  cam.position.set(c[0][0]+ms[0]*(.5-.3*end),c[0][1]-ms[1]*.3*(1-end),c[0][2]);cam.lookAt(c[1][0]+ms[0]*.3*(1-end),c[1][1],c[1][2])},
 // lamps wake one after another, a little ahead of the visitor
 light(T,time,z){
  lamps.forEach((l,i)=>{const a=ss(-l.pos[2]-13-(l.s>0?0:.8),-l.pos[2]-10-(l.s>0?0:.8),Math.max(-Math.min(z,14.5),T>17.1?mix(11,16,ss(17.1,18.5,T)):-99))*(.93+.07*Math.sin(time*(5+i%3)+i*2.1))*hall.dim;on[i]=a*.8;l.m.color.setRGB(.12+4.2*a,.09+2.5*a,.06+1.1*a);LW.value[i].set(...l.pos,5.*a)});
  const dr=(.95+.05*Math.sin(time*4))*hall.dim;on[DOOR]=on[HAND]=on[HAND+1]=dr*.8;LW.value[DOOR].set(0,6.9,FRONT-1,6*dr);
  const d=ss(15.2,16.2,T)*(.95+.05*Math.sin(time*6))*hall.dim*(1-.6*ss(17.8,18.6,T)*(1-ss(33,34.2,T)));on[DESK]=d*.7;table.userData.bulb.material.color.setRGB(.2+5*d,.15+3*d,.1+1.3*d);LW.value[DESK].set(deskL.x,deskL.y,deskL.z,1.7*d);FL.value.set(1+36*hall.flood,.85*hall.flood);law.forEach((b,i)=>LW.value[LAWS+i].set(b.c.x+b.n.x*1.7,3.3,b.c.z+b.n.z*1.7,1.1*dr));LW.value[BOOK].set(hall.bookPos.x,hall.bookPos.y,hall.bookPos.z,1.*hall.bookOn);LW.value[HAND].set(hall.handPos.x,hall.handPos.y,hall.handPos.z,hall.hand);onA.needsUpdate=true;
  cam.updateMatrixWorld();me0.copy(cam.matrixWorld).invert();let n=0;for(let i=0;i<NL;i++){const l=LW.value[i];v3.set(l.x,l.y,l.z).applyMatrix4(me0);if(i===BOOK)LB.value.copy(v3);if(l.w<=.001||v3.z>9.5)continue;LV.value[n].set(v3.x,v3.y,v3.z,l.w);LC.value[n++].set(TINT[i].r,TINT[i].g,TINT[i].b,i<DOOR?.8:.25)}LN.value=n;}};
return hall};
