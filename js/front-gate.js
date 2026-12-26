/* MystiLibrary: the 3D library entrance. The whole front, the yard, the trees and the sky are 3D. Walks up the steps,
   opens the two leaves and goes in. Everything follows the scroll, so it also runs backwards. */
(() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  /* The way in, in the porch's own metres. [T, x, y, z of the eye, x, y, z it looks at]
     T 9 stands in the yard with the roof and the moon in sight, T 14.4 is where the story in the hall takes over
     (the last row only gives the speed at which it does).
     The hall stands behind the inner shelves, SCALE times as large, and its camera (js/hall.js) walks the same path. */
  const PATH = [[9, -2, .7, 18, 1.2, 5.2, 0], [9.75, -1.2, 1.15, 11.6, .3, 3.1, 0], [10.45, -.3, 1.45, 6, 0, 2.1, 0], [11.2, 0, 1.6, 2.4, 0, 1.75, -4], [12, 0, 1.6, -2, 0, 1.85, -12], [13, 0, 1.62, -6.8, 0, 2.1, -20], [14.4, 0, 1.625, -11.35, 0, 2.31, -25.4],
    [15.4, 0, 1.53, -14.6, 0, 2.07, -26.7]];
  const BACK = -3.6, HALL_Z = 14.8, SCALE = 1.6;
  const eye = new THREE.Vector3(), at = new THREE.Vector3(), off = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3();
  const ramp = (a, b, t) => smooth((t - a) / (b - a));
  function point(T) {
    let i = 0; while (i < PATH.length - 2 && T > PATH[i + 1][0]) i++;
    const a = PATH[i], b = PATH[i + 1], o = PATH[i - 1], n = PATH[i + 2], d = b[0] - a[0], k = clamp((T - a[0]) / d), k2 = k * k, k3 = k2 * k;
    const h = j => { const s = o ? (b[j] - o[j]) / (b[0] - o[0]) * d : 0, e = n ? (n[j] - a[j]) / (n[0] - a[0]) * d : 0; return (2 * k3 - 3 * k2 + 1) * a[j] + (k3 - 2 * k2 + k) * s + (-2 * k3 + 3 * k2) * b[j] + (k3 - k2) * e; };
    eye.set(h(1), h(2), h(3)); at.set(h(4), h(5), h(6));
  }
  window.GatePath = {
    end: 14.4,
    /* puts a camera on the path; look = { yaw, pitch }: outside the visitor walks round the porch, inside the head turns */
    pose(cam, T, look, inHall) {
      point(T); if (cam.aspect < 1) at.x += 1.9 * (1 - ramp(9, 9.9, T)); // upright phones: turned a little further, so the moon is in the picture
      const turn = ramp(10.3, 11.2, T), yaw = look.yaw * (1 - ramp(12.6, 14, T)), tall = innerWidth <= 820 || cam.aspect <= 1;
      off.copy(eye).sub(at).applyAxisAngle(up, yaw * (1 - turn)); off.y += look.pitch * 2 * (1 - turn); eye.copy(at).add(off); eye.y = Math.max(.25, eye.y);
      off.copy(at).sub(eye).applyAxisAngle(up, yaw * .7 * turn); at.copy(eye).add(off);
      const wide = tall ? 64 : 52; cam.fov = cam.aspect < 1 ? wide : mix(44, wide, ramp(10, 12, T)); cam.updateProjectionMatrix();
      cam.position.copy(eye); cam.lookAt(at);
      if (inHall) cam.position.set(eye.x * SCALE, eye.y * SCALE, HALL_Z + (eye.z - BACK) * SCALE);
      return cam;
    },
  };

  window.LibraryGate = async function (R, assets, small, lite) {
    await stillMoment(); const D = await Door3D.load(R, { assets, aniso: lite ? 4 : 8, lite, reflection: true });
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(44, 1, .05, 90);
    const raw = h => new THREE.Color().setRGB((h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255), hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, .06);
    hemi.color.copy(raw(0x5a78b8)); hemi.groundColor.copy(raw(0x141018)); D.live.forEach(l => l.color.copy(raw(16752720))); D.mats.Glass.color.copy(raw(16758886));
    scene.add(D.group, hemi); scene.fog = D.fog;
    // one still reflection of the porch, for the metal, the glass and the polished wood
    const cube = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType }), probe = new THREE.CubeCamera(.1, 60, cube);
    if (PHONE) { await stillMoment(); R.compile(scene, camera); await programsReady(R); await sendPictures(R, scene); await stillMoment(); }
    probe.position.set(0, 1.6, 2.6); scene.add(probe); D.setOpen(1); if (D.mirror) D.mirror.visible = false;
    probe.update(R, scene); if (D.mirror) D.mirror.visible = true; D.setOpen(0);
    const pm = new THREE.PMREMGenerator(R), env = pm.fromCubemap(cube.texture).texture; pm.dispose();
    const shine = { Gold: 2.2, Iron: 1.2, Glass: 1, Wood: .6, Paving: .35 };
    for (const k in D.mats) { const m = D.mats[k]; if (m.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity = shine[k] ?? .15; } }
    // the doorway at the far end: first the picture of the hall, then a clear opening with the real hall behind it
    const clear = { value: 0 }, view = D.part.HallPicture; let seen = [view]; if (!view.isMesh) { seen = []; view.traverse(o => o.isMesh && seen.push(o)); }
    for (const o of seen) { const m = o.material = o.material.clone(); m.blending = THREE.NoBlending; m.onBeforeCompile = s => { s.uniforms.clear1 = clear; s.fragmentShader = 'uniform float clear1;' + s.fragmentShader.replace(/}\s*$/, 'gl_FragColor *= 1. - clear1; }'); }; }
    // each lit window can go dark on its own: from the wings inwards, and one stays lit
    const panes = []; D.group.traverse(o => { if (o.isMesh && o.material === D.mats.Room) panes.push(o); });
    let slept = 0; const wins = []; for (const o of panes) {
      const g = o.geometry, p = g.attributes.position, n = p.count, ix = g.index; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      o.material = o.material.clone(); o.material.vertexColors = true; o.updateWorldMatrix(true, false);
      const own = [...Array(n).keys()], top = i => own[i] === i ? i : (own[i] = top(own[i])), sets = {}, v = new THREE.Vector3(), many = ix ? ix.count : n, id = i => ix ? ix.getX(i) : i;
      for (let i = 0; i < many; i += 3) { own[top(id(i))] = top(id(i + 1)); own[top(id(i + 2))] = top(id(i + 1)); }
      for (let i = 0; i < n; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const w = sets[top(i)] ||= { x: 0, y: 0, i: [], g }; w.x += v.x; w.y += v.y; w.i.push(i); }
      for (const w of Object.values(sets)) { w.x /= w.i.length; w.y /= w.i.length; wins.push(w); }
    }
    wins.sort((a, b) => b.y - a.y); const lone = wins.shift(); // the little window under the roof is the visitor's
    wins.sort((a, b) => Math.abs(b.x) - Math.abs(a.x) || a.y - b.y || a.x - b.x);
    const sleepTo = k => { if (k === slept) return; slept = k; wins.forEach((w, j) => { const a = 1 - .97 * smooth((k * (wins.length + 1.5) - j) / 1.5), c = w.g.attributes.color; for (const i of w.i) c.setXYZ(i, a, a, a); c.needsUpdate = true; }); };
    const look = { yaw: 0, pitch: 0 }; let night = -1, bolt = 0, wet = !!D.mirror;
    return {
      scene, camera, door: D, plain() { wet = false; }, // without the reflection on the wet stones, for slow machines
      /* T: where on the path, yaw / pitch: the visitor looking around, night: 0 moon .. 1 rain, hall: is the real hall running behind this picture, open: how far the doors stand open (else the path decides), sleep: how many of the windows have gone dark */
      set({ T, yaw = 0, pitch = 0, wall = 0, night: n = 0, aspect, still, hall, open, sleep = 0 }) {
        if (n !== night) D.setNight(night = n);
        const s = wall % 17, f = still || n < .9 ? 0 : .5 * Math.exp(-s * 3.2) * Math.min(1, s * 9); if (f > .004 || bolt) D.flash(bolt = f > .004 ? f : 0); // far lightning, now and then, soft
        sleepTo(sleep);
        D.setOpen(open ?? ramp(10.15, 11.25, T)); if (!still) D.flicker(wall); clear.value = hall ? ramp(9.8, 10.15, T) : 0;
        camera.aspect = aspect; look.yaw = yaw; look.pitch = pitch; window.GatePath.pose(camera, T, look);
        if (D.mirror) D.mirror.visible = wet && camera.position.z > 1.2;
      },
      paint() { const x = R.toneMappingExposure; R.toneMappingExposure = 1.15; R.render(scene, camera); R.toneMappingExposure = x; },
    };
  };
})();
