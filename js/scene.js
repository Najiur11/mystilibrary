/* দৃশ্য, বই আর ক্যামেরা। লেখা বদলাতে js/story.js, ছবি বদলাতে images ফোল্ডার দেখুন */
(async()=>{
const $=s=>document.querySelector(s),root=document.documentElement,V=window.THREE;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const mix3=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
/* timeline, in screen heights */
const TL=39,CUT=window.CUT||0,STOP=[15,18.75,27.4,30.55,34.75,37.2],story=$('#story'),stage=$('#stage'),caps=[...document.querySelectorAll('.cap')],dots=[...document.querySelectorAll('#dots button')];
let cur=0,auto=0;
const flat=()=>root.classList.contains('flat');
const jump=i=>{$('#menu').open&&$('#menu').close();auto=0;if(flat())return caps[i].scrollIntoView();scrollTo({top:(STOP[i]-CUT)*stage.clientHeight,behavior:still||Math.abs(i-cur)>1?'auto':'smooth'})};
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>jump(+b.dataset.go));
// the story can play itself for a while; any scroll or touch takes over
addEventListener('pointerdown',()=>auto=0,{passive:true});
function play(i,dur,at=STOP[i]){if(flat())return caps[i].scrollIntoView();if(still)return scrollTo(0,(at-CUT)*stage.clientHeight);const from=scrollY/stage.clientHeight+CUT,id=auto=performance.now();
  const step=n=>{if(auto!==id)return;const t=clamp((n-id)/dur);scrollTo(0,(mix(from,at,t<.5?2*t*t:1-2*(1-t)**2)-CUT)*stage.clientHeight);if(t<1)requestAnimationFrame(step);else auto=0};requestAnimationFrame(step)}
window.storyGo=(at,ms)=>play(0,ms,at);window.storyJump=at=>{auto=0;scrollTo({top:(at-CUT)*stage.clientHeight,behavior:'instant'})}; // js/leaving.js
for(const e of['wheel','touchstart','keydown'])addEventListener(e,()=>auto=0,{passive:true});

/* rain sound, made in the browser */
let ac,rainGain,soundOn=false;
$('#sound').onclick=()=>{try{
  if(!ac){ac=new(window.AudioContext||webkitAudioContext)();const n=ac.sampleRate*4,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=l*.96+w*.04;d[i]=w*.16+l*1.5+(Math.random()<.0009?w*.8:0)}}
    const s=ac.createBufferSource();s.buffer=b;s.loop=true;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;rainGain=ac.createGain();rainGain.gain.value=0;s.connect(lp).connect(rainGain).connect(ac.destination);s.start()}
  ac.resume();soundOn=!soundOn;$('#sound').setAttribute('aria-pressed',soundOn);$('#sound span').textContent=UI(soundOn?'soundOff':'soundOn');$('#wv').setAttribute('d',soundOn?'M16 9q2.4 3 0 6M19 6.5q4.6 5.5 0 11':'M16 9l5 6M21 9l-5 6')}catch{}};

window.setRain=v=>{if(rainGain)rainGain.gain.setTargetAtTime(soundOn&&!document.hidden?v:0,ac.currentTime,.25)}; // js/front.js calls this
const fail=()=>root.classList.add('flat');
const load=k=>PHONE?softImage((window.IMG||{})[k]||'',k.startsWith('atlas')&&Math.min(innerWidth,innerHeight)<600?.5:4096).catch(()=>null):new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=(window.IMG||{})[k]||''});
await window.HALL_MAY_LOAD; // js/front.js: the opening plays first
const keys=['table','hall','back','shelf','ladder','leg','apron','rail','leather','paper'],pics={},shelves=Object.keys(TEXT.bn.shelf).map(k=>'atlas-'+k);
if(PHONE)for(const k of[...keys,...shelves]){pics[k]=IMG[k]?await load(k):null;await breath()}else
(await Promise.all([...keys,...shelves].map(k=>IMG[k]?load(k):null))).forEach((im,i)=>pics[[...keys,...shelves][i]]=im);
if(!V||keys.some(k=>!pics[k]))return fail();
try{await Promise.race([Promise.all(['600 40px "Noto Serif Bengali"','500 40px "Noto Serif Bengali"'].map(f=>document.fonts.load(f,'গল্প Aa')).concat(document.fonts.load('600 40px "Cormorant Garamond"','Aa'))),new Promise(r=>setTimeout(r,3000))])}catch{}
V.ColorManagement.legacyMode=false;await stillMoment();
const canvas=$('#gl');let R;try{R=new V.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}catch{return fail()}
if(!R.capabilities.isWebGL2)return fail();if(PHONE)R.debug.checkShaderErrors=false;
R.physicallyCorrectLights=true;R.autoClear=true;
story.style.height=`calc(${(TL-CUT+1)*100}svh + 34svh)`; // the extra piece lies under the soft edge of the books section
const tex=(im,o={})=>{const t=new V.Texture(im);t.needsUpdate=true;t.encoding=o.data?V.LinearEncoding:V.sRGBEncoding;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());if(o.rep){t.wrapS=t.wrapT=o.mir?V.MirroredRepeatWrapping:V.RepeatWrapping;t.repeat.set(...o.rep)}return t};
const cv=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return[a,a.getContext('2d')]};
let sd=9;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const M=(g,m,x=0,y=0,z=0,par)=>{const o=new V.Mesh(g,m);o.position.set(x,y,z);par.add(o);return o};

/* shared noise */
const nd=new Uint8Array(256*256*4);for(let i=0;i<nd.length;i++)nd[i]=rnd()*256;
const noiseT=new V.DataTexture(nd,256,256,V.RGBAFormat);noiseT.wrapS=noiseT.wrapT=V.RepeatWrapping;noiseT.magFilter=noiseT.minFilter=V.LinearFilter;noiseT.needsUpdate=true;
const U={t:{value:0},n:{value:noiseT}};
const GN=`uniform float t;uniform sampler2D n;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(n,(i+f+.5)/256.).r;}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
const sm=(vs,fs,o={},u={})=>new V.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{...U,...u},...o});
const VU='varying vec2 u;varying vec3 w;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}';

// floating golden dust
const dust=(N,sz,col)=>{const p=new Float32Array(N*3),s=new Float32Array(N);for(let i=0;i<N;i++){p.set([rnd(),rnd(),rnd()],i*3);s[i]=rnd()}const g=new V.BufferGeometry();g.setAttribute('position',new V.BufferAttribute(p,3));g.setAttribute('s',new V.BufferAttribute(s,1));
  const m=sm(`attribute float s;uniform float t,z,H,sp;uniform vec3 lo,hi;varying float a;void main(){vec3 p=position;p.y=fract(p.y+t*sp*(.4+s));p.x=fract(p.x+sin(t*.2+s*40.)*.03);vec3 q=mix(lo,hi,p);q.x+=sin(t*(.5+s)+s*60.)*.18;a=max(0.,.45+.55*sin(t*(1.+s*2.)+s*90.))*smoothstep(0.,.15,p.y)*smoothstep(1.,.7,p.y);vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(z*H*(.4+s)/-v.z,H*.03);}`,`uniform vec3 c;uniform float o;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(exp(-d*d*22.)*2.5+exp(-d*d*5.)*.35)*a*o*smoothstep(1.,.7,d),1.);}`,{transparent:true,depthWrite:false,blending:V.AdditiveBlending},{z:{value:sz},H:{value:800},sp:{value:.03},lo:{value:new V.Vector3()},hi:{value:new V.Vector3()},c:{value:new V.Color(col)},o:{value:1}});
  const o=new V.Points(g,m);o.frustumCulled=false;return o};

/* ================= the hall (js/hall.js) ================= */
let book6;const hall=window.makeHall({V,R,tex,pics,rnd,sm,VU,GN,M,dust,ss,mix,key3});await stillMoment();const browse=window.makeBrowse({desk:window.makeDesk&&makeDesk({V,R,hall,pics,M}),unwritten:slots=>book6=window.makeUnwritten({V,R,hall,pics,M,sm,VU,GN,ss,mix,still,stage,slots,go:(at,ms)=>play(1,ms,at)}),calling:(shown,build)=>window.makeCalling({V,hall,M,sm,VU,ss,mix,still,stage,shown,build,go:(at,ms)=>play(2,ms,at)}),V,R,hall,pics,M,sm,VU,ss,mix,stage,still});

/* ================= picture finishing: glow, sharpness, lens ================= */
const Q=new V.Scene(),qc=new V.OrthographicCamera(-1,1,1,-1,0,1),qm=new V.Mesh(new V.PlaneGeometry(2,2));qm.frustumCulled=false;Q.add(qm);
const FV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fx=(fs,u)=>new V.ShaderMaterial({vertexShader:FV,fragmentShader:'varying vec2 u;'+fs,uniforms:u,depthTest:false,depthWrite:false});
const rt=(w,h,s=0,d=false)=>new V.WebGLRenderTarget(w,h,{type:V.HalfFloatType,samples:s,depthBuffer:d,stencilBuffer:d});
const main=rt(4,4,4,true),mips=[...Array(5)].map(()=>rt(4,4)),ups=[...Array(4)].map(()=>rt(4,4));
const down=fx('uniform sampler2D a;uniform vec2 p;uniform float th;void main(){vec3 c=(texture2D(a,u+p*vec2(-1.,-1.)).rgb+texture2D(a,u+p*vec2(1.,-1.)).rgb+texture2D(a,u+p*vec2(-1.,1.)).rgb+texture2D(a,u+p).rgb)*.125+texture2D(a,u).rgb*.5;c=min(max(c,vec3(0.)),vec3(12.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.6,th*1.6,l);}gl_FragColor=vec4(c,1.);}',{a:{value:null},p:{value:new V.Vector2()},th:{value:0}});
const up=fx('uniform sampler2D a,b;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<8;i++){float k=float(i)*.785;c+=texture2D(a,u+vec2(cos(k),sin(k))*p*1.4).rgb;}gl_FragColor=vec4(c/8.*.85+texture2D(b,u).rgb,1.);}',{a:{value:null},b:{value:null},p:{value:new V.Vector2()}});
const fin=fx(`uniform sampler2D a,b;uniform float t,bl,asp,sh;uniform vec2 px;void main(){vec3 c=min(texture2D(a,u).rgb,vec3(4.));
 /* a little sharper, so that titles and covers read well */
 vec3 q=(min(texture2D(a,u+vec2(px.x,0.)).rgb,vec3(4.))+min(texture2D(a,u-vec2(px.x,0.)).rgb,vec3(4.))+min(texture2D(a,u+vec2(0.,px.y)).rgb,vec3(4.))+min(texture2D(a,u-vec2(0.,px.y)).rgb,vec3(4.)))*.25;c=max(c+clamp((c-q)*sh,-.12,.12),0.);c+=texture2D(b,u).rgb*bl;c=mix(c,.62+.38*(1.-exp(-(c-.62)/.38)),step(.62,c));vec2 p=(u-.5)*vec2(min(asp,1.4),1.);c*=1.-.55*smoothstep(.3,.95,length(p));c=mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+mod(t,10.)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;gl_FragColor=vec4(c,1.);}`,{a:{value:null},b:{value:null},t:U.t,bl:{value:.2},asp:{value:1},sh:{value:.12},px:{value:new V.Vector2()}});
const pass=(m,to)=>{qm.material=m;R.setRenderTarget(to);R.render(Q,qc)};

let W=1,H=1,asp=1,tall=false,vh=1,dirty=true,fine=1,slow=0,seen=0,rest=false; // fine = picture size, lowered by itself on slow phones
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const was=vh;vh=h;if(was>1&&was!==h&&!flat()&&scrollY/was<=TL-CUT+.5){const y=scrollY/was*h;browse.relock(y);scrollTo({top:y,behavior:'instant'})} // turning the phone keeps the same scene
 const small=Math.min(w,h)<600,dp=Math.min(devicePixelRatio||1,small?1.6:1.5,Math.sqrt(2.3e6/(w*h)))*(rest?1:fine);W=Math.round(w*dp);H=Math.round(h*dp);R.setSize(W,H,false);asp=w/h;tall=innerWidth<=820||asp<=1;
 main.setSize(W,H);mips.forEach((m,i)=>m.setSize(Math.max(2,W>>(i+1)),Math.max(2,H>>(i+1))));ups.forEach((m,i)=>m.setSize(Math.max(2,W>>(i+1)),Math.max(2,H>>(i+1))));
 fin.uniforms.asp.value=asp;hall.resize(asp,H,tall);book6.resize(H);dirty=true}
const ro=new ResizeObserver(size);ro.observe(stage);size();
{const o=window.onName;window.onName=()=>{o&&o();dirty=true}}
// a new language redraws what is written inside the scenes
onLang.push(()=>{browse.relang();book6.relang();dirty=true});

const mouse=[0,0],ms=[0,0];addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse[0]=e.clientX/innerWidth-.5;mouse[1]=e.clientY/innerHeight-.5}},{passive:true});
// eases through all the marks of a path in one even movement: it never stops at a mark in between and never swings past one
function key3(T,ks){let i=0;while(i<ks.length-2&&T>ks[i+1][0])i++;
 const n=ks.length-1,h=j=>ks[j+1][0]-ks[j][0],k=clamp((T-ks[i][0])/h(i),0,1),k2=k*k,k3=k2*k;
 const one=(w,c)=>{const v=j=>ks[j][w][c],d=j=>(v(j+1)-v(j))/h(j);
  const m=j=>{if(j===0)return d(0);if(j===n)return 0;const a=d(j-1),b=d(j);if(a*b<=0)return 0;const p=2*h(j)+h(j-1),q=h(j)+2*h(j-1);return(p+q)/(p/a+q/b)};
  return(2*k3-3*k2+1)*v(i)+(k3-2*k2+k)*h(i)*m(i)+(3*k2-2*k3)*v(i+1)+(k3-k2)*h(i)*m(i+1)};
 return[[one(1,0),one(1,1),one(1,2)],[one(2,0),one(2,1),one(2,2)]]}
/* ---- one moment of the story. After T 35.6 js/front.js shows the library from outside behind this picture, and the hall fades away ---- */
let near=0;
function frame(T,now){
  const time=still?12:now/1000;U.t.value=time;
  if(!(window.frontCovers&&frontCovers())){
    browse.pose(T,time,ms,now);hall.cam.updateProjectionMatrix();R.setRenderTarget(main);R.render(hall.S,hall.cam);
    near+=((browse.active?1:0)-near)*.12;
    down.uniforms.a.value=main.texture;down.uniforms.th.value=.75;down.uniforms.p.value.set(1/W,1/H);pass(down,mips[0]);down.uniforms.th.value=0;
    for(let i=1;i<5;i++){down.uniforms.a.value=mips[i-1].texture;down.uniforms.p.value.set(1/mips[i-1].width,1/mips[i-1].height);pass(down,mips[i])}
    let s=mips[4];for(let i=3;i>=0;i--){up.uniforms.a.value=s.texture;up.uniforms.b.value=mips[i].texture;up.uniforms.p.value.set(1/s.width,1/s.height);pass(up,ups[i]);s=ups[i]}
    fin.uniforms.a.value=main.texture;fin.uniforms.b.value=s.texture;fin.uniforms.px.value.set(1/W,1/H);fin.uniforms.bl.value=mix(.17,.1,near);fin.uniforms.sh.value=mix(.12,.4,near);pass(fin,null)}
  const show=T>13.4&&T<16.35?0:T>17.55&&T<19?1:T>26.85&&T<29.1?2:T>29.95&&T<31.4?3:T>33.9&&T<35.55?4:T>36.3&&T<37.9?5:-1;
  $('#end').classList.toggle('off',T<38.3);$('#skip').classList.toggle('off',T<13||tall||T>33);caps.forEach((c,i)=>c.classList.toggle('off',i!==show));
  $('.shade').style.opacity=show<0?0:1;cur=T<17.3?0:T<26.4?1:T<29.5?2:T<33?3:T<35.8?4:5;dots.forEach((d,i)=>i===cur?d.setAttribute('aria-current','step'):d.removeAttribute('aria-current'));
  dirty=false}
const want=()=>clamp(scrollY/vh+CUT,0,TL);let TT=want(),last=0;
document.addEventListener('visibilitychange',()=>{if(rainGain&&document.hidden)rainGain.gain.value=0});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail()});
if(window.__test){window.__browse=browse;window.__shot=(x,ms=12000)=>{TT=x;frame(x,ms)};return}
const pace=now=>{const raw=now-last;if(raw<250&&!document.hidden&&!rest){slow=slow*.96+raw*.04;if(++seen>90&&slow>27&&fine>.5){fine*=.84;seen=20;size()}}};
/* a slow machine draws a smaller picture while something moves; as soon as everything stands still the full, sharp picture comes */
let calmFor=0,lastDraw=0;const settle=(on)=>{if(on===rest)return;rest=on;size()};
function loop(now){requestAnimationFrame(loop);if(flat()||PHONE&&!window.hallReady)return;const off=scrollY>story.offsetHeight-10;if((off||window.frontAway&&!frontAway())&&!dirty)return;
  const g=clamp(window.storyAt?storyAt():want(),0,TL),dt=Math.min(.1,(now-last)/1000),was=TT;TT=g;
  calmFor=Math.abs(g-was)<.0004&&!browse.busy&&!(window.frontCovers&&frontCovers())?calmFor+dt:0;if(!calmFor&&rest){last=now;settle(false)}else if(calmFor>.4&&fine<.95)settle(true);
  if(rest&&!dirty&&now-lastDraw<80){last=now;return}
  pace(now);last=now;lastDraw=now;for(let i=0;i<2;i++)ms[i]+=((still?0:mouse[i])-ms[i])*(1-Math.exp(-dt*3));
  if(still&&was===TT&&!dirty&&!browse.busy)return;frame(TT,now)}
requestAnimationFrame(loop);
// while the visitor is still coming in, js/front.js draws the hall in step with the porch in front of it
window.hallDraw=(T,now)=>{if(flat())return;if(rest)settle(false);pace(now);const dt=Math.min(.1,(now-last)/1000);last=now;for(let i=0;i<2;i++)ms[i]+=((still?0:mouse[i])-ms[i])*(1-Math.exp(-dt*3));TT=T;frame(T,now)};
if(PHONE){await stillMoment();R.compile(hall.S,hall.cam);await programsReady(R);await sendPictures(R,hall.S);await stillMoment()}
frame(10.5,performance.now());window.hallReady=true;
})().catch(e=>{console.error(e);document.documentElement.classList.add('flat')}); // if anything is missing the story still shows as text
