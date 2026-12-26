/* গল্পের শেষ: "সাথে নিলাম" বইয়ের তালিকা আর চিরকুট, টেবিলে জমা বই, বের হওয়ার কার্ড আর সোনালি লাইব্রেরি কার্ড।
   লেখা আর তিনটা প্রশ্ন js/story.js-এ (asks)। সবকিছু শুধু দর্শকের নিজের ব্রাউজারে থাকে। */
{
const $ = q => document.querySelector(q), flat = () => document.documentElement.classList.contains('flat');
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, MOST = 12, heard = [];
const node = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
let list = [].concat(read('lib-taken', [])).map(id => (window.BOOKS || []).find(k => k.id === id)).filter(Boolean).slice(0, MOST), reply = Object.assign({ a: [] }, read('lib-card', {}));

/* ---- the slip of paper ---- */
const slip = $('#chit'), tab = $('#ch-tab'); /* it only looks in for a moment: on entering the hall and when a book is taken. The bookmark in the menu bar brings it back,
   and then it stays until it is closed or the visitor touches something else */
const mark = $('#ch-bar'); let goneAt = 0, pinned = false;
const fold = (on, pin = false) => { clearTimeout(goneAt); pinned = on && pin; for (const c of ['open', 'show']) slip.classList.toggle(c, on); for (const b of [tab, mark]) b.setAttribute('aria-expanded', on); };
const leaveIn = ms => { clearTimeout(goneAt); goneAt = setTimeout(() => { if (matchMedia('(hover:hover)').matches && slip.matches(':hover')) leaveIn(900); else fold(false); }, ms); };
const peek = () => { if (!list.length || pinned) return; fold(false); slip.classList.add('show'); leaveIn(2800); };
mark.onclick = () => fold(!pinned, true);
tab.onclick = () => fold(!slip.classList.contains('open'), true);
slip.addEventListener('pointerdown', () => { if (slip.classList.contains('open')) { clearTimeout(goneAt); pinned = true; } });
addEventListener('pointerdown', e => { if (pinned && !e.target.closest('#chit,#ch-bar')) fold(false); }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && pinned && !document.querySelector('dialog[open]')) { e.stopPropagation(); fold(false); mark.focus(); } }, true);
{ const f = $('#front'); let was = f.classList.contains('gone'); new MutationObserver(() => { const now = f.classList.contains('gone'); if (now !== was) { was = now; document.body.classList.toggle('inside', now); if (now && !document.body.classList.contains('closing')) peek(); else fold(false); } }).observe(f, { attributes: true, attributeFilter: ['class'] }); }
const row = (k, fresh) => { const li = node('li', fresh ? 'fresh' : ''), x = node('button', '', '×'); x.setAttribute('aria-label', UI('cross') + tr(k.title)); li.append(node('span', '', tr(k.title)), x);
  x.onclick = () => { if (li.classList.contains('gone')) return; li.classList.add('gone'); setTimeout(() => Leaving.toggle(k), calm ? 0 : 550); }; return li; };
const draw = fresh => { for (const e of [slip, mark]) { e.classList.toggle('none', !list.length); e.querySelector('b').textContent = digits(list.length); } $('#ch-list').replaceChildren(...list.map(k => row(k, k === fresh))); if (!list.length) fold(false); };

window.Leaving = {
  list: () => list, has: k => list.includes(k), on: f => heard.push(f),
  /* puts a book on the slip or crosses it off; false when the slip is full */
  toggle(k) {
    const had = list.includes(k); if (!had && list.length >= MOST) return false;
    list = had ? list.filter(q => q !== k) : [...list, k]; write('lib-taken', list.map(q => q.id));
    draw(had ? null : k); if (!had && !pinned) { fold(true); leaveIn(3400); }
    for (const f of heard) f(k); return true;
  },
  /* to the table by the way out */
  go() {
    fold(false); $('#detail').open && $('#detail').close(); if (flat()) return open();
    const T = scrollY / $('#stage').clientHeight + (window.CUT || 0);
    if (T > 29.8 && T < 34.7) return storyGo(34.75, 7000);
    veil(() => { storyJump(34.2); storyGo(34.75, 1800); });
  },
};
$('#ch-out').onclick = Leaving.go;

const veil = f => { const v = $('#veil'); v.classList.add('on'); setTimeout(() => { f(); setTimeout(() => v.classList.remove('on'), calm ? 0 : 260); }, calm ? 0 : 480); };

/* ---- outside ---- */
let timer = 0;
const outside = () => { D.open && D.close(); if (flat()) return $('#end').scrollIntoView(); storyGo(37.2, 9000); clearTimeout(timer);
  timer = setTimeout(() => { if (Math.abs(scrollY / $('#stage').clientHeight + (window.CUT || 0) - 37.2) < .02 && !document.querySelector('dialog[open]')) storyGo(39, 6500); }, (calm ? 0 : 9000) + 4200); };

/* ---- the card on the table ---- */
const D = $('#leave'), F = D.querySelector('form'), done = $('#l-done'), pic = done.querySelector('img'), say = done.querySelector('.say-so'), name = $('#l-name');
const options = i => TEXT[LANG].asks[i][1] || Object.values(TEXT[LANG].shelf);
const asks = () => $('#l-asks').replaceChildren(...TEXT[LANG].asks.map(([q], i) => { const f = node('fieldset'); f.append(node('legend', '', q), ...options(i).map((o, j) => { const b = node('button', '', o); b.type = 'button'; b.setAttribute('aria-pressed', reply.a[i] === j); b.onclick = () => { reply.a[i] = reply.a[i] === j ? null : j; [...f.querySelectorAll('button')].forEach((c, n) => c.setAttribute('aria-pressed', n === reply.a[i])); }; return b; })); return f; }));
const open = () => { F.hidden = false; done.hidden = true; D.className = ''; name.value = window.visitor || ''; asks(); D.showModal(); D.scrollTop = 0; };
const show = async fresh => { F.hidden = true; done.hidden = false; say.textContent = ''; $('#l-out').hidden = !fresh; if (fresh || !url) await paint(); D.className = 'gold' + (fresh ? ' fresh' : ''); if (!D.open) D.showModal(); D.scrollTop = 0; };
F.onsubmit = async e => { e.preventDefault(); window.visitor = name.value.trim().replace(/\s+/g, ' '); try { localStorage.setItem('lib-name', visitor); } catch {} const n = $('#f-name'); if (n) n.value = visitor; setName(); write('lib-card', reply); await show(true); $('#l-out').focus(); };
$('#l-skip').onclick = $('#l-out').onclick = outside; D.querySelector('.x').onclick = () => D.close(); D.onclick = e => { if (e.target === D) D.close(); };
{ const box = node('div', 'act'), a = node('button', 'btn'), b = node('button', 'line'); a.dataset.t = 'fillCard'; b.dataset.t = 'justGo'; a.onclick = open; b.onclick = outside; for (const x of [a, b]) { x.type = 'button'; x.textContent = UI(x.dataset.t); } box.append(a, b); $('#c4').append(box); }

/* ---- the golden card, drawn as a picture ---- */
const W = 1400, H = 880, card = node('canvas'); card.width = W; card.height = H;
const SER = '"Noto Serif Bengali",serif', LOGO = '"Cormorant Garamond","Noto Serif Bengali",serif';
const load = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const fit = (c, t, w, size, weight = 600, f = SER) => { do c.font = `${weight} ${size}px ${f}`; while (c.measureText(t).width > w && --size > 14); return t; };
const seal = (c, x, y, r) => {
  c.save(); c.translate(x, y); c.rotate(-.16); c.shadowColor = '#0008'; c.shadowBlur = 22; c.shadowOffsetY = 9;
  let g = c.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.1); g.addColorStop(0, '#d2473a'); g.addColorStop(.55, '#a31f1c'); g.addColorStop(1, '#6d0f10'); c.fillStyle = g; c.beginPath();
  for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2, q = r * (1 + .035 * Math.sin(a * 5 + 1) + .025 * Math.sin(a * 9)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.shadowColor = 'transparent';
  c.lineWidth = r * .05; c.strokeStyle = '#5c0b0c'; c.beginPath(); c.arc(0, 0, r * .76, 0, 7); c.stroke(); c.strokeStyle = '#ee8a7666'; c.lineWidth = r * .02; c.beginPath(); c.arc(1, 2, r * .79, 0, 7); c.stroke();
  // an open door with a book in front of it
  const mark = (dx, col) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = r * .06; c.lineCap = c.lineJoin = 'round'; c.save(); c.translate(dx, dx); c.beginPath(); c.moveTo(-r * .34, r * .22); c.lineTo(-r * .34, -r * .15); c.arc(0, -r * .15, r * .34, Math.PI, 0); c.lineTo(r * .34, r * .22); c.moveTo(0, -r * .47); c.lineTo(0, r * .2); c.stroke(); c.beginPath(); c.moveTo(0, r * .22); c.quadraticCurveTo(-r * .22, r * .06, -r * .5, r * .2); c.lineTo(-r * .5, r * .44); c.quadraticCurveTo(-r * .22, r * .3, 0, r * .46); c.quadraticCurveTo(r * .22, r * .3, r * .5, r * .44); c.lineTo(r * .5, r * .2); c.quadraticCurveTo(r * .22, r * .06, 0, r * .22); c.lineTo(0, r * .46); c.stroke(); c.restore(); };
  mark(r * .02, '#e9786a88'); mark(0, '#570a0b'); c.restore();
};
let url = '', turn = 0;
async function paint() {
  const me = ++turn, c = card.getContext('2d'), rain = window.NIGHT ? NIGHT.now : 0, shown = list.slice(0, 6), t = TEXT[LANG];
  try { await Promise.race([Promise.all([document.fonts.load('600 60px "Noto Serif Bengali"', 'গল্প Aa'), document.fonts.load('700 60px "Cormorant Garamond"', 'Aa')]), new Promise(r => setTimeout(r, 2500))]); } catch {}
  const art = {}; for (const s of new Set(shown.map(k => k.shelf))) art[s] = await load((window.IMG || {})['atlas-' + s]); if (me !== turn) return;
  let g = c.createLinearGradient(0, 0, W, H); [[0, '#a8751f'], [.16, '#f3d27e'], [.34, '#d5a340'], [.52, '#fbe7a6'], [.7, '#cf9a37'], [.86, '#f0cb74'], [1, '#97651a']].forEach(q => g.addColorStop(...q)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  let sd = 7; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 2600; i++) { c.fillStyle = rnd() > .5 ? '#fff6d414' : '#5a360a12'; c.fillRect(rnd() * W, rnd() * H, 60 + rnd() * 240, 1); } // brushed metal
  const ink = '#3a2106', soft = '#6b430f'; c.strokeStyle = ink; c.lineWidth = 5; c.strokeRect(34, 34, W - 68, H - 68); c.lineWidth = 1.6; c.strokeRect(48, 48, W - 96, H - 96);
  for (const [x, y] of [[48, 48], [W - 48, 48], [48, H - 48], [W - 48, H - 48]]) { c.fillStyle = '#e3b858'; c.beginPath(); c.arc(x, y, 26, 0, 7); c.fill(); c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(x, y, 12, 0, 7); c.stroke(); }
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = ink; c.font = `700 74px ${LOGO}`; c.fillText('MystiLibrary', 104, 150); c.textAlign = 'right'; c.font = `600 40px ${SER}`; c.fillText(UI('cardTitle'), W - 104, 146); c.fillRect(104, 180, W - 208, 2);
  c.textAlign = 'left'; c.fillStyle = ink; const who = window.visitor || NO_NAME; fit(c, who, 1130, 96); c.fillText(who, 104, 306); c.fillStyle = soft; c.font = `500 32px ${SER}`; c.fillText(UI('cMember'), 104, 366);
  // night, date, subject
  const day = new Date().toLocaleDateString(LANG === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), topic = reply.a[1] != null ? options(1)[reply.a[1]] : '';
  [[UI('cNight'), t.night[rain ? 'rain' : 'moon']], [UI('cDate'), day], ...(topic ? [[UI('cTopic'), topic]] : [])].forEach(([a, b], i) => { const x = 104 + i * 400; c.fillStyle = soft; c.font = `500 28px ${SER}`; c.fillText(a, x, 444); c.fillStyle = ink; fit(c, b, 370, 38); c.fillText(b, x, 494); });
  c.fillStyle = '#3a210688'; c.fillRect(104, 530, W - 208, 1.5);
  c.fillStyle = soft; c.font = `500 28px ${SER}`; c.fillText(shown.length ? UI('cBooks') : UI('cNoBooks'), 104, 580);
  shown.forEach((k, i) => { const x = 104 + (i % 3) * 330, y = 602 + (i / 3 | 0) * 100, a = art[k.shelf]; if (a && k.cell != null) { const w = a.width / 5, r = k.ratio || .667, h = 86, wi = Math.min(68, h * r); c.save(); c.shadowColor = '#0007'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.drawImage(a, k.cell % 5 * w, (k.cell / 5 | 0) * w * 1.5, w, w * 1.5, x, y, wi, h); c.restore(); }
    c.fillStyle = ink; c.font = `600 25px ${SER}`; const L = ['']; for (const p of tr(k.title).split(/\s+/)) { const q = L[L.length - 1]; if (q && c.measureText(q + ' ' + p).width > 226) L.push(p); else L[L.length - 1] = q ? q + ' ' + p : p; } if (L.length > 2) { L.length = 2; L[1] = L[1].replace(/\W*$/u, m => /[^\s.,:;]/.test(m) ? m : '') + '…'; } L.forEach((q, n) => c.fillText(q, x + 82, y + (L.length > 1 ? 34 : 52) + n * 35, 236)); });
  if (list.length > 6) { c.fillStyle = soft; c.font = `500 26px ${SER}`; c.textAlign = 'right'; c.fillText(UI('cMore') + digits(list.length - 6) + (LANG === 'bn' ? 'টা' : ''), W - 104, 580); }
  seal(c, W - 190, 700, 98);
  url = card.toDataURL('image/png'); pic.src = url; pic.alt = [UI('cardTitle'), who, day].join(', '); const im = node('img'); im.alt = ''; im.src = url; $('#e-card').replaceChildren(im);
}
$('#l-save').onclick = async () => {
  say.textContent = ''; const file = 'MystiLibrary-card.png';
  try {
    if (window.claude?.use) { const d = await claude.use('downloads'); if (!d) throw 0; await d.save({ filename: file, data: await new Promise(r => card.toBlob(r, 'image/png')) }); return; }
    const a = node('a'); a.href = url; a.download = file; document.body.append(a); a.click(); a.remove();
  } catch { say.textContent = UI('saveFail'); }
};
$('#e-card').onclick = () => show(false);
const again = () => veil(() => storyJump(9));
$('#e-again').onclick = () => flat() ? $('#story').scrollIntoView() : again(); $('#e-other').onclick = () => { if (window.NIGHT) NIGHT.choose(1 - NIGHT.now); if (flat()) $('#story').scrollIntoView(); else again(); };
// the card in the last scene is drawn when it is about to be seen
new MutationObserver(() => { if (document.body.classList.contains('closing')) paint(); }).observe(document.body, { attributes: true, attributeFilter: ['class'], attributeOldValue: false });
if (flat()) paint(); new MutationObserver(() => flat() && paint()).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
onLang.push(() => { draw(); if (D.open && !F.hidden) asks(); if (url) paint(); });
draw();

/* ---- on the table in the hall: the books taken along, and the card with a pen ---- */
window.makeDesk = ({ V, R, hall, pics, M }) => {
  const { table, std } = hall, TOP = .986, UP = new V.Vector3(0, 1, 0), SIZE = .36 / 1.22, piles = [[.73, .2, .1], [-.72, .24, -.12], [.68, -.36, -.2]], waits = new Set(), paper = std({ color: '#cdb688', roughness: .95 }), made = new Map();
  const thick = k => Math.min(.17, Math.max(.085, .07 + (k.pageCount || 260) / 5200)), flatQ = new V.Quaternion().setFromAxisAngle(new V.Vector3(1, 0, 0), -Math.PI / 2);
  const layout = () => { const up = [0, 0, 0]; return list.map((k, i) => { const n = i % 3, p = piles[n], w = Math.min(1.3, k.ratio || .66) * SIZE, t = thick(k) * SIZE, a = p[2] + Math.sin(i * 7.3) * .16, y = TOP + up[n]; up[n] += t + .001; return { k, x: p[0], z: p[1], y: y + t / 2, a, w, t }; }); };
  const cover = k => { const a = document.createElement('canvas'); a.width = 320; a.height = 480; const c = a.getContext('2d'), s = pics['atlas-' + k.shelf]; c.fillStyle = k.color; c.fillRect(0, 0, 320, 480); if (s && k.cell != null) { const w = s.width / 5; c.drawImage(s, k.cell % 5 * w, (k.cell / 5 | 0) * w * 1.5, w, w * 1.5, 0, 0, 320, 480); } const t = new V.CanvasTexture(a); t.encoding = V.sRGBEncoding; t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); return t; };
  const make = k => { const g = new V.Group(), cloth = std({ color: k.color, roughness: .6 }), front = std({ map: cover(k), roughness: .42 }); table.add(g); g.parts = [M(new V.BoxGeometry(1, .1, 1), [cloth, cloth, front, cloth, cloth, cloth], 0, .45, 0, g), M(new V.BoxGeometry(1, .1, 1), cloth, 0, -.45, 0, g), M(new V.BoxGeometry(.97, .8, .96), paper, 0, 0, 0, g), M(new V.BoxGeometry(.03, .98, 1), cloth, -.485, 0, 0, g)]; g.free = () => { table.remove(g); g.parts.forEach(m => m.geometry.dispose()); front.map.dispose(); front.dispose(); cloth.dispose(); }; return g; };
  const sync = () => { const l = layout(); for (const [k, g] of made) if (!list.includes(k)) { g.free(); made.delete(k); } for (const o of l) { let g = made.get(o.k); if (!g) made.set(o.k, g = make(o.k)); g.position.set(o.x, o.y, o.z); g.rotation.y = o.a; g.scale.set(o.w, o.t, SIZE); g.visible = !waits.has(o.k); } };
  // the card and the pen
  const a = document.createElement('canvas'); a.width = 512; a.height = 322; const c = a.getContext('2d'), t = new V.CanvasTexture(a); t.encoding = V.sRGBEncoding; t.anisotropy = 8;
  const write1 = () => { c.fillStyle = '#f4e6c3'; c.fillRect(0, 0, 512, 322); c.globalAlpha = .3; c.globalCompositeOperation = 'multiply'; c.drawImage(pics.paper, 0, 0, 512, 322); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#a8742c'; c.lineWidth = 5; c.strokeRect(16, 16, 480, 290); c.fillStyle = '#3a2106'; c.textAlign = 'center'; c.font = `600 46px ${SER}`; c.fillText(UI('cardTitle'), 256, 92); c.fillStyle = '#a8742c99'; for (const y of [150, 196, 242]) c.fillRect(60, y, 392, 3); t.needsUpdate = true; };
  write1(); onLang.push(write1);
  const lie = new V.Group(); lie.position.set(.2, TOP, .49); lie.rotation.y = .1; table.add(lie); const face = std({ map: t, roughness: .85 }); M(new V.BoxGeometry(.24, .004, .151), [paper, paper, face, paper, paper, paper], 0, .003, 0, lie);
  const pen = new V.Group(); pen.position.set(.42, TOP + .009, .52); pen.rotation.set(0, 1.15, 0); table.add(pen); const gold = std({ color: '#c79a45', metalness: 1, roughness: .3, envMap: hall.env, envMapIntensity: .9 }), dark = std({ color: '#1a120c', roughness: .35 });
  M(new V.CylinderGeometry(.008, .007, .11, 14), dark, 0, 0, 0, pen).rotation.z = Math.PI / 2; M(new V.CylinderGeometry(.0085, .0085, .012, 14), gold, .03, 0, 0, pen).rotation.z = Math.PI / 2; M(new V.ConeGeometry(.0065, .032, 12), gold, -.07, 0, 0, pen).rotation.z = Math.PI / 2;
  return { sync, wait(k, on) { on ? waits.add(k) : waits.delete(k); sync(); },
    /* where a book lies, for one that is still flying there; js/book3d.js models start at the spine */
    place(k) { const o = layout().find(q => q.k === k); if (!o) return null; table.updateMatrixWorld(true); const q = new V.Quaternion().setFromRotationMatrix(table.matrixWorld).multiply(new V.Quaternion().setFromAxisAngle(UP, o.a)), p = new V.Vector3(-o.w / 2, 0, 0).applyAxisAngle(UP, o.a).add(new V.Vector3(o.x, o.y, o.z)).applyMatrix4(table.matrixWorld); return { p, q: q.multiply(flatQ), h: SIZE * 1.22 }; } };
};
}
