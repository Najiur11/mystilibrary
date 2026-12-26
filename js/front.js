/* নতুন শুরু: লোগো, বই, রাত বাছা, বইয়ের চাকা, গেট। লেখা বদলাতে নিচের TEXT দেখুন।
   MystiLibrary: the new beginning. Logo, book opens, closes, steps aside, menu and words;
   then the visitor scrolls on and chooses a rainy or a moonlit night for the whole site.
   While the library loads, twelve books turn like a pinwheel; then they part, and scrolling walks in.
   Everything on the stage is a function of one clock, so it can be skipped or replayed. */
(() => {
  const $ = s => document.querySelector(s), IMG = window.FRONT_IMG;
  const TEXT = {
    bn: {
      title: 'MystiLibrary', h: 'স্ক্রল করুন, খুঁজুন, যাত্রা উপভোগ করুন', p: 'জাদুর মতো গল্প পড়ুন, মনে রাখার মতো যাত্রায় চলুন, আর খুঁজে নিন আপনার ভালোবাসার বই।',
      begin: 'যাত্রা শুরু করুন', skip: 'সরাসরি শুরুতে যান', again: 'আবার দেখুন', near: 'টেনে ঘোরান, কাছে দেখতে চাপুন', far: 'টেনে ঘোরান, ফিরে যেতে চাপুন', menu: 'মেনু', nav: 'প্রধান মেনু', soon: 'আমার লাইব্রেরি এখনো চালু হয়নি।', order: 'অর্ডার এখনো চালু হয়নি। আপাতত বইগুলো দেখুন।', sound: 'বৃষ্টির শব্দ',
      ask: 'কোন জগতে ঢুকতে চান?', name: 'আপনার নাম', maybe: 'না লিখলেও চলবে',
      worlds: [['চাঁদনি রাত', 'পূর্ণ চাঁদ, তারা আর গাঢ় নীল আকাশ'], ['বৃষ্টির রাত', 'মেঘলা আকাশ, টুপটাপ বৃষ্টি আর শান্ত সময়']],
      arrive: [['চাঁদের আলোয় পথ দেখা যাক', 'পূর্ণ চাঁদ, তারা আর নিঝুম লাইব্রেরি।'], ['আজ রাতে বৃষ্টি নামুক', 'ঝরা বৃষ্টি, ভেজা পাথর আর জানালার উষ্ণ আলো।']], hi: n => `স্বাগতম, ${n}`, sky: ['চাঁদ', 'বৃষ্টি'], skyLabel: 'রাত বদলান',
      tongue: 'ভাষা বাছুন', down: 'নিচে আরও আছে', loading: 'লাইব্রেরি খুলছে', walk: 'স্ক্রল করে ভেতরে আসুন', wheel: 'বইয়ে চাপ দিন, হাতে নিয়ে ঘোরান', held: 'টেনে ঘোরান, ফিরিয়ে রাখতে চাপুন', gate: ['লাইব্রেরি আপনার অপেক্ষায়', n => `${n}, লাইব্রেরি আপনার অপেক্ষায়`],
      items: ['হোম', 'বই ঘুরে দেখুন', 'বই অর্ডার', 'বইয়ের প্রিভিউ', 'বিভাগ', 'আমার লাইব্রেরি', 'আমাদের কথা'],
    },
    en: {
      title: 'MystiLibrary', h: 'Scroll, Discover & Enjoy the Journey.', p: 'Explore magical stories, experience unforgettable journeys, and discover the books you love.',
      begin: 'Begin the journey', skip: 'Skip to the start', again: 'Watch again', near: 'Drag to turn, tap to look closer', far: 'Drag to turn, tap to go back', menu: 'Menu', nav: 'Main menu', soon: 'My Library is not open yet.', order: 'Ordering is not open yet. For now, have a look at the books.', sound: 'Rain sound',
      ask: 'Which World Would You Like to Enter?', name: 'Your name', maybe: 'optional',
      worlds: [['A Moonlit Night', 'A full moon, stars and a deep blue sky'], ['Rainy Season', 'Clouds, soft falling rain and quiet hours']],
      arrive: [['Let the moon light the way', 'A full moon, stars and a silent library.'], ['Let it rain tonight', 'Falling rain, wet stone and warm windows.']], hi: n => `Welcome, ${n}`, sky: ['Moon', 'Rain'], skyLabel: 'Change the night',
      tongue: 'Choose a language', down: 'There is more below', loading: 'Opening the library', walk: 'Scroll to walk in', wheel: 'Tap a book to hold and turn it', held: 'Drag to turn, tap to put it back', gate: ['The library is waiting for you', n => `${n}, the library is waiting for you`],
      items: ['Home', 'Explore Books', 'Order a Book', 'Book Preview', 'Categories', 'My Library', 'About Us'],
    },
  };
  const BOOKS = {
    bn: { ratio: 1131 / 1599, cover: 'agni-front', back: 'agni-back', spine: 'agni-spine', left: 'agni-l', right: 'agni-r', tint: '#cf706a', endpaper: '#a82220' },
    en: { ratio: 1400 / 2048, cover: 'alice-gold', back: 'alice-back', spine: 'alice-spine', left: 'alice-l', right: 'alice-r', tint: '#7d0c14', endpaper: '#1d3b35', stamped: true },
  };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // seconds: logo in, logo leaves, book arrives, opens, reads, closes, steps aside
  const AT = { logo: .5, away: 3.3, rise: 3.6, open: 5.5, read: 8.7, close: 11.6, aside: 13.5, end: 15.6 };
  let lang = 'bn', clock = 0, last = 0, spin = 1, spinTo = null, manual = false, close = false, near = 0;
  // which night: 0 moon, 1 rain, null until chosen; S is the scroll in screens: 0 words, 1 choice, 2 the chosen night
  let world = null, hover = null, mood = 0, S = 0, entered = 0, nights = null;
  // the books turn while the library loads. Seconds since the night was chosen; they turn for at least PLAY.least
  const PLAY = { enter: 1, fan: 2, spread: 3.7, least: 6.6, part: 1.7, most: 30 };
  let since = 0, part = 0, opened = false, turned = 0;
  // from S 2 on, scrolling walks the way in (js/front-gate.js): T = S + CUT, the same T the story in js/scene.js counts
  const CUT = window.CUT = 7, WALK = { gate: 9, doors: 9.8, hall: 12.28 }, T = () => S + CUT;
  let porch = null, porchAsked = false, lookX = 0, lookY = 0;
  let wheel = null, wheelAsked = false, pick = null, pickK = 0, own = 0, ownV = 0;
  try { if (localStorage.getItem('lib-lang') === 'en') lang = 'en'; } catch {}

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const ease = v => v * v * v * (v * (v * 6 - 15) + 10), out = v => 1 - (1 - v) ** 3, mix = (a, b, k) => a + (b - a) * k;

  // ---------- words and buttons
  const logo = $('.logo'), sheen = $('.logo i');
  $('.logo img').src = IMG.logo; $('.brand img').src = IMG.wordmark;
  sheen.style.webkitMaskImage = sheen.style.maskImage = `url(${IMG.logo})`;
  let noteTimer;
  const say = text => { $('#f-note').textContent = text; $('#f-note').classList.add('on'); clearTimeout(noteTimer); noteTimer = setTimeout(() => $('#f-note').classList.remove('on'), 2600); };
  const menuOpen = on => { $('#f-menu').classList.toggle('on', on); $('#f-burger').setAttribute('aria-expanded', on); };
  // the site's story sits under this and counts the same screens, so the hall begins exactly where the gate ends
  const screen = () => document.querySelector('#stage').clientHeight || innerHeight, go = n => scrollTo({ top: n * screen(), behavior: calm ? 'auto' : 'smooth' });
  const replay = () => { go(0); menuOpen(false); closer(false); hand.yaw = hand.pitch = hand.vy = 0; clock = 0; };
  // the visitor's hand: drag turns the book, a tap brings it close
  const hand = { yaw: 0, pitch: 0, vy: 0, id: null, x: 0, y: 0, far: 0 };
  function closer(on) { close = on; document.body.classList.toggle('close', on); words(); }
  // the seven menu items: Home, Explore Books, Order, Book Preview (the hall), Categories, My Library, About
  let here = 0;
  function visit(i) {
    $('#f-note').classList.remove('on');
    if (!i) return replay();
    if (i === 5) return say(TEXT[lang].soon);
    clock = AT.end; if (world === null) choose(0);
    unlock();
    document.querySelector('#detail[open]')?.close();
    if (i === 3) return scrollTo({ top: (15 - CUT) * screen(), behavior: 'instant' });
    document.querySelector(i === 6 ? '#about' : i === 4 ? '#chips' : '#books').scrollIntoView({ behavior: 'instant' });
    if (i === 2) say(TEXT[lang].order);
  }
  // the page is only as long as the visitor may scroll: the way in opens when the books have parted
  function unlock() { opened = true; part = 1; if (pick !== null) hold(null); document.body.classList.add('opened'); }
  function words() {
    const t = TEXT[lang];
    document.title = t.title;
    $('#f-hello h1').textContent = t.h; $('#f-hello p').textContent = t.p; $('#f-begin').textContent = t.begin;
    $('#f-lang').setAttribute('aria-label', t.tongue); for (const b of document.querySelectorAll('#f-tongues button')) b.setAttribute('aria-checked', b.lang === lang);
    $('#f-down').setAttribute('aria-label', t.down); $('#f-load span').textContent = t.loading; $('#f-gate p span').textContent = t.walk;
    $('#f-burger').setAttribute('aria-label', t.menu); $('#f-menu').setAttribute('aria-label', t.nav);
    $('#f-menu').replaceChildren(...t.items.map((name, i) => {
      const b = document.createElement('button'); b.textContent = name;
      if (i === here) b.setAttribute('aria-current', 'page');
      b.onclick = () => { menuOpen(false); visit(i); };
      return b;
    }));
    $('#f-ask h2').textContent = t.ask; $('#f-who span').textContent = t.name; $('#f-who small').textContent = t.maybe;
    for (const b of document.querySelectorAll('#f-ask [data-world]')) { const [a, c] = t.worlds[b.dataset.world]; b.querySelector('b').textContent = a; b.querySelector('span').textContent = c; b.setAttribute('aria-pressed', world === +b.dataset.world); }
    for (const b of document.querySelectorAll('#f-sky2 [data-world]')) { b.textContent = t.sky[b.dataset.world]; b.setAttribute('aria-pressed', world === +b.dataset.world); }
    $('#f-sky2').setAttribute('aria-label', t.skyLabel);
    { const on = $('#sound').getAttribute('aria-pressed') === 'true'; $('#f-sound').setAttribute('aria-label', t.sound); $('#f-sound').setAttribute('aria-pressed', on); $('#f-sound path + path').setAttribute('d', on ? 'M16 9q2.4 3 0 6M19 6.5q4.6 5.5 0 11' : 'M16 9l5 6M21 9l-5 6'); }
    if (world !== null) { const n = $('#f-who input').value.trim(), [a, c] = t.arrive[world]; $('#f-night small').textContent = n ? t.hi(n) : ''; $('#f-night h2').textContent = a; $('#f-night p').textContent = c; }
    if (wheel) wheel.label(lang);
    { const n = $('#f-who input').value.trim(); $('#f-gate h2').textContent = n ? t.gate[1](n) : t.gate[0]; }
    $('#f-hint span').textContent = pick === null ? t.wheel : t.held;
    if (wheel && pick !== null) { $('#f-title b').textContent = wheel.books[pick].title[lang]; $('#f-title span').textContent = wheel.books[pick].author[lang]; }
    $('#f-turn span').textContent = close ? t.far : t.near;
    $('#f-skip').textContent = clock >= AT.end ? t.again : t.skip;
  }
  window.NIGHT = { get now() { return world ? 1 : 0; }, choose }; // js/leaving.js
  $('.brand').onclick = replay;
  $('#f-begin').onclick = () => go(1);
  function choose(w) {
    world = w; hover = null; document.body.dataset.world = w ? 'rain' : 'moon'; document.body.classList.add('chosen');
    try { localStorage.setItem('lib-night', w ? 'rain' : 'moon'); } catch {}
    named();
    words();
  }
  function named() { window.visitor = $('#f-who input').value.trim().replace(/\s+/g, ' '); try { localStorage.setItem('lib-name', visitor); } catch {} window.setName?.(); }
  $('#f-who input').value = window.visitor || '';
  $('#f-who input').oninput = named;
  $('#f-sound').onclick = () => { $('#sound').click(); words(); };
  $('#f-who').onsubmit = e => { e.preventDefault(); $('#f-who input').blur(); };
  for (const b of document.querySelectorAll('#f-ask [data-world]')) {
    const w = +b.dataset.world;
    b.onclick = () => { choose(w); entered = .001; since = part = turned = 0; opened = false; document.body.classList.remove('opened'); go(2); };
    b.onpointerenter = b.onfocus = () => { hover = w; }; b.onpointerleave = b.onblur = () => { hover = null; };
  }
  for (const b of document.querySelectorAll('#f-sky2 [data-world]')) b.onclick = () => choose(+b.dataset.world);
  $('#f-skip').onclick = () => { if (clock >= AT.end) replay(); else clock = AT.end; };
  $('#f-down').onclick = () => go(1);
  const tongues = on => { $('#f-tongues').classList.toggle('on', on); $('#f-lang').setAttribute('aria-expanded', on); };
  $('#f-burger').onclick = () => { tongues(false); menuOpen(!$('#f-menu').classList.contains('on')); };
  addEventListener('keydown', e => { if (e.key === 'Escape') { menuOpen(false); if ($('#f-tongues').classList.contains('on')) { tongues(false); $('#f-lang').focus(); } if (close) closer(false); if (pick !== null) hold(null); } });
  $('#f-hint').onclick = () => hold(pick === null && wheel ? nearest() : null);
  $('#f-hint').onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { if (pick === null) ownV = k * 1.2; else hand.vy = k * 2.6; e.preventDefault(); } };
  function hold(i) { if (i !== null) { hand.yaw = -.35; hand.pitch = hand.vy = 0; held = i; } else { hand.yaw -= Math.round(hand.yaw / (2 * Math.PI)) * 2 * Math.PI; } pick = i; document.body.classList.toggle('held', i !== null); words(); }
  const nearest = () => { let best = 0, d = -1e9; wheel.books.forEach((b, i) => { const y = b.solid[0].getWorldPosition(new THREE.Vector3()).y; if (y > d) { d = y; best = i; } }); return best; };
  let held = 0;
  $('#f-turn').onclick = () => closer(!close);
  $('#f-turn').onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { hand.vy = k * 2.6; e.preventDefault(); } };
  addEventListener('click', e => { if (!e.target.closest('#f-bar')) menuOpen(false); if (!e.target.closest('#f-tongue')) tongues(false); });
  $('#f-lang').onclick = () => { menuOpen(false); tongues(!$('#f-tongues').classList.contains('on')); };
  for (const b of document.querySelectorAll('#f-tongues button')) b.onclick = () => { tongues(false); $('#f-lang').focus({ preventScroll: true }); if (b.lang !== lang) speak(b.lang); };
  let speak = to => { // the opening book turns round and comes back as the other language's book
    if (spinTo) return;
    hand.vy = 0; hand.yaw = Math.round(hand.yaw / (2 * Math.PI)) * 2 * Math.PI; hand.pitch = 0;
    lang = to; setLang(to); words();
    if (clock < AT.end) { show(to); if (clock > AT.rise) clock = AT.rise; } else if (calm) show(to); else { spin = 0; spinTo = to; build(to); }
  };

  // three.js missing (a half-copied folder): no 3D, but the menu, the languages and the books still work
  if (!window.THREE) { document.body.classList.add('ready', 'bar'); speak = to => { lang = to; setLang(lang); words(); }; words(); return; }

  // ---------- stage
  const canvas = $('#f-stage'), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .1, 60);
  let R;
  try { R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); if (PHONE) R.debug.checkShaderErrors = false; } catch { clock = AT.end; }
  const small = Math.min(innerWidth, innerHeight) < 560, books = {}, holder = new THREE.Group();
  const load = name => softImage(IMG[name]);

  const paint = c => (x => THREE.ColorManagement.legacyMode === false ? x : x.convertSRGBToLinear())(new THREE.Color(c));
  function light() {
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .92;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    // a little studio that only exists in the reflections: warm windows, cold moon, dark blue room
    const room = new THREE.Scene(), pane = (c, k, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: paint(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    room.background = paint('#141d36');
    pane('#ffe2b4', 9, 4, 5, 5, 4, 3); pane('#9dbcff', 6, -6, 3, 2, 2, 5); pane('#ffb765', 7, 6, 0, -1, 1.4, 5); pane('#fff4de', 5, -1.5, 6, 3, 5, 1); pane('#ffc98a', 2.4, 0, -5, 4, 8, 2); pane('#6c8bd6', 1.2, -5, 1, 7, 6, 4); pane('#ffe6bd', 2.6, 1.5, 1.5, 8, 5, 4);
    const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(room, .035).texture; pm.dispose();
    const key = new THREE.DirectionalLight(paint('#fff6ea'), .82); key.position.set(1.7, 2.7, 4.2); key.castShadow = true;
    key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .006;
    Object.assign(key.shadow.camera, { left: -2.4, right: 2.4, top: 2, bottom: -2, near: 1, far: 10 }); key.shadow.camera.updateProjectionMatrix();
    const moon = new THREE.DirectionalLight(paint('#8fb0ff'), .42); moon.position.set(-4, 2.4, -1.5);
    scene.add(key, key.target, moon, new THREE.HemisphereLight(paint('#c9d6ff'), paint('#6b4524'), .12)); light.key = key;
  }

  const making = {};
  const build = l => making[l] ||= (async () => {
    const s = { ...BOOKS[l] }; for (const k of ['cover', 'back', 'spine', 'left', 'right']) s[k] = await load(s[k]);
    await Books3D.load(R); // the covers modelled in Blender
    books[l] = OpeningBook(s, R, small);
    books[l].object.visible = false; holder.add(books[l].object);
  })();
  let shown = null;
  function show(l) { build(l).then(() => { if (l !== lang) return; shown = l; for (const k in books) books[k].object.visible = k === l; }); }

  const dust = (() => {
    const n = 70, p = new Float32Array(n * 3); let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) p.set([(r() - .5) * 7, (r() - .5) * 4, (r() - .5) * 4 - .4], i * 3);
    const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }), x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, '#ffe7b0'); g.addColorStop(.3, '#ffc96a88'); g.addColorStop(1, '#ffc96a00'); x.fillStyle = g; x.fillRect(0, 0, 32, 32);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: .045, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  })();

  const shade = (() => { // a soft shadow under the floating book
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(2,4,12,1)'); g.addColorStop(.35, 'rgba(2,4,12,.62)'); g.addColorStop(.7, 'rgba(2,4,12,.16)'); g.addColorStop(1, 'rgba(2,4,12,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .42), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = -1; return m;
  })();
  const ray = new THREE.Raycaster();
  const onBook = e => { if (!shown) return false; ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera); return ray.intersectObjects(books[shown].solid, false).length > 0; };
  const atGate = () => porch && opened && S > 1.95 && T() < WALK.hall;
  const inWheel = () => wheel && !opened && !part && since > PLAY.fan && S > 1.9;
  function wheelBook(e) { ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera); let best = null, d = 1e9; wheel.books.forEach((b, i) => { const h = b.g.visible && ray.intersectObjects(b.solid, false)[0]; if (h && h.distance < d) { d = h.distance; best = i; } }); return best; }
  canvas.addEventListener('pointerdown', e => { if (clock < AT.end || hand.id !== null || (S > .3 && !inWheel() && !atGate())) return; Object.assign(hand, { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0, vy: 0, on: S < .3 && onBook(e) }); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId !== hand.id) { if (clock >= AT.end && e.pointerType === 'mouse') canvas.style.cursor = S < .3 ? (onBook(e) ? 'grab' : '') : inWheel() && wheelBook(e) !== null ? 'pointer' : atGate() ? 'grab' : ''; return; }
    const dx = e.clientX - hand.x, dy = e.clientY - hand.y; hand.x = e.clientX; hand.y = e.clientY; hand.far += Math.abs(dx) + Math.abs(dy);
    if (atGate()) { lookX = clamp(lookX - dx * .004, -.75, .75); if (e.pointerType === 'mouse') lookY = clamp(lookY + dy * .003, -.4, .5); return; }
    if (S > .3 && pick === null) { own += dx * .004; ownV = dx * .004 * 60; return; }
    hand.yaw += dx * .009; hand.vy = dx * .009 * 60; if (e.pointerType === 'mouse') hand.pitch = clamp(hand.pitch + dy * .006, -.75, .75); canvas.style.cursor = 'grabbing';
  });
  for (const k of ['pointerup', 'pointercancel']) canvas.addEventListener(k, e => { if (e.pointerId !== hand.id) return; hand.id = null; canvas.style.cursor = ''; if (k !== 'pointerup' || hand.far >= 7) return; if (S < .3) { if (hand.on || close) closer(!close); } else if (inWheel()) hold(pick === null ? wheelBook(e) : null); });

  const eye = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => { eye.tx = e.clientX / innerWidth - .5; eye.ty = e.clientY / innerHeight - .5; });
  let plainer = false, wide = 0, high = 0;
  function size(e) { const w = innerWidth, h = innerHeight;
    // on a phone the address bar slides in and out: the picture keeps its size then, only its proportions follow
    if (PHONE && e && w === wide && Math.abs(h - high) < 170) { camera.aspect = w / h; camera.updateProjectionMatrix(); return; } wide = w; high = h;
    if (R) { R.setPixelRatio(PHONE ? Math.min(devicePixelRatio, plainer ? 1 : 1.5) * PACE.level : Math.min(devicePixelRatio, plainer ? 1 : small ? 1.7 : 1.75)); R.setSize(w, h, false); } camera.aspect = w / h; camera.updateProjectionMatrix(); }
  addEventListener('resize', size);

  // the night behind everything: soft and dim behind the words, clear once it is chosen
  function sky(t, wall) {
    const k = ease(span(S, 1.15, 1.95)) * (world === null ? 0 : 1), gate = opened ? 1 : ease(part), books = ease(span(since, PLAY.enter - .3, PLAY.fan)) * (1 - gate);
    nights.cover(camera.aspect, 1.05 + gate * .33, camera.aspect < 1 ? mix(.55, .73, k * (1 - mood) * (1 - Math.max(books, gate))) : mix(.5, .55, gate), eye.x * .012, -eye.y * .012, (innerHeight < 600 ? .15 : .085) * k * (1 - mood) * (1 - gate), mix(.5, .36, gate)); // moonlit: make room so the moon hangs below the menu
    nights.set({ time: calm ? 20 : wall, world: mood, soft: Math.max(1 - k, books * .82), dim: mix(mix(1, .8, span(t, AT.rise, AT.rise + 2)), mix(.22, .62, books), k) + pickK * .2 });
  }
  // the two windows; each HTML button is laid exactly over its card, so touch, keyboard and readers work
  const corner = new THREE.Vector3();
  function choice(wall, seeW, seeH, tall) {
    const come = ease(span(S, .26, .96)), leave = ease(span(S, 1.04, 1.5)), low = innerHeight < 600;
    const w = tall ? Math.min(seeW * .36, seeH * .25) : Math.min(seeW * .22, seeH * (low ? .24 : .305)), gap = tall ? seeW * .235 : w * .72;
    // on the first page only the tops of the windows show, as a hint of what is below
    const show = ease(span(clock, AT.aside + .6, AT.end)), peek = seeH * (-.5 + (tall ? .075 : low ? .06 : .105) * show) - w * .7 * .8 * nights.H / 1.42 - (1 - show) * .1;
    nights.cards.forEach((c, i) => {
      const dir = i ? 1 : -1, mine = world === c.world && entered > 0, on = hover === c.world || (hover === null && world === c.world);
      c.visible = show > 0 && leave < 1 && near < 1; if (!c.visible) return;
      c.heat += ((on ? 1 : 0) - c.heat) * .1; const sway = Math.sin(wall * .8 + i * 2) * .012;
      const x = dir * gap * mix(.8, 1, come), y = mix(peek, tall ? seeH * .05 : low ? -seeH * .1 : seeH * .012, come) + sway;
      c.position.set(mix(x, mine ? 0 : x * 2.6, leave), mix(y, mine ? 0 : y, leave), mix(c.heat * .16, mine ? 3.1 : -1, leave));
      const lift = Math.sin(come * Math.PI); c.rotation.set(-eye.y * .22 * come + lift * .35, -dir * .2 * (1 - leave) * come + eye.x * .34 * come + lift * dir * .5, 0);
      c.scale.setScalar(w * (1 + c.heat * .035) * mix(.7, 1, come));
      c.view.uniforms.alpha.value = 1 - span(leave, .55, 1); c.halo.material.opacity = c.heat * .5 * (1 - leave);
      nights.window(c, -c.rotation.y + dir * -.2, c.rotation.x);
      if (come >= 1 && leave <= 0) {
        let l = 1e9, r = -1e9, a = 1e9, b = -1e9; c.updateMatrixWorld(); camera.updateMatrixWorld();
        for (const [u, v] of [[-.6, -.8], [.6, -.8], [-.6, .8], [.6, .8]]) { corner.set(u * nights.W, v * nights.H / 1.42, 0).applyMatrix4(c.matrixWorld).project(camera); const X = (corner.x + 1) / 2 * innerWidth, Y = (1 - corner.y) / 2 * innerHeight; l = Math.min(l, X); r = Math.max(r, X); a = Math.min(a, Y); b = Math.max(b, Y); }
        const B = buttons[c.world], q = [l, a, r - l, b - a].map(Math.round).join();
        if (B.q !== q && !(B.q && hover !== null)) { B.q = q; Object.assign(B.style, { visibility: 'inherit', left: l + 'px', top: a + 'px', width: r - l + 'px', height: b - a + 'px' }); }
      }
    });
  }
  function turnWheel(wall, seeW, seeH, tall) {
    if (!wheel) return; wheel.object.visible = !opened && since > PLAY.enter && S > 1.55; if (!wheel.object.visible) return;
    const fan = span(since, PLAY.fan, PLAY.spread), size = Math.min(seeH * .37, seeW * (tall ? .41 : .435)) / 1.8, alone = 1 + .35 * (1 - ease(span(since, PLAY.fan, PLAY.fan + .5)));
    const big = Math.min(seeH * .52, seeW * .62 / .68) / wheel.H;
    wheel.object.position.set(0, seeH * (tall ? .03 : .005), 0);
    wheel.set({ enter: Math.min(span(since, PLAY.enter, PLAY.fan), span(S, 1.55, 1.95)), fan, spin: own - turned, part, first: lang === 'bn' ? 0 : 1, size: size * alone, wall,
      held: { i: held, k: pickK, yaw: hand.yaw, pitch: hand.pitch, x: 0, y: seeH * .075, z: 1.0, size: big * .74 } });
    light.key.target.position.set(0, 0, 0); light.key.position.set(1.7, 2.7, 4.2);
  }
  // covers are fetched only after the opening is on screen
  function askWheel() {
    if (wheelAsked || !R) return; wheelAsked = true;
    const s = document.createElement('script'); s.src = 'js/front-covers.js';
    s.onload = () => BookWheel(window.FRONT_BOOKS, R).then(async w => { try { await document.fonts.ready; } catch {} if (PHONE) { await w.label(lang, true); await sendPictures(R, w.object); scene.add(w.object); R.compile(scene, camera); await programsReady(R); warm(w.object, camera); } else w.label(lang); wheel = w; w.object.visible = false; scene.add(w.object); askPorch(); });
    document.body.append(s);
  }
  const buttons = [...document.querySelectorAll('#f-ask [data-world]')].sort((a, b) => a.dataset.world - b.dataset.world);

  // the 3D entrance: fades in exactly over the picture, then we walk up, the doors open and we go in
  let through = false, closing = false;
  // the end of the story: the doors swing almost shut and we step back until the whole library stands in the chosen night
  function farewell(wall) {
    const t = T(), back = ease(span(t, END, 38.4)), k = ease(span(t, 36.7, 38.5)), wet = mood * (1 - k); // the rain stops and the moon comes out; on a moonlit night the windows go dark, one by one
    porch.set({ T: mix(10.5, 9, back), yaw: window.gateLook.yaw, pitch: window.gateLook.pitch, wall, night: wet, aspect: camera.aspect, still: calm, hall: false, open: mix(.55, .3, ease(span(t, END + .2, 37.2))), sleep: (1 - mood) * span(t, 36.7, 38.5) });
    R.clearDepth(); porch.paint(); if (wet > .01) nights.drops(R, wet);
    return true;
  }
  function gateway(wall) {
    if (closing) return farewell(wall);
    const k = (opened ? 1 : ease(span(part, .3, 1))) * ease(span(S, 1.5, 1.95)), on = !!porch && k > 0, clear = on && !away && !!window.hallReady && T() > WALK.doors; // once inside, the hall shows its own texts and buttons
    // from the moment the doors move, the hall itself runs behind the porch and shows through the doorway
    if (clear !== through) { through = clear; document.body.classList.toggle('through', clear); }
    if (!on) return false;
    if (clear) window.hallDraw(T(), performance.now());
    porch.set({ T: T(), yaw: window.gateLook.yaw, pitch: window.gateLook.pitch, wall, night: mood, aspect: camera.aspect, still: calm, hall: !!window.hallReady });
    R.clearDepth(); porch.paint();
    const rain = mood * (1 - span(T(), 11, 11.7)); if (rain > .01) nights.drops(R, rain);
    if (k < 1) nights.veil(R, 1 - k);
    return true;
  }
  function askPorch() {
    if (porchAsked || !R) return; porchAsked = true;
    const lite = small || matchMedia('(pointer: coarse)').matches; // phones and tablets get the lighter model
    const add = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s); });
    Promise.all([add('js/door3d.js'), add(lite ? 'js/front-door-lite.js' : 'js/front-door.js')]).then(() => LibraryGate(R, window.DOOR_ASSETS, small, lite)).then(async g => {
      window.DOOR_ASSETS = null;
      // pictures go to the graphics card one by one, so the turning books do not stutter
      if (PHONE) { await stillMoment(); R.compile(g.scene, g.camera); await programsReady(R); }
      const maps = new Set(); g.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k in m) if (m[k] && m[k].isTexture && m[k].image) maps.add(m[k]); });
      for (const m of maps) { R.initTexture(m); await new Promise(r => setTimeout(r, 12)); }
      if (PHONE) { await stillMoment(); warm(g.scene, g.camera); } else if (R.compile) R.compile(g.scene, g.camera);
      porch = g;
    }).catch(e => console.error(e)); // without it the picture of the entrance simply stays
  }

  // draws a thing once, one point large, so that the graphics card has everything ready before it is needed
  function warm(what, cam) {
    const was = []; what.traverse(o => { was.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
    const w = canvas.width, h = canvas.height, k = R.getPixelRatio(); R.setViewport(0, 0, 1, 1); R.setScissor(0, 0, 1, 1); R.setScissorTest(true); R.render(what, cam);
    R.setScissorTest(false); R.setViewport(0, 0, w / k, h / k); for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; }
    R.clear(); if (shown) frame(clock, last / 1000);
  }
  function frame(t, wall) {
    const gone = ease(span(S, .06, .8));
    // logo: rises out of the dark, light runs over it, then it flies up into the menu
    const a = out(span(t, AT.logo, AT.logo + 1.3)), b = ease(span(t, AT.away, AT.away + 1.15));
    const target = $('.brand').getBoundingClientRect(), k = mix(mix(.86, 1, a), Math.max(.12, target.width / logo.offsetWidth), b);
    const bx = target.left + target.width / 2 - innerWidth / 2, by = 18 + 34 - innerHeight / 2;
    logo.style.opacity = a * (1 - span(b, .72, 1));
    logo.style.transform = `translate(${bx * b}px,${by * b}px) rotateX(${(1 - a) * 26}deg) rotateY(${Math.sin(t * .9) * 5 * (1 - b)}deg) scale(${k})`;
    sheen.style.backgroundPosition = `${mix(130, -40, ease(span(t, AT.logo + .8, AT.away - .2)))}% 0`;
    logo.style.visibility = b >= 1 ? 'hidden' : '';
    document.body.classList.toggle('bar', t > AT.away + .75); for (const [k, on] of [['hello', t > AT.aside + .9 && S < .32], ['rest', t >= AT.end && S < .2], ['free', t >= AT.end], ['ask', S > .68 && S < 1.07], ['night', S > 1.62 && !opened && since < PLAY.fan - .3 && world !== null], ['sky', S > 1.62 && T() < 11.7 && world !== null], ['wheel', !!inWheel()], ['loading', !opened && !part && since > PLAY.fan + .6 && S > 1.7 && pick === null], ['gate', (opened || part > .75) && S > 1.7 && T() < 9.9]]) document.body.classList.toggle(k, on);
    if (R && nights) sky(t, wall);
    if (!R || !shown) return;
    R.autoClear = false; R.clear(); if (!(opened && porch && S >= 1.95)) { nights.paint(R); R.clearDepth(); } // behind the 3D front there is nothing left to see

    const book = books[shown], tall = camera.aspect < 1, rise = ease(span(t, AT.rise, AT.rise + 1.9)), side = ease(span(t, AT.aside, AT.end));
    const e = t < AT.close ? span(t, AT.open, AT.read) : 1 - span(t, AT.close, AT.close + 2.3), open = ease(e) * .35 + e * .65;
    book.set(open);
    const fit = 1 / (2 * Math.tan(camera.fov * Math.PI / 360)), dOpen = Math.max(5.1, 2.5 / camera.aspect * fit), dEnd = tall ? Math.max(7.6, 2.35 / camera.aspect * fit) : Math.max(4.9, 2.9 / camera.aspect * fit);
    const dist = mix(mix(dOpen, dEnd, side), Math.max(3.95, 1.3 / camera.aspect * fit), ease(near)), seeH = dEnd / fit, seeW = seeH * camera.aspect;
    const px = tall ? 0 : seeW * .235, py = tall ? seeH * .17 : -.02, q = ease(near), low = -.12 * (1 - side);
    const spun = -Math.PI * 2 * ease(spin);
    if (spinTo && spun < -Math.PI / 2 - .35) { show(spinTo); spinTo = null; }
    const lift = Math.sin(Math.PI * clamp(spin)) * .12 + Math.sin(wall * 1.1) * .016 + Math.min(.14, Math.abs(hand.pitch) * .3) * (1 - q);
    holder.visible = rise > 0 && gone < 1;
    holder.position.set(px * side * (1 - q), mix(-2.6, 0, out(rise)) + low + py * side * (1 - q) - .1 * q + lift + gone * seeH * .95, mix(-1.4, 0, rise) - gone * 1.2);
    const flat = smoothOpen(open);
    holder.rotation.set(mix(-.16, mix(-.1, 0, side), rise) - flat * .2 + hand.pitch, mix(-1.5, mix(.2 * (1 - flat), .46, side), rise) + hand.yaw + (spin < 1 ? spun : 0) + gone * 2.4 + eye.x * .1 * (1 - side * .4), 0);
    light.key.target.position.set(holder.position.x, holder.position.y, 0); light.key.position.set(holder.position.x + 1.7, holder.position.y + 2.7, 4.2);
    eye.x += (eye.tx - eye.x) * .05; eye.y += (eye.ty - eye.y) * .05;
    camera.position.set(eye.x * .5, .1 + side * .42 * (1 - q) * (1 - gone) - eye.y * .24 + py * side * .4 * (1 - q) * (1 - gone), dist); camera.lookAt(0, 0, 0);
    shade.visible = holder.visible; shade.position.set(holder.position.x + .05, -.93 + py * side * (1 - q) + gone * seeH * .95, -.25); shade.material.opacity = .6 * rise * side * (1 - q) * (1 - gone); shade.scale.setScalar(1 - lift * .8);
    choice(wall, seeW, seeH, tall); turnWheel(wall, seeW, seeH, tall);
    dust.position.y = Math.sin(wall * .16) * .3; dust.rotation.y = wall * .012; dust.material.opacity = .75 * rise * (1 - .8 * mood);
    const parted = opened || part >= 1; if (gateway(wall)) { if (parted) return; R.clearDepth(); }
    R.render(scene, camera);
  }
  const smoothOpen = v => { v = clamp(v / .6); return v * v * (3 - 2 * v); };

  const front = $('#front');
  let label = false, away = false, slept = false, stall = 0, bar = 0;
  function place() { // which part of the site is on screen, and handing over to the hall
    // past the shelves the hall is already the whole picture, so this layer simply steps away; without the 3D porch it fades
    const t = opened ? T() : 0, end = !!porch && t > END && t < CUT + document.querySelector('#story').offsetHeight / screen() + .1;
    if (end !== closing) { closing = end; document.body.classList.toggle('closing', end); slept = false; }
    { const o = closing ? 1 - ease(span(t, END, END + .85)) : 1; if (o !== seen) { seen = o; $('#gl').style.opacity = o === 1 ? '' : o; } }
    if (t > 20) askPorch();
    const clear = porch && window.hallReady, past = opened && (t > WALK.hall || !R && S > 1.95), k = clear ? 1 : 1 - span(t, WALK.hall - .5, WALK.hall);
    front.style.opacity = k < 1 && !past ? k : ''; if (past !== away) { away = past; front.classList.toggle('gone', past); if (past) document.body.classList.remove('through'); through = false; }
    window.setRain?.(past ? .3 * mood * (closing ? ease(span(t, END, 36.5)) * (1 - ease(span(t, 36.7, 38.3))) : 0) : .32 * mood * (S > .5 ? 1 : 0) * (1 - .8 * span(t, 10.6, WALK.hall)));
    const y = scrollY + 140, at = id => document.querySelector(id).offsetTop, now = !past ? 0 : y + screen() * .5 > at('#info') ? 6 : y > at('#books') ? 1 : 3;
    if (now !== here) { here = now; [...$('#f-menu').children].forEach((b, i) => i === here ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); }
  }
  // the hall is built only once the opening has played, so that the opening stays smooth
  const END = 35.6; let seen = 1, vS = 0, drawnS = -1;
  let pace = .02, waited = 0, eased = 0, steady = false;
  window.frontStill = () => clock >= AT.end && hand.id === null && Math.abs(scrollY / screen() - S) < .002 && Math.abs(vS) < .01;
  let openHall; window.HALL_MAY_LOAD = new Promise(r => openHall = r); window.frontAway = () => away; window.storyAt = T; window.frontCovers = () => closing && T() > END + .9; window.gateLook = { yaw: 0, pitch: 0 };
  function tick(ms) {
    requestAnimationFrame(tick); if (PHONE && PACE.skip(ms, last)) return;
    const gap = ms - last, dt = Math.min(.05, (ms - last) / 1000); last = ms;
    if (manual || document.hidden) return;
    if (shown || !R) clock = Math.min(AT.end, clock + dt);
    if (spin < 1 && !(spinTo && !books[spinTo])) spin = Math.min(1, spin + dt / 1.5);
    if (hand.id === null) { hand.yaw += hand.vy * dt; hand.vy *= Math.exp(-dt * 2.6); if (!close && pick === null) hand.pitch *= Math.exp(-dt * 3); } else hand.vy *= .8;
    if (hand.id === null) { own += ownV * dt; ownV *= Math.exp(-dt * 2.2); } else ownV *= .8;
    if (hand.id === null || !atGate()) { lookX *= Math.exp(-dt * .9); lookY *= Math.exp(-dt * .9); }
    pickK = clamp(pickK + (pick !== null ? dt : -dt) / .8); if (pick !== null && S < 1.8) hold(null);
    near = clamp(near + (close ? dt : -dt) / .9);
    const goal = clock >= AT.end ? scrollY / screen() : 0;
    // a soft spring: speed never jumps, so wheel steps and finger flicks turn into one even glide
    if (calm || Math.abs(goal - S) > 2.5) { S = goal; vS = 0; } else { const w = S > 1.98 ? 8 : 17, d = S - goal, c = vS + w * d, e = Math.exp(-w * dt); S = goal + (d + c * dt) * e; vS = (vS - w * c * dt) * e; if (Math.abs(goal - S) < .0003 && Math.abs(vS) < .002) { S = goal; vS = 0; } }
    // the books: arrive, fan out, turn until the library is ready, part
    if (!opened && world !== null && S > 1.5) {
      const waits = since > PLAY.most, ready = waits || !R || porch && (window.hallReady || document.documentElement.classList.contains('flat'));
      if (wheel || waits || since < PLAY.enter) since += dt; else { askWheel(); stall += dt; if (stall > 12) since = PLAY.most + 1; }
      turned += dt * .85 * ease(span(since, PLAY.fan, PLAY.spread + .6));
      bar += (Math.min(span(since, PLAY.fan, PLAY.least), .25 + (wheel ? .15 : 0) + (porch ? .35 : 0) + (window.hallReady ? .25 : 0)) - bar) * Math.min(1, dt * 4); $('#f-load i').style.transform = `scaleX(${bar.toFixed(3)})`;
      if (ready && since > (R ? PLAY.least : 0) && pick === null && pickK === 0) { part = Math.min(1, part + dt / PLAY.part); if (part === 1) unlock(); }
    } else if (!opened && S < 1.2) since = part = turned = bar = 0;
    const l = window.gateLook; l.yaw = lookX + eye.x * -.1; l.pitch = lookY;
    if (S < .9) entered = 0; else if (world !== null) entered = 1;
    const want = hover ?? world ?? 0; mood = calm ? want : clamp(mood + Math.sign(want - mood) * Math.min(dt / 1.8, Math.abs(want - mood)));
    if (close && S > .15) closer(false);
    // a slow machine first loses the reflection on the wet stones, then some sharpness
    if (PHONE && !opened && !steady && clock > AT.rise && PACE.add(gap)) size();
    if (porch && opened && (!away || closing) && S > 1.95 && !document.hidden && !steady) { pace += (dt - pace) * .04; if ((waited += dt) > 2.5 && pace > .036) { waited = 0; pace = .02; if (!eased++) porch.plain(); else { steady = plainer = true; size(); } } }
    place(); if (clock >= AT.end) openHall();
    const done = clock >= AT.end; if (done !== label) { label = done; words(); }
    if (!away || !slept || closing && (S < 33.05 || Math.abs(S - drawnS) > .0005)) { drawnS = S; frame(clock, ms / 1000); } // once the books cover it, the outside rests
    slept = away;
  }
  // for checking single moments
  window.FRONT = { AT, PLAY, full() { steady = true; if (PHONE) PACE.fixed = true; }, seek(t, s, yaw = 0, n = 0, pitch = 0) { hand.yaw = yaw; hand.pitch = pitch; near = n; closer(n > 0); manual = true; clock = t; if (s !== undefined) spin = s; words(); eye.x = eye.tx = eye.y = eye.ty = 0; frame(t, 0); }, get ready() { return !!shown; }, get wheel() { return wheel; }, get porch() { return porch; }, get state() { return { S, T: T(), since, part, opened, world, pick, pickK, own, held, look: window.gateLook }; }, hold, books };

  history.scrollRestoration = 'manual'; scrollTo(0, 0);
  words(); size();
  if (calm) clock = AT.end;
  if (/^#(books|about|contact)$/.test(location.hash)) { const to = location.hash; clock = AT.end; choose(0); unlock(); requestAnimationFrame(() => document.querySelector(to).scrollIntoView()); }
  setTimeout(() => openHall(), 25000);
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  if (!R) openHall();
  if (R) { light(); scene.add(holder, dust, shade); Promise.all([build(lang), TwoNights(IMG, small).then(n => { nights = n; scene.add(...n.cards); n.cards.forEach(c => { c.visible = false; }); })]).then(async () => { if (PHONE) { books[lang].object.visible = true; R.compile(scene, camera); await programsReady(R); await sendPictures(R, scene); await sendPictures(R, nights.sky); warm(scene, camera); warm(nights.sky, camera); } show(lang); document.body.classList.add('ready'); setTimeout(() => { if (!PHONE) build(lang === 'bn' ? 'en' : 'bn'); askWheel(); }, 2600); }); }
  else { $('#f-sky').style.backgroundImage = `url(${IMG['night-soft']})`; document.body.classList.add('ready'); }
  requestAnimationFrame(tick);
})();
