/* MystiLibrary: the wheel of books. Twelve real covers from the seven bookcases fan out from behind
   one book like a pinwheel, turn with the scroll, and part to show the library. */
(() => {
  const H = 1.5, N = 12, STEP = Math.PI * 2 / N, TILT = -.36;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
  const ease = v => { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); };
  const lin = c => (x => THREE.ColorManagement.legacyMode === false ? x : x.convertSRGBToLinear())(new THREE.Color(c));
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const image = src => softImage(src);

  function wrap(x, text, w) { const out = []; let l = ''; for (const s of text.split(' ')) { const t = l ? l + ' ' + s : s; if (l && x.measureText(t).width > w) { out.push(l); l = s; } else l = t; } out.push(l); return out; }

  window.BookWheel = async function (list, R) {
    const wheel = new THREE.Group(), aniso = Math.min(16, R.capabilities.getMaxAnisotropy()), books = [];
    await Books3D.load(R);
    for (const b of list) {
      const img = await image(b.cover), W = H * b.ratio, tint = lin(b.tint), dark = tint.r + tint.g + tint.b < .9; await breath();
      const spineC = canvas(128, 1024), backC = canvas(600, Math.round(600 / b.ratio)), g = new THREE.Group();
      const { body, solid, depth, spineM, backM } = Books3D.wheel(b.id, { cover: img, spine: spineC, back: backC }); // modelled in Blender
      body.position.set(-W / 2, 0, 0); g.add(body); g.userData.i = books.length; wheel.add(g);
      books.push({ ...b, W, D: depth, g, body, solid, ink: dark ? '#f6e7c4' : '#20130a', spineC, backC, spineM, backM });
    }
    let said; function label(lang, slowly) { if (PHONE && said === lang) return; said = lang; // slowly: one book at a time, so that nothing on the screen has to wait
      if (slowly) return books.reduce((p, b) => p.then(() => { write(b, lang); return breath(); }), Promise.resolve());
      for (const b of books) write(b, lang);
    }
    function write(b, lang) {
      {
        const serif = lang === 'en' ? '700 {}px "Cormorant Garamond","Noto Serif Bengali",serif' : '600 {}px "Noto Serif Bengali",serif', font = n => serif.replace('{}', n);
        let x = b.spineC.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = b.tint; x.fillRect(0, 0, 128, 1024); x.fillStyle = b.ink; x.globalAlpha = .8; for (const y of [54, 62, 962, 970]) x.fillRect(0, y, 128, 3); x.globalAlpha = 1;
        x.translate(64, 90); x.rotate(Math.PI / 2); x.textBaseline = 'middle';
        let n = 66; do x.font = font(n -= 2); while (x.measureText(b.title[lang]).width > 530); x.fillText(b.title[lang], 0, 0);
        n = 38; do x.font = font(n -= 2); while (x.measureText(b.author[lang]).width > 280); x.textAlign = 'right'; x.fillText(b.author[lang], 846, 0); x.textAlign = 'left';
        x = b.backC.getContext('2d'); const w = 600, h = b.backC.height; x.fillStyle = b.tint; x.fillRect(0, 0, w, h); x.strokeStyle = x.fillStyle = b.ink; x.globalAlpha = .55; x.lineWidth = 2; x.strokeRect(34, 34, w - 68, h - 68); x.globalAlpha = 1; x.textAlign = 'center';
        n = 48; do x.font = font(n -= 2); while (x.measureText(b.title[lang]).width > 460); x.fillText(b.title[lang], w / 2, 150);
        x.font = '500 27px "Anek Bangla","Noto Sans Bengali",sans-serif'; wrap(x, b.about[lang], 450).forEach((l, i) => x.fillText(l, w / 2, 250 + i * 42));
        x.font = font(28); x.fillText(b.author[lang], w / 2, h - 90); x.textAlign = 'left'; Books3D.wear(x, w, h, true);
        b.spineM.map.needsUpdate = b.backM.map.needsUpdate = true;
      }
    }
    const pos = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler(), corner = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0);
    /* o: enter, fan, spin, part (0..1 each, spin in radians), first (index of the leading book), held {i, k, yaw, pitch, x, y, z, size}, size, wall */
    function set(o) {
      const sweep = o.fan * STEP * (N - 1), corner1 = ease(clamp(o.fan * 6)), away = ease(o.part), n = books.length;
      const deep = [0]; for (let r = 1; r < n; r++) deep[r] = deep[r - 1] + (books[(r - 1 + o.first) % n].D + books[(r + o.first) % n].D) / 2 + .004; // how far back each book of the stack rests
      const rest = v => { const k = Math.min(Math.floor(v), n - 2); return mix(deep[k], deep[k + 1], v - k); };
      books.forEach((b, i) => {
        const r = (i - o.first + n) % n, a = Math.min(r * STEP, sweep), free = clamp(sweep / STEP - r + 1), left = Math.max(0, r - sweep / STEP);
        // resting as one stack, then a blade: the spine's foot on the hub, the outer edge lifted
        const ang = -(a + o.spin * corner1), lift = TILT * corner1 * (1 - away * .55);
        q.setFromAxisAngle(Z, ang).multiply(q2.setFromAxisAngle(Y, lift));
        if (corner1 < 1) q.multiply(q2.setFromAxisAngle(Y, .2 * Math.sin(o.wall * .6 + .8) * (1 - corner1)));
        const wobble = away > 0 ? Math.sin(o.wall * .7 + r * 1.7) * .05 * away : 0;
        const out = .045 * corner1 + away * away * 2.6;
        corner.set(mix(0, b.W / 2, corner1), mix(0, H / 2, corner1), 0).applyQuaternion(q);
        const dirx = Math.sin(-ang + .3 * away), diry = Math.cos(-ang + .3 * away);
        pos.copy(corner); pos.x += dirx * out; pos.y += diry * out + wobble; pos.z += rest(r - left) - rest(r) + away * (1.1 + .5 * Math.sin(r * 2.4));
        if (away) q.multiply(q2.setFromAxisAngle(Y, away * (.5 + .4 * Math.sin(r * 1.9))));
        pos.multiplyScalar(o.size); let size = o.size;
        pos.y += (1 - ease(o.enter)) * -3.4; if (o.enter < 1) q.multiply(q2.setFromAxisAngle(Y, (1 - ease(o.enter)) * -2.4));
        const h = o.held; b.g.visible = o.enter > 0 && o.part < 1 || (h && h.i === i);
        if (h && h.k > 0) {
          const k = ease(h.k);
          if (h.i === i) { pos.lerp(corner.set(h.x, h.y, h.z), k); e.set(h.pitch, h.yaw, 0, 'XYZ'); q.slerp(q2.setFromEuler(e), k); size = mix(size, h.size, k); }
          else { pos.z -= k * 1.3; }
        }
        b.g.position.copy(pos); b.g.quaternion.copy(q); b.g.scale.setScalar(size);
      });
    }
    return { object: wheel, books, set, label, N, H };
  };
})();
