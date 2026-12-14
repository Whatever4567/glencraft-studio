/* Glencraft Studio - classic (built-in-code) mobs, copied from the game's own builders in game.html.
   Only the model-building code is here: no world, no AI, no game loop. */
(function(){
const CLASSIC = window.CLASSIC = {tam:false, texBase:'studio/tex/', loaded:{}, built:{}};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const _rbCache = new Map();
const TEXEXT = {"furnace_top": "jpg", "furnace_fire": "png", "sheep_wool": "jpg", "sheep_face": "jpg", "haggis_coat": "jpg", "duck_feather": "jpg", "bone_rib": "jpg", "creeper_skin": "jpg", "creeper_face": "jpg", "blossom": "jpg", "deepslate": "jpg", "diamond_ore": "jpg", "bed_top": "jpg", "bone_skin": "jpg", "chest_front": "jpg", "chest_side": "jpg", "chest_top": "jpg", "coal_ore": "jpg", "cobblestone": "jpg", "copper_block": "jpg", "copper_ore": "jpg", "dirt": "jpg", "farmland_top": "jpg", "furnace_front": "jpg", "furnace_side": "jpg", "gold_block": "jpg", "gold_ore": "jpg", "grass_side": "jpg", "grass_top": "jpg", "haggis_fur": "jpg", "heather": "jpg", "house_brick": "jpg", "iron_block": "jpg", "iron_ore": "jpg", "lava": "jpg", "leaves": "jpg", "log_side": "jpg", "log_top": "jpg", "mossy_bricks": "jpg", "mud": "jpg", "peat": "jpg", "planks": "jpg", "redstone_ore": "jpg", "sand": "jpg", "sandstone": "jpg", "stone": "jpg", "stone_bricks": "jpg", "table_side": "jpg", "table_top": "jpg", "treeman_bark": "jpg", "water": "jpg", "wool": "jpg", "wool_blue": "jpg", "wool_orange": "jpg", "wool_purple": "jpg", "wool_yellow": "jpg", "zombie_skin": "jpg", "bluebell": "png", "daffodil": "png", "dandelion": "png", "door": "png", "glass": "png", "neep_crop": "png", "potato_crop": "png", "tall_grass": "png", "thistle": "png", "wheat_crop": "png", "deepslate_bricks": "jpg", "deepslate_tiles": "jpg", "red_sandstone": "jpg", "harl": "jpg", "slate_roof": "jpg", "tile_roof": "jpg", "asphalt": "jpg", "pavement": "jpg", "white_stone": "jpg", "concrete": "jpg", "kerb": "jpg", "road_white": "jpg", "lamp_post": "jpg", "lamp": "jpg", "fence": "png", "railing": "png", "cairngorm_ore": "jpg", "silver_ore": "jpg", "obsidian": "jpg", "gravel": "jpg", "br_wallpaper": "jpg", "br_carpet": "jpg", "br_ceiling": "jpg", "br_light": "jpg", "br_pillar": "jpg", "br_window": "jpg", "br_white": "jpg", "br_grass": "jpg", "br_paving": "jpg", "br_painting": "jpg", "portal": "jpg", "hellrock": "jpg", "soulsand": "jpg", "magma": "jpg", "glowrock": "jpg", "hellbrick": "jpg", "hbedrock": "jpg", "qlantern": "jpg", "peatbrick": "jpg", "rcarpet": "jpg", "tapestry": "jpg", "bookshelf": "jpg"};
const texCache = {};
function tex(key){
  if (texCache[key]) return texCache[key];
  const t = new THREE.Texture(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.userData = {gameKey: key}; t.name = key;
  texCache[key] = t;
  const img = new Image(); img.onload = () => { const max = window.STUDIO_TEXMAX || 1024; const c = document.createElement('canvas'); c.width = Math.min(max, img.width); c.height = Math.min(max, img.height); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); t.image = c; t.needsUpdate = true; CLASSIC.loaded[key] = 1; (t.userData.onload||[]).forEach(f=>f(c)); CLASSIC.onTex && CLASSIC.onTex(key); };
  img.onerror = () => {}; img.src = CLASSIC.texBase + key + '.' + (TEXEXT[key] || 'jpg');
  return t;
}
CLASSIC.tex = tex; CLASSIC.TEXEXT = TEXEXT;
CLASSIC.clearCache = () => { for (const k in texCache) delete texCache[k]; };
const faceTex = {};
function mkFace(kind){
  const skinKey = kind === 'zombie' ? 'zombie_skin' : 'bone_skin';
  const c = document.createElement('canvas'); c.width = c.height = 1024; const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.name = kind + '_face';
  const draw = src => { const g = c.getContext('2d'); g.setTransform(1,0,0,1,0,0); if (src) g.drawImage(src, 0, 0, 1024, 1024); else { g.fillStyle = '#555'; g.fillRect(0, 0, 1024, 1024); }
    g.scale(4, 4);
    if (kind === 'zombie') { g.fillStyle = '#e4e2d4'; g.fillRect(44, 96, 64, 40); g.fillRect(148, 96, 64, 40); g.fillStyle = '#151515'; g.fillRect(68, 104, 22, 26); g.fillRect(166, 104, 22, 26); g.fillStyle = '#1b2816'; g.fillRect(112, 146, 32, 26); g.fillStyle = '#120e0a'; g.fillRect(80, 194, 96, 14); }
    else { g.fillStyle = '#0f0f12'; g.fillRect(40, 90, 70, 52); g.fillRect(146, 90, 70, 52); g.fillRect(112, 150, 32, 30); g.fillRect(60, 196, 136, 18); g.fillStyle = '#d6d3cb'; for (let x = 66; x < 190; x += 22) g.fillRect(x, 196, 10, 18); }
    t.needsUpdate = true; };
  draw(null); const st = tex(skinKey); if (st.image) draw(st.image); else (st.userData.onload = st.userData.onload || []).push(draw);
  return t;
}
Object.defineProperty(faceTex, 'zombie', {get(){ return mkFace('zombie'); }});
Object.defineProperty(faceTex, 'skeleton', {get(){ return mkFace('skeleton'); }});
let tartanTex = null, faceTexP = null;
// from game.html line ~15518 (code view)
function roundBox(w, h, d) {
  const k = w + '|' + h + '|' + d; if (_rbCache.has(k)) return _rbCache.get(k).clone();
  const g = new THREE.BoxGeometry(w, h, d, 3, 3, 3), r = Math.min(w, h, d) * 0.22, p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); c.set(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz));
    v.sub(c); if (v.lengthSq() > 1e-8) v.setLength(r); v.add(c); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); _rbCache.set(k, g); return g.clone();
}

// from game.html line ~15237 (code view)
function limb(parent, w, h, d, material, x, y, z) {
  const pivot = new THREE.Group(); pivot.position.set(x, y, z);
  const m = new THREE.Mesh(roundBox(w, h, d), material);
  m.position.y = -h / 2; pivot.add(m); parent.add(pivot);
  return pivot;
}

// from game.html line ~16380 (code view)
function canvasTex(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}

// from game.html line ~16385 (code view)
function playerTextures() {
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
}

// from game.html line ~17888 (code view)
function glowSprite(col, size) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(c), color: col, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false}));
  s.scale.setScalar(size); return s;
}

// from game.html line ~15264 (code view)
function makeSheep() {
  const g = new THREE.Group();
  const wool = new THREE.MeshLambertMaterial({map: tex('wool')}), dk = new THREE.MeshLambertMaterial({color: 0x1d1a19});
  const horn = new THREE.MeshLambertMaterial({color: 0xcdbb98}), eyeM = new THREE.MeshLambertMaterial({color: 0xf0d27a});
  const fleece = new THREE.Group(); g.add(fleece);
  const skin = new THREE.Mesh(roundBox(0.72, 0.5, 1.02), new THREE.MeshLambertMaterial({color: 0xd8c3ad})); skin.position.y = 0.78; g.add(skin);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), wool); body.scale.set(0.98, 0.74, 1.28); body.position.y = 0.8; fleece.add(body);
  for (const [x, y, z, r] of [[0, 1.08, 0.25, .3], [0, 1.06, -0.3, .32], [-0.3, 0.85, 0, .3], [0.3, 0.85, 0, .3], [0, 0.82, 0.52, .26], [0, 0.85, -0.55, .26]]) { const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), wool); p.position.set(x, y, z); fleece.add(p); }
  // shaggy Blackface fleece tufts hanging off the sides
  for (const [x, y, z, r] of [[-0.47, 0.6, -0.3, .3], [0.47, 0.6, 0.2, -.3], [-0.45, 0.62, 0.35, .25], [0.46, 0.58, -0.35, -.2], [0, 1.12, 0.1, 0], [0, 1.1, -0.38, .2]]) {
    const t = new THREE.Mesh(roundBox(0.22, 0.36, 0.36), wool); t.position.set(x, y, z); t.rotation.z = r; fleece.add(t);
  }
  const head = new THREE.Group(); head.position.set(0, 0.98, 0.62); g.add(head); const ears = [];
  const skull = new THREE.Mesh(roundBox(0.36, 0.38, 0.42), dk); skull.position.set(0, 0, 0.14); head.add(skull);
  const snout = new THREE.Mesh(roundBox(0.26, 0.22, 0.2), dk); snout.position.set(0, -0.08, 0.42); head.add(snout);
  const fringe = new THREE.Mesh(roundBox(0.4, 0.14, 0.2), wool); fringe.position.set(0, 0.22, 0.06); head.add(fringe);
  for (const sx of [-1, 1]) {
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 6, 14, 5.2), horn); h.position.set(sx * 0.23, 0.08, 0.04); h.rotation.y = Math.PI / 2; head.add(h);
    const e = new THREE.Mesh(roundBox(0.05, 0.05, 0.02), eyeM); e.position.set(sx * 0.11, 0.06, 0.36); head.add(e);
    const ep = new THREE.Group(); ep.position.set(sx * 0.2, -0.04, 0.2); ep.rotation.z = sx * 0.4; head.add(ep); ears.push(ep);
    const ear = new THREE.Mesh(roundBox(0.16, 0.05, 0.08), dk); ear.position.x = sx * 0.06; ep.add(ear);
  }
  // shaggy forelock of wool falling over the eyes, and a wee tail
  for (const sx of [-0.1, 0.05, 0.14]) { const lk = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 5), wool); lk.position.set(sx, 0.17, 0.3); lk.rotation.x = 2.6; head.add(lk); }
  const tail = new THREE.Group(); tail.position.set(0, 0.95, -0.62); g.add(tail);
  const tm0 = new THREE.Mesh(roundBox(0.16, 0.3, 0.14), wool); tm0.position.y = -0.14; tail.add(tm0);
  const mats = [wool, dk, horn, eyeM];
  // some sheep wear a wee tam o' shanter
  if (CLASSIC.tam) {
    playerTextures();
    const tm = new THREE.MeshLambertMaterial({map: tartanTex}), pom = new THREE.MeshLambertMaterial({color: 0xc0262d}); mats.push(tm, pom);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.09, 16), tm); cap.position.set(0.03, 0.3, 0.1); cap.rotation.z = -0.25; head.add(cap);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), pom); p.position.set(0.06, 0.37, 0.1); head.add(p);
  }
  const legs = [];
  for (const [lx, lz] of [[-0.3, -0.42], [0.3, -0.42], [-0.3, 0.42], [0.3, 0.42]]) legs.push(limb(g, 0.15, 0.48, 0.15, dk, lx, 0.48, lz));
  return {g, legs, arms: [], mats, head, fleece, tail, ears, speed: 1.1, hp: 4, hitY: .75, hitR: .8, grazeT: Math.random() * 6};
}

// from game.html line ~15302 (code view)
function makeHaggis() {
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
}

// from game.html line ~15337 (code view)
function makeHumanoid(kind) {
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
}

// from game.html line ~15378 (code view)
function makeTreeman() {
  const g = new THREE.Group();
  const bark = new THREE.MeshLambertMaterial({map: tex('treeman_bark')});
  const leaf = new THREE.MeshLambertMaterial({map: tex('leaves'), color: 0x8fa878});
  const eye = new THREE.MeshBasicMaterial({color: 0xffb347});
  const hollow = new THREE.MeshBasicMaterial({color: 0x0a0604});
  const body = new THREE.Mesh(roundBox(0.72, 1.3, 0.5), bark); body.position.y = 1.55; g.add(body);
  const head = new THREE.Group(); head.position.y = 2.2; g.add(head);
  const skull = new THREE.Mesh(roundBox(0.62, 0.6, 0.55), bark); skull.position.y = 0.3; head.add(skull);
  const crown = new THREE.Mesh(roundBox(1.0, 0.4, 0.9), leaf); crown.position.y = 0.72; head.add(crown);
  const crown2 = new THREE.Mesh(roundBox(0.62, 0.3, 0.6), leaf); crown2.position.y = 1.02; head.add(crown2);
  for (const ex of [-0.15, 0.15]) { const e = new THREE.Mesh(roundBox(0.13, 0.08, 0.02), eye); e.position.set(ex, 0.38, 0.285); head.add(e); }
  const mouth = new THREE.Mesh(roundBox(0.32, 0.12, 0.02), hollow); mouth.position.set(0, 0.14, 0.285); head.add(mouth);
  for (const sx of [-1, 1]) { const tw = new THREE.Mesh(roundBox(0.06, 0.45, 0.06), bark); tw.position.set(sx * 0.36, 0.55, 0); tw.rotation.z = -sx * 0.7; head.add(tw); }
  const arms = [limb(g, 0.2, 1.55, 0.2, bark, -0.48, 2.12, 0), limb(g, 0.2, 1.55, 0.2, bark, 0.48, 2.12, 0)];
  arms.forEach(arm => { for (const fx of [-0.07, 0, 0.07]) { const f = new THREE.Mesh(roundBox(0.04, 0.3, 0.04), bark); f.position.set(fx, -1.65, 0.04); f.rotation.x = 0.3; arm.add(f); } });
  const legs = [limb(g, 0.28, 0.9, 0.28, bark, -0.2, 0.9, 0), limb(g, 0.28, 0.9, 0.28, bark, 0.2, 0.9, 0)];
  return {g, legs, arms, mats: [bark, leaf, eye, hollow], head, eyeM: eye, speed: 1.0, hp: 16, hitY: 1.5, hitR: .7, tall: 3};
}

// from game.html line ~17955 (code view)
function makeSpider() {
  const g = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({color: 0x2a1f1a, roughness: 0.55, metalness: 0.1});
  const fuzz = new THREE.MeshStandardMaterial({color: 0x4a3426, roughness: 0.9});
  const eye = new THREE.MeshBasicMaterial({color: 0xff2a1a});
  const rig = new THREE.Group(); rig.position.y = 0.22; g.add(rig);
  const abd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 9), fuzz); abd.scale.set(1, 0.8, 1.25); abd.position.set(0, 0.06, -0.22); rig.add(abd);
  const mark = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({color: 0x8a2a1a})); mark.position.set(0, 0.2, -0.24); mark.scale.set(1, 0.3, 1.4); rig.add(mark);
  const thx = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), body); thx.scale.set(1, 0.75, 1); thx.position.set(0, 0.02, 0.06); rig.add(thx);
  for (let i = 0; i < 6; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(i < 2 ? 0.028 : 0.018, 6, 5), eye); e.position.set((i % 2 ? 1 : -1) * (0.035 + Math.floor(i / 2) * 0.03), 0.07 + (i < 2 ? 0 : 0.02), 0.17 - Math.floor(i / 2) * 0.01); rig.add(e); }
  for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.07, 4), body); f.position.set(sx * 0.03, -0.03, 0.18); f.rotation.x = 2.6; rig.add(f); }
  const legs = [];
  for (let i = 0; i < 8; i++) {
    const side = i < 4 ? -1 : 1, k = i % 4;
    const hip = new THREE.Group(); hip.position.set(side * 0.09, 0.02, 0.12 - k * 0.07); hip.rotation.y = side * (0.9 - k * 0.45) + (side < 0 ? Math.PI : 0);
    const up = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.025, 0.025), body); up.position.x = 0.11; up.rotation.z = 0.55; hip.add(up);
    const knee = new THREE.Group(); knee.position.set(0.2, 0.12, 0); hip.add(knee);
    const lo = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.02), body); lo.position.set(0.11, -0.13, 0); lo.rotation.z = -1.0; knee.add(lo);
    rig.add(hip); legs.push(hip);
  }
  return {g, legs: [], arms: [], spLegs: legs, rig, mats: [body, fuzz], speed: 3.2, hp: 3, hitY: .2, hitR: .45, tall: 1};
}

// from game.html line ~17978 (code view)
function makePuffer() {
  const g = new THREE.Group();
  const grassTop = new THREE.MeshLambertMaterial({map: tex('grass_top')}), side = new THREE.MeshLambertMaterial({map: tex('grass_side')}), dirt = new THREE.MeshLambertMaterial({map: tex('dirt')});
  const eye = new THREE.MeshBasicMaterial({color: 0x101608}), shine = new THREE.MeshBasicMaterial({color: 0xd8ff9a});
  const rig = new THREE.Group(); g.add(rig);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.42, 14), dirt); base.position.y = 0.32; rig.add(base);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.47, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), side); dome.position.y = 0.52; dome.scale.y = 0.8; rig.add(dome);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), grassTop); cap.position.y = 0.74; cap.scale.y = 0.55; rig.add(cap);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, t = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 4), grassTop); t.position.set(Math.sin(a) * 0.3, 0.86 + (i % 2) * 0.03, Math.cos(a) * 0.3); t.rotation.set(Math.cos(a) * 0.4, 0, -Math.sin(a) * 0.4); rig.add(t); }
  const sprig = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), new THREE.MeshLambertMaterial({color: 0x9a4fb0})); sprig.position.set(0.12, 0.92, -0.08); rig.add(sprig);
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), eye); e.position.set(sx * 0.16, 0.52, 0.42); e.scale.z = 0.5; rig.add(e);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 4), shine); h.position.set(sx * 0.16 + 0.02, 0.55, 0.45); rig.add(h);
  }
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.02), eye); mouth.position.set(0, 0.38, 0.47); rig.add(mouth);
  const legs = [];
  for (const [lx, lz] of [[-0.28, 0.24], [0.28, 0.24], [-0.32, -0.04], [0.32, -0.04], [-0.26, -0.3], [0.26, -0.3]]) legs.push(limb(g, 0.13, 0.14, 0.13, dirt, lx, 0.14, lz));
  return {g, legs, arms: [], rig, mats: [grassTop, side, dirt], speed: 0.9, hp: 99, hitY: .5, hitR: .6, tall: 1};
}

// from game.html line ~17998 (code view)
function makeDuck() {
  const g = new THREE.Group();
  const brown = new THREE.MeshStandardMaterial({color: 0x7a5636, roughness: 0.85}), dark = new THREE.MeshStandardMaterial({color: 0x4a3220, roughness: 0.9});
  const bill = new THREE.MeshStandardMaterial({color: 0xe08a2a, roughness: 0.5}), eye = new THREE.MeshBasicMaterial({color: 0x0a0a0a});
  const speculum = new THREE.MeshStandardMaterial({color: 0x3a4fb0, roughness: 0.3, metalness: 0.3});
  const rig = new THREE.Group(); g.add(rig);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), brown); body.scale.set(0.95, 0.72, 1.4); body.position.y = 0.2; rig.add(body);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 6), dark); wing.scale.set(0.35, 0.55, 1.3); wing.position.set(sx * 0.15, 0.24, -0.02); rig.add(wing);
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.09), speculum); sp.position.set(sx * 0.2, 0.26, -0.08); rig.add(sp);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 6), dark); tail.position.set(0, 0.28, -0.3); tail.rotation.x = -2.2; rig.add(tail);
  const head = new THREE.Group(); head.position.set(0, 0.38, 0.22); rig.add(head);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.16, 8), brown); neck.position.y = -0.06; head.add(neck);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 9), brown); skull.position.y = 0.05; head.add(skull);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.13), bill); b.position.set(0, 0.03, 0.13); head.add(b);
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), eye); e.position.set(sx * 0.075, 0.08, 0.05); head.add(e);
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.015, 0.12), dark); st.position.set(sx * 0.085, 0.075, 0.03); head.add(st);
  }
  const legs = [];
  for (const sx of [-1, 1]) { const l = limb(g, 0.03, 0.12, 0.03, bill, sx * 0.07, 0.12, 0); const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.09), bill); foot.position.set(0, -0.12, 0.03); l.add(foot); legs.push(l); }
  return {g, legs, arms: [], rig, head, mats: [brown, dark, bill], speed: 1.1, hp: 3, hitY: .25, hitR: .4, tall: 1};
}

// from game.html line ~20212 (code view)
function makeCreeper() {
  const g = new THREE.Group();
  const skin = new THREE.MeshLambertMaterial({map: tex('creeper_skin')}), face = new THREE.MeshLambertMaterial({map: tex('creeper_face')});
  const head = new THREE.Mesh(roundBox(0.5, 0.5, 0.5), [skin, skin, skin, skin, face, skin]); head.position.y = 1.37; g.add(head);
  const body = new THREE.Mesh(roundBox(0.48, 0.75, 0.28), skin); body.position.y = 0.75; g.add(body);
  const legs = [[-0.13, 0.17], [0.13, 0.17], [0.13, -0.17], [-0.13, -0.17]].map(([x, z]) => limb(g, 0.24, 0.38, 0.24, skin, x, 0.38, z));
  return {g, legs, arms: [], mats: [skin, face], head, speed: 1.25, hp: 5, hitY: 0.9, hitR: 0.55, hostile: true, tall: 2};
}
CLASSIC.builders = {sheep: makeSheep, haggis: makeHaggis, zombie: () => makeHumanoid('zombie'), skeleton: () => makeHumanoid('skeleton'), treeman: makeTreeman, spider: makeSpider, puffer: makePuffer, duck: makeDuck, creeper: makeCreeper};
CLASSIC.build = (kind, opts) => { CLASSIC.tam = !!(opts && opts.tam); tartanTex = null; return CLASSIC.builders[kind](); };
})();
