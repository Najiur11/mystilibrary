/* MystiLibrary: the opening book. A hardcover built in code: two boards, a curved
   spine (modelled in Blender, js/books3d.js), a block of paper and 14 leaves that bend and turn one after another. */
(() => {
  const H = 1.5, T = .19, BT = .024, SHARE = .22, LEAVES = 14, SEG = 30, PHI = 1.08, OPEN = Math.PI * .965;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const texture = (source, R, color = true) => {
    const t = source.isTexture ? source : new THREE.CanvasTexture(source);
    if (color) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = Math.min(16, R.capabilities.getMaxAnisotropy());
    return t;
  };
  const paint = c => (x => THREE.ColorManagement.legacyMode === false ? x : x.convertSRGBToLinear())(new THREE.Color(c));
  // repeatable noise, so every visit gets the same paper and cloth
  const random = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function weave() {
    const c = canvas(256, 256), x = c.getContext('2d'), d = x.createImageData(256, 256), r = random(7);
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) {
      const over = ((i >> 2) + (j >> 2)) & 1, a = Math.sin(((i & 3) + .5) / 4 * Math.PI), b = Math.sin(((j & 3) + .5) / 4 * Math.PI);
      const v = 118 + (over ? a : b) * 82 + (r() - .5) * 46, k = (j * 256 + i) * 4;
      d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    return c;
  }

  // cloth stamped with gold: returns colour, metal/roughness and relief pictures
  function stamped(mask, w, h, cloth) {
    const color = canvas(w, h), mr = canvas(w, h), bump = canvas(w, h);
    const gold = canvas(w, h), g = gold.getContext('2d', { willReadFrequently: true });
    g.drawImage(mask, 0, 0, w, h);
    const px = g.getImageData(0, 0, w, h), d = px.data;
    for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i]; d[i] = d[i + 1] = d[i + 2] = 255; }
    g.putImageData(px, 0, 0);
    const tint = fill => { const c = canvas(w, h), x = c.getContext('2d'); x.drawImage(gold, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = fill; x.fillRect(0, 0, w, h); return c; };
    let x = color.getContext('2d');
    x.fillStyle = '#a0101a'; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .5; x.fillStyle = x.createPattern(cloth, 'repeat'); x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(tint('#ffd27a'), 0, 0);
    x = mr.getContext('2d'); x.fillStyle = 'rgb(0,205,0)'; x.fillRect(0, 0, w, h); x.drawImage(tint('rgb(0,96,205)'), 0, 0);
    x = bump.getContext('2d'); x.fillStyle = x.createPattern(cloth, 'repeat'); x.fillRect(0, 0, w, h); x.drawImage(tint('#4c4c4c'), 0, 0);
    return { color, mr, bump };
  }

  // printed page on warm paper
  function paper(img, w, h) {
    const c = canvas(w, h), x = c.getContext('2d'), r = random(31);
    x.fillStyle = '#f6ead0'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 900; i++) { x.fillStyle = r() > .5 ? 'rgba(120,84,36,.05)' : 'rgba(255,252,240,.10)'; x.fillRect(r() * w, r() * h, 1 + r() * 7, 1); }
    const e = x.createRadialGradient(w / 2, h / 2, h * .34, w / 2, h / 2, h * .74);
    e.addColorStop(0, 'rgba(170,118,52,0)'); e.addColorStop(1, 'rgba(170,118,52,.26)'); x.fillStyle = e; x.fillRect(0, 0, w, h);
    if (img) { x.globalCompositeOperation = 'multiply'; x.drawImage(img, 0, 0, w, h); }
    return c;
  }

  function sheet() {
    const g = new THREE.BufferGeometry(), n = SEG + 1, uv = new Float32Array(n * 4), idx = [];
    for (let i = 0; i < n; i++) { const u = i / SEG; uv.set([u, 0, u, 1], i * 4); if (i < SEG) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * 6), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    return g;
  }

  /* spec: { ratio, cover, back, spine, left, right (loaded images), stamped, tint, endpaper } */
  window.OpeningBook = function (spec, R, small) {
    const W = H * spec.ratio, WP = W - .03, HP = H - .062, X0 = .012;
    const group = new THREE.Group();
    const add = (geo, mat, parent) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m; };
    const std = o => new THREE.MeshPhysicalMaterial(o);
    const skin = {}, cw = small ? 900 : 1400, ch = small ? 1316 : 2048;
    if (spec.stamped) {
      const cloth = weave();
      for (const [k, w, h] of [['cover', cw, ch], ['back', cw >> 1, ch >> 1], ['spine', 256, 2048]]) {
        const s = stamped(spec[k], w, h, cloth);
        skin[k] = std({ map: texture(s.color, R), metalnessMap: texture(s.mr, R, false), roughnessMap: texture(s.mr, R, false), bumpMap: texture(s.bump, R, false), bumpScale: .0011, vertexColors: false, metalness: 1, roughness: 1, sheen: .2, sheenRoughness: .6, sheenColor: paint('#ff6a5c'), envMapIntensity: 1 });
        for (const m of ['metalnessMap', 'roughnessMap']) skin[k][m] = skin[k].metalnessMap;
      }
    } else for (const k of ['cover', 'back', 'spine']) {
      const c = canvas(k === 'spine' ? 256 : k === 'cover' ? cw : cw >> 1, k === 'cover' ? ch : k === 'spine' ? 2048 : ch >> 1);
      c.getContext('2d').drawImage(spec[k], 0, 0, c.width, c.height);
      if (k !== 'spine') Books3D.wear(c.getContext('2d'), c.width, c.height, k === 'back');
      skin[k] = Books3D.skin('cloth', texture(c, R), k); skin[k].vertexColors = false;
    }
    const cover = Books3D.openCase(spec.stamped ? 'open-alice' : 'open-agni', { Cover: skin.cover, Spine: skin.spine, Back: skin.back, Endpaper: std({ color: paint(spec.endpaper), roughness: .85, side: THREE.DoubleSide }) });
    group.add(cover.root); const front = cover.front, hinge = cover.spine;

    const pw = small ? 768 : 1024, ph = small ? 1125 : 1500;
    const blank = texture(paper(null, 256, 375), R), right = texture(paper(spec.right, pw, ph), R), left = texture(paper(spec.left, pw, ph), R);
    const mirror = t => { const c = t.clone(); c.repeat.x = -1; c.offset.x = 1; c.wrapS = THREE.RepeatWrapping; c.needsUpdate = true; return c; };
    const page = (map, side) => new THREE.MeshStandardMaterial({ map, side, vertexColors: true, roughness: .92, envMapIntensity: .55 });
    const blankF = page(blank, THREE.FrontSide), blankB = page(mirror(blank), THREE.BackSide), rightM = page(right, THREE.FrontSide), leftM = page(mirror(left), THREE.BackSide);
    const leaves = [];
    for (let i = 0; i <= LEAVES; i++) {
      const g = sheet(), last = i === LEAVES;
      add(g, last ? rightM : blankF, group); if (!last) add(g, i === LEAVES - 1 ? leftM : blankB, group);
      leaves.push(g);
    }
    // the rest of the paper: a solid block whose top follows the printed page
    const n = SEG + 1, K = 12, block = new THREE.BufferGeometry(), per = n * (K + 1), all = per * 2 + 9 * (K + 1), bp = new Float32Array(all * 3), bu = new Float32Array(all * 2), bi = [];
    for (let s = 0; s < 2; s++) for (let k = 0; k < K; k++) for (let j = 0; j < SEG; j++) { const a = s * per + k * n + j, b = a + n; bi.push(...(s ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1])); }
    for (let k = 0; k < K; k++) for (let j = 0; j < 8; j++) { const a = per * 2 + k * 9 + j, b = a + 9; bi.push(a, a + 1, b, a + 1, b + 1, b); }
    block.setAttribute('position', new THREE.BufferAttribute(bp, 3)); block.setAttribute('uv', new THREE.BufferAttribute(bu, 2)); block.setIndex(bi);
    const HOLLOW = .015, BACK = .014, dish = f => 1 - (2 * f - 1) ** 2, rough = random(17), uneven = Array.from({ length: K + 1 }, () => (rough() - .5) * .0016);
    const blockM = new THREE.MeshPhysicalMaterial({ map: Books3D.tex.paper_edge, normalMap: Books3D.tex.paper_edge_n, normalScale: new THREE.Vector2(.8, .8), roughness: .94, specularIntensity: .3, side: THREE.DoubleSide, envMapIntensity: .55 });
    add(block, blockM, group);
    // striped silk bands sewn at head and tail
    const silk = canvas(64, 4), sx = silk.getContext('2d'); for (let i = 0; i < 16; i++) { sx.fillStyle = i % 2 ? spec.stamped ? '#d9a441' : '#b3141c' : '#f3e8cf'; sx.fillRect(i * 4, 0, 4, 4); }
    const silkT = texture(silk, R); silkT.wrapS = THREE.RepeatWrapping; silkT.repeat.x = 3;
    for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 12; i++) { const f = i / 12; pts.push(new THREE.Vector3(X0 + .002 - BACK * dish(f), s * (HP / 2 + .006), .004 + f * (T - .008))); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .0075, 7), new THREE.MeshStandardMaterial({ map: silkT, roughness: .7 }), group); }

    const px = new Float32Array(n), pz = new Float32Array(n);
    let now = -1;
    function set(e) {
      e = clamp(e); if (e === now) return; now = e;
      const turn = smooth(e / .62), th = OPEN * turn, phi = PHI * turn, D = T + BT * .2;
      hinge.rotation.y = -phi; // the spine leans back as the cover swings
      const hx = -Math.sin(phi) * D, hz = Math.cos(phi) * D;
      front.position.set(hx, 0, hz); front.rotation.y = -th;
      const lx = Math.cos(th), lz = Math.sin(th), fx = Math.cos(OPEN), fz = Math.sin(OPEN);
      const curve = (f, i, p) => {
        const b = phi * f, rx = X0 - Math.sin(b) * f * T, rz = Math.cos(b) * f * T, m = (i + .6) * SHARE * T / LEAVES;
        let ax = rx, az = rz;
        for (let j = 0; j < n; j++) {
          const t = j / SEG, d = t * WP, w = Math.exp(-d / .035), hump = turn * (d / .1) * Math.exp(1 - d / .1);
          const psi = OPEN * p + Math.sin(Math.PI * p) * (.62 - 1.25 * t);
          if (j) { ax += Math.cos(psi) * WP / SEG; az += Math.sin(psi) * WP / SEG; }
          const Rx = X0 + d, Rz = f * T + hump * .016, k1 = (1 - p) ** 2, k2 = p * p, s = (1 - w), nz = m + hump * .03;
          const Lx = hx + fx * d + fz * nz, Lz = hz + fz * d - fx * nz;
          px[j] = ax + (Rx - rx - d) * s * k1 + (Lx - rx - d * fx) * s * k2;
          pz[j] = az + (Rz - rz) * s * k1 + (Lz - rz - d * fz) * s * k2;
        }
      };
      leaves.forEach((g, i) => {
        const last = i === LEAVES, f = 1 - SHARE * (i + .5) / LEAVES - (last ? .004 : 0);
        const p = last ? 0 : Math.min(smooth((e - .2 - i * .021) / .5), turn);
        curve(f, i, p);
        const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array;
        { const c = dish(f) * (1 - p) * (last ? 1 : 1 - .5 * turn); for (let j = 0; j < n; j++) px[j] -= HOLLOW * c * j / SEG; } // follow the hollow fore edge
        for (let j = 0; j < n; j++) {
          const a = Math.max(0, j - 1), b = Math.min(SEG, j + 1), dx = px[b] - px[a], dz = pz[b] - pz[a], l = Math.hypot(dx, dz) || 1;
          const shade = 1 - turn * .62 * Math.exp(-(j / SEG) * WP / .055);
          for (let k = 0; k < 2; k++) { const o = (j * 2 + k) * 3; P[o] = px[j]; P[o + 1] = (k - .5) * HP; P[o + 2] = pz[j]; N[o] = -dz / l; N[o + 1] = 0; N[o + 2] = dx / l; C[o] = shade; C[o + 1] = shade * (.94 + .06 * shade); C[o + 2] = shade * (.86 + .14 * shade); }
        }
        for (const k of ['position', 'normal', 'color']) g.attributes[k].needsUpdate = true;
      });
      // px / pz still hold the printed right page
      const low = dish(1 - SHARE - .004) * (1 - 0);
      for (let k = 0; k <= K; k++) {
        const u = k / K, f = u * (1 - SHARE - .004), c = dish(f), edge = HOLLOW * (low - c) + uneven[k];
        for (let j = 0; j < n; j++) for (let s = 0; s < 2; s++) { const w = j / SEG, o = s * per + k * n + j; bp.set([px[j] + edge * w - BACK * c * (1 - w) * (1 - turn), (s ? .5 : -.5) * HP, (pz[j] - .001) * u], o * 3); bu.set([w * .7, u * .8], o * 2); }
        for (let j = 0; j < 9; j++) { const o = per * 2 + k * 9 + j; bp.set([px[SEG] + edge, (j / 8 - .5) * HP, (pz[SEG] - .001) * u], o * 3); bu.set([j / 8, u * .8], o * 2); }
      }
      block.attributes.position.needsUpdate = block.attributes.uv.needsUpdate = true; block.computeVertexNormals();
      group.position.x = THREE.MathUtils.lerp(-W / 2, .085, turn); group.position.z = -T / 2;
    }
    set(0);
    const pivot = new THREE.Group(); pivot.add(group);
    return { object: pivot, solid: cover.solid, set, width: W, height: H, depth: T + 2 * BT };
  };
})();
