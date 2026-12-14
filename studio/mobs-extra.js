/* Glencraft Studio - extra mobs, auto-copied from the game code (game.html). Each game module runs in a sandbox: no world, no game loop. */
window.MOBX_TOP = function(__S, __T){ with(__S){ 
try{ var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
}catch(_e){}
try{ var PERF = !!SET.perf;   // Performance mode (read once at boot; toggling reloads)
}catch(_e){}
try{ var texCache = {}, texImg = {}, AVG = {};
}catch(_e){}
try{ var matCache = {};
}catch(_e){}
try{ var faceTex = {};
}catch(_e){}
try{ var _rbCache = new Map();
}catch(_e){}
try{ var tartanTex = null, faceTexP = null;
}catch(_e){}
try{ var HB = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
}catch(_e){}
__T.limb = function limb(parent, w, h, d, material, x, y, z) {
  const pivot = new THREE.Group(); pivot.position.set(x, y, z);
  const m = new THREE.Mesh(roundBox(w, h, d), material);
  m.position.y = -h / 2; pivot.add(m); parent.add(pivot);
  return pivot;
};
__T.makeHaggis = function makeHaggis() {
  const g = new THREE.Group();
  const fur = new THREE.MeshLambertMaterial({map: tex('haggis_fur')});
  const belly = new THREE.MeshLambertMaterial({map: tex('haggis_fur'), color: 0xd9b48a});
  const dark = new THREE.MeshLambertMaterial({color: 0x1a1210});
  const eye = new THREE.MeshLambertMaterial({color: 0x120c08, emissive: 0x000000});
  const shine = new THREE.MeshBasicMaterial({color: 0xffffff});
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), fur); body.scale.set(1, 0.82, 1.18); body.position.y = 0.5; g.add(body);
  const under = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 8), belly); under.scale.set(1, 0.6, 1.05); under.position.y = 0.36; g.add(under);
  // shaggy fringe all round the bottom
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, c = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 5), fur);
    c.position.set(Math.sin(a) * 0.38, 0.32, Math.cos(a) * 0.46); c.rotation.set(Math.PI + Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4); g.add(c);
  }
  const head = new THREE.Group(); head.position.set(0, 0.62, 0.42); g.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 9), fur); skull.scale.set(1, 0.9, 1); head.add(skull);
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.2, 10), belly); snout.rotation.x = Math.PI / 2; snout.position.set(0, -0.05, 0.22); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), dark); nose.position.set(0, -0.04, 0.33); head.add(nose);
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), eye); e.position.set(sx * 0.1, 0.05, 0.18); head.add(e);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 4), shine); h.position.set(sx * 0.1 + 0.012, 0.065, 0.222); head.add(h);
    const brow = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 4), fur); brow.position.set(sx * 0.1, 0.12, 0.15); brow.rotation.z = -sx * 1.2; head.add(brow);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 5), fur); ear.position.set(sx * 0.15, 0.18, -0.02); ear.rotation.z = -sx * 0.5; head.add(ear);
  }
  const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), fur); tuft.position.set(0, 0.24, 0); tuft.rotation.x = -0.6; head.add(tuft);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), fur); tail.position.set(0, 0.55, -0.5); tail.rotation.x = -2; g.add(tail);
  // the legend: legs on one side are shorter, for running round the hills
  const legs = [];
  for (const [lx, lz, h] of [[-0.2, -0.16, .3], [0.2, -0.16, .22], [-0.2, 0.2, .3], [0.2, 0.2, .22]]) {
    const l = limb(g, 0.11, h, 0.11, fur, lx, h, lz);
    const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.14), dark); hoof.position.y = -h + 0.02; l.add(hoof);
    legs.push(l);
  }
  return {g, legs, arms: [], mats: [fur, belly, dark, eye, shine], eye, head, tail, speed: 1.6, hp: 3, hitY: .45, hitR: .65};
};
__T.makeHumanoid = function makeHumanoid(kind) {
  const g = new THREE.Group();
  const skin = new THREE.MeshLambertMaterial({map: tex(kind === 'zombie' ? 'zombie_skin' : 'bone_skin')});
  const face = new THREE.MeshLambertMaterial({map: faceTex[kind] || null, color: faceTex[kind] ? 0xffffff : 0x667755});
  const thin = kind === 'skeleton' ? 0.16 : 0.25;
  const head = new THREE.Mesh(roundBox(0.5, 0.5, 0.5), [skin, skin, skin, skin, face, skin]);
  head.position.y = 1.75; g.add(head);
  const ribM = kind === 'skeleton' ? new THREE.MeshLambertMaterial({map: tex('bone_rib')}) : null;
  const body = new THREE.Mesh(roundBox(0.5, 0.75, kind === 'skeleton' ? 0.18 : 0.26), ribM ? [skin, skin, skin, skin, ribM, ribM] : skin);
  body.position.y = 1.125; g.add(body);
  const mats = [skin, face];
  const arms = [limb(g, thin, 0.72, thin, skin, -0.25 - thin / 2, 1.48, 0), limb(g, thin, 0.72, thin, skin, 0.25 + thin / 2, 1.48, 0)];
  const legs = [limb(g, thin, 0.75, thin, skin, -0.125, 0.75, 0), limb(g, thin, 0.75, thin, skin, 0.125, 0.75, 0)];
  if (kind === 'zombie') {
    const red = new THREE.MeshBasicMaterial({color: 0xe8f6ff});   // pale glowing eyes
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(roundBox(0.1, 0.07, 0.02), red); e.position.set(sx * 0.12, 0.05, 0.255); head.add(e); }
    const glow = glowSprite(0xcfeaff, 0.45); glow.position.set(0, 0.05, 0.3); head.add(glow);
  }
  const out = {g, legs, arms, mats, head, speed: kind === 'zombie' ? 0.95 : 1.7, hp: kind === 'zombie' ? 6 : 5, hitY: 1.1, hitR: .6, hostile: true};
  if (kind === 'skeleton') {
    const spine = new THREE.MeshLambertMaterial({color: 0x4b2f63}); mats.push(spine);
    const s = new THREE.Mesh(roundBox(0.1, 0.7, 0.2), spine); s.position.y = 1.12; g.add(s);
    // a proper bow held out front in both hands, string drawn back before each shot
    const bowM = new THREE.MeshLambertMaterial({color: 0x6b4a2a}), strM = new THREE.MeshBasicMaterial({color: 0xe8e2d0}); mats.push(bowM);
    const bow = new THREE.Group(); bow.position.set(-0.06, 1.36, 0.66); g.add(bow);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 5, 16, Math.PI), bowM); arc.rotation.set(0, -Math.PI / 2, -Math.PI / 2); bow.add(arc);
    const str = new THREE.Mesh(roundBox(0.01, 0.68, 0.01), strM); bow.add(str);
    const arrow = new THREE.Mesh(roundBox(0.025, 0.025, 0.5), bowM); arrow.position.z = 0.1; bow.add(arrow);
    Object.assign(out, {bow, str, nock: arrow});
  }
  return out;
};
__T.roundBox = function roundBox(w, h, d) {
  const k = w + '|' + h + '|' + d; if (_rbCache.has(k)) return _rbCache.get(k).clone();
  const g = new THREE.BoxGeometry(w, h, d, 3, 3, 3), r = Math.min(w, h, d) * 0.22, p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); c.set(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz));
    v.sub(c); if (v.lengthSq() > 1e-8) v.setLength(r); v.add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); _rbCache.set(k, g); return g.clone();
};
__T.canvasTex = function canvasTex(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
};
__T.playerTextures = function playerTextures() {
  if (tartanTex) return;
  tartanTex = canvasTex(128, 128, c => {
    c.fillStyle = '#1d4a2c'; c.fillRect(0, 0, 128, 128);
    c.globalAlpha = .75; c.fillStyle = '#16264f';
    for (let i = 0; i < 128; i += 64) { c.fillRect(i + 8, 0, 22, 128); c.fillRect(0, i + 8, 128, 22); }
    c.fillStyle = '#9b1c22'; for (let i = 0; i < 128; i += 32) { c.fillRect(i + 40, 0, 4, 128); c.fillRect(0, i + 40, 128, 4); }
    c.globalAlpha = .9; c.fillStyle = '#e6c84a'; for (let i = 0; i < 128; i += 64) { c.fillRect(i + 52, 0, 1.5, 128); c.fillRect(0, i + 52, 128, 1.5); }
    c.globalAlpha = .12; c.fillStyle = '#000'; for (let y = 0; y < 128; y += 2) c.fillRect(0, y, 128, 1);
  });
  tartanTex.wrapS = tartanTex.wrapT = THREE.RepeatWrapping; tartanTex.repeat.set(2, 1.2);
  faceTexP = canvasTex(64, 64, c => {
    c.fillStyle = '#e0ac86'; c.fillRect(0, 0, 64, 64);
    c.fillStyle = '#4a2f1c'; c.fillRect(0, 0, 64, 9); c.fillRect(0, 9, 6, 8); c.fillRect(58, 9, 6, 8); c.fillRect(10, 20, 15, 4); c.fillRect(39, 20, 15, 4);
    c.fillStyle = '#fff'; c.fillRect(12, 26, 12, 8); c.fillRect(40, 26, 12, 8);
    c.fillStyle = '#2f6fb0'; c.fillRect(17, 26, 7, 8); c.fillRect(40, 26, 7, 8);
    c.fillStyle = '#101418'; c.fillRect(19, 28, 4, 5); c.fillRect(41, 28, 4, 5);
    c.fillStyle = '#c98d6a'; c.fillRect(28, 32, 8, 10);
    c.fillStyle = '#9a5a44'; c.fillRect(22, 48, 20, 4); c.fillStyle = '#c88e6c'; c.fillRect(20, 46, 24, 2);
  });
};
__T.glowSprite = function glowSprite(col, size) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(c), color: col, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false}));
  s.scale.setScalar(size); return s;
};
__T.makeCreeper = function makeCreeper() {
  const g = new THREE.Group();
  const skin = new THREE.MeshLambertMaterial({map: tex('creeper_skin')}), face = new THREE.MeshLambertMaterial({map: tex('creeper_face')});
  const head = new THREE.Mesh(roundBox(0.5, 0.5, 0.5), [skin, skin, skin, skin, face, skin]); head.position.y = 1.37; g.add(head);
  const body = new THREE.Mesh(roundBox(0.48, 0.75, 0.28), skin); body.position.y = 0.75; g.add(body);
  const legs = [[-0.13, 0.17], [0.13, 0.17], [0.13, -0.17], [-0.13, -0.17]].map(([x, z]) => limb(g, 0.24, 0.38, 0.24, skin, x, 0.38, z));
  return {g, legs, arms: [], mats: [skin, face], head, speed: 1.25, hp: 5, hitY: 0.9, hitR: 0.55, hostile: true, tall: 2};
};
__T.makePig = function makePig() {
  const g = new THREE.Group(), rig = new THREE.Group(); g.add(rig);
  const skin = new THREE.MeshLambertMaterial({color: 0xeaa0a0}), dark = new THREE.MeshLambertMaterial({color: 0xc07878}), mud = new THREE.MeshLambertMaterial({color: 0x5a4030}), eye = new THREE.MeshLambertMaterial({color: 0x1a1010});
  const box = (w, h, d, x, y, z, m, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); (p || rig).add(o); return o; };
  box(0.62, 0.5, 0.95, 0, 0.55, 0, skin); box(0.64, 0.22, 0.5, 0, 0.42, -0.1, mud);   // body with a muddy flank
  const head = new THREE.Group(); head.position.set(0, 0.65, 0.5); rig.add(head);
  box(0.5, 0.46, 0.42, 0, 0, 0.18, skin, head); box(0.24, 0.16, 0.08, 0, -0.06, 0.42, dark, head);
  box(0.06, 0.06, 0.02, -0.14, 0.08, 0.4, eye, head); box(0.06, 0.06, 0.02, 0.14, 0.08, 0.4, eye, head);
  box(0.12, 0.12, 0.05, -0.19, 0.26, 0.08, dark, head); box(0.12, 0.12, 0.05, 0.19, 0.26, 0.08, dark, head);
  const legs = [[-0.2, 0.3], [0.2, 0.3], [0.2, -0.3], [-0.2, -0.3]].map(([x, z]) => limb(rig, 0.18, 0.32, 0.18, skin, x, 0.32, z));
  const tail = box(0.05, 0.12, 0.05, 0, 0.7, -0.5, dark);
  return {g, legs, arms: [], rig, mats: [skin, dark, mud, eye], head, tail, speed: 1.0, hp: 5, hitY: 0.55, hitR: 0.7, tall: 1};
};
__T.hellModel = function hellModel(kind) {
  const g = new THREE.Group(), L = c => new THREE.MeshLambertMaterial({color: c}), E = c => new THREE.MeshBasicMaterial({color: c});
  if (kind === 'imp') {
    const sk = L(0xb0281c), dk = L(0x4a0c08), ey = E(0xffd040);
    const head = new THREE.Group(); head.position.y = 1.0; g.add(head); HB(0.42, 0.38, 0.38, sk, 0, 0, 0, head);
    for (const sx of [-1, 1]) { HB(0.07, 0.05, 0.02, ey, sx * 0.1, 0.03, 0.2, head); const h = HB(0.06, 0.22, 0.06, dk, sx * 0.15, 0.25, 0, head); h.rotation.z = -sx * 0.35; }
    HB(0.36, 0.42, 0.22, sk, 0, 0.62, 0, g); const t = HB(0.05, 0.05, 0.5, dk, 0, 0.45, -0.32, g); t.rotation.x = 0.5;
    const arms = [limb(g, 0.1, 0.38, 0.1, sk, -0.24, 0.8, 0), limb(g, 0.1, 0.38, 0.1, sk, 0.24, 0.8, 0)], legs = [limb(g, 0.12, 0.42, 0.12, dk, -0.09, 0.42, 0), limb(g, 0.12, 0.42, 0.12, dk, 0.09, 0.42, 0)];
    return {g, head, arms, legs, mats: [sk, dk, ey], hp: 6, hitY: 0.6, hitR: 0.5, tall: 1, spd: 3.3, dmg: 2};
  }
  if (kind === 'hound') {
    const fur = L(0x2a0a0a), red = L(0x8a1a10), ey = E(0xff5020);
    HB(0.5, 0.5, 1.1, fur, 0, 0.75, 0, g); HB(0.52, 0.12, 1.0, red, 0, 1.02, 0, g);
    const head = new THREE.Group(); head.position.set(0, 0.95, 0.65); g.add(head); HB(0.42, 0.38, 0.45, fur, 0, 0, 0, head); HB(0.26, 0.2, 0.3, red, 0, -0.08, 0.3, head);
    for (const sx of [-1, 1]) { HB(0.08, 0.06, 0.02, ey, sx * 0.12, 0.08, 0.23, head); HB(0.08, 0.16, 0.06, fur, sx * 0.14, 0.25, -0.05, head); }
    const tl = HB(0.08, 0.08, 0.5, red, 0, 0.95, -0.75, g); tl.rotation.x = -0.6;
    const legs = [[-0.17, 0.38], [0.17, 0.38], [-0.17, -0.38], [0.17, -0.38]].map(([x, z]) => limb(g, 0.13, 0.55, 0.13, fur, x, 0.55, z));
    return {g, head, arms: [], legs, mats: [fur, red, ey], hp: 8, hitY: 0.8, hitR: 0.7, tall: 1, spd: 4.4, dmg: 3};
  }
  if (kind === 'ghost') {
    const sh = new THREE.MeshLambertMaterial({color: 0xe8e4f0, transparent: true, opacity: 0.55, emissive: 0x302838}), ey = E(0x201018);
    const head = new THREE.Group(); head.position.y = 1.4; g.add(head); HB(0.7, 0.7, 0.7, sh, 0, 0, 0, head);
    for (const sx of [-1, 1]) HB(0.16, 0.2, 0.02, ey, sx * 0.16, 0.05, 0.36, head); HB(0.22, 0.12, 0.02, ey, 0, -0.18, 0.36, head);
    HB(0.8, 0.9, 0.6, sh, 0, 0.6, 0, g); const tails = []; for (let k = 0; k < 4; k++) tails.push(HB(0.18, 0.5, 0.18, sh, -0.27 + k * 0.18, -0.05, 0, g));
    return {g, head, arms: [], legs: [], tails, mats: [sh, ey], hp: 8, hitY: 1.0, hitR: 0.75, tall: 2, fly: true, spd: 1.6, dmg: 0};
  }
  if (kind === 'blazeskel') {
    const a = makeHumanoid('skeleton'); a.mats.forEach(m => { if (m.emissive) m.emissive.setHex(0x5a1a00); if (m.color) m.color.multiplyScalar(0.75); });
    const fl = glowSprite(0xff7a1a, 1.4); fl.position.y = 1.2; a.g.add(fl);
    return Object.assign(a, {hp: 12, hitY: 1.1, hitR: 0.6, tall: 2, spd: 1.9, dmg: 3, hostile: false});
  }
  // dragon: ~14 blocks nose to tail, wings ~16 across
  const sc = L(0x5a0e0c), bel = L(0xb0582a), hn = L(0x2a2420), ey = E(0xffe040), mem = new THREE.MeshLambertMaterial({color: 0x7a1a14, side: THREE.DoubleSide});
  sc.emissive = new THREE.Color(0x1a0200);
  const body = new THREE.Group(); g.add(body);
  HB(2.0, 1.7, 5.0, sc, 0, 0, 0, body); HB(1.6, 0.4, 4.4, bel, 0, -0.85, 0, body); for (let k = 0; k < 6; k++) HB(0.25, 0.5, 0.4, hn, 0, 1.05, -2 + k * 0.8, body);
  const neck = []; let prev = body, z0 = 2.4;
  for (let k = 0; k < 3; k++) { const s = new THREE.Group(); s.position.set(0, k ? 0.1 : 0.4, k ? 1.0 : z0); prev.add(s); HB(1.1 - k * 0.12, 1.0 - k * 0.1, 1.2, sc, 0, 0, 0.5, s); neck.push(s); prev = s; }
  const head = new THREE.Group(); head.position.set(0, 0.1, 1.1); prev.add(head);
  HB(1.2, 0.9, 1.6, sc, 0, 0, 0.6, head); const jaw = new THREE.Group(); jaw.position.set(0, -0.35, 0.1); head.add(jaw); HB(1.0, 0.3, 1.5, bel, 0, -0.1, 0.65, jaw);
  for (const sx of [-1, 1]) { HB(0.2, 0.14, 0.05, ey, sx * 0.38, 0.22, 1.1, head); const h = HB(0.18, 0.18, 1.0, hn, sx * 0.4, 0.55, -0.3, head); h.rotation.x = -0.5; }
  const tail = []; prev = body;
  for (let k = 0; k < 5; k++) { const s = new THREE.Group(); s.position.set(0, k ? 0 : 0.1, k ? -1.1 : -2.5); prev.add(s); HB(1.2 - k * 0.2, 1.0 - k * 0.16, 1.2, sc, 0, 0, -0.5, s); tail.push(s); prev = s; }
  const wings = [];
  for (const sx of [-1, 1]) { const w = new THREE.Group(); w.position.set(sx * 1.0, 0.6, 0.6); body.add(w);
    const arm = HB(4.0, 0.25, 0.3, hn, sx * 2.0, 0, 0, w); const tip = new THREE.Group(); tip.position.set(sx * 4.0, 0, 0); w.add(tip); HB(3.6, 0.2, 0.25, hn, sx * 1.8, 0, 0, tip);
    const m1 = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 3.6), mem); m1.rotation.x = -Math.PI / 2; m1.position.set(sx * 2.0, 0, -1.7); w.add(m1);
    const m2 = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.0), mem); m2.rotation.x = -Math.PI / 2; m2.position.set(sx * 1.8, 0, -1.4); tip.add(m2); wings.push({w, tip, sx}); }
  g.scale.setScalar(1.25);
  return {g, head, jaw, neck, tail, wings, body, arms: [], legs: [], mats: [sc, bel, hn, ey, mem], hp: 160, hitY: 1.0, hitR: 4.2, tall: 3, fly: true, spd: 11, dmg: 6, boss: true};
};
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['nm'] = function(__S, __X, __g){ with(__S){ 
(function () {;try{__X['nm']=Object.assign(__X['nm']||{},{blade:__g(()=>blade),blinkTo:__g(()=>blinkTo),build:__g(()=>build),buildPic:__g(()=>buildPic),callBolt:__g(()=>callBolt),claws:__g(()=>claws),clearFx:__g(()=>clearFx),corpse:__g(()=>corpse),deepSpot:__g(()=>deepSpot),effects:__g(()=>effects),endCorpse:__g(()=>endCorpse),eyes:__g(()=>eyes),faceTex:__g(()=>faceTex),findSpot:__g(()=>findSpot),floatMove:__g(()=>floatMove),homeOf:__g(()=>homeOf),humanoid:__g(()=>humanoid),kill:__g(()=>kill),kit:__g(()=>kit),man:__g(()=>man),openWater:__g(()=>openWater),paint:__g(()=>paint),pic:__g(()=>pic),shoot:__g(()=>shoot),spawnKind:__g(()=>spawnKind),step:__g(()=>step),stepBolts:__g(()=>stepBolts),stepCorpses:__g(()=>stepCorpses),stepShots:__g(()=>stepShots),strands:__g(()=>strands),swimMove:__g(()=>swimMove),tex:__g(()=>tex),trySpawn:__g(()=>trySpawn),walkMove:__g(()=>walkMove)})}catch(_e){};
  const U = window.__c123 = {spawned: 0, killed: 0, err: null, hits: 0, kinds: {}, shots: 0, strikes: 0};
  const PH = typeof touchMode !== 'undefined' && !!touchMode, TS = PH ? 128 : 256;
  const RNG = s => { let x = (s | 0) % 2147483647 || 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  const TEX = {};
  // ---- procedural HD textures (cached per pattern+colour) ----
  function paint(kind, base, seed, n) {
    const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), r = RNG(seed || 11);
    const col = new THREE.Color(base), hx = l => '#' + col.clone().offsetHSL(0, 0, l).getHexString();
    g.fillStyle = hx(0); g.fillRect(0, 0, n, n);
    const speck = (k, a, w, h) => { for (let i = 0; i < n * k; i++) { g.fillStyle = hx((r() - .5) * a); g.fillRect(r() * n | 0, r() * n | 0, 1 + r() * w | 0, 1 + r() * h | 0); } };
    if (kind === 'cloth') { speck(3, .09, 2, 6); g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < n; y += 4) g.fillRect(0, y, n, 1); for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(r() * n, 0, 1 + r() * 2, n); } }
    else if (kind === 'bandage') { const h = n / 9; for (let y = -h; y < n + h; y += h) { g.save(); g.translate(0, y); g.rotate((r() - .5) * .18); g.fillStyle = hx((r() - .65) * .14); g.fillRect(-8, 0, n + 16, h - 1); g.fillStyle = 'rgba(70,50,25,.35)'; g.fillRect(-8, h - 2, n + 16, 1); g.restore(); }
      for (let i = 0; i < n / 2; i++) { g.fillStyle = 'rgba(95,70,30,' + (r() * .28).toFixed(2) + ')'; g.fillRect(r() * n, r() * n, 2 + r() * 5, 1 + r() * 3); } }
    else if (kind === 'fur') { for (let i = 0; i < n * 7; i++) { const x = r() * n, y = r() * n; g.strokeStyle = hx((r() - .5) * .24); g.lineWidth = 1 + (n > 64 ? r() : 0); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 3, y + 2 + r() * 6); g.stroke(); } }
    else if (kind === 'metal') { const gr = g.createLinearGradient(0, 0, 0, n); gr.addColorStop(0, hx(.13)); gr.addColorStop(.5, hx(0)); gr.addColorStop(1, hx(-.12)); g.fillStyle = gr; g.fillRect(0, 0, n, n);
      for (let i = 0; i < n * 2; i++) { g.fillStyle = 'rgba(255,255,255,' + (r() * .07).toFixed(3) + ')'; g.fillRect(r() * n, r() * n, 1 + r() * 9, 1); }
      g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, n * .48, n, Math.max(1, n / 40));
      for (let i = 0; i < 10; i++) { const x = r() * n, y = r() * n, s = n / 40 + 1; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(x - s * .3, y - s * .3, s * .5, 0, 7); g.fill(); }
      for (let i = 0; i < n / 3; i++) { g.fillStyle = 'rgba(120,60,20,' + (r() * .22).toFixed(2) + ')'; g.fillRect(r() * n, r() * n, 2 + r() * 6, 2 + r() * 6); } }
    else if (kind === 'skin') { speck(4, .1, 3, 3); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,.1)'; g.beginPath(); g.arc(r() * n, r() * n, 2 + r() * n / 10, 0, 7); g.fill(); } }
    else if (kind === 'bone') { speck(3, .1, 3, 1); g.strokeStyle = 'rgba(80,60,40,.4)'; for (let i = 0; i < 7; i++) { g.beginPath(); let x = r() * n, y = r() * n; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - .5) * 10; y += r() * 8; g.lineTo(x, y); } g.stroke(); } }
    else if (kind === 'slime') { for (let i = 0; i < n / 2; i++) { const x = r() * n, y = r() * n, s = 2 + r() * n / 7, gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, hx(.16)); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
      for (let i = 0; i < 9; i++) { g.fillStyle = hx(-.16); g.fillRect(r() * n, r() * n * .5, 2 + r() * 3, n * .2 + r() * n * .5); } }
    else if (kind === 'weed') { speck(4, .1, 2, 2); for (let i = 0; i < 16; i++) { g.strokeStyle = ['#2f5a26', '#4c7a2c', '#5e6b22'][i % 3]; g.lineWidth = 1 + r() * n / 32; g.beginPath(); let x = r() * n; g.moveTo(x, 0); for (let y = 0; y <= n; y += n / 8) { x += (r() - .5) * 7; g.lineTo(x, y); } g.stroke(); } }
    else if (kind === 'wood') { for (let y = 0; y < n; y++) { g.fillStyle = hx(Math.sin(y * .45 + r()) * .05); g.fillRect(0, y, n, 1); } g.strokeStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, r() * n); g.bezierCurveTo(n / 3, r() * n, 2 * n / 3, r() * n, n, r() * n); g.stroke(); } }
    else if (kind === 'rock') { speck(5, .16, 4, 4); g.strokeStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(r() * n, r() * n); g.lineTo(r() * n, r() * n); g.stroke(); } }
    else if (kind === 'stars') { const gr = g.createLinearGradient(0, 0, n, n); gr.addColorStop(0, hx(.06)); gr.addColorStop(1, hx(-.1)); g.fillStyle = gr; g.fillRect(0, 0, n, n); for (let i = 0; i < n / 2; i++) { g.fillStyle = 'rgba(255,255,255,' + (.4 + r() * .6).toFixed(2) + ')'; const s = r() < .1 ? 2 : 1; g.fillRect(r() * n, r() * n, s, s); } }
    else if (kind === 'wisp') { for (let i = 0; i < 30; i++) { const x = r() * n, y = r() * n, s = n / 5 + r() * n / 4, gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, hx(.22)); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, n, n); } g.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < n; y += 3) g.fillRect(0, y, n, 1); }
    else if (kind === 'leather') { speck(3, .12, 3, 2); g.strokeStyle = 'rgba(0,0,0,.35)'; g.setLineDash([2, 2]); g.strokeRect(2, 2, n - 4, n - 4); g.setLineDash([]); }
    else if (kind === 'stripes') { speck(2, .08, 2, 2); for (let y = 0; y < n; y += n / 8) { g.fillStyle = 'rgba(240,235,220,.85)'; g.fillRect(0, y, n, n / 16); } speck(1, .1, 3, 3); for (let i = 0; i < n / 4; i++) { g.fillStyle = 'rgba(40,60,40,' + (r() * .35).toFixed(2) + ')'; g.fillRect(r() * n, r() * n, 2 + r() * 8, 2 + r() * 8); } }
    else if (kind === 'eyeball') { const gr = g.createRadialGradient(n * .5, n * .5, n * .05, n * .5, n * .5, n * .7); gr.addColorStop(0, '#fbf6ee'); gr.addColorStop(.7, '#eadccf'); gr.addColorStop(1, '#c99a8a'); g.fillStyle = gr; g.fillRect(0, 0, n, n);
      g.strokeStyle = 'rgba(170,30,30,.55)'; for (let i = 0; i < 26; i++) { g.lineWidth = .6 + r() * 1.4; g.beginPath(); let a = r() * 6.28, x = n / 2 + Math.cos(a) * n * .5, y = n / 2 + Math.sin(a) * n * .5; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (n / 2 - x) * .16 + (r() - .5) * 8; y += (n / 2 - y) * .16 + (r() - .5) * 8; g.lineTo(x, y); } g.stroke(); }
      const ir = g.createRadialGradient(n * .5, n * .5, 0, n * .5, n * .5, n * .2); ir.addColorStop(0, '#000'); ir.addColorStop(.4, '#000'); ir.addColorStop(.45, hx(.1)); ir.addColorStop(.9, hx(-.1)); ir.addColorStop(1, '#201010'); g.fillStyle = ir; g.beginPath(); g.arc(n * .5, n * .5, n * .2, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 30; i++) { const a = r() * 6.28; g.beginPath(); g.moveTo(n / 2 + Math.cos(a) * n * .09, n / 2 + Math.sin(a) * n * .09); g.lineTo(n / 2 + Math.cos(a) * n * .19, n / 2 + Math.sin(a) * n * .19); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(n * .44, n * .43, n * .035, 0, 7); g.fill(); }
    else if (kind === 'scales') { for (let y = 0; y < n; y += n / 12) for (let x = (y / (n / 12)) % 2 ? n / 24 : 0; x < n; x += n / 12) { const gr = g.createRadialGradient(x, y, 0, x, y, n / 14); gr.addColorStop(0, hx(.12)); gr.addColorStop(1, hx(-.12)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, n / 18, 0, Math.PI); g.fill(); } speck(1, .08, 2, 2); }
    else speck(2, .06, 2, 2);
    return c;
  }
  function tex(kind, base, seed) { const k = kind + ':' + base + ':' + (seed || 0); if (TEX[k]) return TEX[k];
    const t = new THREE.CanvasTexture(paint(kind, base, seed, TS)); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    return TEX[k] = t; }
  // a face texture: base pattern + painted features (cached per mob kind)
  function faceTex(key, kind, base, fn) { const k = 'face:' + key; if (TEX[k]) return TEX[k];
    const c = paint(kind, base, key.length * 7 + 3, TS), g = c.getContext('2d'); try { fn(g, TS); } catch (_) {}
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; return TEX[k] = t; }
  U.TEX = TEX; U.paint = paint; U.tex = tex; U.faceTex = faceTex; U.PH = PH;
  // face painting helpers (coords 0..1)
  const F = {
    eye(g, n, x, y, r, col, pupil) { g.fillStyle = col || '#fff'; g.beginPath(); g.ellipse(x * n, y * n, r * n, r * n * .9, 0, 0, 7); g.fill(); if (pupil) { g.fillStyle = pupil; g.beginPath(); g.arc(x * n, y * n, r * n * .45, 0, 7); g.fill(); } },
    glow(g, n, x, y, r, col) { const gr = g.createRadialGradient(x * n, y * n, 0, x * n, y * n, r * n * 2); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x * n - r * n * 2, y * n - r * n * 2, r * n * 4, r * n * 4); },
    hole(g, n, x, y, w, h, col) { g.fillStyle = col || '#0a0606'; g.beginPath(); g.ellipse(x * n, y * n, w * n, h * n, 0, 0, 7); g.fill(); },
    teeth(g, n, x, y, w, h, k, col) { g.fillStyle = '#120808'; g.fillRect((x - w / 2) * n, (y - h / 2) * n, w * n, h * n); g.fillStyle = col || '#efe6c8'; const tw = w / k; for (let i = 0; i < k; i++) { g.beginPath(); g.moveTo((x - w / 2 + i * tw) * n, (y - h / 2) * n); g.lineTo((x - w / 2 + (i + 1) * tw) * n, (y - h / 2) * n); g.lineTo((x - w / 2 + (i + .5) * tw) * n, (y - h / 2 + h * .55) * n); g.fill();
      g.beginPath(); g.moveTo((x - w / 2 + i * tw) * n, (y + h / 2) * n); g.lineTo((x - w / 2 + (i + 1) * tw) * n, (y + h / 2) * n); g.lineTo((x - w / 2 + (i + .5) * tw) * n, (y + h / 2 - h * .5) * n); g.fill(); } },
    brow(g, n, x0, y0, x1, y1, w, col) { g.strokeStyle = col || '#1a1010'; g.lineWidth = w * n; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 * n, y0 * n); g.lineTo(x1 * n, y1 * n); g.stroke(); },
    rect(g, n, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x * n, y * n, w * n, h * n); },
  };
  U.F = F;
  // ---- model kit ----
  function kit(mats) {
    const M = (base, pat, o) => { o = o || {}; let m;
      if (o.basic) m = new THREE.MeshBasicMaterial({color: base, transparent: !!o.op, opacity: o.op || 1, depthWrite: !o.op, side: o.ds ? THREE.DoubleSide : THREE.FrontSide});
      else { m = new THREE.MeshLambertMaterial({color: o.tint || 0xffffff, map: pat ? tex(pat, base, o.seed) : null, transparent: !!o.op, opacity: o.op || 1, depthWrite: !o.op, side: o.ds ? THREE.DoubleSide : THREE.FrontSide});
        if (!pat) m.color.set(base); m.emissive.set(o.em || 0x1c1c22); m.userData.e0 = m.emissive.clone(); }
      mats.push(m); return m; };
    const face = (key, pat, base, fn, o) => { o = o || {}; const m = new THREE.MeshLambertMaterial({map: faceTex(key, pat, base, fn), transparent: !!o.op, opacity: o.op || 1}); if (o.em) m.emissive.set(o.em); m.userData.e0 = m.emissive.clone(); mats.push(m); return m; };
    const box = (w, h, d, m, x, y, z, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x || 0, y || 0, z || 0); if (p) p.add(b); return b; };
    const sph = (r, m, x, y, z, p, sx, sy, sz, seg) => { const s = seg || (PH ? 10 : 14), b = new THREE.Mesh(new THREE.SphereGeometry(r, s, Math.max(6, s * 0.7 | 0)), m); b.position.set(x || 0, y || 0, z || 0); if (sx) b.scale.set(sx, sy || sx, sz || sx); if (p) p.add(b); return b; };
    const cyl = (rt, rb, h, m, x, y, z, p, seg, open) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || (PH ? 8 : 12), 1, !!open), m); b.position.set(x || 0, y || 0, z || 0); if (p) p.add(b); return b; };
    const cone = (r, h, m, x, y, z, p, seg) => { const b = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg || (PH ? 6 : 10)), m); b.position.set(x || 0, y || 0, z || 0); if (p) p.add(b); return b; };
    const grp = (x, y, z, p) => { const q = new THREE.Group(); q.position.set(x || 0, y || 0, z || 0); if (p) p.add(q); return q; };
    // head box with a painted front face (+z)
    const head = (w, h, d, side, front, x, y, z, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, side, side, front, side]); b.position.set(x || 0, y || 0, z || 0); if (p) p.add(b); return b; };
    return {M, face, box, sph, cyl, cone, grp, head};
  }
  U.kit = kit;
  // standard humanoid rig: legs pivot at hips, arms at shoulders, head group on the neck. Faces +z.
  // o: {s, legs:[col,pat], body:[col,pat], arm:[col,pat], hand:[col,pat], headSide, headFront, hw,hh,hd, bw, bh, bd, robe, hunch, armL, noLegs}
  function humanoid(K, o) {
    const g = new THREE.Group(), rig = K.grp(0, 0, 0, g), P = {g, rig};
    const legH = o.noLegs ? 0 : (o.legH || 0.72), bw = o.bw || 0.56, bh = o.bh || 0.74, bd = o.bd || 0.32;
    const mL = K.M(o.legs[0], o.legs[1]), mB = K.M(o.body[0], o.body[1]), mA = K.M((o.arm || o.body)[0], (o.arm || o.body)[1]), mH = o.hand ? K.M(o.hand[0], o.hand[1]) : mA;
    P.mL = mL; P.mB = mB; P.mA = mA;
    if (!o.noLegs) { P.ll = K.grp(-bw * 0.25, legH, 0, rig); P.rl = K.grp(bw * 0.25, legH, 0, rig);
      for (const L of [P.ll, P.rl]) { K.box(bw * 0.44, legH, bd * 0.9, mL, 0, -legH / 2, 0, L); if (o.boots) K.box(bw * 0.48, 0.16, bd * 1.05, K.M(o.boots, 'leather'), 0, -legH + 0.08, 0.02, L); } }
    else if (o.robe) { const rb = K.cyl(bw * 0.42, bw * 0.95, o.robeH || 0.9, K.M(o.robe[0], o.robe[1], {ds: true}), 0, (o.robeH || 0.9) / 2 + (o.robeY || 0), 0, rig, PH ? 8 : 12, true); P.robe = rb; }
    const by = (o.noLegs ? (o.robeY || 0) + (o.robeH || 0.9) * 0.85 : legH);
    P.body = K.grp(0, by, 0, rig); K.box(bw, bh, bd, mB, 0, bh / 2, 0, P.body);
    if (o.hunch) P.body.rotation.x = o.hunch;
    const sy = bh - 0.08, aL = o.armL || 0.7, aw = o.aw || bw * 0.34;
    P.la = K.grp(-bw / 2 - aw / 2, sy, 0, P.body); P.ra = K.grp(bw / 2 + aw / 2, sy, 0, P.body);
    for (const A of [P.la, P.ra]) { K.box(aw, aL * 0.78, aw, mA, 0, -aL * 0.39, 0, A); K.box(aw * 1.04, aL * 0.24, aw * 1.04, mH, 0, -aL * 0.88, 0, A); A.hand = K.grp(0, -aL, 0, A); }
    const hw = o.hw || 0.5, hh = o.hh || 0.5, hd = o.hd || 0.5;
    P.head = K.grp(0, bh, 0, P.body);
    if (o.headSide) P.headM = K.head(hw, hh, hd, o.headSide, o.headFront || o.headSide, 0, hh / 2 + 0.02, 0, P.head);
    P.top = bh + hh + 0.02 + by; P.hw = hw; P.hh = hh; P.hd = hd; P.bw = bw; P.bh = bh; P.bd = bd; P.legH = legH;
    return P;
  }
  U.humanoid = humanoid;
  // ---- PLACEHOLDER SKINS: the user's friend's pictures (placeholders/nightmobs/NN.jpg). Set to false (or delete the folder) to fall back to plain procedural faces. ----
  let NM_PLACEHOLDERS = false; U.setPH = v => { NM_PLACEHOLDERS = v; };   // v1.0.6: real models are the default now
  U.placeholders = NM_PLACEHOLDERS;
  const PIC = {}, ASP = {};
  function pic(id) { if (!NM_PLACEHOLDERS) return null; if (PIC[id]) return PIC[id];
    const t = new THREE.TextureLoader().load('studio/history/nightmobs/' + id + '.jpg', tt => { try { ASP[id] = tt.image.width / tt.image.height; } catch (_) {} }, undefined, () => { PIC[id].failed = true; });
    t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return PIC[id] = t; }
  U.pic = pic; for (let i = 1; i <= 29; i++) try { pic(String(i).padStart(2, '0')); } catch (_) {}
  // ---- the 29 (original names; behaviours in c.js) ----
  // body: man | big | robe | sheet | orb | blob | dog | cloud ; move: walk | float | swim | hop ; place: land | water | shore | cave
  const NMD = [
    ['01', 'Rivet Reiver', {body: 'man',   c: [0x8a8f96, 'metal'], move: 'walk',  spd: 2.2, hp: 30, ai: 'shield',   dmg: 3, homes: ['human','mossy'],  snd: 'clank',   drop: [[54, 1, 2]]}],
    ['02', 'Dreich Gnawer', {body: 'robe',  c: [0x1c1a1f, 'cloth'], move: 'walk',  spd: 3.6, hp: 16, ai: 'lunge',    dmg: 2, homes: ['alder'],  snd: 'shriek',  drop: [[320, 1, 2]]}],
    ['03', 'Govan Gearheid', {body: 'man',   c: [0x9aa3ab, 'metal'], move: 'walk',  spd: 2.0, hp: 20, ai: 'zap',      dmg: 2, homes: ['human','mossy','oak'],  snd: 'beep',    drop: [[118, 1, 3], [54, 0, 1]]}],
    ['04', 'Tangle Tam', {body: 'man',   c: [0x4f6a4a, 'weed'],  move: 'swim',  spd: 2.6, hp: 18, ai: 'drag',     dmg: 2, homes: ['ocean'], snd: 'gurgle',  drop: [[55, 1, 2]]}],
    ['05', 'Merry Mischanter', {body: 'robe',  c: [0x6c5d8a, 'cloth'], move: 'float', spd: 3.0, hp: 14, ai: 'blink',    dmg: 2, homes: ['oak','juniper','rowan'],  snd: 'cackle',  drop: [[321, 0, 1]]}],
    ['06', 'Cowl Creepie', {body: 'robe',  c: [0x2a2a30, 'cloth'], move: 'float', spd: 3.4, hp: 10, ai: 'orbit',    dmg: 2, homes: ['hawthorn','birch','rowan','yew'],  snd: 'whisper', drop: [[11, 1, 2]], group: 2}],
    ['07', 'Snaw Brute', {body: 'big',   c: [0xd8d6d0, 'fur'],   move: 'walk',  spd: 3.0, hp: 26, ai: 'charge',   dmg: 3, homes: ['mountain','snow'],  snd: 'growl',   drop: [[32, 1, 3]]}],
    ['08', 'Timmer Tiki', {body: 'big',   c: [0x7a5a3a, 'wood'],  move: 'walk',  spd: 2.4, hp: 26, ai: 'stomp',    dmg: 3, homes: ['yew','rowan','hawthorn'],  snd: 'drum',    drop: [[118, 1, 2], [123, 0, 1, 0.06]]}],
    ['09', 'Barrow Bandager', {body: 'man',   c: [0xcdbf9c, 'bandage'], move: 'walk', spd: 1.9, hp: 22, ai: 'slowgrab', dmg: 2, homes: ['cave'], snd: 'moan',    drop: [[32, 1, 2], [320, 0, 1]]}],
    ['10', 'Linen Ghaist', {body: 'sheet', c: [0xf2f2f2, 'cloth'], move: 'float', spd: 4.0, hp: 8,  ai: 'scare',    dmg: 1, homes: ['juniper','birch'],  snd: 'moan',    drop: [[32, 1, 2]], phase: 1}],
    ['11', 'Moss Hag Morag', {body: 'robe',  c: [0x2d3a2a, 'cloth'], move: 'walk',  spd: 2.2, hp: 16, ai: 'hex',      dmg: 2, homes: ['alder','shore'],  snd: 'cackle',  drop: [[118, 1, 2]]}],
    ['12', 'Admiral Skelp', {body: 'man',   c: [0x2b2b3a, 'cloth'], move: 'walk',  spd: 2.6, hp: 24, ai: 'parry',    dmg: 3, homes: ['beach'], snd: 'growl',   drop: [[171, 1, 3], [83, 0, 2]]}],
    ['13', 'Sneerin\' Swaddle', {body: 'man',   c: [0xd9cfb2, 'bandage'], move: 'walk', spd: 3.0, hp: 18, ai: 'leap',     dmg: 2, homes: ['cave'], snd: 'cackle',  drop: [[32, 1, 2], [171, 0, 1]]}],
    ['14', 'Lang Hat Lurker', {body: 'robe', c: [0x101014, 'cloth'], move: 'walk',  spd: 6.5, hp: 14, ai: 'stalk',    dmg: 3, homes: ['alder','pine'],  snd: 'whisper', drop: [[53, 1, 2]]}],
    ['15', 'Crag Gruff', {body: 'big',   c: [0x8c8a7e, 'skin'],  move: 'walk',  spd: 1.8, hp: 30, ai: 'rock',     dmg: 3, homes: ['mountain','pine'],  snd: 'growl',   drop: [[54, 1, 2]]}],
    ['16', 'Glower Orb', {body: 'orb',   c: [0x3a2a2a, 'skin'],  move: 'float', spd: 2.4, hp: 16, ai: 'beam',     dmg: 3, homes: ['cave'],  snd: 'zap',     drop: [[118, 1, 2]], hover: 2.2}],
    ['17', 'Anvil Heid', {body: 'big',   c: [0x4a4d55, 'metal'], move: 'walk',  spd: 2.0, hp: 28, ai: 'armour',   dmg: 3, homes: ['black'],  snd: 'clank',   drop: [[80, 1, 2]]}],
    ['18', 'Sludge Sooker', {body: 'blob',  c: [0x6f8a5a, 'slime'], move: 'hop',   spd: 2.6, hp: 14, ai: 'split',    dmg: 2, homes: ['shore'],  snd: 'gurgle',  drop: [[11, 0, 1]]}],
    ['19', 'Thistle Phantom', {body: 'robe',  c: [0x9a7ad8, 'wisp'],  move: 'float', spd: 2.8, hp: 16, ai: 'homing',   dmg: 2, homes: ['hawthorn','birch','blackthorn'],  snd: 'chime',   drop: [[321, 1, 1]], glow: 0x40206a, phase: 1}],
    ['20', 'Mist Moaner', {body: 'sheet', c: [0xd0d6dc, 'wisp'],  move: 'float', spd: 2.6, hp: 12, ai: 'haze',     dmg: 2, homes: ['yew','mossy','pine','beach'],  snd: 'whisper', drop: [[321, 0, 1]], phase: 1}],
    ['21', 'Pest Corbie', {body: 'man',   c: [0x5a5f58, 'metal'], move: 'walk',  spd: 2.4, hp: 24, ai: 'aura',     dmg: 2, homes: ['black','blackthorn'],  snd: 'clank',   drop: [[54, 1, 2], [320, 0, 1]]}],
    ['22', 'Thunner Cloudie', {body: 'cloud', c: [0xb8c4d8, 'wisp'],  move: 'float', spd: 2.2, hp: 18, ai: 'storm',    dmg: 3, homes: ['mountain','snow'],  snd: 'thunder', drop: [[118, 1, 3]], hover: 5, glow: 0x203050}],
    ['23', 'Glaikit Goggler', {body: 'orb',   c: [0x6a7a80, 'metal'], move: 'swim',  spd: 2.2, hp: 18, ai: 'bubble',   dmg: 2, homes: ['ocean'], snd: 'gurgle',  drop: [[55, 1, 2]]}],
    ['24', 'Skull Seer', {body: 'robe',  c: [0x5a3a2a, 'cloth'], move: 'walk',  spd: 2.2, hp: 20, ai: 'summon',   dmg: 2, homes: ['black','blackthorn'],  snd: 'drum',    drop: [[171, 1, 3]]}],
    ['25', 'Puddock Gob', {body: 'man',   c: [0x6a7a5a, 'skin'],  move: 'walk',  spd: 3.2, hp: 16, ai: 'hop',      dmg: 2, homes: ['shore','beach'], snd: 'croak',   drop: [[320, 1, 2]]}],
    ['26', 'Sunken Swabbies', {body: 'man',   c: [0x4a5a4a, 'cloth'], move: 'swim',  spd: 2.4, hp: 8,  ai: 'crew',     dmg: 2, homes: ['ocean'], snd: 'moan',    drop: [[320, 0, 1], [83, 0, 1]], group: 3}],
    ['27', 'Cleek Jack', {body: 'robe',  c: [0x9fb4bf, 'wisp'],  move: 'swim', spd: 2.6, hp: 16, ai: 'hook',     dmg: 2, homes: ['ocean'], snd: 'moan',    drop: [[54, 1, 1], [321, 0, 1]], phase: 1}],
    ['28', 'Comet Collie', {body: 'dog',   c: [0x2a3a6a, 'stars'], move: 'float', spd: 5.5, hp: 14, ai: 'circle',   dmg: 2, homes: ['oak','juniper','snow'],  snd: 'howl',    drop: [[171, 1, 2]], hover: 0.5, glow: 0x203a70}],
    ['29', 'Greetin\' Bairn', {body: 'sheet', c: [0xe6eef2, 'wisp'],  move: 'float', spd: 0,   hp: 12, ai: 'weep',     dmg: 2, homes: ['shore','beach'],  snd: 'shriek',  drop: [[321, 1, 1]], phase: 1}],
    ['30', 'Crackle Conger', {body: 'eel',   c: [0x2a4a3a, 'scales'], move: 'swim', spd: 3.2, hp: 14, ai: 'eel',    dmg: 2, homes: ['ocean'], snd: 'zap',     drop: [[118, 1, 2]], flat: 1}],
    ['31', 'Moonlit Selkie', {body: 'robe',  c: [0x8a96a0, 'fur'],    move: 'swim', spd: 2.4, hp: 12, ai: 'lure',   dmg: 2, homes: ['ocean'], snd: 'whisper', drop: [[32, 1, 2], [321, 0, 1]], phase: 1, flat: 1}],
    ['32', 'Wraith Jeelie', {body: 'blob',  c: [0xb080ff, 'wisp'],    move: 'swim', spd: 1.4, hp: 8,  ai: 'sting',  dmg: 1, homes: ['ocean'], snd: 'chime',   drop: [[321, 1, 1]], flat: 1, glow: 0x6030a0}],
    ['33', 'Deep Beastie', {body: 'big',   c: [0x3a5a48, 'scales'],   move: 'swim', spd: 2.8, hp: 30, ai: 'ram',    dmg: 3, homes: ['ocean'], snd: 'growl',   drop: [[171, 1, 3], [123, 0, 1]], flat: 1}],
    ['34', 'Drookit Kelpie', {body: 'dog',   c: [0x22343a, 'weed'],   move: 'swim', spd: 3.4, hp: 20, ai: 'snatch', dmg: 2, homes: ['ocean'], snd: 'howl',    drop: [[32, 1, 1], [55, 1, 2]], flat: 1}],
  ];
  const DEF = {}; for (const [id, name, o] of NMD) DEF['nm' + id] = Object.assign({id, name, kind: 'nm' + id}, o);
  // minions (not counted in the 29): bone shaman's skull wisps and the drip blob's droplets
  DEF.nmwisp = {id: '24', name: 'Skull Wisp', kind: 'nmwisp', body: 'orb', c: [0xe8e0c8, 'bone'], move: 'float', spd: 4, hp: 4, ai: 'chase', dmg: 2, snd: 'chime', drop: [], minion: 1, small: 0.45, phase: 1, hover: 1.2};
  DEF.nmdrop = {id: '18', name: 'Droplet', kind: 'nmdrop', body: 'blob', c: [0x6f8a5a, 'slime'], move: 'hop', spd: 3, hp: 4, ai: 'chase', dmg: 2, snd: 'gurgle', drop: [], minion: 1, small: 0.5};
  DEF.nm08.off = 1;   // v1.0.72: Timmer Tiki (the knocking totem) is switched off - code kept, never spawns
  U.DEF = DEF; U.LIST = NMD.map(d => 'nm' + d[0]);
  try { for (const k in DEF) MOB_HP[k] = DEF[k].hp; } catch (_) {}
  // ---- build: real models (v1.0.6) or, with NM_PLACEHOLDERS on, the old picture boards ----
  function build(def) {
    if (NM_PLACEHOLDERS || !MODELS[def.kind]) return buildPic(def);
    const mats = [], K = kit(mats), S = def.small || 1, g = new THREE.Group(), rig = new THREE.Group(); g.add(rig);
    const m = MODELS[def.kind](K, def), H = m.H || {};
    rig.add(m.root);
    if (def.move === 'swim' && !def.flat) { rig.position.y = 0.9; m.root.position.y -= 0.9; }   // swimmers pivot at the waist
    if (def.phase) for (const q of mats) if (!q.transparent) { q.transparent = true; q.opacity = 0.85; q.depthWrite = true; }
    const lod = []; g.traverse(o => { if (o.isMesh) { o.castShadow = !PH; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < 0.13) lod.push(o); } });
    g.scale.setScalar(S);
    const top = (m.top || 2) * S;
    return {g, rig, mats, legs: [], arms: [], speed: def.spd, hp: def.hp, maxHp: def.hp, hitY: top * 0.5, hitR: (m.r || 0.6) * S, tall: Math.max(1, Math.ceil(top)), hostile: true, topH: top,
      la: H.la || m.la, ra: H.ra || m.ra, ll: H.ll || m.ll, rl: H.rl || m.rl, head: H.head || m.head, body: H.body || m.body, legs4: m.legs4, manim: m.anim, lod, model: m};
  }
  // ---- cheap 3D bodies with the picture on the front ----
  function buildPic(def) {
    const mats = [], K = kit(mats), S = def.small || 1, c = def.c, g = new THREE.Group(), rig = K.grp(0, 0, 0, g);
    const t0 = pic(def.id), t = t0 && !t0.failed ? t0 : null, asp = ASP[def.id] || 0.9;
    const front = t ? (() => { const m = new THREE.MeshLambertMaterial({map: t, emissiveMap: t}); m.emissive.set(def.glow || 0x8a8a8a); m.userData.e0 = m.emissive.clone(); mats.push(m); return m; })() : K.face(def.kind, c[1], c[0], (q, n) => { F.glow(q, n, .32, .42, .07, '#ff4020'); F.glow(q, n, .68, .42, .07, '#ff4020'); F.teeth(q, n, .5, .72, .5, .14, 6); }, {em: def.glow});
    const side = K.M(c[0], c[1], {em: def.glow || 0x1c1c22}), ghost = def.phase ? 0.82 : 0;
    let P = {g, rig}, panelW = 0.82, top = 2;
    const panel = (w, cx, cy, cz, p) => { const h = w / asp, b = K.head(w, h, Math.min(0.5, w * 0.6), side, front, cx, cy + h / 2, cz, p); return h; };
    if (def.body === 'man' || def.body === 'big') { const big = def.body === 'big';
      const H = humanoid(K, {legs: [c[0], c[1]], body: [c[0], c[1]], bw: big ? 0.9 : 0.58, bh: big ? 0.9 : 0.72, bd: big ? 0.5 : 0.32, legH: big ? 0.8 : 0.72, armL: big ? 1.0 : 0.7, aw: big ? 0.3 : 0.2});
      rig.add(H.rig); Object.assign(P, H, {g, rig});
      const hh = panel(big ? 1.0 : 0.82, 0, 0, 0.02, P.head); top = P.top + hh; }
    else if (def.body === 'robe') { const H = humanoid(K, {noLegs: 1, robe: [c[0], c[1]], legs: [c[0], c[1]], body: [c[0], c[1]], bw: 0.6, bh: 0.6, bd: 0.34, robeH: 1.0, robeY: 0.05, armL: 0.8, aw: 0.18});
      rig.add(H.rig); Object.assign(P, H, {g, rig}); const hh = panel(0.86, 0, 0, 0.02, P.head); top = P.top + hh; }
    else if (def.body === 'sheet') { const sh = K.cyl(0.42, 0.62, 1.3, side, 0, 0.75, 0, rig, 10, true); const hd = K.sph(0.44, side, 0, 1.45, 0, rig); P.head = K.grp(0, 1.05, 0.28, rig); const hh = panel(0.8, 0, 0, 0.1, P.head); top = 1.1 + hh; P.body = rig; }
    else if (def.body === 'orb' || def.body === 'blob' || def.body === 'cloud') { const r = def.body === 'cloud' ? 0.9 : 0.62; const core = K.sph(r, side, 0, r, 0, rig, def.body === 'blob' ? 1.1 : def.body === 'cloud' ? 1.5 : 1, def.body === 'blob' ? 0.85 : 0.8, 1);
      if (def.body === 'cloud') { K.sph(r * 0.7, side, -r * 1.1, r * 1.1, 0, rig); K.sph(r * 0.7, side, r * 1.1, r * 1.05, 0, rig); for (let i = 0; i < 3; i++) { const b = K.box(0.08, 0.7, 0.08, K.M(0xfff2a0, null, {basic: 1}), -0.5 + i * 0.5, -0.1, 0.2, rig); b.rotation.z = 0.4 * (i - 1); } }
      if (def.body === 'blob') for (let i = 0; i < 4; i++) K.cone(0.1, 0.35, side, -0.4 + i * 0.27, 0.15, 0.3, rig).rotation.x = Math.PI;
      P.head = K.grp(0, r * 0.45, r * 0.78, rig); const hh = panel(r * 1.4, 0, 0, 0, P.head); top = r * 2; P.body = rig; }
    else if (def.body === 'dog') { const body = K.box(0.5, 0.45, 1.1, side, 0, 0.75, 0, rig); P.legs4 = [];
      for (const [x, z] of [[-.18, .4], [.18, .4], [-.18, -.4], [.18, -.4]]) { const L = K.grp(x, 0.55, z, rig); K.box(0.14, 0.55, 0.14, side, 0, -0.27, 0, L); P.legs4.push(L); }
      const tail = K.box(0.1, 0.1, 0.5, side, 0, 0.95, -0.75, rig); tail.rotation.x = -0.6;
      P.head = K.grp(0, 0.75, 0.6, rig); const hh = panel(0.72, 0, 0, 0.1, P.head); top = 0.75 + hh; P.body = rig; }
    if (def.body === 'man' && /Diver/.test(def.name)) { /* brass dive helmet ring behind the picture */ K.cyl(0.5, 0.5, 0.15, K.M(0xb08a3a, 'metal'), 0, 0.05, 0, P.head); }
    if (ghost) for (const m of mats) { m.transparent = true; m.opacity = ghost; m.depthWrite = false; }
    g.traverse(o => { if (o.isMesh) { o.castShadow = !PH; } });
    g.scale.setScalar(S);
    return Object.assign(P, {g, rig, mats, legs: [], arms: [], speed: def.spd, hp: def.hp, maxHp: def.hp, hitY: top * S * 0.5, hitR: (def.body === 'big' || def.body === 'cloud' ? 0.9 : 0.6) * S, tall: Math.max(1, Math.ceil(top * S)), hostile: true, topH: top * S});
  }
  U.build = build;
  // ===== v1.0.6: real procedural HD models for the 29 (multi-mesh, HD canvas textures, glowing eyes, per-mob animation) =====
  const MODELS = {};
  const glow = (K, col, op) => K.M(col, null, {basic: 1, op});
  function eyes(K, p, y, z, sep, r, col, o) { o = o || {}; const m = glow(K, col); const out = [];
    for (const s of [-1, 1]) { const e = K.sph(r, m, s * sep, y, z, p, o.sx || 1, o.sy || 1, o.sz || 0.5, 8); out.push(e); if (o.halo && !PH) { const h = K.sph(r * 1.9, glow(K, col, 0.22), s * sep, y, z - 0.005, p, 1, 1, 0.2, 8); out.push(h); } } return out; }
  function strands(K, p, mat, n, o) { const L = []; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + (o.a0 || 0), rr = o.r || 0.3, len = (o.len || 0.6) * (0.7 + 0.6 * ((i * 37 % 11) / 11));
      const piv = K.grp(Math.sin(a) * rr * (o.sx || 1), o.y || 0, Math.cos(a) * rr * (o.sz || 1), p); piv.rotation.y = a;
      K.box(o.w || 0.08, len, 0.02, mat, 0, -len / 2, 0, piv); piv.rotation.x = o.tilt || 0.15; piv.userData.ph = i * 1.7; L.push(piv); } return L; }
  function claws(K, hand, mat, n, len) { for (let i = 0; i < n; i++) { const c = K.cone(0.035, len || 0.2, mat, (i - (n - 1) / 2) * 0.06, -0.08, 0.05, hand, 5); c.rotation.x = Math.PI * 0.85; } }
  function blade(K, hand, len, mat, hilt) { const g = K.grp(0, -0.02, 0.06, hand); g.rotation.x = -Math.PI / 2; K.box(0.06, len, 0.015, mat, 0, len / 2 + 0.08, 0, g); K.box(0.22, 0.04, 0.06, hilt, 0, 0.08, 0, g); K.box(0.05, 0.14, 0.05, hilt, 0, 0.0, 0, g); return g; }
  function man(K, o) { const H = humanoid(K, o); return H; }
  const sway = (L, t, amp, sp) => { if (L) for (const s of L) s.rotation.z = Math.sin(t * (sp || 2) + s.userData.ph) * (amp || 0.15); };
  // face painters
  const FACE = {
    ghoul(g, n) { F.rect(g, n, 0, 0, 1, .22, '#2a1d18'); F.eye(g, n, .32, .42, .12, '#fffbe8', '#111'); F.eye(g, n, .68, .42, .12, '#fffbe8', '#111'); F.brow(g, n, .18, .27, .45, .33, .05); F.brow(g, n, .82, .27, .55, .33, .05);
      F.teeth(g, n, .5, .76, .5, .14, 7, '#e8e0c0'); F.brow(g, n, .45, .5, .5, .62, .03, 'rgba(60,30,20,.6)'); for (let i = 0; i < 6; i++) F.brow(g, n, .1 + i * .16, .9, .15 + i * .16, .99, .02, 'rgba(0,0,0,.3)'); },
    clown(g, n) { F.rect(g, n, 0, 0, 1, 1, '#f1ece4'); F.hole(g, n, .3, .4, .1, .07, '#1a1a2a'); F.hole(g, n, .7, .4, .1, .07, '#1a1a2a'); F.eye(g, n, .3, .41, .045, '#fff6a0'); F.eye(g, n, .7, .41, .045, '#fff6a0');
      F.brow(g, n, .15, .22, .42, .32, .05, '#2a1030'); F.brow(g, n, .85, .22, .58, .32, .05, '#2a1030'); g.strokeStyle = '#b01828'; g.lineWidth = n * .06; g.beginPath(); g.arc(n * .5, n * .55, n * .3, .2, Math.PI - .2); g.stroke(); F.teeth(g, n, .5, .8, .36, .07, 8); },
    tiki(g, n) { g.fillStyle = '#3a2410'; for (const [x, y] of [[.3, .36], [.7, .36]]) { g.beginPath(); g.ellipse(x * n, y * n, .14 * n, .1 * n, 0, 0, 7); g.fill(); } F.eye(g, n, .3, .36, .06, '#f8d040', '#300'); F.eye(g, n, .7, .36, .06, '#f8d040', '#300');
      F.rect(g, n, .44, .4, .12, .22, '#5a3818'); F.rect(g, n, .15, .66, .7, .24, '#2a1608'); for (let i = 0; i < 7; i++) { F.rect(g, n, .17 + i * .095, .66, .07, .1, '#efe2c0'); F.rect(g, n, .17 + i * .095, .8, .07, .1, '#efe2c0'); }
      for (let i = 0; i < 4; i++) F.brow(g, n, .05, .15 + i * .05, .95, .15 + i * .05, .015, 'rgba(30,15,5,.5)'); },
    mummy(g, n) { F.hole(g, n, .34, .42, .08, .05, '#140c06'); F.glow(g, n, .66, .42, .05, '#ffd040'); F.hole(g, n, .5, .72, .16, .05, '#140c06'); },
    grin(g, n) { F.eye(g, n, .32, .38, .09, '#ffe680', '#401000'); F.eye(g, n, .68, .38, .09, '#ffe680', '#401000'); F.teeth(g, n, .5, .7, .74, .22, 10, '#f5ecd0'); },
    crone(g, n) { F.rect(g, n, 0, 0, 1, 1, '#9aa080'); F.glow(g, n, .32, .4, .05, '#9cff40'); F.glow(g, n, .68, .4, .05, '#9cff40'); F.brow(g, n, .15, .28, .42, .34, .05, '#ddd'); F.brow(g, n, .85, .28, .58, .34, .05, '#ddd');
      g.strokeStyle = '#2a1a10'; g.lineWidth = n * .03; g.beginPath(); g.arc(n * .5, n * .62, n * .22, .3, Math.PI - .3); g.stroke(); F.rect(g, n, .38, .72, .05, .08, '#e8e0c0'); F.rect(g, n, .58, .72, .05, .08, '#e8e0c0'); for (let i = 0; i < 9; i++) F.brow(g, n, Math.random(), Math.random(), Math.random(), Math.random(), .006, 'rgba(40,40,20,.4)'); },
    skull(g, n) { F.rect(g, n, 0, 0, 1, 1, '#e6dcc0'); F.hole(g, n, .3, .42, .13, .12); F.hole(g, n, .7, .42, .13, .12); F.glow(g, n, .3, .43, .04, '#ff3020'); F.glow(g, n, .7, .43, .04, '#ff3020');
      g.fillStyle = '#0a0606'; g.beginPath(); g.moveTo(n * .5, n * .55); g.lineTo(n * .44, n * .66); g.lineTo(n * .56, n * .66); g.fill(); F.teeth(g, n, .5, .82, .5, .12, 7, '#f0e8d0'); },
    shaman(g, n) { F.rect(g, n, 0, 0, 1, 1, '#ece2c8'); F.hole(g, n, .3, .4, .14, .14); F.hole(g, n, .7, .4, .14, .14); F.glow(g, n, .3, .41, .05, '#60ff70'); F.glow(g, n, .7, .41, .05, '#60ff70');
      g.strokeStyle = '#a02010'; g.lineWidth = n * .03; for (const x of [.15, .85]) { g.beginPath(); g.moveTo(x * n, .55 * n); g.lineTo(x * n, .8 * n); g.stroke(); } F.teeth(g, n, .5, .78, .44, .14, 6); },
    troll(g, n) { F.eye(g, n, .32, .38, .07, '#ffcc40', '#300'); F.eye(g, n, .68, .38, .07, '#ffcc40', '#300'); F.brow(g, n, .15, .28, .45, .34, .07, '#ddd'); F.brow(g, n, .85, .28, .55, .34, .07, '#ddd'); F.hole(g, n, .5, .74, .25, .08, '#200c08'); },
    iron(g, n) { F.rect(g, n, .14, .36, .3, .06, '#050505'); F.rect(g, n, .56, .36, .3, .06, '#050505'); F.glow(g, n, .3, .39, .035, '#ff5020'); F.glow(g, n, .7, .39, .035, '#ff5020'); for (let i = 0; i < 6; i++) F.rect(g, n, .22 + i * .1, .62, .04, .22, '#0a0a0a'); },
    gowk(g, n) { F.hole(g, n, .5, .74, .34, .12, '#2a0808'); F.rect(g, n, .38, .64, .06, .05, '#f0f0d0'); F.rect(g, n, .56, .64, .06, .05, '#f0f0d0'); F.rect(g, n, .45, .84, .1, .04, '#c06060'); },
    zombie(g, n) { F.glow(g, n, .32, .42, .05, '#ff3020'); F.glow(g, n, .68, .42, .05, '#ff3020'); F.hole(g, n, .5, .72, .2, .09, '#1a0a06'); F.teeth(g, n, .5, .72, .3, .1, 5, '#d8d0a0'); F.rect(g, n, .6, .2, .2, .06, 'rgba(40,20,10,.6)'); },
    sailor(g, n) { F.hole(g, n, .32, .42, .09, .08, '#0a1a24'); F.hole(g, n, .68, .42, .09, .08, '#0a1a24'); F.glow(g, n, .32, .42, .04, '#b0f0ff'); F.glow(g, n, .68, .42, .04, '#b0f0ff'); },
    girl(g, n) { F.rect(g, n, 0, 0, 1, 1, '#f2f2ee'); for (let i = 0; i < 30; i++) F.brow(g, n, i / 30, 0, i / 30 + (Math.random() - .5) * .05, 1, .02, 'rgba(200,205,210,.7)'); F.glow(g, n, .62, .5, .03, '#a0e0ff'); },
    hatman(g, n) { F.rect(g, n, 0, 0, 1, 1, '#08080a'); F.glow(g, n, .34, .45, .05, '#ffe040'); F.glow(g, n, .66, .45, .05, '#ffe040'); },
    void(g, n) { F.rect(g, n, 0, 0, 1, 1, '#050507'); F.glow(g, n, .34, .5, .06, '#e8f0ff'); F.glow(g, n, .66, .5, .06, '#e8f0ff'); },
    shade(g, n) { F.rect(g, n, 0, 0, 1, 1, '#a080e0'); F.brow(g, n, .15, .3, .45, .4, .06, '#301050'); F.brow(g, n, .85, .3, .55, .4, .06, '#301050'); F.eye(g, n, .32, .46, .07, '#fff', '#401070'); F.eye(g, n, .68, .46, .07, '#fff', '#401070'); F.teeth(g, n, .5, .76, .4, .12, 6); },
    haar(g, n) { g.clearRect(0, 0, n, n); F.hole(g, n, .32, .42, .1, .14, 'rgba(20,24,30,.85)'); F.hole(g, n, .68, .42, .1, .14, 'rgba(20,24,30,.85)'); F.hole(g, n, .5, .76, .1, .14, 'rgba(20,24,30,.75)'); },
    storm(g, n) { F.brow(g, n, .15, .3, .45, .42, .07, '#202838'); F.brow(g, n, .85, .3, .55, .42, .07, '#202838'); F.glow(g, n, .32, .48, .06, '#c0f0ff'); F.glow(g, n, .68, .48, .06, '#c0f0ff'); g.strokeStyle = '#202838'; g.lineWidth = n * .04; g.beginPath(); g.moveTo(n * .3, n * .76); for (let i = 1; i <= 6; i++) g.lineTo(n * (.3 + i * .066), n * (i % 2 ? .7 : .78)); g.stroke(); },
    sheet(g, n) { F.hole(g, n, .34, .4, .09, .13); F.hole(g, n, .66, .4, .09, .13); F.hole(g, n, .5, .7, .08, .1); },
    dog(g, n) { F.glow(g, n, .3, .36, .06, '#80e0ff'); F.glow(g, n, .7, .36, .06, '#80e0ff'); F.hole(g, n, .5, .7, .14, .09, '#101020'); },
    robot(g, n) { F.rect(g, n, .1, .1, .8, .8, 'rgba(0,0,0,.25)'); for (let i = 0; i < 5; i++) F.rect(g, n, .2 + i * .13, .7, .08, .1, i % 2 ? '#ff4030' : '#40ff80'); F.rect(g, n, .3, .25, .4, .3, '#203040'); F.glow(g, n, .5, .4, .06, '#80f0ff'); },
  };
  U.FACE = FACE;
  const hd = (K, key, pat, base, w, h, d, p, y, z, o) => K.head(w, h, d, K.M(base, pat, o), K.face(key, pat, base, FACE[key], o), 0, y, z || 0, p);
  // ---- the 29 models. Each returns {root, parts..., top, r, anim(a, dt, s)} ; s = {mv, atk, t, d} ----
  const RR = Math.PI;
  MODELS.nm01 = K => { // Clank Warden: round domed helm with slits, plate armour, kite shield + mace
    const steel = 0x9aa2ab, H = man(K, {legs: [steel, 'metal'], body: [steel, 'metal'], boots: 0x3a3a40, bw: 0.62, bh: 0.76, bd: 0.36, aw: 0.22});
    const mS = K.M(steel, 'metal'), dark = K.M(0x2a2c30, 'metal');
    const helm = K.sph(0.34, mS, 0, 0.3, 0, H.head, 1, 1.05, 1); K.cyl(0.36, 0.36, 0.06, dark, 0, 0.12, 0, H.head);
    for (const x of [-0.12, 0.12]) K.box(0.05, 0.2, 0.05, glow(K, 0x101010), x, 0.32, 0.31, H.head); K.box(0.26, 0.05, 0.05, glow(K, 0x101010), 0, 0.36, 0.31, H.head);
    eyes(K, H.head, 0.33, 0.27, 0.12, 0.025, 0xff3a20);
    K.cone(0.05, 0.3, K.M(0xa02020, 'cloth'), 0, 0.7, -0.05, H.head).rotation.x = -0.4;
    for (const s of [-1, 1]) K.sph(0.2, mS, s * 0.36, 0.72, 0, H.body, 1, 0.7, 1.1);
    K.box(0.66, 0.1, 0.4, K.M(0x4a3020, 'leather'), 0, 0.06, 0, H.body);
    const sh = K.grp(-0.05, -0.35, 0.14, H.la); const sm = K.cyl(0.34, 0.34, 0.06, K.M(0x6a4a2a, 'wood'), 0, 0, 0, sh, 16); sm.rotation.x = RR / 2; K.cyl(0.36, 0.36, 0.04, dark, 0, 0, -0.01, sh, 16, true).rotation.x = RR / 2; K.sph(0.08, mS, 0, 0, 0.05, sh);
    const mace = K.grp(0, -0.68, 0.05, H.ra); mace.rotation.x = -RR / 2; K.cyl(0.03, 0.03, 0.6, K.M(0x4a3020, 'wood'), 0, 0.3, 0, mace); const hd0 = K.sph(0.1, dark, 0, 0.62, 0, mace); for (let i = 0; i < 6; i++) { const c = K.cone(0.03, 0.1, mS, 0, 0.62, 0, mace, 4); c.rotation.z = i * 1.05; c.translateY(0.11); }
    return {root: H.rig, H, top: H.top + 0.7, r: 0.6, anim(a, dt, s) { H.la.rotation.x = -0.9 + (s.atk ? -0.2 : 0); H.la.rotation.z = 0.25; if (s.atk) H.ra.rotation.x = -2.4 + s.atk * 5; } }; };
  MODELS.nm02 = K => { // Gloam Ghoul: black cloak, wild white eyes, shock of hair, long clawed hands
    const blk = 0x1a181d, H = man(K, {noLegs: 1, robe: [blk, 'cloth'], legs: [blk, 'cloth'], body: [blk, 'cloth'], arm: [0x2a272e, 'cloth'], hand: [0xb4ab96, 'skin'], bw: 0.58, bh: 0.62, bd: 0.32, robeH: 1.0, armL: 0.9, aw: 0.17});
    hd(K, 'ghoul', 'skin', 0xbdb39b, 0.46, 0.52, 0.44, H.head, 0.28, 0);
    const hair = K.M(0x3a2a20, 'fur'); K.box(0.52, 0.16, 0.5, hair, 0, 0.58, -0.02, H.head); for (const s of [-1, 1]) K.box(0.08, 0.36, 0.42, hair, s * 0.26, 0.36, -0.04, H.head);
    const cloak = K.grp(0, 0.62, -0.17, H.body); const cm = K.M(0x111014, 'cloth', {ds: 1}); const cp = K.box(0.9, 1.5, 0.03, cm, 0, -0.72, 0, cloak); cloak.rotation.x = 0.1;
    K.box(0.7, 0.16, 0.36, cm, 0, 0.62, 0, H.body);
    for (const A of [H.la, H.ra]) claws(K, A.hand, K.M(0x2a2018, 'bone'), 4, 0.22);
    return {root: H.rig, H, top: H.top + 0.6, r: 0.55, anim(a, dt, s) { cloak.rotation.x = 0.15 + (s.mv ? 0.35 + Math.sin(s.t * 9) * 0.12 : Math.sin(s.t * 1.5) * 0.05); H.la.rotation.x = -1.2 + Math.sin(s.t * 3) * 0.2; H.ra.rotation.x = -1.2 - Math.cos(s.t * 3) * 0.2 - s.atk * 3; H.la.rotation.z = 0.3; H.ra.rotation.z = -0.3; } }; };
  MODELS.nm03 = K => { // Domeskull Unit: barrel steel body, glass dome with a skull inside, antenna, claw arms
    const g = K.grp(0, 0, 0), mS = K.M(0xa8b0b8, 'metal'), dark = K.M(0x30343a, 'metal'), red = K.M(0x9a2a20, 'metal');
    const legs = []; for (const s of [-1, 1]) { const L = K.grp(s * 0.22, 0.55, 0, g); K.box(0.2, 0.5, 0.24, dark, 0, -0.27, 0, L); K.box(0.28, 0.12, 0.38, mS, 0, -0.5, 0.04, L); legs.push(L); }
    const body = K.grp(0, 0.55, 0, g); K.cyl(0.42, 0.36, 0.8, mS, 0, 0.4, 0, body, 14); K.cyl(0.44, 0.44, 0.08, red, 0, 0.55, 0, body, 14); K.cyl(0.44, 0.44, 0.08, red, 0, 0.12, 0, body, 14);
    const pan = K.box(0.36, 0.22, 0.05, K.face('robot', 'metal', 0x606870, FACE.robot), 0, 0.33, 0.38, body);
    const head = K.grp(0, 0.82, 0, body); K.cyl(0.3, 0.36, 0.1, dark, 0, 0.04, 0, head, 14);
    const sk = K.grp(0, 0.28, 0, head); hd(K, 'skull', 'bone', 0xe6dcc0, 0.3, 0.3, 0.28, sk, 0, 0);
    const dome = K.sph(0.36, K.M(0xa0e0ff, null, {op: 0.28}), 0, 0.3, 0, head, 1, 1, 1, PH ? 12 : 18);
    const ant = K.grp(0.2, 0.55, 0, head); K.cyl(0.015, 0.015, 0.35, dark, 0, 0.17, 0, ant, 5); const bulb = K.sph(0.05, glow(K, 0xff3020), 0, 0.37, 0, ant, 1, 1, 1, 8);
    const arms = []; for (const s of [-1, 1]) { const A = K.grp(s * 0.5, 0.65, 0, body); K.sph(0.11, red, 0, 0, 0, A); K.box(0.12, 0.5, 0.12, mS, 0, -0.28, 0, A); const c = K.grp(0, -0.55, 0, A); for (const t of [-1, 1]) { const f = K.box(0.04, 0.16, 0.12, dark, t * 0.05, -0.06, 0, c); f.rotation.z = t * 0.3; } arms.push(A); }
    return {root: g, head, ll: legs[0], rl: legs[1], la: arms[0], ra: arms[1], body, top: 2.0, r: 0.6, anim(a, dt, s) { head.rotation.y = Math.sin(s.t * 0.8) * 0.4; bulb.material.color.setHex((s.t * 2 | 0) % 2 ? 0xff3020 : 0x401010); sk.position.y = 0.28 + Math.sin(s.t * 3) * 0.02; if (s.atk) arms[1].rotation.x = -1.5; } }; };
  MODELS.nm04 = K => { // Kelp Diver: brass dive helmet with 3 portholes, canvas suit draped in kelp, lead boots, air hose
    const can = 0x7a6c50, H = man(K, {legs: [can, 'cloth'], body: [can, 'cloth'], boots: 0x34302a, bw: 0.62, bh: 0.74, bd: 0.4, aw: 0.24});
    const brass = K.M(0xb08a3a, 'metal'), glass = K.M(0x2a5a50, null, {em: 0x0a3a30});
    const helm = K.sph(0.36, brass, 0, 0.3, 0, H.head, 1, 1.05, 1); K.cyl(0.4, 0.42, 0.12, brass, 0, 0.02, 0, H.head, 14);
    const port = (x, y, z, ry) => { const q = K.grp(x, y, z, H.head); q.rotation.y = ry; const r = K.cyl(0.11, 0.11, 0.06, brass, 0, 0, 0, q, 12); r.rotation.x = RR / 2; const gl = K.cyl(0.085, 0.085, 0.07, glass, 0, 0, 0.005, q, 12); gl.rotation.x = RR / 2; for (const t of [-1, 1]) K.box(0.012, 0.18, 0.012, brass, t * 0.03, 0, 0.04, q); };
    port(0, 0.3, 0.33, 0); port(-0.32, 0.3, 0.05, -RR / 2); port(0.32, 0.3, 0.05, RR / 2);
    eyes(K, H.head, 0.3, 0.33, 0.04, 0.025, 0x80ffd0);
    const hose = K.grp(0, 0.35, -0.3, H.head); for (let i = 0; i < 4; i++) K.cyl(0.05, 0.05, 0.25, K.M(0x3a3a34, 'leather'), 0, -i * 0.2, -i * 0.06, hose, 6).rotation.x = 0.3;
    const kelp = K.M(0x3f6a2e, 'weed', {ds: 1}); const S1 = strands(K, H.body, kelp, PH ? 6 : 10, {y: 0.75, r: 0.33, len: 0.9, w: 0.1}); const S2 = strands(K, H.head, kelp, PH ? 4 : 7, {y: 0.5, r: 0.3, len: 0.5, w: 0.08, tilt: 0.4});
    return {root: H.rig, H, top: H.top + 0.7, r: 0.6, anim(a, dt, s) { sway(S1, s.t, 0.25, 1.5); sway(S2, s.t, 0.3, 1.8); } }; };
  MODELS.nm05 = K => { // Gurnin' Jester: floating clown phantom, white face, red nose, ruff, two-bell cap
    const pur = 0x5a3a7a, H = man(K, {noLegs: 1, robe: [pur, 'cloth'], legs: [pur, 'cloth'], body: [0x7a4a9a, 'cloth'], hand: [0xf0f0f0, 'cloth'], bw: 0.6, bh: 0.62, bd: 0.34, robeH: 0.9, robeY: 0.1, armL: 0.75, aw: 0.18});
    hd(K, 'clown', 'skin', 0xf1ece4, 0.5, 0.52, 0.46, H.head, 0.3, 0, {em: 0x202020}); K.sph(0.07, K.M(0xd01020, null, {em: 0x400000}), 0, 0.28, 0.25, H.head);
    const ruff = K.M(0xf4f0e6, 'cloth'); for (let i = 0; i < (PH ? 8 : 12); i++) { const c = K.cone(0.09, 0.22, ruff, 0, 0.0, 0, H.head, 5); const an = i / (PH ? 8 : 12) * 6.283; c.position.set(Math.sin(an) * 0.3, 0.02, Math.cos(an) * 0.3); c.rotation.set(Math.cos(an) * 1.5, 0, -Math.sin(an) * 1.5); }
    const bells = []; for (const s of [-1, 1]) { const q = K.grp(s * 0.12, 0.55, 0, H.head); q.rotation.z = -s * 0.9; K.cone(0.13, 0.5, K.M(s < 0 ? 0xc02030 : 0x2040a0, 'cloth'), 0, 0.25, 0, q, 8); K.sph(0.06, K.M(0xe0c040, 'metal', {em: 0x302000}), 0, 0.52, 0, q); bells.push(q); }
    return {root: H.rig, H, top: H.top + 0.9, r: 0.55, anim(a, dt, s) { bells.forEach((b, i) => b.rotation.z = (i ? -1 : 1) * (0.9 + Math.sin(s.t * 4 + i) * 0.15)); H.head.rotation.z = Math.sin(s.t * 1.7) * 0.15; if (s.atk) { H.ra.rotation.x = -2 + s.atk * 4; } } }; };
  MODELS.nm06 = K => { // Hooded Bodach: tall peaked hood, a void face with two white eyes, long hooked claws
    const c = 0x26262c, H = man(K, {noLegs: 1, robe: [c, 'cloth'], legs: [c, 'cloth'], body: [c, 'cloth'], hand: [0x8a8070, 'bone'], bw: 0.58, bh: 0.7, bd: 0.34, robeH: 1.1, armL: 0.95, aw: 0.16});
    hd(K, 'void', 'cloth', 0x050507, 0.42, 0.46, 0.4, H.head, 0.26, 0.02);
    const hood = K.M(0x2c2c34, 'cloth', {ds: 1}); K.box(0.56, 0.6, 0.52, hood, 0, 0.3, -0.04, H.head).scale.set(1, 1, 1); K.cone(0.28, 0.5, hood, 0, 0.78, -0.12, H.head, 4).rotation.x = -0.35;
    for (const A of [H.la, H.ra]) claws(K, A.hand, K.M(0x1a1410, 'bone'), 3, 0.32);
    const tail = strands(K, H.rig, K.M(c, 'cloth', {ds: 1}), PH ? 4 : 7, {y: 0.15, r: 0.36, len: 0.4, w: 0.18, tilt: 0.1});
    return {root: H.rig, H, top: H.top + 0.9, r: 0.5, anim(a, dt, s) { sway(tail, s.t, 0.3, 3); H.la.rotation.x = -0.8 + Math.sin(s.t * 2.5) * 0.4; H.ra.rotation.x = -0.8 - Math.sin(s.t * 2.5) * 0.4 - s.atk * 3; H.head.rotation.y = Math.sin(s.t * 0.7) * 0.4; } }; };
  MODELS.nm07 = K => { // Corrie Yeti: huge shaggy white beast, dark face, round eyes, fangs, long knuckle-walking arms
    const fur = 0xe4e2dc, H = man(K, {legs: [fur, 'fur'], body: [fur, 'fur'], hand: [0x6a6a70, 'skin'], bw: 1.0, bh: 0.95, bd: 0.62, legH: 0.75, armL: 1.15, aw: 0.32, hunch: 0.25});
    const head = K.grp(0, 0.05, 0.12, H.head); K.box(0.66, 0.6, 0.6, K.M(fur, 'fur'), 0, 0.32, 0, head);
    const face = K.box(0.5, 0.42, 0.06, K.M(0x4a4a56, 'skin'), 0, 0.3, 0.3, head);
    eyes(K, head, 0.38, 0.34, 0.12, 0.07, 0xffffff, {halo: 1}); eyes(K, head, 0.38, 0.37, 0.12, 0.035, 0x101010);
    const jaw = K.grp(0, 0.16, 0.3, head); K.box(0.4, 0.1, 0.12, K.M(0x3a1010, 'skin'), 0, -0.05, 0, jaw); for (const x of [-0.13, 0.13]) K.cone(0.04, 0.16, K.M(0xf4f0e0, 'bone'), x, -0.12, 0.05, jaw, 5).rotation.x = RR;
    const shag = strands(K, H.body, K.M(0xd8d6d0, 'fur', {ds: 1}), PH ? 6 : 12, {y: 0.2, r: 0.5, sz: 0.65, len: 0.4, w: 0.18, tilt: 0.2});
    return {root: H.rig, H, top: 2.9, r: 0.95, anim(a, dt, s) { jaw.rotation.x = s.atk ? 0.6 : 0.1 + Math.sin(s.t * 2) * 0.08; sway(shag, s.t, 0.12, 4);
        if (a.chg > 0) { H.la.rotation.x = H.ra.rotation.x = -0.4; H.body.rotation.x = 0.6; } else if (a.cd2 < 0.9 && a.cd2 > 0) { H.la.rotation.x = -2.2 + Math.sin(s.t * 18) * 0.5; H.ra.rotation.x = -2.2 - Math.sin(s.t * 18) * 0.5; } else H.body.rotation.x = 0.25; } }; };
  MODELS.nm08 = K => { // Totem Thumper: carved yew-wood brute, tall tiki mask with a glowing gem headband, grass skirt
    const wood = 0x8a6038, H = man(K, {legs: [0x6a4a30, 'skin'], body: [0x7a5838, 'skin'], bw: 0.95, bh: 0.85, bd: 0.55, legH: 0.7, armL: 0.95, aw: 0.3});
    hd(K, 'tiki', 'wood', wood, 0.75, 0.95, 0.4, H.head, 0.45, 0.08);
    K.box(0.8, 0.1, 0.46, K.M(0x2a6a40, 'cloth'), 0, 0.72, 0.08, H.head); const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), K.M(0xff2040, null, {em: 0x801020})); gem.position.set(0, 0.72, 0.33); H.head.add(gem);
    for (let i = 0; i < 5; i++) { const f = K.cone(0.06, 0.4, K.M([0xd04020, 0xe0c030, 0x30a050][i % 3], 'cloth'), -0.3 + i * 0.15, 1.05, 0.05, H.head, 4); f.rotation.z = (i - 2) * 0.2; }
    const skirt = strands(K, H.body, K.M(0xa09040, 'weed', {ds: 1}), PH ? 8 : 14, {y: 0.08, r: 0.5, sz: 0.62, len: 0.55, w: 0.12, tilt: 0.25});
    return {root: H.rig, H, top: 3.1, r: 0.9, anim(a, dt, s) { gem.rotation.y += dt * 2; sway(skirt, s.t, 0.2, 5); if (a.slam) { H.la.rotation.x = H.ra.rotation.x = -2.8; } } }; };
  MODELS.nm09 = K => { // Cairn Mummy: bandaged from head to toe, one glowing eye, trailing wraps
    const b = 0xcdbf9c, H = man(K, {legs: [b, 'bandage'], body: [b, 'bandage'], bw: 0.56, bh: 0.74, bd: 0.32});
    hd(K, 'mummy', 'bandage', b, 0.48, 0.5, 0.46, H.head, 0.27, 0); eyes(K, H.head, 0.29, 0.24, 0.0, 0, 0xffd040);
    const wraps = K.M(0xc0b08a, 'bandage', {ds: 1}); const W1 = strands(K, H.la, wraps, 2, {y: -0.5, r: 0.06, len: 0.5, w: 0.06}); const W2 = strands(K, H.body, wraps, PH ? 3 : 5, {y: 0.1, r: 0.3, sz: 0.6, len: 0.5, w: 0.07});
    return {root: H.rig, H, top: H.top + 0.5, r: 0.55, anim(a, dt, s) { sway(W1, s.t, 0.4, 3); sway(W2, s.t, 0.3, 2.5); H.head.rotation.z = 0.2 + Math.sin(s.t) * 0.05; } }; };
  MODELS.nm10 = K => { // Bedsheet Bogle: a wavy lathe-shaped sheet with dark eye holes, gently glowing
    const g = K.grp(0, 0, 0), m = K.M(0xf4f4f0, 'cloth', {em: 0x303438, ds: 1}); const pts = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(i === 12 ? 0.001 : 0.62 - t * 0.12 - Math.pow(Math.max(0, t - 0.6) / 0.4, 2) * 0.48, t * 1.7)); }
    const sheet = new THREE.Mesh(new THREE.LatheGeometry(pts, PH ? 12 : 20), m); g.add(sheet);
    const pos = sheet.geometry.attributes.position; const base = pos.array.slice(); sheet.userData.base = base;
    const face = K.grp(0, 1.25, 0.46, g); const fm = K.face('sheet', 'cloth', 0xf4f4f0, FACE.sheet, {em: 0x303438}); fm.transparent = true; const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), fm); face.add(fp); face.rotation.x = -0.25;
    const arms = []; for (const s of [-1, 1]) { const A = K.grp(s * 0.5, 1.0, 0, g); K.cone(0.14, 0.5, m, 0, -0.2, 0, A, 6); A.rotation.z = s * 2.4; arms.push(A); }
    return {root: g, head: face, la: arms[0], ra: arms[1], top: 1.75, r: 0.55, anim(a, dt, s) { const arr = pos.array; for (let i = 0; i < arr.length; i += 3) { const y = base[i + 1]; if (y < 0.45) { const k = (0.45 - y) / 0.45, ang = Math.atan2(base[i], base[i + 2]); arr[i + 1] = y + Math.sin(ang * 5 + s.t * 4) * 0.08 * k; } } pos.needsUpdate = true;
        arms.forEach((A, i) => A.rotation.z = (i ? 1 : -1) * (2.3 + Math.sin(s.t * 3 + i) * 0.25 + (s.atk ? 0.6 : 0))); } }; };
  MODELS.nm11 = K => { // Cailleach of the Moss: hunched crone in a mossy cloak, tall crooked hat, grey hair, a blackthorn cane
    const c = 0x2f3d2a, H = man(K, {noLegs: 1, robe: [c, 'cloth'], legs: [c, 'cloth'], body: [c, 'cloth'], hand: [0x9aa080, 'skin'], bw: 0.56, bh: 0.6, bd: 0.34, robeH: 1.0, armL: 0.75, aw: 0.16, hunch: 0.4});
    hd(K, 'crone', 'skin', 0x9aa080, 0.44, 0.48, 0.42, H.head, 0.26, 0.04); K.cone(0.06, 0.24, K.M(0x8a9070, 'skin'), 0, 0.24, 0.3, H.head, 6).rotation.x = RR / 2 + 0.3;
    const hat = K.grp(0, 0.5, 0, H.head); const hm = K.M(0x1a1c18, 'cloth'); K.cyl(0.42, 0.42, 0.04, hm, 0, 0, 0, hat, 16); const tip = K.grp(0, 0, 0, hat); K.cone(0.24, 0.7, hm, 0, 0.35, 0, tip, 10); tip.rotation.x = -0.25; K.cyl(0.25, 0.25, 0.06, K.M(0x6a2a2a, 'cloth'), 0, 0.05, 0, hat, 12);
    const hair = strands(K, H.head, K.M(0xc8c8c0, 'fur', {ds: 1}), PH ? 6 : 10, {y: 0.45, r: 0.24, len: 0.55, w: 0.08, a0: 0.6});
    const cane = K.grp(0, -0.75, 0.05, H.ra); K.cyl(0.03, 0.025, 1.0, K.M(0x2a1a10, 'wood'), 0, 0.1, 0.15, cane, 6); const orb = K.sph(0.06, glow(K, 0x9cff40), 0, 0.62, 0.15, cane);
    return {root: H.rig, H, top: 2.4, r: 0.5, anim(a, dt, s) { sway(hair, s.t, 0.12, 2); tip.rotation.z = Math.sin(s.t * 1.3) * 0.1; if (s.atk) { H.la.rotation.x = -2.6 + s.atk * 3; } orb.scale.setScalar(1 + Math.sin(s.t * 5) * 0.2); } }; };
  MODELS.nm12 = K => { // Captain Bonebeard: skull face, huge grey beard, tricorn with skull & bones, navy coat, cutlass
    const coat = 0x23284a, H = man(K, {legs: [0x3a2a20, 'cloth'], body: [coat, 'cloth'], hand: [0xe6dcc0, 'bone'], boots: 0x1a1410, bw: 0.62, bh: 0.78, bd: 0.36, aw: 0.21});
    hd(K, 'skull', 'bone', 0xe6dcc0, 0.46, 0.5, 0.44, H.head, 0.27, 0);
    const beard = K.grp(0, 0.18, 0.2, H.head); const bm = K.M(0xbcb8b0, 'fur'); K.box(0.46, 0.4, 0.14, bm, 0, -0.18, 0, beard); K.cone(0.2, 0.5, bm, 0, -0.55, 0, beard, 6).rotation.x = RR;
    const hat = K.grp(0, 0.55, 0, H.head); const hm = K.M(0x15151c, 'leather'); K.cyl(0.46, 0.5, 0.08, hm, 0, 0, 0, hat, 3).rotation.y = RR / 6; K.cyl(0.27, 0.3, 0.26, hm, 0, 0.14, 0, hat, 12);
    K.box(0.18, 0.16, 0.02, K.face('skull', 'bone', 0xe6dcc0, FACE.skull), 0, 0.15, 0.29, hat);
    for (let i = 0; i < 4; i++) K.sph(0.035, K.M(0xe0b040, 'metal', {em: 0x302000}), 0.12, 0.6 - i * 0.15, 0.19, H.body); K.box(0.66, 0.08, 0.4, K.M(0x7a1a1a, 'cloth'), 0, 0.3, 0, H.body);
    blade(K, H.ra.hand, 0.7, K.M(0xd0d4d8, 'metal'), K.M(0xc09030, 'metal'));
    const tails = strands(K, H.body, K.M(coat, 'cloth', {ds: 1}), 3, {y: 0.05, r: 0.2, sz: 1.2, len: 0.5, w: 0.2, a0: 2.6});
    return {root: H.rig, H, beard, top: H.top + 0.8, r: 0.6, anim(a, dt, s) { beard.rotation.x = Math.sin(s.t * 2) * 0.06; sway(tails, s.t, 0.15, 3); if (s.atk) H.ra.rotation.x = -2.5 + s.atk * 6; if (a.parryT > 0) { a.parryT -= dt; H.ra.rotation.x = -1.6; H.ra.rotation.z = 0.8; } else H.ra.rotation.z = 0; } }; };
  MODELS.nm13 = K => { // Girnin' Wrap: lanky hunched mummy with a huge toothy grin and yellow eyes
    const b = 0xd9cfb2, H = man(K, {legs: [b, 'bandage'], body: [b, 'bandage'], bw: 0.5, bh: 0.72, bd: 0.3, armL: 0.9, aw: 0.17, hunch: 0.35});
    const head = hd(K, 'grin', 'bandage', b, 0.56, 0.56, 0.5, H.head, 0.3, 0.1); eyes(K, H.head, 0.38, 0.36, 0.13, 0.04, 0xffe060);
    const wraps = strands(K, H.head, K.M(0xc8bc9c, 'bandage', {ds: 1}), PH ? 2 : 4, {y: 0.5, r: 0.25, len: 0.5, w: 0.07, a0: 3});
    for (const A of [H.la, H.ra]) claws(K, A.hand, K.M(0x3a2a18, 'bone'), 3, 0.14);
    return {root: H.rig, H, top: 2.3, r: 0.5, anim(a, dt, s) { sway(wraps, s.t, 0.4, 3); H.head.rotation.z = Math.sin(s.t * 6) * (s.mv ? 0.12 : 0.04); if (!a.onGround) { H.la.rotation.x = H.ra.rotation.x = -2.6; } } }; };
  MODELS.nm14 = K => { // Hatman of the Haar: tall thin silhouette, wide-brimmed hat, long coat, two yellow eyes
    const c = 0x0c0c10, H = man(K, {legs: [c, 'cloth'], body: [c, 'cloth'], bw: 0.5, bh: 0.95, bd: 0.28, legH: 1.0, armL: 0.95, aw: 0.14});
    hd(K, 'hatman', 'cloth', 0x08080a, 0.4, 0.48, 0.4, H.head, 0.26, 0); eyes(K, H.head, 0.3, 0.21, 0.08, 0.035, 0xffe040, {halo: 1});
    const hm = K.M(0x060608, 'leather'); K.cyl(0.55, 0.55, 0.04, hm, 0, 0.52, 0, H.head, 18); K.cyl(0.25, 0.27, 0.32, hm, 0, 0.68, 0, H.head, 12);
    const coat = K.grp(0, 0.1, 0, H.body); const cm = K.M(0x0a0a0e, 'cloth', {ds: 1}); const tails = strands(K, coat, cm, 4, {y: 0.1, r: 0.18, sz: 1.2, len: 1.0, w: 0.24, a0: 2.4});
    return {root: H.rig, H, top: 3.0, r: 0.45, anim(a, dt, s) { sway(tails, s.t, s.mv ? 0.3 : 0.06, 6); if (a.seen) { H.ll.rotation.x = H.rl.rotation.x = 0; H.la.rotation.x = H.ra.rotation.x = 0; } } }; };
  MODELS.nm15 = K => { // Ben Troll: hulking grey ogre with a wild white mane, tusks and a boulder
    const sk = 0x8a8c7a, H = man(K, {legs: [0x5a4a3a, 'leather'], body: [sk, 'skin'], hand: [sk, 'skin'], bw: 1.05, bh: 1.0, bd: 0.65, legH: 0.85, armL: 1.15, aw: 0.34, hunch: 0.2});
    hd(K, 'troll', 'skin', sk, 0.64, 0.6, 0.56, H.head, 0.3, 0.1); K.sph(0.11, K.M(0x7a7c6a, 'skin'), 0, 0.28, 0.4, H.head, 1, 0.8, 1);
    for (const x of [-0.18, 0.18]) K.cone(0.04, 0.18, K.M(0xf0ead0, 'bone'), x, 0.16, 0.38, H.head, 5);
    const mane = strands(K, H.head, K.M(0xeeeee8, 'fur', {ds: 1}), PH ? 8 : 14, {y: 0.62, r: 0.3, len: 0.7, w: 0.14, a0: 0.5}); K.box(0.7, 0.2, 0.64, K.M(0xeeeee8, 'fur'), 0, 0.62, 0.06, H.head);
    K.box(1.1, 0.18, 0.7, K.M(0x4a3a2a, 'leather'), 0, 0.08, 0, H.body);
    const rock = K.sph(0.26, K.M(0x7a7468, 'rock'), 0, -0.1, 0.1, H.ra.hand, 1, 0.85, 1, 8); rock.visible = false;
    return {root: H.rig, H, top: 3.3, r: 1.0, anim(a, dt, s) { sway(mane, s.t, 0.1, 2); rock.visible = a.cd2 < 1.0; if (a.cd2 < 1.0) H.ra.rotation.x = -2.6; } }; };
  MODELS.nm16 = K => { // Gnasher Eye: a great veined eyeball with lids, a toothed jaw beneath and dangling nerves
    const g = K.grp(0, 0, 0), body = K.grp(0, 0.9, 0, g), skin = K.M(0x4a2a2a, 'skin');
    const ball = K.sph(0.6, K.M(0xb04040, 'eyeball', {em: 0x200808}), 0, 0, 0, body, 1, 1, 1, PH ? 14 : 22); ball.rotation.y = -RR / 2;
    const lidT = K.grp(0, 0, 0, body), lidB = K.grp(0, 0, 0, body); const lt = new THREE.Mesh(new THREE.SphereGeometry(0.64, PH ? 12 : 18, 8, 0, RR * 2, 0, RR * 0.42), skin); lidT.add(lt); const lb = new THREE.Mesh(new THREE.SphereGeometry(0.64, PH ? 12 : 18, 8, 0, RR * 2, RR * 0.62, RR * 0.38), skin); lidB.add(lb);
    const jaw = K.grp(0, -0.62, 0.15, body); K.box(0.8, 0.12, 0.5, skin, 0, 0, 0, jaw); const tm = K.M(0xf0e8d0, 'bone'); for (let i = 0; i < 7; i++) K.cone(0.04, 0.16, tm, -0.3 + i * 0.1, 0.12, 0.22, jaw, 5);
    const top = K.grp(0, -0.48, 0.15, body); K.box(0.8, 0.08, 0.5, skin, 0, 0, 0, top); for (let i = 0; i < 7; i++) K.cone(0.04, 0.16, tm, -0.3 + i * 0.1, -0.1, 0.22, top, 5).rotation.x = RR;
    const nerves = strands(K, body, K.M(0x8a3030, 'skin', {ds: 1}), PH ? 5 : 8, {y: -0.6, r: 0.25, len: 0.7, w: 0.05});
    return {root: g, head: body, top: 1.6, r: 0.7, anim(a, dt, s) { const bl = (s.t % 4) < 0.15 ? 1 : 0; lidT.rotation.x = -0.2 + bl * 0.9 - (a.beamT ? 0.3 : 0); lidB.rotation.x = 0.2 - bl * 0.9 + (a.beamT ? 0.3 : 0); jaw.position.y = -0.62 - (s.atk || Math.sin(s.t * 7) > 0.7 ? 0.12 : 0); body.rotation.x = Math.sin(s.t) * 0.08; sway(nerves, s.t, 0.4, 2.5);
        if (a.beamT) ball.scale.setScalar(1 + Math.sin(s.t * 40) * 0.03); } }; };
  MODELS.nm17 = K => { // Ironjaw: massive brute in an iron face-cage, spiked pauldrons, chains and huge fists
    const sk = 0x6a5a50, H = man(K, {legs: [0x2a2a2e, 'leather'], body: [sk, 'skin'], hand: [0x3a3c42, 'metal'], bw: 1.1, bh: 1.0, bd: 0.66, legH: 0.85, armL: 1.15, aw: 0.36});
    hd(K, 'iron', 'metal', 0x4a4d55, 0.6, 0.62, 0.56, H.head, 0.3, 0.05); const mS = K.M(0x4a4d55, 'metal');
    for (const s of [-1, 1]) { K.sph(0.3, mS, s * 0.62, 0.9, 0, H.body, 1, 0.6, 1); for (let i = 0; i < 3; i++) K.cone(0.05, 0.22, K.M(0x8a8e96, 'metal'), s * (0.5 + i * 0.1), 1.08, -0.1 + i * 0.1, H.body, 5); }
    const ch = K.M(0x6a6c70, 'metal'); for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 4, 8), ch); l.position.set(-0.45 + i * 0.18, 0.8 - i * 0.12, 0.34); l.rotation.y = i % 2 ? RR / 2 : 0; H.body.add(l); }
    for (const A of [H.la, H.ra]) K.box(0.42, 0.36, 0.42, K.M(0x3a3c42, 'metal'), 0, -1.05, 0, A);
    return {root: H.rig, H, top: 3.2, r: 1.0, anim(a, dt, s) { if (s.atk) { H.ra.rotation.x = -1.8 + s.atk * 4; H.la.rotation.x = -1.8 + s.atk * 4; } H.body.rotation.y = Math.sin(s.t * 4) * (s.mv ? 0.12 : 0.03); } }; };
  MODELS.nm18 = K => { // Glaur Blob: translucent bog slime with a single bobbing eye and dripping lumps
    const g = K.grp(0, 0, 0), body = K.grp(0, 0, 0, g), sl = K.M(0x6f8a4a, 'slime', {op: 0.82, em: 0x1a2a0a});
    K.sph(0.62, sl, 0, 0.55, 0, body, 1.1, 0.85, 1, PH ? 12 : 18); K.sph(0.3, K.M(0x3a5a20, 'slime'), 0.1, 0.45, -0.1, body);
    const eye = K.grp(0, 0.7, 0.4, body); K.sph(0.2, K.M(0xffffff, 'eyeball', {em: 0x202020}), 0, 0, 0, eye).rotation.y = -RR / 2;
    const drips = []; for (let i = 0; i < (PH ? 4 : 7); i++) { const an = i * 0.9; const d = K.cone(0.07, 0.3, sl, Math.sin(an) * 0.55, 0.2, Math.cos(an) * 0.5, body, 6); d.rotation.x = RR; d.userData.ph = i; drips.push(d); }
    return {root: g, head: eye, body, top: 1.2, r: 0.7, anim(a, dt, s) { eye.position.y = 0.7 + Math.sin(s.t * 3) * 0.04; eye.rotation.y = Math.sin(s.t * 0.7) * 0.5; drips.forEach(d => d.scale.y = 1 + Math.sin(s.t * 3 + d.userData.ph) * 0.35); } }; };
  MODELS.nm19 = K => { // Heather Shade: glowing purple phantom, sharp brows and grin, swirling tail, splayed hands
    const pu = 0x9a7ad8, H = man(K, {noLegs: 1, robe: [pu, 'wisp'], legs: [pu, 'wisp'], body: [pu, 'wisp'], bw: 0.56, bh: 0.62, bd: 0.3, robeH: 0.8, robeY: 0.3, armL: 0.85, aw: 0.16});
    for (const m of [H.mL, H.mB, H.mA]) m.emissive.set(0x40206a), m.userData.e0 = m.emissive.clone();
    hd(K, 'shade', 'wisp', 0xa080e0, 0.48, 0.5, 0.44, H.head, 0.27, 0, {em: 0x40206a});
    const tail = K.grp(0, 0.3, 0, H.rig); K.cone(0.3, 0.7, K.M(pu, 'wisp', {em: 0x40206a, op: 0.8}), 0, -0.2, 0, tail, 8).rotation.x = RR;
    const orbs = []; for (let i = 0; i < 3; i++) orbs.push(K.sph(0.06, glow(K, 0xe0c0ff), 0, 1.4, 0, H.rig, 1, 1, 1, 6));
    for (const A of [H.la, H.ra]) claws(K, A.hand, K.M(0xc0a0ff, null, {em: 0x6040a0}), 4, 0.16);
    return {root: H.rig, H, top: 2.4, r: 0.5, anim(a, dt, s) { tail.rotation.z = Math.sin(s.t * 3) * 0.3; orbs.forEach((o, i) => { const q = s.t * 2 + i * 2.09; o.position.set(Math.sin(q) * 0.6, 1.4 + Math.sin(q * 2) * 0.2, Math.cos(q) * 0.6); }); H.la.rotation.z = 0.6 + Math.sin(s.t * 2) * 0.2; H.ra.rotation.z = -0.6 - Math.sin(s.t * 2) * 0.2; } }; };
  MODELS.nm20 = K => { // Haar Wraith: a column of drifting sea-mist puffs with a hollow-eyed face
    const g = K.grp(0, 0, 0), puffs = [], mm = K.M(0xd8dee4, 'wisp', {op: 0.45, em: 0x404850});
    for (let i = 0; i < (PH ? 6 : 10); i++) { const p = K.sph(0.35 + (i % 3) * 0.1, mm, Math.sin(i * 2.1) * 0.25, 0.3 + i * 0.18, Math.cos(i * 2.1) * 0.2, g, 1, 0.8, 1, 10); p.userData.ph = i; puffs.push(p); }
    const face = K.grp(0, 1.65, 0.38, g); const fm = K.face('haar', 'wisp', 0xd8dee4, FACE.haar); fm.transparent = true; face.add(new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), fm));
    const arms = []; for (const s of [-1, 1]) { const A = K.grp(s * 0.4, 1.4, 0.1, g); for (let i = 0; i < 3; i++) K.sph(0.13 - i * 0.03, mm, s * i * 0.18, -i * 0.12, 0.1, A, 1, 1, 1, 8); arms.push(A); }
    return {root: g, head: face, la: arms[0], ra: arms[1], top: 2.1, r: 0.55, anim(a, dt, s) { puffs.forEach(p => { const k = p.userData.ph; p.position.x = Math.sin(k * 2.1 + s.t * 0.8) * 0.28; p.scale.setScalar(1 + Math.sin(s.t * 1.5 + k) * 0.12); }); arms.forEach((A, i) => A.rotation.z = (i ? -1 : 1) * Math.sin(s.t + i) * 0.3 + (s.atk ? (i ? 1 : -1) : 0)); } }; };
  MODELS.nm21 = K => { // Plaguebeak Knight: dark plate armour, long beaked mask with green lenses, cape, a smoking censer
    const st = 0x50554e, H = man(K, {legs: [st, 'metal'], body: [st, 'metal'], boots: 0x202420, bw: 0.64, bh: 0.8, bd: 0.38, aw: 0.22});
    const mS = K.M(st, 'metal'), lth = K.M(0x2a2018, 'leather'); K.box(0.48, 0.5, 0.46, lth, 0, 0.27, 0, H.head);
    const beak = K.cone(0.12, 0.55, K.M(0x3a2e22, 'leather'), 0, 0.22, 0.48, H.head, 8); beak.rotation.x = RR / 2 + 0.25;
    for (const x of [-0.12, 0.12]) { const l = K.cyl(0.08, 0.08, 0.05, mS, x, 0.34, 0.24, H.head, 10); l.rotation.x = RR / 2; K.sph(0.06, glow(K, 0x80ff60), x, 0.34, 0.27, H.head, 1, 1, 0.4, 8); }
    K.cyl(0.32, 0.35, 0.2, mS, 0, 0.58, 0, H.head, 12); K.cyl(0.42, 0.42, 0.03, mS, 0, 0.5, 0, H.head, 16);
    for (const s of [-1, 1]) K.sph(0.2, mS, s * 0.38, 0.76, 0, H.body, 1, 0.7, 1.1);
    const cape = K.grp(0, 0.75, -0.2, H.body); K.box(0.8, 1.4, 0.03, K.M(0x2a3a22, 'cloth', {ds: 1}), 0, -0.68, 0, cape);
    const cen = K.grp(0, -0.72, 0.05, H.la); for (let i = 0; i < 3; i++) K.cyl(0.008, 0.008, 0.15, mS, 0, -0.08 - i * 0.15, 0, cen, 4); const pot = K.sph(0.1, mS, 0, -0.5, 0, cen); K.sph(0.06, glow(K, 0x80ff40), 0, -0.47, 0.07, cen, 1, 1, 0.5, 6);
    return {root: H.rig, H, top: H.top + 0.7, r: 0.6, anim(a, dt, s) { cape.rotation.x = 0.1 + (s.mv ? 0.25 : 0) + Math.sin(s.t * 2) * 0.04; cen.rotation.x = Math.sin(s.t * 3) * 0.5; H.la.rotation.x = -0.4; if (Math.random() < dt * 4) try { const v = new THREE.Vector3(); pot.getWorldPosition(v); burst(v.x, v.y, v.z, 0x7ac040, 1, 0.15); } catch (_) {} } }; };
  MODELS.nm22 = K => { // Storm Bogle: a boiling thundercloud with a scowling face, crackling bolts underneath
    const g = K.grp(0, 0, 0), body = K.grp(0, 1.2, 0, g), cm = K.M(0x8a96aa, 'wisp', {em: 0x182030}), dk = K.M(0x5a6478, 'wisp', {em: 0x101828}), puffs = [];
    const spots = [[0, 0, 0, 0.8], [-0.75, -0.1, 0, 0.55], [0.75, -0.05, 0, 0.6], [-0.35, 0.45, -0.1, 0.5], [0.4, 0.4, -0.1, 0.5], [0, -0.3, -0.3, 0.6], [-1.15, -0.25, -0.1, 0.35], [1.15, -0.2, -0.1, 0.38]];
    spots.slice(0, PH ? 6 : 8).forEach(([x, y, z, r], i) => { const p = K.sph(r, i % 2 ? dk : cm, x, y, z, body, 1, 0.8, 0.9, 12); p.userData.ph = i; puffs.push(p); });
    const face = K.grp(0, 0.05, 0.66, body); face.add(new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), (() => { const m = K.face('storm', 'wisp', 0x8a96aa, FACE.storm, {em: 0x182030}); m.transparent = true; return m; })()));
    const bolts = []; const bm = glow(K, 0xfff4a0); for (let i = 0; i < 4; i++) { const b = K.grp(-0.6 + i * 0.4, -0.5, 0.1, body); let y = 0; for (let k = 0; k < 3; k++) { const s = K.box(0.05, 0.3, 0.05, bm, (k % 2 ? 0.06 : -0.06), y - 0.13, 0, b); s.rotation.z = k % 2 ? 0.5 : -0.5; y -= 0.26; } bolts.push(b); }
    try { if (window.__cl1222) __cl1222.dress(body, puffs, cm, dk); } catch (_) {} return {root: g, head: face, body, top: 2.2, r: 1.0, anim(a, dt, s) { puffs.forEach(p => p.scale.setScalar(1 + Math.sin(s.t * 2 + p.userData.ph) * 0.08)); bolts.forEach((b, i) => b.visible = ((s.t * 7 + i * 3) | 0) % 4 === 0 || a.cd2 < 0.5); body.rotation.y = Math.sin(s.t * 0.5) * 0.15; } }; };
  MODELS.nm23 = K => { // Bigeye Diver: diving suit whose helmet glass holds one enormous staring eye, flippers, harpoon
    const suit = 0x52626a, H = man(K, {legs: [suit, 'leather'], body: [suit, 'leather'], hand: [0x2a3034, 'leather'], bw: 0.62, bh: 0.74, bd: 0.4, aw: 0.24});
    const brass = K.M(0x9a8a60, 'metal'); K.cyl(0.42, 0.44, 0.12, brass, 0, 0.02, 0, H.head, 14);
    const eye = K.grp(0, 0.34, 0, H.head); const ball = K.sph(0.32, K.M(0x40a0c0, 'eyeball', {em: 0x101818}), 0, 0, 0, eye, 1, 1, 1, PH ? 14 : 20); ball.rotation.y = -RR / 2;
    K.sph(0.38, K.M(0xb0e8ff, null, {op: 0.25}), 0, 0.34, 0, H.head, 1, 1, 1, PH ? 12 : 18);
    for (const L of [H.ll, H.rl]) { const f = K.box(0.3, 0.04, 0.5, K.M(0x1a2a30, 'leather'), 0, -0.72, 0.2, L); }
    const tank = K.cyl(0.13, 0.13, 0.55, K.M(0xc0a040, 'metal'), 0, 0.42, -0.28, H.body, 10);
    const hp = K.grp(0, -0.7, 0.05, H.ra); hp.rotation.x = -RR / 2; K.cyl(0.02, 0.02, 1.0, K.M(0x5a4a30, 'wood'), 0, 0.3, 0, hp, 5); K.cone(0.05, 0.16, K.M(0xb0b8c0, 'metal'), 0, 0.86, 0, hp, 5);
    return {root: H.rig, H, top: H.top + 0.7, r: 0.6, anim(a, dt, s) { const dx = P.x - a.g.position.x, dz = P.z - a.g.position.z; eye.rotation.y = Math.max(-0.6, Math.min(0.6, Math.atan2(dx, dz) - a.yawVis)); eye.rotation.x = Math.sin(s.t * 0.9) * 0.15; } }; };
  MODELS.nm24 = K => { // Bane Shaman: robed in hides, bone necklace, skull mask with a feather crown, glowing skull staff
    const c = 0x5a3a2a, H = man(K, {noLegs: 1, robe: [c, 'leather'], legs: [c, 'leather'], body: [0x6a4a32, 'leather'], hand: [0x5a4030, 'skin'], bw: 0.6, bh: 0.7, bd: 0.36, robeH: 1.0, armL: 0.8, aw: 0.18});
    hd(K, 'shaman', 'bone', 0xece2c8, 0.5, 0.56, 0.46, H.head, 0.29, 0);
    const fe = [0x202020, 0xc03020, 0xe0d0a0]; for (let i = 0; i < (PH ? 5 : 9); i++) { const an = -1.1 + i * (2.2 / ((PH ? 5 : 9) - 1)); const f = K.box(0.06, 0.5, 0.02, K.M(fe[i % 3], 'cloth'), Math.sin(an) * 0.24, 0.75, -0.05 + Math.cos(an) * 0.1, H.head); f.rotation.z = -an * 0.6; }
    const bone = K.M(0xe8e0c8, 'bone'); for (let i = 0; i < 7; i++) { const an = -1.2 + i * 0.4; const b = K.cyl(0.025, 0.02, 0.12, bone, Math.sin(an) * 0.3, 0.6 - Math.cos(an) * 0.12, 0.19, H.body, 5); }
    const st = K.grp(0, -0.75, 0.05, H.ra); K.cyl(0.03, 0.03, 1.5, K.M(0x3a2410, 'wood'), 0, 0.3, 0.1, st, 6); const sk = K.grp(0, 1.1, 0.1, st); hd(K, 'shaman', 'bone', 0xece2c8, 0.18, 0.2, 0.18, sk, 0, 0); const sg = K.sph(0.16, glow(K, 0x60ff70, 0.3), 0, 0.1, 0, sk, 1, 1, 1, 8);
    return {root: H.rig, H, top: 2.6, r: 0.55, anim(a, dt, s) { sg.scale.setScalar(1 + Math.sin(s.t * 4) * 0.25); H.ra.rotation.x = -0.3 + (a.cd2 < 1 ? -1.2 : 0) + s.atk * 2; H.la.rotation.x = a.cd2 < 1 ? -2.4 + Math.sin(s.t * 12) * 0.3 : H.la.rotation.x; } }; };
  MODELS.nm25 = K => { // Bog Gowk: squat swamp ghoul, huge bulging bug eyes, gaping mouth, webbed feet, reeds stuck to it
    const sk = 0x6a7a52, H = man(K, {legs: [sk, 'skin'], body: [0x4a5a3a, 'cloth'], hand: [sk, 'skin'], bw: 0.66, bh: 0.6, bd: 0.4, legH: 0.5, armL: 0.75, aw: 0.2, hunch: 0.3});
    hd(K, 'gowk', 'skin', sk, 0.6, 0.48, 0.52, H.head, 0.24, 0.05);
    const ey = []; for (const s of [-1, 1]) { const e = K.grp(s * 0.18, 0.45, 0.2, H.head); K.sph(0.15, K.M(0xffffff, 'eyeball', {em: 0x202020}), 0, 0, 0.02, e).rotation.y = -RR / 2; ey.push(e); }
    for (const L of [H.ll, H.rl]) K.box(0.3, 0.05, 0.36, K.M(0x4a5a32, 'skin'), 0, -0.48, 0.1, L);
    const reeds = strands(K, H.body, K.M(0x7a7a3a, 'weed', {ds: 1}), PH ? 3 : 6, {y: 0.6, r: 0.3, sz: 0.7, len: 0.5, w: 0.04, tilt: -0.3});
    return {root: H.rig, H, top: 1.8, r: 0.55, anim(a, dt, s) { ey.forEach((e, i) => e.scale.setScalar(1 + Math.sin(s.t * 5 + i) * 0.08)); sway(reeds, s.t, 0.2, 2); if (!a.onGround) { H.ll.rotation.x = -0.9; H.rl.rotation.x = -0.9; H.la.rotation.x = H.ra.rotation.x = -2.2; } } }; };
  MODELS.nm26 = K => { // Drowned Deckhand: waterlogged pirate in a striped shirt and bandana, barnacles, glowing red eyes
    const sk = 0x5a7a62, H = man(K, {legs: [0x2a3040, 'cloth'], body: [0x3a4a6a, 'stripes'], hand: [sk, 'skin'], bw: 0.56, bh: 0.72, bd: 0.32});
    hd(K, 'zombie', 'skin', sk, 0.48, 0.5, 0.46, H.head, 0.27, 0);
    K.box(0.52, 0.14, 0.5, K.M(0x9a2020, 'cloth'), 0, 0.48, 0, H.head); const knot = K.grp(0, 0.45, -0.26, H.head); K.box(0.1, 0.25, 0.03, K.M(0x9a2020, 'cloth'), 0.05, -0.12, 0, knot).rotation.z = 0.3;
    const bm = K.M(0xc8c0a8, 'rock'); for (let i = 0; i < (PH ? 4 : 8); i++) K.sph(0.04 + (i % 3) * 0.015, bm, -0.25 + (i * 0.17) % 0.5, 0.15 + (i * 0.23) % 0.6, 0.17, H.body, 1, 0.6, 1, 6);
    const weed = strands(K, H.body, K.M(0x3a5a2a, 'weed', {ds: 1}), PH ? 2 : 4, {y: 0.7, r: 0.3, sz: 0.6, len: 0.6, w: 0.06});
    blade(K, H.ra.hand, 0.45, K.M(0x8a7a5a, 'metal'), K.M(0x4a3020, 'wood'));
    return {root: H.rig, H, top: H.top + 0.55, r: 0.55, anim(a, dt, s) { sway(weed, s.t, 0.3, 1.6); H.head.rotation.z = Math.sin(s.t * 1.2 + (a.slot || 0)) * 0.12; } }; };
  MODELS.nm27 = K => { // Hookhand Haunt: see-through ghost sailor, sou'wester hat, pipe and beard, an iron hook for a hand
    const c = 0x9fb4bf, H = man(K, {noLegs: 1, robe: [c, 'wisp'], legs: [c, 'wisp'], body: [0x7a92a0, 'cloth'], hand: [c, 'wisp'], bw: 0.6, bh: 0.72, bd: 0.36, robeH: 0.85, robeY: 0.2, armL: 0.8, aw: 0.2});
    for (const m of [H.mL, H.mB, H.mA]) m.emissive.set(0x203440), m.userData.e0 = m.emissive.clone();
    hd(K, 'sailor', 'wisp', 0xb8ccd6, 0.48, 0.5, 0.44, H.head, 0.27, 0, {em: 0x203440});
    const hat = K.M(0xd8b040, 'leather', {em: 0x302810}); K.cyl(0.4, 0.44, 0.05, hat, 0, 0.52, -0.04, H.head, 14).rotation.x = -0.15; K.sph(0.27, hat, 0, 0.55, 0, H.head, 1, 0.7, 1);
    const beard = K.box(0.48, 0.3, 0.12, K.M(0xe0e8ec, 'fur', {em: 0x202830}), 0, 0.04, 0.2, H.head);
    const pipe = K.grp(0.12, 0.14, 0.28, H.head); K.cyl(0.015, 0.015, 0.2, K.M(0x3a2410, 'wood'), 0, 0, 0.08, pipe, 5).rotation.x = RR / 2; K.cyl(0.04, 0.035, 0.08, K.M(0x3a2410, 'wood'), 0, 0.03, 0.18, pipe, 6);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 12, RR * 1.3), K.M(0x6a6c70, 'metal')); hook.position.set(0, -0.18, 0.02); hook.rotation.y = RR / 2; H.ra.hand.add(hook);
    const rope = K.cyl(0.015, 0.015, 1, K.M(0x8a7a50, 'cloth'), 0, 0, 0, null, 4); rope.visible = false; H.rig.add(rope);
    return {root: H.rig, H, top: 2.3, r: 0.55, anim(a, dt, s) { if (a.hookT > 0) { H.ra.rotation.x = -2.6; hook.scale.setScalar(1.4); } else { hook.scale.setScalar(1); H.ra.rotation.x = -0.4 + Math.sin(s.t * 2) * 0.2; } pipe.rotation.z = Math.sin(s.t) * 0.1; if (Math.random() < dt * 0.5) try { const v = new THREE.Vector3(); pipe.getWorldPosition(v); mistPuff ? mistPuff(v.x, v.y + 0.1, v.z, 0xb8c0c0, 2) : 0; } catch (_) {} } }; };
  MODELS.nm28 = K => { // Star Hound: ghostly cù-sìth made of night sky - starry coat, glowing eyes and collar tag, a comet tail
    const g = K.grp(0, 0, 0), sm = K.M(0x2a3a6a, 'stars', {em: 0x203a70}), dk = K.M(0x1a2448, 'stars', {em: 0x102040});
    const body = K.grp(0, 0.75, 0, g); K.box(0.52, 0.48, 1.1, sm, 0, 0, 0, body); K.box(0.56, 0.5, 0.4, sm, 0, 0.04, 0.38, body);
    const legs = []; for (const [x, z] of [[-.18, .4], [.18, .4], [-.18, -.4], [.18, -.4]]) { const L = K.grp(x, -0.18, z, body); K.box(0.15, 0.55, 0.15, dk, 0, -0.27, 0, L); K.box(0.18, 0.08, 0.22, dk, 0, -0.55, 0.03, L); legs.push(L); }
    const head = K.grp(0, 0.2, 0.62, body); K.box(0.42, 0.38, 0.4, sm, 0, 0.05, 0, head); K.box(0.26, 0.2, 0.3, dk, 0, -0.04, 0.3, head); K.box(0.1, 0.08, 0.06, glow(K, 0x101020), 0, 0.02, 0.46, head);
    eyes(K, head, 0.12, 0.2, 0.11, 0.045, 0x80e0ff, {halo: 1}); for (const s of [-1, 1]) K.cone(0.08, 0.26, dk, s * 0.14, 0.34, -0.05, head, 4);
    const jaw = K.grp(0, -0.14, 0.2, head); K.box(0.24, 0.06, 0.28, dk, 0, 0, 0.08, jaw);
    K.cyl(0.24, 0.24, 0.06, K.M(0xc03030, 'leather'), 0, 0.1, 0.5, body, 10).rotation.x = RR / 2 - 0.4; K.sph(0.05, glow(K, 0xffe080), 0, -0.06, 0.64, body, 1, 1, 0.4, 6);
    const tail = K.grp(0, 0.15, -0.55, body); K.cone(0.12, 0.7, K.M(0x80b0ff, 'wisp', {em: 0x4060a0, op: 0.7}), 0, 0.3, 0, tail, 6); tail.rotation.x = -0.9;
    return {root: g, head, body, legs4: legs, top: 1.4, r: 0.6, anim(a, dt, s) { tail.rotation.z = Math.sin(s.t * 8) * 0.4; jaw.rotation.x = s.atk ? 0.7 : 0.05; head.rotation.x = a.sndT > 4.5 ? -0.6 : 0; body.position.y = 0.75 + Math.sin(s.t * 3) * 0.05; } }; };
  MODELS.nm29 = K => { // Rain Wean: small pale ghost girl, long white hair over her face, white smock, a little raincloud overhead
    const c = 0xeef2f4, H = man(K, {noLegs: 1, robe: [c, 'cloth'], legs: [c, 'cloth'], body: [c, 'cloth'], hand: [0xdfe6ea, 'skin'], bw: 0.44, bh: 0.5, bd: 0.26, robeH: 0.8, robeY: 0.05, armL: 0.55, aw: 0.12});
    for (const m of [H.mL, H.mB, H.mA]) { m.emissive.set(0x303840); m.userData.e0 = m.emissive.clone(); }
    hd(K, 'girl', 'skin', 0xdfe6ea, 0.38, 0.42, 0.36, H.head, 0.22, 0, {em: 0x303840});
    const hm = K.M(0xf4f6f8, 'fur', {ds: 1, em: 0x404850}); K.box(0.42, 0.12, 0.4, hm, 0, 0.45, 0, H.head);
    const hair = strands(K, H.head, hm, PH ? 8 : 14, {y: 0.44, r: 0.2, len: 0.75, w: 0.07});
    const cloud = K.grp(0, 2.3, 0, H.rig); const cm = K.M(0x6a7480, 'wisp', {em: 0x101418}); for (const [x, y, r] of [[0, 0, 0.35], [-0.35, -0.05, 0.25], [0.35, -0.04, 0.27]]) K.sph(r, cm, x, y, 0, cloud, 1, 0.7, 0.9, 10);
    const drops = []; const dm = glow(K, 0xb0d0ff, 0.7); for (let i = 0; i < (PH ? 6 : 12); i++) { const d = K.box(0.015, 0.12, 0.015, dm, (Math.random() - .5) * 0.8, -0.3, (Math.random() - .5) * 0.6, cloud); d.userData.ph = Math.random() * 2; drops.push(d); }
    return {root: H.rig, H, top: 2.1, r: 0.45, anim(a, dt, s) { sway(hair, s.t, 0.06, 1.2); drops.forEach(d => { d.position.y = -0.3 - ((s.t * 1.6 + d.userData.ph) % 2) * 0.9; }); H.head.rotation.x = 0.35 + Math.sin(s.t * 6) * 0.03; H.la.rotation.x = -1.8; H.ra.rotation.x = -1.8; H.la.rotation.z = -0.5; H.ra.rotation.z = 0.5;
        if (a.cd > 5) { H.head.rotation.x = -0.4; H.la.rotation.x = H.ra.rotation.x = -2.8; } } }; };
  // minions
  MODELS.nmwisp = K => { const g = K.grp(0, 0, 0), sk = K.grp(0, 0.5, 0, g); hd(K, 'shaman', 'bone', 0xece2c8, 0.4, 0.42, 0.38, sk, 0, 0); const h = K.sph(0.34, glow(K, 0x60ff70, 0.25), 0, 0.2, 0, sk, 1, 1, 1, 8); const t = K.cone(0.18, 0.5, glow(K, 0x60ff70, 0.3), 0, 0.0, -0.25, sk, 6); t.rotation.x = -RR / 2;
    return {root: g, head: sk, top: 1.0, r: 0.4, anim(a, dt, s) { h.scale.setScalar(1 + Math.sin(s.t * 8) * 0.15); sk.rotation.z = Math.sin(s.t * 4) * 0.2; } }; };
  MODELS.nmdrop = K => { const m = MODELS.nm18(K); m.root.scale.setScalar(0.5); m.top = 0.6; m.r = 0.35; return m; };
  // ===== v1.0.7: new deep-water night mobs =====
  Object.assign(FACE, {
    selkie(g, n) { F.rect(g, n, 0, 0, 1, 1, '#c8d4dc'); F.eye(g, n, .32, .44, .11, '#0a1018'); F.eye(g, n, .68, .44, .11, '#0a1018'); F.glow(g, n, .3, .41, .025, '#e0f4ff'); F.glow(g, n, .66, .41, .025, '#e0f4ff');
      F.brow(g, n, .45, .58, .5, .62, .02, 'rgba(60,70,80,.6)'); g.strokeStyle = '#506070'; g.lineWidth = n * .02; g.beginPath(); g.arc(n * .5, n * .66, n * .1, .4, Math.PI - .4); g.stroke(); for (let i = 0; i < 5; i++) F.rect(g, n, .2 + i * .14, .86, .03, .1, 'rgba(120,150,170,.4)'); },
    kelpie(g, n) { F.glow(g, n, .25, .3, .06, '#40ffd0'); F.glow(g, n, .75, .3, .06, '#40ffd0'); F.hole(g, n, .35, .8, .06, .05, '#05100c'); F.hole(g, n, .65, .8, .06, .05, '#05100c'); F.teeth(g, n, .5, .93, .5, .08, 7, '#d8e8d0'); },
    beastie(g, n) { F.eye(g, n, .22, .4, .09, '#ffe060', '#200'); F.eye(g, n, .78, .4, .09, '#ffe060', '#200'); F.hole(g, n, .5, .78, .3, .07, '#140a06'); F.teeth(g, n, .5, .78, .34, .08, 6, '#e8e0c0'); F.hole(g, n, .42, .6, .03, .02); F.hole(g, n, .58, .6, .03, .02); },
    eel(g, n) { F.glow(g, n, .25, .35, .07, '#80e0ff'); F.glow(g, n, .75, .35, .07, '#80e0ff'); F.hole(g, n, .5, .78, .4, .12, '#0a0606'); F.teeth(g, n, .5, .78, .44, .14, 8, '#f0f0e0'); },
  });
  MODELS.nm30 = K => { // Crackle Conger: long scaly eel serpent, glowing blue lateral lights, frilled fins, crackling jaw
    const g = K.grp(0, 0.5, 0), sc = K.M(0x2a4a3a, 'scales', {em: 0x0a1814}), belly = K.M(0x8aa080, 'scales'), fin = K.M(0x5a9a8a, 'wisp', {op: 0.75, ds: 1}), lt = glow(K, 0x80e0ff);
    const head = K.grp(0, 0, 0.5, g); hd(K, 'eel', 'scales', 0x2a4a3a, 0.34, 0.28, 0.5, head, 0, 0.0);
    const jaw = K.grp(0, -0.12, 0.05, head); K.box(0.3, 0.07, 0.42, belly, 0, -0.03, 0.08, jaw); K.box(0.04, 0.16, 0.3, fin, 0, 0.2, -0.05, head);
    const N = PH ? 7 : 10, segs = [];
    for (let i = 0; i < N; i++) { const r = 0.17 * (1 - i / N * 0.75); const s = K.grp(0, 0, -i * 0.3, g); K.sph(r, sc, 0, 0, 0, s, 1, 0.95, 1.6, PH ? 8 : 10); K.sph(r * 0.8, belly, 0, -r * 0.3, 0, s, 1, 0.6, 1.5, 6);
      if (i % 2 === 0) for (const x of [-1, 1]) K.sph(0.025, lt, x * r * 0.95, 0.02, 0, s, 1, 1, 1, 4); K.box(0.02, r * 1.1, 0.3, fin, 0, r + 0.04, 0, s); segs.push(s); }
    const z0 = segs.map(s => s.position.z);
    return {root: g, head, top: 0.9, r: 0.5, anim(a, dt, s) { const sp = s.mv ? 7 : 3.5, amp = s.mv ? 0.28 : 0.14; let px = 0;
      for (let i = 0; i < N; i++) { const x = Math.sin(s.t * sp - i * 0.75) * amp * (0.3 + i / N); segs[i].position.x = x; segs[i].rotation.y = Math.cos(s.t * sp - i * 0.75) * 0.5 * (i / N); px = x; }
      head.position.x = Math.sin(s.t * sp + 0.7) * amp * 0.25; jaw.rotation.x = s.atk > 0 ? 0.6 : 0.08 + Math.sin(s.t * 3) * 0.06;
      const z = a.shockT > 0 ? (a.shockT -= dt, 1) : 0; lt.color.setHex(z && Math.random() < 0.5 ? 0xffffff : 0x80e0ff); } }; };
  MODELS.nm31 = K => { // Moonlit Selkie: pale sea-woman with a spotted seal-skin cloak, long dark hair and a seal tail
    const H = man(K, {noLegs: 1, robe: [0x8a96a0, 'fur'], legs: [0x6a7680, 'fur'], body: [0xb8c8d0, 'skin'], hand: [0xc8d4dc, 'skin'], bw: 0.46, bh: 0.62, bd: 0.3, robeH: 0.5, aw: 0.15, armL: 0.7});
    hd(K, 'selkie', 'skin', 0xc8d4dc, 0.42, 0.48, 0.4, H.head, 0.26, 0, {op: 0.92});
    const hair = K.M(0x1a1a22, 'fur'); K.box(0.46, 0.14, 0.44, hair, 0, 0.52, -0.01, H.head); const locks = strands(K, H.head, hair, PH ? 6 : 10, {y: 0.5, r: 0.21, len: 0.9, w: 0.09, tilt: 0.08, a0: 1.2, sz: 0.9});
    const cloak = K.M(0x6a7884, 'fur', {ds: 1}); const cp = K.grp(0, 0.6, -0.17, H.body); K.box(0.6, 1.1, 0.04, cloak, 0, -0.5, 0, cp);
    for (let i = 0; i < 8; i++) K.sph(0.04, K.M(0x3a4650, null), (i % 3 - 1) * 0.18, -0.2 - i * 0.1, -0.03, cp, 1, 1, 0.3, 5);
    const tail = K.grp(0, -0.05, 0, H.rig); K.cone(0.22, 0.9, K.M(0x5a6670, 'fur'), 0, -0.4, 0, tail, 8).rotation.x = Math.PI; const fl = K.grp(0, -0.85, 0, tail); K.box(0.5, 0.04, 0.24, K.M(0x3a444c, 'leather'), 0, 0, 0, fl);
    const shine = glow(K, 0xd0e8ff, 0.5); K.sph(0.06, shine, 0, 0.9, 0.3, H.head, 1, 1, 1, 6);
    return {root: H.rig, H, top: H.top + 0.4, r: 0.45, anim(a, dt, s) { const sp = s.mv ? 5 : 2; tail.rotation.x = Math.sin(s.t * sp) * 0.35; fl.rotation.x = Math.sin(s.t * sp - 1) * 0.5; sway(locks, s.t, 0.25, 1.5); cp.rotation.x = 0.15 + Math.sin(s.t * 1.7) * 0.12;
      if (a.singT > 0) { H.la.rotation.x = -2.2 + Math.sin(s.t * 3) * 0.2; H.ra.rotation.x = -2.2 - Math.sin(s.t * 3) * 0.2; H.la.rotation.z = -0.5; H.ra.rotation.z = 0.5; shine.opacity = 0.9; } else { H.la.rotation.z = -0.1; H.ra.rotation.z = 0.1; shine.opacity = 0.35; } } }; };
  MODELS.nm32 = K => { // Wraith Jeelie: ghostly glowing jellyfish bell with a skull-shaped core, frilled oral arms and long trailing tentacles
    const g = K.grp(0, 1.1, 0), bellM = K.M(0xb080ff, null, {basic: 1, op: 0.45, ds: 1}), rim = K.M(0xe0c0ff, null, {basic: 1, op: 0.7}), core = glow(K, 0xf0e0ff, 0.85);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.55, PH ? 12 : 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), bellM); g.add(bell);
    const rr = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 5, PH ? 14 : 22), rim); rr.rotation.x = Math.PI / 2; rr.position.y = -0.08; g.add(rr);
    const sk = K.grp(0, 0.18, 0, g); K.sph(0.2, core, 0, 0, 0, sk, 1, 0.9, 1, 8); for (const x of [-1, 1]) K.sph(0.05, K.M(0x301050, null, {basic: 1}), x * 0.08, 0.02, 0.16, sk, 1, 1.2, 0.5, 6); K.box(0.12, 0.03, 0.02, K.M(0x301050, null, {basic: 1}), 0, -0.09, 0.18, sk);
    const tm = K.M(0xd0a0ff, 'wisp', {op: 0.6, ds: 1, em: 0x6030a0}); const ten = strands(K, g, tm, PH ? 8 : 12, {y: -0.1, r: 0.4, len: 1.4, w: 0.04, tilt: 0.05});
    const arms = strands(K, g, K.M(0xf0d0ff, 'wisp', {op: 0.7, ds: 1, em: 0x8050c0}), 4, {y: -0.05, r: 0.1, len: 0.9, w: 0.14, tilt: 0.02});
    return {root: g, top: 1.8, r: 0.55, anim(a, dt, s) { const k = Math.sin(s.t * 2.4); g.scale.set(1 + k * 0.12, 1 - k * 0.15, 1 + k * 0.12); g.position.y = 1.1 + Math.sin(s.t * 2.4 - 1) * 0.15;
      for (const t of ten) t.rotation.x = 0.05 + Math.max(0, -k) * 0.35 + Math.sin(s.t * 1.3 + t.userData.ph) * 0.08; sway(arms, s.t, 0.2, 1.1); core.opacity = 0.6 + 0.35 * (s.atk > 0 ? 1 : (k + 1) / 2); sk.rotation.y = Math.sin(s.t * 0.5) * 0.4; } }; };
  MODELS.nm33 = K => { // Deep Beastie: loch monster - humped scaly body, long swaying neck, small horned head, four paddling flippers, long tail
    const g = K.grp(0, 0.8, 0), sc = K.M(0x3a5a48, 'scales', {em: 0x0c140f}), bel = K.M(0x9aa878, 'scales'), fl = K.M(0x2a4436, 'leather');
    K.sph(0.75, sc, 0, 0, 0, g, 1, 0.62, 1.4, PH ? 12 : 16); K.sph(0.7, bel, 0, -0.18, 0, g, 0.9, 0.4, 1.3, 10); for (let i = 0; i < 4; i++) K.cone(0.09, 0.22, fl, 0, 0.44, 0.5 - i * 0.32, g, 5);
    const neck = [], N = PH ? 5 : 7; let par = K.grp(0, 0.2, 0.85, g); par.rotation.x = -0.7; neck.push(par);
    for (let i = 0; i < N; i++) { const r = 0.24 - i * 0.018; K.cyl(r * 0.85, r, 0.34, sc, 0, 0.17, 0, par, PH ? 7 : 10); const nx = K.grp(0, 0.32, 0, par); nx.rotation.x = 0.1; neck.push(nx); par = nx; }
    const head = K.grp(0, 0.05, 0, par); head.rotation.x = 1.0; hd(K, 'beastie', 'scales', 0x3a5a48, 0.36, 0.3, 0.5, head, 0.05, 0.12);
    const jaw = K.grp(0, -0.08, 0.1, head); K.box(0.3, 0.07, 0.42, bel, 0, -0.03, 0.12, jaw); for (const x of [-1, 1]) K.cone(0.04, 0.18, K.M(0xd8d0b0, 'bone'), x * 0.1, 0.27, -0.05, head, 5);
    const flips = []; for (const [x, z] of [[-1, .5], [1, .5], [-1, -.55], [1, -.55]]) { const p = K.grp(x * 0.55, -0.15, z, g); K.box(0.7, 0.06, 0.3, fl, x * 0.35, 0, 0, p); flips.push([p, x]); }
    const tail = K.grp(0, 0, -0.95, g); K.cone(0.28, 1.2, sc, 0, 0, -0.55, tail, PH ? 7 : 10).rotation.x = -Math.PI / 2;
    return {root: g, head, top: 2.4, r: 1.0, anim(a, dt, s) { const sp = a.chg > 0 ? 9 : s.mv ? 4 : 1.6; for (const [p, x] of flips) p.rotation.z = Math.sin(s.t * sp + (p.position.z > 0 ? 0 : 1.5)) * 0.5 * x;
      for (let i = 1; i < neck.length; i++) { neck[i].rotation.z = Math.sin(s.t * 1.1 - i * 0.5) * 0.08; neck[i].rotation.x = a.chg > 0 ? 0.2 : 0.1 + Math.sin(s.t * 0.8 - i * 0.4) * 0.05; }
      neck[0].rotation.x = a.chg > 0 ? -1.2 : -0.7; tail.rotation.y = Math.sin(s.t * sp * 0.6) * 0.35; jaw.rotation.x = s.atk > 0 || a.chg > 0 ? 0.6 : 0.05; g.rotation.x = Math.sin(s.t * 1.2) * 0.05; } }; };
  MODELS.nm34 = K => { // Drookit Kelpie: water-horse spirit - dark wet coat, kelp mane and tail, glowing sea-green eyes, dripping water, shell-crusted hooves
    const g = K.grp(0, 0, 0), coat = K.M(0x22343a, 'leather', {em: 0x0a1416}), dk = K.M(0x101c20, 'leather'), weed = K.M(0x3a6a3a, 'weed', {ds: 1}), hoof = K.M(0xa0a8a0, 'rock');
    const body = K.grp(0, 1.05, 0, g); K.box(0.6, 0.6, 1.3, coat, 0, 0, 0, body); K.box(0.62, 0.5, 0.5, coat, 0, 0.05, 0.5, body);
    const neck = K.grp(0, 0.2, 0.62, body); neck.rotation.x = 0.6; K.box(0.32, 0.8, 0.36, coat, 0, 0.35, 0, neck);
    const head = K.grp(0, 0.75, 0.05, neck); head.rotation.x = 0.6; hd(K, 'kelpie', 'leather', 0x22343a, 0.3, 0.3, 0.62, head, 0.0, 0.18); for (const x of [-1, 1]) K.cone(0.05, 0.16, dk, x * 0.09, 0.2, -0.1, head, 4);
    const mane = strands(K, neck, weed, PH ? 5 : 9, {y: 0.7, r: 0.02, len: 0.5, w: 0.12, tilt: 0.4, sz: 4}); mane.forEach((m, i) => { m.position.set(0, 0.75 - i * 0.08, -0.17); m.rotation.y = Math.PI; });
    const tail = K.grp(0, 0.15, -0.65, body); const tl = strands(K, tail, weed, PH ? 4 : 7, {y: 0, r: 0.06, len: 0.9, w: 0.1, tilt: 0.5});
    const legs = []; for (const [x, z] of [[-.2, .5], [.2, .5], [-.2, -.5], [.2, -.5]]) { const L = K.grp(x, -0.25, z, body); K.box(0.15, 0.45, 0.17, coat, 0, -0.22, 0, L); const k = K.grp(0, -0.44, 0, L); K.box(0.12, 0.38, 0.13, dk, 0, -0.18, 0, k); K.box(0.16, 0.1, 0.18, hoof, 0, -0.38, 0.02, k); legs.push([L, k]); }
    const drip = glow(K, 0x90d0e0, 0.6); const drops = []; for (let i = 0; i < (PH ? 2 : 4); i++) drops.push(K.sph(0.03, drip, (i - 1.5) * 0.15, -0.3, 0.2, body, 1, 1.6, 1, 4));
    return {root: g, head, top: 2.2, r: 0.7, legs4: legs.map(l => l[0]), anim(a, dt, s) { const sp = s.mv ? 9 : 2, k = s.mv ? 0.7 : 0.08;
      legs.forEach(([L, kn], i) => { const ph = s.t * sp + (i === 0 || i === 3 ? 0 : Math.PI); L.rotation.x = Math.sin(ph) * k; kn.rotation.x = Math.max(0, -Math.cos(ph)) * k * 1.2; });
      sway(mane, s.t, 0.3, 2.2); sway(tl, s.t, 0.35, 1.8); body.rotation.x = a.grabT > 0 ? -0.5 : s.atk > 0 ? -0.35 : Math.sin(s.t * sp) * 0.03; neck.rotation.x = a.grabT > 0 ? 1.1 : 0.6 + Math.sin(s.t * 1.3) * 0.06;
      for (const d of drops) { d.position.y -= dt * 1.2; if (d.position.y < -0.9) d.position.y = -0.3; } } }; };
  // ===== v1.0.7: friendly folk - the wizard duo and the unicorn =====
  Object.assign(FACE, {
    wizard(g, n) { F.rect(g, n, 0, 0, 1, 1, '#d9a888'); F.rect(g, n, 0, .62, 1, .38, '#e8e4dc'); for (let i = 0; i < 26; i++) F.brow(g, n, Math.random(), .62 + Math.random() * .1, Math.random(), 1, .015, 'rgba(160,160,165,.5)');
      F.eye(g, n, .32, .42, .07, '#fff', '#3a5a90'); F.eye(g, n, .68, .42, .07, '#fff', '#3a5a90'); F.brow(g, n, .14, .3, .44, .33, .07, '#f0f0f0'); F.brow(g, n, .86, .3, .56, .33, .07, '#f0f0f0');
      F.rect(g, n, .44, .44, .12, .18, '#c88a70'); F.brow(g, n, .2, .5, .3, .52, .02, 'rgba(120,60,40,.35)'); F.brow(g, n, .8, .5, .7, .52, .02, 'rgba(120,60,40,.35)'); F.brow(g, n, .3, .64, .5, .6, .05, '#f4f4f0'); F.brow(g, n, .7, .64, .5, .6, .05, '#f4f4f0'); },
    unicorn(g, n) { F.eye(g, n, .22, .3, .08, '#1a2a4a', '#060810'); F.eye(g, n, .78, .3, .08, '#1a2a4a', '#060810'); F.glow(g, n, .2, .27, .02, '#e0f0ff'); F.glow(g, n, .76, .27, .02, '#e0f0ff');
      F.hole(g, n, .36, .84, .05, .04, '#9a8a90'); F.hole(g, n, .64, .84, .05, .04, '#9a8a90'); F.rect(g, n, .2, .7, .6, .3, 'rgba(240,210,220,.5)'); },
  });
  MODELS.wizard = (K, o) => { // old wizard: long robe, white beard and hair, tall pointed hat with a brim (and a patterned band)
    const robe = o.robe, H = man(K, {noLegs: 1, robe: [robe, 'cloth'], legs: [robe, 'cloth'], body: [robe, 'cloth'], hand: [0xd9a888, 'skin'], bw: 0.56, bh: 0.72, bd: 0.36, robeH: 1.05, armL: 0.8, aw: 0.19});
    hd(K, 'wizard', 'skin', 0xd9a888, 0.46, 0.5, 0.44, H.head, 0.27, 0);
    const wh = K.M(0xe8e6e0, 'fur'), gr = K.M(0xc8c8c8, 'fur');
    const beard = K.grp(0, 0.08, 0.2, H.head); K.box(0.4, 0.3, 0.12, wh, 0, -0.08, 0, beard); K.box(0.32, 0.36, 0.1, wh, 0, -0.38, 0.0, beard); K.box(0.2, 0.3, 0.08, gr, 0, -0.68, 0, beard); K.cone(0.1, 0.24, wh, 0, -0.92, 0, beard, 6).rotation.x = Math.PI;
    K.box(0.5, 0.7, 0.12, wh, 0, -0.05, -0.24, H.head); for (const x of [-1, 1]) K.box(0.08, 0.55, 0.3, gr, x * 0.25, 0.05, -0.05, H.head);
    const hm = K.M(o.hat, 'cloth'); const hat = K.grp(0, 0.5, 0, H.head); K.cyl(0.46, 0.46, 0.04, hm, 0, 0, 0, hat, PH ? 12 : 18);
    K.cyl(0.18, 0.26, 0.5, hm, 0, 0.27, 0, hat, PH ? 10 : 14); const tip = K.grp(0, 0.5, 0, hat); K.cone(0.18, 0.75, hm, 0, 0.36, 0, tip, PH ? 10 : 14); tip.rotation.x = -0.25; tip.rotation.z = 0.12;
    if (o.band) K.cyl(0.265, 0.265, 0.1, K.M(o.band, 'stripes'), 0, 0.08, 0, hat, PH ? 10 : 14);
    K.box(0.6, 0.08, 0.38, K.M(0x4a3220, 'leather'), 0, 0.3, 0, H.body);   // belt
    let staff = null; if (o.staff) { staff = K.grp(0, -0.7, 0.05, H.ra); K.cyl(0.03, 0.035, 1.9, K.M(0x6a4a2a, 'wood'), 0, 0.3, 0, staff, 6); }
    const lap = K.grp(0, 0.18, 0.15, H.rig); lap.visible = false; for (const x of [-1, 1]) { const k = K.box(0.34, 0.2, 0.6, K.M(robe, 'cloth'), x * 0.2, 0, 0.12, lap); k.rotation.y = -x * 0.5; }
    const W = {root: H.rig, H, head: H.head, top: 2.9, r: 0.5, lap, beard, tip, staff, pose: 'stand',
      anim(dt, t, mv) { const L = H.la, R = H.ra; beard.rotation.x = Math.sin(t * 1.3) * 0.04; tip.rotation.z = 0.12 + Math.sin(t * 0.9) * 0.05;
        const p = W.pose; lap.visible = p === 'sit'; H.rig.position.y = p === 'sit' ? -0.62 : 0;
        if (p === 'sit') { L.rotation.x = -0.9; R.rotation.x = -0.9; L.rotation.z = 0.35; R.rotation.z = -0.35; H.head.rotation.x = 0.05 + Math.sin(t * 0.5) * 0.04; }
        else if (p === 'rune') { L.rotation.x = -2.5 + Math.sin(t * 2) * 0.1; R.rotation.x = -2.5 - Math.sin(t * 2) * 0.1; L.rotation.z = -0.25; R.rotation.z = 0.25; H.head.rotation.x = -0.15; }
        else { const w = mv ? Math.sin(t * 3.2) * 0.35 : Math.sin(t * 0.8) * 0.05; L.rotation.x = w; R.rotation.x = o.staff ? -0.5 : -w; L.rotation.z = -0.05; R.rotation.z = 0.05; H.head.rotation.x = mv ? 0.12 : Math.sin(t * 0.4) * 0.06;
          H.rig.position.y = mv ? Math.abs(Math.sin(t * 3.2)) * 0.03 : 0; H.rig.rotation.z = mv ? Math.sin(t * 3.2) * 0.03 : 0; } } };
    return W; };
  MODELS.unicorn = K => { // white unicorn: pearly coat, silvery flowing mane and tail, spiral golden-pearl horn, silver hooves
    const g = K.grp(0, 0, 0), coat = K.M(0xf4f2f6, 'fur', {em: 0x2a2a34}), pale = K.M(0xe2e0ea, 'fur', {em: 0x24242e}), mn = K.M(0xd8e4f4, 'wisp', {ds: 1, em: 0x506080}), hoof = K.M(0xb8c0d0, 'metal'), hornM = K.M(0xf0e0b0, 'metal', {em: 0x6a5a30});
    const body = K.grp(0, 1.15, 0, g); K.box(0.62, 0.62, 1.4, coat, 0, 0, 0, body); K.box(0.64, 0.56, 0.5, coat, 0, 0.05, 0.55, body); K.box(0.6, 0.5, 0.4, pale, 0, 0.02, -0.6, body);
    const neck = K.grp(0, 0.22, 0.68, body); neck.rotation.x = 0.55; K.box(0.32, 0.86, 0.38, coat, 0, 0.38, 0, neck);
    const head = K.grp(0, 0.82, 0.05, neck); head.rotation.x = 0.65; hd(K, 'unicorn', 'fur', 0xf4f2f6, 0.32, 0.32, 0.66, head, 0, 0.18);
    for (const x of [-1, 1]) K.cone(0.05, 0.17, pale, x * 0.1, 0.22, -0.1, head, 4);
    const horn = K.grp(0, 0.2, 0.12, head); horn.rotation.x = -0.75; K.cone(0.06, 0.62, hornM, 0, 0.31, 0, horn, PH ? 6 : 10);
    if (!PH) for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.05 - i * 0.01, 0.008, 4, 10), hornM); r.rotation.x = Math.PI / 2; r.position.y = 0.08 + i * 0.12; horn.add(r); }
    const hg = glow(K, 0xfff0c0, 0.35); K.sph(0.09, hg, 0, 0.62, 0, horn, 1, 1, 1, 6);
    const mane = strands(K, neck, mn, PH ? 6 : 11, {y: 0.8, r: 0.02, len: 0.55, w: 0.14, tilt: 0.35, sz: 4}); mane.forEach((m, i) => { m.position.set(0, 0.82 - i * 0.075, -0.19); m.rotation.y = Math.PI; });
    const tail = K.grp(0, 0.18, -0.72, body); const tl = strands(K, tail, mn, PH ? 5 : 9, {y: 0, r: 0.05, len: 1.0, w: 0.12, tilt: 0.45});
    const legs = []; for (const [x, z] of [[-.2, .55], [.2, .55], [-.2, -.55], [.2, -.55]]) { const L = K.grp(x, -0.27, z, body); K.box(0.16, 0.48, 0.18, coat, 0, -0.23, 0, L); const k = K.grp(0, -0.46, 0, L); K.box(0.13, 0.4, 0.14, pale, 0, -0.19, 0, k); K.box(0.17, 0.1, 0.19, hoof, 0, -0.4, 0.02, k); legs.push([L, k]); }
    const U2 = {root: g, body, neck, head, horn, top: 2.3, r: 0.7, rear: 0,
      anim(dt, t, sp) { const run = sp > 7, k = sp > 0.3 ? (run ? 0.85 : 0.45) : 0.05, f = run ? 13 : sp > 0.3 ? 7 : 1.5;
        legs.forEach(([L, kn], i) => { const ph = t * f + (run ? (i < 2 ? 0 : 1.2) + (i % 2) * 0.3 : (i === 0 || i === 3 ? 0 : Math.PI)); L.rotation.x = Math.sin(ph) * k; kn.rotation.x = Math.max(0, -Math.cos(ph)) * k * 1.3; });
        sway(mane, t, run ? 0.5 : 0.25, run ? 4 : 1.6); sway(tl, t, run ? 0.5 : 0.3, run ? 4 : 1.4); tail.rotation.x = run ? -0.6 : -0.1;
        body.rotation.x = U2.rear > 0 ? -0.6 * Math.min(1, U2.rear) : run ? Math.sin(t * f) * 0.05 : 0; body.position.y = 1.15 + (run ? Math.abs(Math.sin(t * f)) * 0.08 : 0);
        neck.rotation.x = U2.graze ? 1.5 : run ? 0.75 : 0.55 + Math.sin(t * 0.7) * 0.05; hg.opacity = 0.25 + 0.2 * Math.sin(t * 3); } };
    return U2; };
  // v1.0.11: egg-only kinds (not in LIST/HOMES, so they never spawn naturally): a wandering wizard and a white unicorn
  const WIZC = [{robe: 0xc4622a, hat: 0xb0561f, band: 0xd8b040, staff: 1}, {robe: 0x6a2a22, hat: 0x5a221c}];
  MODELS.nmwizard = K => { const W = MODELS.wizard(K, WIZC[Math.random() < 0.5 ? 0 : 1]), f = W.anim; return Object.assign({}, W, {anim: (a, dt, o) => f(dt, o.t, o.mv)}); };
  MODELS.nmunicorn = K => { const M = MODELS.unicorn(K), f = M.anim; return Object.assign({}, M, {anim: (a, dt, o) => f(dt, o.t, o.mv ? 1.6 : 0)}); };
  DEF.nmwizard = {id: 'wz', name: 'Wizard', kind: 'nmwizard', body: 'robe', c: [0xc4622a, 'cloth'], move: 'walk', spd: 1.2, hp: 20, ai: 'wander', dmg: 0, snd: 'mystic', drop: [], eggOnly: 1, tame: 1};
  DEF.nmunicorn = {id: 'un', name: 'Unicorn', kind: 'nmunicorn', body: 'horse', c: [0xf4f2f6, 'fur'], move: 'walk', spd: 1.6, hp: 20, ai: 'wander', dmg: 0, snd: 'neigh', drop: [], eggOnly: 1, tame: 1};
  try { MOB_HP.nmwizard = 20; MOB_HP.nmunicorn = 20; } catch (_) {}
  U.MODELS = MODELS; U.hd = hd; U.strands = strands; U.glow = glow; U.sway = sway; U.PH = PH;
  // ---- helpers ----
  const isNM = a => a && typeof a.kind === 'string' && a.kind.startsWith('nm') && !!DEF[a.kind];
  const roomy = (x, y, z) => !solid(x, y, z) && !solid(x, y + 1, z);
  const near = (x, y, z, r, id) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -2; c <= 2; c++) if (getB(x + a, y + c, z + b) === id) return true; return false; };
  const waterNear = (x, y, z, r) => { for (let a = -r; a <= r; a += 2) for (let b = -r; b <= r; b += 2) for (let c = -3; c <= 1; c++) if (getB(x + a, y + c, z + b) === T.WATER) return true; return false; };
  const inWater = p => getB(Math.floor(p.x), Math.floor(p.y + 0.4), Math.floor(p.z)) === T.WATER;
  const all = () => mobs.filter(isNM);
  const CAP = PH || PERF ? 3 : 5, HARD = PH || PERF ? 6 : 10;
  const friendly = () => !!(typeof SET !== 'undefined' && SET.friendly);
  const ok = () => started && !paused && (!dead || window.__fdead) && !DIM.cur && !(MODE && MODE.name === 'creative') && !(current && current.flat);
  const sees = (p, cosMin) => { try { const v = new THREE.Vector3(); camera.getWorldDirection(v); const dx = p.x - camera.position.x, dy = p.y + 1 - camera.position.y, dz = p.z - camera.position.z, d = Math.hypot(dx, dy, dz) || 1; return (v.x * dx + v.y * dy + v.z * dz) / d > (cosMin || 0.75); } catch (_) { return false; } };
  const snd = (a, pitch) => { try { sfx3d('nm:' + a.def.snd + ':' + (pitch || 1) * (a.pit || 1), a.g.position, 26); } catch (_) {} };
  const hit = (a, n, msg) => { if (dead || friendly()) return; hurt(Math.min(4, n), msg || (a.def.name + ' got you.')); U.hits++; };
  // ---- projectiles ----
  const PR = [];
  function shoot(a, col, spd, dmg, o) { o = o || {}; if (PR.length > 8) return; const p = a.g.position, y = p.y + (a.hitY || 1) * 1.2;
    const m = new THREE.Mesh(new THREE.SphereGeometry(o.r || 0.16, 8, 6), new THREE.MeshBasicMaterial({color: col})); m.position.set(p.x, y, p.z); scene.add(m);
    const dx = P.x - p.x, dy = P.y + 1.1 - y, dz = P.z - p.z, d = Math.hypot(dx, dy, dz) || 1, v = new THREE.Vector3(dx / d * spd, dy / d * spd, dz / d * spd);
    if (o.lob) { const h = Math.hypot(dx, dz), tt = h / spd; v.set(dx / tt, (dy + 6 * tt * tt) / tt, dz / tt); }
    PR.push({m, v, life: o.life || 3.5, dmg, o, src: a.def.name}); U.shots++; }
  function stepShots(dt) { for (let i = PR.length - 1; i >= 0; i--) { const s = PR[i], q = s.m.position; s.life -= dt;
      if (s.o.homing) { const dx = P.x - q.x, dy = P.y + 1.1 - q.y, dz = P.z - q.z, d = Math.hypot(dx, dy, dz) || 1, sp = s.v.length(); s.v.lerp(new THREE.Vector3(dx / d * sp, dy / d * sp, dz / d * sp), Math.min(1, dt * 1.6)); }
      if (s.o.lob) s.v.y -= 12 * dt; q.addScaledVector(s.v, dt);
      let done = s.life <= 0 || solid(Math.floor(q.x), Math.floor(q.y), Math.floor(q.z));
      if (!done && Math.hypot(P.x - q.x, P.y + 1 - q.y, P.z - q.z) < 0.75) { done = true; if (!dead && !friendly()) { hurt(s.dmg, s.src + ' got you.'); U.hits++; if (s.o.slow) slowT = Math.max(slowT, s.o.slow); } }
      if (done) { try { burst(q.x, q.y, q.z, s.m.material.color.getHex(), 6, 0.4); } catch (_) {} scene.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); PR.splice(i, 1); } } }
  // ---- player effects: slow (grabs), poison (aura, never below 2 hearts), haze vignette ----
  let slowT = 0, lx = null, lz = 0, poisonT = 0, poisonTick = 0, hazeK = 0, fog = null;
  function effects(dt) {
    if (slowT > 0 && lx !== null && !dead) { slowT -= dt; P.x = lx + (P.x - lx) * 0.45; P.z = lz + (P.z - lz) * 0.45; }
    lx = P.x; lz = P.z;
    if (friendly()) { poisonT = 0; slowT = 0; }
    if (poisonT > 0) { poisonT -= dt; poisonTick -= dt; if (poisonTick <= 0) { poisonTick = 1.2; if (hp > 4 && !dead) { hurt(1, 'Poisoned in the night.'); } } }
    let hz = 0; for (const a of mobs) if (a.kind === 'nm20') { const d = Math.hypot(a.g.position.x - P.x, a.g.position.z - P.z); hz = Math.max(hz, 1 - d / 14); }
    hazeK += (Math.max(0, hz) - hazeK) * Math.min(1, dt * 2);
    if (hazeK > 0.01 && !fog) { fog = document.createElement('div'); fog.id = 'c123haze'; fog.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;background:radial-gradient(ellipse at center,rgba(200,210,220,0) 35%,rgba(200,210,220,.85) 100%)'; document.body.appendChild(fog); }
    if (fog) fog.style.opacity = (Math.min(0.5, hazeK * 0.6) * (dead || paused ? 0 : 1)).toFixed(3); }
  // ---- lightning (storm bogle): telegraphed ring, then a bolt; never sets fires or touches blocks ----
  const BOLTS = [];
  function callBolt(x, z, tg, src) { const y = (typeof groundTop === 'function' ? groundTop(Math.floor(x), Math.floor(z)) : P.y - 1) + 1;
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.1, 24), new THREE.MeshBasicMaterial({color: 0x9fd0ff, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false})); ring.rotation.x = -Math.PI / 2; ring.position.set(x, y + 0.05, z); scene.add(ring);
    BOLTS.push({ring, x, y, z, t: 1.0, bolt: null, tg, src}); }
  function stepBolts(dt) { for (let i = BOLTS.length - 1; i >= 0; i--) { const b = BOLTS[i]; b.t -= dt; b.ring.material.opacity = 0.35 + 0.35 * Math.sin(b.t * 30);
      if (b.t <= 0 && !b.bolt) { try { const T = b.tg; if (T && T.g && T.hp > 0 && Math.hypot(T.g.position.x - b.x, T.g.position.z - b.z) < 6) { b.x = T.g.position.x; b.z = T.g.position.z; } } catch (_) {} let pts = (window.__cl1222 && b.src && b.src.g && b.src.hp > 0) ? __cl1222.path(b.src, b.x, b.y, b.z) : null; if (!pts) { pts = []; let x = b.x, z = b.z; for (let y = b.y + 30; y > b.y; y -= 3) { const nx = x + (Math.random() - .5) * 1.4, nz = z + (Math.random() - .5) * 1.4; pts.push(x, y, z, nx, Math.max(b.y, y - 3), nz); x = nx; z = nz; } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); b.bolt = new THREE.LineSegments(g, new THREE.LineBasicMaterial({color: 0xe8f4ff})); scene.add(b.bolt); b.life = 0.25; U.strikes++;
        try { if (window.__cl1222 && b.src) __cl1222.hit(b.src, b.x, b.y, b.z); else { playSound('nm:thunder:1', 0.45, 0); shake(0.25, 0.03); if (window.__zapFx) __zapFx(b.x, b.y, b.z); } } catch (_) {}
        for (const m of mobs.slice()) { if (!m || !m.g || !m.hostile || m.kind === 'nm22' || !(m.hp > 0)) continue; const q = m.g.position; if (Math.hypot(q.x - b.x, q.z - b.z) < 2.4 && Math.abs(q.y - b.y) < 4) { try { damageMob(m, 6, false); U.zaps = (U.zaps || 0) + 1; burst(q.x, q.y + 1, q.z, 0x9fd0ff, 12, 1.2); } catch (_) {} } } }
      if (b.bolt) { b.life -= dt; if (b.life <= 0) { for (const o of [b.ring, b.bolt]) { scene.remove(o); o.geometry.dispose(); o.material.dispose(); } BOLTS.splice(i, 1); } } } }
  function clearFx() { for (const s of PR) { scene.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); } PR.length = 0; for (const b of BOLTS) for (const o of [b.ring, b.bolt]) if (o) { scene.remove(o); o.geometry.dispose(); o.material.dispose(); } BOLTS.length = 0; slowT = 0; poisonT = 0; }
  // ---- spawning ----
  function spawnKind(kind, x, y, z, o) { const def = DEF[kind], m = build(def);
    const a = Object.assign(m, {kind, def, flash: 0, kbx: 0, kbz: 0, vy: 0, onGround: true, burning: 0, ang: Math.random() * 6.28, yawVis: 0, walk: 0, cd: 1 + Math.random(), cd2: 2 + Math.random() * 2, sndT: 1 + Math.random() * 3, timer: 0, fade: 0, t: Math.random() * 10, pit: 0.9 + Math.random() * 0.2}, o || {});
    a.yawVis = a.ang; a.g.position.set(x + 0.5, y, z + 0.5); a.g.rotation.y = a.ang; scene.add(a.g); mobs.push(a); U.spawned++; U.kinds[kind] = (U.kinds[kind] || 0) + 1; return a; }
  U.spawnKind = spawnKind;
  const lastSeen = {}; let spT = 3;
  // ---- homes: each night mob belongs to a part of the glen ----
  const HOMES = {}; for (const k of U.LIST) for (const h of DEF[k].homes || ['moor']) (HOMES[h] = HOMES[h] || []).push(k); U.HOMES = HOMES;
  // v1.0.8: every surface biome has its own night mobs (castles > coast > snow/mountain > the tree-species woods)
  function homeOf(x, y, z) {
    try { for (const c of (typeof g9castles !== 'undefined' && g9castles) || []) if (Math.hypot(x - c[1], z - c[2]) < (c[0] === 'citadel' ? 36 : 30)) return c[0] === 'black' ? 'black' : c[0] === 'human' ? 'human' : 'mossy'; } catch (_) {}
    const top = getB(x, y - 1, z);
    if (top === T.SAND && y <= SEA + 4) return 'beach';
    if ((T.PEAT !== undefined && top === T.PEAT) || (T.MUD !== undefined && top === T.MUD) || (y <= SEA + 3 && waterNear(x, y, z, 6))) return 'shore';
    if ((T.SNOW !== undefined && top === T.SNOW) || y > SEA + 34) return 'snow';
    if (y > SEA + 22 || top === T.STONE || (typeof biomeAt === 'function' && biomeAt(x, z) === 'high' && y > SEA + 12)) return 'mountain';
    const sp = window.__bio && __bio.at ? __bio.at(x, z) : 'oak';
    return HOMES[sp] ? sp : 'oak'; }
  U.homeOf = homeOf;
  // deep water: at least 4 blocks of water over the bed
  // v1.0.8: the 'ocean' is ALL open surface water - sea, lochs, rivers - but not cave pools (under a roof) or small ponds
  const isW = (x, y, z) => getB(x, y, z) === T.WATER;
  function openWater(x, z) { if (x < 3 || z < 3 || x > W - 4 || z > D - 4) return null; const bed = solidTop(x, z); let w = 0; for (let k = 1; k < 14; k++) if (isW(x, bed + k, z)) w++; else break;
    if (w < 2) return null; const sy = bed + w;   // water surface; solidTop is the highest solid block, so open sky above is guaranteed
    if (getB(x, sy + 1, z) !== 0) return null;
    let n = 0; for (let k = 0; k < 8; k++) { const a = k * 0.785, xx = Math.round(x + Math.sin(a) * 5), zz = Math.round(z + Math.cos(a) * 5); if (isW(xx, sy, zz)) n++; }
    if (n < 6) return null; let m = 0; for (let k = 0; k < 8; k++) { const a = k * 0.785 + 0.39, xx = Math.round(x + Math.sin(a) * 9), zz = Math.round(z + Math.cos(a) * 9); if (isW(xx, sy, zz)) m++; }
    if (m < 3) return null; return [x, bed + 1 + Math.min(Math.max(0, w - 2), (w / 2) | 0), z, w]; }
  U.openWater = openWater;
  function deepSpot() { for (let t = 0; t < 24; t++) { const an = Math.random() * 6.283, r = 10 + Math.random() * 22, x = Math.floor(P.x + Math.sin(an) * r), z = Math.floor(P.z + Math.cos(an) * r);
      const s = openWater(x, z); if (s) return [s[0], s[1], s[2]]; } return null; }
  function findSpot(home, under) {
    if (home === 'ocean') return deepSpot();
    for (let t = 0; t < 16; t++) { const an = Math.random() * 6.283, r = under ? 10 + Math.random() * 12 : 18 + Math.random() * 14, x = Math.floor(P.x + Math.sin(an) * r), z = Math.floor(P.z + Math.cos(an) * r);
      if (x < 3 || z < 3 || x > W - 4 || z > D - 4) continue;
      if (under) { const y = Math.floor(P.y) + ((Math.random() * 9) | 0) - 4; if (y < 2 || !roomy(x, y, z) || !solid(x, y - 1, z) || y > solidTop(x, z) - 4 || near(x, y, z, 4, T.TORCH)) continue; return [x, y, z]; }
      const top = solidTop(x, z), y = top + 1, b = getB(x, top, z);
      if (b === T.WATER || b === T.LAVA || getB(x, y, z) || getB(x, y + 1, z) || Math.abs(y - P.y) > 14 || near(x, y, z, 4, T.TORCH)) continue;
      return [x, y, z]; }
    return null; }
  function trySpawn(dt) { spT -= dt; if (spT > 0) return; spT = 3;
    if (!ok() || !isNight || Math.random() > 0.8) return;
    const L = all(), groups = new Set(L.filter(a => !a.def.minion).map(a => a.grp)).size; if (groups >= CAP || L.length >= HARD) return;
    const under = caveK > 0.45, alive = new Set(L.map(a => a.kind));
    let s = null, home = null;
    if (!under && Math.random() < (swimming || P.y < SEA + 3 ? 0.7 : 0.45)) { s = deepSpot(); if (s) home = 'ocean'; }
    if (!s) { s = findSpot(under ? 'cave' : 'land', under); if (!s) return; home = under ? 'cave' : homeOf(s[0], s[1], s[2]); }
    const pool = (HOMES[home] || []).filter(k => !alive.has(k) && !(DEF[k] && DEF[k].off)); if (!pool.length) return;
    pool.sort((p, q) => (lastSeen[p] || 0) - (lastSeen[q] || 0) + (Math.random() - .5) * 60000); const kind = pool[0], def = DEF[kind];
    lastSeen[kind] = Date.now(); U.lastHome = home; { const C = U.census = U.census || {}; const h = C[home] = C[home] || {}; h[kind] = (h[kind] || 0) + 1; }
    const gid = Math.random(), n = Math.min(def.group || 1, HARD - L.length);
    for (let i = 0; i < n; i++) spawnKind(kind, s[0] + (i ? (Math.random() * 3 | 0) - 1 : 0), s[1], s[2] + (i ? (Math.random() * 3 | 0) - 1 : 0), {grp: gid, slot: i, home});
    try { snd(mobs[mobs.length - 1], 0.9); } catch (_) {} }
  U.forceSpawn = kind => { const def = DEF[kind]; const s = findSpot(def.homes[0] === 'ocean' ? 'ocean' : 'land', caveK > 0.45) || [Math.floor(P.x) + 4, Math.floor(P.y), Math.floor(P.z) + 4]; return spawnKind(kind, s[0], s[1], s[2], {grp: Math.random()}); };
  // test helper: line all 29 up in front of the player, frozen
  U.lineup = (cols) => { cols = cols || 10; const out = []; const fx = Math.sin(P.yaw + Math.PI), fz = Math.cos(P.yaw + Math.PI), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
    U.LIST.forEach((k, i) => { const c = i % cols, r = (i / cols) | 0, d = 6 + r * 3.2, s = (c - (cols - 1) / 2) * 2.1; const x = P.x + fx * d + rx * s, z = P.z + fz * d + rz * s;
      const a = spawnKind(k, Math.floor(x), Math.floor(P.y), Math.floor(z), {frozen: true, grp: i}); a.g.position.set(x, P.y, z); a.ang = a.yawVis = Math.atan2(P.x - x, P.z - z); a.g.rotation.y = a.ang; out.push(a); }); return out.length; };
  // ---- movement ----
  function walkMove(a, spd, dt, ang) { const p = a.g.position, mx = Math.sin(ang) * spd * dt, mz = Math.cos(ang) * spd * dt;
    const mv1 = (x, z) => { const og = a.onGround; a.onGround = false; let q = moveMob(a, x, z); a.onGround = og;
      if (q === 'step' && og) { const y0 = p.y; p.y = Math.floor(p.y + 0.05) + 1; a.vy = 0; q = moveMob(a, x, z); if (q !== true) p.y = y0; } return q === true; };
    const r = mv1(mx, mz) || mv1(mx, 0) || mv1(0, mz);
    if (!r && a.onGround && (a.jumpCd = (a.jumpCd || 0) - dt) <= 0) { a.vy = 6.5; a.onGround = false; a.jumpCd = 0.8; } return r; }
  function floatMove(a, spd, dt, ang, ty) { const p = a.g.position, hh = Math.max(0.9, Math.min(a.topH || 1.8, 2.8));
    // v1.0.11: floaters collide like every other mob — the whole body column must be free of solid blocks (no phasing through walls, no rising through roofs)
    const clear = (x, y, z) => { const fx = Math.floor(x), fz = Math.floor(z); if (fx < 1 || fz < 1 || fx >= W - 1 || fz >= D - 1) return false;
      for (let yy = Math.floor(y + 0.05), y1 = Math.floor(y + hh - 0.05); yy <= y1; yy++) if (solid(fx, yy, fz)) return false; return true; };
    if (!clear(p.x, p.y, p.z)) { for (let k = 1; k <= 6; k++) { if (clear(p.x, p.y + k, p.z)) { p.y = Math.floor(p.y + 0.05) + k; break; } if (p.y - k > 1 && clear(p.x, p.y - k, p.z)) { p.y = Math.floor(p.y + 0.05) - k; break; } } }
    const mx = Math.sin(ang) * spd * dt, mz = Math.cos(ang) * spd * dt;
    if (mx || mz) { if (clear(p.x + mx, p.y, p.z + mz)) { p.x += mx; p.z += mz; } else { if (clear(p.x + mx, p.y, p.z)) p.x += mx; else if (clear(p.x, p.y, p.z + mz)) p.z += mz; else a.blocked = (a.blocked || 0) + dt; } }
    const fl = floorBelow(Math.floor(p.x), p.y + 0.5, Math.floor(p.z)); if (fl < P.y + 6) ty = Math.max(ty, fl + 0.2);
    const ny = p.y + (ty - p.y) * Math.min(1, dt * 2.5); if (clear(p.x, ny, p.z)) p.y = ny; else if (ny < p.y) p.y = Math.max(ny, fl); }
  function swimMove(a, spd, dt, ang, ty) { const p = a.g.position, nx = p.x + Math.sin(ang) * spd * dt, nz = p.z + Math.cos(ang) * spd * dt, ny = p.y + Math.max(-1, Math.min(1, ty - p.y)) * spd * 0.6 * dt;
    const wet = (x, y, z) => getB(Math.floor(x), Math.floor(y + 0.4), Math.floor(z)) === T.WATER && !solid(Math.floor(x), Math.floor(y + 1.3), Math.floor(z)) && !solid(Math.floor(x), Math.floor(y + 0.05), Math.floor(z));   // v1.0.11: whole body must be in open water
    if (wet(nx, p.y, nz)) { p.x = nx; p.z = nz; } if (wet(p.x, ny, p.z)) p.y = ny;
    if (!wet(p.x, p.y, p.z)) mobPhysics(a, dt); }
  // ---- per-mob behaviour ----
  const CORPSES = [];
  const DEATH = k => { const d = DEF[k]; return d.move === 'swim' ? 'sink' : d.body === 'blob' ? 'pop' : (d.phase || d.move === 'float') ? 'fade' : 'fall'; };
  function corpse(a) { const i = mobs.indexOf(a); if (i >= 0) mobs.splice(i, 1); if (a.beam) { try { scene.remove(a.beam); a.beam.geometry.dispose(); a.beam.material.dispose(); } catch (_) {} a.beam = null; }
    for (const m of a.mats) { m.transparent = true; } CORPSES.push({a, t: 0, style: DEATH(a.kind), y0: a.g.position.y, s0: a.g.scale.x}); if (CORPSES.length > 6) endCorpse(CORPSES.shift()); }
  function endCorpse(c) { const a = c.a; scene.remove(a.g); a.g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); a.mats.forEach(m => m.dispose()); }
  function stepCorpses(dt) { for (let i = CORPSES.length - 1; i >= 0; i--) { const c = CORPSES[i], a = c.a, k = Math.min(1, (c.t += dt) / 1.1), p = a.g.position;
      if (c.style === 'fall') { a.rig.rotation.x = -k * k * 1.5; if (a.la) a.la.rotation.x = -2.5 * k; if (a.ra) a.ra.rotation.x = -2.5 * k; }
      else if (c.style === 'fade') { p.y = c.y0 + k * 1.4; a.rig.rotation.y += dt * 8; a.g.scale.setScalar(c.s0 * (1 - k * 0.6)); }
      else if (c.style === 'sink') { p.y = c.y0 - k * 1.5; a.rig.rotation.z = k * 1.2; }
      else if (c.style === 'pop') { a.g.scale.set(c.s0 * (1 + k * 0.6), c.s0 * (1 - k * 0.8), c.s0 * (1 + k * 0.6)); }
      const op = k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45; for (const m of a.mats) m.opacity = Math.min(m.opacity, Math.max(0, op));
      if (c.t >= 1.1) { endCorpse(c); CORPSES.splice(i, 1); } } }
  U.stepCorpses = stepCorpses; U.CORPSES = CORPSES;
  function kill(a, quiet, anim) { if (anim) { try { corpse(a); } catch (_) { } if (mobs.indexOf(a) < 0 && CORPSES.some(c => c.a === a)) return; } if (!quiet) { const p = a.g.position; try { burst(p.x, p.y + 0.8, p.z, 0x9aa0b0, 10, 0.8); } catch (_) {} } try { removeMob(a); } catch (_) {} const i = mobs.indexOf(a); if (i >= 0) mobs.splice(i, 1); }
  function blinkTo(a, behind) { const p = a.g.position; try { burst(p.x, p.y + 1, p.z, 0x8a70c0, 10, 0.6); } catch (_) {}
    const yaw = P.yaw, s = behind ? 1 : (Math.random() < .5 ? 1 : -1); const ang = behind ? yaw : yaw + s * 1.6, r = behind ? 2.6 : 5;
    const x = P.x + Math.sin(ang) * r, z = P.z + Math.cos(ang) * r, fx = Math.floor(x), fz = Math.floor(z), fy = Math.floor(P.y + 0.2);
    let ok = fx > 1 && fz > 1 && fx < W - 1 && fz < D - 1; for (let k = 0; ok && k < Math.max(2, a.tall || 2); k++) if (solid(fx, fy + k, fz)) ok = false;   // v1.0.11: feet-to-head clear, never into a wall
    if (ok) { p.x = x; p.z = z; p.y = Math.max(floorBelow(fx, P.y + 0.2, fz), P.y - 1); a.vy = 0; } }
  function step(a, dt) { const def = a.def, p = a.g.position; a.t += dt; if (a.flash > 0) a.flash -= dt; a.cd -= dt; a.cd2 -= dt;
    const dx = P.x - p.x, dz = P.z - p.z, dy = P.y - p.y, d = Math.hypot(dx, dz) || 0.001, d3 = Math.hypot(dx, dz, dy);
    // despawn: daylight (fade), far away, other dimension, creative
    if ((d > 60 && !a.eggP) || p.y < -6 || (DIM.cur && !a.egg) || (MODE && MODE.name === 'creative' && !a.egg)) return kill(a, true);   // v1.0.11: egg mobs are kept (creative: persistent)
    if (!isNight && !a.frozen && !a.egg) { a.fade += dt; if (a.fade > 1.5) return kill(a, true); }
    let ang = Math.atan2(dx, dz), spd = 0, ty = P.y + (def.hover || 0.6) + Math.sin(a.t * 2) * 0.2, face = true, ai = def.ai;
    if (a.frozen) ai = 'idle'; else if (friendly()) ai = 'wander'; else if (dead) ai = 'idle';
    const close = d3 < (def.body === 'big' ? 2.0 : 1.6);
    const melee = (n, cd) => { if (close && a.cd <= 0) { a.cd = cd || 1.1; hit(a, n || def.dmg); a.swing = 0.35; try { knockPlayer(dx / d, dz / d, 3, 2); } catch (_) {} snd(a, 1.15); return true; } return false; };
    switch (ai) {
      case 'idle': spd = 0; break;
      case 'wander': if (a.beam) { try { scene.remove(a.beam); a.beam.geometry.dispose(); a.beam.material.dispose(); } catch (_) {} a.beam = null; }
        if ((a.wT = (a.wT || 0) - dt) <= 0) { a.wT = 2 + Math.random() * 3; a.wA = Math.random() * 6.283; a.wS = Math.random() < 0.35 ? 0 : 1; }
        ang = a.wA; spd = def.spd * 0.45 * a.wS; ty = def.move === 'swim' ? p.y + Math.sin(a.t) * 0.3 : floorBelow(Math.floor(p.x), p.y + 0.5, Math.floor(p.z)) + (def.hover || 0.6) + Math.sin(a.t * 2) * 0.2; break;
      case 'eel': if (inWater(P) && d3 < 14) { ty = P.y + 0.2; spd = def.spd; if (a.cd2 <= 0 && d3 < 8) { a.cd2 = 3.5; a.dart = 0.6; snd(a, 1.3); } if (a.dart > 0) { a.dart -= dt; spd = def.spd * 3; }
          if (close && a.cd <= 0) { a.cd = 2.2; a.swing = 0.4; a.shockT = 0.5; hit(a, 2, 'Zapped by the ' + def.name + '.'); slowT = Math.max(slowT, 1.5); try { burst(P.x, P.y + 1, P.z, 0x80e0ff, 10, 0.6); } catch (_) {} } }
        else { spd = def.spd * 0.5; ang = a.ang + Math.sin(a.t * 0.7) * 0.6; ty = p.y + Math.sin(a.t) * 0.4; } break;
      case 'lure': if (d3 < 16) { ty = P.y; spd = d > 3.5 ? def.spd : 0; if (a.cd2 <= 0) { a.cd2 = 7; a.singT = 2.2; snd(a, 1.1); }
          if (a.singT > 0) { a.singT -= dt; if (Math.random() < dt * 2.5 && d > 2) try { knockPlayer(-dx / d, -dz / d, 2.2, inWater(P) ? 0.4 : 0); } catch (_) {} if (Math.random() < dt * 6) try { burst(p.x, p.y + 1.6, p.z, 0xc8e0ff, 1, 0.3); } catch (_) {} }
          melee(2, 1.6); } else { spd = def.spd * 0.4; ang = a.ang + Math.sin(a.t * 0.5) * 0.5; ty = p.y; } break;
      case 'sting': spd = d3 < 12 ? def.spd * (0.6 + 0.6 * Math.max(0, Math.sin(a.t * 2.4))) : def.spd * 0.3; ty = d3 < 12 ? P.y + 0.6 : p.y + Math.sin(a.t) * 0.5; if (d3 >= 12) ang = a.ang + Math.sin(a.t * 0.4) * 0.4;
        if (d3 < 1.9 && a.cd <= 0) { a.cd = 2; a.swing = 0.3; hit(a, 1, 'Stung by the ' + def.name + '.'); poisonT = Math.max(poisonT, 3); } break;
      case 'ram': if (a.chg > 0) { a.chg -= dt; ang = a.ca; spd = 8; if (d3 < 2.6 && a.cd <= 0) { a.cd = 2.5; a.chg = 0; a.swing = 0.5; hit(a, 3, 'Rammed by the ' + def.name + '.'); knockPlayer(dx / d, dz / d, 8, 7); shake(0.25, 0.03); } }
        else if (inWater(P) && d3 < 18) { ty = P.y; spd = d > 7 ? def.spd : def.spd * 0.3; if (a.cd2 <= 0 && d3 < 12) { a.cd2 = 5; a.chg = 1.1; a.ca = ang; snd(a, 0.7); } }
        else { spd = def.spd * 0.5; ang = a.ang + Math.sin(a.t * 0.3) * 0.5; ty = p.y; } break;
      case 'snatch': if (a.grabT > 0) { a.grabT -= dt; spd = 1; ty = p.y - 2; if (inWater(P) && d3 < 3) { P.vy = Math.min(P.vy, -2.5); slowT = Math.max(slowT, 0.5); } if (a.grabT <= 0) a.away = 2; }
        else if (a.away > 0) { a.away -= dt; spd = -def.spd; ty = p.y; }
        else if (inWater(P) && d3 < 16) { ty = P.y; spd = def.spd; if (close && a.cd <= 0) { a.cd = 5; a.grabT = 1.4; a.swing = 0.5; hit(a, 2, 'Dragged down by the ' + def.name + '.'); snd(a, 1.0); } }
        else { spd = def.spd * 0.5; ang = a.ang + Math.sin(a.t * 0.6) * 0.6; ty = p.y; } break;
      case 'shield': spd = d > 1.4 ? def.spd : 0; if (melee(3, 1.4)) shake(0.15, 0.02); break;          // heavy, front armour (see damage wrap)
      case 'lunge': spd = d > 1.2 ? def.spd : 0; if (a.onGround && a.cd2 <= 0 && d < 6 && d > 2.5) { a.cd2 = 2.5; a.vy = 6; a.onGround = false; a.kbx = dx / d * 8; a.kbz = dz / d * 8; snd(a, 1.3); } melee(); break;
      case 'zap': spd = d > 9 ? def.spd : d < 5 ? -def.spd : 0; if (a.cd2 <= 0 && d < 16) { a.cd2 = 2.2; shoot(a, 0x80e0ff, 14, 2); snd(a, 1.2); } melee(); break;
      case 'drag': if (inWater(P) && d3 < 14) { spd = def.spd; ty = P.y + 0.2; if (close && a.cd <= 0) { a.cd = 1.6; hit(a, 2, 'Dragged under by ' + def.name + '.'); P.vy = Math.min(P.vy, -3); slowT = 1.2; snd(a, 0.8); } } else { spd = def.spd * 0.4; ang = a.ang + Math.sin(a.t) * 0.5; ty = p.y; } break;
      case 'blink': spd = d > 1.4 ? def.spd : 0; if (a.cd2 <= 0 && d < 20) { a.cd2 = 4 + Math.random() * 2; blinkTo(a, true); snd(a, 1); } melee(); break;
      case 'orbit': { const o = a.t * 1.3 + (a.slot || 0) * Math.PI, R = a.cd <= 0.4 ? 0.8 : 3.2, tx = P.x + Math.sin(o) * R, tz = P.z + Math.cos(o) * R; ang = Math.atan2(tx - p.x, tz - p.z); spd = Math.min(def.spd * 1.5, Math.hypot(tx - p.x, tz - p.z) * 3); ty = P.y + 0.7; if (d > 10) { ang = Math.atan2(dx, dz); spd = def.spd; } melee(2, 2.2); break; }
      case 'charge': if (a.chg > 0) { a.chg -= dt; ang = a.ca; spd = 10; if (close && a.cd <= 0) { a.cd = 1.5; hit(a, 3); knockPlayer(dx / d, dz / d, 9, 4); a.chg = 0; } }
        else if (a.stun > 0) { a.stun -= dt; spd = 0; }
        else { spd = d > 1.6 ? def.spd : 0; if (a.cd2 <= 0 && d < 12 && d > 4) { a.cd2 = 5; a.chg = 1.2; a.ca = ang; snd(a, 0.8); } melee(); } break;
      case 'stomp': spd = d > 2.6 ? def.spd : 0; if (a.cd2 <= 0 && d < 4.5) { a.cd2 = 3.5; a.vy = 7; a.onGround = false; a.slam = true; snd(a, 0.8); }
        if (a.slam && a.onGround && a.vy <= 0) { a.slam = false; shake(0.3, 0.04); try { burst(p.x, p.y + 0.2, p.z, 0x8a7a5a, 16, 2.5); } catch (_) {} if (d < 3.6 && P.onGround !== false && Math.abs(dy) < 1.5) { hit(a, 3, 'Flattened by the Tiki Thumper.'); knockPlayer(dx / d, dz / d, 7, 5); } } break;
      case 'slowgrab': spd = d > 1.2 ? def.spd : 0; if (close && a.cd <= 0) { a.cd = 1.6; hit(a, 2, def.name + ' held you.'); slowT = 2; a.swing = 0.4; snd(a, 0.9); } break;
      case 'scare': if (a.flee > 0) { a.flee -= dt; ang = Math.atan2(-dx, -dz); spd = def.spd; } else { spd = def.spd; ang = Math.atan2(dx, dz) + Math.sin(a.t * 1.5) * 0.6;
          if (close && a.cd <= 0) { a.cd = 3; a.flee = 3; hit(a, 1, 'Spooked by the ' + def.name + '.'); knockPlayer(dx / d, dz / d, 8, 4); snd(a, 1.6); } } ty = P.y + 0.5 + Math.sin(a.t * 3) * 0.4; break;
      case 'hex': spd = d > 8 ? def.spd : d < 4 ? -def.spd : 0; if (a.cd2 <= 0 && d < 14) { a.cd2 = 3; shoot(a, 0x70ff60, 9, 2, {lob: 1, slow: 2}); snd(a, 1); } melee(); break;
      case 'parry': spd = 0; break;                                                                        // v1.0.36: the Admiral never attacks - he stands on his ship and stares                                    // parries every third hit (damage wrap)
      case 'leap': spd = d > 1.2 ? def.spd : 0; if (a.onGround && a.cd2 <= 0 && d < 7 && d > 2) { a.cd2 = 2; a.vy = 7.5; a.onGround = false; a.kbx = dx / d * 7; a.kbz = dz / d * 7; snd(a, 1.2); } melee(); break;
      case 'stalk': { const seen = sees(p, 0.6) && d < 40; a.seen = seen; spd = seen ? 0 : d > 1.2 ? def.spd : 0; if (!seen) melee(3, 1.5); face = !seen || a.yawVis === undefined; break; }
      case 'rock': spd = d > 7 ? def.spd : 0; if (a.cd2 <= 0 && d < 18 && d > 3) { a.cd2 = 3.2; a.swing = 0.5; shoot(a, 0x7a7468, 11, 3, {lob: 1, r: 0.3}); snd(a, 0.7); } melee(3, 1.6); break;
      case 'beam': spd = d > 8 ? def.spd : d < 5 ? -def.spd : 0; ty = P.y + 2.2 + Math.sin(a.t) * 0.3;
        if (a.cd2 <= 0 && d < 14 && !a.beamT) { a.beamT = 1.0; snd(a, 0.6); }
        if (a.beamT) { a.beamT -= dt; if (!a.beam) { a.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), new THREE.MeshBasicMaterial({color: 0xff3020, transparent: true, opacity: 0.4})); scene.add(a.beam); }
          const mid = new THREE.Vector3((p.x + P.x) / 2, (p.y + 1 + P.y + 1.2) / 2, (p.z + P.z) / 2); a.beam.position.copy(mid); a.beam.scale.y = d3; a.beam.lookAt(P.x, P.y + 1.2, P.z); a.beam.rotateX(Math.PI / 2); a.beam.material.opacity = a.beamT < 0.15 ? 1 : 0.3;
          if (a.beamT <= 0) { a.beamT = 0; a.cd2 = 3.5; if (d < 15) { hit(a, 3, 'Seared by the ' + def.name + '.'); snd(a, 1.4); } scene.remove(a.beam); a.beam.geometry.dispose(); a.beam.material.dispose(); a.beam = null; } }
        melee(2, 1.5); break;
      case 'armour': spd = d > 1.8 ? def.spd : 0; if (close && a.cd <= 0) { a.cd = 2; hit(a, 3); knockPlayer(dx / d, dz / d, 10, 5); shake(0.2, 0.03); a.swing = 0.4; snd(a, 0.8); } break;
      case 'split': case 'chase': if (def.move === 'hop') { if (a.onGround && a.cd2 <= 0 && d > 1) { a.cd2 = 0.9; a.vy = 5; a.onGround = false; a.kbx = dx / d * 4; a.kbz = dz / d * 4; snd(a, 1.2); } spd = 0; } else spd = d > 1.2 ? def.spd : 0; melee(); break;
      case 'homing': spd = d > 9 ? def.spd : 0; ty = P.y + 1.5 + Math.sin(a.t * 1.3) * 0.5; if (a.cd2 <= 0 && d < 18) { a.cd2 = 3.5; shoot(a, 0xc080ff, 5, 2, {homing: 1, life: 5}); snd(a, 1); } if (a.cd <= -6 && d < 12) { a.cd = 0; blinkTo(a, false); } break;
      case 'haze': { const vis = d < 7 ? 1 : 0.15; a.vis = (a.vis || 0) + (vis - (a.vis || 0)) * Math.min(1, dt * 2); for (const m of a.mats) { m.transparent = true; m.opacity = 0.85 * a.vis; } spd = d > 1.3 ? def.spd : 0; melee(2, 1.6); break; }
      case 'aura': spd = d > 1.4 ? def.spd : 0; if (d < 3.2 && Math.abs(dy) < 2) { a.auraT = (a.auraT || 0) + dt; if (a.auraT > 1) { poisonT = Math.max(poisonT, 3); a.auraT = 0; } if (Math.random() < dt * 6) try { burst(p.x + (Math.random() - .5) * 3, p.y + 0.4, p.z + (Math.random() - .5) * 3, 0x7ac040, 2, 0.3); } catch (_) {} } melee(2, 1.4); break;
      case 'storm': { // v1.0.50: the Thunner Cloudie never strikes you - it drifts near you and zaps hostile mobs close by
        let tg = null, bd = 18; for (const m of mobs) { if (!m || m === a || m.dead || !(m.hp > 0) || !m.hostile || m.kind === a.kind || !m.g) continue; const q = m.g.position, dd = Math.hypot(q.x - p.x, q.z - p.z); if (dd < bd && Math.hypot(q.x - P.x, q.z - P.z) > 2.6) { bd = dd; tg = m; } }
        if (tg) { const q = tg.g.position; ang = Math.atan2(q.x - p.x, q.z - p.z); spd = bd > 3 ? def.spd : 0; ty = Math.max(q.y + 5, p.y - 0.5); if (a.cd2 <= 0 && bd < 10) { a.cd2 = 3 + Math.random() * 1.5; callBolt(q.x, q.z, tg, a); } }
        else { spd = d > 6 ? def.spd : 0; ty = Math.max(P.y + 5, p.y - 0.5); } break; }
      case 'bubble': if (d3 < 16) { spd = d > 6 ? def.spd : 0; ty = Math.min(P.y, p.y + 1); if (a.cd2 <= 0) { a.cd2 = 2.6; shoot(a, 0xbfe8ff, 9, 2, {lob: 1, r: 0.22}); snd(a, 1.3); } } else { spd = def.spd * 0.4; ang = a.ang + Math.sin(a.t) * 0.5; ty = p.y; } break;
      case 'summon': spd = d > 9 ? def.spd : d < 5 ? -def.spd : 0; if (a.cd2 <= 0 && d < 18) { a.cd2 = 9; const mine = mobs.filter(m => m.kind === 'nmwisp' && m.boss === a).length;
          if (mine < 2 && all().length < HARD) { const w = spawnKind('nmwisp', Math.floor(p.x), Math.floor(p.y + 1.5), Math.floor(p.z), {grp: a.grp}); w.boss = a; snd(a, 0.9); try { burst(p.x, p.y + 1.5, p.z, 0xd0ffd0, 10, 0.8); } catch (_) {} } else { shoot(a, 0x50ff90, 8, 2); } } melee(); break;
      case 'hop': if (a.onGround && a.cd2 <= 0 && d > 1.2 && d < 18) { a.cd2 = 1.1; a.vy = 7; a.onGround = false; a.kbx = dx / d * 6; a.kbz = dz / d * 6; snd(a, 1); } spd = 0; if (close && a.cd <= 0) { a.cd = 1.2; hit(a, 2); slowT = Math.max(slowT, 1); } break;
      case 'crew': spd = d > 1.2 ? def.spd : 0; ang += ((a.slot || 0) - 1) * 0.35 * Math.min(1, d / 8); melee(2, 1.3); break;
      case 'hook': spd = d > 5 ? def.spd : 0; if (a.cd2 <= 0 && d < 8 && d > 2.5) { a.cd2 = 4.5; a.hookT = 0.5; snd(a, 1.2); }
        if (a.hookT > 0) { a.hookT -= dt; if (a.hookT <= 0 && d < 9) { hit(a, 2, 'Hooked by ' + def.name + '.'); knockPlayer(-dx / d, -dz / d, 9, 3); } } melee(); break;
      case 'circle': { const o = a.t * 1.8, R = a.cd <= 0.3 ? 0.6 : 5, tx = P.x + Math.sin(o) * R, tz = P.z + Math.cos(o) * R; ang = Math.atan2(tx - p.x, tz - p.z); spd = Math.min(def.spd * 1.4, Math.hypot(tx - p.x, tz - p.z) * 3); if (d > 12) { ang = Math.atan2(dx, dz); spd = def.spd; } ty = P.y + 0.5; melee(2, 2.4); break; }
      case 'weep': spd = 0; face = false; a.ang = Math.atan2(-dx, -dz);                                   // back turned, sobbing; scream + vanish if you come close
        if ((d < 4.5 || a.angry) && a.cd <= 0) { a.cd = 6; a.angry = false; snd(a, 1.2); hit(a, 2, 'The ' + def.name + ' screamed.'); knockPlayer(dx / d, dz / d, 9, 4); shake(0.2, 0.03); blinkTo(a, false); const q = a.g.position; const an = Math.random() * 6.28; q.x = Math.max(2, Math.min(W - 2, P.x + Math.sin(an) * 14)); q.z = Math.max(2, Math.min(D - 2, P.z + Math.cos(an) * 14)); q.y = solidTop(Math.floor(q.x), Math.floor(q.z)) + 1.2; }
        ty = floorBelow(Math.floor(p.x), p.y + 0.5, Math.floor(p.z)) + 0.2; if (Math.random() < dt * 8) try { burst(p.x + (Math.random() - .5) * 2, p.y + 2.5, p.z + (Math.random() - .5) * 2, 0x9ab8d0, 1, 0.1); } catch (_) {} break;
    }
    // v1.0.11: walkers chase like the creeper — along the cached A* path round walls, not in a straight line through them
    if (def.move === 'walk' && spd > 0 && !a.frozen && ai !== 'wander' && d > 1.3 && Math.abs(ang - Math.atan2(dx, dz)) < 1e-6) { let pa = null; try { pa = pathAngle(a, P.x, P.z, P.y); } catch (_) {} if (pa !== null && isFinite(pa)) ang = pa; }
    if (face) a.ang = spd < 0 ? Math.atan2(dx, dz) : ang;
    a.yawVis = turnToward(a.yawVis, a.ang, dt * 6); a.g.rotation.y = a.yawVis;
    const mvAng = spd < 0 ? ang + Math.PI : ang, sp = Math.abs(spd);
    if (!a.frozen) {
      if (def.move === 'walk' || def.move === 'hop') { if (sp && !walkMove(a, sp, dt, mvAng) && ai === 'wander') a.wT = Math.min(a.wT || 0, 0.25); mobPhysics(a, dt); if (a.chg > 0 && a.lastX !== undefined && Math.hypot(p.x - a.lastX, p.z - a.lastZ) < sp * dt * 0.2) { a.chg = 0; a.stun = 1.5; shake(0.15, 0.02); } a.lastX = p.x; a.lastZ = p.z; }
      else if (def.move === 'float') floatMove(a, sp, dt, mvAng, ty);
      else if (def.move === 'swim') swimMove(a, sp, dt, mvAng, ty); }
    // idle sounds
    a.sndT -= dt; if (a.sndT <= 0) { a.sndT = 5 + Math.random() * 6; if (d < 24) snd(a, 1); }
    // animation
    const moving = sp > 0 || !a.onGround; a.walk += dt * (moving ? 8 : 0); const sw = moving ? Math.sin(a.walk) * 0.6 : 0;
    if (a.ll) { a.ll.rotation.x = sw; a.rl.rotation.x = -sw; }
    if (a.legs4) a.legs4.forEach((L, i) => L.rotation.x = (i === 0 || i === 3 ? 1 : -1) * Math.sin(a.t * 14) * 0.6);
    if (a.swing > 0) a.swing -= dt;
    if (a.la) { const reach = /walk/.test(def.move) && /^nm(09|13|26)$/.test(a.kind) ? -1.4 : 0; const sk = a.swing > 0 ? -1.6 : 0;
      a.la.rotation.x = reach + (reach ? 0 : -sw * 0.8) + Math.sin(a.t * 2) * 0.05; a.ra.rotation.x = reach + sk + (reach ? 0 : sw * 0.8); if (def.move === 'float') { a.la.rotation.x = -0.6 + Math.sin(a.t * 2) * 0.2; a.ra.rotation.x = -0.6 + sk + Math.cos(a.t * 2) * 0.2; } }
    if (def.move === 'float') a.rig.rotation.z = Math.sin(a.t * 1.6) * 0.06;
    if (def.move === 'swim' && !def.flat) { const wet = inWater(p), sw2 = wet && sp > 0.3 ? 1.15 : wet ? 0.35 : 0; a.swimK = (a.swimK || 0) + (sw2 - (a.swimK || 0)) * Math.min(1, dt * 3); a.rig.rotation.x = a.swimK; a.rig.rotation.z = Math.sin(a.t * 1.6) * 0.08;
      if (wet && a.ll) { const k = Math.sin(a.t * 9) * 0.5; a.ll.rotation.x = k; a.rl.rotation.x = -k; } if (wet && a.la && sp > 0.3) { a.la.rotation.x = -2.6 + Math.sin(a.t * 3) * 0.6; a.ra.rotation.x = -2.6 - Math.sin(a.t * 3) * 0.6; }
      if (wet && Math.random() < dt * 2) try { burst(p.x, p.y + 1.6, p.z, 0xd0f0ff, 1, 0.1); } catch (_) {} }
    if (a.manim) try { a.manim(a, dt, {mv: moving, atk: a.swing > 0 ? a.swing : 0, t: a.t, d}); } catch (e) { if (!U.err) U.err = 'anim ' + a.kind + ' ' + String(e && e.stack || e); }
    if ((a.lodT = (a.lodT || 0) - dt) <= 0 && a.lod) { a.lodT = 0.5; const v = d < (PH ? 14 : 22); if (v !== a.lodOn) { a.lodOn = v; for (const o of a.lod) o.visible = v; } }
    if (def.body === 'blob') { const k = a.onGround ? 1 + Math.sin(a.t * 6) * 0.06 : 1.15; a.rig.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)); }
    if (a.fade > 0) for (const m of a.mats) { m.transparent = true; m.opacity = Math.max(0, 1 - a.fade / 1.5); }
    const f = a.flash > 0 ? 1 : 0; for (const m of a.mats) if (m.emissive && m.userData.e0) { if (f) m.emissive.setRGB(0.6, 0, 0); else m.emissive.copy(m.userData.e0); } }
  // ---- procedural sounds: 'nm:<type>:<pitch>' ----
  const ps = playSound; playSound = function (kind, vol, pan, m) {
    if (typeof kind !== 'string' || kind.slice(0, 3) !== 'nm:') return ps.apply(this, arguments);
    try { if (!AC || vol <= 0.001) return; const [, ty, pq] = kind.split(':'), k = +pq || 1, t = AC.currentTime, out = outNode(Math.min(1, vol) * 0.55, pan || 0);
      switch (ty) {
        case 'moan': osc('triangle', 210 * k, 150 * k, t, 1.2, out, 0.35); osc('sine', 105 * k, 80 * k, t + 0.1, 1.1, out, 0.2); noiseHit(t, 1.0, 'lowpass', 500, out, 0.08); break;
        case 'growl': osc('sawtooth', 95 * k, 60 * k, t, 0.7, out, 0.3); noiseHit(t, 0.6, 'lowpass', 320 * k, out, 0.25); break;
        case 'shriek': osc('sawtooth', 900 * k, 1500 * k, t, 0.45, out, 0.18); osc('square', 1200 * k, 700 * k, t + 0.1, 0.4, out, 0.08); noiseHit(t, 0.4, 'bandpass', 2500, out, 0.12, 2); break;
        case 'clank': noiseHit(t, 0.12, 'bandpass', 2600 * k, out, 0.4, 3); osc('triangle', 320 * k, 300 * k, t, 0.35, out, 0.25); osc('square', 640 * k, 610 * k, t + 0.01, 0.15, out, 0.06); break;
        case 'gurgle': for (let i = 0; i < 6; i++) osc('sine', (150 + Math.random() * 250) * k, (120 + Math.random() * 300) * k, t + i * 0.08, 0.07, out, 0.25); break;
        case 'cackle': for (let i = 0; i < 6; i++) osc('square', (i % 2 ? 520 : 640) * k, (i % 2 ? 470 : 560) * k, t + i * 0.11, 0.08, out, 0.12); break;
        case 'beep': osc('square', 1000 * k, 1000 * k, t, 0.08, out, 0.12); osc('square', 1400 * k, 1400 * k, t + 0.12, 0.08, out, 0.1); break;
        case 'zap': osc('sawtooth', 1300 * k, 200 * k, t, 0.28, out, 0.18); noiseHit(t, 0.2, 'highpass', 3000, out, 0.15); break;
        case 'whisper': noiseHit(t, 1.1, 'bandpass', 2800 * k, out, 0.22, 4, 1800 * k); noiseHit(t + 0.3, 0.8, 'bandpass', 3600 * k, out, 0.12, 5); break;
        case 'mystic': osc('sine', 523 * k, 530 * k, t, 1.8, out, 0.1); osc('sine', 659 * k, 665 * k, t + 0.25, 1.6, out, 0.08); osc('sine', 784 * k, 790 * k, t + 0.5, 1.5, out, 0.07); osc('triangle', 1046 * k, 1050 * k, t + 0.8, 1.2, out, 0.04); break;
        case 'neigh': osc('sawtooth', 520 * k, 900 * k, t, 0.25, out, 0.1); osc('sawtooth', 900 * k, 420 * k, t + 0.22, 0.7, out, 0.11); osc('triangle', 300 * k, 260 * k, t + 0.1, 0.8, out, 0.08); noiseHit(t, 0.6, 'bandpass', 1400 * k, out, 0.05, 3); break;
        case 'chime': osc('sine', 880 * k, 870 * k, t, 1.1, out, 0.15); osc('sine', 1320 * k, 1310 * k, t + 0.15, 1.0, out, 0.1); osc('sine', 1760 * k, 1750 * k, t + 0.3, 0.9, out, 0.06); break;
        case 'drum': for (let i = 0; i < 3; i++) { osc('sine', 120 * k, 50, t + i * 0.18, 0.22, out, 0.45); noiseHit(t + i * 0.18, 0.06, 'lowpass', 900, out, 0.2); } break;
        case 'thunder': noiseHit(t, 2.2, 'lowpass', 220, out, 0.6); osc('sine', 60, 30, t, 1.2, out, 0.4); noiseHit(t, 0.15, 'highpass', 2000, out, 0.3); break;
        case 'croak': for (let i = 0; i < 2; i++) osc('sawtooth', 140 * k, 90 * k, t + i * 0.22, 0.18, out, 0.25); break;
        case 'howl': osc('sine', 380 * k, 700 * k, t, 0.6, out, 0.2); osc('sine', 700 * k, 450 * k, t + 0.55, 0.9, out, 0.2); osc('triangle', 760 * k, 900 * k, t, 1.2, out, 0.04); break;
        default: osc('triangle', 300 * k, 200 * k, t, 0.4, out, 0.2); } } catch (_) {} };
  // ---- hooks into the mob system (same pattern as the night spider) ----
  const um = updateMobs; updateMobs = function (dt) { const sp = []; for (let i = mobs.length - 1; i >= 0; i--) if (isNM(mobs[i])) { sp.push(mobs[i]); mobs.splice(i, 1); }
    try { return um.apply(this, arguments); } finally { for (const a of sp) mobs.push(a); if (!paused) { for (const a of sp) { if (mobs.indexOf(a) < 0) continue; try { step(a, dt); } catch (e) { if (!U.err) U.err = String(e && e.stack || e); } }
        try { stepCorpses(dt); stepShots(dt); stepBolts(dt); effects(dt); trySpawn(dt); } catch (e) { if (!U.err) U.err = String(e && e.stack || e); } } } };
  const dmO = damageMob; damageMob = function (a, dmg, byPlayer) { if (isNM(a)) { const p = a.g.position;
      if (a.kind === 'nm01') { const fx = Math.sin(a.yawVis), fz = Math.cos(a.yawVis), dx = P.x - p.x, dz = P.z - p.z, d = Math.hypot(dx, dz) || 1; if ((fx * dx + fz * dz) / d > 0.3) { dmg *= 0.5; snd(a, 1.4); } }
      else if (a.kind === 'nm17') { dmg *= 0.6; snd(a, 1.3); }
      else if (a.kind === 'nm12' && byPlayer) { a.hits = (a.hits || 0) + 1; if (a.hits % 3 === 0) { snd(a, 1.5); a.parryT = 0.4; try { playSound('nm:clank:1.3', 0.6, 0); burst(p.x, p.y + 1.4, p.z, 0xfff0a0, 6, 0.5); } catch (_) {} return; } }
      else if (a.kind === 'nm05' && byPlayer && Math.random() < 0.4) { a.cd2 = Math.min(a.cd2, 0.3); }
      else if (a.kind === 'nm29') a.angry = true;
      else if (a.kind === 'nm14') a.seenHit = 1;
      if (a.frozen) a.frozen = false; }
    return dmO.call(this, a, dmg, byPlayer); };
  const drop = (id, n, p) => { if (n > 0 && id && (typeof NAMES === 'undefined' || NAMES[id])) dropItem(id, n, p.x, p.y + 0.6, p.z, (Math.random() - .5) * 2.5, 3.5, (Math.random() - .5) * 2.5, 0.4); };
  const km = killMob; killMob = function (a) { if (isNM(a)) { const p = a.g.position.clone(), def = a.def; U.killed++;
      try { burst(p.x, p.y + 0.8, p.z, 0xb0b8c8, 16, 1); snd(a, 0.7); } catch (_) {}
      try { for (const [id, lo, hi, ch] of def.drop || []) { if (ch && Math.random() > ch) continue; drop(id === 11 ? IT.STICK : id, lo + Math.floor(Math.random() * (hi - lo + 1)), p); } } catch (_) {}
      try { if (window.dropXP) dropXP(p.x, p.y, p.z, def.minion ? 1 : 6); } catch (_) {}
      if (a.kind === 'nm18') for (let i = 0; i < 2; i++) { const b = spawnKind('nmdrop', Math.floor(p.x), Math.floor(p.y), Math.floor(p.z), {grp: a.grp}); b.kbx = (i ? 1 : -1) * 3; b.vy = 4; b.onGround = false; }
      kill(a, true, true); return; }
    return km.apply(this, arguments); };
  const rmO = removeMob; removeMob = function (a) { if (a && a.beam) { try { scene.remove(a.beam); a.beam.geometry.dispose(); a.beam.material.dispose(); } catch (_) {} a.beam = null; } return rmO.apply(this, arguments); };
  const ew = enterWorld; enterWorld = function () { for (let i = mobs.length - 1; i >= 0; i--) if (isNM(mobs[i])) { try { removeMob(mobs[i]); } catch (_) {} } while (CORPSES.length) endCorpse(CORPSES.pop()); clearFx(); return ew.apply(this, arguments); };
  U.clear = () => { for (let i = mobs.length - 1; i >= 0; i--) if (isNM(mobs[i])) { try { removeMob(mobs[i]); } catch (_) {} } while (CORPSES.length) endCorpse(CORPSES.pop()); clearFx(); };
  U.state = () => ({alive: all().map(a => a.kind), shots: PR.length, bolts: BOLTS.length, slowT, poisonT, err: U.err});
;try{__X['nm']=Object.assign(__X['nm']||{},{blade:__g(()=>blade),blinkTo:__g(()=>blinkTo),build:__g(()=>build),buildPic:__g(()=>buildPic),callBolt:__g(()=>callBolt),claws:__g(()=>claws),clearFx:__g(()=>clearFx),corpse:__g(()=>corpse),deepSpot:__g(()=>deepSpot),effects:__g(()=>effects),endCorpse:__g(()=>endCorpse),eyes:__g(()=>eyes),faceTex:__g(()=>faceTex),findSpot:__g(()=>findSpot),floatMove:__g(()=>floatMove),homeOf:__g(()=>homeOf),humanoid:__g(()=>humanoid),kill:__g(()=>kill),kit:__g(()=>kit),man:__g(()=>man),openWater:__g(()=>openWater),paint:__g(()=>paint),pic:__g(()=>pic),shoot:__g(()=>shoot),spawnKind:__g(()=>spawnKind),step:__g(()=>step),stepBolts:__g(()=>stepBolts),stepCorpses:__g(()=>stepCorpses),stepShots:__g(()=>stepShots),strands:__g(()=>strands),swimMove:__g(()=>swimMove),tex:__g(()=>tex),trySpawn:__g(()=>trySpawn),walkMove:__g(()=>walkMove),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})();
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['canine'] = function(__S, __X, __g){ with(__S){ 
(function mobs1267(WIN) {;try{__X['canine']=Object.assign(__X['canine']||{},{acx:__g(()=>acx),addBox:__g(()=>addBox),animateCanine:__g(()=>animateCanine),applyLook:__g(()=>applyLook),box:__g(()=>box),buildCanine:__g(()=>buildCanine),chunkCount:__g(()=>chunkCount),despawnAnimal:__g(()=>despawnAnimal),ditherFill:__g(()=>ditherFill),dogKey:__g(()=>dogKey),ensureCat:__g(()=>ensureCat),ensureHagModelWrap:__g(()=>ensureHagModelWrap),findHag:__g(()=>findHag),findPackSpot:__g(()=>findPackSpot),furTex:__g(()=>furTex),goToward:__g(()=>goToward),groundAt:__g(()=>groundAt),hagHairTex:__g(()=>hagHairTex),hagSkinTex:__g(()=>hagSkinTex),heartsAt:__g(()=>heartsAt),hexRgb:__g(()=>hexRgb),hiss:__g(()=>hiss),hook:__g(()=>hook),hookSounds:__g(()=>hookSounds),loadDogs:__g(()=>loadDogs),looksFor:__g(()=>looksFor),makeAnimal:__g(()=>makeAnimal),makeTex:__g(()=>makeTex),mat:__g(()=>mat),nearTree:__g(()=>nearTree),nearestTamedDog:__g(()=>nearestTamedDog),placeAnimal:__g(()=>placeAnimal),playBark:__g(()=>playBark),playHagVoice:__g(()=>playHagVoice),playHowl:__g(()=>playHowl),playMew:__g(()=>playMew),playWolfGrowl:__g(()=>playWolfGrowl),pollPadLT:__g(()=>pollPadLT),saveDogs:__g(()=>saveDogs),spawnPack:__g(()=>spawnPack),stepAnimal:__g(()=>stepAnimal),stepCat:__g(()=>stepCat),stepDog:__g(()=>stepDog),stepWolf:__g(()=>stepWolf),tameWolf:__g(()=>tameWolf),tone:__g(()=>tone),tryFeed:__g(()=>tryFeed),tryToggleSit:__g(()=>tryToggleSit),upgradeHagVisual:__g(()=>upgradeHagVisual),upgradeLiveHags:__g(()=>upgradeLiveHags),wildCount:__g(()=>wildCount)})}catch(_e){};
  const U = WIN.__mobs1267 = {
    on: 0, err: null, version: '1.2.67-wolf-hag',
    wolves: 0, dogs: 0, cats: 0, packs: 0, tamed: 0, sits: 0,
    hagUp: 0, frames: 0
  };
  const T3 = WIN.THREE;
  if (!T3) return;
  const ERR = (w, e) => { if (!U.err) U.err = w + ' ' + String(e && e.stack || e).slice(0, 240); };

  const BONE_ID = () => { try { return (typeof IT !== 'undefined' && IT.BONE) || 171; } catch (_) { return 171; } };

  /* ---------- procedural paletted textures (Bayer dither, AO) ---------- */
  const BAYER8 = [
    0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26,
    12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25,
    15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21
  ];
  const TEX = {};
  function hexRgb(h) { return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; }
  function makeTex(key, paint, n) {
    if (TEX[key]) return TEX[key];
    n = n || 64;
    const c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d');
    paint(g, n);
    const tex = new T3.CanvasTexture(c);
    tex.magFilter = T3.NearestFilter; tex.minFilter = T3.NearestFilter;
    tex.wrapS = tex.wrapT = T3.RepeatWrapping;
    tex.generateMipmaps = false;
    TEX[key] = tex;
    return tex;
  }
  function ditherFill(g, n, ramp, aoFn) {
    const img = g.getImageData(0, 0, n, n), d = img.data;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let t = (typeof aoFn === 'function' ? aoFn(x / n, y / n) : 0.55);
      t += (BAYER8[(y & 7) * 8 + (x & 7)] / 64 - 0.5) * 0.12;
      t = Math.max(0, Math.min(0.999, t));
      const i = Math.min(ramp.length - 1, (t * ramp.length) | 0);
      const c = hexRgb(ramp[i]), o = (y * n + x) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }
  const WOLF_RAMP = [0x2a2420, 0x3a3430, 0x524840, 0x6a5e52, 0x8a7c6c, 0xa89884, 0xc4b49a];
  const WOLF_BELLY = [0x5a5044, 0x7a6e60, 0x9a8c7a, 0xb8a890, 0xd0c4b0];
  const COLLIE_BLK = [0x0c0c0e, 0x16161a, 0x222228, 0x32323a, 0x4a4a54];
  const COLLIE_WHT = [0xb8b0a4, 0xd0cac0, 0xe8e4dc, 0xf4f2ec, 0xffffff];
  const COLLIE_TAN = [0x6a3a18, 0x8a5220, 0xb06a2c, 0xc88440, 0xe0a060];
  const CAT_RAMP = [0x050506, 0x0c0c10, 0x16161c, 0x24242c, 0x3a3a44];
  const HAG_SKIN = [0x8a7e70, 0xa89888, 0xc0b09c, 0xd4c6b0, 0xe4d8c4, 0xf0e8d8];
  const HAG_HAIR = [0x4a4a48, 0x6a6a66, 0x888880, 0xa4a49a, 0xc0c0b6];

  function furTex(key, ramp, dens) {
    return makeTex(key, function (g, n) {
      ditherFill(g, n, ramp, function (u, v) {
        const stripe = Math.sin(u * 28 + v * 6) * 0.04;
        const edge = Math.min(u, 1 - u, v, 1 - v) * 2;
        return 0.48 + stripe - (1 - Math.min(1, edge)) * 0.18 + (dens || 0);
      });
      /* sparse longer-fur strokes */
      g.globalAlpha = 0.18;
      for (let i = 0; i < n * 2; i++) {
        g.strokeStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.4)';
        g.beginPath();
        const x = Math.random() * n, y = Math.random() * n;
        g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 3, y + 3 + Math.random() * 5);
        g.stroke();
      }
      g.globalAlpha = 1;
    }, 64);
  }
  function hagSkinTex() {
    return makeTex('hag-skin', function (g, n) {
      ditherFill(g, n, HAG_SKIN, function (u, v) {
        const wrinkle = Math.abs(Math.sin(v * 18)) * 0.07;
        const socket = (function () {
          const dx = Math.abs(u - 0.32), dy = Math.abs(v - 0.42);
          const a = Math.hypot(dx * 1.6, dy * 2.1);
          const dx2 = Math.abs(u - 0.68), b = Math.hypot(dx2 * 1.6, dy * 2.1);
          return Math.max(0, 0.55 - Math.min(a, b) * 1.4);
        })();
        return 0.62 - wrinkle - socket * 0.7 - (v < 0.18 ? 0.1 : 0);
      });
    }, 128);
  }
  function hagHairTex() {
    return makeTex('hag-hair', function (g, n) {
      ditherFill(g, n, HAG_HAIR, function (u, v) { return 0.4 + Math.sin(u * 40) * 0.08 - v * 0.15; });
    }, 64);
  }

  function mat(map, color, opts) {
    const m = new T3.MeshLambertMaterial({
      map: map || null,
      color: color != null ? color : 0xffffff,
      flatShading: true,
      transparent: !!(opts && opts.trans),
      opacity: opts && opts.op != null ? opts.op : 1
    });
    if (opts && opts.em != null) {
      m.emissive = new T3.Color(opts.em);
      m.emissiveIntensity = opts.ei != null ? opts.ei : 0.65;
    }
    return m;
  }

  const GEO = {};
  function box(w, h, d) {
    const k = 'b' + [w, h, d].join(',');
    if (!GEO[k]) GEO[k] = new T3.BoxGeometry(w, h, d);
    return GEO[k];
  }
  function addBox(parent, w, h, d, material, x, y, z, rx, ry, rz) {
    const m = new T3.Mesh(box(w, h, d), material);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
    m.castShadow = false; m.frustumCulled = false;
    parent.add(m);
    return m;
  }

  /* ---------- canine / cat kit ---------- */
  function looksFor(style) {
    if (style === 'dog') {
      return {
        body: mat(furTex('collie-blk', COLLIE_BLK), 0x222228),
        belly: mat(furTex('collie-wht', COLLIE_WHT), 0xe8e4dc),
        tan: mat(furTex('collie-tan', COLLIE_TAN), 0xb06a2c),
        ruff: mat(furTex('collie-wht2', COLLIE_WHT, 0.08), 0xf0ece4),
        eye: mat(null, 0x2a1a0a),
        glow: null,
        nose: mat(null, 0x1a1210)
      };
    }
    if (style === 'cat') {
      return {
        body: mat(furTex('cat-blk', CAT_RAMP), 0x121216),
        belly: mat(furTex('cat-blk2', CAT_RAMP, -0.05), 0x1a1a22),
        tan: mat(furTex('cat-blk3', CAT_RAMP), 0x16161c),
        ruff: null,
        eye: mat(null, 0xf0d050, { em: 0xc8a020, ei: 0.55 }),
        glow: null,
        nose: mat(null, 0x2a1a18)
      };
    }
    return {
      body: mat(furTex('wolf-fur', WOLF_RAMP), 0x6a5e52),
      belly: mat(furTex('wolf-belly', WOLF_BELLY), 0xb8a890),
      tan: mat(furTex('wolf-fur2', WOLF_RAMP, -0.05), 0x524840),
      ruff: null,
      eye: mat(null, 0xd0b040, { em: 0x887010, ei: 0.35 }),
      glow: null,
      nose: mat(null, 0x1a1210)
    };
  }

  function buildCanine(style) {
    const cat = style === 'cat';
    const S = cat ? 0.48 : 1;
    const L = looksFor(style);
    const mats = [L.body, L.belly, L.tan, L.nose, L.eye];
    if (L.ruff) mats.push(L.ruff);
    const g = new T3.Group();
    const body = new T3.Group(); body.position.y = 0.42 * S; g.add(body);
    /* torso: chest + loin, slightly arched */
    const chest = addBox(body, 0.36 * S, 0.34 * S, 0.44 * S, L.body, 0, 0.04 * S, 0.08 * S);
    const loin = addBox(body, 0.32 * S, 0.30 * S, 0.38 * S, L.body, 0, 0.00 * S, -0.28 * S);
    const belly = addBox(body, 0.26 * S, 0.16 * S, 0.50 * S, L.belly, 0, -0.12 * S, -0.06 * S);
    if (L.ruff) addBox(body, 0.42 * S, 0.28 * S, 0.28 * S, L.ruff, 0, 0.10 * S, 0.22 * S);
    /* neck + head */
    const neck = addBox(body, 0.18 * S, 0.18 * S, 0.22 * S, L.body, 0, 0.12 * S, 0.30 * S, -0.35);
    const head = new T3.Group(); head.position.set(0, 0.22 * S, 0.46 * S); body.add(head);
    addBox(head, 0.26 * S, 0.24 * S, 0.26 * S, L.body, 0, 0, 0);
    if (style === 'dog') addBox(head, 0.10 * S, 0.16 * S, 0.22 * S, L.ruff, 0, 0.04 * S, 0.02 * S); /* blaze */
    const snout = addBox(head, 0.14 * S, 0.12 * S, 0.20 * S, style === 'dog' ? L.ruff : L.belly, 0, -0.04 * S, 0.18 * S);
    const jaw = addBox(head, 0.12 * S, 0.06 * S, 0.16 * S, L.belly, 0, -0.10 * S, 0.16 * S);
    addBox(head, 0.07 * S, 0.05 * S, 0.06 * S, L.nose, 0, -0.01 * S, 0.28 * S);
    /* ears: wolf upright pointed; collie half-fold; cat tall triangles as boxes */
    const earH = cat ? 0.16 : (style === 'dog' ? 0.12 : 0.16);
    const earL = addBox(head, 0.08 * S, earH * S, 0.06 * S, style === 'dog' ? L.tan : L.body, -0.10 * S, 0.16 * S, -0.04 * S, style === 'dog' ? 0.5 : 0.15, 0, -0.2);
    const earR = addBox(head, 0.08 * S, earH * S, 0.06 * S, style === 'dog' ? L.tan : L.body,  0.10 * S, 0.16 * S, -0.04 * S, style === 'dog' ? 0.5 : 0.15, 0,  0.2);
    const eyeL = addBox(head, 0.05 * S, 0.04 * S, 0.03 * S, L.eye, -0.07 * S, 0.05 * S, 0.13 * S);
    const eyeR = addBox(head, 0.05 * S, 0.04 * S, 0.03 * S, L.eye,  0.07 * S, 0.05 * S, 0.13 * S);
    if (style === 'dog') {
      addBox(head, 0.06 * S, 0.03 * S, 0.02 * S, L.tan, -0.08 * S, 0.09 * S, 0.12 * S); /* tan brow */
      addBox(head, 0.06 * S, 0.03 * S, 0.02 * S, L.tan,  0.08 * S, 0.09 * S, 0.12 * S);
    }
    /* legs: 0 FL, 1 FR, 2 BL, 3 BR. Pivot at the top of the upper leg. */
    const legs = [];
    const feet = [];
    const places = [
      [-0.13, 0.06,  0.22],
      [ 0.13, 0.06,  0.22],
      [-0.13, 0.04, -0.36],
      [ 0.13, 0.04, -0.36]
    ];
    for (let i = 0; i < 4; i++) {
      const lg = new T3.Group();
      const p = places[i];
      lg.position.set(p[0] * S, p[1] * S, p[2] * S);
      body.add(lg);
      const rear = i >= 2;
      const upperMat = (style === 'dog' && rear) ? L.tan : L.body;
      const lowerMat = style === 'dog' ? L.tan : L.body;
      const uh = (rear ? 0.24 : 0.22) * S, lh = 0.22 * S;
      addBox(lg, 0.09 * S, uh, 0.10 * S, upperMat, 0, -uh * 0.5, 0);
      const low = new T3.Group(); low.position.y = -uh; lg.add(low);
      addBox(low, 0.08 * S, lh, 0.09 * S, lowerMat, 0, -lh * 0.5, 0);
      const paw = addBox(low, 0.10 * S, 0.05 * S, 0.14 * S, style === 'dog' ? L.ruff || L.belly : L.belly, 0, -lh, 0.02 * S);
      legs.push(lg);
      feet.push({ low: low, paw: paw, uh: uh, lh: lh });
    }
    /* tail */
    const tail = new T3.Group();
    tail.position.set(0, 0.10 * S, -0.48 * S);
    body.add(tail);
    const tailMat = style === 'dog' ? L.ruff || L.body : (cat ? L.body : L.body);
    addBox(tail, cat ? 0.05 * S : 0.08 * S, cat ? 0.05 * S : 0.08 * S, cat ? 0.28 * S : 0.36 * S, tailMat, 0, 0, -0.16 * S);
    if (style === 'dog') addBox(tail, 0.07 * S, 0.07 * S, 0.16 * S, L.ruff, 0, 0.01 * S, -0.32 * S);
    if (cat) tail.rotation.x = -0.9; else tail.rotation.x = -0.35;

    const parts = { body: body, head: head, jaw: jaw, legs: legs, feet: feet, tail: tail, ears: [earL, earR], eyes: [eyeL, eyeR], S: S, style: style };
    return { g: g, mats: mats, parts: parts, hitY: 0.50 * S + 0.15, hitR: 0.42 * S + 0.15, tall: (cat ? 0.55 : 0.95) };
  }

  function applyLook(a, style) {
    try {
      const built = buildCanine(style);
      /* swap the visual child graph, keep the root group and world pose */
      const old = a.g;
      const pos = old.position.clone(), rot = old.rotation.clone();
      while (old.children.length) old.remove(old.children[0]);
      while (built.g.children.length) old.add(built.g.children[0]);
      a.parts = built.parts;
      a.mats = built.mats;
      a.look = style;
      a.g.position.copy(pos); a.g.rotation.copy(rot);
      /* keep a.legs / a.head so a generic pass is safe if we are ever left in the array */
      a.legs = built.parts.legs;
      a.head = built.parts.head;
    } catch (e) { ERR('look', e); }
  }

  function animateCanine(a, dt) {
    const p = a.parts; if (!p) return;
    const S = p.S || 1;
    const sit = !!a.sitting;
    const moving = !!a.moving && !sit;
    const bite = a.biteAnim || 0;
    const sniff = a.sniff || 0;
    const tilt = a.tilt || 0;
    a.walk = (a.walk || 0) + (moving ? dt * (a.gait || 8) : 0);
    const w = a.walk;
    /* trot: diagonal pairs */
    for (let i = 0; i < 4; i++) {
      const lg = p.legs[i], ft = p.feet[i];
      if (!lg) continue;
      const phase = w + ((i === 0 || i === 3) ? 0 : Math.PI);
      const swing = moving ? Math.sin(phase) * 0.55 : 0;
      const sitK = sit ? (i >= 2 ? 1 : 0.35) : 0;
      lg.rotation.x = swing * (1 - sitK) + sitK * (i >= 2 ? 1.15 : 0.35);
      if (ft && ft.low) ft.low.rotation.x = (moving ? Math.max(0, -Math.sin(phase)) * 0.35 : 0) + sitK * (i >= 2 ? 0.8 : 0.15);
    }
    /* body sit: lower and tilt */
    const wantY = sit ? 0.22 * S : 0.42 * S;
    p.body.position.y += (wantY - p.body.position.y) * Math.min(1, dt * 8);
    p.body.rotation.x += (((sit ? -0.28 : 0) + (a.moving ? Math.sin(w) * 0.03 : 0)) - p.body.rotation.x) * Math.min(1, dt * 8);
    /* tail wag */
    const wag = (sit || (a.tamed && !a.angry)) ? 6 : (moving ? 10 : 2.2);
    const wagA = sit ? 0.55 : (a.tamed ? 0.35 : 0.18);
    p.tail.rotation.z = Math.sin((a.t0 || 0) * wag) * wagA;
    p.tail.rotation.x = (p.style === 'cat' ? -0.9 : -0.35) + (sit ? 0.2 : 0) + Math.sin((a.t0 || 0) * 3) * 0.08;
    /* head tilt, sniff, bite */
    p.head.rotation.z += (tilt - p.head.rotation.z) * Math.min(1, dt * 6);
    p.head.rotation.x += ((sniff * 0.7 + bite * -0.35 + (sit ? 0.15 : 0)) - p.head.rotation.x) * Math.min(1, dt * 8);
    if (p.jaw) p.jaw.rotation.x = bite * 0.6 + Math.sin((a.t0 || 0) * 1.4) * 0.03;
  }

  /* ---------- spawn a wolf / dog / cat into `mobs` ---------- */
  function makeAnimal(style, opts) {
    opts = opts || {};
    const built = buildCanine(style);
    const a = {
      kind: style === 'cat' ? 'blackcat' : 'wolf',
      look: style,
      __1267: 1,
      g: built.g,
      mats: built.mats,
      parts: built.parts,
      legs: built.parts.legs,
      head: built.parts.head,
      hp: style === 'cat' ? 6 : (style === 'dog' ? 16 : 12),
      maxHp: style === 'cat' ? 6 : (style === 'dog' ? 16 : 12),
      hitY: built.hitY,
      hitR: built.hitR,
      tall: built.tall,
      speed: style === 'cat' ? 3.6 : 4.4,
      hostile: false,
      shaded: 1,          /* never catch fire in daylight */
      named: style === 'cat' ? 'Black Cat' : null,
      tamed: style === 'dog' ? 1 : 0,
      sitting: 0,
      packId: opts.packId || null,
      owner: opts.owner || null,
      temper: 0,
      angry: 0,
      moving: false,
      ang: Math.random() * Math.PI * 2,
      yawVis: 0,
      timer: 1 + Math.random() * 3,
      flash: 0, kbx: 0, kbz: 0, vy: 0, onGround: true,
      burning: 0, fire: 0, fireTick: 0,
      walk: Math.random() * 6, sndT: 2 + Math.random() * 6,
      biteCd: 0, biteAnim: 0, sniff: 0, tilt: 0, t0: Math.random() * 20,
      skipPhys: false,
      flee: 0, goal: null, path: null
    };
    if (style === 'dog') { a.named = 'Scottish Dog'; U.dogs++; U.tamed++; }
    else if (style === 'cat') U.cats++;
    else U.wolves++;
    return a;
  }

  function placeAnimal(a, x, y, z) {
    a.g.position.set(x, y, z);
    try { if (typeof scene !== 'undefined' && scene) scene.add(a.g); } catch (_) {}
    try { if (typeof mobs !== 'undefined' && mobs) mobs.push(a); } catch (_) {}
    return a;
  }

  function groundAt(x, z) {
    try {
      const gx = Math.floor(x), gz = Math.floor(z);
      if (typeof solidTop === 'function') return solidTop(gx, gz) + 1;
      if (typeof skyTop === 'function') return skyTop(gx, gz) + 1;
      if (typeof groundTop === 'function') return groundTop(gx, gz) + 1;
    } catch (_) {}
    try { return P.y; } catch (__) { return 8; }
  }

  function findPackSpot() {
    try {
      const baseY = P.yaw || 0;
      for (let t = 0; t < 14; t++) {
        const ang = baseY + (Math.random() - 0.5) * 2.6 + (t % 2 ? Math.PI : 0);
        const r = 16 + Math.random() * 16;
        const x = P.x + Math.sin(ang) * r, z = P.z + Math.cos(ang) * r;
        const gx = Math.floor(x), gz = Math.floor(z);
        const WW = (typeof W === "number") ? W : 56, DD = (typeof D === "number") ? D : 56;
        if (gx < 4 || gz < 4 || gx >= WW - 4 || gz >= DD - 4) continue;
        const y = groundAt(x, z);
        if (!(y > 2)) continue;
        let id = 0;
        try { id = (typeof getBlock === 'function' ? getBlock(gx, y - 1, gz) : getB(gx, y - 1, gz)) | 0; } catch (_) {}
        const water = (typeof T !== 'undefined' && T.WATER) || 5;
        if (id === water) continue;
        return [x, y, z];
      }
    } catch (e) { ERR('spot', e); }
    return null;
  }

  function spawnPack() {
    /* 1.2.73: only near trees (log or leaves), groups of at most 3, 4-8 blocks apart. */
    function nearTree(x, y, z, radius) {
      radius = radius || 5;
      const gx = Math.floor(x), gy = Math.floor(y || 0), gz = Math.floor(z);
      const leafy = (typeof LEAFY !== 'undefined') ? LEAFY : null;
      const loggy = (typeof LOGGY !== 'undefined') ? LOGGY : null;
      const Tref = (typeof T !== 'undefined') ? T : {};
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          if (dx * dx + dz * dz > radius * radius) continue;
          for (let dy = -3; dy <= 8; dy++) {
            let id = 0;
            try { id = (typeof getBlock === 'function' ? getBlock(gx + dx, gy + dy, gz + dz) : (typeof getB === 'function' ? getB(gx + dx, gy + dy, gz + dz) : 0)) | 0; } catch (_) {}
            if (!id) continue;
            if (loggy && loggy[id]) return true;
            if (leafy && leafy[id]) return true;
            if (Tref && (id === Tref.LOG || id === Tref.LEAVES)) return true;
          }
        }
      }
      return false;
    }
    function chunkCount(x, z) {
      const cx = Math.floor(x / 16), cz = Math.floor(z / 16);
      try {
        return mobs.filter(function (a) {
          if (!a || !a.__1267 || a.kind !== 'wolf' || a.tamed) return false;
          const p = a.g && a.g.position;
          if (!p) return false;
          return Math.floor(p.x / 16) === cx && Math.floor(p.z / 16) === cz;
        }).length;
      } catch (_) { return 0; }
    }
    let spot = null;
    for (let attempt = 0; attempt < 10; attempt++) {
      const s = findPackSpot();
      if (s && nearTree(s[0], s[1], s[2], 5) && chunkCount(s[0], s[2]) < 3) { spot = s; break; }
    }
    if (!spot) return null;
    const n = Math.min(3, 1 + Math.floor(Math.random() * 3));
    const packId = 'w' + Date.now().toString(36) + Math.floor(Math.random() * 999);
    const out = [];
    const used = [];
    for (let i = 0; i < n; i++) {
      let px = spot[0], pz = spot[2], ok = false;
      for (let t = 0; t < 20; t++) {
        const ang = (i / Math.max(1, n)) * Math.PI * 2 + (Math.random() - 0.5) * 0.6;
        const r = 4 + Math.random() * 4;
        px = spot[0] + Math.cos(ang) * r;
        pz = spot[2] + Math.sin(ang) * r;
        ok = used.every(function (u) { return Math.hypot(px - u[0], pz - u[1]) >= 4; });
        if (ok || !used.length) { ok = true; break; }
      }
      if (!ok && used.length) {
        const ang = (i / Math.max(1, n)) * Math.PI * 2;
        px = spot[0] + Math.cos(ang) * 6;
        pz = spot[2] + Math.sin(ang) * 6;
      }
      const a = makeAnimal('wolf', { packId: packId });
      placeAnimal(a, px, groundAt(px, pz), pz);
      a.ang = Math.random() * Math.PI * 2;
      a.g.rotation.y = a.ang;
      out.push(a);
      used.push([px, pz]);
    }
    U.packs++;
    U.on = 1;
    return out;
  }

  function wildCount() {
    try { return mobs.filter(function (a) { return a && a.__1267 && a.kind === 'wolf' && !a.tamed; }).length; } catch (_) { return 0; }
  }

  /* ---------- AI ---------- */
  U.attacker = null;
  function stepAnimal(a, dt) {
    a.t0 = (a.t0 || 0) + dt;
    a.biteCd = Math.max(0, (a.biteCd || 0) - dt);
    a.biteAnim = Math.max(0, (a.biteAnim || 0) - dt * 3);
    a.timer = (a.timer || 0) - dt;
    if (a.flash > 0) a.flash -= dt;
    const p = a.g.position;
    /* gravity / floor */
    try {
      if (typeof mobPhysics === 'function' && !a.skipPhys) mobPhysics(a, dt);
      else {
        const fl = (typeof floorBelow === 'function') ? floorBelow(p.x, p.y, p.z) : groundAt(p.x, p.z);
        if (p.y > fl + 0.02) { a.vy = (a.vy || 0) - 22 * dt; p.y += a.vy * dt; a.onGround = false; }
        else { p.y = fl; a.vy = 0; a.onGround = true; }
      }
    } catch (_) {}

    if (a.kind === 'blackcat') { stepCat(a, dt); animateCanine(a, dt); return; }

    if (a.tamed) stepDog(a, dt);
    else stepWolf(a, dt);
    animateCanine(a, dt);
    /* face direction */
    const want = a.ang || 0;
    a.yawVis = a.yawVis == null ? want : a.yawVis + Math.atan2(Math.sin(want - a.yawVis), Math.cos(want - a.yawVis)) * Math.min(1, dt * 6);
    a.g.rotation.y = a.yawVis;
    /* flash */
    if (a.mats) a.mats.forEach(function (m) {
      if (!m || !m.emissive) return;
      if (a.flash > 0) m.emissive.setRGB(0.55, 0, 0);
      else if (m.userData && m.userData.e0) m.emissive.copy(m.userData.e0);
      else m.emissive.setRGB(0, 0, 0);
    });
  }

  function goToward(a, tx, tz, spd, dt) {
    const p = a.g.position;
    const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
    if (d < 0.35) { a.moving = false; return 0; }
    a.ang = Math.atan2(dx, dz);
    a.moving = true;
    a.gait = 7 + spd;
    const step = Math.min(d, spd * dt);
    const nx = p.x + Math.sin(a.ang) * step, nz = p.z + Math.cos(a.ang) * step;
    let moved = false;
    try {
      if (typeof moveMob === 'function') moved = !!moveMob(a, nx - p.x, nz - p.z);
    } catch (_) {}
    if (!moved) { p.x = nx; p.z = nz; }
    return d;
  }

  function stepWolf(a, dt) {
    const p = a.g.position;
    const dx = P.x - p.x, dz = P.z - p.z, dist = Math.hypot(dx, dz);
    /* ambient howl / growl */
    a.sndT = (a.sndT || 4) - dt;
    if (a.sndT <= 0) {
      a.sndT = (a.angry > 0 ? 2.2 : 7) + Math.random() * 6;
      try { sfx3d(a.angry > 0 ? 'nm:wolfgrowl:1' : (Math.random() < 0.45 ? 'nm:howl:1' : 'nm:wolfgrowl:0.85'), p, a.angry > 0 ? 20 : 28); } catch (_) {}
    }
    /* idle sniff / tilt */
    if (a.timer <= 0 && !a.angry) {
      a.timer = 2 + Math.random() * 5;
      if (Math.random() < 0.35) { a.sniff = 1; setTimeout(function () { a.sniff = 0; }, 900 + Math.random() * 800); }
      if (Math.random() < 0.25) { a.tilt = (Math.random() < 0.5 ? -1 : 1) * 0.35; setTimeout(function () { a.tilt = 0; }, 700 + Math.random() * 600); }
    }
    if (a.angry > 0) {
      a.angry -= dt;
      a.hostile = true;
      if (dist > 1.5) goToward(a, P.x, P.z, a.speed * 1.25, dt);
      else a.moving = false;
      if (dist < 1.7 && Math.abs(P.y - p.y) < 1.6 && a.biteCd <= 0 && !dead) {
        a.biteCd = 1.15; a.biteAnim = 1;
        try { hurt(2, 'A wolf bit you.'); } catch (_) {}
        try { sfx3d('nm:wolfgrowl:1.2', p, 16); } catch (_) {}
      }
      return;
    }
    a.hostile = false;
    /* pack wander */
    if (a.timer <= 0) {
      a.timer = 3 + Math.random() * 5;
      a.moving = Math.random() < 0.55;
      a.ang += (Math.random() - 0.5) * 1.8;
    }
    if (a.moving) goToward(a, p.x + Math.sin(a.ang) * 4, p.z + Math.cos(a.ang) * 4, a.speed * 0.55, dt);
  }

  function stepDog(a, dt) {
    const p = a.g.position;
    a.hostile = false;
    a.sndT = (a.sndT || 5) - dt;
    if (a.sndT <= 0) {
      a.sndT = 6 + Math.random() * 8;
      if (!a.sitting) { try { sfx3d('nm:bark:1', p, 18); } catch (_) {} }
    }
    if (a.sitting) {
      a.moving = false;
      if (Math.random() < dt * 0.15) a.tilt = (Math.random() < 0.5 ? -1 : 1) * 0.28;
      return;
    }
    /* attack only the mob that harmed the player */
    const tgt = U.attacker;
    const tgtOk = tgt && tgt.g && tgt.hp > 0 && tgt !== a && !(tgt.__1267 && tgt.tamed);
    if (tgtOk) {
      const q = tgt.g.position;
      const td = Math.hypot(q.x - p.x, q.z - p.z);
      if (td > 1.3) goToward(a, q.x, q.z, a.speed * 1.2, dt);
      else {
        a.moving = false;
        if (a.biteCd <= 0) {
          a.biteCd = 0.85; a.biteAnim = 1;
          try { if (typeof damageMob === 'function') damageMob(tgt, 3, false); } catch (_) {}
          try { sfx3d('nm:bark:1.25', p, 16); } catch (_) {}
        }
      }
      return;
    }
    /* follow player, teleport if far */
    const dx = P.x - p.x, dz = P.z - p.z, dist = Math.hypot(dx, dz);
    if (dist > 24) {
      const behind = (P.yaw || 0) + Math.PI;
      const tx = P.x + Math.sin(behind) * 2.2, tz = P.z + Math.cos(behind) * 2.2;
      p.set(tx, groundAt(tx, tz), tz);
      a.ang = P.yaw || 0;
      return;
    }
    if (dist > 3.2) goToward(a, P.x, P.z, a.speed, dt);
    else if (dist < 1.6) { a.moving = false; a.ang = Math.atan2(dx, dz); }
    else a.moving = false;
    /* idle life */
    if (!a.moving && a.timer <= 0) {
      a.timer = 2 + Math.random() * 4;
      if (Math.random() < 0.4) { a.sniff = 1; setTimeout(function () { a.sniff = 0; }, 800); }
      if (Math.random() < 0.3) a.tilt = (Math.random() < 0.5 ? -1 : 1) * 0.3;
      else a.tilt = 0;
    }
  }

  function stepCat(a, dt) {
    const hag = a.witch && a.witch.g && a.witch.hp > 0 ? a.witch : findHag();
    a.witch = hag;
    const p = a.g.position;
    a.sndT = (a.sndT || 8) - dt;
    if (a.sndT <= 0) { a.sndT = 10 + Math.random() * 10; try { sfx3d('nm:mew:1', p, 12); } catch (_) {} }
    if (!hag) {
      if (a.timer <= 0) { a.timer = 3 + Math.random() * 4; a.ang += (Math.random() - 0.5) * 2; a.moving = Math.random() < 0.5; }
      if (a.moving) goToward(a, p.x + Math.sin(a.ang) * 3, p.z + Math.cos(a.ang) * 3, a.speed * 0.5, dt);
      return;
    }
    const q = hag.g.position;
    const d = Math.hypot(q.x - p.x, q.z - p.z);
    if (d > 18) { p.set(q.x + 0.9, groundAt(q.x + 0.9, q.z + 0.6), q.z + 0.6); return; }
    if (d > 1.6) goToward(a, q.x + Math.sin((a.t0 || 0) * 0.4) * 0.8, q.z + Math.cos((a.t0 || 0) * 0.4) * 0.8, a.speed, dt);
    else { a.moving = false; a.ang = Math.atan2(q.x - p.x, q.z - p.z); }
  }

  function findHag() {
    try {
      for (const m of mobs) {
        if (!m || !m.g) continue;
        if (m.kind === 'nm11' || (m.def && (m.def.id === '11' || m.kind === 'hag')) || m.spec === 'hag') return m;
      }
    } catch (_) {}
    return null;
  }

  /* ---------- taming ---------- */
  function heartsAt(x, y, z, n) {
    try { if (typeof burst === 'function') burst(x, y, z, 0xff6688, n || 10, 0.85); } catch (_) {}
    try { if (typeof mistPuff === 'function') mistPuff(x, y, z, 0xff88aa, 6); } catch (_) {}
  }
  function tryFeed(wolf) {
    if (!wolf || wolf.tamed || wolf.kind !== 'wolf') return false;
    const id = BONE_ID();
    try {
      if (typeof cnt === 'function' && cnt(id) <= 0) { toast('You need bones to tame a wolf.'); return false; }
      if (typeof take === 'function') take(id, 1);
      else if (typeof inv !== 'undefined' && inv[id]) inv[id]--;
    } catch (_) {}
    wolf.temper = (wolf.temper || 0) + 22 + Math.floor(Math.random() * 18);
    const p = wolf.g.position;
    heartsAt(p.x, p.y + 0.9, p.z, wolf.temper >= 100 ? 14 : 6);
    try { sfx3d('nm:chime:1.2', p, 14); } catch (_) {}
    if (wolf.temper >= 100 || (wolf.temper >= 55 && Math.random() * 100 < wolf.temper * 0.55)) {
      tameWolf(wolf);
      return true;
    }
    try { toast('The wolf sniffs the bone (trust ' + Math.min(99, wolf.temper) + '%)'); } catch (_) {}
    return true;
  }
  function tameWolf(a) {
    a.tamed = 1; a.hostile = false; a.angry = 0; a.sitting = 0;
    a.named = 'Scottish Dog'; a.owner = (typeof current !== 'undefined' && current && current.name) || 'you';
    a.hp = Math.max(a.hp, 16); a.maxHp = 16;
    applyLook(a, 'dog');
    U.tamed++; U.dogs++; U.wolves = Math.max(0, U.wolves - 1);
    const p = a.g.position;
    heartsAt(p.x, p.y + 1.1, p.z, 16);
    try { toast('The wolf is a Scottish dog now! LT to sit.'); } catch (_) {}
    try { sfx3d('nm:bark:1.15', p, 18); } catch (_) {}
    saveDogs();
  }
  U.tameWolf = tameWolf;
  U.tryFeed = tryFeed;

  function nearestTamedDog(maxD) {
    maxD = maxD || 5.5;
    let best = null, bd = maxD;
    try {
      /* prefer the one we are looking at */
      if (typeof reachMob === 'function') {
        const r = reachMob(maxD);
        if (r && r.__1267 && r.tamed && r.kind === 'wolf') return r;
      }
      for (const a of mobs) {
        if (!a || !a.__1267 || !a.tamed || a.kind !== 'wolf' || !a.g) continue;
        const q = a.g.position, d = Math.hypot(q.x - P.x, q.z - P.z);
        if (d < bd) { bd = d; best = a; }
      }
    } catch (_) {}
    return best;
  }
  function tryToggleSit() {
    const d = nearestTamedDog(6);
    if (!d) return false;
    d.sitting = d.sitting ? 0 : 1;
    U.sits++;
    try { toast(d.sitting ? 'The dog sits and stays.' : 'The dog is up and following.'); } catch (_) {}
    try { sfx3d(d.sitting ? 'nm:bark:0.85' : 'nm:bark:1.1', d.g.position, 14); } catch (_) {}
    saveDogs();
    return true;
  }
  U.tryToggleSit = tryToggleSit;

  /* ---------- hag upgrade ---------- */
  function upgradeHagVisual(root) {
    if (!root || root.userData && root.userData.hag1267) return false;
    const skinMap = hagSkinTex(), hairMap = hagHairTex();
    const pale = mat(skinMap, 0xe4d8c4);
    const hairM = mat(hairMap, 0xa4a49a);
    const sockM = mat(null, 0x1a1018);
    const glowM = mat(null, 0xf0e080, { em: 0xffee88, ei: 1.1 });
    const head = (root.H && root.H.head) || root.head || null;
    const host = head || (root.g || root.root || root);
    if (!host || !host.traverse) return false;
    /* paler skin on existing head meshes */
    host.traverse(function (o) {
      if (!o.isMesh || !o.material) return;
      const c = o.material.color && o.material.color.getHex ? o.material.color.getHex() : 0;
      /* original crone skin is 0x9aa080-ish or cloth; retint fleshy / grey-green skins */
      const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
      if (r > 80 && g > 80 && r + g > b + 40 && r < 210) {
        o.material = pale;
      }
    });
    /* sunken sockets + glowing pupils */
    const sockL = new T3.Mesh(box(0.13, 0.09, 0.06), sockM);
    sockL.position.set(-0.11, 0.10, 0.18); host.add(sockL);
    const sockR = sockL.clone(); sockR.position.x = 0.11; host.add(sockR);
    const glL = new T3.Mesh(box(0.045, 0.04, 0.03), glowM);
    glL.position.set(-0.11, 0.10, 0.21); host.add(glL);
    const glR = glL.clone(); glR.position.x = 0.11; host.add(glR);
    /* long grey hair — hanging strands around the back and sides */
    for (let i = 0; i < 11; i++) {
      const a = -0.2 + (i / 10) * (Math.PI + 0.4);
      const sg = new T3.Group();
      sg.position.set(Math.sin(a) * 0.22, 0.28, Math.cos(a) * 0.16 - 0.04);
      sg.rotation.x = 0.35 + Math.abs(Math.sin(a)) * 0.25;
      sg.rotation.z = Math.sin(a) * 0.35;
      const len = 0.75 + (i % 3) * 0.12;
      const strand = new T3.Mesh(box(0.07, len, 0.05), hairM);
      strand.position.y = -len * 0.5;
      sg.add(strand);
      host.add(sg);
    }
    /* a little more hair over the shoulders */
    for (const sx of [-1, 1]) {
      const fall = new T3.Mesh(box(0.1, 0.95, 0.08), hairM);
      fall.position.set(sx * 0.22, -0.15, -0.02);
      fall.rotation.z = sx * 0.18;
      host.add(fall);
    }
    host.userData = host.userData || {};
    host.userData.hag1267 = 1;
    if (root.userData) root.userData.hag1267 = 1;
    else root.userData = { hag1267: 1 };
    U.hagUp++;
    return true;
  }

  function ensureHagModelWrap() {
    try {
      const C = WIN.__c123;
      if (!C || !C.MODELS || !C.MODELS.nm11 || C.MODELS.nm11.__1267) return;
      const prev = C.MODELS.nm11;
      C.MODELS.nm11 = function (K) {
        const r = prev.apply(this, arguments);
        try { upgradeHagVisual(r); } catch (e) { ERR('hagM', e); }
        return r;
      };
      C.MODELS.nm11.__1267 = 1;
      if (C.DEF && C.DEF.nm11) {
        C.DEF.nm11.snd = 'hagvoice';
        C.DEF.nm11._snd1267 = 1;
      }
    } catch (e) { ERR('hagW', e); }
  }
  function upgradeLiveHags() {
    try {
      for (const m of mobs) {
        if (!m || !m.g) continue;
        const isHag = m.kind === 'nm11' || m.spec === 'hag' || (m.def && m.def.id === '11');
        if (!isHag) continue;
        if (m.g.userData && m.g.userData.hag1267) { ensureCat(m); continue; }
        try { upgradeHagVisual({ H: m.H || (m.g && m.g.userData), head: m.head, g: m.g, root: m.rig || m.g }); } catch (_) {}
        m.g.userData = m.g.userData || {}; m.g.userData.hag1267 = 1;
        if (m.def) m.def.snd = 'hagvoice';
        ensureCat(m);
      }
    } catch (e) { ERR('hagL', e); }
  }
  function ensureCat(hag) {
    if (!hag || hag._cat1267) return;
    /* already has a cat pointing at her? */
    try {
      for (const m of mobs) if (m && m.__1267 && m.kind === 'blackcat' && m.witch === hag) { hag._cat1267 = m; return; }
    } catch (_) {}
    const p = hag.g.position;
    const c = makeAnimal('cat');
    c.witch = hag; c.named = 'Black Cat';
    placeAnimal(c, p.x + 0.9, groundAt(p.x + 0.9, p.z + 0.7), p.z + 0.7);
    hag._cat1267 = c;
  }

  /* ---------- sounds ---------- */
  function acx() {
    try { if (typeof AC !== 'undefined' && AC) return AC; } catch (_) {}
    try {
      if (!U._ac) {
        const Ctx = WIN.AudioContext || WIN.webkitAudioContext;
        if (Ctx) U._ac = new Ctx();
      }
      return U._ac || null;
    } catch (_) { return null; }
  }
  function tone(type, f0, f1, dur, peak, delay) {
    const a = acx(); if (!a) return;
    try {
      const t0 = a.currentTime + (delay || 0);
      const o = a.createOscillator(), g = a.createGain();
      o.type = type;
      o.frequency.setValueAtTime(Math.max(1, f0), t0);
      o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(a.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (_) {}
  }
  function hiss(dur, freq, peak, delay, type) {
    const a = acx(); if (!a) return;
    try {
      const t0 = a.currentTime + (delay || 0);
      const n = a.sampleRate, len = Math.max(1, (dur * n) | 0);
      const buf = a.createBuffer(1, len, n), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const s = a.createBufferSource(); s.buffer = buf;
      const f = a.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.value = freq || 600;
      const g = a.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      s.connect(f); f.connect(g); g.connect(a.destination);
      s.start(t0); s.stop(t0 + dur + 0.02);
    } catch (_) {}
  }
  const hagCool = { t: 0 };
  function playHagVoice(vol, pan, k) {
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (now - (hagCool.t || 0) < 4500) return; /* cooldown so she is not annoying */
    hagCool.t = now;
    const v = Math.min(1, vol || 0.4) * 0.32; /* quieter than the old square cackle */
    k = k || 1;
    const which = Math.random();
    if (which < 0.4) {
      /* soft cackle — short breathy triangle hops, not a square buzz */
      for (let i = 0; i < 4; i++) {
        const f = (260 + (i % 2 ? 70 : 0) + Math.random() * 50) * k;
        tone('triangle', f, f * 0.85, 0.11, v * 0.45, i * 0.09);
        tone('sine', f * 0.5, f * 0.4, 0.12, v * 0.25, i * 0.09);
      }
    } else if (which < 0.75) {
      /* mutter — low filtered vowels */
      tone('sine', 170 * k, 150 * k, 0.35, v * 0.4, 0);
      tone('triangle', 220 * k, 190 * k, 0.3, v * 0.28, 0.12);
      hiss(0.4, 700 * k, v * 0.22, 0, 'lowpass');
    } else {
      /* a shorter, gentler laugh */
      for (let i = 0; i < 3; i++) tone('sine', (300 + i * 25) * k, (280 + i * 20) * k, 0.15, v * 0.35, i * 0.11);
      hiss(0.2, 900, v * 0.16, 0, 'bandpass');
    }
  }
  function playBark(vol, pan, k) {
    const v = Math.min(1, vol || 0.5) * 0.55; k = k || 1;
    tone('triangle', 420 * k, 280 * k, 0.09, v * 0.8, 0);
    tone('square', 240 * k, 180 * k, 0.07, v * 0.18, 0);
    hiss(0.08, 1100 * k, v * 0.4, 0, 'bandpass');
    tone('triangle', 360 * k, 240 * k, 0.08, v * 0.5, 0.09);
  }
  function playHowl(vol, pan, k) {
    const v = Math.min(1, vol || 0.5) * 0.5; k = k || 1;
    tone('sine', 280 * k, 520 * k, 0.85, v * 0.7, 0);
    tone('sine', 520 * k, 240 * k, 1.1, v * 0.65, 0.7);
    tone('triangle', 200 * k, 180 * k, 1.5, v * 0.25, 0.2);
  }
  function playWolfGrowl(vol, pan, k) {
    const v = Math.min(1, vol || 0.5) * 0.5; k = k || 1;
    tone('sawtooth', 90 * k, 60 * k, 0.55, v * 0.7, 0);
    hiss(0.5, 380 * k, v * 0.55, 0, 'lowpass');
  }
  function playMew(vol, pan, k) {
    const v = Math.min(1, vol || 0.4) * 0.35; k = k || 1;
    tone('sine', 820 * k, 1100 * k, 0.12, v * 0.55, 0);
    tone('sine', 1100 * k, 700 * k, 0.16, v * 0.45, 0.1);
  }
    function hookSounds() {
    try {
      if (typeof playSound !== 'function' || playSound.__1267) return;
      const ps = playSound;
      playSound = function (kind, vol, pan, m) {
        if (typeof kind === 'string' && kind.slice(0, 3) === 'nm:') {
          const parts = kind.split(':'), ty = parts[1], k = +parts[2] || 1;
          if (ty === 'hagvoice' || ty === 'hagcackle' || ty === 'hagmutter') { playHagVoice(vol, pan, k); return; }
          if (ty === 'bark') { playBark(vol, pan, k); return; }
          if (ty === 'howl') { playHowl(vol, pan, k); return; }
          if (ty === 'wolfgrowl') { playWolfGrowl(vol, pan, k); return; }
          if (ty === 'mew') { playMew(vol, pan, k); return; }
        }
        /* hag-only remap of the old harsh cackle: if a nearby hag is the likely source and her def is hagvoice, we're already covered.
           Leave 'cackle' itself for Merry Mischanter / Sneerin' Swaddle. */
        return ps.apply(this, arguments);
      };
      playSound.__1267 = 1;
    } catch (e) { ERR('snd', e); }
  }

  /* ---------- persist tamed dogs ---------- */
  function dogKey() {
    try { return 'glen_dogs_' + ((typeof current !== 'undefined' && current && current.id) || 'default'); } catch (_) { return 'glen_dogs_default'; }
  }
  function saveDogs() {
    try {
      const list = [];
      for (const a of mobs) {
        if (!a || !a.__1267 || !a.tamed || a.kind !== 'wolf' || !a.g) continue;
        const p = a.g.position;
        list.push({ x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), sitting: a.sitting ? 1 : 0, hp: a.hp, name: a.named || 'Scottish Dog', owner: a.owner || '' });
      }
      localStorage.setItem(dogKey(), JSON.stringify(list));
    } catch (_) {}
  }
  function loadDogs() {
    try {
      const raw = localStorage.getItem(dogKey());
      if (!raw) return;
      const list = JSON.parse(raw);
      if (!Array.isArray(list)) return;
      /* don't double-spawn */
      const have = mobs.filter(function (a) { return a && a.__1267 && a.tamed; }).length;
      if (have >= list.length) return;
      for (const d of list) {
        const a = makeAnimal('dog', { owner: d.owner });
        a.sitting = d.sitting ? 1 : 0;
        a.hp = d.hp || 16;
        a.named = d.name || 'Scottish Dog';
        placeAnimal(a, d.x, d.y, d.z);
      }
    } catch (e) { ERR('load', e); }
  }
  U.saveDogs = saveDogs;
  U.loadDogs = loadDogs;

  /* ---------- hooks ---------- */
  let prevLT = 0;
  function pollPadLT() {
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      let lt = false;
      for (let i = 0; i < pads.length; i++) {
        const g = pads[i];
        if (g && g.connected && g.buttons[6] && (g.buttons[6].pressed || g.buttons[6].value > 0.5)) lt = true;
      }
      if (lt && !prevLT) {
        if (tryToggleSit()) U._dogLT = 1;
        else U._dogLT = 0;
      }
      if (!lt) U._dogLT = 0;
      prevLT = lt;
    } catch (_) {}
  }

  function hook() {
    hookSounds();
    ensureHagModelWrap();
    /* updateMobs: pull our animals out so classic wander/legs AI cannot fight us, then step them. */
    try {
      if (typeof updateMobs === 'function' && !updateMobs.__1267) {
        const um = updateMobs;
        updateMobs = function (dt) {
          const mine = [];
          try {
            if (typeof mobs !== 'undefined') {
              for (let i = mobs.length - 1; i >= 0; i--) {
                if (mobs[i] && mobs[i].__1267) { mine.push(mobs[i]); mobs.splice(i, 1); }
              }
            }
          } catch (_) {}
          const r = um.apply(this, arguments);
          try { for (let i = mine.length - 1; i >= 0; i--) mobs.push(mine[i]); } catch (_) {}
          try {
            const t = Math.min(0.08, +dt || 0.016);
            for (const a of mine) {
              if (!a || !a.g) continue;
              if (a.hp <= 0) { try { despawnAnimal(a); } catch (_) {} continue; }
              try {
                if (!a.tamed && a.kind === 'wolf' && !(a.angry > 0) && typeof P !== 'undefined') {
                  const dd = Math.hypot(a.g.position.x - P.x, a.g.position.z - P.z);
                  if (dd > 80) { despawnAnimal(a); continue; }
                }
              } catch (_) {}
              stepAnimal(a, t);
            }
            U.frames++;
            U._spT = (U._spT || 4) - t;
            if (U._spT <= 0) {
              U._spT = 8 + Math.random() * 6;
              try {
                if (started && !paused && !(typeof DIM !== 'undefined' && DIM.cur) && wildCount() < 3 && Math.random() < 0.1) spawnPack();
              } catch (_) {}
            }
            upgradeLiveHags();
            pollPadLT();
          } catch (e) { ERR('step', e); }
          return r;
        };
        updateMobs.__1267 = 1;
        try { WIN.updateMobs = updateMobs; } catch (_) {}
      }
    } catch (e) { ERR('um', e); }

    /* feeding bones */
    try {
      if (typeof useItem === 'function' && !useItem.__1267feed) {
        const ui = useItem;
        useItem = function () {
          try {
            const id = (typeof selId !== 'undefined') ? selId : 0;
            if (id === BONE_ID() && typeof reachMob === 'function') {
              const m = reachMob(3.6);
              if (m && m.__1267 && m.kind === 'wolf' && !m.tamed) {
                try { if (typeof swing === 'function') swing(); } catch (_) {}
                tryFeed(m);
                return;
              }
            }
          } catch (e) { ERR('feed', e); }
          return ui.apply(this, arguments);
        };
        useItem.__1267feed = 1;
        try { WIN.useItem = useItem; } catch (_) {}
      }
    } catch (e) { ERR('ui', e); }

    /* pack aggro on player hit */
    try {
      if (typeof damageMob === 'function' && !damageMob.__1267) {
        const dm = damageMob;
        damageMob = function (a, dmg, byPlayer) {
          const r = dm.apply(this, arguments);
          try {
            if (byPlayer && a && a.__1267 && a.kind === 'wolf' && !a.tamed && a.hp > 0) {
              const pid = a.packId;
              for (const m of mobs) {
                if (m && m.__1267 && m.kind === 'wolf' && !m.tamed && (m.packId === pid || m === a)) {
                  m.angry = 18; m.hostile = true;
                }
              }
              try { toast('The pack turns on you!'); } catch (_) {}
              try { sfx3d('nm:wolfgrowl:1.15', a.g.position, 22); } catch (_) {}
            }
            if (a && a.__1267 && a.hp <= 0) {
              try {
                if (a.kind === 'wolf' && typeof dropItem === 'function') {
                  const p = a.g.position;
                  if (Math.random() < 0.85) dropItem(BONE_ID(), 1 + (Math.random() < 0.4 ? 1 : 0), p.x, p.y + 0.3, p.z, (Math.random() - 0.5) * 2, 3, (Math.random() - 0.5) * 2, 0.4);
                }
              } catch (_) {}
            }
          } catch (e) { ERR('dmg', e); }
          return r;
        };
        damageMob.__1267 = 1;
      }
    } catch (e) { ERR('dm', e); }

    /* remember who hurt the player (tamed dogs only bite that mob) */
    try {
      if (typeof hurt === 'function' && !hurt.__1267) {
        const hu = hurt;
        hurt = function (n, msg) {
          try {
            let best = null, bd = 3.4;
            for (const m of mobs) {
              if (!m || !m.g || m.__1267 && (m.tamed || m.kind === 'blackcat')) continue;
              if (!(m.hp > 0)) continue;
              const q = m.g.position, d = Math.hypot(q.x - P.x, q.z - P.z);
              const hostile = m.hostile || m.angry > 0 || (m.def && m.def.dmg > 0 && m.kind !== 'wolf');
              if (hostile && d < bd) { bd = d; best = m; }
            }
            if (best) U.attacker = best;
          } catch (_) {}
          return hu.apply(this, arguments);
        };
        hurt.__1267 = 1;
      }
    } catch (e) { ERR('hurt', e); }

    /* LT: touch path via 1261.onLTEdge; gamepad via poll + toggleDoor mute */
    try {
      const T61 = WIN.__tbox1261;
      if (T61 && typeof T61.onLTEdge === 'function' && !T61.onLTEdge.__1267) {
        const prev = T61.onLTEdge.bind(T61);
        T61.onLTEdge = function () {
          try { if (tryToggleSit()) { T61._ltLatch = 1; return true; } } catch (e) { ERR('lt', e); }
          return prev.apply(this, arguments);
        };
        T61.onLTEdge.__1267 = 1;
      }
    } catch (e) { ERR('lt61', e); }
    try {
      const T60 = WIN.__tbox1260;
      if (T60 && typeof T60.toggleDoor === 'function' && !T60.toggleDoor.__1267) {
        const td = T60.toggleDoor.bind(T60);
        T60.toggleDoor = function () {
          if (U._dogLT) return;
          return td.apply(this, arguments);
        };
        T60.toggleDoor.__1267 = 1;
      }
    } catch (e) { ERR('lt60', e); }

    /* save / load */
    try {
      if (typeof saveWorld === 'function' && !saveWorld.__1267) {
        const sw = saveWorld;
        saveWorld = function () { try { saveDogs(); } catch (_) {} return sw.apply(this, arguments); };
        saveWorld.__1267 = 1;
        try { WIN.saveWorld = saveWorld; } catch (_) {}
      }
    } catch (e) { ERR('save', e); }
    try {
      if (typeof enterWorld === 'function' && !enterWorld.__1267) {
        const ew = enterWorld;
        enterWorld = function () {
          const r = ew.apply(this, arguments);
          setTimeout(function () { try { loadDogs(); } catch (_) {} }, 900);
          return r;
        };
        enterWorld.__1267 = 1;
        try { WIN.enterWorld = enterWorld; } catch (_) {}
      }
    } catch (e) { ERR('ew', e); }

    U._hooked = 1;
  }

  function despawnAnimal(a) {
    try { if (a.g && a.g.parent) a.g.parent.remove(a.g); } catch (_) {}
    try { const i = mobs.indexOf(a); if (i >= 0) mobs.splice(i, 1); } catch (_) {}
  }

  /* public QA helpers */
  U.spawnPack = spawnPack;
  U.makeAnimal = makeAnimal;
  U.placeAnimal = placeAnimal;
  U.upgradeLiveHags = upgradeLiveHags;
  U.applyLook = applyLook;
  U.hook = hook;

  let n = 0;
  const boot = setInterval(function () {
    n++;
    hook();
    if ((U._hooked && WIN.__c123) || n > 120) {
      clearInterval(boot);
      try { hook(); ensureHagModelWrap(); upgradeLiveHags(); loadDogs(); } catch (_) {}
      U.on = 1;
    }
  }, 50);
  [200, 600, 1400, 2500, 4000].forEach(function (ms) {
    setTimeout(function () { try { hook(); ensureHagModelWrap(); upgradeLiveHags(); } catch (_) {} }, ms);
  });
  if (WIN.addEventListener) WIN.addEventListener('load', function () { hook(); ensureHagModelWrap(); });
;try{__X['canine']=Object.assign(__X['canine']||{},{acx:__g(()=>acx),addBox:__g(()=>addBox),animateCanine:__g(()=>animateCanine),applyLook:__g(()=>applyLook),box:__g(()=>box),buildCanine:__g(()=>buildCanine),chunkCount:__g(()=>chunkCount),despawnAnimal:__g(()=>despawnAnimal),ditherFill:__g(()=>ditherFill),dogKey:__g(()=>dogKey),ensureCat:__g(()=>ensureCat),ensureHagModelWrap:__g(()=>ensureHagModelWrap),findHag:__g(()=>findHag),findPackSpot:__g(()=>findPackSpot),furTex:__g(()=>furTex),goToward:__g(()=>goToward),groundAt:__g(()=>groundAt),hagHairTex:__g(()=>hagHairTex),hagSkinTex:__g(()=>hagSkinTex),heartsAt:__g(()=>heartsAt),hexRgb:__g(()=>hexRgb),hiss:__g(()=>hiss),hook:__g(()=>hook),hookSounds:__g(()=>hookSounds),loadDogs:__g(()=>loadDogs),looksFor:__g(()=>looksFor),makeAnimal:__g(()=>makeAnimal),makeTex:__g(()=>makeTex),mat:__g(()=>mat),nearTree:__g(()=>nearTree),nearestTamedDog:__g(()=>nearestTamedDog),placeAnimal:__g(()=>placeAnimal),playBark:__g(()=>playBark),playHagVoice:__g(()=>playHagVoice),playHowl:__g(()=>playHowl),playMew:__g(()=>playMew),playWolfGrowl:__g(()=>playWolfGrowl),pollPadLT:__g(()=>pollPadLT),saveDogs:__g(()=>saveDogs),spawnPack:__g(()=>spawnPack),stepAnimal:__g(()=>stepAnimal),stepCat:__g(()=>stepCat),stepDog:__g(()=>stepDog),stepWolf:__g(()=>stepWolf),tameWolf:__g(()=>tameWolf),tone:__g(()=>tone),tryFeed:__g(()=>tryFeed),tryToggleSit:__g(()=>tryToggleSit),upgradeHagVisual:__g(()=>upgradeHagVisual),upgradeLiveHags:__g(()=>upgradeLiveHags),wildCount:__g(()=>wildCount),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})(typeof window !== 'undefined' ? window : this);
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['farmer'] = function(__S, __X, __g){ with(__S){ 
(function c113() {;try{__X['farmer']=Object.assign(__X['farmer']||{},{aimFarmer:__g(()=>aimFarmer),bigChime:__g(()=>bigChime),bubStep:__g(()=>bubStep),bubble:__g(()=>bubble),buildBridges:__g(()=>buildBridges),buildFarms:__g(()=>buildFarms),buildHC:__g(()=>buildHC),croft:__g(()=>croft),doJob:__g(()=>doJob),faceF:__g(()=>faceF),fieldJob:__g(()=>fieldJob),groundY:__g(()=>groundY),huh:__g(()=>huh),lie:__g(()=>lie),makeFarmer:__g(()=>makeFarmer),rawH:__g(()=>rawH),removeSpawnHouses:__g(()=>removeSpawnHouses),route:__g(()=>route),spawnFolk:__g(()=>spawnFolk),stand:__g(()=>stand),step:__g(()=>step)})}catch(_e){};
  const U = window.__c113 = {on: false, removed: 0, bridges: [], farms: 0, err: null, ms: 0, huh: 0, acts: 0};
  /* GLX-C113/v1.2.92: keep the island height field across LOAD1289 mid-generate
     yields. Resuming the inner GEN9 used to skip this wrapper, so ON/HC were
     cleared and the three castle islands generated as sea. */
  U.holdOn = function () { if (U._hc || U._wantOn) { if (U._hc) HC = U._hc; ON = true; } };
  U.releaseOn = function () { ON = false; HC = null; U._wantOn = false; };
  const BLK = T.BLACKSTONE || 248, LAMP = 161, FENCE = 162, BIGW = 864;
  const elig = () => !!(typeof current !== 'undefined' && current && current.mode !== 'creative' && !cityGen && !DIM.cur && W >= 600);
  const L94 = () => elig() && !!current.l94;
  U.bigBio = () => { try { return L94(); } catch (_) { return false; } };
  let ON = false;
  // v1.0.12 (c131 worlds): far more land - a broad squared-off mainland reaching into the corners, bigger castle islands, narrow channels between them
  let RM = 262, IR = 60, OFF = 311, G12 = false, PN = 2;
  const P12 = () => { try { return !!(window.__c131 && __c131.on()); } catch (_) { return false; } };
  const setP = g => { G12 = g; RM = g ? 418 : 262; IR = g ? 100 : 60; OFF = g ? 302 : 311; PN = g ? 1.7 : 2; IS = ISL(); };
  // v1.0.35 (current.g35): the sketch layout - black N, skeleton W, clan E, forest/croft SE (sand pyramid isle SW is c147's)
  const G35 = () => { try { return !!(current && current.g35 && G12); } catch (_) { return false; } };
  const G36 = () => { try { return !!(G35() && current.g36); } catch (_) { return false; } };   // v1.0.36: bigger islands, ~20 blocks of sea to the mainland
  const G42 = () => { try { return !!(G36() && current.g42 && window.__c208); } catch (_) { return false; } };   // v1.0.42: the new map (GLX-C208)
  const ISL = () => G42() ? __c208.isl() : G36() ? [{k: 'black', x: W >> 1, z: Math.round(D * 0.1424), bio: 4, sx: 1.5, sz: 1.0}, {k: 'mossy', x: Math.round(W * 0.1354), z: D >> 1, bio: 5, sx: 1.0, sz: 1.5},
      {k: 'human', x: Math.round(W * 0.8611), z: D >> 1, bio: 7, sx: 1.05, sz: 1.5}, {k: 'forest', x: Math.round(W * 0.7083), z: Math.round(D * 0.8345), bio: 1, sx: 1.75, sz: 1.0, nc: 1}]
    : G35() ? [{k: 'black', x: W >> 1, z: Math.round(D * 0.118), bio: 4, sx: 1.25, sz: 0.85}, {k: 'mossy', x: Math.round(W * 0.118), z: Math.round(D * 0.45), bio: 5, sx: 0.72, sz: 1.15},
      {k: 'human', x: Math.round(W * 0.882), z: Math.round(D * 0.42), bio: 7, sx: 0.72, sz: 1.15}, {k: 'forest', x: Math.round(W * 0.745), z: Math.round(D * 0.875), bio: 1, sx: 1.32, sz: 0.72, nc: 1}]
    : [{k: 'human', x: (W >> 1) - OFF, z: (D >> 1) - OFF, bio: 7}, {k: 'mossy', x: (W >> 1) + OFF, z: (D >> 1) - OFF, bio: 5}, {k: 'black', x: (W >> 1) + OFF, z: (D >> 1) + OFF, bio: 4}];
  let IS = ISL();
  U.isles = () => IS;
  // biome override: each castle island is its own wood (alder / hawthorn / yew)
  U.bioOv = (x, z, b) => { if (!U.bigBio()) return b; const g = P12(); if (g !== G12) setP(g); for (const I of IS) if (Math.hypot((x - I.x) / (I.sx || 1), (z - I.z) / (I.sz || 1)) < IR * (G12 ? 1.08 : 1.35)) return I.bio; return b; };
  U.G35 = G35; U.G36 = G36; U.G42 = G42;
  const G47 = U.G47 = () => { try { return !!(G42() && (current.created || 0) >= 1793156400000); } catch (_) { return false; } };   // v1.0.47: bridges follow the land, no tunnels
  U.params = () => ({RM, IR, OFF, PN, G12, IS});
  const h3 = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ (gSeed | 0) ^ 0x113; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // ---------- 1. terrain: mainland disc + 3 castle islands (+ the sea mountain moved to the empty south-west corner) ----------
  const gh = g9height;
  // v1.0.12: the whole height map is worked out once per new world and gently smoothed (softer, rounder glen hills; no noisy steps)
  let HC = null;
  function buildHC() { if (G42()) __c208.init(); const n = W * D, hf = new Float32Array(n), gl = new Float32Array(n), mm = new Float32Array(n), lo = new Uint8Array(n);
    for (let x = 0; x < W; x++) for (let z = 0; z < D; z++) { const r = rawH(x, z), i = x * D + z; hf[i] = r.hf; gl[i] = r.glen; mm[i] = r.mMask; lo[i] = (r.loch ? 1 : 0) | (r.sand ? 2 : 0) | (r.mar ? 4 : 0); }
    const tmp = new Float32Array(n), R = 2, blur = (src, dst, alongX) => { for (let a = 0; a < (alongX ? D : W); a++) { let acc = 0, cnt = 0; const L = alongX ? W : D, at = k => alongX ? src[k * D + a] : src[a * D + k];
        for (let k = -R; k <= R; k++) if (k >= 0 && k < L) { acc += at(k); cnt++; }
        for (let k = 0; k < L; k++) { const o = alongX ? k * D + a : a * D + k; dst[o] = acc / cnt; const out = k - R, inn = k + R + 1; if (out >= 0) { acc -= at(out); cnt--; } if (inn < L) { acc += at(inn); cnt++; } } } };
    for (let pass = 0; pass < 2; pass++) { blur(hf, tmp, true); blur(tmp, hf, false); }
    HC = {hf, gl, mm, lo, W, D}; }
  g9height = function (x, z) {
    if (!ON && U._wantOn && U._hc) { HC = U._hc; ON = true; }
    if (!ON) return gh(x, z);
    if (HC && HC.W === W && (x | 0) === x && (z | 0) === z && x >= 0 && z >= 0 && x < W && z < D) { const i = x * D + z; return {h: Math.max(BASE + 4, Math.min(H - 5, Math.round(HC.hf[i]))), glen: HC.gl[i], mMask: HC.mm[i], loch: !!(HC.lo[i] & 1), sand: !!(HC.lo[i] & 2), mar: !!(HC.lo[i] & 4)}; }
    return rawH(x, z);
  };
  function rawH(x, z) {
    if (G42()) return __c208.rawH(x, z);
    let mtR = null; if (Math.abs(x - MT_C[0]) < MT_R * 1.5 && Math.abs(z - MT_C[1]) < MT_R * 1.5) mtR = gh(x, z);
    const wi = g9Island; g9Island = false; let r; try { r = gh(x, z); } finally { g9Island = wi; }
    const dx = x - (W >> 1), dz = z - (D >> 1), ang = Math.atan2(dz, dx);
    const wob = G12 ? 1 + 0.05 * g9fbm(Math.cos(ang) * 2.2 + 11, Math.sin(ang) * 2.2 - 7, 3) + 0.025 * g9fbm(x / 41, z / 41, 2)
      : 1 + 0.09 * g9fbm(Math.cos(ang) * 2.2 + 11, Math.sin(ang) * 2.2 - 7, 3) + 0.04 * g9fbm(x / 23, z / 23, 2);
    const d = G35() ? Math.hypot(dx / 1.0, (z - (D >> 1) - 8) / 1.06) / (232 * (W / 864) * (1 + 0.07 * g9fbm(Math.cos(ang) * 2.6 + 3, Math.sin(ang) * 2.6 + 9, 3) + 0.03 * g9fbm(x / 37, z / 37, 2))) : (G12 ? Math.pow(Math.pow(Math.abs(dx), PN) + Math.pow(Math.abs(dz), PN), 1 / PN) : Math.hypot(dx, dz)) / (RM * wob), m = 1 - sstep(0.72, 1.0, d);
    const sea = SEA - 6 - Math.min(10, (d - 1) * 30) + g9fbm(x / 30, z / 30, 2) * 2;
    let h = r.h * m + Math.min(r.h, sea) * (1 - m);
    if (m < 1) h = Math.min(h, SEA + 2 + (r.h - SEA - 2) * sstep(0.0, 0.55, m));
    let isl = false;
    for (const I of IS) { const ex = (x - I.x) / (I.sx || 1), ez = (z - I.z) / (I.sz || 1); if (Math.abs(ex) > IR * 1.4 || Math.abs(ez) > IR * 1.4) continue;
      const a2 = Math.atan2(ez, ex), wb = 1 + 0.1 * g9fbm(Math.cos(a2) * 2 + I.x / 50, Math.sin(a2) * 2 - 3, 2);
      const di = Math.hypot(ex, ez) / (IR * wb); if (di >= 1.25) continue;
      const mi = 1 - sstep(0.62, 1.0, di);
      let ih = SEA + 4 + Math.max(0, Math.min(9, (r.h - SEA - 3) * 0.35)); const c = sstep(0.5, 0.3, di); ih = ih * (1 - c) + (SEA + 6) * c;
      const si = SEA - 6 - Math.min(10, (di - 1) * 30);
      let hh = ih * mi + Math.min(ih, si) * (1 - mi); if (mi < 1) hh = Math.min(hh, SEA + 2 + (ih - SEA - 2) * sstep(0.0, 0.55, mi));
      if (G12 && di > 0.84) { const c = G36() ? sstep(0.84, 0.95, di) * (1 - sstep(1.0, 1.1, di)) : sstep(0.84, 0.95, di) * (1 - sstep(1.12, 1.24, di)); if (c > 0) { const lo = SEA - 5 + g9fbm(x / 17, z / 17, 2); h = h * (1 - c) + Math.min(h, lo) * c; } }   // a narrow channel all round each castle island
      if (hh > h) { h = hh; isl = true; } }
    let mt = false; if (mtR && mtR.mMask === 1 && mtR.h > h) { h = mtR.h; mt = true; }
    const inl = m > 0.98 && !isl && !mt;
    return {h: Math.max(BASE + 4, Math.min(H - 5, Math.round(h))), hf: h, glen: inl ? r.glen : 0, mMask: mt ? 1 : isl ? 0 : r.mMask * m, loch: !!(r.loch && inl)};
  }
  // castles: one on each island
  try { const cor = window.__c101.corners; window.__c101.corners = function () { if (!ON) return cor.apply(this, arguments); const o = {}; for (const I of IS) { if (I.nc) continue; let tx = I.x, tz = I.z; if (G12) { const ux = Math.sign(I.x - (W >> 1)), uz = Math.sign(I.z - (D >> 1)); tx += Math.round(ux * IR * 0.22); tz += Math.round(uz * IR * 0.22); }   // v1.0.12: towards the island's outer edge, still well inland
      o[I.k] = (x, z) => -Math.hypot(x - tx, z - tz) * 20; } return o; }; } catch (e) { U.err = 'corners ' + e; }

  // ---------- helpers ----------
  const inW = (x, z) => x > 1 && z > 1 && x < W - 2 && z < D - 2;
  const placed = i => placedSet && placedSet.has(i);
  const isGround = b => b && b !== T.WATER && !LEAFY[b] && !LOGGY[b] && PLANT[b] !== 1 && b !== T.TORCH && b !== T.COBWEB;
  const gtop = (x, z) => { for (let y = H - 2; y > 0; y--) if (isGround(world[idx(x, y, z)])) return y; return 0; };
  const put = (x, y, z, v) => { if (!inW(x, z) || y < 1 || y >= H - 1) return; const i = idx(x, y, z); if (placed(i)) return; const o = world[i];
    if (o === T.CHEST || o === T.BED || o === T.DOOR || o === T.FURNACE) { const k = keyOf(x, y, z); entMeta.delete(k); chests.delete(k); }
    world[i] = v; if (v === T.TORCH || v === LAMP || v === 216) lightSrc.set((x * 4096 + z) * 256 + y, [x + .5, y + (v === T.TORCH ? .7 : .5), z + .5, v]); };
  const get = (x, y, z) => world[idx(x, y, z)];

  // ---------- 2. the houses on the spawn island go (ships, the dome and the mine stay) ----------
  const NATS = new Set([0, 1, 2, 3, 4, 5, 6, 7, 9, 15, 49, 50, 51, 52, 60, 61, 62, 68, 69, 79, 91, 133, 142, 144, 146, 147, 181, 202, 206, 207, 208, 215, 238, 239, 240, 252, 253, 211, 8, 135, 136, 137, 138, 139, 143]);
  function removeSpawnHouses() {
    const I = window.__c101 && __c101.isl; if (!I) return 0;
    const seen = new Set(), boxes = []; let n = 0;
    for (let x = I.cx - I.R - 6; x <= I.cx + I.R + 6; x++) for (let z = I.cz - I.R - 6; z <= I.cz + I.R + 6; z++) { if (!inW(x, z)) continue;
      for (let y = SEA + 3; y < H - 1; y++) { const i = idx(x, y, z); if (world[i] !== T.PLANKS || seen.has(i)) continue;
        const st = [i]; seen.add(i); const c = {n: 0, ws: 0, x0: x, x1: x, y0: y, y1: y, z0: z, z1: z};
        while (st.length) { const q = st.pop(), qz = q % D, r = (q - qz) / D, qy = r % H, qx = (r - qy) / H; c.n++; if (world[q] === T.WSTONE) c.ws++;
          if (qx < c.x0) c.x0 = qx; if (qx > c.x1) c.x1 = qx; if (qy < c.y0) c.y0 = qy; if (qy > c.y1) c.y1 = qy; if (qz < c.z0) c.z0 = qz; if (qz > c.z1) c.z1 = qz;
          for (const [a, b, e] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = qx + a, Y = qy + b, Z = qz + e; if (Y < 1 || Y >= H - 1 || !inW(X, Z)) continue; const j = idx(X, Y, Z); if (seen.has(j) || NATS.has(world[j])) continue; seen.add(j); st.push(j); } }
        if (c.n >= 40 && c.y0 >= SEA + 3 && c.ws < c.n * 0.5) boxes.push(c); } }
    for (const c of boxes) {
      // ground level round it (30th percentile of the ring's tops)
      const ring = []; for (let x = c.x0 - 3; x <= c.x1 + 3; x++) for (let z = c.z0 - 3; z <= c.z1 + 3; z++) if (x < c.x0 - 1 || x > c.x1 + 1 || z < c.z0 - 1 || z > c.z1 + 1) { const t = gtop(x, z); if (t > SEA) ring.push(t); }
      ring.sort((a, b) => a - b); const gl = ring.length ? ring[Math.floor(ring.length * 0.3)] : c.y0 - 1;
      for (let x = c.x0 - 1; x <= c.x1 + 1; x++) for (let z = c.z0 - 1; z <= c.z1 + 1; z++) { if (!inW(x, z)) continue;
        for (let y = c.y0 - 1; y <= c.y1 + 2 && y < H - 1; y++) { const i = idx(x, y, z), b = world[i]; if (!b || placed(i)) continue;
          if (!NATS.has(b) || (b === T.LOG && y >= c.y0)) { put(x, y, z, T.AIR); lightSrc.delete((x * 4096 + z) * 256 + y); n++; } }
        let t = gtop(x, z); if (t < gl) { for (let y = t + 1; y <= gl; y++) put(x, y, z, y === gl ? T.GRASS : T.DIRT); }
        else if (get(x, t, z) === T.DIRT && !get(x, t + 1, z)) put(x, t, z, T.GRASS); } }
    // the spawn point stands on whatever is left
    try { const sp = __c101.sp; if (sp) { let sy = H - 2; while (sy > 1 && !isGround(get(sp[0], sy, sp[2]))) sy--; sp[1] = sy + 1; g9spawn = sp.slice(); } } catch (_) {}
    U.houses = boxes.length; return n;
  }

  // ---------- 3. bridges: spawn island -> mainland -> castle island, one per castle, each in its castle's style ----------
  const STY = {
    human: {deck: (x, y, z, ap) => ap <= 1.1 ? T.PLANKS : T.STONEBRICK, fill: () => T.STONEBRICK, pil: () => T.STONEBRICK,
      rail: () => FENCE, stair: () => 167, lampEvery: 12, lamp: (x, s, z) => { put(x, s, z, T.STONEBRICK); put(x, s + 1, z, T.STONEBRICK); put(x, s + 2, z, FENCE); put(x, s + 3, z, LAMP); }, gap: () => false},
    mossy: {deck: (x, y, z) => { const r = h3(x, y, z); return r < 0.45 ? T.MOSSYBRICK : r < 0.7 ? T.COBBLE : T.STONEBRICK; }, fill: (x, y, z) => h3(x, y, z) < 0.5 ? T.COBBLE : T.MOSSYBRICK, pil: (x, y, z) => h3(x, y, z) < 0.6 ? T.MOSSYBRICK : T.COBBLE,
      rail: (x, y, z) => { const r = h3(x, y + 7, z); return r < 0.35 ? 0 : r < 0.45 ? T.COBWEB : T.MOSSYBRICK; }, stair: () => 165, lampEvery: 26, lamp: (x, s, z) => { put(x, s, z, T.MOSSYBRICK); put(x, s + 1, z, T.MOSSYBRICK); put(x, s + 2, z, T.TORCH); put(x, s + 1, z + 1 < D ? z : z, T.MOSSYBRICK); },
      gap: (x, z, ap, wet) => wet && ap > 1.4 && h3(x, 3, z) < 0.14},
    black: {deck: (x, y, z, ap) => ap > 1.5 && h3(x, y, z) < 0.12 ? T.COBBLE : BLK, fill: () => BLK, pil: () => BLK,
      rail: (x, y, z) => h3(x, y + 5, z) < 0.3 ? 0 : BLK, stair: () => 166, lampEvery: 14, lamp: (x, s, z) => { put(x, s, z, BLK); put(x, s + 1, z, BLK); put(x, s + 2, z, T.MAGMA); put(x, s + 3, z, LAMP); },
      gap: (x, z, ap, wet) => wet && ap > 1.6 && h3(x, 9, z) < 0.07}
  };
  STY.sand = {deck: () => T.SANDSTONE, fill: () => T.SANDSTONE, pil: () => T.SANDSTONE, rail: (x, y, z) => h3(x, y, z) < 0.5 ? T.SANDSTONE : 150, stair: () => 167, lampEvery: 14,
    lamp: (x, s, z) => { put(x, s, z, T.SANDSTONE); put(x, s + 1, z, T.SANDSTONE); put(x, s + 2, z, FENCE); put(x, s + 3, z, LAMP); }, gap: () => false};
  U.bridgeOne = c => { const r = buildBridges([c]); U.bridges.push(...r); return r; };
  function buildBridges(list) {
    const I = (window.__c101 && __c101.isl) || {cx: W >> 1, cz: D >> 1, R: 30}, out = [], hw = 2, DK = SEA + 4; U.tun = 0; U.tunAt = [];
    const fo = IS.find(q => q.k === 'forest'), ext = G35() && fo ? [['forest', fo.x, fo.z, 1]] : [];
    for (const c of list || [...(g9castles || []), ...ext]) { const st = STY[c[0]] || (c[0] === 'sand' ? STY.sand : STY.human); if (!st || (c[3] && !c[1])) continue;
      const ax = I.cx + 0.5, az = I.cz + 0.5, bx = c[1] + 0.5, bz = c[2] + 0.5, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux, N = Math.floor(L);
      const G = new Int16Array(N + 1), WET = new Uint8Array(N + 1);
      for (let t = 0; t <= N; t++) { const x = Math.floor(ax + ux * t), z = Math.floor(az + uz * t), g = gtop(x, z); G[t] = g; WET[t] = get(x, g + 1, z) === T.WATER || g < SEA ? 1 : 0; }
      const SEG = G42() && c[0] !== 'sand', segs = [];
      if (SEG) { let a = -1; for (let t = Math.round(I.R * 0.55); t <= N - 24; t++) { if (WET[t] && a < 0) a = t; if ((!WET[t] || t === N - 24) && a >= 0) { if (t - a >= 2) { const p = segs[segs.length - 1]; if (p && a - 5 - p[1] < 12) p[1] = Math.min(N - 3, t + 5); else segs.push([Math.max(0, a - 5), Math.min(N - 3, t + 5)]); } a = -1; } } }
      else { let t0 = -1; if (c[3]) { let w = -1; for (let t = N - 20; t > I.R * 0.55; t--) { if (WET[t]) w = t; else if (w > 0 && !WET[t] && !WET[t - 1] && !WET[t - 2] && G[t] > SEA) { t0 = Math.max(0, t - 5); break; } } }
      else for (let t = Math.round(I.R * 0.55); t < N; t++) if (WET[t]) { t0 = Math.max(0, t - 5); break; } if (t0 < 0) continue;
      let t1 = N - 24; if (c[3]) { t1 = -1; for (let t = t0 + 6; t < N - 3; t++) if (!WET[t] && !WET[t + 1] && !WET[t + 2] && G[t] > SEA) { t1 = Math.min(N - 3, t + 5); break; } if (t1 < 0) continue; }
      if (t1 > t0 + 10) segs.push([t0, t1]); }
      for (const [t0, t1] of segs) { if (t1 <= t0 + 6) continue;
      // v1.0.23: a level deck at DK; stair ramps only at the two ends; where the land rises well above the deck, a lined, lit tunnel goes through it (no more holes cut up the hillside)
      const S = new Int16Array(N + 1), E0 = Math.max(G[t0], SEA + 1), E1 = Math.max(G[t1], SEA + 1);
      for (let t = t0; t <= t1; t++) { let v = DK; const d0 = t - t0, d1 = t1 - t; if (d0 < Math.abs(E0 - DK)) v = E0 + Math.sign(DK - E0) * d0; if (d1 < Math.abs(E1 - DK) && (d1 < d0 || v === DK)) v = E1 + Math.sign(DK - E1) * d1; S[t] = v; }
      const F47 = G47(); if (F47) { // v1.0.47: never below the land across the deck; over water at deck height; ramps of 1 block per block; an embankment over low land
        for (let t = t0; t <= t1; t++) { let hi = -1e9; for (let k = -hw; k <= hw; k++) { const x = Math.floor(ax + ux * t + nx * k), z = Math.floor(az + uz * t + nz * k); if (!inW(x, z)) continue; const g = gtop(x, z); if (!(get(x, g + 1, z) === T.WATER || g < SEA)) hi = Math.max(hi, g); }
          S[t] = WET[t] ? Math.max(DK, hi) : Math.max(hi, SEA + 1); }
        for (let t = t0 + 1; t <= t1; t++) S[t] = Math.max(S[t], S[t - 1] - 1); for (let t = t1 - 1; t >= t0; t--) S[t] = Math.max(S[t], S[t + 1] - 1); }
      const TUN = new Uint8Array(N + 2); if (!F47) for (let t = t0; t <= t1; t++) { let lo = 1e9; for (let k = -2; k <= 2; k++) { const q = Math.min(t1, Math.max(t0, t + k)), x = Math.floor(ax + ux * q), z = Math.floor(az + uz * q); lo = Math.min(lo, gtop(x, z)); } if (lo >= S[t] + 7 && !WET[t]) TUN[t] = 1; }
      for (let t = t0 + 1; t < t1; t++) if (!TUN[t] && TUN[t - 1] && TUN[t + 1]) TUN[t] = 1;
      const SB = st.stair(), dom = Math.abs(ux) > Math.abs(uz), fUp = stairF(dom ? Math.sign(ux) : 0, dom ? 0 : Math.sign(uz)), fDn = stairF(dom ? -Math.sign(ux) : 0, dom ? 0 : -Math.sign(uz));
      const sideF = (px, pz) => { const ox = px * nx, oz = pz * nz, sd = Math.sign(px * nx + pz * nz) || 1, vx = nx * sd, vz = nz * sd; return Math.abs(vx) > Math.abs(vz) ? stairF(Math.sign(vx), 0) : stairF(0, Math.sign(vz)); };
      const stp = (x, y, z, f) => { put(x, y, z, SB); if (get(x, y, z) === SB) try { entMeta.set(keyOf(x, y, z), {face: f}); } catch (_) {} };
      const x0 = Math.floor(Math.min(ax + ux * t0, ax + ux * t1)) - 5, x1 = Math.ceil(Math.max(ax + ux * t0, ax + ux * t1)) + 5, z0 = Math.floor(Math.min(az + uz * t0, az + uz * t1)) - 5, z1 = Math.ceil(Math.max(az + uz * t0, az + uz * t1)) + 5;
      let cols = 0;
      for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { if (!inW(x, z)) continue;
        const px = x + 0.5 - ax, pz = z + 0.5 - az, t = px * ux + pz * uz, ap = Math.abs(px * nx + pz * nz); if (t < t0 || t > t1 || ap > hw + 1.5) continue;
        const ti = Math.round(t), s = S[ti], g = gtop(x, z), wet = get(x, g + 1, z) === T.WATER || g < SEA, deck = ap <= hw + 0.5;
        if (TUN[ti]) { // tunnel: 5 wide, 4 high inside, stone-brick lined all round so no water or cave daylight gets in
          for (let y = s + 1; y <= s + 5; y++) { const ins = deck && y <= s + 4; put(x, y, z, ins ? T.AIR : st.fill(x, y, z)); }
          if (get(x, s + 6, z) === T.WATER || !get(x, s + 6, z)) put(x, s + 6, z, st.fill(x, s + 6, z));
          put(x, s, z, deck ? st.deck(x, s, z, ap) : st.fill(x, s, z)); if (!get(x, s - 1, z) || get(x, s - 1, z) === T.WATER) put(x, s - 1, z, st.fill(x, s - 1, z));
          if (deck && ap > hw - 0.5) stp(x, s + 4, z, sideF(-px, -pz) );   // arch corbels along the top corners
          if (deck && ap < 0.5 && ti % 8 === 0) put(x, s + 4, z, LAMP);
          if (deck && S[ti + 1] > s && ti < t1) stp(x, s + 1, z, fUp); else if (deck && ti > t0 && S[ti - 1] > s) stp(x, s + 1, z, fDn);
          cols++; continue; }
        if (F47 && !deck && g > s) continue;   // v1.0.47: never cut a notch into the bank beside the deck
        if (!deck && !(wet || s - g >= 2)) continue;
        // clear the way (trees, plants, a low rise) above the deck - only up to the land itself, never a slot up a hillside
        const top = deck ? Math.min(H - 2, s + 8) : Math.min(H - 2, s + 4);
        for (let y = s + 1; y <= top; y++) { const b = get(x, y, z); if (b && b !== T.WATER && (!F47 || deck || LEAFY[b] || LOGGY[b] || PLANT[b])) put(x, y, z, T.AIR); }
        if (st.gap(x, z, ap, wet)) continue;
        if (!wet) { if (g < s) for (let y = g + 1; y < s; y++) put(x, y, z, st.fill(x, y, z)); }
        else if (ti % 9 === 0 && ap >= 1.2) for (let y = g + 1; y < s; y++) put(x, y, z, st.pil(x, y, z));
        put(x, s, z, st.deck(x, s, z, ap)); cols++;
        if (deck) { if (ti < t1 && S[ti + 1] > s) stp(x, s + 1, z, fUp); else if (ti > t0 && S[ti - 1] > s) stp(x, s + 1, z, fDn); }
        else { const r = st.rail(x, s + 1, z); if (r) { if (r !== T.COBWEB && ti % 3 === 1 && S[ti - 1] === s && S[ti + 1] === s) stp(x, s + 1, z, sideF(px, pz)); else put(x, s + 1, z, r); } } }
      // portals: a stair-capped arch face over each tunnel mouth
      for (let t = t0 + 1; t < t1; t++) if (TUN[t] !== TUN[t - 1]) { const q = TUN[t] ? t : t - 1, out = TUN[t] ? -1 : 1; U.tun++; U.tunAt.push([Math.round(ax + ux * (q + out * 6)), S[q], Math.round(az + uz * (q + out * 6)), ux * -out, uz * -out, c[0]]);
        for (let k = -hw - 1; k <= hw + 1; k++) { const x = Math.floor(ax + ux * (q + out) + nx * k), z = Math.floor(az + uz * (q + out) + nz * k); if (!inW(x, z)) continue; const sq = S[q];
          if (Math.abs(k) === hw + 1) for (let y = sq + 1; y <= sq + 5; y++) put(x, y, z, st.fill(x, y, z)); else if (!get(x, sq + 5, z) || get(x, sq + 5, z) === T.WATER) stp(x, sq + 5, z, TUN[t] ? fUp : fDn); } }
      // lamps on both rails (not inside a tunnel)
      for (let t = t0 + 4; t < t1 - 2; t += st.lampEvery) { if (TUN[t]) continue; for (const sd of [-1, 1]) { const x = Math.floor(ax + ux * t + nx * sd * (hw + 1)), z = Math.floor(az + uz * t + nz * sd * (hw + 1)); if (inW(x, z)) st.lamp(x, S[t], z); } }
      out.push({k: c[0], from: [Math.round(ax + ux * t0), Math.round(az + uz * t0)], to: [Math.round(ax + ux * t1), Math.round(az + uz * t1)], len: t1 - t0, cols, a: [ax, az, ux, uz, t0, t1]}); } }
    return out;
  }

  // ---------- 4. crofts: a wee house with a bed, a field next to it, one farmer each ----------
  let FARMS = [];
  U.farmsList = () => FARMS; U.nearBridge = (x, z, r) => nearBridge(x, z, r);
  const nearBridge = (x, z, r) => U.bridges.some(b => { const [ax, az, ux, uz, t0, t1] = b.a, px = x - ax, pz = z - az, t = px * ux + pz * uz; return t > t0 - r && t < t1 + r && Math.abs(-px * uz + pz * ux) < r; });
  function buildFarms() {
    const I = (window.__c101 && __c101.isl) || {cx: W >> 1, cz: D >> 1, R: 30}, cand = [];
    for (let a = 0; a < 6.283; a += 0.05) for (let rr = G35() ? 96 : 172; rr < (G35() ? 440 : RM - 22); rr += 8) {
      const x0 = Math.round((W >> 1) + Math.cos(a) * rr) - 3, z0 = Math.round((D >> 1) + Math.sin(a) * rr) - 6;
      if (!inW(x0 - 5, z0 - 5) || !inW(x0 + 11, z0 + 16)) continue; if (Math.hypot(x0 + 3 - I.cx, z0 + 6 - I.cz) < I.R + 45) continue; if (nearBridge(x0 + 3, z0 + 6, 16)) continue;
      let lo = 1e9, hi = -1e9, bad = false; const tops = [];
      for (let x = x0 - 2; x <= x0 + 8 && !bad; x += 2) for (let z = z0 - 2; z <= z0 + 13; z += 2) { const t = gtop(x, z); if (get(x, t + 1, z) === T.WATER || t <= SEA + 1) { bad = true; break; } lo = Math.min(lo, t); hi = Math.max(hi, t); tops.push(t); }
      if (bad || hi - lo > 3) continue; let bon = 0;
      /* t1338: on MC worlds a croft only goes where the final (MC) ground is gentle and close to this pad,
         so farms sit on farmable flat-ish land and the ground blends round them */
      try { const M = window.__v1308 && __v1308.mc; if (M && M.elig()) { let a = 1e9, b = -1e9; const cap = H - SEA - 8;
        for (const [dx, dz] of [[-2, -2], [8, -2], [-2, 13], [8, 13], [3, 6]]) { const gm = M.height(x0 + dx, z0 + dz, 0.3, cap)[0]; a = Math.min(a, gm); b = Math.max(b, gm); }
        const pad = lo - SEA + 1; if (b - a > 3.5 || a < 1.5 || Math.abs((a + b) / 2 - pad) > 4) continue;
        if (M.g1340 && M.waterDist) { const dw = M.waterDist(x0 + 3, z0 + 6); if (dw >= 10 && dw <= 45) bon -= 2.5; else if (dw >= 0 && dw < 7) continue; } } } catch (_) {}
      if (G35()) { const inI = IS.find(q => Math.hypot((x0 + 3 - q.x) / (q.sx || 1), (z0 + 6 - q.z) / (q.sz || 1)) < IR * 1.15); if (inI && !inI.nc) continue; if (inI) bon = -6; if (Math.hypot(x0 + 3 - MT_C[0], z0 + 6 - MT_C[1]) < 110) continue; }
      tops.sort((p, q) => p - q); cand.push({x0, z0, gy: tops[tops.length >> 1], sc: hi - lo + h3(x0, 1, z0) + bon}); }
    cand.sort((p, q) => p.sc - q.sc); const pick = [];
    for (const c of cand) { if (pick.length >= 8) break; if (pick.every(p => Math.hypot(p.x0 - c.x0, p.z0 - c.z0) > 75)) pick.push(c); }
    pick.forEach((c, i) => { try { croft(c.x0, c.z0, c.gy); c.i = i; } catch (e) { U.err = 'croft ' + e; } });
    return pick.map(c => ({x0: c.x0, z0: c.z0, gy: c.gy, i: c.i}));
  }
  function croft(x0, z0, gy) {
    for (let x = x0 - 4; x <= x0 + 10; x++) for (let z = z0 - 4; z <= z0 + 15; z++) for (let y = gy - 1; y < H - 2; y++) { const b = get(x, y, z); if (b && (LEAFY[b] || LOGGY[b] || PLANT[b] === 1)) put(x, y, z, T.AIR); }
    for (let x = x0 - 2; x <= x0 + 8; x++) for (let z = z0 - 2; z <= z0 + 13; z++) { const t = gtop(x, z);
      for (let y = Math.min(t + 1, gy); y <= gy; y++) put(x, y, z, y === gy ? T.GRASS : T.DIRT); for (let y = gy + 1; y <= Math.max(t, gy + 1); y++) put(x, y, z, T.AIR); put(x, gy, z, T.GRASS); }
    for (let x = x0; x <= x0 + 6; x++) for (let z = z0; z <= z0 + 5; z++) { put(x, gy, z, T.PLANKS); put(x, gy - 1, z, T.COBBLE);
      const edge = x === x0 || x === x0 + 6 || z === z0 || z === z0 + 5, corner = (x === x0 || x === x0 + 6) && (z === z0 || z === z0 + 5);
      for (let y = gy + 1; y <= gy + 3; y++) put(x, y, z, edge ? (corner ? T.LOG : T.WSTONE) : T.AIR); }
    put(x0 + 3, gy + 1, z0 + 5, T.AIR); put(x0 + 3, gy + 2, z0 + 5, T.AIR);   // doorway (open)
    for (const [x, z] of [[x0 + 2, z0], [x0 + 4, z0], [x0, z0 + 3], [x0 + 6, z0 + 3], [x0 + 5, z0 + 5]]) put(x, gy + 2, z, T.GLASS);
    for (let x = x0 - 1; x <= x0 + 7; x++) for (let z = z0 - 1; z <= z0 + 6; z++) put(x, gy + 4, z, T.PLANKS);
    for (let x = x0; x <= x0 + 6; x++) for (let z = z0 + 1; z <= z0 + 4; z++) put(x, gy + 5, z, T.PLANKS);
    for (let x = x0; x <= x0 + 6; x++) for (let z = z0 + 2; z <= z0 + 3; z++) put(x, gy + 6, z, T.LOG);
    // bed (foot at z0+2, head at z0+1, face 0), table, a torch
    put(x0 + 1, gy + 1, z0 + 2, T.BED); put(x0 + 1, gy + 1, z0 + 1, T.BED); entMeta.set(keyOf(x0 + 1, gy + 1, z0 + 2), {face: 0, bed: 'foot'}); entMeta.set(keyOf(x0 + 1, gy + 1, z0 + 1), {face: 0, bed: 'head'});
    put(x0 + 5, gy + 1, z0 + 1, T.TABLE); put(x0 + 5, gy + 1, z0 + 4, T.TORCH);
    // the field: 5x5 farmland, water in the middle, wheat at all stages
    for (let x = x0 + 1; x <= x0 + 5; x++) for (let z = z0 + 7; z <= z0 + 11; z++) { put(x, gy - 1, z, T.DIRT);
      if (x === x0 + 3 && z === z0 + 9) { put(x, gy, z, T.WATER); continue; }
      put(x, gy, z, T.FARM); const r = h3(x, 4, z); if (r < 0.25) continue; const v = r < 0.5 ? T.WHEAT0 : r < 0.72 ? T.WHEAT0 + 1 : T.WHEAT3; put(x, gy + 1, z, v); if (v !== T.WHEAT3) crops.set(x + ',' + (gy + 1) + ',' + z, {t: 25 + h3(x, 5, z) * 20}); }
    put(x0 + 3, gy, z0 + 6, T.GRAVEL);
  }

  // ---------- generate: on for new worlds and "Reset world" (old saves keep their land) ----------
  const gen = generate;
  generate = function () {if (window.__glenLoad && __glenLoad.skipPost && __glenLoad.skipPost(24)) return gen.apply(this, arguments); 
    if (!L94()) { ON = false; return gen.apply(this, arguments); }
    setP(P12()); IS = ISL(); ISL_C = [W >> 1, D >> 1]; ISL_R = 1; MT_C = G42() ? __c208.MT() : G36() ? [Math.round(W * 0.2384), Math.round(D * 0.7778)] : [(W >> 1) - 290, (D >> 1) + 290]; HOL_C = [MT_C[0] + Math.round(20 * MT_R / 58), MT_C[1] + 2];
    ON = true; HC = null; let r; let keepOn = false;
    try {
      if (G12) { const t = performance.now(); if (!gSeed) gSeed = window.__forceSeed || (Math.random() * 2 ** 31) | 0; G9P = g9perm(gSeed); if (U._hc && U._hc.W === W && U._hc.D === D) HC = U._hc; else { buildHC(); U._hc = HC; } U.hcMs = Math.round(performance.now() - t); }
      if (!U._hc) U._hc = HC; U._wantOn = true;
      r = gen.apply(this, arguments);
    } catch (e) {
      if (window.__glenLoad && __glenLoad.isYield && __glenLoad.isYield(e)) { keepOn = true; throw e; }
      throw e;
    } finally { if (!keepOn) { ON = false; HC = null; U._wantOn = false; } }
    const t0 = performance.now();
    try { U.removed = removeSpawnHouses(); } catch (e) { if (window.__glenLoad && __glenLoad.isYield && __glenLoad.isYield(e)) throw e; U.err = 'houses ' + (e && e.stack || e); }
    try { U.bridges = window.__g89 && __g89() ? [] : buildBridges(); } catch (e) { if (window.__glenLoad && __glenLoad.isYield && __glenLoad.isYield(e)) throw e; U.err = 'bridges ' + (e && e.stack || e); }
    try { FARMS = buildFarms(); U.farms = FARMS.length; } catch (e) { if (window.__glenLoad && __glenLoad.isYield && __glenLoad.isYield(e)) throw e; U.err = 'farms ' + (e && e.stack || e); }
    U.ms = Math.round(performance.now() - t0); U.on = true; fGen++;
    { if (window.__glenLoad && __glenLoad.markPost) __glenLoad.markPost(24); return r; } };
  const ew = enterWorld; enterWorld = function (save) {
    try { if (current) current.l94 = save ? !!(save.c113 && save.c113.l94) : true; } catch (_) {}
    if (!save) { FARMS = []; U.bridges = []; } U.on = false; return ew.apply(this, arguments); };
  const ser = serialize; serialize = function () { const d = ser.apply(this, arguments); try { if (!DIM.cur && current && current.l94) d.c113 = {l94: 1, farms: FARMS, br: U.bridges.map(b => ({k: b.k, a: b.a}))}; } catch (_) {} return d; };
  const ap = applySave; applySave = function (d) { const r = ap.apply(this, arguments); try { if (d && !d.dim) { FARMS = (d.c113 && d.c113.farms) || []; U.bridges = (d.c113 && d.c113.br) || []; fGen++; } } catch (_) {} return r; };
  if (typeof window.c38GenCells === 'function') { const cg = window.c38GenCells; window.c38GenCells = function () { const f = FARMS, b = U.bridges, g = fGen; try { return cg.apply(this, arguments); } finally { FARMS = f; U.bridges = b; fGen = g; } }; }

  // ---------- 5. the farmers ----------
  var fGen = 0; let fBuilt = -1; const folk = []; U.folk = folk;
  /* t1340: the hamlet pass (GLX-G1340H) can add crofts on the final MC ground; they get farmers like the others */
  U.croftAt = (x0, z0, gy) => croft(x0, z0, gy); U.addFarm = f => { f.i = FARMS.length; FARMS.push(f); fGen++; return f; };
  const NAMES_F = ['Wullie', 'Jock', 'Rab', 'Tam', 'Davie', 'Eck', 'Dougie', 'Shug'];
  const FL = [{skin: '#e8b090', beard: '#b8561e', shirt: 0x5f7a3a, trous: 0x6a5030}, {skin: '#d9a07a', beard: '#6a4a2a', shirt: 0x3e5f86, trous: 0x4a3a28}, {skin: '#e0b8a0', beard: '#c8c4bc', shirt: 0x8a5a3a, trous: 0x3f4a36}];
  const fTex = new Map();
  function faceF(li, mood) { const k = li + mood; if (fTex.has(k)) return fTex.get(k); const L = FL[li % FL.length];
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    px(0, 0, 32, 32, L.skin); px(0, 0, 32, 4, L.beard); px(2, 10, 3, 3, 'rgba(200,80,70,.35)'); px(27, 10, 3, 3, 'rgba(200,80,70,.35)');
    for (const ex of [8, 19]) { if (mood === 'sleep') { px(ex, 14, 5, 1, '#5a3a2a'); continue; } px(ex, 12, 5, 4, '#f4f1ea'); px(ex + 1, 12, 3, 4, '#2f6fb0'); px(ex + 2, 13, 1, 2, '#0c0e10'); }
    if (mood === 'confused') { px(7, 7, 7, 2, L.beard); px(19, 10, 7, 2, L.beard); } else { px(7, 10, 7, 2, L.beard); px(19, 10, 7, 2, L.beard); }
    px(14, 16, 4, 4, 'rgba(150,60,40,.35)');
    px(3, 20, 26, 12, L.beard); px(0, 14, 4, 18, L.beard); px(28, 14, 4, 18, L.beard);   // big bushy beard
    px(10, 22, 12, 4, '#c27a66');   // v1.0.28: lips you can see through the beard
    if (mood === 'confused') { px(13, 22, 6, 5, '#c27a66'); px(14, 23, 4, 3, '#2a0806'); } else if (mood !== 'sleep') px(11, 23, 10, 2, '#2a0806'); else px(13, 23, 6, 1, '#5a1a12');
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; fTex.set(k, t); return t; }
  function makeFarmer(li) {
    const L = FL[li % FL.length], g = new THREE.Group(), M = o => new THREE.MeshLambertMaterial(o);
    const skin = M({color: new THREE.Color(L.skin)}), beard = M({color: new THREE.Color(L.beard)}), faceM = M({map: faceF(li, 'focused')}), shirt = M({color: L.shirt}), trous = M({color: L.trous}),
      boot = M({color: 0x2a1c12}), straw = M({color: 0xd8b860}), band = M({color: 0x7a2a1a}), wood = M({color: 0x8a6238}), iron = M({color: 0xb8bcc4});
    const box = (w, h, d, m, x, y, z, par) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); (par || g).add(b); return b; };
    const head = new THREE.Group(); head.position.y = 1.5; g.add(head);
    const hm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), [skin, skin, beard, skin, faceM, beard]); hm.position.y = 0.25; head.add(hm);
    box(0.84, 0.05, 0.84, straw, 0, 0.52, 0, head); box(0.52, 0.18, 0.52, straw, 0, 0.62, 0, head); box(0.53, 0.05, 0.53, band, 0, 0.56, 0, head);   // straw hat
    box(0.07, 0.09, 0.05, skin, 0, 0.2, 0.27, head);
    box(0.52, 0.62, 0.3, shirt, 0, 1.17, 0); box(0.54, 0.4, 0.32, trous, 0, 0.98, 0.002); box(0.44, 0.32, 0.24, trous, 0, 0.64, 0);   // smock + dungaree bib
    box(0.06, 0.5, 0.02, trous, -0.16, 1.25, 0.16); box(0.06, 0.5, 0.02, trous, 0.16, 1.25, 0.16);   // braces
    const arms = [], legs = [];
    for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * 0.35, 1.44, 0); g.add(piv); box(0.2, 0.5, 0.2, shirt, 0, -0.25, 0, piv); box(0.18, 0.18, 0.18, skin, 0, -0.58, 0, piv); arms.push(piv); }
    for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * 0.12, 0.5, 0); g.add(piv); box(0.21, 0.36, 0.21, trous, 0, -0.18, 0, piv); box(0.23, 0.15, 0.3, boot, 0, -0.43, 0.03, piv); legs.push(piv); }
    // the hoe, in the right hand
    const hoe = new THREE.Group(); hoe.position.set(0, -0.6, 0.05); hoe.rotation.x = Math.PI / 2 - 0.25; arms[1].add(hoe);
    box(0.05, 1.1, 0.05, wood, 0, 0.25, 0, hoe); box(0.06, 0.06, 0.3, iron, 0, 0.78, 0.12, hoe); box(0.07, 0.16, 0.04, iron, 0, 0.7, 0.26, hoe);
    return {g, head, arms, legs, faceM};
  }
  function spawnFolk() {
    for (const f of folk) { try { scene.remove(f.m.g); } catch (_) {} } folk.length = 0;
    for (const F of FARMS) { const m = makeFarmer(F.i || 0); const f = {F, m, name: NAMES_F[(F.i || 0) % NAMES_F.length], who: {role: (F.i || 0) % 2 ? 'miner' : 'hunter', kind: 'farmer'}, st: 'idle', t: 1 + Math.random() * 3, wp: [], yaw: 0, walk: 0, mood: 'focused', moodT: 0, chatT: 6 + Math.random() * 10, task: null};
      const p = night() ? bedPos(F) : [F.x0 + 3.5, F.gy + 1, F.z0 + 6.6]; m.g.position.set(p[0], p[1], p[2]); if (night()) lie(f); scene.add(m.g); folk.push(f); }
    fBuilt = fGen; }
  const night = () => (typeof isNight !== 'undefined' && isNight) || (typeof daylight === 'number' && daylight < 0.3);
  const bedPos = F => [F.x0 + 1.5, F.gy + 1.56, F.z0 + 2.95];
  const inHouse = (f, p) => p.x > f.F.x0 + 0.3 && p.x < f.F.x0 + 6.7 && p.z > f.F.z0 + 0.3 && p.z < f.F.z0 + 5.6;
  const DIN = F => [F.x0 + 3.5, F.z0 + 4.2], DOUT = F => [F.x0 + 3.5, F.z0 + 6.6];
  function lie(f) { f.st = 'sleep'; const p = bedPos(f.F); f.m.g.position.set(p[0], p[1], p[2]); f.m.g.rotation.set(-Math.PI / 2, 0, 0); f.mood = 'sleep'; f.wp = []; }
  function stand(f) { f.m.g.rotation.set(0, f.yaw, 0); }
  function route(f, x, z) { const p = f.m.g.position, F = f.F, inside = inHouse(f, p), toIn = x > F.x0 + 0.3 && x < F.x0 + 6.7 && z > F.z0 + 0.3 && z < F.z0 + 5.6; f.wp = [];
    if (inside && !toIn) f.wp.push(DIN(F), DOUT(F)); else if (!inside && toIn) f.wp.push(DOUT(F), DIN(F)); f.wp.push([x, z]); }
  function groundY(x, z, y0) { const bx = Math.floor(x), bz = Math.floor(z); for (let y = Math.floor(y0) + 1; y > y0 - 4; y--) if (solid(bx, y - 1, bz) && !solid(bx, y, bz)) return y; return y0; }
  function fieldJob(F) { const order = []; for (let x = F.x0 + 1; x <= F.x0 + 5; x++) for (let z = F.z0 + 7; z <= F.z0 + 11; z++) if (!(x === F.x0 + 3 && z === F.z0 + 9)) order.push([x, z]);
    for (let i = order.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
    for (const [x, z] of order) { const y = F.gy; if (placed(idx(x, y, z)) || placed(idx(x, y + 1, z))) continue; const b = get(x, y, z), a = get(x, y + 1, z);
      if (b === T.FARM && a === T.WHEAT3) return {x, z, k: 'harvest'}; if (b === T.FARM && !a) return {x, z, k: 'plant'}; if ((b === T.GRASS || b === T.DIRT) && !a) return {x, z, k: 'till'}; }
    return null; }
  function doJob(f) { const j = f.task, F = f.F; f.task = null; if (!j) return; const y = F.gy, b = get(j.x, y, j.z), a = get(j.x, y + 1, j.z); if (placed(idx(j.x, y, j.z)) || placed(idx(j.x, y + 1, j.z))) return;
    if (j.k === 'till' && (b === T.GRASS || b === T.DIRT) && !a) { setB(j.x, y, j.z, T.FARM); try { burst(j.x + .5, y + 1, j.z + .5, 0x6a4a2a, 6); } catch (_) {} }
    else if (j.k === 'plant' && b === T.FARM && !a) { setB(j.x, y + 1, j.z, T.WHEAT0); crops.set(j.x + ',' + (y + 1) + ',' + j.z, {t: 25 + Math.random() * 20}); try { burst(j.x + .5, y + 1.1, j.z + .5, 0x8ac040, 4); } catch (_) {} }
    else if (j.k === 'harvest' && a === T.WHEAT3) { setB(j.x, y + 1, j.z, T.WHEAT0); crops.set(j.x + ',' + (y + 1) + ',' + j.z, {t: 25 + Math.random() * 20}); try { burst(j.x + .5, y + 1.3, j.z + .5, 0xd8c050, 8); } catch (_) {} }
    else return; U.acts++; }
  const LIGHT_SAY = ['ochaye', 'hmmph', 'aye', 'ach', 'rright', 'hehheh', 'wheesht', 'oohaye', 'mumble'];
  const say = (k, f) => { try { if (window.__c100 && __c100.voice) __c100.voice(k, f.m.g.position, f.who); } catch (_) {} };
  function step(f, dt, dP) {
    const g = f.m.g, p = g.position, F = f.F;
    if (f.moodT > 0) { f.moodT -= dt; if (f.moodT <= 0 && f.mood === 'confused') f.mood = f.st === 'sleep' ? 'sleep' : 'focused'; }
    if (night()) { if (f.st !== 'sleep' && f.st !== 'tobed') { f.task = null; route(f, F.x0 + 2.5, F.z0 + 2.5); f.st = 'tobed'; } }
    else if (f.st === 'sleep' || f.st === 'tobed') { if (f.st === 'sleep') { g.position.set(F.x0 + 2.5, F.gy + 1, F.z0 + 2.5); } f.st = 'idle'; f.t = 1 + Math.random() * 2; f.mood = 'focused'; f.wp = []; stand(f); }
    if (f.st === 'sleep') { f.chatT -= dt; if (f.chatT <= 0) { f.chatT = 3.5 + Math.random() * 3.5; if (dP < 12) say(Math.random() < 0.5 ? 'yawn' : 'mumble', f); } return; }
    if (f.wp.length) { const [tx, tz] = f.wp[0], dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
      if (d < 0.15) { f.wp.shift(); if (!f.wp.length) { if (f.st === 'tobed') { lie(f); return; } if (f.st === 'go') { f.st = 'act'; f.t = 1.6; } else { f.st = 'idle'; f.t = 2 + Math.random() * 4; } } }
      else { const sp = Math.min(d, 1.5 * dt); p.x += dx / d * sp; p.z += dz / d * sp; f.yaw = Math.atan2(dx, dz); p.y = groundY(p.x, p.z, p.y); f.walk += dt * 6;
        const sw = Math.sin(f.walk) * 0.6; f.m.legs[0].rotation.x = sw; f.m.legs[1].rotation.x = -sw; f.m.arms[0].rotation.x = -sw * 0.7; f.m.arms[1].rotation.x = sw * 0.4 - 0.2; } }
    else { f.m.legs[0].rotation.x = f.m.legs[1].rotation.x = 0; f.m.arms[0].rotation.x *= 0.85; }
    if (f.st === 'act') { f.t -= dt; const ph = 1.6 - f.t; f.m.arms[1].rotation.x = -1.3 + Math.abs(Math.sin(ph * 5.5)) * 1.1; g.rotation.x = 0; f.m.head.rotation.x = 0.35;
      if (f.task) f.yaw = Math.atan2(f.task.x + .5 - p.x, f.task.z + .5 - p.z);
      if (f.t <= 0) { doJob(f); f.m.head.rotation.x = 0; f.m.arms[1].rotation.x = 0; f.st = 'idle'; f.t = 1.5 + Math.random() * 3; } }
    else if (f.st === 'idle') { f.t -= dt; f.m.arms[1].rotation.x *= 0.9;
      if (dP < 5) { const yaw = Math.atan2(P.x - p.x, P.z - p.z); let dy = yaw - f.yaw; while (dy > Math.PI) dy -= 6.283; while (dy < -Math.PI) dy += 6.283; f.m.head.rotation.y = Math.max(-1, Math.min(1, dy)); } else f.m.head.rotation.y *= 0.9;
      if (f.t <= 0) { const j = Math.random() < 0.8 ? fieldJob(F) : null;
        if (j) { f.task = j; const sx = j.x + 0.5, sz = j.z - 0.25; route(f, sx, sz); f.st = 'go'; }
        else { route(f, F.x0 - 1 + Math.random() * 9, F.z0 + 6.3 + Math.random() * 6.5); f.st = 'wander'; } } }
    f.chatT -= dt; if (f.chatT <= 0) { f.chatT = 2 + Math.random() * 3; if (dP < 16) say(LIGHT_SAY[(Math.random() * LIGHT_SAY.length) | 0], f); }
    stand(f); }
  // "huh??" bubble
  let bub = null, bubF = null, bubT = 0; const v3 = new THREE.Vector3();
  function bubble(f, txt) { if (!bub) { bub = document.createElement('div'); bub.dataset.testid = 'farmer-bubble'; bub.style.cssText = 'position:fixed;left:0;top:0;z-index:40;pointer-events:none;padding:5px 10px;border-radius:10px;background:rgba(255,255,255,.95);color:#3a3020;font:bold 14px system-ui,sans-serif;box-shadow:0 2px 6px rgba(0,0,0,.35);transform:translate(-50%,-100%);display:none'; document.body.appendChild(bub); }
    bub.textContent = f.name + ': ' + txt; bubF = f; bubT = 2; U.bubble = bub.textContent; }
  function bubStep(dt) { if (!bub || bubT <= 0) return; bubT -= dt; if (bubT <= 0 || !bubF || screen !== 'game') { bub.style.display = 'none'; return; }
    v3.copy(bubF.m.g.position); v3.y += bubF.st === 'sleep' ? 1 : 2.5; v3.project(camera); if (v3.z > 1 || Math.abs(v3.x) > 1.1 || Math.abs(v3.y) > 1.1) { bub.style.display = 'none'; return; }
    bub.style.display = 'block'; bub.style.left = ((v3.x + 1) / 2 * innerWidth) + 'px'; bub.style.top = ((1 - v3.y) / 2 * innerHeight) + 'px'; }
  const dir = new THREE.Vector3(), cp = new THREE.Vector3();
  function aimFarmer(maxD) { if (!folk.length) return null; camera.getWorldDirection(dir); camera.getWorldPosition(cp); let best = null, bd = maxD;
    for (const f of folk) { if (!f.m.g.visible) continue; const q = f.m.g.position, ox = q.x - cp.x, oy = q.y + (f.st === 'sleep' ? 0.3 : 1.1) - cp.y, oz = q.z - cp.z, al = ox * dir.x + oy * dir.y + oz * dir.z; if (al <= 0 || al > bd) continue;
      const px = ox - dir.x * al, py = oy - dir.y * al, pz = oz - dir.z * al; if (px * px + py * py * 0.4 + pz * pz < 0.36) { bd = al; best = f; } } return best ? {f: best, d: bd} : null; }
  U.aim = aimFarmer;
  function huh(f) { U.huh++; if (f.st === 'sleep') { say('mumble', f); bubble(f, 'zzz... huh?'); return; } f.mood = 'confused'; f.moodT = 1.8; f.st = 'idle'; f.t = 2.5; f.wp = []; f.task = null; f.yaw = Math.atan2(P.x - f.m.g.position.x, P.z - f.m.g.position.z); say('huh', f); bubble(f, 'Huh??'); }
  U.huhF = huh;
  const ui0 = useItem; useItem = function () {
    try { if (!menuOpen && !paused && !dead && started && folk.length) { const h = aimFarmer(4.5); if (h) { let m = null; try { m = reachMob(4); } catch (_) {} let md = 1e9; if (m && m.g) md = Math.hypot(m.g.position.x - P.x, m.g.position.z - P.z); if (h.d < md) { huh(h.f); return; } } } } catch (e) { U.err = 'use ' + e; }
    return ui0.apply(this, arguments); };
  const um = updateMobs; updateMobs = function (dt) { const r = um.apply(this, arguments);
    try { if (fBuilt !== fGen && started) spawnFolk();
      const show = started && !DIM.cur;
      for (const f of folk) { const g = f.m.g; if (g.parent !== scene) scene.add(g); const dP = Math.hypot(g.position.x - P.x, g.position.z - P.z); g.visible = show && dP < 96; if (!g.visible || dP > 72 || paused) continue;
        step(f, Math.min(dt, 0.1), dP); const mood = f.mood || 'focused'; if (f.shown !== mood) { f.shown = mood; f.m.faceM.map = faceF(f.F.i || 0, mood); f.m.faceM.needsUpdate = true; } }
      bubStep(dt); } catch (e) { if (!U.err) U.err = 'folk ' + (e && e.stack || e); }
    return r; };

  // ---------- 6. level-up: a big bright chime at level 30, a softer short one every 5 levels ----------
  function bigChime(big) {
    U.chime = big ? 'big' : 'soft'; if (!AC) return; if (AC.state === 'suspended') { try { AC.resume(); } catch (_) {} }
    const out = outNode(big ? 0.6 : 0.38, 0), t0 = AC.currentTime + 0.01;
    // a short shimmer tail: feedback delay through a gentle low-pass
    const dl = AC.createDelay(0.5), fb = AC.createGain(), lp = AC.createBiquadFilter(), wet = AC.createGain(); dl.delayTime.value = big ? 0.13 : 0.1; fb.gain.value = big ? 0.42 : 0.3; lp.type = 'lowpass'; lp.frequency.value = 5200; wet.gain.value = 0.45;
    dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(out);
    const bell = (f, t, a, dur) => { for (const [m, k, type] of [[1, 1, 'sine'], [2, 0.32, 'triangle'], [2.76, 0.16, 'sine'], [5.4, 0.06, 'sine']]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f * m, t); o.detune.setValueAtTime((Math.random() - 0.5) * 8, t);
        const d = dur / (m > 1 ? 0.6 + m * 0.4 : 1); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a * k, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(out); g.connect(dl); o.start(t); o.stop(t + d + 0.05); } };
    // rising G major sparkle: G5 B5 D6 G6 B6 D7 G7, then a couple of twinkles on top
    const N = big ? [784, 988, 1175, 1568, 1976, 2349, 3136] : [1175, 1568, 1976, 2349], sp = big ? 0.065 : 0.055;
    N.forEach((f, i) => bell(f, t0 + i * sp, (big ? 0.17 : 0.12) * (1 - i * 0.04), i === N.length - 1 ? (big ? 0.9 : 0.55) : 0.4));
    const tw = t0 + N.length * sp; if (big) { [2637, 3520, 3136, 4186].forEach((f, i) => bell(f, tw + 0.05 + i * 0.07, 0.05, 0.35)); bell(1568, tw, 0.08, 1.0); bell(1976, tw, 0.06, 1.0); }
    else bell(3136, tw + 0.04, 0.035, 0.3);
    setTimeout(() => { try { fb.disconnect(); lp.disconnect(); dl.disconnect(); wet.disconnect(); } catch (_) {} }, big ? 3000 : 2000);
    window.__lastChime = performance.now(); U.chime = big ? 'big' : 'soft';
  }
  U.chimeTest = bigChime;
  const lc = levelChime; levelChime = function (vol) {
    try { if (arguments.length === 0 && typeof xpState === 'function') { const L = xpState().lvl; if (L > 0 && L % 30 === 0) return bigChime(true); if (L > 0 && L % 5 === 0) return bigChime(false); } } catch (_) {}
    U.chime = 'small'; return lc.apply(this, arguments); };
;try{__X['farmer']=Object.assign(__X['farmer']||{},{aimFarmer:__g(()=>aimFarmer),bigChime:__g(()=>bigChime),bubStep:__g(()=>bubStep),bubble:__g(()=>bubble),buildBridges:__g(()=>buildBridges),buildFarms:__g(()=>buildFarms),buildHC:__g(()=>buildHC),croft:__g(()=>croft),doJob:__g(()=>doJob),faceF:__g(()=>faceF),fieldJob:__g(()=>fieldJob),groundY:__g(()=>groundY),huh:__g(()=>huh),lie:__g(()=>lie),makeFarmer:__g(()=>makeFarmer),rawH:__g(()=>rawH),removeSpawnHouses:__g(()=>removeSpawnHouses),route:__g(()=>route),spawnFolk:__g(()=>spawnFolk),stand:__g(()=>stand),step:__g(()=>step),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})();
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['cyborg'] = function(__S, __X, __g){ with(__S){ 
(function c116() {;try{__X['cyborg']=Object.assign(__X['cyborg']||{},{archEnd:__g(()=>archEnd),archRig:__g(()=>archRig),boom:__g(()=>boom),creeperSpawn:__g(()=>creeperSpawn),creeperTex:__g(()=>creeperTex),disarm:__g(()=>disarm),foodNear:__g(()=>foodNear),hTex:__g(()=>hTex),haggisHD:__g(()=>haggisHD),herdPost:__g(()=>herdPost),herdPre:__g(()=>herdPre),herdSpawn:__g(()=>herdSpawn),makeCyborg:__g(()=>makeCyborg),poseArcher:__g(()=>poseArcher),restyleSpider:__g(()=>restyleSpider),seg:__g(()=>seg),sirenStart:__g(()=>sirenStart),sirenStop:__g(()=>sirenStop),sirenVol:__g(()=>sirenVol),spTex:__g(()=>spTex),spiderCap:__g(()=>spiderCap),warnEl:__g(()=>warnEl),zTex:__g(()=>zTex),zombieMove:__g(()=>zombieMove),zombify:__g(()=>zombify)})}catch(_e){};
  const U = window.__c116 = {siren: 0, armed: 0, booms: 0, disarm: 0, lastBoom: null, herds: 0, eaten: 0, nibbled: 0, err: null, poses: 0};
  const SRGB = t => { if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; try { t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy()); } catch (_) {} return t; };
  const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); return c; };
  const ctex = c => SRGB(new THREE.CanvasTexture(c));
  const R = Math.random, rr = (a, b) => a + R() * (b - a);
  const blob = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); };
  const noise = (g, w, h, n, cols, r0, r1, al) => { for (let i = 0; i < n; i++) { g.globalAlpha = al === undefined ? 1 : al; blob(g, R() * w, R() * h, rr(r0, r1), cols[(R() * cols.length) | 0]); } g.globalAlpha = 1; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, cl01 = v => clamp(v, 0, 1);
  const ERR = e => { if (!U.err) U.err = String(e && e.stack || e); };

  /* ---------------- pickaxes: copper -> (no copper pickaxe in game), iron gets the old diamond speed, diamond 1.5x ---------------- */
  try { const tts = toolTierSpeed, ironOld = tts(IT.IPICK), diaOld = tts(IT.DPICK); U.pick = {ironOld, diaOld, iron: diaOld, dia: Math.round(diaOld * 1.5)};
    toolTierSpeed = function (id) { const m = toolMat(id), t = TOOL[id]; if (t && t[0] === 'pick') { if (m === 'iron') return U.pick.iron; if (m === 'diamond') return U.pick.dia; if (m === 'copper') return ironOld; } return tts.apply(this, arguments); }; } catch (e) { ERR(e); }

  /* ================= CREEPER: ancient Glencraft cyborg ================= */
  let CT = null;
  function creeperTex() { if (CT) return CT;
    const plate = (g, w, h, stripe) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#8f2a1a'); gr.addColorStop(.5, '#a8361f'); gr.addColorStop(1, '#7a2416'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      noise(g, w, h, 1400, ['#6e1e12', '#b84a2a', '#93301c', '#5a1a10', '#c25a30'], 1, 5, .35);
      noise(g, w, h, 160, ['#8a5a2a', '#6a4422', '#b0763a'], 4, 14, .25);   // rust patches
      g.strokeStyle = 'rgba(25,8,4,.85)'; g.lineWidth = 3; for (const y of [h * .33, h * .66]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h * .33); g.moveTo(w * .3, h * .66); g.lineTo(w * .3, h); g.stroke();
      g.strokeStyle = 'rgba(255,170,120,.25)'; g.lineWidth = 1; for (const y of [h * .33 + 2, h * .66 + 2]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      if (stripe) { const y0 = h * .40, y1 = h * .60; g.save(); g.beginPath(); g.rect(0, y0, w, y1 - y0); g.clip(); g.fillStyle = '#e8b818'; g.fillRect(0, y0, w, y1 - y0); g.fillStyle = '#16100a'; for (let x = -h; x < w + h; x += 36) { g.beginPath(); g.moveTo(x, y1); g.lineTo(x + 18, y1); g.lineTo(x + 18 + (y1 - y0), y0); g.lineTo(x + (y1 - y0), y0); g.fill(); }
        noise(g, w, h, 300, ['rgba(60,30,10,1)', 'rgba(120,70,20,1)'], 1, 4, .3); g.restore(); g.strokeStyle = '#2a0e06'; g.lineWidth = 3; g.strokeRect(-2, y0, w + 4, y1 - y0); }
      for (let i = 0; i < 26; i++) { const x = (i % 13 + .5) * w / 13, y = i < 13 ? 10 : h - 10; blob(g, x, y, 4, '#3a1a0e'); blob(g, x - 1, y - 1, 3, '#c9a35a'); blob(g, x - 1.5, y - 1.5, 1.2, '#fff0c0'); }
      for (let i = 0; i < 14; i++) { const x = R() * w; g.strokeStyle = 'rgba(90,50,20,.35)'; g.lineWidth = rr(1, 3); g.beginPath(); g.moveTo(x, rr(0, h * .5)); g.lineTo(x + rr(-4, 4), rr(h * .6, h)); g.stroke(); }   // rust streaks
      noise(g, w, h, 90, ['rgba(20,14,10,1)'], 3, 10, .18); };
    const body = cv(256, 256, (g, w, h) => plate(g, w, h, true));
    const head = cv(256, 256, (g, w, h) => plate(g, w, h, false));
    const face = cv(256, 256, (g, w, h) => { plate(g, w, h, false); g.fillStyle = '#0c0604'; g.beginPath(); g.moveTo(40, 92); g.lineTo(112, 108); g.lineTo(112, 128); g.lineTo(40, 116); g.fill(); g.beginPath(); g.moveTo(216, 92); g.lineTo(144, 108); g.lineTo(144, 128); g.lineTo(216, 116); g.fill();
      g.fillStyle = '#140a06'; g.fillRect(78, 166, 100, 46); g.fillStyle = '#5a5248'; for (let x = 84; x < 176; x += 12) g.fillRect(x, 170, 6, 38); g.strokeStyle = '#e8b818'; g.lineWidth = 4; g.strokeRect(74, 162, 108, 54); });
    CT = {body: ctex(body), head: ctex(head), face: ctex(face)}; return CT; }
  function makeCyborg() {
    const t = creeperTex(), g = new THREE.Group();
    const plate = new THREE.MeshPhongMaterial({map: t.body, shininess: 26, specular: 0x553322}), hm = new THREE.MeshPhongMaterial({map: t.head, shininess: 26, specular: 0x553322}), fm = new THREE.MeshPhongMaterial({map: t.face, shininess: 26, specular: 0x553322});
    const brass = new THREE.MeshPhongMaterial({color: 0xb88a34, shininess: 70, specular: 0xffe0a0}), steel = new THREE.MeshPhongMaterial({color: 0x7c848c, shininess: 80, specular: 0xdddddd}), dark = new THREE.MeshLambertMaterial({color: 0x1e1612});
    const coreM = new THREE.MeshBasicMaterial({color: 0xffc21a}), slitM = new THREE.MeshBasicMaterial({color: 0xffd23a});
    const dA = new THREE.MeshLambertMaterial(), dB = new THREE.MeshLambertMaterial();   // old code pokes mats[0]/[1] maps: keep them harmless
    const M = (geo, m, x, y, z, p) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); (p || g).add(o); return o; };
    const body = M(roundBox(0.54, 0.74, 0.34), plate, 0, 0.92, 0);
    M(new THREE.BoxGeometry(0.6, 0.1, 0.38), steel, 0, 0.58, 0);                       // hip ring
    M(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 10), steel, 0, 1.33, 0);             // neck
    const head = new THREE.Mesh(roundBox(0.5, 0.46, 0.46), [hm, hm, hm, hm, fm, hm]); head.position.y = 1.6; g.add(head);
    for (const s of [-1, 1]) { const sl = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.035, 0.02), slitM); sl.position.set(s * 0.12, 0.04, 0.237); sl.rotation.z = s * 0.2; head.add(sl);
      const an = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 5), steel); an.position.set(s * 0.18, 0.32, -0.08); head.add(an); M(new THREE.SphereGeometry(0.03, 6, 5), coreM, s * 0.18, 0.44, -0.08, head);
      // shoulder pistons and joints
      M(new THREE.SphereGeometry(0.08, 10, 8), steel, s * 0.31, 1.18, 0);
      M(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), steel, s * 0.3, 0.9, 0.12); M(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 8), brass, s * 0.3, 1.0, 0.12);
      M(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), steel, s * 0.3, 0.9, -0.12); M(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 8), brass, s * 0.3, 1.0, -0.12);
      for (const y of [1.18, 0.66]) M(new THREE.SphereGeometry(0.03, 6, 5), brass, s * 0.278, y, 0.15); }
    // glowing core in a brass ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 18), brass); ring.position.set(0, 1.02, 0.175); g.add(ring);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), coreM); core.position.set(0, 1.02, 0.17); g.add(core);
    const glow = glowSprite(0xffb020, 0.7); glow.position.set(0, 1.02, 0.26); g.add(glow);
    const egl = glowSprite(0xffc030, 0.45); egl.position.set(0, 0.04, 0.3); head.add(egl);
    // four piston legs
    const legs = [[-0.15, 0.13], [0.15, 0.13], [0.15, -0.13], [-0.15, -0.13]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 0.56, z); g.add(p);
      M(new THREE.SphereGeometry(0.075, 10, 8), steel, 0, 0, 0, p);
      M(new THREE.CylinderGeometry(0.075, 0.065, 0.24, 10), plate, 0, -0.14, 0, p);
      M(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 8), steel, 0, -0.32, 0, p); M(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 8), brass, 0, -0.27, 0, p);
      M(new THREE.BoxGeometry(0.17, 0.08, 0.24), dark, 0, -0.51, 0.03, p); M(new THREE.BoxGeometry(0.15, 0.04, 0.2), plate, 0, -0.46, 0.03, p); return p; });
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return {g, legs, arms: [], mats: [dA, dB, plate, hm, fm, brass, steel, dark, coreM, slitM], head, core, coreGlow: glow, eyeGlow: egl, body, cyborg: true, speed: 1.25, hp: 5, hitY: 0.9, hitR: 0.55, hostile: true, tall: 2};
  }
  try { const mc0 = makeCreeper; makeCreeper = function () { const o = makeCyborg(); try { const r = mc0.apply(this, arguments); for (const k of ['speed', 'hp', 'hitY', 'hitR', 'hostile', 'tall']) if (r[k] !== undefined) o[k] = r[k]; r.g.traverse(x => x.geometry && x.geometry.dispose()); r.mats.forEach(m => m.dispose()); } catch (_) {} return o; }; } catch (e) { ERR(e); }

  // ---- v1.0.29 siren: a deep, distorted, warbling air-raid wail over a low drone, in a big reverb (Siren Head style); quieter, through the mob voices slider ----
  let shaper = null, irBuf = null;
  function sirenStart(a, dur) { U.siren++; a.sirOn = true; if (!AC || !master) return; try {
    const t = AC.currentTime, end = t + dur + 0.6;
    if (!shaper) { shaper = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; shaper[i] = Math.tanh(x * 3.2); } }
    if (!irBuf) { const n = Math.floor(AC.sampleRate * 2.6); irBuf = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = irBuf.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); } }
    const out = AC.createGain(); out.gain.value = 0.0001; out.connect(window.creepDst ? creepDst() : window.mobDst ? mobDst() : master);
    const mix = AC.createGain(); mix.gain.value = 1; const dry = AC.createGain(); dry.gain.value = 0.7; mix.connect(dry); dry.connect(out);
    try { const cv = AC.createConvolver(); cv.buffer = irBuf; const wet = AC.createGain(); wet.gain.value = 0.65; mix.connect(cv); cv.connect(wet); wet.connect(out); } catch (_) {}
    const ws = AC.createWaveShaper(); ws.curve = shaper; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 950; lp.Q.value = 1.2; ws.connect(lp);
    const trem = AC.createGain(); trem.gain.value = 0.75; lp.connect(trem); trem.connect(mix);
    const sg = AC.createGain(); sg.gain.value = 0.5; sg.connect(ws);
    const oscs = [];
    const vib = AC.createOscillator(), vg = AC.createGain(); vib.frequency.value = 5.2; vg.gain.value = 7; vib.connect(vg); oscs.push(vib);
    for (const m of [1, 1.012, 0.497]) { const o = AC.createOscillator(); o.type = 'sawtooth'; const og = AC.createGain(); og.gain.value = m < 1 ? 0.5 : 0.45; o.connect(og); og.connect(sg); vg.connect(o.frequency);
      o.frequency.setValueAtTime(92 * m, t); o.frequency.exponentialRampToValueAtTime(255 * m, t + dur * 0.36); o.frequency.linearRampToValueAtTime(238 * m, t + dur * 0.62); o.frequency.exponentialRampToValueAtTime(84 * m, t + dur); oscs.push(o); }
    const wob = AC.createOscillator(), wg = AC.createGain(); wob.frequency.value = 2.6; wg.gain.value = 0.22; wob.connect(wg); wg.connect(trem.gain); oscs.push(wob);
    for (const [f, ty, gv] of [[45, 'sine', 0.55], [55, 'triangle', 0.32]]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gv, t + 0.6); g.gain.setValueAtTime(gv, t + dur - 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4); o.connect(g); g.connect(mix); oscs.push(o); }
    sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(0.5, t + 0.5); sg.gain.setValueAtTime(0.5, t + dur - 0.4); sg.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.2);
    oscs.forEach(o => { o.start(t); o.stop(end); });
    a.sir = {out, oscs}; } catch (e) { ERR(e); } }
  function sirenVol(a, d) { if (a.sir && AC) try { a.sir.out.gain.setTargetAtTime(0.13 * Math.pow(Math.max(0, 1 - d / 36), 1.5), AC.currentTime, 0.05); } catch (_) {} }
  function sirenStop(a) { a.sirOn = false; if (!a.sir || !AC) return; try { const t = AC.currentTime; a.sir.out.gain.setTargetAtTime(0, t, 0.04); a.sir.oscs.forEach(o => { try { o.stop(t + 0.3); } catch (_) {} }); } catch (_) {} a.sir = null; }

  // ---- the warning overlay ----
  let warn = null; function warnEl() { if (warn) return warn; warn = document.createElement('div'); warn.id = 'c116warn';
    warn.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 45%,rgba(255,40,0,.55) 100%);display:flex;align-items:flex-start;justify-content:center;font:bold 28px sans-serif;color:#ffd23a;text-shadow:0 0 8px #f00,0 2px 2px #000;padding-top:14vh';
    warn.textContent = '\u26A0 CREEPER \u2014 RUN! \u26A0'; document.body.appendChild(warn); return warn; }
  let warnK = 0;
  const ARM = 4, BOOM_R = 4.5, BOOM_MAX = 13.5;   // base creeper blast was radius 3, max 9 damage: x1.5
  function boom(a) { const p = a.g.position, cx = p.x, cy = p.y + 0.8, cz = p.z, d = Math.hypot(P.x - cx, P.y + 0.9 - cy, P.z - cz);
    const dmg = Math.round(BOOM_MAX * clamp(1 - Math.max(0, d - 1) / 13.5, 0, 1)); U.lastBoom = {d: +d.toFixed(2), dmg}; U.booms++;
    sirenStop(a); const h = hurt, gb = getB; hurt = function (n, c) { if (dmg <= 0) return; invuln = 0; return h.call(this, dmg, c); };
    getB = function (x, y, z) { try { if (typeof placedSet !== 'undefined' && placedSet.has(idx(x, y, z))) return 0; } catch (_) {} return gb(x, y, z); };   // never blow up player-placed blocks
    boomMsg = 'A creeper blew up beside you.';
    try { explode(cx, cy, cz, BOOM_R); } finally { hurt = h; getB = gb; boomMsg = null; }
    removeMob(a); }
  function disarm(a) { a.arm = 0; sirenStop(a); a.speed = a.spd0c || a.speed; a.g.scale.setScalar(1); U.disarm++; for (const m of a.mats) if (m.emissive) m.emissive.setScalar(0); if (a.core) a.core.material.color.setHex(0xffc21a); }
  try { creeperTick = function (a, dt) {
    a.yellow = false; a.lit = false; a.cf = 0;
    if (!a.cyborg) { removeMob(a); return; }   // anything old: gone
    if (dead || !started) { if (a.arm) disarm(a); return; }
    const p = a.g.position, d = Math.hypot(P.x - p.x, P.z - p.z), dy = Math.abs(P.y - p.y);
    a.ct = (a.ct || 0) + dt;
    if (!(a.arm > 0)) {
      if (a.spd0c === undefined) a.spd0c = a.speed;
      if (d < 16 && dy < 6) { try { if (canSee(a, 16)) { a.aggro = 3; a.notice = undefined; } } catch (_) {} }
      if (d < 2.6 && dy < 2.2) { a.arm = ARM; a.speed = 0.6; U.armed++; sirenStart(a, ARM); }
      const k = 0.5 + 0.5 * Math.sin(a.ct * 2.2); if (a.core) a.core.material.color.setRGB(1, 0.62 + 0.2 * k, 0.08); if (a.coreGlow) a.coreGlow.scale.setScalar(0.6 + 0.15 * k);
      if (!isNight && !(window.__c116force) && d > 20) removeMob(a);   // daylight: they slink away
      return; }
    a.arm -= dt; a.aggro = 3; a.speed = 0.6;
    if (d > 7) { disarm(a); return; }
    sirenVol(a, d);
    const e = 1 - a.arm / ARM, f = 0.5 + 0.5 * Math.sin(a.ct * (8 + e * 26)), on = f > 0.5 ? 1 : 0;
    if (a.core) a.core.material.color.setRGB(1, on ? 1 : 0.25, on ? 0.85 : 0.02); if (a.coreGlow) a.coreGlow.scale.setScalar(0.8 + 1.4 * f * (0.5 + e));
    for (const m of a.mats) if (m.emissive) m.emissive.setRGB(0.5 * on * (0.4 + e), 0.22 * on * e, 0);
    a.g.scale.setScalar(1 + 0.07 * f * e);
    if (a.arm <= 0) boom(a); }; } catch (e) { ERR(e); }
  // only at night, two at a time
  try { const sm0 = spawnMob; spawnMob = function (kind) {
    if (kind === 'creeper') { if (!window.__c116force && !isNight) return null; if (countKind('creeper') >= 2) return null; }
    if (kind === 'haggis' && !window.__c116herd && !window.__eggSpot) return null;   // haggis now come in herds (below)
    return sm0.apply(this, arguments); }; } catch (e) { ERR(e); }
  let crT = 3;
  function creeperSpawn(dt) { return; crT -= dt;   // v1.0.28: one creeper spawner now (c157)
    if (crT > 0) return; crT = 6;
    if (!started || paused || (dead && !window.__fdead) || DIM.cur || !isNight || (MODE && MODE.name === 'creative') || caveK > 0.45 || countKind('creeper') >= 2 || R() > 0.45) return;
    for (let t = 0; t < 12; t++) { const an = R() * 6.283, r = 18 + R() * 14, x = Math.floor(P.x + Math.sin(an) * r), z = Math.floor(P.z + Math.cos(an) * r);
      if (x < 3 || z < 3 || x > W - 4 || z > D - 4) continue; const y = solidTop(x, z) + 1, b = getB(x, y - 1, z);
      if (y <= SEA || b === T.WATER || b === T.LAVA || getB(x, y, z) || getB(x, y + 1, z) || Math.abs(y - P.y) > 12) continue;
      window.__eggSpot = [x + .5, y, z + .5, x, z]; try { spawnMob('creeper'); } finally { window.__eggSpot = null; } break; } }

  /* ================= ZOMBIES: zombified people ================= */
  let ZT = null;
  function zTex() { if (ZT) return ZT;
    const skin = (g, w, h) => { g.fillStyle = '#80907a'; g.fillRect(0, 0, w, h); noise(g, w, h, 900, ['#6c7d62', '#9aa494', '#8f9468', '#74806e', '#a3ab9a'], 2, 9, .28);
      noise(g, w, h, 140, ['#4a3a26', '#5a4630', '#3a2e20'], 3, 12, .3);
      g.strokeStyle = 'rgba(48,62,58,.45)'; g.lineWidth = 1.2; for (let i = 0; i < 10; i++) { g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += rr(-20, 20); y += rr(-20, 20); g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < 4; i++) { const x = R() * w, y = R() * h; blob(g, x, y, rr(5, 12), 'rgba(92,12,10,.55)'); g.fillStyle = 'rgba(80,8,8,.5)'; g.fillRect(x - 1.5, y, 3, rr(10, 30)); } };
    const S = cv(256, 256, skin);
    const tears = (g, w, h, y, up) => { g.save(); g.beginPath(); g.moveTo(0, up ? 0 : h); g.lineTo(0, y); for (let x = 0; x <= w; x += 12) g.lineTo(x, y + rr(-14, 14)); g.lineTo(w, up ? 0 : h); g.closePath(); g.clip(); };
    const cloth = (g, w, h, base, dirt) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.globalAlpha = .18; g.strokeStyle = '#000'; g.lineWidth = 1; for (let y = 0; y < h; y += 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } for (let x = 0; x < w; x += 4) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.globalAlpha = 1;
      noise(g, w, h, 500, dirt, 2, 10, .22); noise(g, w, h, 60, ['#2a2018', '#3a2a1c'], 8, 26, .28);
      for (let i = 0; i < 5; i++) { const x = R() * w, y = R() * h; blob(g, x, y, rr(8, 22), 'rgba(98,10,8,.6)'); blob(g, x + rr(-8, 8), y + rr(-8, 8), rr(4, 10), 'rgba(60,4,4,.55)'); g.fillStyle = 'rgba(80,6,6,.5)'; g.fillRect(x - 2, y, 4, rr(14, 40)); } };
    const holes = (g, n) => { for (let i = 0; i < n; i++) { const x = rr(30, 226), y = rr(30, 200), r = rr(10, 22); g.save(); g.beginPath(); g.moveTo(x + r, y); for (let k = 1; k < 9; k++) { const an = k / 9 * 6.283, rq = r * rr(0.5, 1.2); g.lineTo(x + Math.cos(an) * rq, y + Math.sin(an) * rq); } g.closePath(); g.clip(); g.drawImage(S, 0, 0); g.restore(); g.strokeStyle = 'rgba(40,30,22,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * 0.9, 0, 6.283); g.stroke(); } };
    const shirt = cv(256, 256, (g, w, h) => { cloth(g, w, h, '#7a8ca0', ['#5e6e80', '#93a2b2', '#6a6458']); holes(g, 3); tears(g, w, h, h * 0.86, false); g.drawImage(S, 0, 0); g.restore(); });
    const arm = cv(256, 256, (g, w, h) => { g.drawImage(S, 0, 0); tears(g, w, h, h * 0.42, true); cloth(g, w, h, '#7a8ca0', ['#5e6e80', '#93a2b2', '#6a6458']); g.restore(); });
    const leg = cv(256, 256, (g, w, h) => { cloth(g, w, h, '#3e3a32', ['#2c2a24', '#4e483c', '#5a4a36']); holes(g, 1); tears(g, w, h, h * 0.76, false); g.drawImage(S, 0, 0); g.restore(); });
    const face = cv(256, 256, (g, w, h) => { g.drawImage(S, 0, 0);
      for (const x of [78, 178]) { const gr = g.createRadialGradient(x, 104, 4, x, 104, 40); gr.addColorStop(0, 'rgba(8,6,4,1)'); gr.addColorStop(.55, 'rgba(20,16,12,.85)'); gr.addColorStop(1, 'rgba(40,40,30,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, 104, 40, 32, 0, 0, 6.283); g.fill(); blob(g, x + rr(-3, 3), 106, 4, 'rgba(210,214,150,.8)'); }
      g.fillStyle = '#1a0e0a'; g.fillRect(118, 138, 8, 12); g.fillRect(132, 138, 8, 12);
      g.fillStyle = '#120806'; g.beginPath(); g.moveTo(70, 178); for (let x = 70; x <= 186; x += 10) g.lineTo(x, 178 + rr(-4, 6)); for (let x = 186; x >= 70; x -= 10) g.lineTo(x, 202 + rr(-5, 6)); g.fill();
      g.fillStyle = '#c4b890'; for (let x = 84; x < 176; x += rr(12, 20)) g.fillRect(x, 178, 7, rr(6, 11));
      g.fillStyle = 'rgba(96,10,8,.7)'; g.fillRect(96, 200, 5, 34); g.fillRect(150, 200, 4, 24); blob(g, 60, 60, 14, 'rgba(70,52,30,.45)'); });
    ZT = {skin: ctex(S), face: ctex(face), shirt: ctex(shirt), arm: ctex(arm), leg: ctex(leg)}; return ZT; }
  const par0 = o => o.parent;
  function zombify(a) { a.c116z = true; const t = zTex(), L = m => new THREE.MeshLambertMaterial({map: m});
    const sk = L(t.skin), fc = L(t.face), sh = L(t.shirt), am = L(t.arm), lg = L(t.leg), mats = [sk, fc, sh, am, lg];
    const old = new Set(); a.g.traverse(o => { if (!o.isMesh || !o.material) return; const ms = [].concat(o.material); if (ms.some(m => m.isMeshBasicMaterial)) { o.material = Array.isArray(o.material) ? o.material.map(m => { const c = m.clone(); c.color.setHex(0x8a9050); return c; }) : (() => { const c = o.material.clone(); c.color.setHex(0x8a9050); return c; })(); return; }
      if (par0(o) === a.head && o !== a.head) { o.material = ms.map(m => { const c = m.clone(); c.color.setHex(0x5a6034); if (c.emissive) c.emissive.setHex(0x1c2008); return c; }); if (o.material.length === 1) o.material = o.material[0]; return; }
      ms.forEach(m => old.add(m));
      let par = o.parent; const inArm = a.arms.includes(par), inLeg = a.legs.includes(par);
      if (o === a.head || par === a.head) o.material = Array.isArray(o.material) ? [sk, sk, sk, sk, fc, sk] : sk;
      else if (inArm) o.material = am; else if (inLeg) o.material = lg; else o.material = sh; });
    a.g.traverse(o => { if (o.isSprite && o.material) { o.material = o.material.clone(); o.material.opacity = 0.22; if (o.material.color) o.material.color.setHex(0xa8b060); } });
    a.mats = mats; }
  try { const mh = makeHumanoid; makeHumanoid = function (kind) { const o = mh.apply(this, arguments); if (kind === 'zombie' && o && o.g) { try { zombify(o); } catch (e) { ERR(e); } } return o; }; } catch (e) { ERR(e); }
  // offsets on top of whatever pose already ran, without drifting
  const off = (o, ax, a, key, v) => { const r = o.rotation, s = a[key + 's']; const base = (s !== undefined && Math.abs(r[ax] - s) < 1e-6) ? a[key + 'b'] : r[ax]; a[key + 'b'] = base; r[ax] = base + v; a[key + 's'] = r[ax]; };
  function zombieMove(a, dt, now) {
    if (!a.c116z && a.arms && a.head) { try { zombify(a); } catch (e) { ERR(e); } }
    const mv = Math.hypot(a.g.position.x - (a.zlx || 0), a.g.position.z - (a.zlz || 0)) > 0.002; a.zlx = a.g.position.x; a.zlz = a.g.position.z;
    a.zl = (a.zl || R() * 9) + dt * (mv ? 3.2 : 0.8); a.tw = (a.tw === undefined ? rr(1, 3) : a.tw) - dt;
    if (a.tw <= 0) { a.tw = rr(1.5, 4.5); a.twK = 0.16; a.twA = (R() < .5 ? -1 : 1) * rr(0.5, 1); } a.twK = Math.max(0, (a.twK || 0) - dt); const tw = a.twK > 0 ? a.twA * Math.sin(a.twK / 0.16 * Math.PI) : 0;
    const limp = Math.sin(a.zl) * (mv ? 0.11 : 0.04);
    off(a.g, 'z', a, 'zgz', limp);
    if (a.head) { off(a.head, 'z', a, 'zhz', 0.32 + 0.1 * Math.sin(now * 0.9 + a.zl * 0.2) + tw * 0.5); off(a.head, 'x', a, 'zhx', 0.18 + tw * 0.2); }
    if (a.arms && a.arms[0]) { off(a.arms[0], 'z', a, 'za0', tw * 0.35 - 0.05); off(a.arms[1], 'x', a, 'za1', 0.14 * Math.sin(a.zl * 0.5) + tw * 0.2); }
  }

  /* ================= SPIDERS: small hairy body, long arched legs, 8 red glowing eyes, max 2 ================= */
  let STX = null;
  function spTex() { if (STX) return STX;
    const hair = (g, w, h, base, n) => { g.fillStyle = base; g.fillRect(0, 0, w, h); noise(g, w, h, 500, ['#120c0a', '#2a1e18', '#1c1410'], 2, 7, .5);
      g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, an = rr(-0.6, 0.6) + Math.PI / 2, l = rr(4, 11); g.strokeStyle = ['#4a3a30', '#5e4a3c', '#0a0706', '#6b5444', '#2e221c'][(R() * 5) | 0]; g.globalAlpha = rr(.4, .9); g.lineWidth = rr(.6, 1.6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(an) * l * .5 + rr(-2, 2), y + Math.sin(an) * l * .5, x + Math.cos(an) * l, y + Math.sin(an) * l); g.stroke(); } g.globalAlpha = 1; };
    const body = cv(256, 256, (g, w, h) => { hair(g, w, h, '#1e1612', 2600);
      g.globalAlpha = .75; for (let i = 0; i < 4; i++) { const y = 40 + i * 50; g.fillStyle = '#8a6a50'; g.beginPath(); g.moveTo(w / 2, y + 26); g.lineTo(w / 2 - 70 + i * 12, y); g.lineTo(w / 2 - 56 + i * 12, y - 8); g.lineTo(w / 2, y + 12); g.lineTo(w / 2 + 56 - i * 12, y - 8); g.lineTo(w / 2 + 70 - i * 12, y); g.fill(); }
      g.fillStyle = '#9a1c12'; g.beginPath(); g.moveTo(w / 2, 150); g.lineTo(w / 2 - 14, 180); g.lineTo(w / 2, 210); g.lineTo(w / 2 + 14, 180); g.fill(); g.globalAlpha = 1; hair(g, 0, 0, '#000', 0);
      g.globalAlpha = .5; for (let i = 0; i < 700; i++) { const x = R() * w, y = R() * h; g.strokeStyle = R() < .5 ? '#0a0706' : '#5e4a3c'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-2, 2), y + rr(4, 9)); g.stroke(); } g.globalAlpha = 1; });
    const plain = cv(256, 256, (g, w, h) => hair(g, w, h, '#1a1310', 2400));
    const leg = cv(256, 64, (g, w, h) => { hair(g, w, h, '#18110e', 900); g.globalAlpha = .55; g.fillStyle = '#6b5040'; for (let x = 20; x < w; x += 58) g.fillRect(x, 0, 12, h); g.globalAlpha = 1; });
    STX = {body: ctex(body), plain: ctex(plain), leg: ctex(leg)}; return STX; }
  function restyleSpider(a) { a.c116s = true; const t = spTex(), rig = a.rig; if (!rig) return;
    const bodyM = new THREE.MeshLambertMaterial({map: t.body}), plainM = new THREE.MeshLambertMaterial({map: t.plain}), legM = new THREE.MeshLambertMaterial({map: t.leg}), legD = new THREE.MeshLambertMaterial({map: t.leg, color: 0x9a8a80});
    const eyeM = new THREE.MeshBasicMaterial({color: 0xff2414});
    const H = 0.44, S = 0.5, sc = o => { o.position.y = H + (o.position.y - H) * S; o.position.z *= S; o.scale.multiplyScalar(S); };
    const kids = rig.children.slice();
    for (const o of kids) { if (o === a.head) { sc(o); continue; } if (o.isMesh) { sc(o); o.material = o.geometry.parameters && o.geometry.parameters.depth > 0.6 ? bodyM : plainM; } }
    a.head.traverse(o => { if (o.isMesh && o.material) { if (o.material.isMeshBasicMaterial) { o.material = eyeM; o.scale.multiplyScalar(1.5); } else o.material = plainM; } });
    for (const s of [-1, 1]) { const gl = glowSprite(0xff2010, 0.4); gl.position.set(s * 0.12, 0.08, 0.4); a.head.add(gl); }
    const gl2 = glowSprite(0xff3018, 0.7); gl2.position.set(0, 0.1, 0.42); a.head.add(gl2);
    const U1 = 0.85, L1 = 1.06;
    for (const L of a.nsLegs) { const hip = L.yaw.parent; hip.position.x = Math.sign(hip.position.x) * 0.1; hip.position.z *= S;
      const ub = L.up.children.find(o => o.isMesh); if (ub) { ub.geometry.dispose(); ub.geometry = new THREE.BoxGeometry(U1, 0.075, 0.075); ub.position.x = U1 / 2; ub.material = legM; }
      L.kn.position.x = U1; const lb = L.kn.children.find(o => o.isMesh); if (lb) { lb.geometry.dispose(); lb.geometry = new THREE.BoxGeometry(L1, 0.055, 0.055); lb.position.x = L1 / 2; lb.material = legD; } }
    a.mats.forEach(m => m.dispose()); a.mats = [bodyM, plainM, legM, legD, eyeM]; }
  function spiderCap() { const L = mobs.filter(a => a.kind === 'nspider' || (a.kind === 'spider')); if (L.length <= 1) return;
    L.sort((a, b) => Math.hypot(b.g.position.x - P.x, b.g.position.z - P.z) - Math.hypot(a.g.position.x - P.x, a.g.position.z - P.z));
    for (const a of L.slice(0, L.length - 1)) { if (a.named && a.giant && L.length) {} removeMob(a); } }

  /* ================= SKELETON: proper side-on archer pose (applied just before the frame is drawn) ================= */
  const OFF = 1.3, V = THREE.Vector3, DOWN = new V(0, -1, 0), ZP = new V(0, 0, 1);
  const _db = new V(), _sl = new V(), _hb = new V(), _a = new V(), _e = new V(), _h = new V(), _sr = new V(), _t = new V(), _q = new THREE.Quaternion();
  function seg(p, from, to) { p.position.copy(from); _t.subVectors(to, from); const l = _t.length() || 1e-3; p.quaternion.setFromUnitVectors(DOWN, _t.divideScalar(l)); p.scale.set(1, l, 1); }
  function archRig(a) { const src = a.arms[0].children.find(o => o.isMesh); const mat = src ? src.material : a.mats[0], th = 0.15;
    const mk = () => { const p = new THREE.Group(), geo = new THREE.BoxGeometry(th, 1, th); geo.translate(0, -0.5, 0); p.add(new THREE.Mesh(geo, mat)); a.g.add(p); return p; };
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), mat);
    a.arc = {ua: mk(), fa: mk(), hand}; a.g.add(hand); return a.arc; }
  function poseArcher(a, dt) {
    const g = a.g, B = a.bs || {ph: 'nock', t: 0}, DRAW = 0.5, NOCK = 0.25;
    const R0 = a.arc || archRig(a); R0.ua.visible = R0.fa.visible = R0.hand.visible = true; a.arms[0].visible = false; a.archOn = true;
    g.rotation.order = 'YXZ'; g.rotation.y = (a.yawVis || 0) - OFF; g.rotation.x = 0; g.rotation.z = 0;
    const p = g.position, d = Math.hypot(P.x - p.x, P.z - p.z), pitch = clamp(Math.atan2(P.y + 1.0 - (p.y + 1.45), Math.max(1, d)), -0.8, 0.8);
    const rel = a.relT > 0 ? a.relT / 0.3 : 0, pp = pitch + rel * 0.18, s = Math.sin(OFF), c = Math.cos(OFF);
    _db.set(s * Math.cos(pp), Math.sin(pp), c * Math.cos(pp));
    // bow arm: dead straight at you, at shoulder height
    const bowArm = a.arms[1]; bowArm.quaternion.setFromUnitVectors(DOWN, _db); bowArm.scale.set(1, 1, 1);
    _sl.copy(bowArm.position); _hb.copy(_sl).addScaledVector(_db, 0.7);
    // v1.0.0: the draw hand lives ON the string - it reaches forward to the string, draws it back to the cheek (in front of the chest), lets go
    const draw = B.ph === 'draw' ? cl01(B.t / DRAW) : 0, de = draw * draw * (3 - 2 * draw), PULL = 0.5;
    let pull = de * PULL; if (B.ph === 'nock') pull = PULL * (1 - cl01(B.t / NOCK)); if (rel > 0) pull = PULL + 0.06 * rel;
    _sr.set(-0.2, 1.48, 0);
    const side = new V(0, 0, 1).addScaledVector(_db, -_db.z).normalize();          // the chest side, square to the arrow
    _h.copy(_hb).addScaledVector(_db, -pull).addScaledVector(side, 0.2); _h.y += 0.02;
    _e.copy(_sr).lerp(_h, 0.5).addScaledVector(_db, -0.16 - pull * 0.35).addScaledVector(side, 0.24); _e.y += 0.06 + pull * 0.08;
    if (rel > 0) { _h.y += 0.03 * rel; _h.addScaledVector(side, 0.05 * rel); }
    seg(R0.ua, _sr, _e); seg(R0.fa, _e, _h); R0.hand.position.copy(_h);
    const bow = a.bow; bow.visible = true; bow.position.copy(_hb); bow.quaternion.setFromUnitVectors(ZP, _db); bow.rotateZ(Math.sin(rel * 30) * 0.06 * rel);
    // string drawn to the fingers (in the bow's own frame)
    const onStr = B.ph === 'draw' && pull > 0.03; _t.subVectors(_h, _hb); _q.copy(bow.quaternion).invert(); _t.applyQuaternion(_q); bow.scale && _t.divide(bow.scale);
    const zz = Math.max(-0.7, Math.min(0, _t.z));
    if (a.str) { if (!a.sv) { a.sv = [0, 1].map(() => { const q = new THREE.Group(), ge = new THREE.BoxGeometry(0.012, 1, 0.012); ge.translate(0, -0.5, 0); q.add(new THREE.Mesh(ge, a.str.material)); bow.add(q); return q; }); }
      a.str.visible = !onStr; a.str.position.z = 0; a.str.scale.y = 1; const tip = new V(_t.x * 0.5, _t.y, zz);
      a.sv.forEach((q, i) => { q.visible = onStr; if (onStr) seg(q, new V(0, i ? 0.34 : -0.34, 0), tip); }); }
    if (a.nock) { a.nock.visible = B.ph === 'draw'; a.nock.scale.z = (0.12 - zz) / 0.5; a.nock.position.z = (zz + 0.12) / 2; }
    // head turned to you over the bow shoulder, wide side-on stance
    if (a.head) { a.head.rotation.order = 'YXZ'; a.head.rotation.set(-pitch * 0.8, OFF, 0); }
    if (a.legs && a.legs[1]) { a.legs[1].rotation.set(-0.06, 0, 0.2); a.legs[0].rotation.set(0.06, 0, -0.18); }
    // where the arrow leaves from, in the facing frame used by the shot
    a.bowHand = {x: _hb.x * c - _hb.z * s, y: _hb.y, z: _hb.x * s + _hb.z * c}; U.poses++; }
  function archEnd(a) { if (!a.archOn) return; a.archOn = false; a.arms[0].visible = true; if (a.sv) a.sv.forEach(q => q.visible = false); if (a.str) a.str.visible = true; if (a.nock) a.nock.scale.z = 1; if (a.arc) { a.arc.ua.visible = a.arc.fa.visible = a.arc.hand.visible = false; } }
  const aiming = a => a.kind === 'skeleton' && a.bow && a.arms && a.arms.length > 1 && !dead && (a.engaged || (window.__c116aim && a.see !== false)) && Math.hypot(a.g.position.x - P.x, a.g.position.z - P.z) < 40;
  let lastR = performance.now();
  try { const rr0 = renderer.render.bind(renderer); renderer.render = function (sc, cam) {
      if (sc === scene) { const now = performance.now(), dt = Math.min(0.1, (now - lastR) / 1000); lastR = now;
        for (const a of mobs) { if (a.kind !== 'skeleton') continue; try { if (aiming(a)) poseArcher(a, dt); else archEnd(a); } catch (e) { ERR(e); } } }
      return rr0(sc, cam); }; } catch (e) { ERR(e); }
  window.__c116pose = a => poseArcher(a, 0.016);

  /* ================= HAGGIS: lighter HD fur, herds of five that follow the leader ================= */
  let HT = null;
  function hTex() { if (HT) return HT;
    const fur = (base, cols, n, light) => cv(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); noise(g, w, h, 600, cols, 6, 22, .25);
      g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, l = rr(7, 18), an = Math.PI / 2 + rr(-0.5, 0.5) + Math.sin(x * 0.02) * 0.3; const t = R();
        g.strokeStyle = t < .45 ? cols[(R() * cols.length) | 0] : t < .75 ? light : 'rgba(90,52,24,.9)'; g.globalAlpha = rr(.35, .85); g.lineWidth = rr(1, 2.4);
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(an) * l * .5 + rr(-3, 3), y + Math.sin(an) * l * .5, x + Math.cos(an) * l, y + Math.sin(an) * l); g.stroke(); }
      g.globalAlpha = 1; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,240,210,.12)'); gr.addColorStop(1, 'rgba(60,30,10,.12)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const coat = fur('#d2a062', ['#c48e50', '#e0b478', '#b67e44', '#e8c48c'], 9000, '#f4d8a4');
    const belly = fur('#f2e0bc', ['#ead2a8', '#fbeed2', '#dcc196'], 6000, '#fff6e4');
    HT = {coat: ctex(coat), belly: ctex(belly)}; [HT.coat, HT.belly].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; }); return HT; }
  function haggisHD(o) { const t = hTex(); let hc = null; try { hc = tex('haggis_coat'); } catch (_) {}
    o.g.traverse(x => { if (!x.material) return; for (const m of [].concat(x.material)) { if (!m.map || m.map !== hc || m.c116) continue; m.c116 = true; const hx = m.color.getHex();
      if (hx === 0xe0c09a) { m.map = t.belly; m.color.setHex(0xffffff); } else if (hx === 0x8a6a54) { m.map = t.coat; m.color.setHex(0xc8a078); } else { m.map = t.coat; m.color.setHex(0xffffff); } m.needsUpdate = true; } });
    o.g.traverse(x => { if (x.isMesh && x.material && !Array.isArray(x.material) && x.material.color && x.material.color.getHex() === 0x120c08 && !x.c116e) { x.c116e = true; x.scale.multiplyScalar(1.3); } }); }
  try { const mk0 = makeHaggis; makeHaggis = function () { const o = mk0.apply(this, arguments); try { haggisHD(o); } catch (e) { ERR(e); } return o; }; } catch (e) { ERR(e); }
  const herds = []; let hgT = 2, hid = 0; U.herdList = herds;
  const HMAX = 2, HSIZE = 4;   // v1.0.0: groups of four
  function herdSpawn(dt) { hgT -= dt; if (hgT > 0) return; hgT = 7;
    for (let i = herds.length - 1; i >= 0; i--) { herds[i].m = herds[i].m.filter(a => mobs.includes(a)); if (!herds[i].m.length) herds.splice(i, 1); }
    const H = mobs.filter(a => a.kind === 'haggis');
    // loose haggis (old saves, eggs): join a herd nearby or start one
    for (const a of H) { if (a.herd) continue; let best = null; for (const h of herds) { if (h.m.length >= HSIZE) continue; const l = h.m[0].g.position; if (Math.hypot(l.x - a.g.position.x, l.z - a.g.position.z) < 24) { best = h; break; } } if (!best) { best = {id: ++hid, m: [], mode: 'wander', t: 0, ex: rr(30, 90)}; herds.push(best); } best.m.push(a); a.herd = best; }
    // too many: drop the smallest far-away herd
    if (H.length > HMAX * HSIZE + 2) { const far = herds.filter(h => h.m.every(a => Math.hypot(a.g.position.x - P.x, a.g.position.z - P.z) > 30)).sort((a, b) => a.m.length - b.m.length)[0]; if (far) { far.m.forEach(a => removeMob(a)); far.m = []; } }
    if (!started || paused || dead || DIM.cur || herds.filter(h => h.m.length >= 3).length >= HMAX || H.length > HMAX * HSIZE - 3) return;
    // v1.0.0: pick from the heather moor (the old Scots biome) round about you
    // v1.0.28: the heather moor is found a slice at a time (one whole-world scan used to stall a phone for a moment)
    // v1.2.109: on 2x (W=1728) worlds the 3e6-voxel slice still stalls a frame (~50-80ms) and
    // takes minutes to finish, so it hit official-walk js95. Search heather near the player
    // instead. Official 864 worlds keep the old scan.
    const big = (typeof W === 'number' && W >= 1600) || (world && world.length > 120000000);
    if (big) {
      const px = Math.floor(P.x), pz = Math.floor(P.z);
      if (U.hw !== world || U.hx == null || Math.hypot(px - U.hx, pz - (U.hz || 0)) > 40) {
        U.hw = world; U.hx = px; U.hz = pz;
        const heath = [], HE = T.HEATHER, WH = (typeof window.H === 'number' ? window.H : 90);
        /* A tight ring of probes (not hundreds of solidTop calls) so this stays
           well under a couple of ms and cannot become the walk hitch. */
        for (let r = 24; r <= 56 && heath.length < 200; r += 8) {
          const nA = 10;
          for (let a = 0; a < nA; a++) {
            const x = px + Math.round(Math.cos(a / nA * 6.2831853) * r);
            const z = pz + Math.round(Math.sin(a / nA * 6.2831853) * r);
            if (x < 4 || z < 4 || x > W - 5 || z > D - 5) continue;
            const y = solidTop(x, z);
            if (y > SEA && y + 1 < WH && getB(x, y, z) === HE && !solid(x, y + 1, z)) heath.push(x * 4096 + z);
          }
        }
        U.heath = heath;
      }
    } else {
      if (U.hw !== world) { U.hw = world; U.heath = []; U.hi = 0; }
      if (U.hi < world.length) { const a0 = U.hi, e0 = Math.min(world.length, a0 + 3000000), sub = world.subarray(a0, e0); let j = sub.indexOf(T.HEATHER); while (j >= 0 && U.heath.length < 20000) { const i = a0 + j; const z = i % D, q = (i - z) / D, y = q % H, x = (q - y) / H; if (y + 1 < H && !solid(x, y + 1, z)) U.heath.push(x * 4096 + z); j = sub.indexOf(T.HEATHER, j + 1); } U.hi = U.heath.length >= 20000 ? world.length : e0; hgT = 0.3; return; }
    }
    const near = U.heath.filter(k => { const hx = k >> 12, hz = k & 4095, d = Math.hypot(hx - P.x, hz - P.z); return d > 22 && d < 60; }); if (!near.length) return;
    for (let t = 0; t < 12; t++) { const k = near[(R() * near.length) | 0], x = k >> 12, z = k & 4095;
      if (x < 4 || z < 4 || x > W - 5 || z > D - 5) continue; const y = solidTop(x, z) + 1; if (y <= SEA || getB(x, y - 1, z) !== T.HEATHER || getB(x, y, z) && getB(x, y, z) !== T.TALLGRASS && getB(x, y, z) !== T.HEATHER || Math.abs(y - P.y) > 14) continue;   // v1.0.0: only on the old Scots heather moor
      const h = {id: ++hid, m: [], mode: 'wander', t: 0, ex: rr(30, 90)};
      for (let k = 0; k < HSIZE; k++) { const sx = x + 0.5, sz = z + 0.5 - k * 1.6; window.__c116herd = true; window.__eggSpot = [sx, solidTop(Math.floor(sx), Math.floor(sz)) + 1, sz, Math.floor(sx), Math.floor(sz)]; let m = null;
        try { m = spawnMob('haggis'); } finally { window.__eggSpot = null; window.__c116herd = false; } if (!m) m = mobs[mobs.length - 1]; if (m && m.kind === 'haggis' && !m.herd) { m.herd = h; h.m.push(m); } }
      if (h.m.length) { herds.push(h); U.herds++; } break; } }
  const SEEDS = () => (IT.WSEEDS !== undefined ? IT.WSEEDS : -1);
  function foodNear(x, y, z) { const fx = Math.floor(x), fz = Math.floor(z); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -1; c <= 1; c++) { const bb = getB(fx + a, Math.floor(y) + c, fz + b); if (bb === T.TALLGRASS || (bb >= T.WHEAT0 && bb <= T.WHEAT3)) return [fx + a + .5, fz + b + .5, bb, fx + a, Math.floor(y) + c, fz + b]; }
    for (const d of drops) if (d.id === SEEDS() && Math.hypot(d.m.position.x - x, d.m.position.z - z) < 6) return [d.m.position.x, d.m.position.z, 'seed']; return null; }
  function herdPre(dt) {
    for (const h of herds) { const m = h.m = h.m.filter(a => mobs.includes(a)); if (!m.length) continue; const L0 = m[0], lp = L0.g.position;
      // one hit and the whole herd bolts
      const scared = m.some(a => a.flee > 0.2 || a.flash > 0 || a.angry > 0); if (scared) { for (const a of m) if (!(a.angry > 0)) a.flee = Math.max(a.flee || 0, 4); h.mode = 'wander'; h.t = 2; continue; }
      if (L0.spd0h === undefined) L0.spd0h = L0.speed;
      h.ex -= dt; h.t -= dt; L0.timer = 99;
      if (h.mode === 'eat') { L0.moving = false; L0.goal = null; if (h.t <= 0) { h.mode = 'wander'; h.t = rr(1, 3); }
        else if (!h.ate && h.t < h.eatLen * 0.5 && h.food) { h.ate = true; const f = h.food;
          if (f[2] === 'seed') { for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; if (d.id === SEEDS() && m.some(a => Math.hypot(d.m.position.x - a.g.position.x, d.m.position.z - a.g.position.z) < 2.5)) { scene.remove(d.m); drops.splice(i, 1); U.eaten++; } } }
          else if (f[2] === T.TALLGRASS) { const k = idx(f[3], f[4], f[5]); if (!(typeof placedSet !== 'undefined' && placedSet.has(k)) && getB(f[3], f[4], f[5]) === T.TALLGRASS) { setB(f[3], f[4], f[5], T.AIR); U.nibbled++; } } } }
      else if (h.mode === 'explore') { L0.speed = L0.spd0h * 1.8; if (!L0.goal || !L0.moving) { const f = foodNear(lp.x, lp.y, lp.z); h.mode = f ? 'go' : 'wander'; h.food = f; if (f) { L0.goal = [f[0], f[1]]; L0.moving = true; L0.path = null; } h.t = rr(2, 4); } }
      else if (h.mode === 'go') { L0.speed = L0.spd0h * 1.45; if (!L0.goal || !L0.moving || (h.food && Math.hypot(h.food[0] - lp.x, h.food[1] - lp.z) < 1.4)) { L0.goal = null; L0.moving = false; h.mode = 'eat'; h.eatLen = h.t = rr(4, 7); h.ate = false; } }
      else { L0.speed = L0.spd0h * 1.45;
        if (h.ex <= 0) { h.ex = rr(30, 90); const an = R() * 6.283, r = rr(28, 50); let gx = lp.x + Math.sin(an) * r, gz = lp.z + Math.cos(an) * r; gx = clamp(gx, 4, W - 5); gz = clamp(gz, 4, D - 5); L0.goal = [gx, gz]; L0.moving = true; L0.path = null; h.mode = 'explore'; }
        else if ((!L0.goal || !L0.moving) && h.t <= 0) { const f = R() < 0.45 ? foodNear(lp.x, lp.y, lp.z) : null;
          if (f) { h.food = f; h.mode = 'go'; L0.goal = [f[0], f[1]]; L0.moving = true; L0.path = null; h.t = 6; }
          else if (R() < 0.6) { const an = L0.ang + rr(-1.2, 1.2), r = rr(4, 9); L0.goal = [lp.x + Math.sin(an) * r, lp.z + Math.cos(an) * r]; L0.moving = true; L0.path = null; h.t = rr(5, 9); } else h.t = rr(2, 5); } }
      // followers: a little conga line, each one steering for the one in front
      const lead = L0.moving ? L0.speed : 0;
      for (let i = 1; i < m.length; i++) { const a = m[i], f = m[i - 1].g.position, p = a.g.position, dx = f.x - p.x, dz = f.z - p.z, d = Math.hypot(dx, dz);
        if (a.spd0h === undefined) a.spd0h = a.speed; a.timer = 99; a.goal = null;
        if (h.mode === 'eat' && d < 3.6) { a.moving = false; continue; }
        // single file: aim at a point a little behind the one in front, along its own track
        const fy = m[i - 1].yawVis !== undefined ? m[i - 1].yawVis : m[i - 1].ang || 0, tx = f.x - Math.sin(fy) * 0.4 - p.x, tz = f.z - Math.cos(fy) * 0.4 - p.z;
        if (d > 1.7) { a.moving = true; a.ang = Math.atan2(tx, tz); a.speed = Math.max(a.spd0h * 0.9, lead || a.spd0h) * (d > 2.6 ? 1.35 : d < 2.0 ? 0.85 : 1.0); }
        else a.moving = false; } } }
  function herdPost(dt, now) { for (const h of herds) for (const a of h.m) { const rg = a.rig || (a.g.children.length === 1 ? a.g.children[0] : a.body); if (!rg || !rg.position) continue; if (a.hb0 === undefined) a.hb0 = rg.position.y;
      const k = a.moving && a.onGround ? 1 : 0; a.hph = (a.hph || 0) + dt * 26 * k; rg.position.y = a.hb0 + Math.abs(Math.sin(a.hph)) * 0.05 * k; rg.rotation.z = Math.sin(a.hph) * 0.07 * k; if (a.legs) a.legs.forEach((l, j) => { if (k) l.rotation.x = Math.sin(a.hph + (j % 2 ? Math.PI : 0)) * 0.9; }); }
    for (const h of herds) { if (h.mode !== 'eat') continue; for (const a of h.m) if (!a.moving && a.head) { a.head.rotation.x = 0.45 + 0.3 * Math.max(0, Math.sin(now * 11 + a.g.id)); } } }

  /* ================= the frame hook ================= */
  try { const um = updateMobs; updateMobs = function (dt) {
    if (!paused) { try { herdPre(dt); } catch (e) { ERR(e); } }
    const r = um.apply(this, arguments);
    if (paused) return r; const now = performance.now() / 1000;
    try { creeperSpawn(dt); herdSpawn(dt); spiderCap(); } catch (e) { ERR(e); }
    let wk = 0;
    for (const a of mobs) { try {
      if (a.kind === 'creeper' && a.arm > 0) wk = Math.max(wk, 0.35 + 0.65 * (1 - a.arm / ARM));
      if (a.kind === 'zombie' && !a.giant && !a.big && a.arms && Math.hypot(a.g.position.x - P.x, a.g.position.z - P.z) < 48) zombieMove(a, dt, now);
      else if (a.kind === 'nspider' && !a.c116s) restyleSpider(a);
    } catch (e) { ERR(e); } }
    for (const a of mobs.slice()) if (a.kind === 'creeper' && !mobs.includes(a)) {}
    try { herdPost(dt, now); } catch (e) { ERR(e); }
    // creepers removed some other way: hush the siren
    if (wk > 0 || warnK > 0) { warnK = wk; const el = warnEl(); el.style.opacity = wk > 0 ? String(wk * (0.55 + 0.45 * (Math.sin(now * 14) > 0 ? 1 : 0))) : '0'; }
    return r; }; } catch (e) { ERR(e); }
  try { const rm = removeMob; removeMob = function (a) { if (a && a.sirOn) sirenStop(a); return rm.apply(this, arguments); }; } catch (e) { ERR(e); }
  try { const dm = damageMob; damageMob = function (a, dmg, byPlayer) { const r = dm.apply(this, arguments); try { if (a && a.kind === 'haggis' && a.herd) for (const b of a.herd.m) if (b !== a && !(b.angry > 0)) b.flee = Math.max(b.flee || 0, 4.5); } catch (_) {} return r; }; } catch (e) { ERR(e); }
;try{__X['cyborg']=Object.assign(__X['cyborg']||{},{archEnd:__g(()=>archEnd),archRig:__g(()=>archRig),boom:__g(()=>boom),creeperSpawn:__g(()=>creeperSpawn),creeperTex:__g(()=>creeperTex),disarm:__g(()=>disarm),foodNear:__g(()=>foodNear),hTex:__g(()=>hTex),haggisHD:__g(()=>haggisHD),herdPost:__g(()=>herdPost),herdPre:__g(()=>herdPre),herdSpawn:__g(()=>herdSpawn),makeCyborg:__g(()=>makeCyborg),poseArcher:__g(()=>poseArcher),restyleSpider:__g(()=>restyleSpider),seg:__g(()=>seg),sirenStart:__g(()=>sirenStart),sirenStop:__g(()=>sirenStop),sirenVol:__g(()=>sirenVol),spTex:__g(()=>spTex),spiderCap:__g(()=>spiderCap),warnEl:__g(()=>warnEl),zTex:__g(()=>zTex),zombieMove:__g(()=>zombieMove),zombify:__g(()=>zombify),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})();
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['yellow'] = function(__S, __X, __g){ with(__S){ 
(function c66() {;try{__X['yellow']=Object.assign(__X['yellow']||{},{caveTick:__g(()=>caveTick),makeYellow:__g(()=>makeYellow),restoreY:__g(()=>restoreY),spawnAt:__g(()=>spawnAt),yTex:__g(()=>yTex)})}catch(_e){};
  // ---- 1) no beams / halos in the background: the big warm halo over the castle mountain is gone ----
  ensureHalo = function () { if (mtHalo) { mtHalo.visible = false; mtHalo.material.opacity = 0; } };
  try { if (mtHalo) mtHalo.visible = false; } catch (_) {}
  // the soft sun glow sprite is gone too (no rays/halos of any kind); the sun disc itself stays
  updateRays = function () { try { sunHalo.visible = false; sunHalo.material.opacity = 0; } catch (_) {} };
  // ---- 2) yellow creeper: same classic shape, yellow skin; chases you and blows up when close, 2x the blast ----
  let YT = null;
  function yTex() { if (YT) return YT; const mk = face => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const P = ['#c9a60e', '#e6c21a', '#f4d84a', '#a8860a', '#fbe98a', '#d8b414', '#8a6e08'];
      for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) { g.fillStyle = P[(Math.random() * (Math.random() < .08 ? 7 : 5)) | 0]; g.fillRect(x, y, 16, 16); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(' + (Math.random() < .5 ? '60,40,0' : '255,250,200') + ',' + (Math.random() * .2) + ')'; g.fillRect(x + Math.random() * 14, y + Math.random() * 14, 2, 2); } }
      if (face) { g.fillStyle = '#0b0b0b'; g.fillRect(48, 64, 56, 56); g.fillRect(152, 64, 56, 56); g.fillRect(104, 120, 48, 64); g.fillRect(72, 152, 32, 72); g.fillRect(152, 152, 32, 72); }
      const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t; };
    YT = {skin: mk(false), face: mk(true)}; return YT; }
  function makeYellow(a) { const t = yTex(); a.yellow = true; a.mats[0].map = t.skin; a.mats[1].map = t.face; a.mats.forEach(m => m.needsUpdate = true); a.speed = 1.9; a.hp = 6; a.lit = false; return a; }
  window.__makeYellow = makeYellow;
  // creeper blast damage (v0.9.53): set by distance from the blast, yellow max 18 (9 hearts, full health survives), red is half
  let yBoom = 0;
  const blastDmg = (yellow, d) => { const max = yellow ? 18 : 9, k = clamp(1 - Math.max(0, d - 1) / 9, 0, 1); return Math.round(max * k); };
  window.__blastDmg = blastDmg;
  const ex = explode; explode = function (cx, cy, cz, r) { if (!yBoom) return ex.apply(this, arguments);
    const yellow = yBoom === 2, d = Math.hypot(P.x - cx, P.y + 0.9 - cy, P.z - cz), dmg = blastDmg(yellow, d); window.__lastBlast = {yellow, d: +d.toFixed(2), dmg};
    const h = hurt; hurt = function (n, c) { if (dmg <= 0) return; invuln = 0; return h.call(this, dmg, c); };
    try { return ex.call(this, cx, cy, cz, yellow ? r * 2 : r); } finally { hurt = h; } };
  const ct = creeperTick; creeperTick = function (a, dt) {
    if (a.yellow && !dead && started) { const p = a.g.position, d = Math.hypot(P.x - p.x, P.z - p.z), dy = Math.abs(P.y - p.y);
      if (!(a.cf > 0) && d < 2.6 && dy < 2.2) a.lit = true;                                   // proximity fuse, like Minecraft
      else if (a.cf > 0 && d > 6.5) { a.cf = 0; a.lit = false; a.speed = a.spd0 || 1.9; a.g.scale.setScalar(1); a.mats.forEach(m => m.emissive && m.emissive.setScalar(0)); return; }   // you got away: fuse resets
      if (!(a.cf > 0) && !a.lit && d < 16 && dy < 6) { try { if (canSee(a, 16)) { a.aggro = 3; a.notice = undefined; } } catch (_) {} } }
    yBoom = a.yellow ? 2 : 1; try { const r = ct.apply(this, arguments); if (a.yellow && a.cf <= 0 && a.lit && !mobs.includes(a)) { boomMsg = null; } return r; } finally { yBoom = 0; } };
  const km = killMob; killMob = function (a) { if (a && a.yellow) { const p = a.g.position; try { toss(IT.GUNPOWDER, 1 + (Math.random() * 2 | 0)); } catch (_) { try { dropItem(IT.GUNPOWDER, 2, p.x, p.y + .5, p.z); } catch (_) {} } try { dropXP(p.x, p.y, p.z, 4); } catch (_) {} } return km.apply(this, arguments); };
  // ---- 3) busier caves: zombies, skeletons, creepers (some yellow) near you in dark cave spaces; capped and cleaned up ----
  const CAP = touchMode ? 5 : 6, cave = (x, y, z) => solidTop(Math.floor(x), Math.floor(z)) > y + 3;
  const caveMobs = () => mobs.filter(a => a.caveMob);
  function spawnAt(kind, sp) { window.__eggSpot = [sp[0], sp[1], sp[2], sp[0], sp[2]]; let a = null; try { a = spawnMob(kind); } finally { window.__eggSpot = null; } if (a) { a.g.position.set(sp[0], sp[1], sp[2]); a.caveMob = true; } return a; }
  function caveTick() { if (!started || paused || dead || DIM.cur || !(caveK > 0.5) || !cave(P.x, P.y, P.z)) return;
    for (const a of caveMobs()) { const p = a.g.position; if (Math.hypot(p.x - P.x, p.y - P.y, p.z - P.z) > 44 && !(a.cf > 0)) removeMob(a); }
    if (caveMobs().length >= CAP || mobs.length > 22) return;
    for (let t = 0; t < 4; t++) { const sp = findCaveSpot(); if (!sp) continue; if (Math.hypot(sp[0] - P.x, sp[2] - P.z) < 9 || !cave(sp[0], sp[1], sp[2])) continue;
      const r = Math.random(), creeps = mobs.filter(a => a.kind === 'creeper').length;
      if (r < 0.14 && creeps < 2) { const a = spawnAt('creeper', sp); if (a) makeYellow(a); }
      else if (r < 0.22 && creeps < 2) spawnAt('creeper', sp);
      else spawnAt(r < 0.62 ? 'zombie' : 'skeleton', sp);
      return; } }
  // v0.9.58: cave mobs now come from the c73 spawner
  window.__caveTick = caveTick;
  // (the giant huntsman spawner in c65 now handles up to 3 itself)
  // saves: yellow creepers are kept (mobs are not saved in general, so they used to come back as plain red cave spawns)
  const se = serialize; serialize = function () { const d = se.apply(this, arguments); try { if (!DIM.cur) d.yellowC = mobs.filter(m => m.yellow && mobs.includes(m)).map(m => [+m.g.position.x.toFixed(2), +m.g.position.y.toFixed(2), +m.g.position.z.toFixed(2)]); } catch (_) {} return d; };
  let pendingY = null;
  const ap = applySave; applySave = function (d) { const r = ap.apply(this, arguments); pendingY = d && Array.isArray(d.yellowC) ? d.yellowC.slice(0, 2) : null; return r; };
  function restoreY() { if (!pendingY || !started || DIM.cur) return; const list = pendingY; pendingY = null;
    for (const [x, y, z] of list) { if (mobs.filter(m => m.yellow).length >= 2) break; window.__egg = true; window.__eggSpot = [x, y, z, x, z]; let a = null; try { a = spawnMob('creeper'); } finally { window.__eggSpot = null; window.__egg = false; } if (a) { a.g.position.set(x, y, z); a.caveMob = true; makeYellow(a); } } }
  setInterval(() => { try { restoreY(); } catch (e) { window.__yErr = String(e); } }, 1000);
;try{__X['yellow']=Object.assign(__X['yellow']||{},{caveTick:__g(()=>caveTick),makeYellow:__g(()=>makeYellow),restoreY:__g(()=>restoreY),spawnAt:__g(()=>spawnAt),yTex:__g(()=>yTex),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})();
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['bee'] = function(__S, __X, __g){ with(__S){ 
(function c49() {;try{__X['bee']=Object.assign(__X['bee']||{},{buzz:__g(()=>buzz),faceTex:__g(()=>faceTex),findFlower:__g(()=>findFlower),hiveMeta:__g(()=>hiveMeta),hiveTex:__g(()=>hiveTex),makeBee:__g(()=>makeBee),newBee:__g(()=>newBee),placeHives:__g(()=>placeHives),stepBee:__g(()=>stepBee),stripeTex:__g(()=>stripeTex)})}catch(_e){};
  const HIVE = 244, COMB = 322, BOTTLE = 323, HONEY = 324, BEE_EGG = 318;
  T.BEEHIVE = HIVE; IT.HONEYCOMB = COMB; IT.BOTTLE = BOTTLE; IT.HONEYBOTTLE = HONEY; IT.EGG_BEE = BEE_EGG;
  // ---- hive texture: our own pixel-art layered wax dome (drawn on a 32 grid, scaled crisp) ----
  function hiveTex(front, top) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const s = 8; g.fillStyle = '#7a4a14'; g.fillRect(0, 0, 256, 256);
    const band = ['#f6c21c', '#f0a91c', '#f8d13a', '#e8961a'];
    for (let r = 0; r < 32; r++) { const w = top ? 30 : Math.round(30 * Math.sqrt(Math.max(0, 1 - Math.pow((r - 16) / 17, 2)))) ; const x0 = 16 - (w >> 1);
      const b = band[(r >> 2) % 4]; g.fillStyle = b; g.fillRect(x0 * s, r * s, w * s, s);
      if (r % 4 === 3) { g.fillStyle = '#c87414'; g.fillRect(x0 * s, r * s, w * s, s); }
      if (r % 4 === 0 && w > 8) { g.fillStyle = '#ffe98a'; g.fillRect((x0 + 3 + (r % 3)) * s, r * s, Math.max(2, (w >> 2)) * s, s); } }
    if (top) { g.fillStyle = '#c87414'; for (let i = 0; i < 6; i++) g.fillRect(0, i * 40 + 12, 256, 6); }
    if (front) { g.fillStyle = '#3a1c08'; const hole = [[13, 17, 6], [12, 18, 8], [12, 19, 8], [12, 20, 8], [12, 21, 8], [13, 22, 6]]; for (const [x, y, w] of hole) g.fillRect(x * s, y * s, w * s, s); g.fillStyle = '#5a2e10'; g.fillRect(13 * s, 17 * s, 6 * s, s); }
    return c.toDataURL(); }
  TEX.beehive_side = hiveTex(false, false); TEX.beehive_front = hiveTex(true, false); TEX.beehive_top = hiveTex(false, true);
  FACES[HIVE] = ['beehive_side', 'beehive_side', 'beehive_top', 'beehive_top', 'beehive_front', 'beehive_side'];
  BLOCK_MATS[HIVE] = FACES[HIVE].map(k => mat(k)); ICON_KEY[HIVE] = 'beehive_front'; NAMES[HIVE] = 'Beehive';
  HARD[HIVE] = 0.6; MC_HARD[HIVE] = 0.6; REQ[HIVE] = 0; PLACEABLE.add(HIVE);
  try { __NAT[HIVE] = 1; } catch (_) {}
  NAMES[COMB] = 'Honeycomb'; NAMES[BOTTLE] = 'Glass bottle'; NAMES[HONEY] = 'Honey bottle'; NAMES[BEE_EGG] = 'Spawn egg: bee';
  ICONS[COMB] = drawIcon(g => { for (const [x, y] of [[-9, -8], [9, -8], [0, 7], [-18, 7], [18, 7], [-9, 22], [9, 22]]) { g.fillStyle = '#e8a01a'; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.lineTo(x + Math.cos(a) * 10, y - 8 + Math.sin(a) * 10); } g.closePath(); g.fill(); g.fillStyle = '#ffd24a'; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.lineTo(x + Math.cos(a) * 6.5, y - 8 + Math.sin(a) * 6.5); } g.closePath(); g.fill(); } });
  const bottle = fill => drawIcon(g => { g.fillStyle = 'rgba(200,230,255,.35)'; g.strokeStyle = '#dfefff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-6, -26); g.lineTo(6, -26); g.lineTo(6, -12); g.quadraticCurveTo(20, -4, 18, 14); g.quadraticCurveTo(16, 28, 0, 28); g.quadraticCurveTo(-16, 28, -18, 14); g.quadraticCurveTo(-20, -4, -6, -12); g.closePath(); g.fill(); g.stroke();
    if (fill) { g.fillStyle = '#f0a010'; g.beginPath(); g.moveTo(-16, 4); g.quadraticCurveTo(0, 0, 16, 4); g.quadraticCurveTo(16, 26, 0, 26); g.quadraticCurveTo(-16, 26, -16, 4); g.fill(); g.fillStyle = 'rgba(255,240,160,.7)'; g.fillRect(-10, 8, 4, 10); }
    g.fillStyle = '#8a5a2a'; g.fillRect(-7, -32, 14, 7); });
  ICONS[BOTTLE] = bottle(false); ICONS[HONEY] = bottle(true);
  ICONS[BEE_EGG] = drawIcon(g => { g.fillStyle = '#f2c21a'; g.beginPath(); g.ellipse(0, 2, 18, 24, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; for (const y of [-8, 4, 16]) g.fillRect(-18, y, 36, 5); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-6, -10, 5, 8, -0.4, 0, 7); g.fill(); });
  for (const id of [HIVE, COMB, BOTTLE, HONEY, BEE_EGG]) { if (!ORDER.includes(id)) ORDER.push(id); if (typeof CREATIVE_ALL !== 'undefined') CREATIVE_ALL.push(id); }
  FOOD[HONEY] = [6, 1.2];
  RECIPES.push(rc('3 Glass bottles', '3 Glass', BOTTLE, 3, [[T.GLASS, 3]], 0));
  RECIPES.push(rc('Beehive', '6 Planks + 3 Honeycomb', HIVE, 1, [[T.PLANKS, 6], [COMB, 3]], 1));
  try { buildCraftList(); } catch (_) {}
  // ---- bee model ----
  const BM = {};
  function stripeTex() { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
    for (let x = 0; x < 128; x++) { const k = Math.floor(x / 21) % 2; g.fillStyle = k ? '#2a1a0c' : '#e0a628'; g.fillRect(x, 0, 1, 128); }
    for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(255,220,140,.35)' : 'rgba(60,30,0,.35)'; g.fillRect(Math.random() * 128, Math.random() * 128, 1, 2 + Math.random() * 3); }
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; return t; }
  function faceTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#f7d81e'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#e2bf10'; g.fillRect(0, 100, 128, 28);
    g.strokeStyle = '#1a1a1a'; g.lineWidth = 6; g.fillStyle = 'rgba(235,245,255,.95)'; for (const x of [36, 92]) { g.beginPath(); g.arc(x, 54, 20, 0, 7); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(56, 52); g.lineTo(72, 52); g.stroke(); g.fillStyle = '#111'; for (const x of [40, 88]) g.fillRect(x - 4, 52, 7, 7);
    g.lineWidth = 4; g.beginPath(); g.moveTo(52, 102); g.quadraticCurveTo(64, 96, 76, 102); g.stroke(); g.fillStyle = '#d8a810'; g.fillRect(58, 72, 12, 16);
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.LinearFilter; return t; }
  function makeBee() {
    if (!BM.body) { BM.body = new THREE.MeshLambertMaterial({map: stripeTex()}); BM.face = new THREE.MeshLambertMaterial({map: faceTex()}); BM.yellow = new THREE.MeshLambertMaterial({color: 0xf2d01c}); BM.hair = new THREE.MeshLambertMaterial({color: 0x161616});
      BM.wing = new THREE.MeshBasicMaterial({color: 0xdfefff, transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false}); BM.leg = new THREE.MeshLambertMaterial({color: 0x6a2e14}); BM.fur = new THREE.MeshLambertMaterial({color: 0xc88a2a});
      for (const k in BM) BM[k].userData.shared = true; }
    const g = new THREE.Group(), rig = new THREE.Group(); g.add(rig);
    const box = (w, h, d, m, x, y, z, par) => { const ms = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); ms.position.set(x, y, z); (par || rig).add(ms); return ms; };
    // striped abdomen (along +z = back), fuzzy thorax, cartoon head in front (-z)
    const abd = box(0.2, 0.2, 0.3, [BM.body, BM.body, BM.body, BM.body, BM.fur, BM.body], 0, 0, 0.14); abd.rotation.x = 0.25;
    box(0.06, 0.06, 0.06, BM.hair, 0, -0.04, 0.31);
    box(0.17, 0.17, 0.14, BM.fur, 0, 0.02, -0.06);
    const head = new THREE.Group(); head.position.set(0, 0.1, -0.2); rig.add(head);
    box(0.2, 0.2, 0.17, [BM.yellow, BM.yellow, BM.yellow, BM.yellow, BM.yellow, BM.face], 0, 0, 0, head);
    box(0.22, 0.07, 0.2, BM.hair, 0, 0.12, 0.0, head); const quiff = box(0.16, 0.07, 0.09, BM.hair, 0, 0.15, -0.09, head); quiff.rotation.x = -0.5;
    box(0.04, 0.05, 0.04, BM.yellow, 0.115, 0.0, 0.02, head); box(0.04, 0.05, 0.04, BM.yellow, -0.115, 0.0, 0.02, head);
    const wings = []; for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(0.07 * s, 0.11, -0.03); rig.add(piv); const w = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.11), BM.wing); w.rotation.x = -Math.PI / 2; w.position.set(0.13 * s, 0, 0.05); piv.add(w); wings.push(piv); }
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const l = box(0.02, 0.1, 0.02, BM.leg, 0.07 * s, -0.1, -0.1 + i * 0.07); l.rotation.z = 0.4 * s; }
    g.scale.setScalar(1.3);
    return {g, rig, head, wings, mats: [], speed: 2, hp: 3, hitY: 0.1, hitR: 0.35, tall: 1};
  }
  window.makeBee = makeBee;
  // ---- bee brains (kept out of the ground-mob physics) ----
  const FLOWERS = new Set([T.HEATHER, T.DANDELION, T.DAFFODIL, T.BLUEBELL, T.THISTLE].filter(v => v !== undefined));
  const bees = () => mobs.filter(a => a.kind === 'bee');
  function newBee(x, y, z, home) {
    const a = makeBee(); Object.assign(a, {kind: 'bee', flee: 0, angry: 0, biteCd: 0, moving: true, ang: Math.random() * 6.28, timer: 0, flash: 0, kbx: 0, kbz: 0, vy: 0, onGround: false, burning: 0, fire: 0, fireTick: 0, walk: 0, sndT: 3, home, tgt: null, st: 'wander', stT: 0, ph: Math.random() * 6, named: true, beeHp: 3, stung: false});
    a.g.position.set(x, y, z); scene.add(a.g); mobs.push(a); return a; }
  window.newBee = newBee;
  const sm = spawnMob; spawnMob = function (kind) { if (kind !== 'bee') return sm.apply(this, arguments); const s = window.__eggSpot || [P.x + 2, P.y + 1, P.z]; return newBee(s[0], s[1] + 0.8, s[2], null); };
  const keyH = (x, y, z) => x + ',' + y + ',' + z;
  function findFlower(cx, cy, cz) { for (let t = 0; t < 30; t++) { const x = Math.round(cx + (Math.random() - .5) * 16), z = Math.round(cz + (Math.random() - .5) * 16); for (let y = Math.round(cy) + 4; y > cy - 10; y--) { const b = getB(x, y, z); if (FLOWERS.has(b)) return [x + .5, y + .6, z + .5]; if (b && !LEAFY[b] && b !== HIVE) break; } } return null; }
  function hiveMeta(h) { const k = keyH(...h); let m = entMeta.get(k); if (!m || m.honey === undefined) { m = Object.assign(m || {}, {honey: 5}); entMeta.set(k, m); } return m; }
  function stepBee(a, dt) {
    const p = a.g.position; a.ph += dt; a.stT -= dt;
    a.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.3 + Math.sin(a.ph * 70) * 0.55); });
    a.rig.position.y = Math.sin(a.ph * 3) * 0.04;
    if (a.home && getB(...a.home) !== HIVE) a.home = null;
    let goal = null, spd = 1.6;
    if (a.angry > 0 && !dead) { a.angry -= dt; goal = [P.x, P.y + 1.1, P.z]; spd = 4.2;
      if (Math.hypot(P.x - p.x, P.y + 1.1 - p.y, P.z - p.z) < 0.9 && !a.stung) { a.stung = true; a.angry = 0; try { hurt(2, 'Stung by a bee'); } catch (_) {} sfx('hit', 0.4); a.dieT = 8; } }
    else if (a.st === 'flower' && a.tgt) { goal = a.tgt; if (Math.hypot(goal[0] - p.x, goal[1] - p.y, goal[2] - p.z) < 0.5) { if (a.stT < -3.5 || a.stT > 0) a.stT = 3; if (Math.random() < dt * 5) burst(p.x, p.y - 0.15, p.z, 0xfff070, 1, .15); if (a.stT <= 0.05 && a.stT > -1) { a.pollen = true; a.st = 'home'; a.stT = 0; } } }
    else if (a.st === 'home' && a.home) { goal = [a.home[0] + .5, a.home[1] - 0.4, a.home[2] + .5]; if (Math.hypot(goal[0] - p.x, goal[1] - p.y, goal[2] - p.z) < 0.6) { if (a.pollen) { const m = hiveMeta(a.home); m.honey = Math.min(5, (m.honey || 0) + 1); a.pollen = false; } a.st = 'wander'; a.stT = 2 + Math.random() * 3; } }
    else { if (a.stT <= 0) { const c = a.home ? [a.home[0], a.home[1] - 1, a.home[2]] : [p.x, p.y, p.z]; if (Math.random() < 0.55) { const f = findFlower(...c); if (f) { a.st = 'flower'; a.tgt = f; a.stT = 99; } } if (a.st === 'wander') { a.tgt = [c[0] + (Math.random() - .5) * 8, c[1] + Math.random() * 2.5 - 0.5, c[2] + (Math.random() - .5) * 8]; a.stT = 2 + Math.random() * 3; if (a.home && Math.random() < 0.3) { a.st = 'home'; } } } goal = a.tgt; }
    if (goal) { const dx = goal[0] - p.x, dy = goal[1] - p.y, dz = goal[2] - p.z, d = Math.hypot(dx, dy, dz) || 1, sp = Math.min(spd, d * 3);
      let nx = p.x + dx / d * sp * dt, ny = p.y + dy / d * sp * dt + Math.sin(a.ph * 5) * 0.003, nz = p.z + dz / d * sp * dt;
      if (solid(Math.floor(nx), Math.floor(ny), Math.floor(nz))) { ny = p.y + 1.5 * dt; nx = p.x; nz = p.z; a.stT = Math.min(a.stT, 0.3); }
      p.set(nx, ny, nz); if (Math.hypot(dx, dz) > 0.05) { const want = Math.atan2(-dx, -dz); let df = want - a.g.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); a.g.rotation.y += df * Math.min(1, dt * 6); } }
    if (a.dieT !== undefined) { a.dieT -= dt; if (a.dieT <= 0) { burst(p.x, p.y, p.z, 0xe0a628, 6, .3); removeMob(a); return; } }
    if (a.flash > 0) a.flash -= dt;
  }
  const um = updateMobs;
  updateMobs = function (dt) { const bs = []; for (let i = mobs.length - 1; i >= 0; i--) if (mobs[i].kind === 'bee') { bs.push(mobs[i]); mobs.splice(i, 1); }
    try { return um.apply(this, arguments); } finally { for (const b of bs) mobs.push(b); for (const b of bs) { try { if (Math.hypot(b.g.position.x - P.x, b.g.position.z - P.z) > 90 && b.home) { removeMob(b); continue; } stepBee(b, dt); } catch (e) {} } buzz(); } };
  // a passive bee only stings once you hit it (and its friends join in)
  const dm = damageMob; damageMob = function (a, dmg, byPlayer) { if (a.kind !== 'bee') return dm.apply(this, arguments);
    a.beeHp -= dmg; a.flash = 0.25; const p = a.g.position; burst(p.x, p.y, p.z, 0xe0a628, 4, .3);
    if (a.beeHp <= 0) { removeMob(a); try { dropXP(p.x, p.y, p.z, 2); } catch (_) {} return; }
    if (byPlayer && !a.stung) { a.angry = 20; for (const b of bees()) if (b !== a && !b.stung && b.home && a.home && b.home.join() === a.home.join()) b.angry = 20; } };
  const km = killMob; killMob = function (a) { if (a.kind === 'bee') { removeMob(a); return; } return km.apply(this, arguments); };
  // quiet buzz: one shared voice whose loudness follows the nearest bee
  let bz = null;
  function buzz() { if (!AC) return; let dmin = 99; for (const b of mobs) if (b.kind === 'bee') { const q = b.g.position; dmin = Math.min(dmin, Math.hypot(q.x - P.x, q.y - P.y - 1, q.z - P.z)); }
    if (!bz) { if (dmin > 10) return; const o = AC.createOscillator(), o2 = AC.createOscillator(), lf = AC.createOscillator(), lg = AC.createGain(), g = AC.createGain(), f = AC.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 218; o2.type = 'sawtooth'; o2.frequency.value = 223; lf.frequency.value = 23; lg.gain.value = 14; lf.connect(lg); lg.connect(o.frequency); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 1.2; o.connect(f); o2.connect(f); f.connect(g); g.gain.value = 0; g.connect(AC.destination); o.start(); o2.start(); lf.start(); bz = {g}; }
    const v = dmin < 10 ? 0.022 * SET.sfx * Math.pow(1 - dmin / 10, 2) : 0; bz.g.gain.setTargetAtTime(paused || menuOpen ? 0 : v, AC.currentTime, 0.15); }
  // ---- wild hives: hanging under trees near flowers, 2-3 bees each ----
  function placeHives() { if (DIM.cur) return 0; let n = 0; const want = 1;
    /* GLX-LOAD1289 */ const __Lh = window.__glenLoad;
    const __st = (__Lh && (__Lh.held || (!window.__noQR1398 && __Lh._softHold)) && __Lh._loop && __Lh._loop.hives) ? __Lh._loop.hives : null;
    n = __st ? __st.n : 0;
    let __tH = performance.now(), __wH = Date.now(), __nH = 0;
    for (let t = __st ? __st.t : 0; t < 6000 && n < want; t++) { const x = 6 + Math.floor(Math.random() * (W - 12)), z = 6 + Math.floor(Math.random() * (D - 12));
      let y = H - 3; while (y > 2 && !LEAFY[world[idx(x, y, z)]]) { if (world[idx(x, y, z)] && !LEAFY[world[idx(x, y, z)]]) { y = 0; break; } y--; } if (y < 4) {
        if (__Lh && (__Lh.held || (!window.__noQR1398 && __Lh._softHold)) && ((performance.now() - __tH > (__SLB())) || (Date.now() - __wH > (__SLB())))) {
          if (!__Lh._loop) __Lh._loop = {};
          __Lh._loop.hives = {t: t + 1, n: n};
          try { __Lh.touch(79, 'Planting the woods… ' + t + '/6000', 92); } catch (_) {}
          throw __Lh.YIELD;
        }
        continue;
      }
      let ly = y; while (ly > 2 && LEAFY[world[idx(x, ly - 1, z)]]) ly--;   // bottom leaf of the canopy
      if (world[idx(x, ly - 1, z)] !== T.AIR || world[idx(x, ly - 2, z)] !== T.AIR) continue;
      let fl = 0; for (let a = -6; a <= 6; a++) for (let c = -6; c <= 6; c++) { const g = solidTop(x + a, z + c); const b = world[idx(x + a, g + 1, z + c)]; if (FLOWERS.has(b) || FLOWERS.has(world[idx(x + a, g, z + c)])) fl++; } if (fl < 2) continue;
      world[idx(x, ly - 1, z)] = HIVE; entMeta.set(keyH(x, ly - 1, z), {honey: 5, face: Math.floor(Math.random() * 4)}); n++;
      if (__Lh && (__Lh.held || (!window.__noQR1398 && __Lh._softHold)) && ((performance.now() - __tH > (__SLB())) || (Date.now() - __wH > (__SLB())))) {
        if (!__Lh._loop) __Lh._loop = {};
        __Lh._loop.hives = {t: t + 1, n: n};
        try { __Lh.touch(79, 'Planting the woods… ' + t + '/6000', 92); } catch (_) {}
        throw __Lh.YIELD;
      }
    }
    if (__Lh && __Lh._loop) __Lh._loop.hives = null;
    return n; }
  const ge = generate; generate = function () {if (window.__glenLoad && __glenLoad.skipPost && __glenLoad.skipPost(15)) return ge.apply(this, arguments);  const r = ge.apply(this, arguments); try { const was = c37busy; c37busy = true; window.__hives = (window.__glenLoad && __glenLoad.coop) ? __glenLoad.coop("hives", "Planting the woods…", 79, function(){ return placeHives(); }) : placeHives(); c37busy = was; } catch (e) { if (window.__glenLoad && __glenLoad.isYield && __glenLoad.isYield(e)) throw e; console.warn('c49', e); } { if (window.__glenLoad && __glenLoad.markPost) __glenLoad.markPost(15); return r; } };
  // bees for nearby hives (respawned as you wander)
  // hive list is cached (rescanned from entMeta every 20 s) instead of scanning 80x80 columns every 3 s
  let hiveList = [], hiveT = 0;
  setInterval(() => { if (!started || DIM.cur || paused) return; try { const px = Math.floor(P.x), pz = Math.floor(P.z); let total = bees().length; if (total >= 3) return;
    if ((hiveT -= 3) <= 0) { hiveT = 20; hiveList = []; for (const [k, v] of entMeta) if (v && v.honey !== undefined) { const q = k.split(',').map(Number); if (q.length === 3 && world[idx(q[0], q[1], q[2])] === HIVE) hiveList.push(q); } hiveList.sort((a, b) => Math.hypot(a[0] - px, a[2] - pz) - Math.hypot(b[0] - px, b[2] - pz)); hiveList.length = Math.min(1, hiveList.length); }
    for (const [x, y, z] of hiveList) { if (Math.hypot(x - px, z - pz) > 40) continue; {
      const h = [x, y, z], hk = h.join(); const mine = bees().filter(b => b.home && b.home.join() === hk).length, m = hiveMeta(h); m.beesN = 3;
      for (let i = mine; i < m.beesN && total < 3; i++, total++) newBee(x + .5 + (Math.random() - .5), y - 0.5, z + .5 + (Math.random() - .5), h); } } } catch (_) {} }, 3000);
  // ---- harvesting: shears -> honeycomb, bottle -> honey ----
  const ui = useItem;
  useItem = function () {
    if (!menuOpen && !paused && !dead && started) { const r = raycast(5); if (r && r.hit && getB(...r.hit) === HIVE) { const m = hiveMeta(r.hit), [x, y, z] = r.hit;
      if (selId === IT.SHEARS && cnt(IT.SHEARS)) { if (m.honey >= 3) { m.honey = 0; dropItem(COMB, 3, x + .5, y - .2, z + .5, 0, 1, 0, .2); sfx('pop', .5); toast('Honeycomb!'); } else toast('The hive needs more honey (' + m.honey + '/3) - let the bees visit flowers'); swing(); return; }
      if (selId === BOTTLE && cnt(BOTTLE)) { if (m.honey >= 1) { m.honey--; useUp(BOTTLE); addItem(HONEY, 1); sfx('pop', .5); renderHotbar(); toast('Honey bottle'); } else toast('The hive is empty'); swing(); return; }
      if (selId === BEE_EGG) {} } }
    if (selId === BEE_EGG && cnt(BEE_EGG) && started && !menuOpen && !paused) { const d = lookDir(); newBee(P.x + d[0] * 2, P.y + 1.4, P.z + d[2] * 2, null); if (!MODE.infinite) useUp(BEE_EGG); renderHotbar(); sfx('pop', .5); return; }
    return ui.apply(this, arguments);
  };
  window.__beeHive = {placeHives, hiveMeta, stepBee};
;try{__X['bee']=Object.assign(__X['bee']||{},{buzz:__g(()=>buzz),faceTex:__g(()=>faceTex),findFlower:__g(()=>findFlower),hiveMeta:__g(()=>hiveMeta),hiveTex:__g(()=>hiveTex),makeBee:__g(()=>makeBee),newBee:__g(()=>newBee),placeHives:__g(()=>placeHives),stepBee:__g(()=>stepBee),stripeTex:__g(()=>stripeTex),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})();
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['giant'] = function(__S, __X, __g){ with(__S){ 
(function c65() {;try{__X['giant']=Object.assign(__X['giant']||{},{animate:__g(()=>animate),floorY:__g(()=>floorY),hairTex:__g(()=>hairTex),makeGiant:__g(()=>makeGiant),mats:__g(()=>mats),newGiant:__g(()=>newGiant),room2:__g(()=>room2),roomAt:__g(()=>roomAt),solveLeg:__g(()=>solveLeg),step:__g(()=>step),trySpawn:__g(()=>trySpawn)})}catch(_e){};
  const S = 1;   // all sizes below are in blocks; leg span ~13, like the Ember Wyrm's length
  function hairTex(w, h, base, pale, band) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 6; i++) { const x = Math.random() * w, y = Math.random() * h, l = Math.random();
      g.fillStyle = l < 0.5 ? 'rgba(10,6,4,0.55)' : l < 0.85 ? 'rgba(70,48,34,0.5)' : 'rgba(120,96,78,0.35)'; g.fillRect(x, y, 1, 2 + Math.random() * 3); }
    if (band) { g.fillStyle = 'rgba(214,200,160,0.85)'; g.fillRect(w * 0.2, h * 0.78, w * 0.6, h * 0.035); }
    if (pale) for (let i = 0; i < 14; i++) { const x = (i * 37 % w), y = (i * 53 % h); g.fillStyle = 'rgba(200,184,150,0.8)'; g.fillRect(x, y, 2, 2); g.fillStyle = 'rgba(0,0,0,0.9)'; g.fillRect(x + 1, y - 5, 1, 5); }
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; return t; }
  let MATS = null;
  function mats() { if (MATS) return MATS;
    MATS = {body: new THREE.MeshLambertMaterial({map: hairTex(32, 32, '#2a1d16', false, true)}), ceph: new THREE.MeshLambertMaterial({map: hairTex(32, 32, '#33241b', true, false)}),
      leg: new THREE.MeshLambertMaterial({map: hairTex(16, 64, '#2e2019', true, false)}), joint: new THREE.MeshLambertMaterial({color: 0x1a120d}), eye: new THREE.MeshBasicMaterial({color: 0x0a0505}),
      shine: new THREE.MeshBasicMaterial({color: 0x9a8a80})}; return MATS; }
  const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  const F = 2.6 * S, Tb = 2.9 * S, Mt = 1.6 * S;   // femur, tibia (+patella), metatarsus
  function makeGiant() { const M = mats(), g = new THREE.Group(), rig = new THREE.Group(); g.add(rig);
    const ceph = box(1.9, 0.9, 2.0, M.ceph); ceph.position.set(0, 0, 0.6); rig.add(ceph);
    const abd = box(1.9, 1.15, 2.6, M.body); abd.position.set(0, 0.15, -1.75); rig.add(abd);
    const band = box(1.0, 0.06, 0.08, new THREE.MeshLambertMaterial({color: 0xd8cca0})); band.position.set(0, -0.2, 1.62); rig.add(band);
    for (let i = 0; i < 8; i++) { const e = box(i < 2 ? 0.2 : 0.13, 0.14, 0.05, M.eye); e.position.set((i % 2 ? 1 : -1) * (0.18 + (i >> 1) * 0.2), 0.32 - ((i >> 1) % 2) * 0.12, 1.61); rig.add(e); }
    const fang = []; for (const s of [-1, 1]) { const f = box(0.22, 0.55, 0.22, M.joint); f.position.set(s * 0.3, -0.45, 1.55); rig.add(f); fang.push(f); }
    const palps = []; for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.55, -0.15, 1.6); const a = box(0.18, 0.18, 0.8, M.leg); a.position.z = 0.4; p.add(a);
      const b = new THREE.Group(); b.position.z = 0.8; const bb = box(0.16, 0.16, 0.6, M.leg); bb.position.z = 0.3; b.add(bb); p.add(b); p.userData.tip = b; rig.add(p); palps.push(p); }
    const legs = []; const rows = [[1.3, 0.55], [0.75, 0.2], [0.25, -0.35], [-0.2, -1.0]];   // [z on body, base yaw away from forward]
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(s * 0.85, -0.05, rows[k][0]); rig.add(hip);
      const yawG = new THREE.Group(); hip.add(yawG);   // yawG rotates the leg plane; leg plane extends along +x (local), y up
      const fem = new THREE.Group(); yawG.add(fem); const fm = box(F, 0.32, 0.32, M.leg); fm.position.x = F / 2; fem.add(fm);
      const kn = new THREE.Group(); kn.position.x = F; fem.add(kn); const kj = box(0.42, 0.42, 0.42, M.joint); kn.add(kj); const tb = box(Tb, 0.27, 0.27, M.leg); tb.position.x = Tb / 2; kn.add(tb);
      const an = new THREE.Group(); an.position.x = Tb; kn.add(an); const mt = box(Mt, 0.2, 0.2, M.leg); mt.position.x = Mt / 2; an.add(mt);
      // bristles
      for (let b = 0; b < 3; b++) { const br = box(0.04, 0.4, 0.04, M.joint); br.position.set(F * (0.25 + b * 0.25), 0.3, 0); br.rotation.z = -0.5; fem.add(br); const b2 = br.clone(); b2.position.x = Tb * (0.2 + b * 0.3); kn.add(b2); }
      const side = s, baseYaw = side > 0 ? -rows[k][1] : Math.PI + rows[k][1];
      legs.push({hip, yawG, fem, kn, an, side, k, baseYaw, foot: null, from: null, to: null, t: 1, phase: ((k % 2) ^ (s > 0 ? 1 : 0)) ? 0.5 : 0}); }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
    return {g, rig, legs: [], arms: [], gLegs: legs, palps, fang, mats: Object.values(M), speed: 3, hp: 30, hitY: 1.6, hitR: 2.4, tall: 3}; }
  // 2-bone IK in the leg plane: hip at origin, target (d, y) -> femur & tibia angles; metatarsus points steeply down
  function solveLeg(L, d, y, raise) { const ax = d - Mt * 0.35, ay = y + Mt * 0.94; const D = Math.max(0.5, Math.min(F + Tb - 0.05, Math.hypot(ax, ay)));
    const a1 = Math.atan2(ay, ax) + Math.acos(Math.max(-1, Math.min(1, (F * F + D * D - Tb * Tb) / (2 * F * D))));
    const a2 = -Math.PI + Math.acos(Math.max(-1, Math.min(1, (F * F + Tb * Tb - D * D) / (2 * F * Tb))));
    L.fem.rotation.z = a1 + raise; L.kn.rotation.z = a2 - raise * 0.6; const abs = a1 + raise + a2 - raise * 0.6; L.an.rotation.z = -1.22 - abs; }
  const isA = (x, y, z) => { if (x < 1 || z < 1 || x >= W - 1 || z >= D - 1 || y < 1 || y >= H - 1) return false; const b = world[idx(x, y, z)]; return !b || b === T.WATER || PLANT[b] === 1; };
  function floorY(x, z, y0) { x = Math.floor(x); z = Math.floor(z); let y = Math.floor(y0); if (!isA(x, y, z)) { for (let k = 0; k < 4 && !isA(x, y, z); k++) y++; if (!isA(x, y, z)) return null; }
    for (let k = 0; k < 14; k++) { if (!isA(x, y - 1, z)) return y; y--; } return null; }
  const giants = () => mobs.filter(a => a.giant);
  function roomAt(x, y, z) { for (let dy = 1; dy <= 4; dy++) if (!isA(Math.floor(x), Math.floor(y + dy), Math.floor(z))) return false; return true; }
  function room2(x, y, z) { for (let dy = 1; dy <= 2; dy++) if (!isA(Math.floor(x), Math.floor(y + dy), Math.floor(z))) return false; return true; }
  function newGiant(cv, x, z) { const y = floorY(x, z, cv[1]); if (y == null || !roomAt(x, y, z)) return null; const a = makeGiant();
    Object.assign(a, {kind: 'spider', giant: true, hostile: true, named: true, cave: cv, flee: 0, timer: 0, flash: 0, kbx: 0, kbz: 0, vy: 0, onGround: true, burning: 0, ang: Math.random() * 6.28, walk: 0, state: 'idle', st: 1, biteCd: 0, tgt: null, spd: 0, raise: 0, egg: true});
    a.g.position.set(x, y, z); a.g.rotation.y = a.ang; scene.add(a.g); mobs.push(a); return a; }
  window.__newGiant = newGiant;
  const tmp = new THREE.Vector3();
  function step(a, dt) { const p = a.g.position, cv = a.cave; a.biteCd -= dt; a.st -= dt; if (a.flash > 0) a.flash -= dt;
    const dx = P.x - p.x, dz = P.z - p.z, dP = Math.hypot(dx, dz), near = !dead && dP < 16 && Math.abs(P.y - p.y) < 7;
    // behaviour: twitchy pauses, wander, sudden scuttle bursts, threat pose when you get close, then a lunge
    if (a.mad > 0) a.mad -= dt * (dP > 22 ? 1.6 : 0.12);
    if (a.vic && window.__c110 && __c110.hunt(a, dt)) { }
    else if (a.mad > 0 && !dead && dP >= 7 && dP < 44) { a.state = 'scuttle'; a.st = 0.4; a.tgtAng = Math.atan2(dx, dz); }
    else if (a.flee > 0) { a.flee -= dt; a.state = 'scuttle'; a.tgtAng = Math.atan2(-dx, -dz); }
    else if (near && a.mad > 0 && dP < 7 && a.state !== 'lunge') { if (a.state !== 'threat') { a.state = 'threat'; a.st = 0.9 + Math.random() * 0.8; try { sfx3d('hiss', p, 18); } catch (_) {} } if (a.st <= 0) { a.state = 'lunge'; a.st = 0.7; } a.tgtAng = Math.atan2(dx, dz); }
    else if (a.st <= 0) { const r = Math.random();
      if (a.state === 'lunge') { a.state = 'idle'; a.st = 0.8; }
      else if (near) { a.state = r < 0.25 ? 'scuttle' : r < 0.7 ? 'walk' : 'idle'; a.st = a.state === 'scuttle' ? 0.5 + Math.random() * 0.6 : 0.3 + Math.random() * 0.9; { const ga = window.__c78gpa ? __c78gpa(a) : null; a.tgtAng = ga !== null ? ga + (Math.random() - .5) * 0.3 : Math.atan2(dx, dz) + (Math.random() - .5) * 0.8; } }
      else { a.state = r < 0.3 ? 'idle' : r < 0.96 ? 'walk' : 'scuttle'; a.st = a.state === 'idle' ? 0.6 + Math.random() * 2.5 : 0.6 + Math.random() * 1.8;
        a.tgtAng = dP < 30 && Math.random() < 0.5 ? Math.atan2(dx, dz) + (Math.random() - .5) * 1.2 : a.ang + (Math.random() - .5) * 2.2; } }
    const want = a.state === 'walk' ? 0.75 : a.state === 'scuttle' ? 6.5 : a.state === 'lunge' ? 7.5 : 0;
    a.spd += (want - a.spd) * Math.min(1, dt * (want > a.spd ? 9 : 14));
    if (a.tgtAng !== undefined) { let d = a.tgtAng - a.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); a.ang += d * Math.min(1, dt * (a.state === 'scuttle' || a.state === 'lunge' ? 7 : 3)); }
    a.climbY = undefined; if (a.climbY !== undefined) {   // climbing a wall / up out of a cave: rise first, then step over
      const dyc = a.climbY - p.y; p.y += Math.sign(dyc) * Math.min(Math.abs(dyc), 2.2 * dt); a.rig.rotation.z = 0; if (Math.abs(dyc) < 0.15) { a.climbY = undefined; }
      a.walk += dt * 1.2; animate(a, dt); a.g.rotation.y = a.ang; return; }
    if (a.spd > 0.05) { const nx = p.x + Math.sin(a.ang) * a.spd * dt, nz = p.z + Math.cos(a.ang) * a.spd * dt;
      const inW = nx > 3 && nz > 3 && nx < W - 3 && nz < D - 3; let fy = inW ? floorY(nx, nz, p.y + 1.5) : null;
      if (fy != null && Math.abs(fy - p.y) < 2.2 && room2(nx, fy, nz)) { p.x = nx; p.z = nz; p.y += (fy - p.y) * Math.min(1, dt * 8); a.stuckT = 0; }
      else { // a wall or a big step: look up the wall for a ledge to climb to (spiders climb), else turn away
        let up = null; if (false) { const fx = Math.floor(p.x + Math.sin(a.ang) * 1.2), fz = Math.floor(p.z + Math.cos(a.ang) * 1.2); for (let y = Math.floor(p.y) + 1; y < Math.floor(p.y) + 16 && y < H - 3; y++) if (isA(fx, y, fz) && !isA(fx, y - 1, fz) && isA(fx, y + 1, fz)) { up = y; break; } }
        if (up != null && up > p.y + 0.5 && isA(Math.floor(p.x), Math.min(H - 2, up + 1), Math.floor(p.z))) { a.climbY = up; }
        else if (up != null && up > p.y + 0.5) { a.climbY = up; }   // squeeze up through overhangs too (passes through gracefully)
        else { a.stuckT = (a.stuckT || 0) + dt; a.tgtAng = a.ang + Math.PI * (0.5 + Math.random()); a.state = 'walk'; a.st = 1.2;
          if (a.stuckT > 6) { const fy2 = floorY(p.x, p.z, p.y + 8); if (fy2 != null) p.y = fy2; a.stuckT = 0; } } } }
    a.walk += dt * a.spd;
    a.g.rotation.y = a.ang;
    // bite (survival-balanced: 4 hearts-halves per hit, cooldown)
    if (!dead && a.mad > 0 && !a.vic && dP < 3.4 * (a.g.scale.x || 1) && Math.abs(P.y - p.y) < 3 * (a.g.scale.x || 1) && a.biteCd <= 0 && (a.state === 'lunge' || a.state === 'threat')) { a.biteCd = 1.6; hurt(4, 'Bitten by a giant huntsman.'); try { shake(0.3, 0.04); } catch (_) {} a.state = 'idle'; a.st = 0.9; }
    animate(a, dt); }
  function animate(a, dt) { const tNow = performance.now() / 1000, threat = a.state === 'threat' || a.state === 'lunge';
    a.raise += ((threat ? 1 : 0) - a.raise) * Math.min(1, dt * 6);
    const bodyH = 1.7 + Math.sin(tNow * 1.3) * 0.04 + a.raise * 0.5; a.rig.position.y = bodyH; a.rig.rotation.x = -a.raise * 0.28 + (a.spd > 3 ? 0.05 : 0);
    const cyc = a.walk / 1.9;   // gait cycles per distance
    for (const L of a.gLegs) { const ph = (cyc + L.phase) % 1, sw = ph < 0.5, u = sw ? ph / 0.5 : (ph - 0.5) / 0.5;
      const reach = 3.6 + (L.k === 0 ? 0.6 : L.k === 3 ? 0.4 : 0), stride = a.spd > 0.05 ? 0.55 : 0;
      const fwdSwing = sw ? (-1 + 2 * u) * stride : (1 - 2 * u) * stride; const lift = sw && a.spd > 0.05 ? Math.sin(u * Math.PI) * (a.spd > 3 ? 0.9 : 0.6) : 0;
      // twitch: idle legs flick now and then
      const tw = a.state === 'idle' && Math.sin(tNow * 7 + L.k * 3 + L.side) > 0.985 ? 0.35 : 0;
      L.yawG.rotation.y = L.baseYaw + fwdSwing * -L.side * (L.side > 0 ? 1 : -1) * 0.45;
      const front = L.k < 2 ? a.raise : 0;
      solveLeg(L, reach - front * 0.8, -(a.rig.position.y + L.hip.position.y) + lift + tw, front * 0.9); }
    for (let i = 0; i < 2; i++) { const pp = a.palps[i]; pp.rotation.x = -0.6 + Math.sin(tNow * (threat ? 11 : 4) + i * 1.7) * (threat ? 0.35 : 0.18); pp.rotation.y = (i ? -1 : 1) * 0.15; pp.userData.tip.rotation.x = 0.9 + Math.sin(tNow * 6 + i) * 0.2; }
    for (let i = 0; i < 2; i++) a.fang[i].rotation.z = (i ? -1 : 1) * (threat ? 0.25 + Math.sin(tNow * 15) * 0.1 : 0.05);
    if (a.mats) for (const m of a.mats) if (m.emissive) m.emissive.setHex(a.flash > 0 ? 0x661000 : 0); }
  // keep the big ones out of the normal mob mover (so the block collision never jams them)
  const um = updateMobs; updateMobs = function (dt) { const gs = []; for (let i = mobs.length - 1; i >= 0; i--) if (mobs[i].giant) { gs.push(mobs[i]); mobs.splice(i, 1); }
    try { return um.apply(this, arguments); } finally { for (const g of gs) mobs.push(g); for (const g of gs) { try { if (Math.hypot(g.g.position.x - P.x, g.g.position.z - P.z) > 64 || DIM.cur) { removeMob(g); continue; } step(g, dt); } catch (e) { window.__gsErr = String(e && e.stack || e); } } } };
  // the small spiders are gone: only giants, and only in the big open deep caves
  const sm = spawnMob; spawnMob = function (kind) { if (kind === 'spider' && !window.__giantOK) return null; return sm.apply(this, arguments); };
  function trySpawn(force) { if (!started || paused || DIM.cur) return; for (let i = mobs.length - 1; i >= 0; i--) if (mobs[i].kind === 'spider' && !mobs[i].giant) removeMob(mobs[i]);
    if (giants().length >= 3) return; for (const cv of window.__deepCaves || []) { const d = Math.hypot(P.x - cv[0], P.z - cv[2]); if (d > cv[3] + 24 || P.y > cv[1] + 18) continue;
      if (!force && Math.random() > 0.55) return;
      for (let t = 0; t < 20; t++) { const ang = Math.random() * 6.28, rr = Math.random() * (cv[3] - 4); const x = cv[0] + Math.cos(ang) * rr, z = cv[2] + Math.sin(ang) * rr; if (Math.hypot(x - P.x, z - P.z) < 9 && !force) continue; if (newGiant(cv, x, z)) return; } } }
  window.__giantSpawn = trySpawn;
  try { const oc = openChest; openChest = function () { try { for (const [, c] of chests) if (c && c.slots) for (let i = 0; i < c.slots.length; i++) if (c.slots[i] && c.slots[i][0] === IT.PAINTING) c.slots[i] = null; } catch (_) {} return oc.apply(this, arguments); }; } catch (_) {}
  // v0.9.58: giant spiders now come from the c73 spawner
;try{__X['giant']=Object.assign(__X['giant']||{},{animate:__g(()=>animate),floorY:__g(()=>floorY),hairTex:__g(()=>hairTex),makeGiant:__g(()=>makeGiant),mats:__g(()=>mats),newGiant:__g(()=>newGiant),room2:__g(()=>room2),roomAt:__g(()=>roomAt),solveLeg:__g(()=>solveLeg),step:__g(()=>step),trySpawn:__g(()=>trySpawn),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})();
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['nspider'] = function(__S, __X, __g){ with(__S){ 
(function c104spider() {;try{__X['nspider']=Object.assign(__X['nspider']||{},{makeNightSpider:__g(()=>makeNightSpider),spawnAt:__g(()=>spawnAt),step:__g(()=>step),trySpawn:__g(()=>trySpawn)})}catch(_e){};
  const U = window.__c104s = {spawned: 0, bites: 0, leaps: 0, killed: 0};
  // ---- string ----
  const SID = 400; if (!NAMES[SID]) {
    IT.STRING = SID; NAMES[SID] = 'String';
    ICONS[SID] = drawIcon(g => { g.strokeStyle = '#3b3b3b'; g.lineWidth = 5; const path = () => { g.beginPath(); g.moveTo(-20, 18); g.bezierCurveTo(-30, -6, 2, -4, -4, -18); g.bezierCurveTo(-8, -30, 22, -24, 14, -6); g.bezierCurveTo(8, 8, 30, 10, 22, 22); g.stroke(); };
      path(); g.strokeStyle = '#f1efe8'; g.lineWidth = 2.6; path(); });
    if (typeof CREATIVE_ALL !== 'undefined') CREATIVE_ALL.push(SID);
    RECIPES.push(rc('Wool', '4 String', T.WOOL, 1, [[SID, 4]])); }
  // ---- the model ----
  function makeNightSpider() {
    const g = new THREE.Group(), rig = new THREE.Group(); g.add(rig);
    const body = new THREE.MeshLambertMaterial({color: 0x2b2420}), dark = new THREE.MeshLambertMaterial({color: 0x17120f}), eye = new THREE.MeshBasicMaterial({color: 0xff1a10});
    const box = (w, h, d, m, x, y, z, p) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); (p || rig).add(b); return b; };
    box(0.42, 0.34, 0.42, body, 0, 0.42, 0.12);                     // thorax
    const head = new THREE.Group(); head.position.set(0, 0.46, 0.42); rig.add(head);
    box(0.5, 0.42, 0.4, dark, 0, 0, 0.12, head);                     // head
    box(0.1, 0.08, 0.02, eye, -0.11, 0.06, 0.33, head); box(0.1, 0.08, 0.02, eye, 0.11, 0.06, 0.33, head);
    for (const [x, y] of [[-0.19, 0.12], [0.19, 0.12], [-0.05, 0.15], [0.05, 0.15], [-0.17, -0.02], [0.17, -0.02]]) box(0.05, 0.05, 0.02, eye, x, y, 0.33, head);
    box(0.06, 0.12, 0.06, dark, -0.07, -0.2, 0.3, head); box(0.06, 0.12, 0.06, dark, 0.07, -0.2, 0.3, head);   // fangs
    const abd = box(0.78, 0.6, 0.86, body, 0, 0.55, -0.48); box(0.3, 0.04, 0.4, new THREE.MeshLambertMaterial({color: 0x5a1a12}), 0, 0.31, 0, abd);
    const legs = [], Z = [0.3, 0.17, 0.04, -0.09], SPREAD = [0.75, 0.25, -0.2, -0.65];
    for (let k = 0; k < 4; k++) for (const s of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(s * 0.2, 0.44, Z[k]); rig.add(hip);
      const yaw = new THREE.Group(); yaw.rotation.y = s > 0 ? -SPREAD[k] : Math.PI + SPREAD[k]; hip.add(yaw);   // leg plane points along local +x
      const up = new THREE.Group(); up.rotation.z = 0.7; yaw.add(up); box(0.62, 0.08, 0.08, body, 0.31, 0, 0, up);
      const kn = new THREE.Group(); kn.position.x = 0.62; kn.rotation.z = -1.95; up.add(kn); box(0.78, 0.07, 0.07, dark, 0.39, 0, 0, kn);
      legs.push({yaw, up, kn, s, k, y0: yaw.rotation.y, ph: ((k + (s > 0 ? 1 : 0)) % 2) * Math.PI}); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return {g, rig, head, nsLegs: legs, legs: [], arms: [], mats: [body, dark], speed: 6.2, hp: 5, hitY: 0.45, hitR: 0.8, tall: 1, hostile: true};
  }
  const roomy = (x, y, z) => { if (solid(x, y + 2, z)) return false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = 0; c <= 1; c++) if (solid(x + a, y + c, z + b)) return false; return true; };
  const near = (x, y, z, r, id) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) if (getB(x + a, y + b, z + c) === id) return true; return false; };
  U.spawnAt = (...q) => spawnAt(...q);
  function spawnAt(x, y, z, cave) { const m = makeNightSpider();
    const a = Object.assign(m, {kind: 'nspider', cave: !!cave, flee: 0, timer: 0, flash: 0, kbx: 0, kbz: 0, vy: 0, onGround: true, burning: 0, ang: Math.random() * 6.28, yawVis: 0, walk: 0, biteCd: 0, leapCd: 1, sndT: 2 + Math.random() * 4, aggro: 0, climb: false, climbK: 0});
    a.gs = 3; a.g.scale.setScalar(a.gs); a.hitR = 0.8 * a.gs * 0.9; a.hitY = 0.45 * a.gs; a.tall = 2;   // v0.9.91: giant (body ~2.5 blocks wide), squeezes through 2-high gaps
    a.yawVis = a.ang; a.g.position.set(x + 0.5, y, z + 0.5); a.g.rotation.y = a.ang; scene.add(a.g); mobs.push(a); U.spawned++; return a; }
  U.spawnAt = spawnAt;
  const all = () => mobs.filter(a => a.kind === 'nspider');
  let spT = 0;
  function trySpawn(dt) { spT -= dt; if (spT > 0) return; spT = 4;
    if (!started || paused || dead || DIM.cur || (MODE && MODE.name === 'creative')) return;
    const L = all(); const under = caveK > 0.45;
    if (false && !under && isNight && L.length + (typeof countKind === 'function' ? countKind('spider') : 0) < 1 && Math.random() < 0.55) {
      for (let t = 0; t < 12; t++) { const an = Math.random() * 6.283, r = 16 + Math.random() * 14, x = Math.floor(P.x + Math.sin(an) * r), z = Math.floor(P.z + Math.cos(an) * r);
        if (x < 3 || z < 3 || x > W - 4 || z > D - 4) continue; const y = solidTop(x, z) + 1; const b = getB(x, y - 1, z);
        if (y <= SEA || b === T.WATER || b === T.LAVA || getB(x, y, z) || getB(x, y + 1, z) || Math.abs(y - P.y) > 12 || !roomy(x, y, z) || near(x, y, z, 4, T.TORCH)) continue;
        spawnAt(x, y, z, false); break; } }
    else if (under && L.length + (typeof countKind === 'function' ? countKind('spider') : 0) < 1 && Math.random() < 0.35) {
      for (let t = 0; t < 20; t++) { const an = Math.random() * 6.283, r = 10 + Math.random() * 12, x = Math.floor(P.x + Math.sin(an) * r), z = Math.floor(P.z + Math.cos(an) * r), y = Math.floor(P.y) + ((Math.random() * 13) | 0) - 6;
        if (x < 3 || z < 3 || x > W - 4 || z > D - 4 || y < 2) continue;
        if (getB(x, y, z) || getB(x, y + 1, z) || !solid(x, y - 1, z) || y > solidTop(x, z) - 4 || !roomy(x, y, z) || near(x, y, z, 5, T.TORCH)) continue;
        spawnAt(x, y, z, true); break; } } }
  function step(a, dt) { const p = a.g.position; a.biteCd -= dt; a.leapCd -= dt; if (a.flash > 0) a.flash -= dt;
    const G = a.gs || 1, dP = Math.hypot(P.x - p.x, P.z - p.z);
    if (a.vic && !(a.vic.g && mobs.indexOf(a.vic) >= 0 && a.vic.hp > 0 && (a.vicT -= dt) > 0)) a.vic = null;
    // v1.0.0: hostile to every other mob nearby (still neutral to you unless you hit it)
    if (!a.vic && !(a.aggro > 0) && !a.slam && (a.preyT = (a.preyT || 0) - dt) <= 0) { a.preyT = 0.6; let best = null, bd = 14;
      for (const m of mobs) { if (m === a || !m.g || m.kind === 'nspider' || m.kind === 'spider' || m.kind === 'treeman' || m.kind === 'dragon' || m.boss || m.tamed || m.mounted || (window.__v1248 && __v1248.isFriendly(m)) || (window.__v1248 && __v1248.isFriendly(m)) || (window.__v1248 && __v1248.isFriendly(m)) || (window.__v1248 && __v1248.isFriendly(m)) || !(m.hp > 0) || m.grabbed) continue;
        const q = m.g.position, dd = Math.hypot(q.x - p.x, q.z - p.z); if (dd < bd && Math.abs(q.y - p.y) < 5) { bd = dd; best = m; } }
      if (best) { a.vic = best; a.vicT = 20; a.prey = true; } }
    const tg = a.vic ? a.vic.g.position : P, dx = tg.x - p.x, dz = tg.z - p.z, dy = tg.y - p.y, d = Math.hypot(dx, dz);
    if (dP > 56 || p.y < -4 || (!a.cave && !isNight && dP > 24 && !a.vic) || DIM.cur) { removeMob(a); const i = mobs.indexOf(a); if (i >= 0) mobs.splice(i, 1); return; }
    // v0.9.91: NEUTRAL - only goes for you after you hit it (until you get well away), or for a skeleton that shot it
    const hunt = !a.slam && (a.vic ? Math.abs(dy) < 10 : !dead && a.aggro > 0 && d < 34 && Math.abs(dy) < 10);
    a.aggro = Math.max(0, a.aggro - dt * (dP > 24 ? 3 : 1));
    let spd = 0;
    if (hunt) { let ang = Math.atan2(dx, dz); if (d > 3) { try { const pa = pathAngle(a, tg.x, tg.z); if (pa !== null) ang = pa; } catch (_) {} } a.ang = ang; spd = d > 0.8 * G ? a.speed * (a.vic ? 1.15 : 1) : 0;
      if (a.onGround && a.leapCd <= 0 && d > 2 * G * 0.6 && d < 4.8 * G * 0.6 && Math.abs(dy) < 2.5) { a.leapCd = 2.2 + Math.random(); a.vy = 6.2; a.onGround = false; a.kbx = dx / d * 7.5; a.kbz = dz / d * 7.5; sfx3d('hiss', p, 14); U.leaps++; }
      if (a.vic && d < 1.0 * G && Math.abs(dy) < 2.5 && a.vic.kind === 'skeleton' && window.__c110) { __c110.grab(a, a.vic); spd = 0; }
      else if (a.vic && d < 0.95 * G && Math.abs(dy) < 2.5) { spd = 0; if (a.biteCd <= 0) { a.biteCd = 0.8; a.fang = 0.35; try { damageMob(a.vic, 3, false); const v = a.vic; if (v.kbx !== undefined) { v.kbx += dx / (d || 1) * 4; v.kbz += dz / (d || 1) * 4; } } catch (_) {} try { sfx3d('hiss', p, 16); } catch (_) {} U.preyBites = (U.preyBites || 0) + 1; } }
      else if (!a.vic && d < 1.0 * G && Math.abs(dy) < 1.5 * G * 0.6 && a.biteCd <= 0) { a.biteCd = 1.0; hurt(2, 'A spider got you.'); knockPlayer(dx / (d || 1), dz / (d || 1), 3, 2); U.bites++; } }
    else { a.timer -= dt; if (a.timer <= 0) { a.timer = 1 + Math.random() * 2.5; a.moving = Math.random() < 0.6; a.ang += (Math.random() - .5) * 2.5; } spd = a.moving ? 2.4 : 0; }
    a.yawVis = turnToward(a.yawVis, a.ang, dt * 9); a.g.rotation.y = a.yawVis;
    let r = true; if (spd) { const hd = a.yawVis, mx = Math.sin(hd) * spd * dt, mz = Math.cos(hd) * spd * dt;
      const mv1 = (x, z) => { const og = a.onGround; a.onGround = false; let q = moveMob(a, x, z); a.onGround = og;
        if (q === 'step' && og) { const y0 = p.y; p.y = Math.floor(p.y + 0.05) + 1; a.vy = 0; q = moveMob(a, x, z); if (q !== true) p.y = y0; else a.stepped = (a.stepped || 0) + 1; }
        return q === true; };
      r = mv1(mx, mz) || (Math.abs(mx) > Math.abs(mz) ? (mv1(mx, 0) || mv1(0, mz)) : (mv1(0, mz) || mv1(mx, 0)));
      if (!r && !hunt && !(a.blockCd > 0)) { a.ang += (Math.random() < .5 ? 1 : -1) * Math.PI * (0.5 + Math.random() * 0.4); a.timer = 1.5; a.blockCd = 1.0; }
      // stuck for a moment: scuttle sideways, then hop
      const mvd = Math.hypot(p.x - (a.lx || 0), p.z - (a.lz || 0)); a.lx = p.x; a.lz = p.z; a.stuck = mvd < spd * dt * 0.2 ? (a.stuck || 0) + dt : 0;
      if (a.stuck > 0.5 && !a.climb) { a.stuck = 0; a.sideT = 0.8; a.sideS = Math.random() < .5 ? 1 : -1; if (a.onGround && Math.random() < 0.5) { a.vy = 6; a.onGround = false; } }
      if (a.sideT > 0) { a.sideT -= dt; const sa = a.yawVis + a.sideS * 1.4; mv1(Math.sin(sa) * spd * dt, Math.cos(sa) * spd * dt); } }
    if (a.blockCd > 0) a.blockCd -= dt;
    // walls: walk straight up them
    const fx = Math.floor(p.x + Math.sin(a.yawVis) * 0.75 * G * 0.6), fz = Math.floor(p.z + Math.cos(a.yawVis) * 0.75 * G * 0.6);
    if (spd && solid(fx, Math.floor(p.y + 0.3), fz) && !solid(Math.floor(p.x), Math.floor(p.y + 1.1), Math.floor(p.z)) && (r === false || a.climb)) { a.climb = true; a.vy = 3.2; a.onGround = false; }
    else if (a.climb) { a.climb = false; if (!solid(fx, Math.floor(p.y + 0.1), fz)) { moveMob(a, Math.sin(a.yawVis) * 0.4, Math.cos(a.yawVis) * 0.4); a.vy = Math.max(a.vy, 2); } }
    mobPhysics(a, dt);
    a.sndT -= dt; if (a.sndT <= 0) { a.sndT = 4 + Math.random() * 6; if (dP < 20) sfx3d('hiss', p, 14); }
    // animation: alternating leg sets, body bob, climbing tilt, red flash when hit
    const mv = spd > 0 || !a.onGround; a.walk += dt * (mv ? (spd > 3 ? 20 : 11) : 0);
    a.climbK += ((a.climb ? 1 : 0) - a.climbK) * Math.min(1, dt * 10); a.rig.rotation.x = -a.climbK * 1.35;
    if (a.sy === undefined || Math.abs(a.sy - p.y) > 2.5) a.sy = p.y; a.sy += (p.y - a.sy) * Math.min(1, dt * 9); a.rig.position.y = a.climbK * 0.35 + (a.sy - p.y) / G;
    a.tw = (a.tw || 0) - dt; if (a.tw < 0) { a.tw = 0.15 + Math.random() * 0.9; a.twL = Math.random() * 8 | 0; a.twA = (Math.random() - .5) * 0.5; }
    // v1.0.0: quick wave gait, front legs feeling the air, random twitches when still
    a.nsLegs.forEach((L, j) => { const ph = a.walk * 1.35 + L.k * 0.8 + (L.s > 0 ? Math.PI : 0), sw = mv ? Math.sin(ph) * 0.5 : 0, lift = mv ? Math.pow(Math.max(0, Math.cos(ph)), 2) * 0.55 : 0;
      const feel = L.k === 0 ? 0.35 + Math.sin(a.walk * 0.7 + L.s) * 0.25 : 0, twc = !mv && a.twL === j ? a.twA : 0;
      L.yaw.rotation.y = L.y0 + sw * L.s + twc * L.s; L.up.rotation.z = 0.7 + lift + feel + (a.onGround ? 0 : 0.3) + Math.abs(twc); L.kn.rotation.z = -1.95 - lift * 0.8 + feel * 0.6; });
    if (a.fang > 0) a.fang -= dt; if (a.fangs) { const o = (a.fang > 0 ? 0.6 : 0.12 + Math.sin(performance.now() / 90) * 0.1); a.fangs.forEach((f, i) => f.rotation.z = (i ? -1 : 1) * o); }
    a.head.rotation.x = (hunt && d < 3 * G) || a.slam ? -0.25 : 0;
    const f = a.flash > 0 ? 1 : 0; for (const m of a.mats) if (m.emissive) m.emissive.setRGB(0.6 * f, 0, 0); }
  const um = updateMobs; updateMobs = function (dt) { const sp = []; for (let i = mobs.length - 1; i >= 0; i--) if (mobs[i].kind === 'nspider') { sp.push(mobs[i]); mobs.splice(i, 1); }
    try { return um.apply(this, arguments); } finally { for (const a of sp) mobs.push(a); if (!paused) { for (const a of sp) { try { step(a, dt); } catch (e) { if (!U.err) U.err = String(e && e.stack || e); } } try { trySpawn(dt); } catch (e) { if (!U.err) U.err = String(e && e.stack || e); } } } };
  const dmO = damageMob; damageMob = function (a, dmg, byPlayer) { if (a && a.kind === 'nspider' && byPlayer) { a.aggro = 20; a.vic = null; } return dmO.apply(this, arguments); };
  const km = killMob; killMob = function (a) { if (a && a.kind === 'nspider') { const p = a.g.position; burst(p.x, p.y + 0.4, p.z, 0x2a1f1a, 14); const n = Math.random() < 0.5 ? 2 : 1; dropItem(SID, n, p.x, p.y + 0.4, p.z, (Math.random() - .5) * 2.5, 3.5, (Math.random() - .5) * 2.5, 0.4);
      U.killed++; removeMob(a); const i = mobs.indexOf(a); if (i >= 0) mobs.splice(i, 1); return; } return km.apply(this, arguments); };
  // new world / load: clear any left over
  const ew = enterWorld; enterWorld = function () { for (let i = mobs.length - 1; i >= 0; i--) if (mobs[i].kind === 'nspider') { try { removeMob(mobs[i]); } catch (_) {} mobs.splice(i, 1); } return ew.apply(this, arguments); };
;try{__X['nspider']=Object.assign(__X['nspider']||{},{makeNightSpider:__g(()=>makeNightSpider),spawnAt:__g(()=>spawnAt),step:__g(()=>step),trySpawn:__g(()=>trySpawn),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})();
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['pighd'] = function(__S, __X, __g){ with(__S){ 
(function () {;try{__X['pighd']=Object.assign(__X['pighd']||{},{addCell:__g(()=>addCell),addToOld:__g(()=>addToOld),blobs:__g(()=>blobs),clusters:__g(()=>clusters),delCell:__g(()=>delCell),isoTile:__g(()=>isoTile),makePigHD:__g(()=>makePigHD),nearCluster:__g(()=>nearCluster),paintMud:__g(()=>paintMud),paintMudCoat:__g(()=>paintMudCoat),paintSheen:__g(()=>paintSheen),paintSkin:__g(()=>paintSkin),paintSnout:__g(()=>paintSnout),paintTuft:__g(()=>paintTuft),pass:__g(()=>pass),photoTex:__g(()=>photoTex),pigSay:__g(()=>pigSay),placePools:__g(()=>placePools),regTex:__g(()=>regTex),rimSpot:__g(()=>rimSpot),scanAll:__g(()=>scanAll),tickPig:__g(()=>tickPig)})}catch(_e){};
  const U = window.__c118 = {err: null, cells: new Set(), clusters: [], made: {}};
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };
  const rng = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const PH = !!touchMode; const MP = T.MUD, MUDON = false; /* v1.0.1: pig patches are plain ground mud (no wet mud block any more) */
  const inB = (x, y, z) => x >= 0 && z >= 0 && x < W && z < D && y >= 0 && y < H;
  const at = (x, y, z) => inB(x, y, z) ? world[idx(x, y, z)] : 0;
  // ---------------- textures ----------------
  function blobs(g, S, R, n, cols, r0, r1, a0, a1) { for (let i = 0; i < n; i++) { const x = R() * S, y = R() * S, r = r0 + R() * (r1 - r0), col = cols[Math.floor(R() * cols.length)], a = a0 + R() * (a1 - a0);
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const X = x + ox, Y = y + oy; if (X < -r || Y < -r || X > S + r || Y > S + r) continue;
      const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(X - r, Y - r, 2 * r, 2 * r); } } g.globalAlpha = 1; }
  function paintMud(side) { const S = 256, c = cv(S), g = c.getContext('2d'), R = rng(side ? 9917 : 5531);
    g.fillStyle = '#26180f'; g.fillRect(0, 0, S, S);
    blobs(g, S, R, 420, ['#170e08', '#3a2618', '#43301f', '#22160d', '#4a3423', '#2e1f14'], 4, 26, 0.25, 0.6);
    // shallow standing water in the dips: dark and smooth with a pale rim
    for (let i = 0; i < (side ? 3 : 14); i++) { const x = R() * S, y = R() * S, rx = 10 + R() * 26, ry = 6 + R() * 16, an = R() * 3;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { g.save(); g.translate(x + ox, y + oy); g.rotate(an); g.fillStyle = 'rgba(22,14,9,.55)'; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,236,210,.16)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, -1, rx * 0.92, ry * 0.85, 0, 3.6, 5.9); g.stroke(); g.restore(); } }
    // wet glossy highlights
    for (let i = 0; i < 70; i++) { const x = R() * S, y = R() * S, rx = 3 + R() * 10, ry = 1 + R() * 3; for (const ox of [-S, 0, S]) { const q = g.createRadialGradient(x + ox, y, 0, x + ox, y, rx); q.addColorStop(0, 'rgba(255,244,228,' + (0.2 + R() * 0.3).toFixed(2) + ')'); q.addColorStop(1, 'rgba(255,244,228,0)');
      g.save(); g.translate(x + ox, y); g.scale(1, ry / rx); g.rotate(-0.4 + R() * 0.3); g.translate(-(x + ox), -y); g.fillStyle = q; g.fillRect(x + ox - rx, y - rx, 2 * rx, 2 * rx); g.restore(); } }
    for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,246,232,' + (0.2 + R() * 0.3).toFixed(2) + ')'; g.beginPath(); g.ellipse(R() * S, R() * S, 0.8 + R() * 1.6, 0.5 + R() * 0.7, -0.4, 0, 7); g.fill(); }
    // bubbles
    for (let i = 0; i < (side ? 4 : 16); i++) { const x = 8 + R() * (S - 16), y = 8 + R() * (S - 16), r = 1.5 + R() * 3.5; g.strokeStyle = 'rgba(18,10,5,.7)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      g.fillStyle = 'rgba(255,245,230,.5)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, Math.max(0.6, r * 0.3), 0, 7); g.fill(); }
    // a few pebbles and bits of straw
    for (let i = 0; i < 6; i++) { g.fillStyle = R() < .5 ? 'rgba(120,105,90,.4)' : 'rgba(150,130,70,.4)'; g.fillRect(R() * S, R() * S, 1 + R() * 2.5, 1 + R() * 1.5); }
    if (side) { const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(10,6,3,.45)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); }
    return c; }
  function paintSheen() { const S = 256, c = cv(S), g = c.getContext('2d'), R = rng(313); g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
    blobs(g, S, R, 40, ['#fff4e4', '#d8e4ff'], 6, 22, 0.15, 0.4);
    g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = R() * S, y = R() * S, l = 10 + R() * 40; g.strokeStyle = 'rgba(255,248,236,' + (0.15 + R() * 0.35).toFixed(2) + ')'; g.lineWidth = 1 + R() * 2.5;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - 4 + R() * 8, x + l, y + R() * 4 - 2); g.stroke(); }
    return c; }
  const mudC = paintMud(false), mudS = paintMud(true), sheenC = paintSheen(); U.made.mud = mudC; U.made.sheen = sheenC;
  function regTex(key, c) { const t = new THREE.Texture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = TEXANISO; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    texCache[key] = t; texImg[key] = c; const s = cv(1), sg = s.getContext('2d'); sg.drawImage(c, 0, 0, 1, 1); const d = sg.getImageData(0, 0, 1, 1).data; AVG[key] = (d[0] << 16) | (d[1] << 8) | d[2]; }
  regTex('wetmud', mudC); regTex('wetmud_side', mudS);
  if (MUDON) { FACES[MP] = ['wetmud_side', 'wetmud_side', 'wetmud', 'wetmud_side', 'wetmud_side', 'wetmud_side']; BLOCK_MATS[MP] = FACES[MP].map(mat);
  NAMES[MP] = 'Wet mud'; ICON_KEY[MP] = 'wetmud'; HARD[MP] = 0.6; MC_HARD[MP] = 0.5; REQ[MP] = 0; SHOVEL_ON.add(MP); PLACEABLE.add(MP); ORDER.push(MP);
  if (typeof CREATIVE_ALL !== 'undefined') CREATIVE_ALL.push(MP);
  SMELT[MP] = SMELT[T.MUD]; ENT[MP] = 1; }
  const df = dropsFor; dropsFor = function (b) { if (MUDON && b === MP) return [[MP, 1]]; return df.apply(this, arguments); };
  // tile
  function isoTile(top, side, front) { const c = cv(128), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; const cx = 64, s = 54, h = 30;
    g.save(); g.setTransform(s / 256, h / 256, -s / 256, h / 256, cx, 6); g.drawImage(top, 0, 0); g.restore();
    g.save(); g.setTransform(s / 256, h / 256, 0, 62 / 256, cx - s, 6 + h); g.drawImage(front, 0, 0); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, 256, 256); g.restore();
    g.save(); g.setTransform(s / 256, -h / 256, 0, 62 / 256, cx, 6 + 2 * h); g.drawImage(side, 0, 0); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, 256, 256); g.restore();
    return c.toDataURL(); }
  const st = document.createElement('style'); st.id = 'c118css'; document.head.appendChild(st);
  st.textContent = 'body .ic-wetmud{background-image:url(' + isoTile(mudC, mudS, mudS) + ') !important}';
  function pass() { for (const [key, c] of [['wetmud', mudC], ['wetmud_side', mudS]]) { const ts = new Set([texCache[key]]);
      try { if (matCache[key] && matCache[key].map) ts.add(matCache[key].map); } catch (_) {}
      texImg[key] = c; for (const t of ts) if (t && t.image !== c) { t.image = c; t.needsUpdate = true; } }
    if (typeof chunkST !== 'undefined' && chunkST && chunkST[MP] !== 1 && MUDON) chunkST[MP] = 1; }
  pass(); setInterval(() => { try { pass(); } catch (e) { U.err = 'pass ' + e.message; } }, 400);

  // ---------------- the sunken mud surface (drawn per chunk, 0.8 high) ----------------
  const ctex = c => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = TEXANISO; if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const mudTop = ctex(mudC), mudSide = ctex(mudS), sheenT = ctex(sheenC);
  const MTOP = new THREE.MeshPhongMaterial({map: mudTop, color: 0xcfc2b8, specular: 0x9a8a78, shininess: 95}), MSIDE = new THREE.MeshLambertMaterial({map: mudSide});
  const SHEEN = new THREE.MeshBasicMaterial({map: sheenT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.45});
  const MUDH = 0.8, mudGeo = new THREE.BoxGeometry(1, MUDH, 1).translate(0.5, MUDH / 2, 0.5), sheenGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, MUDH + 0.004, 0.5);
  const MMATS = [MSIDE, MSIDE, MTOP, MSIDE, MSIDE, MSIDE];
  const chunkCells = new Map(); U.chunkCells = chunkCells;
  const cid = (x, z) => Math.floor(x / CH) * 64 + Math.floor(z / CH);
  function addCell(k) { if (U.cells.has(k)) return; if (!MUDON) { const ab = world[k + D]; if (ab && PLANT[ab] !== 1) return; } U.cells.add(k); const z = k % D, t = (k - z) / D, y = t % H, x = (t - y) / H; const id = cid(x, z); let a = chunkCells.get(id); if (!a) chunkCells.set(id, a = []); a.push(k); U.cdirty = 1; }
  function delCell(k) { if (!U.cells.delete(k)) return; const z = k % D, t = (k - z) / D, y = t % H, x = (t - y) / H; const a = chunkCells.get(cid(x, z)); if (a) { const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); } U.cdirty = 1; }
  const m4 = new THREE.Matrix4();
  const bc = buildChunk; buildChunk = function (cx, cz) {
    if (typeof chunkST !== 'undefined' && chunkST && chunkST[MP] !== 1 && MUDON) chunkST[MP] = 1;
    const r = bc.apply(this, arguments);
    try { const a = chunkCells.get(cx * 64 + cz), grp = chunkObjs.get(cx * 64 + cz); if (MUDON && a && a.length && grp) {
      const ox = grp.position.x, oy = grp.position.y, oz = grp.position.z, live = a.filter(k => world[k] === MP);
      if (live.length) { const im = new THREE.InstancedMesh(mudGeo, MMATS, live.length), sm = new THREE.InstancedMesh(sheenGeo, SHEEN, live.length);
        live.forEach((k, i) => { const z = k % D, t = (k - z) / D, y = t % H, x = (t - y) / H; m4.makeTranslation(x - ox, y - oy, z - oz); im.setMatrixAt(i, m4); sm.setMatrixAt(i, m4); });
        im.instanceMatrix.needsUpdate = true; sm.instanceMatrix.needsUpdate = true; im.frustumCulled = sm.frustumCulled = false; im.userData.c118 = sm.userData.c118 = 1; im.receiveShadow = true; sm.renderOrder = 4;
        grp.add(im); if (!PH || live.length < 400) grp.add(sm); } } } catch (e) { U.err = 'mesh ' + e.message; }
    return r; };
  // keep the cell list in step with edits
  const sb = setB; setB = function (x, y, z, v) { const k = inB(x, y, z) ? idx(x, y, z) : -1; const r = sb.apply(this, arguments);
    try { if (k >= 0) { if (world[k] === MP) addCell(k); else if (U.cells.has(k)) delCell(k); } } catch (_) {} return r; };
  function scanAll() { U.cells.clear(); chunkCells.clear(); let i = world.indexOf(MP); while (i >= 0) { addCell(i); i = world.indexOf(MP, i + 1); } U.wref = world; U.scanN = U.cells.size;
    for (const id of chunkCells.keys()) { const cx = Math.floor(id / 64), cz = id % 64; markDirty(cx * CH + 1, cz * CH + 1); } }
  function clusters() { const seen = new Set(), out = [];
    for (const k of U.cells) { if (seen.has(k)) continue; const q = [k], cells = []; seen.add(k);
      while (q.length) { const c = q.pop(); cells.push(c); const z = c % D, t = (c - z) / D, y = t % H, x = (t - y) / H;
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!inB(x + dx, y, z + dz)) continue; const n = idx(x + dx, y, z + dz); if (!seen.has(n) && U.cells.has(n)) { seen.add(n); q.push(n); } } }
      let sx = 0, sz = 0, y0 = 0; const xz = cells.map(c => { const z = c % D, t = (c - z) / D, y = t % H, x = (t - y) / H; sx += x; sz += z; y0 = y; return [x, y, z]; });
      const cx = sx / cells.length + 0.5, cz = sz / cells.length + 0.5; let rad = 0; for (const p of xz) rad = Math.max(rad, Math.hypot(p[0] + .5 - cx, p[2] + .5 - cz));
      out.push({x: cx, z: cz, y: y0, r: rad, cells: xz}); }
    U.clusters = out; U.cdirty = 0; return out; }
  U.scanAll = scanAll; U.placePools = (n, safe) => placePools(n, safe); U.clustersFn = clusters;

  // ---------------- worldgen: a handful of irregular pools in low flat grassland ----------------
  function placePools(maxN, safe) { const __Lpools = window.__glenLoad; let __st = (__Lpools && __Lpools._pools && __Lpools._pools.maxN === maxN) ? __Lpools._pools : {tries: 0, made: [], changed: [], maxN: maxN}; const R = Math.random, made = __st.made, cx0 = W >> 1, cz0 = D >> 1, changed = __st.changed;
    for (; __st.tries < 6000 && made.length < maxN; __st.tries++) {
      try { if (__Lpools && __Lpools.pulse) __Lpools.pulse('pools', __st.tries, 6000, 'Planting the glens…', 86, 88); } catch (e) { if (__Lpools && __Lpools.isYield && __Lpools.isYield(e)) { __Lpools._pools = __st; throw e; } throw e; }
      const a = R() * 6.283, rr = Math.sqrt(R()) * Math.min(W, D) * 0.42, x = Math.floor(cx0 + Math.sin(a) * rr), z = Math.floor(cz0 + Math.cos(a) * rr);
      if (x < 16 || z < 16 || x >= W - 16 || z >= D - 16) continue;
      if (made.some(m => Math.hypot(m[0] - x, m[1] - z) < 70)) continue;
      const h = groundTop(x, z); if (h < SEA + 1 || h > SEA + 9 || world[idx(x, h, z)] !== T.GRASS) continue;
      const rad = 2.4 + R() * 3.4, ext = Math.ceil(rad * 1.45) + 1;
      const p1 = R() * 6.28, p2 = R() * 6.28, p3 = R() * 6.28, ox = (R() - .5) * 1.2, oz = (R() - .5) * 1.2; let tot = 0; const ok = [];
      const clear = (X, Z) => { for (let y = h + 1; y <= h + 3; y++) { const b = world[idx(X, y, Z)]; if (b !== T.AIR && !(y === h + 1 && PLANT[b] === 1)) return false; } return true; };
      for (let dx = -ext; dx <= ext; dx++) for (let dz = -ext; dz <= ext; dz++) { const d = Math.hypot(dx + ox, dz + oz), th = Math.atan2(dz + oz, dx + ox);
        const lim = rad * (1 + 0.24 * Math.sin(2 * th + p1) + 0.15 * Math.sin(3 * th + p2) + 0.08 * Math.sin(5 * th + p3)); if (d > lim) continue; tot++;
        const X = x + dx, Z = z + dz; if (world[idx(X, h, Z)] === T.GRASS && clear(X, Z) && (!safe || safe(X, h, Z))) ok.push(X * 4096 + Z); }
      if (tot < 14 || ok.length < tot * 0.75) continue;
      // every mud cell needs firm ground on all four sides at the same level (no spilling over an edge)
      let set = new Set(ok); for (let pass = 0; pass < 4; pass++) for (const k of [...set]) { const X = Math.floor(k / 4096), Z = k % 4096;
        for (const [ax, az] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = X + ax, nz = Z + az; if (set.has(nx * 4096 + nz)) continue; const nb = world[idx(nx, h, nz)];
          if (!nb || nb === T.WATER || nb === T.LAVA || PLANT[nb] === 1 || LEAFY[nb] || LOGGY[nb] || nb === MP) { set.delete(k); break; } } }
      if (set.size < 12) continue;
      let lower = 0; for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283, X = Math.round(x + Math.sin(an) * (ext + 6)), Z = Math.round(z + Math.cos(an) * (ext + 6)); if (groundTop(X, Z) < h - 1) lower++; }
      if (lower > 4) continue;
      let n = 0;
      for (const k of set) { const X = Math.floor(k / 4096), Z = k % 4096; world[idx(X, h, Z)] = MP; n++; changed.push([X, Z]);
        const ab = world[idx(X, h + 1, Z)]; if (ab && PLANT[ab] === 1) world[idx(X, h + 1, Z)] = T.AIR;
        const be = world[idx(X, h - 1, Z)]; if (be === T.AIR || be === T.WATER) world[idx(X, h - 1, Z)] = T.DIRT; }
      if (n >= 12) made.push([x, z, h, n]); }
    if (window.__glenLoad) __glenLoad._pools = null; U.placed = made; return changed; }
  const gen = generate; generate = function () {if (window.__glenLoad && __glenLoad.skipPost && __glenLoad.skipPost(25)) return gen.apply(this, arguments);  const r = gen.apply(this, arguments);
    try { U.flag = 1; if (genVer >= GEN9 && !cityGen && !DIM.cur && W >= 400 && D >= 400) { (window.__glenLoad && __glenLoad.coop) ? __glenLoad.coop("pools", "Planting the glens…", 88, function(){ return (window.__glenLoad && __glenLoad.live ? ((__glenLoad._deferPools = 1), []) : placePools(7, null)); }) : (window.__glenLoad && __glenLoad.live ? ((__glenLoad._deferPools = 1), []) : placePools(7, null)); U.genMade = (U.placed || []).length; } } catch (e) { if (window.__glenLoad && __glenLoad.isYield && __glenLoad.isYield(e)) throw e; U.err = 'gen ' + (e && e.stack || e); } { if (window.__glenLoad && __glenLoad.markPost) __glenLoad.markPost(25); return r; } };
  const ew = enterWorld; enterWorld = function (save) { try { U.flag = save ? +!!(save.c118 && save.c118.pools) : 1; U.needAdd = !!save && !U.flag; U.wref = null; } catch (_) {} return ew.apply(this, arguments); };
  const ser = serialize; serialize = function () { const d = ser.apply(this, arguments); try { if (!DIM.cur && U.flag) d.c118 = {pools: 1}; } catch (_) {} return d; };
  function addToOld() { // older saves: a few pools once, on untouched grass well away from anything built
    const grid = new Set(); for (const k of placedSet) { const z = k % D, t = (k - z) / D, y = t % H, x = (t - y) / H; grid.add((x >> 3) * 4096 + (z >> 3)); }
    const safe = (x, y, z) => { if (Math.hypot(x - P.x, z - P.z) < 14) return false; const gx = x >> 3, gz = z >> 3; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (grid.has((gx + a) * 4096 + gz + b)) return false; return true; };
    const ch = placePools(6, safe); for (const [x, z] of ch) markDirty(x, z); U.oldMade = (U.placed || []).length; U.flag = 1; }
  setInterval(() => { try { if (!started || typeof world === 'undefined' || !world) return;
      if (U.wref !== world) { if (U.needAdd && !DIM.cur && genVer >= GEN9 && !cityGen && W >= 400) { U.needAdd = false; addToOld(); } else if (!DIM.cur) U.needAdd = false; scanAll(); clusters(); }
      else if (U.cdirty) clusters(); } catch (e) { U.err = 'tick ' + (e && e.stack || e); } }, 1000);

  // ---------------- the player in the mud: sink 0.2, wade slowly, squelch and splash ----------------
  let noMud = false;
  const so = solid; solid = function (x, y, z) { if (MUDON && noMud && y >= 0 && y < H && x >= 0 && z >= 0 && x < W && z < D && world[idx(x, y, z)] === MP) return false; return so.apply(this, arguments); };
  const co = collides; collides = function (x, y, z) { noMud = true; let r; try { r = co.apply(this, arguments); } finally { noMud = false; } if (r) return true;
    for (let by = Math.floor(y + 0.01); by <= Math.floor(y + HEIGHT - 0.01); by++) for (const dx of [-R, R]) for (const dz of [-R, R]) { const bx = Math.floor(x + dx), bz = Math.floor(z + dz);
      if (MUDON && inB(bx, by, bz) && world[idx(bx, by, bz)] === MP && y < by + MUDH && y + HEIGHT > by) return true; }
    return false; };
  const inMud = () => { if (!MUDON) return false; const x = Math.floor(P.x), z = Math.floor(P.z); return at(x, Math.floor(P.y + 0.05), z) === MP || at(x, Math.floor(P.y - 0.05), z) === MP; };
  U.inMud = inMud; let mStep = 0, wasG = true;
  const mudBurst = (x, y, z, n, s) => { burst(x, y, z, 0x3b2816, n, s); if (Math.random() < .5) burst(x, y, z, 0x5a4030, Math.ceil(n / 2), s * 0.8); };
  const up = updatePlayer; updatePlayer = function (dt, mx, mz) { const m = !MODE.fly && inMud(); U.slow = m;
    if (m) { mx *= 0.38; mz *= 0.38; }
    const r = up.call(this, dt, mx, mz);
    try { const m2 = !MODE.fly && inMud();
      if (m2 && P.onGround) { mStep += r || 0; if (mStep > 0.9) { mStep = 0; sfx('squelch', 0.55); mudBurst(P.x, P.y + 0.05, P.z, 5, 0.45); } }
      if (m2 && P.onGround && !wasG) { sfx('squelch', 0.9); mudBurst(P.x, P.y + 0.1, P.z, 10, 0.7); }
      wasG = P.onGround; } catch (_) {}
    return r; };
  // ---------------- sounds ----------------
  const ps = playSound; playSound = function (kind, vol, pan, m) {
    if (kind !== 'squelch' && kind !== 'oink' && kind !== 'snort' && kind !== 'oink2') { if (kind === 'step' && inMud()) return; return ps.apply(this, arguments); }
    if (!AC || vol <= 0.001) return; const t = AC.currentTime, out = outNode(vol, pan || 0);
    if (kind === 'squelch') { noiseHit(t, 0.16, 'lowpass', 900, out, 0.6, 1.2, 180); osc('sine', 190 + Math.random() * 40, 60, t + 0.02, 0.13, out, 0.3); osc('sine', 380 + Math.random() * 200, 900, t + 0.09, 0.05, out, 0.09); return; }
    if (kind === 'snort') { for (let i = 0; i < 2; i++) { noiseHit(t + i * 0.15, 0.11, 'bandpass', 520 + Math.random() * 120, out, 0.55, 2.4, 300); osc('sawtooth', 95, 70, t + i * 0.15, 0.1, out, 0.08); } return; }
    const n = kind === 'oink2' ? 2 : 1;
    for (let i = 0; i < n; i++) { const t0 = t + i * 0.28, f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420 + Math.random() * 90; f.Q.value = 1.6; f.connect(out);
      osc('sawtooth', 120 + Math.random() * 20, 78, t0, 0.26, f, 0.7); osc('square', 62 + Math.random() * 8, 44, t0, 0.26, f, 0.22); noiseHit(t0, 0.12, 'bandpass', 1100, out, 0.12, 3); }
  };

  // ---------------- HD pig model (drawn in code, after the reference) ----------------
  function paintSkin(seed, wr) { const Sx = 512, Sy = 256, c = cv(Sx, Sy), g = c.getContext('2d'), R = rng(seed);
    const gr = g.createLinearGradient(0, 0, 0, Sy); gr.addColorStop(0, '#ecb3a3'); gr.addColorStop(0.6, '#e6a594'); gr.addColorStop(1, '#dc9684'); g.fillStyle = gr; g.fillRect(0, 0, Sx, Sy);
    const blot = (n, r0, r1, col, a0, a1) => { for (let i = 0; i < n; i++) { const x = R() * Sx, y = R() * Sy, r = r0 + R() * (r1 - r0); for (const ox of [-Sx, 0, Sx]) { const X = x + ox; if (X < -r || X > Sx + r) continue;
      const q = g.createRadialGradient(X, y, 0, X, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a0 + R() * (a1 - a0); g.fillStyle = q; g.beginPath(); g.ellipse(X, y, r * (0.7 + R() * 0.6), r, R() * 3, 0, 7); g.fill(); } } g.globalAlpha = 1; };
    blot(40, 18, 60, '#cf5a56', 0.18, 0.4); blot(110, 4, 16, '#c94a48', 0.2, 0.5); blot(26, 10, 34, '#f8d8cc', 0.1, 0.25);
    for (let i = 0; i < 2600; i++) { g.fillStyle = 'rgba(170,96,88,' + (0.12 + R() * 0.2).toFixed(2) + ')'; g.fillRect(R() * Sx, R() * Sy, 1, 1); }   // pores
    g.lineCap = 'round'; for (let i = 0; i < 3800; i++) { const x = R() * Sx, y = R() * Sy, l = 2 + R() * 5, an = 1.57 + (R() - .5) * 0.9, dk = R() < .18;   // fine bristles
      g.strokeStyle = dk ? 'rgba(140,92,80,.3)' : 'rgba(255,250,242,.42)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); g.stroke(); }
    if (wr) for (let i = 0; i < 12; i++) { const y = 10 + i * (Sy - 20) / 11 + (R() - .5) * 8; g.beginPath(); for (let x = 0; x <= Sx; x += 8) g.lineTo(x, y + Math.sin(x * 0.03 + i) * 3); g.strokeStyle = 'rgba(160,80,76,.5)'; g.lineWidth = 2; g.stroke();
      g.beginPath(); for (let x = 0; x <= Sx; x += 8) g.lineTo(x, y - 2.5 + Math.sin(x * 0.03 + i) * 3); g.strokeStyle = 'rgba(255,236,226,.35)'; g.lineWidth = 1.4; g.stroke(); }
    return c; }
  function paintSnout() { const S = 256, c = cv(S), g = c.getContext('2d'), R = rng(77);
    const q = g.createRadialGradient(128, 118, 10, 128, 128, 140); q.addColorStop(0, '#f8bdb2'); q.addColorStop(0.75, '#eea398'); q.addColorStop(1, '#d4867e'); g.fillStyle = q; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(190,100,96,' + (0.15 + R() * 0.25).toFixed(2) + ')'; g.beginPath(); g.arc(R() * S, R() * S, 0.6 + R() * 1.2, 0, 7); g.fill(); }
    for (const [x, rot] of [[84, 0.28], [172, -0.28]]) { g.save(); g.translate(x, 132); g.rotate(rot);
      g.fillStyle = 'rgba(200,110,104,.7)'; g.beginPath(); g.ellipse(0, 0, 36, 50, 0, 0, 7); g.fill();
      const n = g.createRadialGradient(4, 4, 2, 0, 0, 40); n.addColorStop(0, '#1a0606'); n.addColorStop(0.6, '#3a1212'); n.addColorStop(1, '#7a3430'); g.fillStyle = n; g.beginPath(); g.ellipse(0, 0, 27, 41, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(255,225,215,.5)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 31, 45, 0, 3.6, 5.6); g.stroke(); g.restore(); }
    g.strokeStyle = 'rgba(170,80,76,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 60); g.quadraticCurveTo(124, 128, 128, 200); g.stroke();
    for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(255,248,240,.55)'; g.beginPath(); g.ellipse(40 + R() * 176, 30 + R() * 50, 2 + R() * 4, 1 + R() * 2, -0.3, 0, 7); g.fill(); }   // wet shine on top
    return c; }
  function paintTuft() { const S = 128, c = cv(S), g = c.getContext('2d'), R = rng(41); g.fillStyle = '#2a1f1a'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 2200; i++) { const x = R() * S, y = R() * S, l = 1 + R() * 3; g.strokeStyle = R() < .5 ? 'rgba(90,72,60,.7)' : 'rgba(12,8,6,.7)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 2, y - l); g.stroke(); }
    return c; }
  function paintMudCoat() { const Sx = 512, Sy = 256, c = cv(Sx, Sy), g = c.getContext('2d'), R = rng(2024);
    g.fillStyle = '#4a3322'; g.beginPath(); g.moveTo(0, Sy); for (let x = 0; x <= Sx; x += 4) g.lineTo(x, 104 + Math.sin(x * 0.037) * 10 + Math.sin(x * 0.11 + 1) * 6 + (R() - .5) * 8); g.lineTo(Sx, Sy); g.closePath(); g.fill();
    for (let i = 0; i < 80; i++) { const x = R() * Sx, y = 72 + R() * 50, r = 2 + R() * 9; g.beginPath(); g.ellipse(x, y, r, r * (0.6 + R() * 0.5), R() * 3, 0, 7); g.fill(); }   // splats above the line
    for (let i = 0; i < 40; i++) { const x = R() * Sx, y0 = 112 + R() * 20; g.fillRect(x, y0 - 10 - R() * 25, 2 + R() * 3, 30); }
    for (let i = 0; i < 300; i++) { const x = R() * Sx, y = 140 + R() * 116; g.fillStyle = R() < .5 ? 'rgba(30,20,12,.5)' : 'rgba(110,80,55,.45)'; g.beginPath(); g.arc(x, y, 1 + R() * 5, 0, 7); g.fill(); }
    for (let i = 0; i < 160; i++) { const x = R() * Sx, y = 130 + R() * 120; g.fillStyle = 'rgba(255,240,220,' + (0.12 + R() * 0.3).toFixed(2) + ')'; g.beginPath(); g.ellipse(x, y, 1 + R() * 3, 0.5 + R(), -0.4, 0, 7); g.fill(); }
    return c; }
  const ptex = c => { const t = new THREE.CanvasTexture(c); t.anisotropy = TEXANISO; if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const TX = {skin: ptex(paintSkin(811, false)), wr: ptex(paintSkin(812, true)), snout: ptex(paintSnout()), tuft: ptex(paintTuft()), coat: ptex(paintMudCoat())};
  TX.wr.wrapS = TX.wr.wrapT = THREE.RepeatWrapping; TX.wr.repeat.set(2, 1);
  const GE = {body: new THREE.SphereGeometry(0.5, PH ? 20 : 32, PH ? 14 : 22), head: new THREE.SphereGeometry(0.5, PH ? 18 : 28, PH ? 12 : 20), small: new THREE.SphereGeometry(0.5, 12, 8),
    roll: new THREE.TorusGeometry(1, 0.17, 8, PH ? 18 : 28), arc: new THREE.TorusGeometry(1, 0.14, 6, 16, Math.PI), snout: new THREE.CylinderGeometry(0.19, 0.2, 0.16, PH ? 18 : 28, 1).rotateX(Math.PI / 2),
    disc: new THREE.CircleGeometry(0.19, PH ? 18 : 28), leg: new THREE.CylinderGeometry(0.05, 0.04, 0.22, 10).translate(0, -0.11, 0), hoof: new THREE.CylinderGeometry(0.043, 0.05, 0.05, 10).translate(0, -0.245, 0),
    ear: new THREE.ConeGeometry(0.09, 0.17, 12), tuft: new THREE.SphereGeometry(0.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), tail: new THREE.TorusGeometry(0.045, 0.014, 6, 14, Math.PI * 1.6)};
  // v1.0.0: the pig wears the user's reference photo as its skin (placeholder): body skin, face with eyes, the snout
  const PIGPH = {head: 'studio/tex/pigph_head.jpg', skin: 'studio/tex/pigph_skin.jpg', snout: 'studio/tex/pigph_snout.jpg'};
  let PT = null;
  function photoTex() { if (PT) return PT; const ld = new THREE.TextureLoader(), mk = (k, rep) => { const t = ld.load(PIGPH[k]); if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
    const hg = GE.head.clone(), pos = hg.attributes.position, uv = hg.attributes.uv;
    for (let i = 0; i < pos.count; i++) { const X = pos.getX(i) * 0.56, Y = pos.getY(i) * 0.52, z = pos.getZ(i);
      if (z > -0.12) { const px = 347 + X * 597, py = 256 - (Y - 0.075) * 597; uv.setXY(i, Math.min(1, Math.max(0, (px - 150) / 400)), 1 - Math.min(1, Math.max(0, (py - 100) / 400)) * 0.5); }
      else uv.setXY(i, 0.5 + X * 1.2, Math.min(0.49, Math.max(0.01, 0.25 + Y * 0.9))); }
    uv.needsUpdate = true;
    PT = {head: mk('head'), skin: mk('skin', [3, 2]), wr: mk('skin', [1, 1]), snout: mk('snout'), hg}; return PT; }
  U.photo = 1;
  function makePigHD() {
    const g = new THREE.Group(), rig = new THREE.Group(); g.add(rig);
    const L = o => new THREE.MeshLambertMaterial(o);
    const skin = L({map: TX.skin}), wr = L({map: TX.wr, color: 0xead0c8}), legM = L({map: TX.skin}), snoutF = new THREE.MeshPhongMaterial({map: TX.snout, shininess: 35, specular: 0x403030}),
      snoutS = new THREE.MeshPhongMaterial({color: 0xeea89e, shininess: 25, specular: 0x302020}), eyeM = new THREE.MeshPhongMaterial({color: 0x150c0a, shininess: 90, specular: 0x777777}),
      tuftM = L({map: TX.tuft}), hoofM = L({color: 0x6a5450}), earIn = L({color: 0xdd8f88}), coat = L({map: TX.coat, transparent: true, opacity: 0, depthWrite: false});
    const mesh = (geo, m, x, y, z, sx, sy, sz, par) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); (par || rig).add(o); return o; };
    // round, pear-shaped body: a big barrel with a heavy low belly
    const body = mesh(GE.body, skin, 0, 0.6, -0.06, 0.78, 0.72, 1.02), belly = mesh(GE.body, skin, 0, 0.5, 0.02, 0.86, 0.6, 0.86);
    const coats = [mesh(GE.body, coat, 0, 0.6, -0.06, 0.795, 0.735, 1.035), mesh(GE.body, coat.clone(), 0, 0.5, 0.02, 0.875, 0.615, 0.875)];
    coats.forEach(o => { o.visible = false; o.renderOrder = 2; });
    // skin rolls round the neck
    mesh(GE.roll, wr, 0, 0.66, 0.3, 0.27, 0.25, 0.3); mesh(GE.roll, wr, 0, 0.64, 0.37, 0.26, 0.24, 0.28); mesh(GE.roll, wr, 0, 0.6, 0.43, 0.24, 0.21, 0.26);
    const head = new THREE.Group(); head.position.set(0, 0.68, 0.42); rig.add(head);
    mesh(GE.head, skin, 0, 0, 0.08, 0.56, 0.52, 0.5, head);
    mesh(GE.small, wr, -0.16, -0.13, 0.13, 0.26, 0.24, 0.26, head); mesh(GE.small, wr, 0.16, -0.13, 0.13, 0.26, 0.24, 0.26, head);   // fat jowls
    mesh(GE.small, wr, 0, -0.19, 0.1, 0.34, 0.16, 0.3, head);   // double chin
    // face wrinkles above the snout
    mesh(GE.arc, wr, 0, -0.03, 0.31, 0.2, 0.15, 0.2, head); mesh(GE.arc, wr, 0, 0.03, 0.29, 0.23, 0.17, 0.22, head);
    const snout = new THREE.Group(); snout.position.set(0, -0.07, 0.36); head.add(snout);
    mesh(GE.snout, snoutS, 0, 0, 0, 1.3, 0.92, 1, snout); const disc = mesh(GE.disc, snoutF, 0, 0, 0.081, 1.3 * 0.95, 0.92 * 0.95, 1, snout);
    const lip = mesh(GE.small, snoutS, 0, -0.17, -0.02, 0.24, 0.05, 0.12, snout); lip.material = L({color: 0xc77e76});
    // small eyes tucked under heavy lids
    for (const s of [-1, 1]) { mesh(GE.small, eyeM, s * 0.155, 0.075, 0.262, 0.056, 0.05, 0.04, head); mesh(GE.small, wr, s * 0.155, 0.105, 0.258, 0.1, 0.05, 0.07, head);
      const e = mesh(GE.ear, skin, s * 0.2, 0.23, 0.0, 1, 1, 0.4, head); e.rotation.set(-0.35, 0, -s * 0.55); mesh(GE.ear, earIn, s * 0.2, 0.225, 0.012, 0.75, 0.75, 0.25, head).rotation.set(-0.35, 0, -s * 0.55); }
    // short dark buzz-cut tuft on top of the head
    mesh(GE.tuft, tuftM, 0, 0.215, 0.05, 0.22, 0.07, 0.2, head);
    const legs = [[-0.2, 0.26], [0.2, 0.26], [0.2, -0.3], [-0.2, -0.3]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 0.27, z); rig.add(p); p.add(new THREE.Mesh(GE.leg, legM)); p.add(new THREE.Mesh(GE.hoof, hoofM)); return p; });
    const tail = mesh(GE.tail, wr, 0, 0.7, -0.57, 1, 1, 1); tail.rotation.y = Math.PI / 2;
    try { const ph = photoTex(); skin.map = ph.skin; skin.needsUpdate = true; wr.map = ph.wr; wr.color.setHex(0xffffff); wr.needsUpdate = true; snoutF.map = ph.snout; snoutF.needsUpdate = true; snoutS.color.setHex(0xe9a99b);
      const hm = head.children.find(o => o.isMesh && o.geometry === GE.head); if (hm) { hm.geometry = ph.hg; hm.material = L({map: ph.head}); }
      head.children.forEach(o => { if (o.isMesh && (o.material === eyeM || (o.geometry === GE.small && Math.abs(o.position.y - 0.105) < 0.01))) o.visible = false; });
      legM.color.setHex(0xf0c0b4); } catch (e) { U.err = 'photo ' + e; }
    return {g, legs, arms: [], rig, mats: [skin, wr, legM, snoutF, snoutS, tuftM, earIn], head, tail, speed: 1.0, hp: 5, hitY: 0.55, hitR: 0.7, tall: 1, coatA: coats[0], coatB: coats[1], c118: {snout, disc, coats, coat, legM, body}};
  }
  makePig = makePigHD; U.makePig = makePigHD;

  // ---------------- spawning: only at the mud pools ----------------
  function nearCluster(x, z, max) { let best = null, bd = max; for (const c of U.clusters) { const d = Math.hypot(c.x - x, c.z - z); if (d < bd) { bd = d; best = c; } } return best; }
  function rimSpot(c) { for (let i = 0; i < 40; i++) { const an = Math.random() * 6.283, r = c.r + 1 + Math.random() * 3, x = Math.floor(c.x + Math.sin(an) * r), z = Math.floor(c.z + Math.cos(an) * r);
      for (const y of [c.y, c.y + 1, c.y - 1]) if (inB(x, y + 2, z) && solid(x, y, z) && !solid(x, y + 1, z) && !solid(x, y + 2, z) && at(x, y + 1, z) !== T.WATER && at(x, y, z) !== T.WATER) return [x + 0.5, y + 1, z + 0.5, x, z]; }
    return null; }
  const smp = spawnMob; spawnMob = function (kind) {
    if (kind !== 'pig') return smp.apply(this, arguments);
    if (window.__eggSpot) { const a = smp.apply(this, arguments); try { if (a) { const c = nearCluster(a.g.position.x, a.g.position.z, 40); a.p8 = {home: c ? [c.x, c.z] : null, st: 'roam', t: 0, r: 0, side: 1, mud: 0, next: 4 + Math.random() * 6, tw: 1, twT: 0, snd: 2, sink: 0}; } } catch (_) {} return a; }
    if (U.cdirty) clusters();
    const cand = U.clusters.filter(c => { const d = Math.hypot(c.x - P.x, c.z - P.z); if (c.cells.length < 6 || d < 10 || d > 70) return false; let n = 0; for (const m of mobs) if (m.kind === 'pig' && Math.hypot(m.g.position.x - c.x, m.g.position.z - c.z) < 16) n++; return n < 3; });
    if (!cand.length) return null;
    const c = cand[Math.floor(Math.random() * cand.length)]; let have = 0; for (const m of mobs) if (m.kind === 'pig' && Math.hypot(m.g.position.x - c.x, m.g.position.z - c.z) < 16) have++;
    let first = null; const used = new Set();
    for (let n = have; n < 3; n++) { let cell = null; for (let t = 0; t < 12 && !cell; t++) { const q = c.cells[Math.floor(Math.random() * c.cells.length)], k = q[0] * 4096 + q[2]; if (!used.has(k) && !solid(q[0], q[1] + 1, q[2])) { used.add(k); cell = q; } } if (!cell) break;
      window.__eggSpot = [cell[0] + 0.5, cell[1] + 1, cell[2] + 0.5, cell[0], cell[2]]; let a = null; try { a = smp.call(this, 'pig'); } finally { window.__eggSpot = null; }
      if (!a) break; const sd = Math.random() < .5 ? 1 : -1; a.ang = a.yawVis = Math.random() * 6.283; a.p8 = {home: [c.x, c.z], st: 'roam', t: 0, r: 0, side: sd, mud: 0, next: 2 + Math.random() * 6, tw: 1, twT: 0, snd: 8 + Math.random() * 17, sink: 0, dur: 0, wig: 0}; U.lying = (U.lying || 0) + 1; if (!first) first = a; }
    return first; };
  U.spawnAt = c => { const s = rimSpot(c); if (!s) return null; window.__eggSpot = s; try { const a = smp.call(window, 'pig'); if (a) a.p8 = {home: [c.x, c.z], st: 'roam', t: 0, r: 0, side: 1, mud: 0, next: 1, tw: 1, twT: 0, snd: 2, sink: 0}; return a; } finally { window.__eggSpot = null; } };

  // ---------------- pig behaviour: wander by the pool, wade in, lie down and roll in the mud ----------------
  const CEN = 0.55, MUDC = new THREE.Color(0x6a4a34), WHITE = new THREE.Color(0xffffff);
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function pigSay(a, k, v) { try { sfx3d(k, a.g.position, 16); } catch (_) {} }
  function tickPig(a, dt) { const S = a.p8 || (a.p8 = {home: null, st: 'roam', t: 0, r: 0, side: 1, mud: 0, next: 6, tw: 1, twT: 0, snd: 2, sink: 0}), V = a.c118; if (!V) return;
    const pos = a.g.position, bx = Math.floor(pos.x), bz = Math.floor(pos.z), onMud = at(bx, Math.floor(pos.y - 0.5), bz) === MP;
    a.wallow = 0; S.t += dt; S.snd -= dt;
    if (!S.home) { const c = nearCluster(pos.x, pos.z, 30); if (c) S.home = [c.x, c.z]; }
    const lying = S.st === 'down' || S.st === 'lie' || S.st === 'roll';
    if (a.flee > 0 && (lying || S.st === 'goMud')) { if (lying) { S.st = 'up'; S.t = 0; S.upFast = 1; } else S.st = 'roam'; S.next = 15 + Math.random() * 20; }
    if (S.st === 'roam') { a.speed = 1.0; S.next -= dt;
      if (S.home && !(a.flee > 0)) { const dh = Math.hypot(pos.x - S.home[0], pos.z - S.home[1]);
        if (a.goal && Math.hypot(a.goal[0] - S.home[0], a.goal[1] - S.home[1]) > 6) { const an = Math.random() * 6.283, r = 1 + Math.random() * 4; a.goal = [S.home[0] + Math.sin(an) * r, S.home[1] + Math.cos(an) * r]; a.path = null; }
        if (dh > 7 && !a.moving) { a.goal = [S.home[0], S.home[1]]; a.moving = true; a.timer = 8; a.path = null; } }
      if (S.next <= 0 && !(a.flee > 0)) { const c = S.home && nearCluster(S.home[0], S.home[1], 3);
        if (onMud && Math.random() < 0.3) { S.st = 'down'; S.t = 0; S.side = Math.random() < .5 ? 1 : -1; pigSay(a, 'snort'); }
        else if (c) { const p = c.cells[Math.floor(Math.random() * c.cells.length)]; a.goal = [p[0] + 0.5, p[2] + 0.5]; a.moving = true; a.timer = 12; a.path = null; S.st = 'goMud'; S.t = 0; }
        else S.next = 8; } }
    else if (S.st === 'goMud') { a.speed = 1.0;
      if (onMud && (S.t > 1.2 || !a.moving)) { S.st = 'down'; S.t = 0; S.side = Math.random() < .5 ? 1 : -1; a.moving = false; a.goal = null; pigSay(a, 'snort'); mudBurst(pos.x, pos.y + 0.1, pos.z, 6, 0.5); }
      else if (S.t > 14 || (!a.moving && S.t > 0.5)) { S.st = 'roam'; S.next = 5 + Math.random() * 6; } }
    if (S.st === 'down' || S.st === 'lie' || S.st === 'roll') { a.moving = false; a.goal = null; a.timer = 5; a.speed = 0; }
    // body roll angle
    const tgt = S.side * 1.45;
    if (S.st === 'down') { S.r = tgt * ease(S.t / 0.9); if (S.t >= 0.9) { S.st = 'lie'; S.t = 0; S.dur = 3 + Math.random() * 2; S.rolled = 0; S.wig = 1 + Math.random() * 2; mudBurst(pos.x, pos.y + 0.15, pos.z, 10, 0.7); try { sfx3d('squelch', pos, 12); } catch (_) {} } }
    else if (S.st === 'lie') { S.r = tgt; S.wig -= dt; S.mud = Math.min(1, S.mud + dt * 0.5);
      if (S.wig < 0) { S.wigT = 0.9; S.wig = 2 + Math.random() * 3; if (Math.random() < .5) mudBurst(pos.x, pos.y + 0.2, pos.z, 4, 0.5); }
      if (S.snd < 0 && Math.random() < dt * 0.5) { S.snd = 2.5; pigSay(a, Math.random() < .45 ? 'snort' : Math.random() < .5 ? 'oink2' : 'oink'); }
      if (S.t > 0.8 && !S.rolled) { S.rolled = 1; S.st = 'roll'; S.t = 0; S.r0 = S.r; S.rp = S.r; S.nr = 1; pigSay(a, 'oink'); }
      if (S.t > S.dur || !onMud) { S.st = 'up'; S.t = 0; S.upFast = 0; } }
    else if (S.st === 'roll') { // v1.0.0: rolls over and over like a barrel, travelling through the mud
      const RT = 1.05, n = S.nr || 1, k = ease(S.t / (RT * n)); S.r = S.r0 + S.side * 6.283 * n * k;
      const dr = S.r - S.rp; S.rp = S.r; const yw = a.yawVis !== undefined ? a.yawVis : a.ang || 0, st = -dr * 0.42, nx = pos.x + Math.cos(yw) * st, nz = pos.z - Math.sin(yw) * st;
      if (at(Math.floor(nx), Math.floor(pos.y - 0.5), Math.floor(nz)) === MP && !solid(Math.floor(nx), Math.floor(pos.y + 0.3), Math.floor(nz))) { pos.x = nx; pos.z = nz; } else S.side = -S.side;
      const hk = Math.floor(S.t / (RT * 0.5)); if (hk !== S.hk) { S.hk = hk; mudBurst(pos.x, pos.y + 0.2, pos.z, 7, 0.7); if (hk % 2) try { sfx3d('squelch', pos, 12); } catch (_) {} }
      if (S.t >= RT * n) { S.r = S.r0; S.st = 'lie'; S.t = 0; S.dur = 1.2 + Math.random(); S.hk = -1; } }
    else if (S.st === 'up') { if (S.t < dt * 1.5) S.r0 = Math.atan2(Math.sin(S.r), Math.cos(S.r)); const d = S.upFast ? 0.3 : 0.8, k = ease(S.t / d); S.r = S.r0 * (1 - k);
      if (S.t >= d) { S.st = 'roam'; S.r = 0; S.next = 45 + Math.random() * 45; a.timer = 0.5; if (!S.upFast) { pigSay(a, 'oink'); mudBurst(pos.x, pos.y + 0.2, pos.z, 6, 0.6); } } }
    if (S.st === 'roam' || S.st === 'goMud') { if (onMud) S.mud = Math.min(1, S.mud + dt * 0.15); else S.mud = Math.max(0, S.mud - dt / 10); }
    // wiggle
    let wig = 0; if (S.wigT > 0) { S.wigT -= dt; wig = Math.sin(S.wigT * 24) * 0.09 * Math.min(1, S.wigT * 3); }
    const r = S.r + wig, R2 = a.rig;
    S.sink += ((onMud && MUDON ? -0.17 : 0) - S.sink) * Math.min(1, dt * 6);
    const f = Math.min(1, Math.abs(Math.sin(r)) + Math.max(0, -Math.cos(r))), ty = CEN - (CEN - 0.34) * f;
    R2.rotation.z = r; R2.position.x = CEN * Math.sin(r); R2.position.y = ty - CEN * Math.cos(r) + S.sink;
    if (Math.abs(r) > 0.05 || S.st !== 'roam') { const lk = S.st === 'lie' || S.st === 'roll'; a.legs.forEach((l, i) => { l.rotation.x = lk ? Math.sin(S.t * (S.wigT > 0 ? 16 : 2.2) + i * 1.7) * (S.wigT > 0 ? 0.55 : 0.12) : l.rotation.x * 0.8; l.rotation.z = lk ? (i % 2 ? 0.25 : -0.25) : 0; });
      if (a.head) a.head.rotation.x = lk ? Math.sin(S.t * 1.3) * 0.12 : 0; } else a.legs.forEach(l => { l.rotation.z = 0; });
    // snout twitch
    S.tw -= dt; if (S.tw < 0) { S.tw = 1 + Math.random() * 3; S.twT = 0.35; }
    if (S.twT > 0) { S.twT -= dt; const p = Math.sin((0.35 - S.twT) / 0.35 * Math.PI * 3) * Math.min(1, S.twT * 8); V.snout.scale.set(1 + 0.05 * p, 1 - 0.09 * Math.abs(p), 1); V.snout.position.y = -0.07 + 0.012 * p; } else { V.snout.scale.set(1, 1, 1); V.snout.position.y = -0.07; }
    // mud on the body
    const mu = S.mud; for (const o of V.coats) { o.visible = mu > 0.02; const m = o.material; if (!m.transparent) { m.transparent = true; m.depthWrite = false; m.needsUpdate = true; } m.opacity = Math.min(0.96, mu * 1.1); }
    for (const l of a.legs) { const m = l.children[0] && l.children[0].material; if (m && m.color) m.color.copy(WHITE).lerp(MUDC, mu * 0.85); }
    if (a.tail) a.tail.rotation.z = Math.sin(S.t * (S.st === 'lie' ? 9 : 3)) * 0.4;
  }

  // ---------------- jetpack: only a second press while airborne (double jump) starts the boost ----------------
  (function () { const J = U.jet = {armed: false, prev: false, air: 0};
    const up2 = updatePlayer; updatePlayer = function (dt, mx, mz) {
      const wear = IT.JETPACK && armour[4] === IT.JETPACK && !(MODE.fly && flying);
      if (!wear) { J.armed = false; J.prev = false; return up2.apply(this, arguments); }
      const hold = !!(jumpHeld || jumpHeldPad || keys.Space);
      if (P.onGround || swimming) { J.armed = false; J.air = 0; } else J.air += dt;
      if (hold && !J.prev && !P.onGround && !swimming && J.air > 0.04) J.armed = true;
      if (!hold) J.armed = false;
      J.prev = hold;
      if (J.armed || swimming) return up2.apply(this, arguments);
      const a = jumpHeld, b = jumpHeldPad, c = keys.Space; jumpHeld = false; jumpHeldPad = false; keys.Space = false;
      try { return up2.apply(this, arguments); } finally { jumpHeld = a; jumpHeldPad = b; keys.Space = c; } };
  })();
  U.tickPig = tickPig;
  const um = updateMobs; updateMobs = function (dt) { const r = um.apply(this, arguments);
    try { for (const a of mobs) if (a.kind === 'pig' && a.c118) tickPig(a, Math.min(0.1, dt || 0.016)); } catch (e) { U.err = 'pig ' + (e && e.stack || e); }
    try { const t = performance.now() / 1000; sheenT.offset.set((t * 0.013) % 1, Math.sin(t * 0.35) * 0.05); SHEEN.opacity = 0.45 * (0.2 + 0.8 * Math.min(1, Math.max(0, typeof daylight === 'number' ? daylight : 1))); } catch (_) {}
    return r; };
;try{__X['pighd']=Object.assign(__X['pighd']||{},{addCell:__g(()=>addCell),addToOld:__g(()=>addToOld),blobs:__g(()=>blobs),clusters:__g(()=>clusters),delCell:__g(()=>delCell),isoTile:__g(()=>isoTile),makePigHD:__g(()=>makePigHD),nearCluster:__g(()=>nearCluster),paintMud:__g(()=>paintMud),paintMudCoat:__g(()=>paintMudCoat),paintSheen:__g(()=>paintSheen),paintSkin:__g(()=>paintSkin),paintSnout:__g(()=>paintSnout),paintTuft:__g(()=>paintTuft),pass:__g(()=>pass),photoTex:__g(()=>photoTex),pigSay:__g(()=>pigSay),placePools:__g(()=>placePools),regTex:__g(()=>regTex),rimSpot:__g(()=>rimSpot),scanAll:__g(()=>scanAll),tickPig:__g(()=>tickPig),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})();
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['c100'] = function(__S, __X, __g){ with(__S){ 
(function c100() {;try{__X['c100']=Object.assign(__X['c100']||{},{breath:__g(()=>breath),build:__g(()=>build),buy:__g(()=>buy),closeTrade:__g(()=>closeTrade),done:__g(()=>done),faceTex:__g(()=>faceTex),hideTrade:__g(()=>hideTrade),openTrade:__g(()=>openTrade),react:__g(()=>react),refocus:__g(()=>refocus),render:__g(()=>render),sell:__g(()=>sell),sellId:__g(()=>sellId),setFace:__g(()=>setFace),syl:__g(()=>syl)})}catch(_e){};
  const S = window.__c100 = {trades: 0};
  const ID = k => (IT[k] !== undefined ? IT[k] : T[k]);
  // ---------- faces: one painted texture per look x mood (no separate eye pieces -> nothing can poke through) ----------
  const LOOKS = {
    hunter: {skin: '#e3b08c', hair: '#141414', brow: '#141414', iris: '#2f6fb0', stubble: null, shirt: 0x2f4f7a, hairHex: 0x141414, skinHex: 0xe3b08c},   // Hamish: black hair, no beard
    miner: {skin: '#b97c52', hair: '#3a2414', brow: '#2a180c', iris: '#2f6fb0', stubble: '#5a3a26', shirt: 0x6a4a2a, hairHex: 0x3a2414, skinHex: 0xb97c52}   // Angus: tanned, stubble
  };
  const texC = new Map();
  function faceTex(role, mood) {
    const L = LOOKS[role] || LOOKS.hunter, k = role + mood; if (texC.has(k)) return texC.get(k);
    const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
    const px = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    px(0, 0, 32, 32, L.skin);
    px(0, 0, 32, 5, L.hair); if (role === 'hunter') { px(0, 5, 3, 5, L.hair); px(29, 5, 3, 5, L.hair); px(4, 5, 7, 1, L.hair); }
    if (L.stubble) { g.globalAlpha = .55; for (let y = 19; y < 32; y++) for (let x = 3; x < 29; x++) if (((x * 7 + y * 13) % 5) < 2 && !(y < 23 && x > 12 && x < 19)) px(x, y, 1, 1, L.stubble); g.globalAlpha = 1; }
    // eyes (white, iris, pupil) - closed when asleep
    const eyeY = 13;
    for (const ex of [7, 19]) {
      if (mood === 'sleep') { px(ex, eyeY + 2, 6, 1, '#5a3a2a'); continue; }
      px(ex, eyeY, 6, 4, '#f4f1ea'); const ix = ex === 7 ? ex + 2 : ex + 1; px(ix, eyeY, 3, 4, L.iris); px(ix + 1, eyeY + 1, 1, 2, '#0c0e10');
    }
    // brows
    const b = (x, y, w, col) => px(x, y, w, 2, col || L.brow);
    if (mood === 'angry') { b(6, 10, 3); b(8, 11, 4); b(20, 11, 4); b(23, 10, 3); }
    else if (mood === 'confused') { b(6, 8, 7); b(19, 11, 7); }   // one brow way up: "huh?"
    else if (mood === 'smile') { b(6, 10, 7); b(19, 10, 7); }
    else if (mood === 'sleep') { b(6, 11, 7); b(19, 11, 7); }
    else { b(6, 11, 7); b(19, 11, 7); }   // focused: low, straight
    // nose shadow
    px(14, 17, 4, 4, 'rgba(90,50,30,.25)');
    // mouth
    const m = '#6a2a22';
    if (mood === 'smile') { px(11, 23, 10, 1, m); px(10, 22, 1, 1, m); px(21, 22, 1, 1, m); px(12, 24, 8, 1, '#f0e8e0'); px(12, 25, 8, 1, m); }
    else if (mood === 'angry') { px(11, 25, 10, 1, m); px(10, 26, 1, 1, m); px(21, 26, 1, 1, m); px(12, 24, 8, 1, '#f0e8e0'); px(12, 23, 8, 1, m); }
    else if (mood === 'confused') { px(17, 23, 4, 3, m); px(18, 24, 2, 1, '#2a0c08'); }
    else if (mood === 'sleep') { px(14, 24, 4, 2, m); }
    else { px(10, 23, 12, 3, '#b8665a'); px(11, 24, 10, 1, '#2a0806'); }   // focused: lips you can see (v1.0.28)
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    texC.set(k, t); return t;
  }
  // ---------- the model: blocky, kilted, two looks (set once the role is known) ----------
  S.model = function () {
    try { playerTextures(); } catch (_) {}
    const g = new THREE.Group(), L = LOOKS.hunter, mats = [];
    const M = o => { const m = new THREE.MeshLambertMaterial(o); mats.push(m); return m; };
    const skin = M({color: L.skinHex}), hair = M({color: L.hairHex}), faceM = M({map: faceTex('hunter', 'focused')}), shirt = M({color: L.shirt});
    const kiltM = M(tartanTex ? {map: tartanTex, side: THREE.DoubleSide} : {color: 0x2b4f8a, side: THREE.DoubleSide}), leather = M({color: 0x3e2716}), sock = M({color: 0x6a6a5a}), metal = M({color: 0xc8ccd0});
    const box = (w, h, d, m, x, y, z, par) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); (par || g).add(b); return b; };
    const head = new THREE.Group(); head.position.y = 1.5; g.add(head);
    const hm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), [skin, skin, hair, skin, faceM, hair]); hm.position.y = 0.25; head.add(hm);
    const cap = box(0.54, 0.1, 0.54, hair, 0, 0.53, 0, head), back = box(0.54, 0.3, 0.06, hair, 0, 0.34, -0.25, head);
    const nose = box(0.07, 0.09, 0.05, skin, 0, 0.2, 0.27, head);
    // v0.9.82: two outfits, shown by role - Hamish: long charcoal coat, brass buttons, dark trousers, black boots;
    //          Angus: short heather-grey wool jacket, tartan sash, brown belt, moleskin trousers, brown boots, a bit broader
    const OF = {hunter: [], miner: []}, grp = k => { const o = new THREE.Group(); OF[k].push(o); return o; };
    const coat = M({color: 0x34363b}), brass = M({color: 0xc9a23e}), trousH = M({color: 0x1c1f26}), bootH = M({color: 0x0e0e10});
    const jack = M({color: 0x9c98a6}), belt = M({color: 0x6b4423}), trousA = M({color: 0x5b5340}), bootA = M({color: 0x5e3818});
    { const o = grp('hunter'); g.add(o);
      box(0.52, 0.64, 0.3, coat, 0, 1.17, 0, o); box(0.56, 0.44, 0.33, coat, 0, 0.66, 0, o);   // coat body + long skirt to the knee
      box(0.56, 0.1, 0.34, coat, 0, 1.47, 0, o);   // collar
      for (const y of [1.36, 1.22, 1.08, 0.94, 0.8]) box(0.05, 0.05, 0.02, brass, 0, y, 0.165, o);
      box(0.02, 0.4, 0.02, trousH, 0, 0.66, 0.17, o); }   // the coat's front opening
    { const o = grp('miner'); g.add(o);
      box(0.58, 0.6, 0.31, jack, 0, 1.17, 0, o);   // short jacket, broader
      box(0.6, 0.08, 0.33, belt, 0, 0.88, 0, o); box(0.09, 0.07, 0.02, metal, 0, 0.88, 0.17, o);
      const sh = box(0.12, 0.84, 0.33, kiltM, 0, 1.17, 0.005, o); sh.rotation.z = 0.62;   // tartan sash
      box(0.44, 0.38, 0.27, trousA, 0, 0.66, 0, o); }   // seat of the trousers under the jacket
    box(0.44, 0.38, 0.25, trousH, 0, 0.66, 0, OF.hunter[0]);
    const arms = [], legs = [];
    for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * 0.35, 1.44, 0); g.add(piv);
      const h = grp('hunter'); piv.add(h); box(0.2, 0.5, 0.2, coat, 0, -0.25, 0, h); box(0.21, 0.06, 0.21, brass, 0, -0.47, 0, h);
      const a = grp('miner'); piv.add(a); box(0.23, 0.5, 0.23, jack, 0, -0.25, 0, a);
      box(0.18, 0.18, 0.18, skin, 0, -0.58, 0, piv); arms.push(piv); }
    for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(sx * 0.12, 0.5, 0); g.add(piv);
      const h = grp('hunter'); piv.add(h); box(0.2, 0.36, 0.2, trousH, 0, -0.18, 0, h); box(0.23, 0.14, 0.3, bootH, 0, -0.43, 0.03, h);
      const a = grp('miner'); piv.add(a); box(0.21, 0.34, 0.21, trousA, 0, -0.17, 0, a); box(0.24, 0.16, 0.3, bootA, 0, -0.42, 0.03, a); box(0.25, 0.04, 0.31, belt, 0, -0.33, 0.03, a);
      legs.push(piv); }
    for (const o of OF.miner) o.visible = false;
    // a plain dirk on the belt (no tool system any more)
    box(0.04, 0.26, 0.04, metal, 0.22, 0.74, 0.14);
    return {g, legs, arms, head, mats, speed: 0, hp: 24, maxHp: 24, hitY: 1.1, hitR: .55, hostile: false, tall: 2, isBot: true, look: {skin, hair, faceM, shirt, back, OF, arms}};
  };
  function setFace(a) {
    const lk = a.look; if (!lk) return;
    const role = a.role === 'miner' ? 'miner' : 'hunter';
    if (a.lookRole !== role) { a.lookRole = role; const L = LOOKS[role]; lk.skin.color.setHex(L.skinHex); lk.hair.color.setHex(L.hairHex); lk.shirt.color.setHex(L.shirt); lk.back.scale.y = role === 'hunter' ? 1 : 0.6; if (lk.OF) { for (const k in lk.OF) for (const o of lk.OF[k]) o.visible = k === role; lk.arms.forEach((p, i) => { p.position.x = (i ? 1 : -1) * (role === 'miner' ? 0.385 : 0.35); }); } a.moodShown = null; }
    const mood = a.mood || 'focused';
    if (a.moodShown !== mood) { a.moodShown = mood; lk.faceM.map = faceTex(role, mood); lk.faceM.needsUpdate = true; }
  }
  // ---------- voices: gruff Scottish grunts, made from a buzzing "voice" through vowel filters (no recordings) ----------
  const VOW = {a: [750, 1200, 2500], o: [500, 900, 2400], u: [350, 800, 2300], e: [550, 1500, 2500], m: [260, 1100, 2400], i: [320, 2100, 2800]};
  function syl(t, dur, f0a, f0b, v1, v2, out, roll, gain) {
    const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0a, t); o.frequency.linearRampToValueAtTime(f0b, t + dur);
    const vib = AC.createOscillator(), vg = AC.createGain(); vib.frequency.value = 5.5; vg.gain.value = f0a * 0.025; vib.connect(vg); vg.connect(o.frequency);
    const env = AC.createGain(); env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(gain || 0.5, t + 0.03); env.gain.setValueAtTime(gain || 0.5, t + dur * 0.7); env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let src = o;
    if (roll) { const am = AC.createGain(); am.gain.value = 0.55; const lfo = AC.createOscillator(); lfo.type = 'square'; lfo.frequency.value = roll; const lg = AC.createGain(); lg.gain.value = 0.45; lfo.connect(lg); lg.connect(am.gain); o.connect(am); src = am; lfo.start(t); lfo.stop(t + dur + 0.05); }
    const A = VOW[v1], B = VOW[v2 || v1];
    for (let i = 0; i < 3; i++) { const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = i ? 9 : 6; f.frequency.setValueAtTime(A[i], t); f.frequency.linearRampToValueAtTime(B[i], t + dur); const fg = AC.createGain(); fg.gain.value = [1, 0.55, 0.25][i]; src.connect(f); f.connect(fg); fg.connect(env); }
    env.connect(out); o.start(t); vib.start(t); o.stop(t + dur + 0.05); vib.stop(t + dur + 0.05);
  }
  function breath(t, dur, out, g) { const n = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 1.2; const e = AC.createGain(); e.gain.value = g || 0.25; s.connect(f); f.connect(e); e.connect(out); s.start(t); }
  S.voice = function (kind, pos) {
    if (!AC) return; let vol = 0.9, pan = 0;
    if (pos) { const dx = pos.x - P.x, dz = pos.z - P.z, d = Math.hypot(dx, pos.y - P.y, dz); if (d > 28) return; vol = Math.pow(1 - d / 28, 0.85); const rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw); pan = d > 0.1 ? (dx * rx + dz * rz) / d * 0.8 : 0; }
    const out = (window.mobOut || outNode)(vol * 0.55, pan), t = AC.currentTime + 0.01, k = 0.92 + Math.random() * 0.16;
    switch (kind) {
      case 'hrr': breath(t, 0.06, out, 0.15); syl(t + 0.04, 0.42, 105 * k, 82 * k, 'e', 'u', out, 27, 0.5); break;                         // "hrrrm"
      case 'hmm': syl(t, 0.5, 115 * k, 98 * k, 'm', 'm', out, 0, 0.6); syl(t + 0.52, 0.22, 100 * k, 88 * k, 'm', 'm', out, 0, 0.35); break;   // "hmm-m"
      case 'huh': breath(t, 0.08, out, 0.3); syl(t + 0.06, 0.34, 115 * k, 215 * k, 'a', 'u', out, 0, 0.55); break;                     // "huh??" (rising)
      case 'grr': syl(t, 0.35, 92 * k, 78 * k, 'u', 'a', out, 31, 0.5); break;
      case 'happy': syl(t, 0.2, 140 * k, 160 * k, 'o', 'o', out, 0, 0.5); syl(t + 0.24, 0.42, 175 * k, 120 * k, 'a', 'i', out, 0, 0.55); break;   // "och-aye!"
      case 'grumble': syl(t, 0.3, 95 * k, 85 * k, 'm', 'o', out, 22, 0.45); syl(t + 0.32, 0.4, 100 * k, 70 * k, 'a', 'u', out, 26, 0.45); break;   // "mmph... naw"
    }
  };
  // ---------- trading ----------
  const LV = [0, 5, 12];   // trades needed for level 1 / 2 / 3
  const level = () => S.trades >= LV[2] ? 3 : S.trades >= LV[1] ? 2 : 1;
  const SELL = [['LOG', 8, 'logs'], ['COAL', 8, 'coal'], ['MUTTON', 4, 'raw mutton'], ['HAGGIS', 3, 'haggis'], ['WHEAT', 8, 'wheat'], ['WOOL', 6, 'wool']];
  const BUY = [[1, 'IHELM', 1, 4], [2, 'TORCH', 16, 8], [2, 'BED', 1, 8], [2, 'IPICK', 1, 8], [3, 'DPICK', 1, 12]];
  const logIds = () => Object.keys(LOGGY).map(Number).filter(id => NAMES[id] && /log/i.test(NAMES[id]));
  function sellId(k) { if (k !== 'LOG') return ID(k); let best = T.LOG, n = 0; for (const id of logIds()) if (cnt(id) > n) { n = cnt(id); best = id; } return best; }
  let ui = null, who = null, focus = 0;
  const icon = id => { const s = ICONS[id]; return typeof s === 'string' ? '<img src="' + s + '" style="width:22px;height:22px;vertical-align:middle;margin:0 3px;image-rendering:auto">' : ''; };
  function build() {
    ui = document.createElement('div'); ui.id = 'tradeUI'; ui.className = 'hidden'; ui.dataset.testid = 'trade-menu';
    ui.style.cssText = 'position:fixed;inset:0;z-index:66;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45)';
    document.body.appendChild(ui);
    const st = document.createElement('style'); st.textContent = '#tradeUI.hidden{display:none!important}#tradeUI .tp{background:rgba(24,30,24,.96);color:#f3ead2;border:2px solid #d9b45a;border-radius:14px;padding:12px 14px;width:min(460px,94vw);max-height:90vh;overflow:auto;font:14px/1.35 system-ui,sans-serif}#tradeUI button{display:flex;align-items:center;width:100%;margin:4px 0;padding:6px 8px;border-radius:9px;border:1px solid #6a5a3a;background:#2e3a2c;color:#f3ead2;font:600 14px system-ui;text-align:left;cursor:pointer}#tradeUI button[disabled]{opacity:.45}#tradeUI button.focus{outline:2px solid #ffd35a;outline-offset:1px}#tradeUI h3{margin:2px 0 6px;font-size:17px}#tradeUI .sec{margin:8px 0 2px;font-weight:800;opacity:.85}#tradeUI .bar{height:9px;border-radius:5px;background:#3a3a30;overflow:hidden;margin:3px 0 2px}#tradeUI .bar i{display:block;height:100%;background:linear-gradient(90deg,#c8142e,#ff6a7a)}';
    document.head.appendChild(st);
  }
  function render() {
    if (!ui || !who) return;
    const lv = level(), nx = LV[lv] , pr = lv >= 3 ? 1 : (S.trades - LV[lv - 1]) / (nx - LV[lv - 1]);
    let h = '<div class="tp"><h3>' + (who.name || 'Clansman') + ' - trading</h3>';
    h += '<div>Trade level <b>' + lv + '</b>' + (lv < 3 ? ' &middot; ' + (S.trades - LV[lv - 1]) + '/' + (nx - LV[lv - 1]) + ' trades to level ' + (lv + 1) : ' &middot; top level') + '</div><div class="bar" data-testid="trade-level-bar"><i style="width:' + Math.round(pr * 100) + '%"></i></div>';
    h += '<div>You have ' + icon(IT.RUBY) + '<b>' + cnt(IT.RUBY) + '</b> rubies</div>';
    h += '<div class="sec">Sell to him</div>';
    SELL.forEach(([k, n, lab], i) => { const id = sellId(k); if (id === undefined) return; const have = cnt(id); h += '<button data-s="' + i + '"' + (have < n ? ' disabled' : '') + '>' + icon(id) + n + ' ' + lab + ' &rarr; ' + icon(IT.RUBY) + '1 ruby <span style="margin-left:auto;opacity:.7">(have ' + have + ')</span></button>'; });
    h += '<div class="sec">Buy from him</div>';
    BUY.forEach(([l, k, n, price], i) => { const id = ID(k); if (id === undefined) return; const lock = lv < l; h += '<button data-b="' + i + '"' + (lock ? ' disabled' : '') + '>' + icon(id) + (n > 1 ? n + ' ' : '') + (NAMES[id] || k) + ' &larr; ' + icon(IT.RUBY) + price + (lock ? ' <span style="margin-left:auto">(level ' + l + ')</span>' : '') + '</button>'; });
    h += '<button data-x="1" style="justify-content:center;margin-top:8px">Close</button>';
    h += '<div style="font-size:11px;opacity:.6;margin-top:4px"><span class="padok" title="Controller support">\u2705</span></div></div>';
    ui.innerHTML = h;
    ui.querySelectorAll('button').forEach(b => b.onclick = () => { if (b.dataset.s) sell(+b.dataset.s); else if (b.dataset.b) buy(+b.dataset.b); else closeTrade(); });
    refocus();
  }
  const items = () => ui ? [...ui.querySelectorAll('button')] : [];
  function refocus() { const it = items(); if (!it.length) return; focus = Math.max(0, Math.min(focus, it.length - 1)); it.forEach((b, i) => b.classList.toggle('focus', i === focus)); try { it[focus].scrollIntoView({block: 'nearest'}); } catch (_) {} }
  function react(ok) { if (!who) return; who.mood = ok ? 'smile' : 'angry'; who.moodT = ok ? 1.6 : 1.2; S.voice(ok ? 'aye' : 'ach', who.g.position); }
  function done() { const before = level(); S.trades++; if (level() > before) { toast((who.name || 'He') + ' trusts you more: trade level ' + level()); try { sfx('levelup'); } catch (_) {} } try { renderHotbar(); } catch (_) {} render(); }
  function sell(i) { const [k, n] = SELL[i], id = sellId(k); if (cnt(id) < n) { react(false); return; } inv[id] = cnt(id) - n; addItem(IT.RUBY, 1); react(true); done(); }
  function buy(i) { const [l, k, n, price] = BUY[i], id = ID(k); if (level() < l || cnt(IT.RUBY) < price) { react(false); if (cnt(IT.RUBY) < price) toast('Not enough rubies'); return; } inv[IT.RUBY] = cnt(IT.RUBY) - price; addItem(id, n); react(true); done(); }
  function openTrade(m) {
    if (!ui) build(); who = m; m.trading = true; focus = 0;
    menuOpen = true; attackMouse = attackPad = attackTouch = false; ui.classList.remove('hidden'); render(); S.voice('open', m.g.position);
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function hideTrade() { if (who) who.trading = false; who = null; if (ui) ui.classList.add('hidden'); }
  function closeTrade() { hideTrade(); openMenu(false); }
  S.openTrade = openTrade; S.closeTrade = closeTrade; S.isOpen = () => !!who;
  const cp = closePanels; closePanels = function () { hideTrade(); return cp.apply(this, arguments); };
  const mpi = menuPadInput; menuPadInput = function (E, axes, gp) {
    if (!who) return mpi.apply(this, arguments);
    if (E[1]) { closeTrade(); return; }
    if (E[12] || E[14]) { focus = (focus - 1 + items().length) % items().length; refocus(); }
    if (E[13] || E[15]) { focus = (focus + 1) % items().length; refocus(); }
    if (E[0]) { const b = items()[focus]; if (b && !b.disabled) b.click(); else react(false); }
  };
  // LT / right click / the USE button on a clansman opens trading (before anything else gets the press)
  const ui0 = useItem; useItem = function () {
    if (!menuOpen && !paused && !dead && started) { let m = null; try { m = reachMob(4); } catch (_) {}
      if (m && m.kind === 'clansman') { if (m.sleeping) { toast((m.name || 'He') + ' is fast asleep'); return; } if (m.tgt) { toast((m.name || 'He') + ' is busy fighting'); return; } openTrade(m); return; } }
    return ui0.apply(this, arguments);
  };
  // faces follow the mood (cheap: only a texture swap when the mood changes)
  const um = updateMobs; updateMobs = function (dt) { const r = um.apply(this, arguments); for (const a of mobs) if (a.kind === 'clansman' && a.look) setFace(a); return r; };
  // trade level is saved with the world
  const se = serialize; serialize = function () { const d = se.apply(this, arguments); try { if (!DIM.cur) d.c100 = {trades: S.trades}; } catch (_) {} return d; };
  const ap = applySave; applySave = function (d) { const r = ap.apply(this, arguments); if (d && !d.dim) S.trades = (d.c100 && +d.c100.trades) || 0; return r; };
  const ew = enterWorld; enterWorld = function (save) { if (!save) S.trades = 0; hideTrade(); return ew.apply(this, arguments); };
;try{__X['c100']=Object.assign(__X['c100']||{},{breath:__g(()=>breath),build:__g(()=>build),buy:__g(()=>buy),closeTrade:__g(()=>closeTrade),done:__g(()=>done),faceTex:__g(()=>faceTex),hideTrade:__g(()=>hideTrade),openTrade:__g(()=>openTrade),react:__g(()=>react),refocus:__g(()=>refocus),render:__g(()=>render),sell:__g(()=>sell),sellId:__g(()=>sellId),setFace:__g(()=>setFace),syl:__g(()=>syl),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})();
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['egypt'] = function(__S, __X, __g){ with(__S){ 
(function c240() {;try{__X['egypt']=Object.assign(__X['egypt']||{},{face:__g(()=>face),make:__g(()=>make),pick:__g(()=>pick),spawn:__g(()=>spawn),stripes:__g(()=>stripes),voice:__g(()=>voice)})}catch(_e){};
  const U = window.__c240 = {err: null, n: 0};
  try {
    const SK = ['#b9855a', '#a87449', '#c79466', '#9a6a40'];
    function face(skin, ph) { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d');
      g.fillStyle = skin; g.fillRect(0, 0, 8, 8); g.fillStyle = ph ? '#1f3f9a' : '#16110c'; g.fillRect(0, 0, 8, 2); g.fillRect(0, 0, 1, 5); g.fillRect(7, 0, 1, 5);
      if (ph) { g.fillStyle = '#e2b53a'; g.fillRect(1, 1, 6, 1); g.fillRect(3, 0, 2, 1); }
      g.fillStyle = '#0b0b0b'; g.fillRect(1, 3, 3, 1); g.fillRect(4, 3, 3, 1); g.fillStyle = '#f2efe6'; g.fillRect(2, 4, 1, 1); g.fillRect(5, 4, 1, 1);
      g.fillStyle = '#2a1a10'; g.fillRect(3, 4, 1, 1); g.fillRect(6, 4, 1, 1); g.fillStyle = '#0b0b0b'; g.fillRect(1, 4, 1, 1); g.fillRect(7, 3, 1, 1);
      g.fillStyle = '#7a4a2e'; g.fillRect(3, 6, 2, 1); if (ph) { g.fillStyle = '#3a2a10'; g.fillRect(3, 7, 2, 1); }
      const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return t; }
    function stripes(a, b, n) { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); for (let i = 0; i < 8; i++) { g.fillStyle = (Math.floor(i / (8 / n)) % 2) ? b : a; g.fillRect(0, i, 8, 1); } const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; return t; }
    const L = c => new THREE.MeshLambertMaterial({color: c}), LM = t => new THREE.MeshLambertMaterial({map: t});
    const box = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
    function make(i, ph) { const g = new THREE.Group(), skin = SK[i % SK.length], sk = L(skin), lin = L(ph ? '#f4efe0' : ['#efe9d8', '#e6dcc2', '#f2ede2'][i % 3]), gold = L('#d9a92e');
      const legs = [-0.09, 0.09].map(x => { const q = new THREE.Group(); q.position.set(x, 0.7, 0); box(0.16, 0.7, 0.16, sk, 0, -0.35, 0, q); g.add(q); return q; });
      box(0.44, 0.34, 0.26, lin, 0, 0.62, 0, g);                              // linen kilt
      box(0.4, 0.42, 0.22, ph ? gold : sk, 0, 1.0, 0, g);                       // chest (pharaoh: gold pectoral)
      box(0.46, 0.1, 0.25, gold, 0, 1.17, 0, g);                                // broad gold collar
      box(0.42, 0.05, 0.27, gold, 0, 0.8, 0, g);                                // belt
      const arms = [-0.29, 0.29].map(x => { const q = new THREE.Group(); q.position.set(x, 1.18, 0); box(0.14, 0.56, 0.14, sk, 0, -0.27, 0, q); box(0.15, 0.06, 0.15, gold, 0, -0.42, 0, q); g.add(q); return q; });
      const hd = new THREE.Group(); hd.position.set(0, 1.22, 0); g.add(hd); const fm = LM(face(skin, ph));
      box(0.4, 0.4, 0.4, [sk, sk, ph ? LM(stripes('#1f3f9a', '#e2b53a', 4)) : L('#16110c'), sk, fm, ph ? L('#1f3f9a') : L('#16110c')], 0, 0.2, 0, hd);
      if (ph) { const nm = LM(stripes('#1f3f9a', '#e2b53a', 6)); box(0.12, 0.5, 0.12, nm, -0.24, 0.0, 0.06, hd); box(0.12, 0.5, 0.12, nm, 0.24, 0.0, 0.06, hd); box(0.46, 0.14, 0.46, nm, 0, 0.42, -0.02, hd); box(0.46, 0.44, 0.08, nm, 0, 0.12, -0.24, hd);
        box(0.06, 0.08, 0.06, gold, 0, 0.42, 0.24, hd); box(0.08, 0.14, 0.05, L('#3a2a10'), 0, -0.05, 0.2, hd); }
      else if (i % 2) box(0.42, 0.08, 0.42, gold, 0, 0.36, 0, hd);           // gold headband
      g.userData.__dcR = 0; return {g, legs, arms, hd, ph, x: 0, z: 0, tx: 0, tz: 0, yaw: 0, wt: Math.random() * 3, ph2: Math.random() * 6, vt: 3 + Math.random() * 8}; }
    const folk = []; let key = null, ac = null; U.folk = folk; U.make = (i, ph) => make(i, ph); U.spawnAt = o => { key = o; spawn(o); };
    function voice(f, ph) { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume();
        const t = ac.currentTime, o = ac.createOscillator(), b = ac.createBiquadFilter(), gn = ac.createGain(), d = Math.hypot(P.x - f.x, P.z - f.z), v = Math.max(0, 0.22 - d * 0.018) * (window.__vol || 1);
        if (v <= 0) return; o.type = 'sawtooth'; const f0 = ph ? 68 : 82 + Math.random() * 14; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * (0.85 + Math.random() * 0.3), t + 0.35); o.frequency.linearRampToValueAtTime(f0 * 0.9, t + 0.7);
        b.type = 'bandpass'; b.frequency.setValueAtTime(380, t); b.frequency.linearRampToValueAtTime(260 + Math.random() * 300, t + 0.5); b.Q.value = 3; gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(v, t + 0.08); gn.gain.linearRampToValueAtTime(0, t + 0.75);
        o.connect(b); b.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + 0.8); } catch (_) {} }
    function spawn(o) { for (const f of folk) scene.remove(f.g); folk.length = 0;
      const spots = [[-2, 3], [1, -3], [-3, -2], [0, 0]]; spots.forEach(([u, v], i) => { const f = make(i, i === 3); const [x, z] = o.L(u, v); f.x = f.tx = x + 0.5; f.z = f.tz = z + 0.5; f.y = o.hy; scene.add(f.g); folk.push(f); });
      U.n = folk.length; }
    function pick(f, o) { const u = -3.5 + Math.random() * 6, v = -4.2 + Math.random() * 8.4, [x, z] = o.L(Math.floor(u), Math.floor(v)); f.tx = x + 0.5; f.tz = z + 0.5; }
    const us = updateSky; updateSky = function (dt) { const r = us.apply(this, arguments);
      try { const o = window.__c239 && __c239.pyr; if (o && o !== key && o.L) { key = o; if (typeof DIM !== 'undefined' && DIM.cur === 'egypt') spawn(o); }   /* v1.0.86: never cleared when the pyramid scan blinks - c270 brings the saved pyramid back */
        if (!o || !started) return r; const near = Math.hypot(P.x - (o.cx + 0.5), P.z - (o.cz + 0.5)) < 70, live = !paused && !dead && DIM.cur === 'egypt'; dt = Math.min(dt || 0.016, 0.1);
        for (const f of folk) { f.g.visible = DIM.cur === 'egypt'; if (!near || !live) continue; if (f.dz) continue;
          const dpx = P.x - f.x, dpz = P.z - f.z, dp = Math.hypot(dpx, dpz); let mv = 0, want = f.yaw;
          if (dp < 4.5) want = Math.atan2(dpx, dpz); else { const dx = f.tx - f.x, dz = f.tz - f.z, dd = Math.hypot(dx, dz);
            if (dd < 0.15) { if ((f.wt -= dt) <= 0) { f.wt = 2 + Math.random() * 5; pick(f, o); } } else { const s = Math.min(dd, dt * 0.9); f.x += dx / dd * s; f.z += dz / dd * s; want = Math.atan2(dx, dz); mv = 1; } }
          let dy = want - f.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); f.yaw += dy * Math.min(1, dt * 5);
          f.ph2 += dt * (mv ? 7 : 1.2); const sw = mv ? Math.sin(f.ph2) * 0.5 : 0; f.legs[0].rotation.x = sw; f.legs[1].rotation.x = -sw; f.arms[0].rotation.x = -sw * 0.7; f.arms[1].rotation.x = sw * 0.7 + (f.ph && !mv ? -0.5 : 0);
          f.hd.rotation.x = dp < 4.5 ? Math.max(-0.4, Math.min(0.4, -(P.y + 1.5 - f.y - 1.6) / Math.max(1, dp) * 0.7)) : Math.sin(f.ph2 * 0.3) * 0.05;
          f.g.position.set(f.x, f.y, f.z); f.g.rotation.y = f.yaw; if (dp < 14 && (f.vt -= dt) <= 0) { f.vt = 5 + Math.random() * 10; voice(f, f.ph); } }
      } catch (e) { if (!U.err) { U.err = String(e); console.warn('c240', e); } } return r; };
  } catch (e) { U.err = String(e); console.warn('c240 init', e); }
;try{__X['egypt']=Object.assign(__X['egypt']||{},{face:__g(()=>face),make:__g(()=>make),pick:__g(()=>pick),spawn:__g(()=>spawn),stripes:__g(()=>stripes),voice:__g(()=>voice),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})();
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['paladien'] = function(__S, __X, __g){ with(__S){ 
(function ag1220() {;try{__X['paladien']=Object.assign(__X['paladien']||{},{loop:__g(()=>loop),make:__g(()=>make),voice:__g(()=>voice)})}catch(_e){};
  const U = window.__ag1220 = {err: null, post: null, trees: 0, floor: 0, path: 0, ring: null, stares: 0, voice: 0, n: 0};
  const ERR = (w, e) => { if (!U.err) U.err = w + ' ' + String(e && e.stack || e).slice(0, 240); };
  const GLOAM = 771, CAP = (T.GLOWCAP || 100);
  let LOG = null; const isLog = b => { if (!LOG) { LOG = new Set(); for (const k in NAMES) { const n = String(NAMES[k] || ''); if (/\blog\b|\bwood\b|trunk/i.test(n) && !/plank|stair|slab|fence|door|sign/i.test(n)) LOG.add(+k); } } return LOG.has(b); };
  const GROUND = b => b === T.GRASS || b === T.DIRT || b === 218 || b === 770 || b === T.SAND || b === T.MUD || b === T.MOSS || b === T.PEAT || b === T.GRAVEL;
  // ---- one pass over the Agartha stamp, right after it is made (the stamp is rebuilt from the generator at every load, edits stay on top) ----
  U.post = (st, A, SW, SD, YN, ZS, AX, AY) => { const ix = (x, z, y) => (x * SD + z) * YN + y, cx = A.city[0], cz = A.city[1] - ZS, R = A.city[2], F = A.FL;
    for (let i = 0; i < st.length; i++) { const b = st[i]; if (b && (LEAFY[b] || isLog(b))) { st[i] = 0; U.trees++; } }
    const spires = (A.spires || []).map(s => [s[0], s[1] - ZS, s[3] || 3]);
    const clearAt = (x, z) => { x = Math.floor(x); z = Math.floor(z); if (x < 1 || z < 1 || x >= SW - 1 || z >= SD - 1) return false; if (!st[ix(x, z, F - 1)]) return false; for (let y = F; y < F + 3; y++) { const b = st[ix(x, z, y)]; if (b && !PLANT[b]) return false; } return true; };
    // ring radius with the clearest floor
    let best = null; for (let f = 0.34; f <= 0.8; f += 0.04) { const r = R * f; let ok = 0; for (let k = 0; k < 72; k++) { const a = k / 72 * 6.283, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; if (clearAt(x, z) && !spires.some(s => Math.hypot(x - s[0], z - s[1]) < s[2] + 2.5)) ok++; } if (!best || ok > best.ok) best = {r, ok}; }
    const rp = best.r; U.ring = {X: cx + AX + 0.5, Z: cz + 0.5, R: rp, ok: best.ok, Y: F + AY};   // world x = stamp x + AX, world z = stamp z, world y = stamp y + AY
    const onPath = (x, z) => { const dx = x + 0.5 - cx, dz = z + 0.5 - cz, d = Math.hypot(dx, dz); if (Math.abs(d - rp) < 1.2) return true;
      if (d > 3 && d < R - 4) { const a = Math.atan2(dz, dx); for (let k = 0; k < 6; k++) { const q = k / 6 * 6.283, e = Math.abs(Math.sin(a - q)) * d; if (e < 0.9 && Math.cos(a - q) > 0) return true; } } return false; };
    for (let x = Math.max(0, cx - R); x < Math.min(SW, cx + R); x++) for (let z = Math.max(0, cz - R); z < Math.min(SD, cz + R); z++) { if (Math.hypot(x + 0.5 - cx, z + 0.5 - cz) > R - 1) continue;
      const i = ix(x, z, F - 1), b = st[i]; if (!b || !(GROUND(b) || b === GLOAM)) continue; const p = onPath(x, z); st[i] = p ? CAP : GLOAM; if (p) U.path++; else U.floor++;
      const a = ix(x, z, F); if (p && st[a] && PLANT[st[a]]) st[a] = 0; } };
  // ---- the seven ----
  const LORE = 'You monkeys are destroying our planet. You must stop wars and stop destroying our planet. Listen to Sekhen.';
  U.LORE = LORE;
  let grp = null, folk = [], built = null, stareT = 0, voiceT = -1e9, sub = null; const M = c => new THREE.MeshBasicMaterial({color: c});
  const EYE0 = 0x2a6e9e, EYE1 = 0xaaf4ff;
  function make(ring) { grp = new THREE.Group(); grp.visible = false; scene.add(grp); const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const AT = window.__ag1222 ? __ag1222.mats() : null, linen = AT || M(0xdfe8f2), sash = AT || M(0x3a5fb0), skin = AT || M(0xc89a74), hair = AT || M(0x1a1a24), band = AT || M(0x4a7ad0), eyeM = M(EYE0); U.eyeM = eyeM;
    const G = {leg: bx(.16, 1.2, .16), body: bx(.42, .95, .24), arm: bx(.12, 1.0, .12), head: bx(.34, .42, .34), nem: bx(.4, .2, .4), lap: bx(.12, .34, .06), belt: bx(.44, .08, .26), eye: bx(.1, .05, .02)}; if (AT) { const R = __ag1222.remap; R(G.leg, ['legs']); R(G.body, ['linen']); R(G.arm, ['skin']); R(G.head, ['skin', 'skin', 'nemes', 'skin', 'face', 'nemes']); R(G.nem, ['nemes']); R(G.lap, ['band']); R(G.belt, ['sash']); }
    for (let k = 0; k < 7; k++) { const p = new THREE.Group(), mk = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); p.add(o); return o; };
      const lg = [mk(G.leg, linen, -.1, .6, 0), mk(G.leg, linen, .1, .6, 0)]; mk(G.body, linen, 0, 1.68, 0); mk(G.belt, sash, 0, 1.25, 0);
      const ar = [mk(G.arm, skin, -.28, 1.65, 0), mk(G.arm, skin, .28, 1.65, 0)]; const hd = new THREE.Group(); hd.position.set(0, 2.38, 0); p.add(hd);
      const mh = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); hd.add(o); return o; };
      mh(G.head, skin, 0, 0, 0); mh(G.nem, hair, 0, .22, 0); mh(G.lap, band, -.2, -.05, .02); mh(G.lap, band, .2, -.05, .02); mh(G.eye, eyeM, -.08, .04, .175); mh(G.eye, eyeM, .08, .04, .175);
      { const gold = M(0xe6b432), tq = M(0x26d0c4); mh(G.lap, band, 0, -.2, -.17).scale.set(3, 1.6, 1); mk(G.belt, k === 0 ? tq : sash, 0, 1.25, 0).visible = k === 0;
        if (k === 0) { const ep = new THREE.BoxGeometry(.17, .06, .28); mk(ep, gold, -.27, 2.15, 0); mk(ep, gold, .27, 2.15, 0); const sa = mk(new THREE.BoxGeometry(.06, 1.0, .02), tq, 0, 1.72, .125); sa.rotation.z = 0.62; const pd = mk(new THREE.OctahedronGeometry(.055), tq, .07, 1.9, .14); pd.scale.z = 0.5; mk(new THREE.BoxGeometry(.05, .05, .015), gold, -.12, 1.95, .128); } }
      p.traverse(o => { o.frustumCulled = false; });
      const a0 = k / 7 * 6.283; const f = {g: p, lg, ar, hd, a: a0, ph: k, kind: 'paladien', name: 'Paladien', __ag: 1, hitY: 1.6, hitR: 0.6, hp: 20, hostile: false};
      grp.add(p); folk.push(f); }
    grp.userData.__dcK = grp.children.length; grp.userData.__dcR = 1e9;   /* the group sits at the world origin: keep GLX-C79c (far props cull by origin) from hiding the city folk */
    built = ring; U.n = folk.length; }
  const place = (f, ring) => { const x = ring.X + Math.cos(f.a) * ring.R, z = ring.Z + Math.sin(f.a) * ring.R, fk = Math.floor(x) * 65536 + Math.floor(z); if (f.fk !== fk) { f.fk = fk; const y = window.__ag1222 ? __ag1222.floorAt(x, z, f.gy != null ? f.gy : ring.Y) : null; if (y != null) f.gy = y; } f.g.position.set(x, f.gy != null ? f.gy : ring.Y, z); };
  function voice() { const now = performance.now(); if (now - voiceT < 45000) return; voiceT = now; U.voice++;
    try { const a = new Audio('assets/voice/agarthan_choir.mp3'); a.volume = Math.min(1, (typeof SET !== 'undefined' ? SET.sfx : 0.8) + 0.15); a.play().catch(() => {}); } catch (_) {}
    try { if (!sub) { sub = document.createElement('div'); sub.style.cssText = 'position:fixed;left:50%;bottom:22%;transform:translateX(-50%);z-index:60;max-width:80vw;text-align:center;font:600 18px/1.35 system-ui,sans-serif;color:#cfefff;text-shadow:0 0 8px #3ad0ff,0 2px 3px #000;pointer-events:none;opacity:0;transition:opacity .4s'; document.body.appendChild(sub); }
      sub.textContent = LORE; sub.style.opacity = 1; clearTimeout(sub._t); sub._t = setTimeout(() => { sub.style.opacity = 0; }, 7200); } catch (_) {} }
  U.trigger = () => { stareT = 22; U.stares++; try { U.eyeM.color.setHex(EYE1); } catch (_) {} voice(); };
  /* v1.2.26: the seven are city residents, not mobs, so Disable mobs no longer hides them (it did, which is why they were missing for players with mobs off) */
  U.tick = (dt) => { const ring = window.__ag1222 ? __ag1222.ring() : window.__ag1220.ring, l = window.__agw && __agw.L; const ok = ring && l && started && !DIM.cur && !(typeof dead !== 'undefined' && dead);
    const near = ok && Math.hypot(P.x - ring.X, P.z - ring.Z) < ring.R + 70 && Math.abs(P.y - ring.Y) < 40;
    U.why = !ring ? 'no ring' : !l ? 'no city' : !ok ? 'not ready' : !near ? 'far' : 'shown'; if (!near) { if (grp) grp.visible = false; if (stareT > 0 && !ok) { stareT = 0; try { U.eyeM.color.setHex(EYE0); } catch (_) {} } return; }
    if (built !== ring) { if (grp) { scene.remove(grp); folk = []; } make(ring); }
    grp.visible = true;
    if (stareT > 0) { stareT -= dt; for (const f of folk) { const p = f.g.position; f.g.rotation.y = Math.atan2(P.x - p.x, P.z - p.z); const dy = P.y + 1.6 - (p.y + 2.4), dh = Math.hypot(P.x - p.x, P.z - p.z) || 1; f.hd.rotation.x = Math.max(-0.6, Math.min(0.6, -Math.atan2(dy, dh))); f.lg[0].rotation.x = f.lg[1].rotation.x = f.ar[0].rotation.x = f.ar[1].rotation.x = 0; }
      if (stareT <= 0) { try { U.eyeM.color.setHex(EYE0); } catch (_) {} for (const f of folk) f.hd.rotation.x = 0; } return; }
    const w = 0.75 / ring.R; for (const f of folk) { f.a += w * dt; place(f, ring); f.g.rotation.y = Math.atan2(-Math.sin(f.a), Math.cos(f.a)) ; f.ph += dt * 4.5; const s = Math.sin(f.ph) * 0.4; f.lg[0].rotation.x = s; f.lg[1].rotation.x = -s; f.ar[0].rotation.x = -s * .6; f.ar[1].rotation.x = s * .6; } };
  U.folk = () => folk;
  let last = performance.now(); (function loop() { requestAnimationFrame(loop); const t = performance.now(), dt = Math.min(0.1, (t - last) / 1000); last = t; try { U.tick(dt); } catch (e) { ERR('tick', e); } })();
  // ---- hits: melee finds them like any mob; any damage route that reaches one wakes the stare instead of hurting it ----
  try { const rm = reachMob; reachMob = function () { if (!grp || !grp.visible || !folk.length) return rm.apply(this, arguments); const n = mobs.length; for (const f of folk) mobs.push(f); try { return rm.apply(this, arguments); } finally { mobs.length = n; } }; } catch (e) { ERR('rm', e); }
  try { const hm = hitMob; hitMob = function (a) { if (a && a.__ag) { try { sfx('hit'); } catch (_) {} U.trigger(); return; } return hm.apply(this, arguments); }; } catch (e) { ERR('hm', e); }
  try { const dm = damageMob; damageMob = function (a) { if (a && a.__ag) { U.trigger(); return; } return dm.apply(this, arguments); }; } catch (e) { ERR('dm', e); }
;try{__X['paladien']=Object.assign(__X['paladien']||{},{loop:__g(()=>loop),make:__g(()=>make),voice:__g(()=>voice),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})();
} };
window.MOBX_MODS = window.MOBX_MODS || {}; window.MOBX_MODS['popcore'] = function(__S, __X, __g){ with(__S){ 
(function (root) {;try{__X['popcore']=Object.assign(__X['popcore']||{},{addEye:__g(()=>addEye),addGlint:__g(()=>addGlint),aimMic:__g(()=>aimMic),armTargets:__g(()=>armTargets),box:__g(()=>box),capsule:__g(()=>capsule),clamp:__g(()=>clamp),foot:__g(()=>foot),footInHip:__g(()=>footInHip),goldBootTex:__g(()=>goldBootTex),hairCapMap:__g(()=>hairCapMap),hairMaps:__g(()=>hairMaps),hairRibbon:__g(()=>hairRibbon),ikArm:__g(()=>ikArm),ikLeg:__g(()=>ikLeg),lamb:__g(()=>lamb),lathe:__g(()=>lathe),lerp3:__g(()=>lerp3),lerpV:__g(()=>lerpV),lockFromPart:__g(()=>lockFromPart),ltw:__g(()=>ltw),makeArm:__g(()=>makeArm),makeFinger:__g(()=>makeFinger),makeLeg:__g(()=>makeLeg),mixArm:__g(()=>mixArm),phong:__g(()=>phong),rnd:__g(()=>rnd),sequinMaps:__g(()=>sequinMaps),setArm:__g(()=>setArm),setEuler:__g(()=>setEuler),setN:__g(()=>setN),skullPt:__g(()=>skullPt),sphere:__g(()=>sphere),starTex:__g(()=>starTex),strapPts:__g(()=>strapPts),tagTex:__g(()=>tagTex),twinkleGlints:__g(()=>twinkleGlints),v3:__g(()=>v3),wavePts:__g(()=>wavePts),wrapFinger:__g(()=>wrapFinger)})}catch(_e){};
  const P = root.__popstarCore = root.__popstarCore || {};

  P.BPM = 93.75;
  P.BEAT = 60 / P.BPM;          // 0.64 s
  P.LOOP = 12 * 4 * P.BEAT;     // 30.72 s, matches assets/sfx/popstar_song.*
  P.HEIGHT = 32;                // top of hair, in blocks
  P.STRIDE = 3;                 // slow walk: 3 blocks per beat ~ 4.7 blocks/s
  P.MAX_STEP = 1;               // max step-up / step-down, in blocks
  P.BODY_R = 4.2;               // keep-out radius so the camera cannot enter her
  P.SPAWN_CHANCE = 0.18;
  P.LIFE = 120;
  P.SONG_MP3 = 'assets/sfx/popstar_song.mp3';
  P.SONG_OGG = 'assets/sfx/popstar_song.ogg';

  // Body proportions in blocks, y=0 at the sole of a standing boot.
  // Slim long-legged fashion figure: smaller head, longer legs, hourglass torso.
  const PR = P.PR = {
    bootH: 1.65, ankle: 1.65, shin: 8.35, thigh: 9.35,
    hipY: 0, torso: 5.55, shoulderY: 0,
    neck: 0.7, headH: 2.2, scalpY: 0,
    hairTop: 32,
    shoulderW: 3.45, waistW: 1.88, hipW: 4.55,
    thighW: 1.92, thighD: 1.7, shinW: 1.48, shinD: 1.28,
    bootW: 1.95, bootD: 2.55,
    upperArm: 3.55, lowerArm: 3.35, hand: 1.05,
    chestW: 3.65, chestD: 2.15
  };
  PR.hipY = PR.bootH + PR.shin + PR.thigh;          // 19.35
  PR.shoulderY = PR.hipY + PR.torso;                // 24.90
  PR.chinY = PR.shoulderY + PR.neck;                // 25.60
  PR.scalpY = PR.chinY + PR.headH;                  // 27.80
  PR.armLen = PR.upperArm + PR.lowerArm + PR.hand;

  // 1 mic-to-mouth + left at collarbone; 2 left on hip; 3 left on head; 4 both arms high V.
  P.POSE_SEQ = [
    [1, 3], [2, 3], [3, 1], [2, 6], [4, 2], [2, 9], [3, 1], [2, 6], [4, 2]
  ];
  let _poseDur = 0;
  P.POSE_SEQ.forEach(p => { _poseDur += p[1]; });
  P.POSE_CYCLE = _poseDur; // 33 s
  P.POSE_BLEND = 0.45;

  P.poseAt = function (t) {
    const cyc = P.POSE_CYCLE;
    let u = ((t % cyc) + cyc) % cyc;
    let acc = 0, prev = P.POSE_SEQ[P.POSE_SEQ.length - 1][0], cur = 1, hold = 0;
    for (let i = 0; i < P.POSE_SEQ.length; i++) {
      const [id, dur] = P.POSE_SEQ[i];
      if (u < acc + dur) { cur = id; hold = u - acc; prev = P.POSE_SEQ[(i + P.POSE_SEQ.length - 1) % P.POSE_SEQ.length][0]; break; }
      acc += dur;
    }
    const k = P.POSE_BLEND <= 0 ? 1 : Math.min(1, hold / P.POSE_BLEND);
    const s = k * k * (3 - 2 * k);
    return { pose: cur, prev: prev, blend: s, tIn: hold };
  };

  // Walk / foot-plant state. Forward is +Z, right is +X, up is +Y.
  // Left plants on even beats (1 and 3), right on odd beats (2 and 4).
  P.stepState = function (t, opt) {
    opt = opt || {};
    const beat = P.BEAT, stride = (opt.stride != null ? opt.stride : P.STRIDE);
    const hipY0 = (opt.hipY != null ? opt.hipY : PR.hipY);
    const tSafe = (t == null || !isFinite(t)) ? 0 : t;
    const beatF = tSafe / beat;
    const step = Math.floor(beatF);
    const u = beatF - step;
    const leftPlant = (step % 2 === 0);
    const hipZ = tSafe * (stride / beat);
    // Stronger hip pop toward the planted foot, then a slight settle.
    const pop = (u < 0.14) ? (u / 0.14) : (u < 0.75 ? 1 : 1 - 0.18 * (u - 0.75) / 0.25);
    const eased = pop * pop * (3 - 2 * pop);
    const side = leftPlant ? -1 : 1;
    const hipX = side * 1.55 * eased;
    const hipYaw = side * 0.11 * eased;
    const hipRoll = side * 0.24 * eased;
    const torsoRoll = -hipRoll * 0.82;     // counterbalance so the torso stays upright
    const torsoSway = -hipX * 0.22;
    const torsoYaw = -hipYaw * 0.45;
    const headYaw = -hipYaw * 0.25;
    const headNod = 0.035 * Math.sin(beatF * Math.PI * 2);

    function foot(isLeft) {
      const plantedNow = isLeft ? leftPlant : !leftPlant;
      // Catwalk: feet land under the body, slight crossover over the centre line.
      const x = (isLeft ? 1 : -1) * 0.16;
      let z, yLift = 0, planted = plantedNow;
      if (plantedNow) {
        z = (step + 0.5) * stride;
        yLift = 0;
      } else {
        const z0 = (step - 0.5) * stride;
        const z1 = (step + 1.5) * stride;
        const su = u * u * (3 - 2 * u);
        z = z0 + (z1 - z0) * su;
        yLift = Math.sin(u * Math.PI) * 2.45;
        planted = false;
      }
      return { x: x, y: yLift, z: z, planted: planted, isLeft: isLeft };
    }
    const left = foot(true), right = foot(false);
    const pose = P.poseAt(tSafe);
    return {
      t: tSafe, step: step, u: u, beatF: beatF, leftPlant: leftPlant,
      hipX: hipX, hipY: hipY0, hipZ: hipZ, hipYaw: hipYaw, hipRoll: hipRoll,
      torsoRoll: torsoRoll, torsoSway: torsoSway, torsoYaw: torsoYaw,
      headYaw: headYaw, headNod: headNod,
      left: left, right: right, pose: pose.pose, prevPose: pose.prev, poseBlend: pose.blend,
      stride: stride
    };
  };

  P.plantedFootWorldZ = function (t, which) {
    const s = P.stepState(t);
    return which === 'left' ? s.left.z : s.right.z;
  };

  // ---------- materials & model (requires THREE) ----------
  function tagTex(t) {
    try { if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace; } catch (_) {}
    try { if (THREE.sRGBEncoding != null) t.encoding = THREE.sRGBEncoding; } catch (_) {}
    t.needsUpdate = true;
    return t;
  }
  // Always fully opaque, never faded by scene fog or distance alpha.
  const VIS = { fog: false, transparent: false, opacity: 1, depthWrite: true, depthTest: true, alphaTest: 0 };
  function phong(opts) {
    const o = Object.assign({ color: 0xffffff, shininess: 50, specular: 0x333333 }, VIS, opts || {}, VIS);
    if (typeof THREE.MeshPhongMaterial === 'function') return new THREE.MeshPhongMaterial(o);
    return new THREE.MeshLambertMaterial(o);
  }
  function lamb(opts) {
    return new THREE.MeshLambertMaterial(Object.assign({ color: 0xffffff }, VIS, opts || {}, VIS));
  }

  function hairMaps() {
    const S = 256;
    const c = document.createElement('canvas'); c.width = S; c.height = S;
    const g = c.getContext('2d');
    const lg = g.createLinearGradient(0, 0, S, 0);
    lg.addColorStop(0, '#d4a84a');
    lg.addColorStop(0.22, '#f0d078');
    lg.addColorStop(0.5, '#fff3c0');
    lg.addColorStop(0.78, '#f0d078');
    lg.addColorStop(1, '#c4923a');
    g.fillStyle = lg; g.fillRect(0, 0, S, S);
    // soft strand lines
    for (let i = 0; i < 40; i++) {
      const x = (i + 0.3) * (S / 40);
      g.strokeStyle = i % 3 === 0 ? 'rgba(255,255,230,0.28)' : 'rgba(160,110,30,0.18)';
      g.lineWidth = 1 + (i % 2);
      g.beginPath();
      g.moveTo(x, 0);
      g.quadraticCurveTo(x + 4, S * 0.5, x, S);
      g.stroke();
    }
    const map = tagTex(new THREE.CanvasTexture(c));
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(2, 4);
    return map;
  }

  // Dense blonde cap texture with fine strands flowing away from a soft side part.
  function hairCapMap() {
    const S = 512;
    const c = document.createElement('canvas'); c.width = S; c.height = S;
    const g = c.getContext('2d');
    const lg = g.createLinearGradient(0, 0, S, 0);
    lg.addColorStop(0, '#c4923a');
    lg.addColorStop(0.18, '#e8c45a');
    lg.addColorStop(0.42, '#ffe08a');
    lg.addColorStop(0.55, '#fff3c0');
    lg.addColorStop(0.72, '#f0d078');
    lg.addColorStop(1, '#c4923a');
    g.fillStyle = lg; g.fillRect(0, 0, S, S);
    // Soft side-part groove around u=0.38 (aligned by rotating the cap mesh).
    const partU = 0.38 * S;
    g.fillStyle = 'rgba(120,80,20,0.28)';
    g.fillRect(partU - 7, 0, 14, S);
    g.fillStyle = 'rgba(80,50,10,0.18)';
    g.fillRect(partU - 3, 0, 6, S);
    let seed = 31;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    // Fine strands flowing away from the part on both sides.
    for (let i = 0; i < 140; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const x0 = partU + side * (10 + rnd() * (S * 0.55));
      const w = 0.7 + rnd() * 1.6;
      g.strokeStyle = rnd() < 0.35 ? 'rgba(255,248,220,0.40)' : 'rgba(140,90,25,0.28)';
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x0, 0);
      g.quadraticCurveTo(x0 + side * (8 + rnd() * 14), S * 0.5, x0 + side * (rnd() * 8 - 4), S);
      g.stroke();
    }
    const map = tagTex(new THREE.CanvasTexture(c));
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(1, 2);
    map.anisotropy = 8;
    return map;
  }

  function sequinMaps() {
    const S = 1024;
    const c = document.createElement('canvas'); c.width = S; c.height = S;
    const e = document.createElement('canvas'); e.width = S; e.height = S;
    const n = document.createElement('canvas'); n.width = S; n.height = S;
    const g = c.getContext('2d');
    const h = e.getContext('2d');
    const k = n.getContext('2d');
    g.fillStyle = '#c8960c'; g.fillRect(0, 0, S, S);
    h.fillStyle = '#000'; h.fillRect(0, 0, S, S);
    k.fillStyle = '#8080ff'; k.fillRect(0, 0, S, S);
    const imgN = k.getImageData(0, 0, S, S);
    const nd = imgN.data;
    function setN(x, y, nx, ny, nz) {
      const i = (y * S + x) * 4;
      nd[i]     = Math.max(0, Math.min(255, (nx * 0.5 + 0.5) * 255));
      nd[i + 1] = Math.max(0, Math.min(255, (ny * 0.5 + 0.5) * 255));
      nd[i + 2] = Math.max(0, Math.min(255, (nz * 0.5 + 0.5) * 255));
      nd[i + 3] = 255;
    }
    let seed = 19;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    // Relaxed random packing — jittered positions, not a regular grid.
    const pts = [];
    const minD = 11;
    for (let tries = 0; tries < 18000 && pts.length < 4200; tries++) {
      const x = rnd() * S, y = rnd() * S;
      let ok = true;
      for (let j = pts.length - 1; j >= 0 && j >= pts.length - 28; j--) {
        const dx = x - pts[j][0], dy = y - pts[j][1];
        if (dx * dx + dy * dy < minD * minD) { ok = false; break; }
      }
      if (ok) pts.push([x, y, 4.4 + rnd() * 3.6, rnd()]);
    }
    for (let i = 0; i < pts.length; i++) {
      const cx = Math.round(pts[i][0]), cy = Math.round(pts[i][1]);
      const rad = pts[i][2], u = pts[i][3];
      const ir = Math.ceil(rad) + 1;
      const hue = 38 + u * 18;
      const lit = 55 + rnd() * 32;
      g.fillStyle = 'hsl(' + hue.toFixed(0) + ',94%,' + lit.toFixed(0) + '%)';
      g.beginPath(); g.arc(cx, cy, rad, 0, 6.3); g.fill();
      g.fillStyle = 'rgba(255,248,210,0.88)';
      g.beginPath(); g.arc(cx - rad * 0.30, cy - rad * 0.30, rad * 0.36, 0, 6.3); g.fill();
      g.strokeStyle = 'rgba(80,50,0,0.28)';
      g.lineWidth = 0.7;
      g.beginPath(); g.arc(cx, cy, rad, 0, 6.3); g.stroke();
      const hot = u < 0.22 || rnd() < 0.10;
      if (hot) {
        const a = 0.60 + rnd() * 0.40;
        h.fillStyle = 'rgba(255,240,170,' + a.toFixed(2) + ')';
        h.beginPath(); h.arc(cx, cy, rad * 0.75, 0, 6.3); h.fill();
        if (u < 0.08) {
          // plus-shaped sparkle
          g.fillStyle = 'rgba(255,255,245,0.95)';
          const r = rad * 1.6;
          g.fillRect(cx - r * 2.0, cy - r * 0.22, r * 4.0, r * 0.44);
          g.fillRect(cx - r * 0.22, cy - r * 2.0, r * 0.44, r * 4.0);
          h.fillStyle = 'rgba(255,250,220,0.95)';
          h.fillRect(cx - r * 1.6, cy - r * 0.18, r * 3.2, r * 0.36);
          h.fillRect(cx - r * 0.18, cy - r * 1.6, r * 0.36, r * 3.2);
        }
      }
      for (let dy = -ir; dy <= ir; dy++) {
        for (let dx = -ir; dx <= ir; dx++) {
          const px = cx + dx, py = cy + dy;
          if (px < 0 || py < 0 || px >= S || py >= S) continue;
          const d = Math.sqrt(dx * dx + dy * dy) / rad;
          if (d >= 1) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d * d));
          setN(px, py, dx / rad, -dy / rad, nz);
        }
      }
    }
    k.putImageData(imgN, 0, 0);
    const map = tagTex(new THREE.CanvasTexture(c));
    const emissiveMap = tagTex(new THREE.CanvasTexture(e));
    const normalMap = new THREE.CanvasTexture(n);
    try { if (THREE.LinearSRGBColorSpace) normalMap.colorSpace = THREE.LinearSRGBColorSpace; } catch (_) {}
    try { if (THREE.LinearEncoding != null) normalMap.encoding = THREE.LinearEncoding; } catch (_) {}
    normalMap.needsUpdate = true;
    [map, emissiveMap, normalMap].forEach(t => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(2.2, 2.2);
      t.anisotropy = 8;
      t.needsUpdate = true;
    });
    return { map: map, emissiveMap: emissiveMap, normalMap: normalMap };
  }

  function goldBootTex() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const lg = g.createLinearGradient(0, 0, 0, 128);
    lg.addColorStop(0, '#ffe27a');
    lg.addColorStop(0.45, '#f0c44a');
    lg.addColorStop(1, '#c99220');
    g.fillStyle = lg; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 700; i++) {
      const a = 0.45 + Math.random() * 0.55;
      g.fillStyle = Math.random() < 0.55 ? 'rgba(255,255,230,' + a + ')' : 'rgba(255,210,80,' + a + ')';
      g.beginPath(); g.arc(Math.random() * 128, Math.random() * 128, 0.6 + Math.random() * 1.8, 0, 7); g.fill();
    }
    return tagTex(new THREE.CanvasTexture(c));
  }

  function starTex() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = '#6a4814'; g.fillRect(0, 0, 64, 64);
    g.fillStyle = '#fff8ee';
    g.translate(32, 32);
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
      const b = a + Math.PI / 5;
      g.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
      g.lineTo(Math.cos(b) * 11, Math.sin(b) * 11);
    }
    g.closePath(); g.fill();
    return tagTex(new THREE.CanvasTexture(c));
  }

  function box(w, h, d, mat, x, y, z, parent, rot) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    m.castShadow = false; m.receiveShadow = false;
    if (parent) parent.add(m);
    return m;
  }
  function sphere(r, mat, x, y, z, parent, seg) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg || 12, seg || 10), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = false; m.receiveShadow = false;
    if (parent) parent.add(m);
    return m;
  }
  // Rounded limb: cylinder with spherical caps. Works on THREE r128 (no CapsuleGeometry).
  function capsule(r, len, mat, x, y, z, parent, seg) {
    seg = seg || 10;
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, Math.max(len, 0.05), seg), mat);
    const top = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(6, (seg / 2) | 0)), mat);
    const bot = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(6, (seg / 2) | 0)), mat);
    top.position.y = len / 2; bot.position.y = -len / 2;
    g.add(cyl); g.add(top); g.add(bot);
    g.position.set(x || 0, y || 0, z || 0);
    if (parent) parent.add(g);
    return g;
  }
  function lathe(profile, mat, parent, segs, x, y, z) {
    const pts = profile.map(p => new THREE.Vector2(p[0], p[1]));
    const m = new THREE.Mesh(new THREE.LatheGeometry(pts, segs || 24), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = false; m.receiveShadow = false;
    if (parent) parent.add(m);
    return m;
  }
  // A few large tapered ribbon locks along a gentle S-curve (not a cloud of boxes).
  function hairRibbon(pts, r0, r1, mat, parent, tubular, radial) {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
    tubular = tubular || 20; radial = radial || 8;
    const geo = new THREE.TubeGeometry(curve, tubular, r0, radial, false);
    const pos = geo.attributes.position;
    for (let i = 0; i <= tubular; i++) {
      const t = i / tubular;
      const r = r0 * (1 - t) + r1 * t;
      const scale = r / r0;
      const c = curve.getPoint(t);
      for (let j = 0; j <= radial; j++) {
        const k = (i * (radial + 1) + j) * 3;
        pos.array[k]     = c.x + (pos.array[k]     - c.x) * scale;
        pos.array[k + 1] = c.y + (pos.array[k + 1] - c.y) * scale;
        pos.array[k + 2] = c.z + (pos.array[k + 2] - c.z) * scale;
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = false; m.receiveShadow = false;
    if (parent) parent.add(m);
    return m;
  }

  P.make = function () {
    if (typeof THREE === 'undefined') throw new Error('THREE required');
    const mats = [];
    const addM = m => { mats.push(m); return m; };

    // Warm, light peach-tan skin (lighter than the previous muddy tan).
    const SKIN = 0xf9d6b0, SKIN_SH = 0xefc09a;
    const skin = addM(phong({ color: SKIN, shininess: 12, specular: 0x4a2e18 }));
    const skinSh = addM(phong({ color: SKIN_SH, shininess: 10, specular: 0x3a2414 }));
    const hairMap = hairMaps();
    const hairA = addM(phong({ color: 0xffe08a, map: hairMap, shininess: 14, specular: 0x554422, emissive: 0x2a2208 }));
    const hairB = addM(phong({ color: 0xfff6d8, map: hairMap, shininess: 22, specular: 0xaa9966, emissive: 0x3a2c0c }));
    const hairC = addM(phong({ color: 0xe8c45a, map: hairMap, shininess: 18, specular: 0x554422, emissive: 0x221a06 }));
    const capMap = hairCapMap();
    const hairCap = addM(phong({ color: 0xffe08a, map: capMap, shininess: 16, specular: 0x665522, emissive: 0x2a2208 }));
    const hairPart = addM(phong({ color: 0xc4923a, map: capMap, shininess: 10, specular: 0x443318, emissive: 0x1a1404 }));
    const seq = sequinMaps();
    const dressOpts = {
      color: 0xf0c010, map: seq.map, emissive: 0xaa7700,
      emissiveMap: seq.emissiveMap, normalMap: seq.normalMap,
      shininess: 48, specular: 0xffe08a
    };
    try { dressOpts.emissiveIntensity = 1.45; } catch (_) {}
    try { dressOpts.normalScale = new THREE.Vector2(1.35, 1.35); } catch (_) {}
    const dress = addM(phong(dressOpts));
    const dressDark = addM(phong(Object.assign({}, dressOpts, { color: 0xe8b40e, emissive: 0x4a2e00 })));
    const belt = addM(phong({ color: 0x6a4814, shininess: 40, specular: 0x665533 }));
    const starM = addM(phong({ color: 0xffffff, map: starTex(), shininess: 80, specular: 0xffffff, emissive: 0x333322 }));
    const gold = addM(phong({ color: 0xf0c44a, shininess: 90, specular: 0xfff0c0, emissive: 0x3a2800 }));
    const goldShiny = addM(phong({ color: 0xffe07a, shininess: 120, specular: 0xffffff, emissive: 0x5a3a00 }));
    const bootMap = goldBootTex();
    const bootM = addM(phong({ color: 0xffd24a, map: bootMap, shininess: 100, specular: 0xfff3c8, emissive: 0x3a2800 }));
    const bootSole = addM(phong({ color: 0xb88620, shininess: 40, specular: 0x665522 }));
    const lip = addM(phong({ color: 0xde8492, shininess: 78, specular: 0xffd4dc }));
    const lipHi = addM(phong({ color: 0xf4b8c0, shininess: 95, specular: 0xfff0f4 }));
    const eyeW = addM(lamb({ color: 0xfffaf4 }));
    const eyeP = addM(lamb({ color: 0x1a120e }));
    const irisM = addM(phong({ color: 0x5a7a62, shininess: 40, specular: 0xaac8b8 }));
    const irisRing = addM(lamb({ color: 0x3a4e40 }));
    const lash = addM(lamb({ color: 0x1a100c }));
    const brow = addM(lamb({ color: 0x3a2418 }));
    const micBlk = addM(phong({ color: 0x161616, shininess: 40, specular: 0x444444 }));
    const micGrille = addM(phong({ color: 0xc8cdd4, shininess: 80, specular: 0xffffff, emissive: 0x222222 }));

    const g = new THREE.Group();
    g.name = 'popstar';
    const rig = new THREE.Group(); rig.name = 'rig'; g.add(rig);
    const hip = new THREE.Group(); hip.name = 'hip'; hip.position.y = PR.hipY; rig.add(hip);

    // ---- legs: rounded capsules, not raw boxes ----
    function makeLeg(side) {
      const root = new THREE.Group(); root.position.set(side * PR.hipW * 0.22, 0, 0); hip.add(root);
      const thigh = new THREE.Group(); root.add(thigh);
      capsule(PR.thighW * 0.48, PR.thigh * 0.92, skin, 0, -PR.thigh / 2, 0, thigh, 12);
      const knee = new THREE.Group(); knee.position.y = -PR.thigh; thigh.add(knee);
      sphere(PR.thighW * 0.42, skinSh, 0, 0, 0, knee, 10);
      const shin = new THREE.Group(); knee.add(shin);
      // Shaped calf: thicker in the upper third, tapering to a slim ankle.
      lathe([
        [PR.shinW * 0.30, -0.05],
        [PR.shinW * 0.44, -0.9],
        [PR.shinW * 0.54, -2.15],
        [PR.shinW * 0.48, -3.6],
        [PR.shinW * 0.30, -6.2],
        [PR.shinW * 0.20, -PR.shin + 0.12]
      ], skinSh, shin, 14);
      const ankle = new THREE.Group(); ankle.position.y = -PR.shin; shin.add(ankle);
      const boot = new THREE.Group(); ankle.add(boot);
      boot.position.y = -0.58;
      // Gold high-heel: slim ankle cuff, pointed toe, stiletto post to the ground.
      const cuff = sphere(0.36, bootM, 0, -0.08, 0.04, boot, 10);
      cuff.scale.set(1.05, 0.7, 1.0);
      const vamp = sphere(0.38, bootM, 0, -0.55, 0.38, boot, 10);
      vamp.scale.set(0.95, 0.55, 1.55);
      const toe = sphere(0.20, bootM, 0, -PR.bootH + 0.16, 0.88, boot, 8);
      toe.scale.set(0.85, 0.42, 1.25);
      box(0.50, 0.07, 0.70, bootSole, 0, -PR.bootH, 0.58, boot);
      const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.10, PR.bootH * 0.78, 8), bootM);
      heel.position.set(0, -PR.bootH * 0.50, -0.22); boot.add(heel);
      sphere(0.08, bootSole, 0, -PR.bootH, -0.22, boot, 6);
      return { root: root, thigh: thigh, knee: knee, shin: shin, ankle: ankle, boot: boot, side: side };
    }
    const leftLeg = makeLeg(-1), rightLeg = makeLeg(1);

    // ---- torso / sequinned mini-dress: defined waist, hips, spaghetti straps ----
    const torso = new THREE.Group(); torso.name = 'torso'; hip.add(torso);
    lathe([
      [PR.hipW * 0.54, -0.20],
      [PR.hipW * 0.52, 0.25],
      [PR.hipW * 0.46, 1.05],
      [PR.waistW * 0.44, 2.20],
      [PR.waistW * 0.42, 2.70],
      [PR.chestW * 0.40, 3.45],
      [PR.chestW * 0.52, 4.40],
      [PR.chestW * 0.55, 4.95],
      [PR.chestW * 0.48, 5.38],
      [PR.chestW * 0.32, 5.55]
    ], dress, torso, 28);
    const bustL = sphere(0.88, dress, -0.68, 4.58, 0.58, torso, 12);
    bustL.scale.set(1.08, 0.88, 0.92);
    const bustR = sphere(0.88, dress,  0.68, 4.58, 0.58, torso, 12);
    bustR.scale.set(1.08, 0.88, 0.92);
    // Spaghetti straps over the shoulders (as in the t1136 ref).
    function strapPts(side) {
      return [
        [side * 0.62, 4.85, 0.55],
        [side * 0.95, 5.55, 0.18],
        [side * 1.12, 5.82, -0.12],
        [side * 0.70, 5.05, -0.58],
        [side * 0.40, 4.55, -0.50]
      ];
    }
    hairRibbon(strapPts(-1), 0.075, 0.065, dress, torso, 12, 6);
    hairRibbon(strapPts( 1), 0.075, 0.065, dress, torso, 12, 6);
    // Brown belt + a real 5-point star buckle on the front.
    const beltM = new THREE.Mesh(new THREE.TorusGeometry(PR.waistW * 0.50, 0.16, 8, 24), belt);
    beltM.rotation.x = Math.PI / 2; beltM.position.set(0, 2.35, 0.06); torso.add(beltM);
    const starShape = new THREE.Shape();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
      const b = a + Math.PI / 5;
      const fn = i === 0 ? 'moveTo' : 'lineTo';
      starShape[fn](Math.cos(a) * 0.42, Math.sin(a) * 0.42);
      starShape.lineTo(Math.cos(b) * 0.17, Math.sin(b) * 0.17);
    }
    starShape.closePath();
    let starGeo;
    try {
      starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.10, bevelEnabled: false, steps: 1, amount: 0.10 });
    } catch (_) {
      starGeo = new THREE.CircleGeometry(0.42, 5);
    }
    const starBuckle = new THREE.Mesh(starGeo, starM);
    starBuckle.position.set(0, 2.35, 1.08);
    starBuckle.scale.set(1.15, 1.15, 1);
    torso.add(starBuckle);

    const skirt = new THREE.Group(); hip.add(skirt);
    lathe([
      [PR.hipW * 0.54,  0.30],
      [PR.hipW * 0.55, -0.85],
      [PR.hipW * 0.56, -1.85],
      [PR.hipW * 0.58, -2.55],
      [PR.hipW * 0.62, -3.25],
      [PR.hipW * 0.52, -3.45]
    ], dress, skirt, 28);

    // Fine twinkling glints — small, many, not chunky plus signs
    const glints = [];
    const glintMat = new THREE.MeshBasicMaterial({
      color: 0xfff8d8, fog: false, transparent: true, opacity: 0.85,
      depthWrite: false, depthTest: true
    });
    function addGlint(parent, x, y, z, s) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(s, 6, 6), glintMat);
      m.position.set(x, y, z);
      parent.add(m);
      glints.push(m);
    }
    const GLINTS = [
      [torso, -0.85, 4.55, 1.18, 0.045], [torso,  0.70, 4.85, 1.20, 0.05],
      [torso,  0.15, 4.20, 1.16, 0.04],  [torso, -0.40, 3.40, 1.02, 0.045],
      [torso,  1.05, 3.55, 0.92, 0.04],  [torso, -1.10, 4.15, 0.88, 0.04],
      [torso,  0.55, 2.50, 0.85, 0.035], [torso, -0.20, 1.55, 1.00, 0.04],
      [torso,  1.25, 4.60, 0.50, 0.035], [torso, -1.30, 4.70, 0.48, 0.03],
      [torso,  0.90, 5.10, 0.70, 0.035], [torso, -0.70, 5.00, 0.72, 0.03],
      [skirt, -1.10, -0.70, 1.18, 0.045], [skirt,  0.90, -1.10, 1.20, 0.05],
      [skirt,  0.10, -1.85, 1.14, 0.04],  [skirt, -0.70, -2.40, 1.12, 0.04],
      [skirt,  1.20, -2.55, 1.05, 0.035], [skirt,  0.35, -3.15, 1.16, 0.045],
      [skirt, -1.35, -1.50, 0.68, 0.035], [skirt,  1.40, -1.70, 0.62, 0.03],
      [skirt, -0.20, -0.40, 1.22, 0.04],  [skirt,  0.60, -2.90, 1.10, 0.035]
    ];
    GLINTS.forEach(a => addGlint.apply(null, a));

    // ---- shoulders / rounded arms ----
    const chestTop = new THREE.Group(); chestTop.position.y = PR.torso; torso.add(chestTop);
    // collarbone / upper chest skin
    const collar = sphere(0.7, skin, 0, -0.15, 0.20, chestTop, 10);
    collar.scale.set(1.8, 0.45, 1.0);

    // A 3-phalanx finger. Local -Y is along the finger; curlX bends it closed.
    function makeFinger(parent, x, y, z, rot, r, lens, curls) {
      const root = new THREE.Group();
      root.position.set(x, y, z);
      root.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
      parent.add(root);
      let node = root;
      for (let i = 0; i < lens.length; i++) {
        const len = lens[i], rr = r * (1 - i * 0.12);
        capsule(rr, len, skin, 0, -len / 2, 0, node, 6);
        if (i < lens.length - 1) {
          const nxt = new THREE.Group();
          nxt.position.y = -len;
          nxt.rotation.x = curls[i] || 0;
          node.add(nxt);
          node = nxt;
        }
      }
      return root;
    }
    function makeArm(side, grip) {
      const sh = new THREE.Group();
      sh.position.set(side * (PR.shoulderW * 0.52), -0.2, 0);
      chestTop.add(sh);
      // Slim shoulder: a mild taper at the top of the upper arm, not a lumpy ball.
      const deltoid = sphere(0.38, skin, side * 0.03, -0.16, 0, sh, 12);
      deltoid.scale.set(1.02, 1.12, 1.00);
      const upper = new THREE.Group(); sh.add(upper);
      capsule(0.40, PR.upperArm * 0.92, skin, 0, -PR.upperArm / 2, 0, upper, 10);
      const capBlend = sphere(0.40, skin, 0, -0.08, 0, upper, 10);
      capBlend.scale.set(1.04, 0.80, 1.00);
      const elbow = new THREE.Group(); elbow.position.y = -PR.upperArm; upper.add(elbow);
      sphere(0.42, skin, 0, 0, 0, elbow, 8);
      const lower = new THREE.Group(); elbow.add(lower);
      capsule(0.40, PR.lowerArm * 0.90, skin, 0, -PR.lowerArm / 2, 0, lower, 10);
      // gold bangles as thin toruses
      for (const [yy, rr] of [[-0.32, 0.50], [-0.52, 0.52], [-0.70, 0.48]]) {
        const b = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.06, 6, 14), goldShiny);
        b.rotation.x = Math.PI / 2; b.position.y = yy; lower.add(b);
      }
      const wrist = new THREE.Group(); wrist.position.y = -PR.lowerArm; lower.add(wrist);
      const hand = new THREE.Group(); wrist.add(hand);
      // Compact palm so it does not swallow the fingers into a mitten.
      const palm = sphere(0.20, skin, 0, -0.30, 0.00, hand, 10);
      palm.scale.set(grip ? 0.90 : 0.80, 1.05, grip ? 0.70 : 0.55);
      const heel = sphere(0.13, skin, 0, -0.14, -0.02, hand, 8);
      heel.scale.set(0.80, 0.65, 0.60);
      if (grip) {
        // Handle along +Z at (0, -0.44). Align each finger so local X = handle axis,
        // then curl around X (around the mic), leaving a visible gap between fingers.
        function wrapFinger(zK, aroundAng, r, lens, curls) {
          const g = new THREE.Group();
          g.position.set(0, -0.44, zK);
          g.rotation.order = 'YXZ';
          g.rotation.set(aroundAng, Math.PI / 2, 0);
          hand.add(g);
          const lift = 0.085 + r; // handle radius ~0.08 plus finger
          makeFinger(g, 0, -lift, 0, [0, 0, 0], r, lens, curls);
        }
        // Open C-curl so each phalanx reads; knuckles spaced along the handle.
        wrapFinger( 0.34,  0.50, 0.085, [0.26, 0.18, 0.13], [-0.95, -1.00]); // index
        wrapFinger( 0.18,  0.62, 0.090, [0.28, 0.18, 0.13], [-1.00, -1.05]);
        wrapFinger( 0.02,  0.70, 0.088, [0.26, 0.17, 0.12], [-1.00, -1.05]);
        wrapFinger(-0.12,  0.58, 0.078, [0.22, 0.15, 0.11], [-0.95, -0.98]); // pinky
        // Thumb opposes from the other side, kept short so it does not poke out.
        wrapFinger( 0.16, -0.75, 0.088, [0.20, 0.14, 0.10], [-0.80, -0.70]);
        palm.position.set(0.10, -0.28, 0.00);
        palm.scale.set(0.75, 0.95, 0.62);
      } else {
        // Relaxed, slightly curved fingers (not a sausage stump).
        const curls = [0.35, 0.30];
        makeFinger(hand, -0.16, -0.58, 0.06, [0.15, 0,  0.08], 0.052, [0.24, 0.16, 0.12], curls);
        makeFinger(hand, -0.05, -0.60, 0.08, [0.18, 0,  0.02], 0.055, [0.26, 0.17, 0.13], curls);
        makeFinger(hand,  0.06, -0.60, 0.07, [0.18, 0, -0.02], 0.053, [0.25, 0.16, 0.12], curls);
        makeFinger(hand,  0.16, -0.56, 0.04, [0.14, 0, -0.08], 0.046, [0.20, 0.14, 0.10], curls);
        makeFinger(hand,  0.16, -0.32, 0.10, [0.35, 0.7, -0.6], 0.056, [0.18, 0.14, 0.10], [0.40, 0.35]);
      }
      return { sh: sh, upper: upper, elbow: elbow, lower: lower, wrist: wrist, hand: hand, side: side };
    }
    const leftArm = makeArm(-1, false), rightArm = makeArm(1, true);

    // Slim handheld mic, parented in the right fist. +Z is the grille.
    // Fingers are built around this local pose — aimMic must not twist it out of the grip.
    const mic = new THREE.Group();
    rightArm.hand.add(mic);
    mic.position.set(0.00, -0.44, 0.08);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.088, 0.92, 12), micBlk);
    handle.rotation.x = Math.PI / 2; handle.position.set(0, 0, 0.36); mic.add(handle);
    const grille = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), micGrille);
    grille.position.set(0, 0, 0.90); grille.scale.set(0.95, 0.95, 1.12); mic.add(grille);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.080, 0.070, 0.10, 10), micBlk);
    cap.rotation.x = Math.PI / 2; cap.position.set(0, 0, 0.74); mic.add(cap);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.016, 6, 14), micBlk);
    ring.position.set(0, 0, 0.78); mic.add(ring);

    // ---- neck + smoother head ----
    const neck = new THREE.Group(); neck.position.y = PR.torso + PR.neck * 0.15; torso.add(neck);
    // Tapered neck that blends into the jaw — no hard collar cut.
    capsule(0.36, PR.neck * 0.85, skin, 0, PR.neck * 0.42, 0.02, neck, 14);
    const neckTop = sphere(0.42, skin, 0, PR.neck * 0.78, 0.04, neck, 14);
    neckTop.scale.set(0.92, 0.62, 0.90);
    const choker = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.06, 6, 16), goldShiny);
    choker.rotation.x = Math.PI / 2; choker.position.set(0, 0.14, 0.04); neck.add(choker);

    const head = new THREE.Group(); head.position.y = PR.neck; neck.add(head);
    const hw = PR.headH * 0.74, hd = PR.headH * 0.76;
    // Soft oval cranium + a small tapered chin, overlapped so the jaw is not a second ball.
    const cranium = sphere(PR.headH * 0.50, skin, 0, PR.headH * 0.50, 0.04, head, 22);
    cranium.scale.set(0.88, 1.12, 0.94);
    const jaw = sphere(PR.headH * 0.28, skin, 0, PR.headH * 0.20, 0.10, head, 18);
    jaw.scale.set(0.78, 0.68, 0.86);
    const chin = sphere(0.22, skin, 0, PR.headH * 0.06, 0.16, head, 14);
    chin.scale.set(0.85, 0.70, 0.90);
    // Smooth joint: a throat sphere sits between neck top and the chin.
    const throat = sphere(0.34, skin, 0, -0.06, 0.08, head, 14);
    throat.scale.set(0.80, 0.70, 0.78);
    const earL = sphere(0.18, skin, -hw * 0.54, PR.headH * 0.48, 0.00, head, 10);
    earL.scale.set(0.50, 1.05, 0.70);
    const earR = sphere(0.18, skin,  hw * 0.54, PR.headH * 0.48, 0.00, head, 10);
    earR.scale.set(0.50, 1.05, 0.70);
    // Thin gold hoops hanging from the lobes, not a chunky ball at the jaw.
    const hoopGeo = new THREE.TorusGeometry(0.16, 0.028, 6, 16);
    const hoopL = new THREE.Mesh(hoopGeo, goldShiny);
    hoopL.position.set(-hw * 0.56, PR.headH * 0.34, 0.02); hoopL.rotation.x = 0.15; head.add(hoopL);
    const hoopR = new THREE.Mesh(hoopGeo, goldShiny);
    hoopR.position.set( hw * 0.56, PR.headH * 0.34, 0.02); hoopR.rotation.x = 0.15; head.add(hoopR);

    const eyeY = PR.headH * 0.54, eyeZ = hd * 0.58, eyeX = 0.34;
    const shadowM = addM(phong({ color: 0xe0b8a4, shininess: 8, specular: 0x221810 }));
    function addEye(sx) {
      // Almond eye white — the iris is smaller and partly covered by the upper lid,
      // so it does not read as a googly black dot on a white ball.
      const w = sphere(0.20, eyeW, sx * eyeX, eyeY - 0.01, eyeZ + 0.06, head, 12);
      w.scale.set(1.26, 0.78, 0.52);
      const iris = sphere(0.078, irisM, sx * eyeX, eyeY - 0.018, eyeZ + 0.155, head, 12);
      iris.scale.set(1.04, 0.98, 0.72);
      const ring = sphere(0.080, irisRing, sx * eyeX, eyeY - 0.018, eyeZ + 0.148, head, 10);
      ring.scale.set(1.06, 1.00, 0.55);
      sphere(0.030, eyeP, sx * eyeX, eyeY - 0.020, eyeZ + 0.198, head, 10);
      sphere(0.015, eyeW, sx * eyeX - 0.026, eyeY + 0.000, eyeZ + 0.232, head, 6);
      const lidMk = sphere(0.20, shadowM, sx * eyeX, eyeY + 0.07, eyeZ + 0.04, head, 8);
      lidMk.scale.set(1.38, 0.34, 0.55);
      // Slight upper lid over the top of the iris, not a sleepy droop.
      const lid = sphere(0.185, skin, sx * eyeX, eyeY + 0.08, eyeZ + 0.13, head, 10);
      lid.scale.set(1.32, 0.34, 0.55);
      const line = sphere(0.16, lash, sx * eyeX, eyeY + 0.10, eyeZ + 0.15, head, 6);
      line.scale.set(1.40, 0.15, 0.48);
      // Individual lashes fanning up and out.
      for (let i = -2; i <= 2; i++) {
        const u = i / 2;
        const lx = sx * eyeX + sx * u * 0.18;
        const ly = eyeY + 0.15 + 0.02 * Math.abs(u);
        const lz = eyeZ + 0.15;
        const ls = capsule(0.012, 0.11, lash, lx, ly, lz, head, 5);
        ls.rotation.z = sx * (-0.25 - u * 0.28);
        ls.rotation.x = -0.28;
      }
      // Soft continuous arch: peak above the iris, inner slightly up, outer gently down.
      const by = eyeY + 0.30, bz = eyeZ + 0.03;
      hairRibbon([
        [sx * (eyeX - 0.20), by + 0.000, bz - 0.01],
        [sx * (eyeX - 0.07), by + 0.055, bz + 0.02],
        [sx * (eyeX + 0.07), by + 0.050, bz + 0.02],
        [sx * (eyeX + 0.21), by - 0.018, bz - 0.02]
      ], 0.030, 0.016, brow, head, 10, 6);
    }
    addEye(-1); addEye(1);
    // Nose blended into the face: a shallow skin-colored ridge, barely proud of the
    // cheeks — not a darker detached ball floating in front of the mouth.
    const n0 = sphere(0.10, skin, 0, PR.headH * 0.50, eyeZ + 0.04, head, 10);
    n0.scale.set(0.50, 0.90, 0.48);
    const n1 = sphere(0.105, skin, 0, PR.headH * 0.42, eyeZ + 0.08, head, 10);
    n1.scale.set(0.55, 1.05, 0.62);
    const n2 = sphere(0.10, skin, 0, PR.headH * 0.345, eyeZ + 0.12, head, 10);
    n2.scale.set(0.72, 0.70, 0.70);
    // Slight smile: wider, softer pink lips with lifted corners.
    const mouth = sphere(0.135, lip, 0, PR.headH * 0.168, eyeZ + 0.18, head, 10);
    mouth.scale.set(1.38, 0.28, 0.55);
    const lowerLip = sphere(0.115, lip, 0, PR.headH * 0.148, eyeZ + 0.19, head, 10);
    lowerLip.scale.set(1.18, 0.24, 0.52);
    const cL = sphere(0.052, lip, -0.165, PR.headH * 0.178, eyeZ + 0.155, head, 8);
    cL.scale.set(1.05, 0.55, 0.70);
    const cR = sphere(0.052, lip,  0.165, PR.headH * 0.178, eyeZ + 0.155, head, 8);
    cR.scale.set(1.05, 0.55, 0.70);
    const mouthHi = sphere(0.085, lipHi, 0, PR.headH * 0.178, eyeZ + 0.25, head, 8);
    mouthHi.scale.set(1.15, 0.20, 0.45);
    // Soft blended blush — large, flat, close to the new lighter skin.
    const cheekM = addM(phong({ color: 0xf0c8b4, shininess: 10, specular: 0x332018 }));
    const chL = sphere(0.32, cheekM, -0.42, PR.headH * 0.34, eyeZ * 0.62, head, 10);
    chL.scale.set(1.15, 0.80, 0.55);
    const chR = sphere(0.32, cheekM,  0.42, PR.headH * 0.34, eyeZ * 0.62, head, 10);
    chR.scale.set(1.15, 0.80, 0.55);

    // ---- long wavy blonde hair: side-parted, past the chest, face left clear ----
    const hair = new THREE.Group(); hair.position.y = PR.headH; head.add(hair);
    // Solid dense blonde cap covering the whole scalp. Shifted slightly back so
    // the front edge is a hairline above the brows, not a visor over the eyes.
    const scalp = sphere(1.26, hairCap, 0, -1.00, -0.28, hair, 24);
    scalp.scale.set(1.12, 1.10, 1.00);
    // Rotate so the painted side-part in the cap texture sits on her left.
    scalp.rotation.y = 0.36;
    // A little extra volume on top — skull-shaped, not a flat disc lid.
    const topVol = sphere(0.85, hairCap, 0.04, -0.18, -0.22, hair, 20);
    topVol.scale.set(1.16, 0.55, 1.05);
    topVol.rotation.y = 0.36;
    const sideR = sphere(0.62, hairCap,  0.62, -0.58, -0.22, hair, 16);
    sideR.scale.set(1.06, 0.90, 0.95);
    const sideL = sphere(0.56, hairCap, -0.58, -0.60, -0.20, hair, 16);
    sideL.scale.set(1.04, 0.88, 0.95);
    // Soft side part: a shallow darker-blonde groove, cap stays solid underneath.
    hairRibbon([
      [-0.22, -0.52,  0.72],
      [-0.30, -0.08,  0.20],
      [-0.28, -0.02, -0.25],
      [-0.18, -0.30, -0.80]
    ], 0.028, 0.022, hairPart, hair, 12, 6);

    // Hair grows from a side parting over the scalp. Skull in hair-space:
    // centre (0, -1.08, -0.08). lon 0 = +Z (front), +PI/2 = +X (her right).
    function skullPt(lat, lon, R) {
      R = R == null ? 1.20 : R;
      const cx = 0, cy = -1.08, cz = -0.22;
      return [
        cx + R * Math.sin(lat) * Math.sin(lon),
        cy + R * Math.cos(lat),
        cz + R * Math.sin(lat) * Math.cos(lon)
      ];
    }
    const PART_LON = -0.36; // side part on her left
    function lockFromPart(lat0, lon0, dLon, drop, n, hug) {
      const pts = [];
      n = n || 14;
      hug = hug == null ? 0.58 : hug;
      // Buried root so the open tube end is hidden inside the under-scalp (no horn).
      pts.push(skullPt(lat0, lon0, 0.92));
      pts.push(skullPt(lat0, lon0, 1.08));
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        // Stay on the crown (small lat) while moving in lon to the side;
        // only then drop down — never sweep across the face.
        const lon = lon0 + dLon * Math.min(1, t * 1.05);
        const lat = lat0 + Math.pow(Math.max(0, t - 0.38), 1.35) * 1.15;
        let p = skullPt(Math.min(lat, 1.35), lon, 1.22);
        if (t > hug) {
          const k = (t - hug) / (1 - hug);
          p = [p[0] + dLon * 0.15 * k, p[1] - drop * k * k, p[2] - 0.12 * k];
        }
        pts.push(p);
      }
      return pts;
    }
    // A few highlight strands lying on the solid cap — not coverage, the cap is the volume.
    const CROWN = [
      { lat: 0.18, lon: PART_LON + 0.10, dLon:  0.90, drop: 2.4, r0: 0.07, r1: 0.03, mat: hairB, n: 14, hug: 0.62 },
      { lat: 0.36, lon: PART_LON + 0.10, dLon:  1.10, drop: 3.0, r0: 0.07, r1: 0.03, mat: hairB, n: 14, hug: 0.58 },
      { lat: 0.22, lon: PART_LON - 0.10, dLon: -0.55, drop: 2.2, r0: 0.06, r1: 0.028, mat: hairB, n: 12, hug: 0.60 }
    ];
    CROWN.forEach(L => {
      hairRibbon(lockFromPart(L.lat, L.lon, L.dLon, L.drop, L.n, L.hug), L.r0, L.r1, L.mat, hair, 24, 8);
    });

    function wavePts(x0, y0, z0, len, side, phase, flare, amp, n, zAmp) {
      n = n || 14;
      zAmp = zAmp == null ? 0.28 : zAmp;
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const te = t * t * (3 - 2 * t);
        const tw = Math.pow(t, 0.55);
        const y = y0 - t * len;
        const x = x0 + side * flare * te + side * amp * tw * Math.sin(phase + t * Math.PI * 5.2);
        const z = z0 + zAmp * tw * Math.sin(phase * 0.7 + t * Math.PI * 3.4) - 0.18 * te;
        pts.push([x, y, z]);
      }
      return pts;
    }
    const LOCKS = [
      { x: 0.28, y: -0.28, z: -0.05, len: 12.2, ph: 0.2, fl: 0.85, amp: 0.62, r0: 0.28, r1: 0.12, mat: hairB, za: 0.30, side:  1 },
      { x: 0.46, y: -0.34, z:  0.22, len: 11.6, ph: 1.3, fl: 0.70, amp: 0.56, r0: 0.24, r1: 0.11, mat: hairA, za: 0.26, side:  1 },
      { x: 0.62, y: -0.38, z: -0.15, len: 11.8, ph: 2.1, fl: 0.55, amp: 0.50, r0: 0.22, r1: 0.10, mat: hairC, za: 0.24, side:  1 },
      { x: 0.78, y: -0.42, z:  0.18, len: 10.8, ph: 0.7, fl: 0.40, amp: 0.38, r0: 0.20, r1: 0.10, mat: hairA, za: 0.20, side:  1 },
      { x: 0.92, y: -0.46, z:  0.02, len: 10.2, ph: 1.8, fl: 0.28, amp: 0.32, r0: 0.16, r1: 0.08, mat: hairB, za: 0.16, side:  1 },
      // lighter side of the part (her left)
      { x: -0.48, y: -0.32, z:  0.10, len: 11.4, ph: 0.5, fl: 0.65, amp: 0.52, r0: 0.22, r1: 0.10, mat: hairA, za: 0.24, side: -1 },
      { x: -0.66, y: -0.38, z: -0.12, len: 11.0, ph: 1.6, fl: 0.48, amp: 0.40, r0: 0.20, r1: 0.10, mat: hairC, za: 0.20, side: -1 },
      { x: -0.84, y: -0.44, z:  0.16, len: 10.4, ph: 2.4, fl: 0.30, amp: 0.34, r0: 0.16, r1: 0.08, mat: hairB, za: 0.16, side: -1 }
    ];
    LOCKS.forEach(L => {
      hairRibbon(wavePts(L.x, L.y, L.z, L.len, L.side, L.ph, L.fl, L.amp, 20, L.za), L.r0, L.r1, L.mat, hair, 32, 8);
    });
    // Face-framing ripples — thinner, tighter S-curves so the sides are not a flat curtain.
    const FACE_FRAME = [
      { x: 0.58, y: -0.36, z:  0.18, len: 11.2, ph: 0.4, fl: 0.35, amp: 0.58, r0: 0.14, r1: 0.06, za: 0.28, side:  1 },
      { x: 0.72, y: -0.40, z:  0.08, len: 10.8, ph: 1.8, fl: 0.28, amp: 0.50, r0: 0.12, r1: 0.055, za: 0.24, side:  1 },
      { x: -0.55, y: -0.26, z:  0.36, len: 11.0, ph: 0.9, fl: 0.32, amp: 0.54, r0: 0.15, r1: 0.07, za: 0.30, side: -1 }
    ];
    FACE_FRAME.forEach(L => {
      hairRibbon(wavePts(L.x, L.y, L.z, L.len, L.side, L.ph, L.fl, L.amp, 22, L.za), L.r0, L.r1, hairB, hair, 28, 7);
    });
    // Highlight strands: thinner, paler, higher-frequency ripples woven through the mass.
    const HI = [
      { x: 0.30, y: -0.20, z:  0.12, len: 12.0, ph: 0.9, fl: 0.75, amp: 0.62, r0: 0.11, r1: 0.05, za: 0.30, side:  1 },
      { x: 0.60, y: -0.26, z: -0.05, len: 11.4, ph: 2.6, fl: 0.50, amp: 0.55, r0: 0.10, r1: 0.045, za: 0.26, side:  1 },
      { x: -0.50, y: -0.24, z:  0.08, len: 11.2, ph: 1.4, fl: 0.52, amp: 0.58, r0: 0.10, r1: 0.045, za: 0.28, side: -1 }
    ];
    HI.forEach(L => {
      hairRibbon(wavePts(L.x, L.y, L.z, L.len, L.side, L.ph, L.fl, L.amp, 22, L.za), L.r0, L.r1, hairB, hair, 28, 6);
    });
    // Side-swept fringe from the left part, across the forehead, ending beside the right eye.
    // Stays ABOVE the eyes so the face stays clear.
    hairRibbon([
      [-0.32, -0.22, 0.48], [-0.04, -0.38, 0.82], [0.26, -0.58, 0.78], [0.50, -0.90, 0.42]
    ], 0.055, 0.03, hairB, hair, 14, 7);
    hairRibbon([
      [-0.24, -0.28, 0.40], [0.08, -0.48, 0.70], [0.36, -0.78, 0.52], [0.52, -1.10, 0.26]
    ], 0.045, 0.025, hairA, hair, 14, 7);
    // Back / side curtains, long past the chest.
    const BACK = [
      { x: 0.00, y: -0.10, z: -0.95, len: 12.4, ph: 0.3, fl: 0.08, amp: 0.22, r0: 0.70, r1: 0.20, mat: hairA, side: 1, za: 0.14 },
      { x: 0.45, y: -0.18, z: -0.92, len: 12.0, ph: 1.1, fl: 0.30, amp: 0.28, r0: 0.48, r1: 0.16, mat: hairC, side: 1, za: 0.16 },
      { x: 0.45, y: -0.18, z: -0.92, len: 12.0, ph: 1.8, fl: 0.30, amp: 0.28, r0: 0.48, r1: 0.16, mat: hairB, side: -1, za: 0.16 }
    ];
    BACK.forEach(L => {
      hairRibbon(wavePts(L.x * (L.side === -1 ? -1 : 1), L.y, L.z, L.len, L.side, L.ph, L.fl, L.amp, 20, L.za), L.r0, L.r1, L.mat, hair, 32, 8);
    });

    const parts = {
      g: g, rig: rig, hip: hip, torso: torso, skirt: skirt, chestTop: chestTop,
      neck: neck, head: head, hair: hair, mic: mic, glints: glints,
      leftLeg: leftLeg, rightLeg: rightLeg, leftArm: leftArm, rightArm: rightArm,
      mats: mats, dressMat: dress
    };

    P.applyPose(parts, P.stepState(0));
    P.dressVisible(parts);
    return parts;
  };

  // Keep her crisp and fully visible at any distance: no fog, no fade, not culled,
  // and her own fill light so the gold dress and blonde hair stay vivid.
  P.dressVisible = function (parts) {
    const g = parts && parts.g;
    if (!g) return parts;
    const mats = parts.mats || [];
    const applyMat = m => {
      if (!m) return;
      m.fog = false;
      m.transparent = false;
      m.opacity = 1;
      m.depthWrite = true;
      m.depthTest = true;
      try { m.alphaTest = 0; } catch (_) {}
      try { if (m.alphaMap) m.alphaMap = null; } catch (_) {}
      try { m.toneMapped = false; } catch (_) {}
      try {
        const ds = (typeof THREE !== 'undefined' && THREE.DoubleSide != null) ? THREE.DoubleSide : 2;
        m.side = ds;
      } catch (_) {}
    };
    mats.forEach(applyMat);
    g.name = g.name || 'popstar';
    g.frustumCulled = false;
    g.traverse(function (o) {
      o.frustumCulled = false;
      if (o.material) [].concat(o.material).forEach(applyMat);
      if (o.geometry) {
        try {
          o.geometry.computeBoundingSphere();
          if (o.geometry.boundingSphere) {
            o.geometry.boundingSphere.radius = Math.max(o.geometry.boundingSphere.radius, 48);
          }
        } catch (_) {}
      }
    });
    try {
      if (typeof THREE !== 'undefined' && THREE.Sphere) {
        g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 16, 0), 56);
      }
    } catch (_) {}
    if (!parts.light && typeof THREE !== 'undefined' && THREE.PointLight) {
      const lit = new THREE.PointLight(0xfff2c8, 1.6, 90, 1.2);
      lit.position.set(0, 18, 5);
      lit.frustumCulled = false;
      lit.name = 'popstarFill';
      g.add(lit);
      parts.light = lit;
    }
    return parts;
  };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // Simple 2-bone IK in the thigh-shin plane. Limbs hang along local -Y.
  function ikLeg(leg, hipWorld, footTarget, lenA, lenB, extraBend) {
    const dx = footTarget.x - hipWorld.x;
    const dy = footTarget.y - hipWorld.y;
    const dz = footTarget.z - hipWorld.z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const reach = Math.max(0.2, Math.min(lenA + lenB - 0.18, dist));
    const down = Math.max(0.2, hipWorld.y - footTarget.y);
    const thighSwing = Math.atan2(dz, down);
    const abd = clamp(Math.atan2(dx, down), -0.16, 0.16);
    const cosK = (lenA * lenA + lenB * lenB - reach * reach) / (2 * lenA * lenB);
    let kneeBend = Math.PI - Math.acos(clamp(cosK, -1, 1));
    const cosH = (lenA * lenA + reach * reach - lenB * lenB) / (2 * lenA * reach);
    const hipBend = Math.acos(clamp(cosH, -1, 1));
    kneeBend = Math.max(0.16 + (extraBend || 0), kneeBend);
    // Always subtract hipBend: for a rear foot the thigh must go further back so
    // the +rotX knee bend can still reach behind the hip.
    const thighX = thighSwing - hipBend;
    leg.root.rotation.set(0, 0, 0);
    leg.thigh.rotation.set(thighX, 0, abd);
    leg.knee.rotation.set(kneeBend, 0, 0);
    leg.ankle.rotation.set(-(thighX + kneeBend), 0, -abd);
  }

  const _down = /* lazily */ { v: null, tmp: null };
  function v3(x, y, z) { return new THREE.Vector3(x, y, z); }
  function ltw(obj, x, y, z, out) {
    const v = out || v3(0, 0, 0);
    v.set(x || 0, y || 0, z || 0);
    obj.updateWorldMatrix(true, false);
    return obj.localToWorld(v);
  }

  // 2-bone arm IK: point the shoulder's -Y toward the target, bend the elbow toward a pole.
  function ikArm(arm, target, pole, lenA, lenB) {
    const sh = ltw(arm.sh, 0, 0, 0);
    const to = v3(target.x - sh.x, target.y - sh.y, target.z - sh.z);
    const dist = to.length();
    const maxR = lenA + lenB - 0.06;
    const minR = 0.25;
    const reach = clamp(dist, minR, maxR);
    const cosK = (lenA * lenA + lenB * lenB - reach * reach) / (2 * lenA * lenB);
    const kneeBend = Math.PI - Math.acos(clamp(cosK, -1, 1));
    const cosH = (lenA * lenA + reach * reach - lenB * lenB) / (2 * lenA * reach);
    const hipBend = Math.acos(clamp(cosH, -1, 1));
    if (dist > 1e-5) to.multiplyScalar(1 / dist);
    else to.set(0, -1, 0);
    const qAim = new THREE.Quaternion().setFromUnitVectors(v3(0, -1, 0), to);
    const poleDir = v3(pole.x - sh.x, pole.y - sh.y, pole.z - sh.z);
    let axis = v3(0, 0, 0).crossVectors(to, poleDir);
    if (axis.lengthSq() < 1e-6) {
      axis.crossVectors(to, v3(0, 0, 1));
      if (axis.lengthSq() < 1e-6) axis.set(1, 0, 0);
    }
    axis.normalize();
    const qBend = new THREE.Quaternion().setFromAxisAngle(axis, -hipBend);
    qAim.premultiply(qBend);
    const parent = arm.sh.parent;
    parent.updateWorldMatrix(true, false);
    const parentQ = new THREE.Quaternion();
    parent.getWorldQuaternion(parentQ);
    arm.sh.quaternion.copy(parentQ.invert().multiply(qAim));
    arm.elbow.rotation.set(kneeBend, 0, 0);
    arm.elbow.quaternion.setFromEuler(arm.elbow.rotation);
  }

  function lerpV(a, b, t, out) {
    out = out || v3(0, 0, 0);
    out.set(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
    return out;
  }

  // Hand targets and elbow poles in world space, derived from the posed torso/head.
  function armTargets(parts, poseId) {
    const ct = parts.chestTop, hd = parts.head, hp = parts.hip;
    const mouth = ltw(hd, 0.15, PR.headH * 0.28, PR.headH * 0.58);
    const scalp = ltw(hd, -0.1, PR.headH + 0.25, 0.05);
    const collar = ltw(ct, -0.35, -0.05, 0.9);
    const lHip = ltw(hp, -PR.hipW * 0.62, 0.2, 0.4);
    const lSh = ltw(parts.leftArm.sh, 0, 0, 0);
    const rSh = ltw(parts.rightArm.sh, 0, 0, 0);
    const highL = ltw(ct, -2.05, PR.armLen * 0.95, 0.35);
    const highR = ltw(ct,  2.05, PR.armLen * 0.95, 0.35);
    // mic hand sits just to the right of and slightly below the mouth so the grille can reach the lips
    const micHand = ltw(hd, 0.70, PR.headH * 0.12, PR.headH * 0.78);
    const downL = ltw(parts.leftArm.sh, 0, -(PR.upperArm + PR.lowerArm), 0);
    const downR = ltw(parts.rightArm.sh, 0, -(PR.upperArm + PR.lowerArm), 0);
    const poleLOut = ltw(ct, -3.2, 0.2, -1.2);
    const poleROut = ltw(ct,  3.2, 0.2, -1.2);
    const poleLUp = ltw(ct, -3.4, 2.5, -0.4);
    const poleRUp = ltw(ct,  3.4, 2.5, -0.4);
    const poleLBack = ltw(ct, -2.6, -0.5, -2.0);
    if (poseId === 1) {
      return { L: collar, R: micHand, pL: poleLOut, pR: poleROut, mic: 1 };
    }
    if (poseId === 2) {
      return { L: lHip, R: micHand, pL: poleLBack, pR: poleROut, mic: 1 };
    }
    if (poseId === 3) {
      return { L: scalp, R: micHand, pL: poleLUp, pR: poleROut, mic: 1 };
    }
    if (poseId === 4) {
      return { L: highL, R: highR, pL: poleLUp, pR: poleRUp, mic: 4 };
    }
    return { L: downL, R: downR, pL: poleLOut, pR: poleROut, mic: 0 };
  }


  const ARM = {
    // 1: left at the collarbone, right mic at the mouth
    p1L: { sh: [1.05, 0.55, -0.45], el: [1.55, 0.3, 0.2], wr: [0.3, 0.55, 0.2] },
    p1R: { sh: [0.78, 0.38, 0.12], el: [1.98, 0.22, 0.14], wr: [0.20, 0.48, 0.08] },
    // 2: left on the hip (akimbo), right still singing
    p2L: { sh: [0.25, -0.1, 1.05], el: [1.65, 0.12, 0.45], wr: [0.3, 0.4, 0.55] },
    p2R: { sh: [0.78, 0.38, 0.12], el: [1.98, 0.22, 0.14], wr: [0.20, 0.48, 0.08] },
    // 3: left hand ON TOP of the head (arm up and slightly in, elbow folded over the crown)
    p3L: { sh: [0.35, 0.2, 3.35], el: [1.85, 0.3, -1.2], wr: [0.6, 0.3, 0.2] },
    p3R: { sh: [0.78, 0.38, 0.12], el: [1.98, 0.22, 0.14], wr: [0.20, 0.48, 0.08] },
    // 4: symmetrical high V, both arms nearly straight up, slightly out
    p4L: { sh: [0.1, 0.08, 2.88], el: [0.18, 0, 0.06], wr: [0.1, 0, 0] },
    p4R: { sh: [0.1, -0.08, 2.88], el: [0.18, 0, -0.06], wr: [0.1, 0, 0] }
  };
  const POSES = {
    1: { L: ARM.p1L, R: ARM.p1R },
    2: { L: ARM.p2L, R: ARM.p2R },
    3: { L: ARM.p3L, R: ARM.p3R },
    4: { L: ARM.p4L, R: ARM.p4R }
  };
  function lerp3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function setEuler(o, t) { o.rotation.set(t[0], t[1], t[2]); }
  function setArm(arm, pose, sideSign) {
    setEuler(arm.sh, [pose.sh[0], pose.sh[1] * sideSign, pose.sh[2] * sideSign]);
    setEuler(arm.elbow, [pose.el[0], pose.el[1] * sideSign, pose.el[2] * sideSign]);
    setEuler(arm.wrist, [pose.wr[0], pose.wr[1] * sideSign, pose.wr[2] * sideSign]);
  }
  function mixArm(arm, A, B, k, sideSign) {
    setArm(arm, { sh: lerp3(A.sh, B.sh, k), el: lerp3(A.el, B.el, k), wr: lerp3(A.wr, B.wr, k) }, sideSign);
  }

  P.applyPose = function (parts, st, groundY) {
    if (!parts || !st) return;
    const gY = groundY || { l: 0, r: 0, h: 0 };
    parts.hip.position.set(st.hipX, PR.hipY, 0);
    parts.hip.rotation.set(0, st.hipYaw, st.hipRoll);
    parts.torso.position.x = st.torsoSway;
    parts.torso.rotation.set(0.05, st.torsoYaw || 0, st.torsoRoll);
    parts.head.rotation.set(st.headNod, st.headYaw, -st.torsoRoll * 0.3);

    // Legs first, then arms (which need an up-to-date torso/head matrix).
    const u = st.u;
    const cushL = st.left.planted ? ((u < 0.35) ? Math.sin((u / 0.35) * Math.PI) * 0.18 : 0.05) : 0.08;
    const cushR = st.right.planted ? ((u < 0.35) ? Math.sin((u / 0.35) * Math.PI) * 0.18 : 0.05) : 0.08;
    // Solve IK in hip-local space so a rolled/yawed pelvis still plants the feet.
    parts.hip.updateMatrix();
    const hipInv = new THREE.Matrix4().copy(parts.hip.matrix).invert();
    function footInHip(foot, g) {
      const v = new THREE.Vector3(foot.x, g + PR.bootH + foot.y, foot.z - st.hipZ);
      v.applyMatrix4(hipInv);
      return v;
    }
    ikLeg(parts.leftLeg, { x: parts.leftLeg.root.position.x, y: 0, z: 0 }, footInHip(st.left, gY.l), PR.thigh, PR.shin, cushL);
    ikLeg(parts.rightLeg, { x: parts.rightLeg.root.position.x, y: 0, z: 0 }, footInHip(st.right, gY.r), PR.thigh, PR.shin, cushR);

    const k = st.poseBlend == null ? 1 : st.poseBlend;
    const A = POSES[st.prevPose] || POSES[1];
    const B = POSES[st.pose] || POSES[1];
    mixArm(parts.leftArm, A.L, B.L, k, -1);
    mixArm(parts.rightArm, A.R, B.R, k, 1);
    const micKind = (st.pose === 4) ? k : (st.prevPose === 4 ? 1 - k : 0);
    aimMic(parts, micKind);
    twinkleGlints(parts, st);
  };

  // Keep the mic in the hand. Point the grille toward a spot just to the right
  // of and slightly in front of the lips — never covering the mouth like a gag.
  function aimMic(parts, micKind) {
    if (!parts.mic || !parts.head || !parts.rightArm || !parts.rightArm.hand) return;
    // Mic stays in a fixed grip pose inside the hand (fingers are built around it).
    parts.mic.position.set(0.00, -0.44, 0.08);
    parts.mic.rotation.set(0, 0, 0);
    parts.mic.scale.set(1, 1, 1);
    if (micKind > 0.85) return;
    // Rotate the HAND so the wrist-to-grille axis points at a spot just to the
    // right of the lips. Fingers, being children of the hand, stay wrapped.
    const hand = parts.rightArm.hand;
    const wrist = parts.rightArm.wrist;
    parts.head.updateWorldMatrix(true, false);
    wrist.updateWorldMatrix(true, false);
    const targetW = ltw(parts.head, 0.28, PR.headH * 0.17, PR.headH * 0.60);
    const wristW = new THREE.Vector3();
    wrist.getWorldPosition(wristW);
    const worldAim = targetW.clone().sub(wristW);
    if (worldAim.length() < 0.2) worldAim.set(0.3, 0.15, 0.9);
    worldAim.normalize();
    // Wrist-to-grille in hand-local (mic at (0,-0.44,0.08), grille at local z=0.92).
    const localAim = new THREE.Vector3(0, -0.44, 1.00).normalize();
    const qAlign = new THREE.Quaternion().setFromUnitVectors(localAim, worldAim);
    const wristQ = new THREE.Quaternion();
    wrist.getWorldQuaternion(wristQ);
    hand.quaternion.copy(wristQ.invert().multiply(qAlign));
    // Twist around the mic axis so the curled fingers face up / toward the camera
    // rather than hiding on the far side of a mitten.
    const twist = new THREE.Quaternion().setFromAxisAngle(localAim, 0.35);
    hand.quaternion.multiply(twist);
  }

  function twinkleGlints(parts, st) {
    const t = (st && (st.t != null ? st.t : st.u)) || 0;
    const pose = (st && st.pose) || 0;
    if (parts.glints && parts.glints.length) {
      for (let i = 0; i < parts.glints.length; i++) {
        const g = parts.glints[i];
        const pulse = 0.45 + 0.55 * Math.max(0, Math.sin(t * 7.5 + i * 1.73 + pose));
        g.scale.setScalar(0.65 + 0.70 * pulse);
      }
    }
    if (parts.dressMat) {
      try {
        parts.dressMat.emissiveIntensity = 1.15 + 0.50 * (0.5 + 0.5 * Math.sin(t * 9.2));
      } catch (_) {}
    }
  }

  P.debugArm = function (parts, sh, el, wr) {
    setArm(parts.rightArm, { sh: sh, el: el, wr: wr || [0.2, 0.3, 0.1] }, 1);
    aimMic(parts, 0);
  };
  P.ikLeg = ikLeg;
  P.ikArm = ikArm;
;try{__X['popcore']=Object.assign(__X['popcore']||{},{addEye:__g(()=>addEye),addGlint:__g(()=>addGlint),aimMic:__g(()=>aimMic),armTargets:__g(()=>armTargets),box:__g(()=>box),capsule:__g(()=>capsule),clamp:__g(()=>clamp),foot:__g(()=>foot),footInHip:__g(()=>footInHip),goldBootTex:__g(()=>goldBootTex),hairCapMap:__g(()=>hairCapMap),hairMaps:__g(()=>hairMaps),hairRibbon:__g(()=>hairRibbon),ikArm:__g(()=>ikArm),ikLeg:__g(()=>ikLeg),lamb:__g(()=>lamb),lathe:__g(()=>lathe),lerp3:__g(()=>lerp3),lerpV:__g(()=>lerpV),lockFromPart:__g(()=>lockFromPart),ltw:__g(()=>ltw),makeArm:__g(()=>makeArm),makeFinger:__g(()=>makeFinger),makeLeg:__g(()=>makeLeg),mixArm:__g(()=>mixArm),phong:__g(()=>phong),rnd:__g(()=>rnd),sequinMaps:__g(()=>sequinMaps),setArm:__g(()=>setArm),setEuler:__g(()=>setEuler),setN:__g(()=>setN),skullPt:__g(()=>skullPt),sphere:__g(()=>sphere),starTex:__g(()=>starTex),strapPts:__g(()=>strapPts),tagTex:__g(()=>tagTex),twinkleGlints:__g(()=>twinkleGlints),v3:__g(()=>v3),wavePts:__g(()=>wavePts),wrapFinger:__g(()=>wrapFinger),U:__g(()=>U),S:__g(()=>S),C:__g(()=>C),P:__g(()=>P),MODELS:__g(()=>MODELS),DEF:__g(()=>DEF),NMD:__g(()=>NMD),FACE:__g(()=>FACE)})}catch(_e){};})(typeof window !== 'undefined' ? window : globalThis);
} };