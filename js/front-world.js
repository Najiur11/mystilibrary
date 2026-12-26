/* MystiLibrary: the two nights. One shader paints both (their two pictures share the same view),
   with falling rain and wet ground, or moonlight, stars and mist. The choice cards are windows into it. */
(() => {
  const vertex = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
  const flat = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }';
  const fragment = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D night, rain, nightSoft, rainSoft;
  uniform vec2 center, size;
  uniform float world, soft, dim, time, aspect, count, alpha, only;
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
  float mist(vec2 p){ return noise(p) * .55 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 3.) * .15; }
  float streaks(vec2 p, float n, float speed, float len){
    p.x += p.y * .07;
    vec2 q = vec2(p.x * n, p.y * n / len); float col = floor(q.x), r = hash(vec2(col, n));
    q.y += time * speed * (.8 + r * .5) + r * 37.; float row = floor(q.y), k = hash(vec2(col + 3.7, row));
    float x = fract(q.x) - .25 - .5 * k, y = fract(q.y);
    return step(.42, k) * smoothstep(.055, .0, abs(x)) * smoothstep(.0, .55, y) * smoothstep(.72, .55, y);
  }
  float rings(vec2 g, float n){
    vec2 q = g * n, id = floor(q); float r = hash(id), t = fract(time * (.7 + r * .5) + r * 9.), step_ = floor(time * (.7 + r * .5) + r * 9.);
    vec2 c = vec2(hash(id + step_), hash(id + step_ + 5.)) * .5 + .25; float d = length(fract(q) - c);
    return smoothstep(.035, .0, abs(d - t * .24)) * (1. - t) * (1. - t);
  }
  void main(){
    vec2 uv = center + (vUv - .5) * size;                       // where we are in the picture, 0..1, y up
    if (uv.y > 1.) uv.y = 1. - (uv.y - 1.) * .28;               // a little more sky, hidden behind the menu
    vec2 s = vec2(vUv.x * aspect, vUv.y);                        // where we are on the glass
    float w = smoothstep(0., 1., clamp(world * 1.7 - .7 * (mist(s * 2.4) * .6 + (1. - vUv.y) * .4), 0., 1.));
    #ifdef PHONE
    #define IF_MOON if (w < 1.)
    #define IF_RAIN if (w > 0.)
    if (only > 0.) { gl_FragColor = vec4((vec3(.30, .36, .46) + texture2D(rainSoft, uv).rgb * .9) * (streaks(s, 26., 2.3, 7.) * .75 + streaks(s + 3.1, 46., 2.6, 8.) * .55) * .5 * w, only); return; }
    #else
    #define IF_MOON
    #define IF_RAIN
    #endif
    float ground = smoothstep(.135, .02, uv.y);
    vec2 wob = vec2(noise(vec2(uv.x * 60., uv.y * 240. - time * 2.2)) - .5, 0.) * .006 * ground * w * (1. - soft);
    vec3 a = vec3(0.), b = vec3(0.);
    IF_MOON {
    a = mix(texture2D(night, uv).rgb, texture2D(nightSoft, uv).rgb, soft);
    // moonlight: a breathing glow, twinkling stars, thin mist over the garden
    vec2 m = (uv - vec2(.807, .902)) * vec2(1.777, 1.);
    a += vec3(.42, .54, .86) * (.30 + .05 * sin(time * .7)) * exp(-dot(m, m) * 26.) * (1. - soft * .6);
    vec2 cell = uv * vec2(150., 84.), id = floor(cell); float star = hash(id), dark = smoothstep(.30, .08, dot(a, vec3(.333))) * smoothstep(.72, .92, uv.y);
    a += vec3(.86, .92, 1.) * step(.972, star) * smoothstep(.16, .0, length(fract(cell) - .5)) * dark * (.35 + .65 * pow(.5 + .5 * sin(time * (1. + star * 40. - 38.) + star * 900.), 2.)) * (1. - soft);
    a += vec3(.20, .27, .44) * mist(vec2(uv.x * 4. - time * .03, uv.y * 9.)) * smoothstep(.42, .06, uv.y) * .30 * (1. - soft);
    }
    // rain: four depths of falling water that catch the light behind them, rings on the stones
    IF_RAIN {
    vec3 lit = texture2D(rainSoft, uv).rgb;
    b = mix(texture2D(rain, uv + wob).rgb, lit, soft);
    float fall = streaks(s, 26., 2.3, 7.) * .75 + streaks(s + 3.1, 46., 2.6, 8.) * .55 + (count > 3. ? streaks(s + 7.7, 80., 2.9, 9.) * .42 + streaks(s + 1.3, 130., 3.2, 10.) * .30 : 0.);
    if (only > 0.) { gl_FragColor = vec4((vec3(.30, .36, .46) + lit * .9) * fall * .5 * w, only); return; } // just the falling water, laid over the 3D gate
    b += (vec3(.30, .36, .46) + lit * 1.5) * fall * .52;
    float depth = 1. / (.19 - min(uv.y, .16)); vec2 g = vec2((uv.x - .55) * depth * .9, depth);
    b += (vec3(.16, .19, .25) + b * 1.8) * (rings(g, 2.6) + rings(g + 4.4, 4.1)) * ground * (1. - soft) * .8;
    b += vec3(.13, .16, .21) * mist(vec2(uv.x * 3. + time * .05, uv.y * 6.)) * .45 * (1. - soft * .5);
    }
    vec3 c = mix(a, b, w);
    c += c * smoothstep(.45, .9, c.r) * smoothstep(.0, .35, c.r - c.b) * (.10 * noise(vec2(time * 1.7, floor(uv.x * 14.))) - .03); // living windows
    vec2 v = vUv - vec2(.5, .52);
    c *= mix(1., mix(.75, .13, smoothstep(.0, .62, length(v))), dim);
    c = mix(c, c * vec3(.93, .97, 1.1) + vec3(.012, .02, .05), dim * .6);
    gl_FragColor = vec4(c, alpha);
  }`;
  const load = src => softImage(src).then(i => { const t = new THREE.Texture(i); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; });

  window.TwoNights = async function (IMG, small) {
    const [night, rain, nightSoft, rainSoft] = await Promise.all(['night', 'rain', 'night-soft', 'rain-soft'].map(n => load(IMG[n])));
    const time = { value: 0 }, u = v => ({ value: v });
    const paint = (world, vs) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fragment, defines: PHONE ? { PHONE: 1 } : {}, toneMapped: false, depthWrite: vs !== flat, depthTest: vs !== flat, transparent: vs !== flat,
      uniforms: { night: u(night), rain: u(rain), nightSoft: u(nightSoft), rainSoft: u(rainSoft), center: u(new THREE.Vector2(.5, .5)), size: u(new THREE.Vector2(1, 1)), world: u(world), soft: u(0), dim: u(0), time, aspect: u(1.78), count: u(small ? 3 : 4), alpha: u(1), only: u(0) } });
    const quad = new THREE.PlaneGeometry(2, 2), layer = (m, o) => { const s = new THREE.Scene(), q = new THREE.Mesh(quad, Object.assign(m, o)); q.frustumCulled = false; s.add(q); return s; };
    const back = { material: paint(0, flat) }, sky = layer(back.material, {});
    // the same picture once more, see-through, and the rain alone: both go over the 3D gate
    const share = o => { const m = paint(0, flat); Object.assign(m.uniforms, back.material.uniforms, o); return m; };
    const veil = share({ alpha: u(0) }), drops = share({ only: u(1) });
    const veilS = layer(veil, { transparent: true }), dropS = layer(drops, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }); // adds light but leaves the open doorway see-through

    // ---------- the cards: a gold arch, a deep window, a clear pane with moving reflections
    const lin = c => (x => THREE.ColorManagement.legacyMode === false ? x : x.convertSRGBToLinear())(new THREE.Color(c)), W = 1, H = 1.42;
    const arch = (Shape, k) => { const s = new Shape(), r = W / 2 + k, b = -H / 2 - k, y = H / 2 - W / 2; s.moveTo(-r, b); s.lineTo(r, b); s.lineTo(r, y); s.absarc(0, y, r, 0, Math.PI, false); s.lineTo(-r, b); return s; };
    const ring = (outer, inner, depth, bevel) => { const s = arch(THREE.Shape, outer); s.holes.push(arch(THREE.Path, inner)); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 60 }); };
    const face = new THREE.ShapeGeometry(arch(THREE.Shape, 0), 60), p = face.attributes.position;
    for (let i = 0; i < p.count; i++) face.attributes.uv.setXY(i, p.getX(i) / W + .5, p.getY(i) / H + .5);
    const gold = new THREE.MeshStandardMaterial({ color: lin('#f3c266'), metalness: 1, roughness: .24, envMapIntensity: 1.35 });
    const glass = new THREE.MeshPhysicalMaterial({ color: lin('#bcd3ff'), roughness: .03, metalness: 0, transparent: true, opacity: .13, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 2.6, depthWrite: false });
    const body = new THREE.MeshPhysicalMaterial({ color: lin('#16244a'), roughness: .18, metalness: .3, clearcoat: 1, envMapIntensity: 1.2 });
    const card = world => {
      const g = new THREE.Group(), view = paint(world, vertex), add = (geo, m, z) => { const o = new THREE.Mesh(geo, m); o.position.z = z; g.add(o); return o; };
      view.uniforms.aspect.value = W / H;
      add(ring(.075, .035, .075, .010), gold, -.03); add(ring(.034, .0, .05, .004), body, -.04);
      const w = add(face, view, -.035), pane = add(face, glass, .05); w.renderOrder = 6; pane.renderOrder = 7;
      add(ring(.014, .006, .02, .003), gold, .012);
      const halo = add(new THREE.PlaneGeometry(2.6, 3), new THREE.MeshBasicMaterial({ map: glow, color: lin(world ? '#7fa2d8' : '#ffd48a'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), -.12); halo.renderOrder = 1;
      return Object.assign(g, { view, halo, heat: 0, world });
    };
    const c = Object.assign(document.createElement('canvas'), { width: 128, height: 128 }), x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 20, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const glow = new THREE.CanvasTexture(c), eye = new THREE.PerspectiveCamera();
    const cards = [card(1), card(0)]; // rain left, moon right
    return {
      cards, W, H, sky,
      cover(aspect, zoom = 1, fx = .55, dx = 0, dy = 0, up = 0, fy = .5) { // fill the screen like background-size: cover, focused on the door
        const n = back.material.uniforms, ia = 1672 / 941; let sw = 1, sh = 1;
        if (aspect > ia) sh = ia / aspect; else sw = aspect / ia;
        sw /= zoom; sh /= zoom; n.size.value.set(sw, sh); n.aspect.value = aspect;
        n.center.value.set(Math.min(1 - sw / 2, Math.max(sw / 2, fx + dx)), Math.min(1 - sh / 2, Math.max(sh / 2, fy + dy)) + up);
      },
      window(card, px, py) { const n = card.view.uniforms, h = .9; n.size.value.set(h * W / H / 1.777, h); n.center.value.set((card.world ? .55 : .775) + px * .02, .5 + py * .03); },
      set(o) { const n = back.material.uniforms; for (const k in o) k === 'time' ? time.value = o[k] : n[k].value = o[k]; },
      get world() { return back.material.uniforms.world.value; },
      paint(R) { R.render(sky, eye); },
      veil(R, a) { veil.uniforms.alpha.value = a; R.render(veilS, eye); },
      drops(R, a) { drops.uniforms.only.value = a; R.render(dropS, eye); },
    };
  };
})();
