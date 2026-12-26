/* ফোন আর ট্যাবলেটের জন্য হালকা চালানো। কম্পিউটারে PHONE = false, তাই সেখানে কিছুই বদলায় না। */
(() => {
  const PHONE = window.PHONE = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 1100;
  document.documentElement.classList.toggle('phone', PHONE);
  const bytes = window.dataBytes = uri => { const s = atob(uri.slice(uri.indexOf(',') + 1)), a = new Uint8Array(s.length); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i); return a; };
  const plain = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  /* a picture, unpacked beside the page and not in the middle of a frame. most = longest side, or a share of its size */
  async function bitmap(src, o) {
    const blob = src.startsWith('data:') ? new Blob([bytes(src)], { type: src.slice(5, src.search(/[;,]/)) }) : await fetch(src).then(r => { if (!r.ok) throw r.status; return r.blob(); });
    return createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...o });
  }
  window.softImage = async (src, most = 4096) => { // for drawing and for textures alike
    if (!PHONE) return plain(src);
    try {
      const b = await bitmap(src, { premultiplyAlpha: 'default' }), k = most < 1 ? most : Math.min(1, most / Math.max(b.width, b.height)), c = document.createElement('canvas');
      c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, c.width, c.height); b.close(); return c;
    } catch { return plain(src); }
  };
  window.softBitmap = async src => { try { return await bitmap(src); } catch { return plain(src); } }; // only for textures with flipY = false

  /* lets the screen move on between two pieces of heavy work */
  window.breath = () => PHONE ? new Promise(r => setTimeout(r, 24)) : null;
  /* before a heavy piece of work: waits (at most 9 seconds) for a moment when nothing on the screen is moving */
  window.stillMoment = async () => { if (!PHONE) return; await breath(); for (let n = 0, ok = 0; n < 90 && ok < 3; n++) { ok = !window.frontStill || frontStill() ? ok + 1 : 0; if (ok < 3) await new Promise(r => setTimeout(r, 100)); } };
  /* waits (a while) until the graphics card has prepared its programs, so that the first picture does not stand still */
  window.programsReady = async R => {
    const gl = R.getContext(), x = gl.getExtension('KHR_parallel_shader_compile'); if (!x) return;
    for (let n = 0; n < 120 && R.info.programs.some(p => p.program && gl.isProgram(p.program) && !gl.getProgramParameter(p.program, x.COMPLETION_STATUS_KHR)); n++) await new Promise(r => setTimeout(r, 50));
  };
  /* pictures go to the graphics card one by one */
  window.sendPictures = async (R, scene) => {
    const maps = new Set(); scene.traverse(o => { for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k] && m[k].isTexture && m[k].image) maps.add(m[k]); for (const k in m.uniforms || {}) { const v = m.uniforms[k].value; if (v && v.isTexture && v.image && !v.isRenderTargetTexture) maps.add(v); } } });
    for (const m of maps) { R.initTexture(m); await breath(); }
  };

  /* keeps the movement even: a phone that cannot follow gets a slightly smaller picture, and in the end an even 30 pictures a second */
  if (PHONE) window.PACE = {
    level: 1, half: false, fixed: false, n: [], before: 0,
    skip(now, last) { return now - last < (this.half ? 28 : 10); }, // no more than 60 a second
    add(ms) { // true = the size has changed
      if (this.half || this.fixed || ms > 200) return false; this.n.push(ms); if (this.n.length < 40) return false;
      const m = this.n.sort((a, b) => a - b)[20]; this.n = [];
      if (m < 21) { this.before = 0; return false; }
      if (this.before && m > this.before * .94) { this.half = true; this.level = Math.min(1, this.level / .82); return true; } // size is not what holds it back
      if (this.level > .7) { this.before = m; this.level *= .82; return true; }
      this.half = true; return false;
    },
  };
})();
