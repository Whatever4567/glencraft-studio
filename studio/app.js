/* Glencraft Studio - model viewer, skin organiser, sculpt and paint. Plain three.js r128, no game code runs here. */
(function () {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const UA = navigator.userAgent, PHONE = /Android|iPhone|iPad|Mobile/i.test(UA) || Math.min(screen.width, screen.height) < 600;
const TEXMAX = window.STUDIO_TEXMAX = PHONE ? 1024 : 2048, UNDO_MAX = PHONE ? 6 : 12;
window.STUDIO_V = 2;
const S = window.STUDIO = {entry: null, root: null, holder: null, slots: [], active: null, mode: 'pick', clips: [], mixer: null, action: null, errors: [], loadId: 0};

/* ---------------- toast ---------------- */
let toastT = 0; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2200); }
const hint = t => { $('#hint').textContent = t || ''; };

/* ---------------- renderer / scene ---------------- */
const view = $('#view');
const renderer = new THREE.WebGLRenderer({antialias: !PHONE, alpha: true, preserveDrawingBuffer: false, powerPreference: PHONE ? 'low-power' : 'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, PHONE ? 1.5 : 2));
renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.physicallyCorrectLights = false;
view.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 200); camera.position.set(0, 1.2, 4.2);
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.12; controls.target.set(0, 0.9, 0); controls.minDistance = 0.3; controls.maxDistance = 20; controls.screenSpacePanning = true;
// soft studio reflections (cheap, built once)
(function env() { const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), new THREE.MeshBasicMaterial({side: THREE.BackSide, vertexColors: true}));
  const col = [], p = sky.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, c = new THREE.Color().setHSL(0.6, 0.25, 0.08 + Math.max(0, y) * 0.55); col.push(c.r, c.g, c.b); }
  sky.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); es.add(sky);
  for (const [x, y, z, s] of [[4, 5, 3, 3], [-5, 3, -2, 2], [0, -4, 5, 2]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({color: 0xffffff, side: THREE.DoubleSide})); b.position.set(x, y, z); b.lookAt(0, 0, 0); es.add(b); }
  scene.environment = pm.fromScene(es, 0.04).texture; pm.dispose(); sky.geometry.dispose(); })();
// floor: soft round shadow disc
const floor = new THREE.Mesh(new THREE.CircleGeometry(1.6, 48), new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.6, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })()}));
floor.rotation.x = -Math.PI / 2; floor.position.y = 0.002; scene.add(floor);
const ring = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.58, 64), new THREE.MeshBasicMaterial({color: 0x3fb6ff, transparent: true, opacity: 0.25})); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.003; scene.add(ring);
const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x2a2018, 0.8), key = new THREE.DirectionalLight(0xffffff, 1.6), rim = new THREE.DirectionalLight(0x8fc8ff, 0.9), fill = new THREE.DirectionalLight(0xffe2c4, 0.35);
key.position.set(3, 5, 4); rim.position.set(-4, 3, -4); fill.position.set(-3, 1, 3); scene.add(hemi, key, rim, fill);
const LIGHTS = {
  'Studio': {h: [0xdfe8ff, 0x2a2018, 0.8], k: [0xffffff, 1.6], r: [0x8fc8ff, 0.9], f: [0xffe2c4, 0.35], env: 1, exp: 1.05},
  'Sunny Glen': {h: [0xbfe0ff, 0x4a5a2a, 1.0], k: [0xfff1d6, 2.2], r: [0xfff6e8, 0.4], f: [0xa8c8ff, 0.3], env: 1, exp: 1.1},
  'Night': {h: [0x5068a8, 0x0a0a14, 0.55], k: [0x9fb8ff, 0.8], r: [0x6a8cff, 1.1], f: [0xffa860, 0.25], env: 0.35, exp: 0.95},
  'Moody Rim': {h: [0x404860, 0x101010, 0.35], k: [0xffd8b0, 1.2], r: [0x40c0ff, 2.2], f: [0xff5080, 0.4], env: 0.4, exp: 1.0},
  'Flat (paint)': {h: [0xffffff, 0xffffff, 1.3], k: [0xffffff, 0.35], r: [0xffffff, 0.0], f: [0xffffff, 0.0], env: 0.6, exp: 1.0}
};
let curLight = 'Studio';
function setLight(n) { const L = LIGHTS[n]; curLight = n; hemi.color.setHex(L.h[0]); hemi.groundColor.setHex(L.h[1]); hemi.intensity = L.h[2]; key.color.setHex(L.k[0]); key.intensity = L.k[1]; rim.color.setHex(L.r[0]); rim.intensity = L.r[1]; fill.color.setHex(L.f[0]); fill.intensity = L.f[1]; renderer.toneMappingExposure = L.exp;
  S.envK = L.env; applyEnv(); $$('#lights button').forEach(b => b.classList.toggle('on', b.textContent === n)); }
function applyEnv() { if (!S.root) return; S.root.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m && 'envMapIntensity' in m) m.envMapIntensity = S.envK == null ? 1 : S.envK; }); }
function resize() { const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(view); resize();
const clock = new THREE.Clock(); let spin = false, needsRender = true, frames = 0, fpsT = 0;
controls.addEventListener('change', () => { needsRender = true; });
function loop() { requestAnimationFrame(loop); const dt = Math.min(0.05, clock.getDelta()); controls.update();
  if (S.mixer && S.playing) { S.mixer.update(dt); needsRender = true; }
  if (S.classicWalk && S.playing) { classicWalk(dt); needsRender = true; }
  if (spin && S.holder) { S.holder.rotation.y += dt * 0.6; needsRender = true; }
  if (texDirty.size) { for (const t of texDirty) t.needsUpdate = true; texDirty.clear(); needsRender = true; }
  if (needsRender || controls.enableDamping) { renderer.render(scene, camera); needsRender = false; frames++; }
  fpsT += dt; if (fpsT > 2) { $('#perf').textContent = 'Running at about ' + Math.round(frames / fpsT) + ' frames a second. Picture quality: ' + (PHONE ? 'phone-friendly' : 'full'); frames = 0; fpsT = 0; } }
const texDirty = new Set();

/* ---------------- memory: throw away the last model properly ---------------- */
function disposeRoot() {
  if (S.mixer) { S.mixer.stopAllAction(); S.mixer.uncacheRoot(S.root); S.mixer = null; }
  if (S.holder) { S.holder.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) for (const m of [].concat(o.material)) { for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); } m.dispose(); } });
    scene.remove(S.holder); }
  for (const sl of S.slots) { for (const t of [sl.orig && sl.orig.map, sl.paint && sl.paint.tex]) if (t) t.dispose(); sl.paint = null; }
  for (const t of S.extraTex || []) t.dispose(); S.extraTex = [];
  S.root = S.holder = null; S.slots = []; S.active = null; S.clips = []; S.classicWalk = null; S.playing = false; S.undo = []; S.redo = []; S.sculpt = null;
  renderer.renderLists.dispose();
}

/* ---------------- loaders ---------------- */
let gltfLoader = null;
function getLoader() { if (!gltfLoader) { gltfLoader = new THREE.GLTFLoader(); if (window.MeshoptDecoder) gltfLoader.setMeshoptDecoder(MeshoptDecoder); } return gltfLoader; }
async function loadGLB(url) { if (window.MeshoptDecoder && MeshoptDecoder.ready) await MeshoptDecoder.ready; const r = await fetch(url); if (!r.ok) throw new Error('Could not get ' + url + ' (' + r.status + ')');
  const ab = await r.arrayBuffer(); return new Promise((res, rej) => getLoader().parse(ab, url.replace(/[^/]+$/, ''), res, rej)); }
function loadImage(url) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not load picture ' + url)); i.src = url; }); }
function imgToCanvas(img, max) { max = max || TEXMAX; const w = img.width || img.naturalWidth, h = img.height || img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; }

// quantized / packed vertex data -> plain floats, so sculpting, painting and saving all work
function denorm(a) { const A = a.isInterleavedBufferAttribute ? a.data.array : a.array; if (!a.normalized) return 1; return A instanceof Int8Array ? 1 / 127 : A instanceof Uint8Array ? 1 / 255 : A instanceof Int16Array ? 1 / 32767 : A instanceof Uint16Array ? 1 / 65535 : 1; }
function toFloat(a) { if (!a) return a; const n = a.count, s = a.itemSize, out = new Float32Array(n * s), k = denorm(a), inter = a.isInterleavedBufferAttribute;
  const arr = inter ? a.data.array : a.array, stride = inter ? a.data.stride : s, off = inter ? a.offset : 0;
  for (let i = 0; i < n; i++) for (let c = 0; c < s; c++) { let v = arr[i * stride + off + c] * k; if (a.normalized && v < -1) v = -1; out[i * s + c] = v; }
  return new THREE.BufferAttribute(out, s); }
function prepGeometry(geo) { if (geo.userData.prepped) return geo; for (const n of ['position', 'normal', 'uv', 'uv2', 'skinWeight']) { const a = geo.attributes[n]; if (a && (a.isInterleavedBufferAttribute || a.normalized || !(a.array instanceof Float32Array))) geo.setAttribute(n, toFloat(a)); }
  if (geo.attributes.normal && geo.attributes.normal.itemSize === 3) { const nn = geo.attributes.normal; for (let i = 0; i < nn.count; i++) { const x = nn.getX(i), y = nn.getY(i), z = nn.getZ(i), l = Math.hypot(x, y, z) || 1; nn.setXYZ(i, x / l, y / l, z / l); } }
  for (const k in geo.morphAttributes) geo.morphAttributes[k] = geo.morphAttributes[k].map(a => (a.isInterleavedBufferAttribute || a.normalized || !(a.array instanceof Float32Array)) ? toFloat(a) : a);
  if (!geo.attributes.normal) geo.computeVertexNormals();
  geo.computeBoundingBox(); geo.computeBoundingSphere(); geo.userData.prepped = 1; return geo; }

// bounding box that follows the bones (skinned models are often stored at a different size than they show)
function posBox(root) { root.updateMatrixWorld(true); const b = new THREE.Box3(), v = new THREE.Vector3(); root.traverse(o => { if (!(o.isMesh) || !o.visible) return; const p = o.geometry.attributes.position, st = Math.max(1, (p.count / 4000) | 0); for (let i = 0; i < p.count; i += st) b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); }); return b; }
window.__sbox = sbox;
function sbox(root) { root.updateMatrixWorld(true); const b = new THREE.Box3(), v = new THREE.Vector3();
  root.traverse(o => { if (!o.isMesh || !o.visible) return; const p = o.geometry.attributes.position, st = Math.max(1, (p.count / 1500) | 0);
    for (let i = 0; i < p.count; i += st) { if (o.isSkinnedMesh && o.geometry.attributes.skinIndex) { o.boneTransform(i, v); } else v.fromBufferAttribute(p, i); v.applyMatrix4(o.matrixWorld); b.expandByPoint(v); } });
  return b; }
// freeze the first frame of the idle move into the mesh, so what you see is exactly what you sculpt and paint
// (moves still play afterwards: the skeleton is re-bound to this pose)
const comp = (a, i, k) => k === 0 ? a.getX(i) : k === 1 ? a.getY(i) : k === 2 ? a.getZ(i) : a.getW(i);
function bakeSkins(root) { root.updateMatrixWorld(true); const skels = new Set(), list = [], M = new THREE.Matrix4(), T = new THREE.Matrix4(), F = new THREE.Matrix4(), v = new THREE.Vector3(), n = new THREE.Vector3();
  root.traverse(o => { if (o.isSkinnedMesh && o.skeleton && o.geometry.attributes.skinIndex) list.push(o); });
  for (const o of list) { const sk = o.skeleton, bm = sk.bones.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, sk.boneInverses[i])), g = o.geometry, p = g.attributes.position, nr = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    const P = new Float32Array(p.count * 3), N = nr ? new Float32Array(p.count * 3) : null;
    for (let i = 0; i < p.count; i++) { const e = M.elements; e.fill(0); let wsum = 0;
      for (let k = 0; k < 4; k++) { const w = comp(sw, i, k); if (!w) continue; const be = bm[comp(si, i, k)]; if (!be) continue; const b = be.elements; for (let q = 0; q < 16; q++) e[q] += b[q] * w; wsum += w; }
      if (!wsum) { (P.zero = P.zero || []).push(i); continue; } F.multiplyMatrices(o.bindMatrixInverse, T.multiplyMatrices(M, o.bindMatrix));
      v.fromBufferAttribute(p, i).applyMatrix4(F); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
      if (N) { n.fromBufferAttribute(nr, i).transformDirection(F); N[i * 3] = n.x; N[i * 3 + 1] = n.y; N[i * 3 + 2] = n.z; }
      for (const key in g.morphAttributes) for (const ma of g.morphAttributes[key]) { v.fromBufferAttribute(ma, i); if (key === 'normal') v.transformDirection(F); else if (g.morphTargetsRelative) { const e = F.elements, x = v.x, y = v.y, z = v.z; v.set(e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z); } else v.applyMatrix4(F); ma.setXYZ(i, v.x, v.y, v.z); } }
    if (P.zero) { const c = [0, 0, 0], k = p.count - P.zero.length || 1; for (let i = 0; i < p.count; i++) for (let j = 0; j < 3; j++) c[j] += P[i * 3 + j] / k; for (const i of P.zero) { P[i * 3] = c[0]; P[i * 3 + 1] = c[1]; P[i * 3 + 2] = c[2]; if (N) { N[i * 3 + 1] = 1; } } }
    p.array.set(P); p.needsUpdate = true; if (N) { nr.array.set(N); nr.needsUpdate = true; } g.computeBoundingBox(); g.computeBoundingSphere(); skels.add(sk); }
  for (const sk of skels) sk.calculateInverses();
  for (const o of list) { o.bindMatrix.copy(o.matrixWorld); o.bindMatrixInverse.copy(o.matrixWorld).invert(); }
  S.rest = []; root.traverse(o => { if (o !== root) S.rest.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); }); }
/* ---------------- building each kind of entry ---------------- */
function blockModel(e) { const g = new THREE.Group(), faces = e.faces, mats = {}, skinById = {}; for (const s of e.skins) skinById[s.id] = s;
  const mk = (slot) => { if (mats[slot]) return mats[slot]; const m = new THREE.MeshStandardMaterial({roughness: 0.92, metalness: 0, name: slot}); if (e.kind === 'plant') { m.side = THREE.DoubleSide; m.alphaTest = 0.4; m.transparent = false; } mats[slot] = m; return m; };
  const loadInto = async (m, skin) => { const img = await loadImage(skin.file), c = imgToCanvas(img); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.name = skin.id; m.map = t; m.needsUpdate = true; needsRender = true; const sl = S.slots.find(x => x.mat === m); if (sl) { sl.orig.map = t; sl.curSkin = skin.id; renderParts(); } };
  if (e.kind === 'plant') { const m = mk('plant'); for (const r of [Math.PI / 4, -Math.PI / 4]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); p.rotation.y = r; p.position.y = 0.5; g.add(p); } loadInto(m, skinById[faces.plant]); return {g, ready: Promise.resolve()}; }
  let arr; if (faces.all) { const m = mk('all'); arr = [m, m, m, m, m, m]; }
  else { const side = mk('side'), top = faces.top ? mk('top') : side, bot = faces.bottom ? mk('bottom') : side, front = faces.front ? mk('front') : side; arr = [side, side, top, bot, front, side]; }
  const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), arr); box.position.y = 0.5; g.add(box);
  const ps = []; for (const sl in faces) ps.push(loadInto(mats[sl], skinById[faces[sl]]));
  return {g, ready: Promise.all(ps)}; }

async function buildEntry(e, hd) {
  if (e.kind === 'block' || e.kind === 'plant') { const b = blockModel(e); return {root: b.g, clips: []}; }
  if (e.classic) { CLASSIC.clearCache(); const look = (e.looks || [])[S.lookIdx || 0] || {}; const o = CLASSIC.build(e.classic, {tam: look.tam}); o.g.traverse(x => { if (x.isMesh) x.geometry = x.geometry.clone(); });
    S.classicWalk = o; return {root: o.g, clips: [], classic: o}; }
  if (e.proc) { $('#loadTxt').textContent = 'Building ' + e.name + ' from the game code…'; const o = await MOBX.build(e.proc); o.g.traverse(x => { if (x.isMesh) x.geometry = x.geometry.clone(); });
    const ob = o.obj || {}; const walk = (Array.isArray(ob.legs) && ob.legs.length) || (Array.isArray(ob.arms) && ob.arms.length) ? {legs: ob.legs || [], arms: ob.arms || []} : null; S.classicWalk = walk; return {root: o.g, clips: [], classic: walk}; }
  if (e.buf) { const ab = await e.buf.arrayBuffer(); const g = await new Promise((res, rej) => getLoader().parse(ab, '', res, rej)); const cap = PHONE ? 40000 : 120000; let tot = 0; g.scene.traverse(o => { if (o.isMesh) tot += triCount(o.geometry); });
    if (tot > cap) g.scene.traverse(o => { if (o.isMesh) { const t = triCount(o.geometry), ng = lighten(o.geometry, Math.max(500, Math.round(cap * t / tot))); if (ng !== o.geometry) { o.geometry.dispose(); o.geometry = ng; } } });
    g.scene.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) { if (m && m.color && !m.map) m.color.setHex(0xe8e4de); if (m) { m.side = THREE.DoubleSide; } } }); return {root: g.scene, clips: g.animations || []}; }
  const g = await loadGLB(hd && e.hd ? e.hd : e.file); return {root: g.scene, clips: g.animations || []};
}

/* ---------------- material slots ("parts") ---------------- */
const TEX_KEYS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap', 'alphaMap'];
function niceName(n) { if (/^#[0-9a-f]{6}$/i.test(n || '')) return 'Colour ' + n; return String(n || 'Part').replace(/_CC0|_toned|_MASK|_[0-9a-f]{6}\b/gi, '').replace(/^Scottish_|^Pack_/,'').replace(/[_.]+/g, ' ').replace(/\s+/g, ' ').trim() || 'Part'; }
function collectSlots(root) { const seen = new Map(); let idx = 0;
  root.traverse(o => { if (!o.isMesh && !o.isSprite) return; const ms = [].concat(o.material); ms.forEach((m, i) => { if (!m || seen.has(m)) { if (m && seen.has(m)) seen.get(m).meshes.add(o); return; }
      let name = m.name || (m.map && (m.map.name || (m.map.userData || {}).gameKey)) || ('#' + (m.color ? m.color.getHexString() : 'fff')); if (o.isSprite) name = 'glow';
      const sl = {i: idx++, name, label: niceName(name), mat: m, meshes: new Set([o]), sprite: !!o.isSprite,
        orig: {map: m.map || null, color: m.color ? m.color.getHex() : null, emissive: m.emissive ? m.emissive.getHex() : null, opacity: m.opacity, transparent: m.transparent, depthWrite: m.depthWrite}, extraMaps: TEX_KEYS.filter(k => k !== 'map' && m[k])};
      seen.set(m, sl); }); });
  return [...seen.values()]; }
function slotThumb(sl, size) { size = size || 72; const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const m = sl.mat;
  const src = sl.paint ? sl.paint.canvas : m.map && m.map.image; if (src && (src.width || src.naturalWidth)) { try { g.drawImage(src, 0, 0, size, size); if (m.color && m.color.getHex() !== 0xffffff) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#' + m.color.getHexString(); g.fillRect(0, 0, size, size); } } catch (_) {} }
  else { g.fillStyle = m.color ? '#' + m.color.getHexString() : '#888'; g.fillRect(0, 0, size, size); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(size * .35, size * .35, size * .18, 0, 7); g.fill(); }
  return c.toDataURL('image/jpeg', 0.8); }

/* ---------------- loading something into the stage ---------------- */
async function select(e, opts) { opts = opts || {}; const my = ++S.loadId; $('#loading').hidden = false; $('#loadTxt').textContent = 'Loading ' + e.name + '…';
  if (S.mode === 'sculpt' || S.mode === 'paint') hint('');
  try { if (!opts.keepLook) S.lookIdx = 0; disposeRoot(); S.entry = e; S.hd = !!opts.hd;
    const b = await buildEntry(e, opts.hd); if (my !== S.loadId) { b.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); return; }
    const root = b.root; root.traverse(o => { if (o.isMesh) { prepGeometry(o.geometry); o.frustumCulled = false; } });
    const holder = new THREE.Group(); holder.add(root); scene.add(holder); S.holder = holder; S.root = root;
    S.clips = b.clips; if (S.clips.length) { S.mixer = new THREE.AnimationMixer(root); const idle = S.clips.find(c => /idle/i.test(c.name)) || S.clips[0]; S.mixer.clipAction(idle).play(); S.mixer.update(0.01); }
    bakeSkins(root);
    if (e.yaw) root.rotation.y = e.yaw;
    // size everything to about the same height on screen and stand it on the floor
    holder.updateMatrixWorld(true); let box = posBox(root); if (box.isEmpty()) box.set(new THREE.Vector3(-.5, 0, -.5), new THREE.Vector3(.5, 1, .5));
    const sz = box.getSize(new THREE.Vector3()), big = Math.max(sz.y, sz.x * 0.8, sz.z * 0.8) || 1, k = 1.8 / big; root.scale.multiplyScalar(k);
    holder.updateMatrixWorld(true); box = posBox(root); const c = box.getCenter(new THREE.Vector3()); root.position.x -= c.x; root.position.z -= c.z; root.position.y -= box.min.y;
    holder.updateMatrixWorld(true); S.box = posBox(root); S.size = S.box.getSize(new THREE.Vector3());
    S.slots = collectSlots(root); S.active = S.slots.find(s => s.orig.map) || S.slots[0] || null;
    if (S.clips.length) { const idle = S.clips.find(c => /idle/i.test(c.name)) || S.clips[0]; playClip(idle.name); }
    else if (b.classic) { S.playing = false; }
    applyEnv(); if ((e.looks || []).length) applyLook(S.lookIdx || 0, true);
    camView('reset', true); $('#curName').textContent = e.name + (opts.hd ? ' - HD' : ''); renderAll(); needsRender = true;
    if (S.mode === 'sculpt') enterSculpt(); if (S.mode === 'paint') enterPaint();
    try { localStorage.setItem('gcs_last', e.id); } catch (_) {}
  } catch (err) { console.warn(err); S.errors.push(String(err && err.message || err)); toast('Could not load that one - ' + (err && err.message || err)); }
  finally { if (my === S.loadId) $('#loading').hidden = true; } }

function camView(v, instant) { if (!S.box) return; const h = S.size.y, wide = Math.max(S.size.x, S.size.z) / Math.max(0.5, camera.aspect), d = Math.max(h, wide) * 1.75 + 0.5, ty = h * 0.52;
  const P = {front: [0, ty + h * 0.05, d], back: [0, ty + h * 0.05, -d], side: [d, ty + h * 0.05, 0], close: [0, h * 0.85, d * 0.42], reset: [d * 0.55, ty + h * 0.25, d * 0.85]}[v] || [0, ty, d];
  controls.target.set(0, v === 'close' ? h * 0.82 : ty, 0); camera.position.set(P[0], P[1], P[2]); if (S.holder && v !== 'reset') S.holder.rotation.y = 0; controls.update(); needsRender = true; }

/* ---------------- animations ---------------- */
function playClip(name) { if (!S.mixer) return; S.mixer.stopAllAction(); const c = S.clips.find(x => x.name === name); if (!c) return; S.action = S.mixer.clipAction(c); S.action.reset().play(); S.playing = true; S.curClip = name; renderAnims(); }
function stopAnim() { S.playing = false; if (S.mixer) { S.mixer.stopAllAction(); } restPose(); S.curClip = null; renderAnims(); needsRender = true; }
function restPose() { for (const [o, p, q, sc] of S.rest || []) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(sc); } if (S.classicWalk) { const o = S.classicWalk; [...(o.legs || []), ...(o.arms || [])].forEach(l => l.rotation.x = 0); S.walkT = 0; } }
function classicWalk(dt) { const o = S.classicWalk; S.walkT = (S.walkT || 0) + dt * 6; const s = Math.sin(S.walkT) * 0.6; (o.legs || []).forEach((l, i) => l.rotation.x = (i % 2 ? s : -s) * (i > 1 ? -1 : 1)); (o.arms || []).forEach((l, i) => l.rotation.x = i % 2 ? -s : s); (o.spLegs || []).forEach((l, i) => l.rotation.z = Math.sin(S.walkT + i) * 0.15); }

/* ---------------- looks (the game's own colour versions) ---------------- */
function applyLook(i, silent) { const e = S.entry, L = (e.looks || [])[i]; if (!L) return; S.lookIdx = i;
  if (e.classic && !silent && (!!L.tam) !== !!(S.classicTam)) { S.classicTam = !!L.tam; return select(e, {keepLook: true}); }
  for (const sl of S.slots) { const m = sl.mat; if (sl.sprite) continue; if (m.color && sl.orig.color != null) m.color.setHex(sl.orig.color); if (m.emissive && sl.orig.emissive != null) m.emissive.setHex(sl.orig.emissive); m.opacity = sl.orig.opacity; m.transparent = sl.orig.transparent; m.depthWrite = sl.orig.depthWrite;
    if (L.tint && m.color) m.color.setHex(L.tint).lerp(new THREE.Color(1, 1, 1), sl.orig.map ? 0.25 : 0);
    if (L.mcol && L.mcol[m.name] != null && m.color) m.color.setHex(L.mcol[m.name]);
    if (L.emis && m.emissive) m.emissive.setHex(L.emis);
    if (L.op) { m.transparent = true; m.opacity = L.op; m.depthWrite = false; } m.needsUpdate = true; }
  needsRender = true; renderLooks(); if (!silent) renderParts(); }

/* ---------------- UI: pick list ---------------- */
let curCat = 'all';
function renderCats() { $('#cats').innerHTML = ''; for (const [id, n] of CATS) { const b = document.createElement('button'); b.textContent = n; b.className = id === curCat ? 'on' : ''; b.onclick = () => { curCat = id; renderCats(); renderList(); }; $('#cats').appendChild(b); } }
function folderOf(e) { return (window.FOLDERS || {})[e.grp] || [e.name, e.icon]; }
function renderList() { const q = $('#search').value.trim().toLowerCase(); if (q) return renderFlat(q); const L = $('#list'); L.innerHTML = ''; let lastCat = null, n = 0; const groups = new Map();
  for (const e of CATALOG) { if (curCat !== 'all' && e.cat !== curCat) continue; const k = e.cat + '|' + (e.grp || e.id); let g = groups.get(k); if (!g) groups.set(k, g = {cat: e.cat, grp: e.grp || e.id, list: []}); g.list.push(e); }
  for (const g of groups.values()) { if (curCat === 'all' && g.cat !== lastCat) { const h = document.createElement('div'); h.className = 'grp'; h.textContent = (CATS.find(c => c[0] === g.cat) || [0, g.cat])[1]; h.style.gridColumn = '1/-1'; L.appendChild(h); lastCat = g.cat; }
    const [fname, ficon] = folderOf(g.list[0]); if (g.list.length === 1) { L.appendChild(itemBtn(g.list[0])); n++; continue; }
    const open = S.openFolder === g.grp || g.list.includes(S.entry) && S.openFolder !== '-' + g.grp, f = document.createElement('button'); f.className = 'item folder' + (open ? ' open' : ''); f.dataset.folder = g.grp;
    const skins = g.list.reduce((s, e) => s + (e.skins || e.extra || []).length + (e.looks || []).length, 0), hist = g.list.filter(e => e.hist).length + g.list.reduce((s, e) => s + (e.extra || e.skins || []).filter(x => x.hist).length, 0);
    f.innerHTML = '<span class="ico"></span><span><b></b><small></small></span><em>' + (open ? '▾' : '▸') + '</em>'; const ico = f.querySelector('.ico'); const th = (g.list.find(e => e.thumb && !e.hist) || {}).thumb; if (th) ico.style.backgroundImage = 'url(' + th + ')'; else ico.textContent = ficon || '📁';
    f.querySelector('b').textContent = '📁 ' + fname; f.querySelector('small').textContent = g.list.length + ' versions' + (skins ? ' · ' + skins + ' skins' : '') + (hist ? ' · ' + hist + ' from history' : '');
    f.onclick = () => { S.openFolder = open ? '-' + g.grp : g.grp; renderList(); }; L.appendChild(f); n++;
    if (open) for (const e of g.list) { const b = itemBtn(e); b.classList.add('sub'); L.appendChild(b); } }
  if (!n) L.innerHTML = '<div class="empty">Nothing here yet.</div>'; }
function itemBtn(e) { const b = document.createElement('button'); b.className = 'item' + (S.entry === e ? ' on' : ''); b.dataset.id = e.id; const cnt = countSkins(e);
  b.innerHTML = '<span class="ico"></span><span><b></b><small></small></span>'; const ico = b.querySelector('.ico'); if (e.thumb) ico.style.backgroundImage = 'url(' + e.thumb + ')'; else ico.textContent = e.icon || '•';
  b.querySelector('b').textContent = e.name; b.querySelector('small').textContent = cnt; b.onclick = () => { select(e).then(() => setTab('skins')); }; return b; }
function renderFlat(q) { const L = $('#list'); L.innerHTML = ''; let lastCat = null, n = 0;
  for (const e of CATALOG) { if (curCat !== 'all' && e.cat !== curCat) continue; if (q && !(e.name + ' ' + e.id + ' ' + e.cat + ' ' + folderOf(e)[0]).toLowerCase().includes(q)) continue;
    if (curCat === 'all' && e.cat !== lastCat) { const h = document.createElement('div'); h.className = 'grp'; h.textContent = (CATS.find(c => c[0] === e.cat) || [0, e.cat])[1]; h.style.gridColumn = '1/-1'; L.appendChild(h); lastCat = e.cat; }
    const b = document.createElement('button'); b.className = 'item' + (S.entry === e ? ' on' : ''); b.dataset.id = e.id; const cnt = countSkins(e);
    b.innerHTML = '<span class="ico"></span><span><b></b><small></small></span>'; const ico = b.querySelector('.ico'); if (e.thumb) ico.style.backgroundImage = 'url(' + e.thumb + ')'; else ico.textContent = e.icon || '•';
    b.querySelector('b').textContent = e.name; b.querySelector('small').textContent = cnt;
    b.onclick = () => { select(e).then(() => setTab('skins')); }; L.appendChild(b); n++; }
  if (!n) L.innerHTML = '<div class="empty">Nothing called that - try another word.</div>'; }
function countSkins(e) { const x = (e.skins || e.extra || []).length, l = (e.looks || []).length; const parts = []; if (e.kind === 'block' || e.kind === 'plant') parts.push(x + ' texture' + (x === 1 ? '' : 's')); else { parts.push(e.hist ? 'From ' + new Date(e.hist).toLocaleDateString('en-GB', {month: 'short', year: 'numeric'}) : e.ai ? 'Made by AI' : (e.classic || e.proc) ? 'Built in code' : 'Model'); if (x) parts.push(x + ' extra texture' + (x === 1 ? '' : 's')); if (l) parts.push(l + ' looks'); } if (e.heavy) parts.push('big file'); return parts.join(' · '); }

/* ---------------- UI: skins ---------------- */
function renderAll() { renderList(); renderVersions(); renderHist(); renderLooks(); renderParts(); renderGameSkins(); renderMySkins(); renderAnims(); const e = S.entry;
  $('#skinNote').hidden = !(e && e.note); if (e && e.note) $('#skinNote').textContent = e.note; $('#vHD').hidden = !(e && e.hd); $('#vHD').textContent = S.hd ? '⬇ Back to phone version' : '⬆ Load HD version (big)'; }
function renderLooks() { const box = $('#looks'), e = S.entry, L = (e && e.looks) || []; $('#looksH').hidden = box.hidden = !L.length; box.innerHTML = '';
  L.forEach((l, i) => { const b = document.createElement('button'); b.textContent = l.name; b.className = i === (S.lookIdx || 0) ? 'on' : ''; b.onclick = () => applyLook(i); box.appendChild(b); }); }
function renderParts() { const box = $('#parts'); box.innerHTML = ''; if (!S.slots.length) { box.innerHTML = '<div class="empty">Pick something first.</div>'; return; }
  for (const sl of S.slots) { if (sl.sprite) continue; const d = document.createElement('button'); d.className = 'part' + (sl === S.active ? ' on' : ''); d.innerHTML = '<div class="th"></div><span></span>'; d.querySelector('.th').style.backgroundImage = 'url(' + slotThumb(sl) + ')';
    d.querySelector('span').textContent = sl.label + (sl.paint ? ' ✎' : ''); d.title = sl.name; d.onclick = () => { S.active = sl; renderParts(); if (S.mode === 'paint') enterPaint(); flashSlot(sl); }; box.appendChild(d); }
  $('#pSlot').textContent = S.active ? S.active.label : '-'; }
function flashSlot(sl) { if (!sl.mat.emissive) return; const e0 = sl.mat.emissive.getHex(); sl.mat.emissive.setHex(0x3fb6ff); needsRender = true; setTimeout(() => { sl.mat.emissive.setHex(e0); needsRender = true; }, 260); }
function slotFor(name) { if (!name || name === 'auto') return S.active && !S.active.sprite ? S.active : S.slots[0];
  return S.slots.find(s => s.name === name) || S.slots.find(s => s.orig.map && (s.orig.map.name === name || (s.orig.map.userData || {}).gameKey === name)) || (S.entry.kind ? S.slots.find(s => s.name === name) : null) || S.active || S.slots[0]; }
function renderGameSkins() { const box = $('#gameSkins'), e = S.entry; box.innerHTML = ''; if (!e) return;
  const cards = [];
  // textures built into the model file, one per part
  if (!e.kind) for (const sl of S.slots) if (sl.orig.map) cards.push({name: sl.label + ' (built in)', thumbFn: () => slotThumb({mat: {map: sl.orig.map, color: null}}, 96), apply: () => { setSlotMap(sl, sl.orig.map); }, on: sl.mat.map === sl.orig.map && !sl.paint});
  for (const s of (e.skins || e.extra || [])) { if (s.hd && PHONE) continue; if (s.hist) continue; cards.push({name: s.name, thumb: s.thumb, file: s.file, apply: () => applyFileSkin(s), on: S.slots.some(x => x.curSkin === s.id)}); }
  $('#gameH').textContent = 'Game textures for ' + e.name + ' (' + cards.length + ')';
  if (!cards.length) box.innerHTML = '<div class="empty">This one is coloured in code with no picture files - tap a part, then use Paint to make it a texture, or Upload a picture.</div>';
  for (const c of cards) { const d = document.createElement('button'); d.className = 'card' + (c.on ? ' on' : ''); d.innerHTML = '<div class="th"></div><span></span>'; const th = d.querySelector('.th');
    if (c.thumb) th.style.backgroundImage = 'url(' + c.thumb + ')'; else if (c.thumbFn) th.style.backgroundImage = 'url(' + c.thumbFn() + ')'; else if (c.file) th.style.backgroundImage = 'url(' + c.file + ')';
    d.querySelector('span').textContent = c.name; d.title = c.name; d.onclick = async () => { await c.apply(); renderGameSkins(); renderParts(); }; box.appendChild(d); } }
function setSlotMap(sl, tex) { const m = sl.mat; m.map = tex; if (tex && sl.orig.map == null && m.color) m.color.setHex(0xffffff); m.needsUpdate = true; if (sl.paint && sl.paint.tex !== tex) { sl.paint.tex.dispose(); sl.paint = null; } sl.curSkin = null; needsRender = true; }
async function applyFileSkin(s) { const sl = slotFor(s.slot); if (!sl) return; $('#loading').hidden = false; $('#loadTxt').textContent = 'Putting on ' + s.name + '…';
  try { const img = await loadImage(s.file), c = imgToCanvas(img), t = new THREE.CanvasTexture(c), o = sl.orig.map || sl.mat.map;
    t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.name = s.id; if (o) { t.flipY = o.flipY; t.wrapS = o.wrapS; t.wrapT = o.wrapT; t.repeat.copy(o.repeat); t.offset.copy(o.offset); } else { t.flipY = false; ensureUV(sl); }
    (S.extraTex = S.extraTex || []).push(t); setSlotMap(sl, t); sl.curSkin = s.id; S.active = sl; toast(s.name + ' on ' + sl.label); }
  catch (err) { toast(String(err.message || err)); } finally { $('#loading').hidden = true; } }

function folderList(e) { return e ? CATALOG.filter(x => (x.grp || x.id) === (e.grp || e.id)) : []; }
function renderVersions() { const box = $('#versions'), e = S.entry, L = folderList(e); $('#versionsH').hidden = box.hidden = L.length < 2; box.innerHTML = ''; if (L.length < 2) return;
  $('#versionsH').firstChild.textContent = '📁 ' + folderOf(e)[0] + ' - versions ';
  for (const x of L) { const b = document.createElement('button'); b.className = 'card' + (x === e ? ' on' : ''); b.innerHTML = '<div class="th"></div><span></span>'; const th = b.querySelector('.th'); if (x.thumb) th.style.backgroundImage = 'url(' + x.thumb + ')'; else th.textContent = x.icon || '•';
    b.querySelector('span').textContent = x.name; b.onclick = () => select(x); box.appendChild(b); } }
function renderHist() { const box = $('#histSkins'), e = S.entry; box.innerHTML = ''; if (!e) return; const cards = [];
  for (const x of folderList(e)) if (x.hist && x !== e) cards.push({name: x.histName || x.name, thumb: x.thumb, apply: () => select(x), on: false});
  for (const s of (e.skins || e.extra || [])) if (s.hist) cards.push({name: s.name, thumb: s.thumb, apply: () => applyFileSkin(s), on: S.slots.some(x => x.curSkin === s.id)});
  $('#histH').hidden = box.hidden = !cards.length; $('#histH').firstChild.textContent = '🕰 From Glencraft history (' + cards.length + ') ';
  for (const c of cards) { const d = document.createElement('button'); d.className = 'card' + (c.on ? ' on' : ''); d.innerHTML = '<div class="th"></div><span></span>'; if (c.thumb) d.querySelector('.th').style.backgroundImage = 'url(' + c.thumb + ')'; d.querySelector('span').textContent = c.name; d.title = c.name;
    d.onclick = async () => { await c.apply(); renderHist(); renderParts(); }; box.appendChild(d); } }

/* ---------------- my skins: saved on the device (IndexedDB) ---------------- */
const DB = (() => { let p = null; const open = () => p || (p = new Promise((res, rej) => { const r = indexedDB.open('glencraft-studio', 2); r.onupgradeneeded = () => { const db = r.result; if (!db.objectStoreNames.contains('skins')) { const s = db.createObjectStore('skins', {keyPath: 'id'}); s.createIndex('mob', 'mob'); } if (!db.objectStoreNames.contains('models')) db.createObjectStore('models', {keyPath: 'id'}); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const tx = (mode, fn, store) => open().then(db => new Promise((res, rej) => { const t = db.transaction(store || 'skins', mode), st = t.objectStore(store || 'skins'); let out; const r = fn(st); if (r) r.onsuccess = () => out = r.result; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); }));
  return {all: mob => tx('readonly', st => st.index('mob').getAll(mob)), put: v => tx('readwrite', st => st.put(v)), del: id => tx('readwrite', st => st.delete(id)), get: id => tx('readonly', st => st.get(id)), putModel: v => tx('readwrite', st => st.put(v), 'models'), allModels: () => tx('readonly', st => st.getAll(), 'models'), delModel: id => tx('readwrite', st => st.delete(id), 'models')}; })();
const toBlob = c => new Promise(res => c.toBlob(res, 'image/png'));
function slotCanvas(sl) { if (sl.paint) return sl.paint.canvas; const im = sl.mat.map && sl.mat.map.image; return im && (im.width || im.naturalWidth) ? imgToCanvas(im) : null; }
function changedSlots() { return S.slots.filter(sl => !sl.sprite && (sl.paint || sl.mat.map !== sl.orig.map || (sl.mat.color && sl.orig.color != null && sl.mat.color.getHex() !== sl.orig.color))); }
async function saveMySkin(name) { if (!S.entry) return; const ch = changedSlots(); const slots = [];
  for (const sl of ch) { const c = slotCanvas(sl); slots.push({name: sl.name, png: c ? await toBlob(c) : null, color: sl.mat.color ? sl.mat.color.getHex() : null}); }
  renderer.render(scene, camera); const th = document.createElement('canvas'); th.width = th.height = 128; const g = th.getContext('2d'), src = renderer.domElement, s = Math.min(src.width, src.height); g.drawImage(src, (src.width - s) / 2, (src.height - s) / 2, s, s, 0, 0, 128, 128);
  const rec = {id: 'my_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), mob: S.entry.id, name: name || ('My ' + S.entry.name + ' skin'), made: Date.now(), look: S.lookIdx || 0, slots, thumb: th.toDataURL('image/jpeg', 0.8)};
  await DB.put(rec); toast('Saved "' + rec.name + '" on this device'); renderMySkins(); return rec; }
async function applyMySkin(rec) { resetSkin(true); if (S.entry.looks) applyLook(rec.look || 0, true);
  for (const s of rec.slots) { const sl = S.slots.find(x => x.name === s.name); if (!sl) continue;
    if (s.png) { const url = URL.createObjectURL(s.png); const img = await loadImage(url); URL.revokeObjectURL(url); const c = imgToCanvas(img), t = new THREE.CanvasTexture(c), o = sl.orig.map; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; if (o) { t.flipY = o.flipY; t.wrapS = o.wrapS; t.wrapT = o.wrapT; t.repeat.copy(o.repeat); t.offset.copy(o.offset); } else { t.flipY = false; ensureUV(sl); } (S.extraTex = S.extraTex || []).push(t); setSlotMap(sl, t); }
    if (s.color != null && sl.mat.color) sl.mat.color.setHex(s.color); sl.mat.needsUpdate = true; }
  S.mySkin = rec.id; renderParts(); renderGameSkins(); renderMySkins(); needsRender = true; toast(rec.name + ' is on'); }
async function renderMySkins() { const box = $('#mySkins'); if (!S.entry) { box.innerHTML = ''; return; } let list = []; try { list = await DB.all(S.entry.id); } catch (e) { box.innerHTML = '<div class="empty">This browser will not let me save skins.</div>'; return; }
  box.innerHTML = ''; if (!list.length) { box.innerHTML = '<div class="empty">None yet. Change a texture or paint on it, then tap "Save as my skin".</div>'; return; }
  list.sort((a, b) => b.made - a.made);
  for (const r of list) { const d = document.createElement('div'); d.className = 'card' + (S.mySkin === r.id ? ' on' : ''); d.innerHTML = '<div class="th"></div><span></span><div class="acts"><button title="Put it on">✔</button><button title="Rename">✎</button><button title="Make a copy">⧉</button><button title="Delete">🗑</button></div>';
    d.querySelector('.th').style.backgroundImage = 'url(' + r.thumb + ')'; d.querySelector('span').textContent = r.name; const [bA, bR, bC, bD] = d.querySelectorAll('.acts button');
    d.querySelector('.th').onclick = bA.onclick = () => applyMySkin(r);
    bR.onclick = async () => { const n = prompt('New name for this skin:', r.name); if (n && n.trim()) { r.name = n.trim().slice(0, 40); await DB.put(r); renderMySkins(); } };
    bC.onclick = async () => { const c = Object.assign({}, r, {id: 'my_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: r.name + ' copy', made: Date.now()}); await DB.put(c); toast('Copied'); renderMySkins(); };
    bD.onclick = async () => { if (!confirm('Delete "' + r.name + '"?')) return; await DB.del(r.id); if (S.mySkin === r.id) S.mySkin = null; toast('Deleted'); renderMySkins(); };
    box.appendChild(d); } }
function resetSkin(silent) { for (const sl of S.slots) { if (sl.sprite) continue; const m = sl.mat; if (sl.paint) { sl.paint.tex.dispose(); sl.paint = null; } m.map = sl.orig.map; if (m.color && sl.orig.color != null) m.color.setHex(sl.orig.color); if (m.emissive && sl.orig.emissive != null) m.emissive.setHex(sl.orig.emissive); m.opacity = sl.orig.opacity; m.transparent = sl.orig.transparent; m.needsUpdate = true; sl.curSkin = null; }
  S.mySkin = null; S.undo = []; S.redo = []; if (S.entry && S.entry.looks) applyLook(S.lookIdx || 0, true); if (S.mode === 'paint') enterPaint(); renderParts(); renderGameSkins(); renderMySkins(); needsRender = true; if (!silent) toast('Back to the original'); }
function download(blob, name) { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
const fileName = (s) => ('glencraft-' + (S.entry ? S.entry.id : 'x') + '-' + s).replace(/[^a-z0-9_.-]+/gi, '-').toLowerCase();
async function downloadActive() { const sl = S.active; if (!sl) return toast('Pick a part first'); let c = slotCanvas(sl); if (!c) { c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#' + (sl.mat.color ? sl.mat.color.getHexString() : 'ffffff'); g.fillRect(0, 0, 256, 256); }
  download(await toBlob(c), fileName(sl.label + '.png')); toast('Downloading ' + sl.label + ' picture'); }
function uploadTo(file) { const sl = S.active; if (!sl || !file) return; const u = URL.createObjectURL(file);
  loadImage(u).then(img => { URL.revokeObjectURL(u); const c = imgToCanvas(img), t = new THREE.CanvasTexture(c), o = sl.orig.map || sl.mat.map; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; if (o) { t.flipY = o.flipY; t.wrapS = o.wrapS; t.wrapT = o.wrapT; t.repeat.copy(o.repeat); t.offset.copy(o.offset); } else { t.flipY = false; ensureUV(sl); }
    (S.extraTex = S.extraTex || []).push(t); setSlotMap(sl, t); renderParts(); renderGameSkins(); if (S.mode === 'paint') enterPaint(); needsRender = true;
    const nm = 'My picture - ' + sl.label + ' (' + (file.name || 'photo').replace(/\.[a-z0-9]+$/i, '').slice(0, 20) + ')'; return saveMySkin(nm).then(() => toast('Your picture is on ' + sl.label + ' and saved in My skins')); }).catch(e => toast(String(e.message || e))); }

function ng_fb(g, b, sz, uv) { const p = g.attributes.position; for (let t = 0; t < p.count; t += 3) { let nz = 0; const a = new THREE.Vector3().fromBufferAttribute(p, t), c1 = new THREE.Vector3().fromBufferAttribute(p, t + 1), c2 = new THREE.Vector3().fromBufferAttribute(p, t + 2); nz = c1.sub(a).cross(c2.sub(a)).z;
    for (let j = t; j < t + 3 && j < p.count; j++) { const X = (p.getX(j) - b.min.x) / (sz.x || 1), Y = (p.getY(j) - b.min.y) / (sz.y || 1); uv[j * 2] = nz >= 0 ? 0.01 + X * 0.48 : 0.51 + (1 - X) * 0.48; uv[j * 2 + 1] = 0.01 + (1 - Y) * 0.98; } }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.computeVertexNormals(); }

/* ---------------- shared: pointer -> model hit ---------------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function meshes() { const out = []; if (S.root) S.root.traverse(o => { if (o.isMesh && o.visible) out.push(o); }); return out; }
function hitAt(cx, cy) { const r = renderer.domElement.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(meshes(), false); return h[0] || null; }

/* ---------------- sculpt ---------------- */
const BRUSHES = [['pull', '⬆', 'Pull out'], ['push', '⬇', 'Push in'], ['inflate', '🎈', 'Puff up'], ['smooth', '〰', 'Smooth'], ['pinch', '🤏', 'Pinch'], ['grab', '✊', 'Grab & move']];
let brush = 'pull', mirror = true;
function prepSculpt(mesh) { const g = mesh.geometry; if (g.userData.sc) return g.userData.sc; const p = g.attributes.position, n = p.count, map = new Map(), rep = new Int32Array(n);
  const q = 1e4; for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) * q) + ',' + Math.round(p.getY(i) * q) + ',' + Math.round(p.getZ(i) * q); const r = map.get(k); if (r === undefined) { map.set(k, i); rep[i] = i; } else rep[i] = r; }
  const dups = new Map(); for (let i = 0; i < n; i++) if (rep[i] !== i) { let a = dups.get(rep[i]); if (!a) dups.set(rep[i], a = []); a.push(i); }
  const reps = []; for (let i = 0; i < n; i++) if (rep[i] === i) reps.push(i);
  const nb = new Map(), add = (a, b) => { let s = nb.get(a); if (!s) nb.set(a, s = new Set()); s.add(b); }, idx = g.index; const tri = idx ? idx.count : n;
  for (let t = 0; t < tri; t += 3) { const a = rep[idx ? idx.getX(t) : t], b = rep[idx ? idx.getX(t + 1) : t + 1], c = rep[idx ? idx.getX(t + 2) : t + 2]; add(a, b); add(a, c); add(b, a); add(b, c); add(c, a); add(c, b); }
  const sc = {rep, reps, dups, nb, orig: new Float32Array(p.array)}; g.userData.sc = sc; return sc; }
function enterSculpt() { if (!S.root) return; stopAnim(); for (const m of meshes()) prepSculpt(m); hint('Sculpt: drag on the model. ' + BRUSHES.find(b => b[0] === brush)[2] + ' brush.'); }
let stroke = null;
const tv = new THREE.Vector3(), tv2 = new THREE.Vector3(), tn = new THREE.Vector3();
function brushRadius() { return (+$('#sSize').value / 100) * Math.max(S.size.y, S.size.x) * 0.5; }
function sculptStart(h, cx, cy) { const ms = meshes(); stroke = {before: new Map(), meshes: ms, last: null, grab: null};
  for (const m of ms) stroke.before.set(m, new Float32Array(m.geometry.attributes.position.array));
  const hp = h.point.clone(), nrm = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
  if (brush === 'grab') { stroke.grab = {start: hp, plane: new THREE.Plane().setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()).negate(), hp), sets: collectGrab(hp, ms)}; return; }
  sculptAt(hp, nrm); }
function worldMirror(p) { const l = S.holder.worldToLocal(p.clone()); l.x = -l.x; return S.holder.localToWorld(l); }
function sculptAt(hp, nrm) { applyBrush(hp, nrm); if (mirror) { const mp = worldMirror(hp), mn = S.holder.worldToLocal(nrm.clone().add(S.holder.getWorldPosition(new THREE.Vector3()))); mn.x = -mn.x; const wn = S.holder.localToWorld(mn).sub(S.holder.getWorldPosition(new THREE.Vector3())).normalize(); if (mp.distanceTo(hp) > brushRadius() * 0.3) applyBrush(mp, wn); } }
function applyBrush(hpW, nW) { const R = brushRadius(), st = (+$('#sStr').value / 100) * R * 0.12;
  for (const m of stroke.meshes) { const g = m.geometry, p = g.attributes.position, nn = g.attributes.normal, sc = prepSculpt(m); const inv = new THREE.Matrix4().copy(m.matrixWorld).invert();
    const sx = new THREE.Vector3().setFromMatrixScale(m.matrixWorld), ks = 1 / (Math.max(sx.x, sx.y, sx.z) || 1), Rl = R * ks, c = hpW.clone().applyMatrix4(inv);
    const bb = g.boundingSphere; if (bb && bb.center.distanceTo(c) > bb.radius + Rl) continue;
    const nl = nW.clone().transformDirection(inv).normalize(); const R2 = Rl * Rl, s = st * ks; let touched = false;
    let avg = null; if (brush === 'smooth') avg = new Float32Array(p.count * 3);
    for (const i of sc.reps) { const x = p.getX(i) - c.x, y = p.getY(i) - c.y, z = p.getZ(i) - c.z, d2 = x * x + y * y + z * z; if (d2 > R2) continue;
      const t = 1 - Math.sqrt(d2) / Rl, f = t * t * (3 - 2 * t); touched = true; let dx = 0, dy = 0, dz = 0;
      if (brush === 'pull' || brush === 'push') { const k = (brush === 'pull' ? 1 : -1) * s * f; dx = nl.x * k; dy = nl.y * k; dz = nl.z * k; }
      else if (brush === 'inflate') { const k = s * f; dx = nn.getX(i) * k; dy = nn.getY(i) * k; dz = nn.getZ(i) * k; }
      else if (brush === 'pinch') { const k = Math.min(0.5, (s / Rl) * f * 4); const dot = -(x * nl.x + y * nl.y + z * nl.z); dx = (-x - nl.x * dot) * k; dy = (-y - nl.y * dot) * k; dz = (-z - nl.z * dot) * k; }
      else if (brush === 'smooth') { const ns = sc.nb.get(i); if (!ns || !ns.size) continue; let ax = 0, ay = 0, az = 0; for (const j of ns) { ax += p.getX(j); ay += p.getY(j); az += p.getZ(j); } const k = Math.min(1, f * (+$('#sStr').value / 100) * 0.9); dx = (ax / ns.size - p.getX(i)) * k; dy = (ay / ns.size - p.getY(i)) * k; dz = (az / ns.size - p.getZ(i)) * k; }
      if (avg) { avg[i * 3] = dx; avg[i * 3 + 1] = dy; avg[i * 3 + 2] = dz; avg.used = 1; continue; }
      moveVert(p, sc, i, dx, dy, dz); }
    if (avg && avg.used) for (const i of sc.reps) { const dx = avg[i * 3], dy = avg[i * 3 + 1], dz = avg[i * 3 + 2]; if (dx || dy || dz) moveVert(p, sc, i, dx, dy, dz); }
    if (touched) { p.needsUpdate = true; stroke.touched = stroke.touched || new Set(); stroke.touched.add(m); } }
  needsRender = true; }
function moveVert(p, sc, i, dx, dy, dz) { p.setXYZ(i, p.getX(i) + dx, p.getY(i) + dy, p.getZ(i) + dz); const d = sc.dups.get(i); if (d) for (const j of d) p.setXYZ(j, p.getX(i), p.getY(i), p.getZ(i)); }
function collectGrab(hpW, ms) { const R = brushRadius(), sets = []; const add = (cW, sign) => { for (const m of ms) { const g = m.geometry, p = g.attributes.position, sc = prepSculpt(m), inv = new THREE.Matrix4().copy(m.matrixWorld).invert(); const sx = new THREE.Vector3().setFromMatrixScale(m.matrixWorld), ks = 1 / (Math.max(sx.x, sx.y, sx.z) || 1), Rl = R * ks, c = cW.clone().applyMatrix4(inv);
      const idx = [], w = []; for (const i of sc.reps) { const d = Math.hypot(p.getX(i) - c.x, p.getY(i) - c.y, p.getZ(i) - c.z); if (d < Rl) { const t = 1 - d / Rl; idx.push(i); w.push(t * t * (3 - 2 * t)); } }
      if (idx.length) sets.push({m, sc, idx, w, sign, base: new Float32Array(p.array), inv}); } };
  add(hpW, 1); if (mirror) { const mp = worldMirror(hpW); if (mp.distanceTo(hpW) > R * 0.3) add(mp, -1); } return sets; }
function grabMove(cx, cy) { const G = stroke.grab, r = renderer.domElement.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); const pt = new THREE.Vector3(); if (!ray.ray.intersectPlane(G.plane, pt)) return;
  const dW = pt.sub(G.start), k = +$('#sStr').value / 100 * 0.8 + 0.2; const dl = S.holder.worldToLocal(dW.clone().add(S.holder.getWorldPosition(new THREE.Vector3())));
  for (const s of G.sets) { const dd = dl.clone(); if (s.sign < 0) dd.x = -dd.x; const wv = S.holder.localToWorld(dd).sub(S.holder.getWorldPosition(new THREE.Vector3())); const loc = wv.transformDirection(s.inv).multiplyScalar(wv.length() * (1 / (new THREE.Vector3().setFromMatrixScale(s.m.matrixWorld).x || 1)));
    const p = s.m.geometry.attributes.position; for (let n = 0; n < s.idx.length; n++) { const i = s.idx[n], f = s.w[n] * k; p.setXYZ(i, s.base[i * 3] + loc.x * f, s.base[i * 3 + 1] + loc.y * f, s.base[i * 3 + 2] + loc.z * f); const d = s.sc.dups.get(i); if (d) for (const j of d) p.setXYZ(j, p.getX(i), p.getY(i), p.getZ(i)); }
    p.needsUpdate = true; stroke.touched = stroke.touched || new Set(); stroke.touched.add(s.m); } needsRender = true; }
function sculptEnd() { if (!stroke) return; const t = stroke.touched; if (t && t.size) { const rec = {type: 'shape', items: []}; for (const m of t) { m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); rec.items.push({m, before: stroke.before.get(m), after: new Float32Array(m.geometry.attributes.position.array)}); } pushUndo(rec); } stroke = null; needsRender = true; }
function setShape(m, arr) { const p = m.geometry.attributes.position; p.array.set(arr); p.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); }
function resetShape() { const gr = {type: 'geo', items: []}; for (const m of meshes()) if (m.userData.origGeo && m.geometry !== m.userData.origGeo) { gr.items.push({m, before: m.geometry, after: m.userData.origGeo}); m.geometry = m.userData.origGeo; }
  const rec = {type: 'shape', items: []}; for (const m of meshes()) { const sc = m.geometry.userData.sc; if (!sc) continue; rec.items.push({m, before: new Float32Array(m.geometry.attributes.position.array), after: sc.orig.slice()}); setShape(m, sc.orig); } if (gr.items.length || rec.items.length) pushUndo({type: 'multi', recs: [gr, rec]}); needsRender = true; toast('Shape back to the original'); }
function exportGLB() { if (!S.root) return; const ex = new THREE.GLTFExporter(); toast('Packing your 3D model…'); stopAnim();
  const done = r => { download(new Blob([r], {type: 'model/gltf-binary'}), fileName('sculpt.glb')); toast('Downloading your 3D model'); S.lastExport = r.byteLength; };
  try { ex.parse(S.root, done, {binary: true, animations: S.clips, onlyVisible: true, maxTextureSize: TEXMAX}); }
  catch (e) { console.warn('export with animations failed, retrying', e); try { ex.parse(S.root, done, {binary: true, onlyVisible: true, maxTextureSize: TEXMAX}); } catch (e2) { toast('Could not save that model: ' + e2.message); S.errors.push(String(e2)); } } }

/* ---------------- undo / redo (shape and paint) ---------------- */
S.undo = []; S.redo = [];
function pushUndo(r) { S.undo.push(r); if (S.undo.length > UNDO_MAX) S.undo.shift(); S.redo = []; updUndo(); }
function undo() { const r = S.undo.pop(); if (!r) return; doRec(r, 'before'); S.redo.push(r); updUndo(); toast('Undone'); }
function redo() { const r = S.redo.pop(); if (!r) return; doRec(r, 'after'); S.undo.push(r); updUndo(); toast('Redone'); }
function doRec(r, k) { if (r.type === 'multi') { const L = k === 'before' ? r.recs.slice().reverse() : r.recs; for (const x of L) doRec(x, k); return; }
  if (r.type === 'geo') { for (const it of r.items) { it.m.geometry = it[k]; } needsRender = true; return; }
  if (r.type === 'mat') { const m = r.m, v = r[k]; if (m.color && v.color != null) m.color.setHex(v.color); m.vertexColors = !!v.vc; if ('nm' in v) m.normalMap = v.nm; if (v.em && m.emissive) { m.emissive.setHex(v.em.hex); m.emissiveMap = v.em.map; m.emissiveIntensity = v.em.int; } m.needsUpdate = true; needsRender = true; return; }
  if (r.type === 'shape') for (const it of r.items) setShape(it.m, it[k]); else if (r.type === 'paint') { r.pt.ctx.putImageData(r[k], 0, 0); texDirty.add(r.pt.tex); renderParts(); } needsRender = true; }
function updUndo() { $('#btnUndo').disabled = !S.undo.length; $('#btnRedo').disabled = !S.redo.length; }

/* ---------------- paint ---------------- */
const PTOOLS = [['brush', '🖌', 'Brush'], ['fill', '🪣', 'Fill'], ['pick', '💧', 'Pick colour'], ['erase', '🧽', 'Rubber']];
const PALETTE = ['#ffffff', '#111111', '#7a5636', '#c0262d', '#1d4a2c', '#16264f', '#e6c84a', '#d8c3ad', '#e0ac86', '#8c8a86', '#3fb6ff', '#ff7ac8'];
let ptool = 'brush';
function ensureUV(sl, mode) { for (const m of sl.meshes) { const g = m.geometry; if (g.attributes.uv) continue; g.computeBoundingBox(); const b = g.boundingBox, sz = b.getSize(new THREE.Vector3()), p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    if (mode === 'fb' || (S.entry && S.entry.ai)) { // front half / back half of the picture, like a photo from the front and one from behind
      if (g.index) { const ng = g.toNonIndexed(); m.geometry = ng; g.dispose(); return ensureUV(sl, 'fb'); } ng_fb(g, b, sz, uv); continue; }
    // simple box wrap: each side of the model gets its own square of the picture
    for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v, cell;
      const X = (p.getX(i) - b.min.x) / (sz.x || 1), Y = (p.getY(i) - b.min.y) / (sz.y || 1), Z = (p.getZ(i) - b.min.z) / (sz.z || 1);
      if (ax >= ay && ax >= az) { cell = n.getX(i) > 0 ? 0 : 1; u = n.getX(i) > 0 ? 1 - Z : Z; v = Y; } else if (ay >= az) { cell = n.getY(i) > 0 ? 2 : 3; u = X; v = n.getY(i) > 0 ? 1 - Z : Z; } else { cell = n.getZ(i) > 0 ? 4 : 5; u = n.getZ(i) > 0 ? X : 1 - X; v = Y; }
      uv[i * 2] = ((cell % 3) + 0.02 + u * 0.96) / 3; uv[i * 2 + 1] = (Math.floor(cell / 3) + 0.02 + (1 - v) * 0.96) / 2; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); } }
function paintTarget(sl) { if (sl.paint) return sl.paint; const m = sl.mat, src = m.map && m.map.image; let c;
  if (src && (src.width || src.naturalWidth)) c = imgToCanvas(src); else { c = document.createElement('canvas'); c.width = c.height = PHONE ? 512 : 1024; const g = c.getContext('2d'); g.fillStyle = '#' + (m.color ? m.color.getHexString() : 'ffffff'); g.fillRect(0, 0, c.width, c.height); ensureUV(sl); }
  const t = new THREE.CanvasTexture(c), o = m.map; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
  if (o) { t.flipY = o.flipY; t.wrapS = o.wrapS; t.wrapT = o.wrapT; t.repeat.copy(o.repeat); t.offset.copy(o.offset); t.center.copy(o.center); t.rotation = o.rotation; t.magFilter = o.magFilter; } else { t.flipY = false; if (m.color) m.color.setHex(0xffffff); }
  const start = document.createElement('canvas'); start.width = c.width; start.height = c.height; start.getContext('2d').drawImage(c, 0, 0);
  m.map = t; m.needsUpdate = true; sl.paint = {canvas: c, ctx: c.getContext('2d', {willReadFrequently: true}), tex: t, start}; needsRender = true; return sl.paint; }
function enterPaint() { if (!S.root) return; stopAnim(); const sl = S.active; $('#pSlot').textContent = sl ? sl.label : '-'; const hold = $('#flatHold'); hold.innerHTML = '';
  if (!sl) return; const pt = paintTarget(sl); hold.appendChild(pt.canvas); renderParts(); hint('Paint: drag on the model or the flat picture. Painting on ' + sl.label + '.'); }
function uvToPx(pt, uv) { const t = pt.tex, u = uv.clone(); t.updateMatrix(); t.transformUv(u); return [u.x * pt.canvas.width, u.y * pt.canvas.height]; }
function pSize(pt) { return Math.max(1, +$('#pSize').value * pt.canvas.width / 1024); }
function dab(pt, x, y) { const g = pt.ctx, r = pSize(pt); g.save(); g.globalAlpha = +$('#pOpa').value / 100;
  if (ptool === 'erase') { g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.globalAlpha = 1; g.drawImage(pt.start, 0, 0); } else { g.fillStyle = $('#pColor').value; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.restore(); texDirty.add(pt.tex); }
function line(pt, a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), step = Math.max(1, pSize(pt) * 0.35); if (d > pt.canvas.width * 0.25) return dab(pt, b[0], b[1]); for (let s = step; s <= d; s += step) dab(pt, a[0] + (b[0] - a[0]) * s / d, a[1] + (b[1] - a[1]) * s / d); }
function floodFill(pt, x, y) { x = Math.floor(x); y = Math.floor(y); const W = pt.canvas.width, H = pt.canvas.height; if (x < 0 || y < 0 || x >= W || y >= H) return; const id = pt.ctx.getImageData(0, 0, W, H), d = id.data, i0 = (y * W + x) * 4, r0 = d[i0], g0 = d[i0 + 1], b0 = d[i0 + 2], tol = 40;
  const c = new THREE.Color($('#pColor').value), cr = Math.round(c.r * 255), cg = Math.round(c.g * 255), cb = Math.round(c.b * 255), seen = new Uint8Array(W * H), st = [y * W + x];
  while (st.length) { const p = st.pop(); if (seen[p]) continue; seen[p] = 1; const k = p * 4; if (Math.abs(d[k] - r0) + Math.abs(d[k + 1] - g0) + Math.abs(d[k + 2] - b0) > tol) continue; d[k] = cr; d[k + 1] = cg; d[k + 2] = cb; d[k + 3] = 255; const px = p % W;
    if (px > 0) st.push(p - 1); if (px < W - 1) st.push(p + 1); if (p >= W) st.push(p - W); if (p < W * (H - 1)) st.push(p + W); }
  pt.ctx.putImageData(id, 0, 0); texDirty.add(pt.tex); }
function pickColour(pt, x, y) { const d = pt.ctx.getImageData(Math.max(0, Math.min(pt.canvas.width - 1, x | 0)), Math.max(0, Math.min(pt.canvas.height - 1, y | 0)), 1, 1).data; const hex = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join(''); $('#pColor').value = hex; toast('Picked ' + hex); ptool = 'brush'; renderPaintTools(); }
let pstroke = null;
function paintBegin(pt, xy) { pstroke = {pt, before: pt.ctx.getImageData(0, 0, pt.canvas.width, pt.canvas.height), last: xy};
  if (ptool === 'pick') { pickColour(pt, xy[0], xy[1]); pstroke = null; return; } if (ptool === 'fill') { floodFill(pt, xy[0], xy[1]); paintEnd(); return; } dab(pt, xy[0], xy[1]); }
function paintMove(xy) { if (!pstroke) return; line(pstroke.pt, pstroke.last, xy); pstroke.last = xy; }
function paintEnd() { if (!pstroke) return; const pt = pstroke.pt; pushUndo({type: 'paint', pt, before: pstroke.before, after: pt.ctx.getImageData(0, 0, pt.canvas.width, pt.canvas.height)}); pstroke = null; renderPartsSoon(); }
let rpT = 0; function renderPartsSoon() { clearTimeout(rpT); rpT = setTimeout(renderParts, 300); }
// colour adjust (hue / saturation / brightness / contrast) on the whole picture, live preview
let adjBase = null;
function adjust() { const sl = S.active; if (!sl) return; const pt = paintTarget(sl); if (!adjBase) { adjBase = {img: pt.ctx.getImageData(0, 0, pt.canvas.width, pt.canvas.height), c: document.createElement('canvas')}; adjBase.c.width = pt.canvas.width; adjBase.c.height = pt.canvas.height; adjBase.c.getContext('2d').putImageData(adjBase.img, 0, 0); adjBase.pt = pt; }
  const g = pt.ctx; g.save(); g.clearRect(0, 0, pt.canvas.width, pt.canvas.height); g.filter = 'hue-rotate(' + $('#aHue').value + 'deg) saturate(' + $('#aSat').value + '%) brightness(' + $('#aBri').value + '%) contrast(' + $('#aCon').value + '%)'; g.drawImage(adjBase.c, 0, 0); g.restore(); texDirty.add(pt.tex); }
function adjDone(keep) { if (!adjBase) return; const pt = adjBase.pt; if (keep) pushUndo({type: 'paint', pt, before: adjBase.img, after: pt.ctx.getImageData(0, 0, pt.canvas.width, pt.canvas.height)}); else { pt.ctx.putImageData(adjBase.img, 0, 0); texDirty.add(pt.tex); }
  adjBase = null; $('#aHue').value = 0; $('#aSat').value = 100; $('#aBri').value = 100; $('#aCon').value = 100; renderPartsSoon(); toast(keep ? 'Colours changed' : 'Cancelled'); }

/* ---------------- pointer handling on the 3D view ---------------- */
// capture phase on the wrapper: if a brush stroke starts on the model, the camera does not move
let activeId = null, touches = 0;
view.addEventListener('pointerdown', ev => { touches++; if (touches > 1) { if (activeId != null) { endStroke(); } return; }
  if (S.mode !== 'sculpt' && S.mode !== 'paint') return; if (ev.target !== renderer.domElement) return; const h = hitAt(ev.clientX, ev.clientY); if (!h) { if (S.locked) ev.stopPropagation(); return; }
  ev.stopPropagation(); activeId = ev.pointerId; try { renderer.domElement.setPointerCapture(ev.pointerId); } catch (_) {}
  if (S.mode === 'sculpt') sculptStart(h, ev.clientX, ev.clientY);
  else { const sl = S.slots.find(s => s.mat === [].concat(h.object.material)[h.face && h.face.materialIndex || 0]) || S.active; if (sl !== S.active) { S.active = sl; enterPaint(); } if (!h.uv) { ensureUV(sl); return; } const pt = paintTarget(sl); paintBegin(pt, uvToPx(pt, h.uv)); } }, true);
view.addEventListener('pointermove', ev => { if (ev.pointerId !== activeId) return; ev.stopPropagation();
  if (S.mode === 'sculpt' && stroke) { if (brush === 'grab') return grabMove(ev.clientX, ev.clientY); const h = hitAt(ev.clientX, ev.clientY); if (!h) return; const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new THREE.Vector3(0, 1, 0); sculptAt(h.point, n); }
  else if (S.mode === 'paint' && pstroke) { const h = hitAt(ev.clientX, ev.clientY); if (!h || !h.uv) return; const m = [].concat(h.object.material)[h.face && h.face.materialIndex || 0]; if (m !== pstroke.pt.tex && S.active.mat !== m) return; paintMove(uvToPx(pstroke.pt, h.uv)); } }, true);
function endStroke() { if (S.mode === 'sculpt') sculptEnd(); else paintEnd(); activeId = null; }
const up = ev => { touches = Math.max(0, touches - 1); if (ev.pointerId !== activeId) return; ev.stopPropagation(); endStroke(); };
view.addEventListener('pointerup', up, true); view.addEventListener('pointercancel', up, true);
// the flat picture view
const flat = $('#flatHold'); let fId = null;
const fxy = (ev, pt) => { const r = pt.canvas.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * pt.canvas.width, (ev.clientY - r.top) / r.height * pt.canvas.height]; };
flat.addEventListener('pointerdown', ev => { const sl = S.active; if (!sl || !sl.paint) return; fId = ev.pointerId; flat.setPointerCapture(ev.pointerId); paintBegin(sl.paint, fxy(ev, sl.paint)); ev.preventDefault(); });
flat.addEventListener('pointermove', ev => { if (ev.pointerId !== fId || !pstroke) return; paintMove(fxy(ev, pstroke.pt)); });
const fup = ev => { if (ev.pointerId !== fId) return; fId = null; paintEnd(); }; flat.addEventListener('pointerup', fup); flat.addEventListener('pointercancel', fup);


/* ---------------- LOCK: freeze the camera so every touch paints or sculpts ---------------- */
function setLock(on, quiet) { S.locked = !!on; controls.enabled = !S.locked; controls.enableDamping = !S.locked;
  if (S.locked && spin) { spin = false; $('#vSpin').classList.remove('on'); $('#vSpin').textContent = '⟳ Turntable: OFF'; }
  view.classList.toggle('locked', S.locked); const b = $('#lockBtn'); b.classList.toggle('on', S.locked);
  b.innerHTML = S.locked ? '<i>🔒</i><b>LOCKED</b><small>tap to unlock</small>' : '<i>🔓</i><b>Lock view</b><small>keep it still</small>'; needsRender = true;
  if (!quiet) toast(S.locked ? 'Locked - the model stays put, every touch paints or sculpts' : 'Unlocked - spin and zoom again'); }

/* ---------------- ✨ AUTO FIX: tidy a lumpy sculpt ---------------- */
const triCount = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
function csrOf(m) { const sc = prepSculpt(m); if (sc.csr) return sc.csr; const reps = sc.reps, n = reps.length, where = new Int32Array(m.geometry.attributes.position.count).fill(-1);
  for (let k = 0; k < n; k++) where[reps[k]] = k; const off = new Int32Array(n + 1); for (let k = 0; k < n; k++) { const s = sc.nb.get(reps[k]); off[k + 1] = off[k] + (s ? s.size : 0); }
  const nbr = new Int32Array(off[n]); for (let k = 0; k < n; k++) { const s = sc.nb.get(reps[k]); let j = off[k]; if (s) for (const v of s) nbr[j++] = where[v]; }
  return sc.csr = {off, nbr, n, reps}; }
function subdivide(g) { // every triangle becomes 4 (midpoint split); keeps parts, picture mapping and bones
  const n0 = g.attributes.position.count, idx = g.index ? g.index.array : null, T = triCount(g), edges = new Map(); let nv = n0;
  const vi = t => idx ? idx[t] : t, mids = new Uint32Array(T * 3);
  for (let t = 0; t < T; t++) for (let e = 0; e < 3; e++) { const a = vi(t * 3 + e), b = vi(t * 3 + (e + 1) % 3), key = a < b ? a * 4294967296 + b : b * 4294967296 + a; let m = edges.get(key); if (m === undefined) { m = nv++; edges.set(key, m); } mids[t * 3 + e] = m; }
  const out = new THREE.BufferGeometry();
  for (const name in g.attributes) { const A = g.attributes[name], s = A.itemSize, arr = new (A.array.constructor)(nv * s); arr.set(A.array.subarray(0, n0 * s)); const avg = !/skin/.test(name);
    for (const [key, m] of edges) { const a = Math.floor(key / 4294967296), b = key - a * 4294967296; for (let c = 0; c < s; c++) arr[m * s + c] = avg ? (A.array[a * s + c] + A.array[b * s + c]) / 2 : A.array[a * s + c]; }
    out.setAttribute(name, new THREE.BufferAttribute(arr, s, A.normalized)); }
  const ni = new Uint32Array(T * 12); for (let t = 0; t < T; t++) { const a = vi(t * 3), b = vi(t * 3 + 1), c = vi(t * 3 + 2), ab = mids[t * 3], bc = mids[t * 3 + 1], ca = mids[t * 3 + 2], o = t * 12;
    ni.set([a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca], o); }
  out.setIndex(new THREE.BufferAttribute(ni, 1)); for (const gr of g.groups) out.addGroup(gr.start * 4, gr.count * 4, gr.materialIndex); out.userData = {prepped: 1}; return out; }
function syncDups(p, sc) { for (const [i, d] of sc.dups) for (const j of d) p.setXYZ(j, p.getX(i), p.getY(i), p.getZ(i)); }
function smoothNormalsAcrossSeams(g, sc) { const nn = g.attributes.normal; if (!nn) return; for (const [i, d] of sc.dups) { let x = nn.getX(i), y = nn.getY(i), z = nn.getZ(i); for (const j of d) { x += nn.getX(j); y += nn.getY(j); z += nn.getZ(j); } const l = Math.hypot(x, y, z) || 1; nn.setXYZ(i, x / l, y / l, z / l); for (const j of d) nn.setXYZ(j, x / l, y / l, z / l); } nn.needsUpdate = true; }
function autoFix(o) { o = o || {}; if (!S.root) return null; stopAnim(); const k = Math.max(0.01, Math.min(1, o.strength == null ? +$('#fxStr').value / 100 : o.strength));
  const doMirror = o.mirror == null ? $('#fxMirror').classList.contains('on') : o.mirror, doSub = o.subdiv == null ? $('#fxSub').classList.contains('on') : o.subdiv;
  const ms = meshes().filter(m => m.geometry.attributes.position && !m.isSprite); let tris = 0; for (const m of ms) tris += triCount(m.geometry);
  const CAP = PHONE ? 60000 : 200000, rec = {type: 'geo', items: []}; let spikes = 0, skipped = 0;
  for (const m of ms) { const before = m.geometry; if (!m.userData.origGeo) m.userData.origGeo = before; let g = before.clone(); g.userData = {prepped: 1};
    if (doSub && !(g.morphAttributes.position && g.morphAttributes.position.length)) { const add = triCount(g) * 3; if (tris + add <= CAP) { const g2 = subdivide(g); g.dispose(); g = g2; tris += add; } else skipped++; }
    m.geometry = g; rec.items.push({m, before, after: g}); }
  // 1) spikes: points sticking out far further than their neighbours get pulled back in
  for (const m of ms) { const g = m.geometry, p = g.attributes.position, sc = prepSculpt(m), C = csrOf(m), n = C.n, P = new Float32Array(n * 3);
    for (let q = 0; q < n; q++) { const i = C.reps[q]; P[q * 3] = p.getX(i); P[q * 3 + 1] = p.getY(i); P[q * 3 + 2] = p.getZ(i); }
    const D = new Float32Array(n), E = new Float32Array(n), A = new Float32Array(n * 3);
    for (let q = 0; q < n; q++) { const a = C.off[q], b = C.off[q + 1]; if (b <= a) continue; let ax = 0, ay = 0, az = 0, el = 0; for (let j = a; j < b; j++) { const r = C.nbr[j] * 3; ax += P[r]; ay += P[r + 1]; az += P[r + 2]; el += Math.hypot(P[r] - P[q * 3], P[r + 1] - P[q * 3 + 1], P[r + 2] - P[q * 3 + 2]); }
      const c = b - a; ax /= c; ay /= c; az /= c; A[q * 3] = ax; A[q * 3 + 1] = ay; A[q * 3 + 2] = az; D[q] = Math.hypot(P[q * 3] - ax, P[q * 3 + 1] - ay, P[q * 3 + 2] - az); E[q] = el / c; }
    const sorted = Float32Array.from(D).sort(), med = sorted[(n / 2) | 0] || 0, T = 1.6 - 0.6 * k;
    for (let q = 0; q < n; q++) if (E[q] > 0 && D[q] / E[q] > T && D[q] > med * 2.5) { P[q * 3] = A[q * 3]; P[q * 3 + 1] = A[q * 3 + 1]; P[q * 3 + 2] = A[q * 3 + 2]; spikes++; }
    // 2) Taubin smoothing: smooths bumps without shrinking the model
    const it = Math.round(1 + 9 * k) * (doSub ? 2 : 1), L = new Float32Array(n * 3);
    for (let s = 0; s < it * 2; s++) { const f = s % 2 ? -0.53 : 0.5;
      for (let q = 0; q < n; q++) { const a = C.off[q], b = C.off[q + 1]; if (b <= a) { L[q * 3] = L[q * 3 + 1] = L[q * 3 + 2] = 0; continue; } let ax = 0, ay = 0, az = 0; for (let j = a; j < b; j++) { const r = C.nbr[j] * 3; ax += P[r]; ay += P[r + 1]; az += P[r + 2]; } const c = b - a; L[q * 3] = ax / c - P[q * 3]; L[q * 3 + 1] = ay / c - P[q * 3 + 1]; L[q * 3 + 2] = az / c - P[q * 3 + 2]; }
      for (let q = 0; q < n * 3; q++) P[q] += f * L[q]; }
    for (let q = 0; q < n; q++) p.setXYZ(C.reps[q], P[q * 3], P[q * 3 + 1], P[q * 3 + 2]); syncDups(p, sc); p.needsUpdate = true; }
  // 3) make both sides match (left and right of the model, across all its pieces)
  let paired = 0; if (doMirror && S.holder) { S.holder.updateMatrixWorld(true); const hInv = new THREE.Matrix4().copy(S.holder.matrixWorld).invert(), all = [], v = new THREE.Vector3();
    for (const m of ms) { const sc = prepSculpt(m), p = m.geometry.attributes.position, toH = new THREE.Matrix4().multiplyMatrices(hInv, m.matrixWorld); for (const i of sc.reps) { v.fromBufferAttribute(p, i).applyMatrix4(toH); all.push([m, i, v.x, v.y, v.z]); } }
    const cell = Math.max(S.size.x, S.size.y, S.size.z) * 0.012 || 0.01, grid = new Map(), key = (x, y, z) => Math.round(x / cell) + ',' + Math.round(y / cell) + ',' + Math.round(z / cell);
    for (const a of all) if (a[2] < 0) { const kk = key(-a[2], a[3], a[4]); let l = grid.get(kk); if (!l) grid.set(kk, l = []); l.push(a); }
    const used = new Set(), res = new Map();
    for (const a of all) { if (a[2] < cell * 0.4) { if (Math.abs(a[2]) < cell * 0.4) { res.set(a, [0, a[3], a[4]]); } continue; } let best = null, bd = cell * 1.5;
      const cx = Math.round(a[2] / cell), cy = Math.round(a[3] / cell), cz = Math.round(a[4] / cell);
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const l = grid.get((cx + dx) + ',' + (cy + dy) + ',' + (cz + dz)); if (l) for (const b of l) { if (used.has(b)) continue; const d = Math.hypot(a[2] + b[2], a[3] - b[3], a[4] - b[4]); if (d < bd) { bd = d; best = b; } } }
      if (best) { used.add(best); paired++; const x = (a[2] - best[2]) / 2, y = (a[3] + best[3]) / 2, z = (a[4] + best[4]) / 2; const w = 0.5 + 0.5 * k; res.set(a, [a[2] + (x - a[2]) * w, a[3] + (y - a[3]) * w, a[4] + (z - a[4]) * w]); res.set(best, [best[2] + (-x - best[2]) * w, best[3] + (y - best[3]) * w, best[4] + (z - best[4]) * w]); } }
    const back = new Map(); for (const m of ms) back.set(m, new THREE.Matrix4().multiplyMatrices(hInv, m.matrixWorld).invert());
    for (const [a, q] of res) { const p = a[0].geometry.attributes.position; v.set(q[0], q[1], q[2]).applyMatrix4(back.get(a[0])); p.setXYZ(a[1], v.x, v.y, v.z); }
    for (const m of ms) { syncDups(m.geometry.attributes.position, prepSculpt(m)); m.geometry.attributes.position.needsUpdate = true; } }
  // 4) fresh lighting on the new shape
  for (const m of ms) { const g = m.geometry; g.computeVertexNormals(); if (doSub || k > 0.6) smoothNormalsAcrossSeams(g, prepSculpt(m)); g.computeBoundingBox(); g.computeBoundingSphere(); }
  if (!o.noUndo) pushUndo(rec); needsRender = true; S.lastFix = {spikes, paired, tris: meshes().reduce((s, m) => s + triCount(m.geometry), 0), skipped};
  if (!o.quiet) toast('✨ Fixed: smoothed' + (spikes ? ', ' + spikes + ' spikes gone' : '') + (doMirror ? ', sides matched' : '') + (doSub ? (skipped ? ', more detail (some parts skipped to keep the phone fast)' : ', more detail') : '') + '. Undo if you don\'t like it.');
  return rec; }

/* ---------------- ✨ FIX PAINT: no seams, no built-in tint ---------------- */
function slotTris(sl, fn) { for (const m of sl.meshes) { const g = m.geometry, uv = g.attributes.uv; if (!uv) continue; const idx = g.index, T = triCount(g), ms = [].concat(m.material);
    const grp = g.groups && g.groups.length ? g.groups : [{start: 0, count: idx ? idx.count : g.attributes.position.count, materialIndex: 0}];
    for (const gr of grp) { if (ms[gr.materialIndex || 0] !== sl.mat && !(ms.length === 1 && ms[0] === sl.mat)) continue; for (let t = gr.start; t < Math.min(gr.start + gr.count, T * 3); t += 3) fn(m, g, idx ? idx.getX(t) : t, idx ? idx.getX(t + 1) : t + 1, idx ? idx.getX(t + 2) : t + 2); } } }
function uvMask(sl, pt) { const W = pt.canvas.width, H = pt.canvas.height, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = 1.2; const u = new THREE.Vector2();
  slotTris(sl, (m, geo, a, b, cc) => { const uv = geo.attributes.uv; g.beginPath(); [a, b, cc].forEach((i, j) => { u.set(uv.getX(i), uv.getY(i)); const [x, y] = uvToPx(pt, u); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.stroke(); });
  const d = g.getImageData(0, 0, W, H).data, mask = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) mask[i] = d[i * 4 + 3] > 0 ? 1 : 0; return mask; }
function dilate(img, mask, passes) { const W = img.width, H = img.height, d = img.data, done = mask.slice(); let changed = 0;
  for (let p = 0; p < passes; p++) { const add = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (done[i]) continue; let r = 0, g = 0, b = 0, a = 0, c = 0;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) if (j >= 0 && done[j]) { r += d[j * 4]; g += d[j * 4 + 1]; b += d[j * 4 + 2]; a += d[j * 4 + 3]; c++; }
      if (c) add.push(i, r / c, g / c, b / c, a / c); }
    if (!add.length) break; for (let q = 0; q < add.length; q += 5) { const i = add[q]; d[i * 4] = add[q + 1]; d[i * 4 + 1] = add[q + 2]; d[i * 4 + 2] = add[q + 3]; d[i * 4 + 3] = add[q + 4]; done[i] = 1; changed++; } }
  return changed; }
function fixPaint(sl, o) { sl = sl || S.active; o = o || {}; if (!sl) { toast('Pick a part first'); return null; } const m = sl.mat, pt = paintTarget(sl), W = pt.canvas.width, H = pt.canvas.height, g = pt.ctx;
  const before = g.getImageData(0, 0, W, H), matB = {color: m.color ? m.color.getHex() : null, vc: !!m.vertexColors}; let tinted = false;
  if (m.color && m.color.getHex() !== 0xffffff) { const keep = document.createElement('canvas'); keep.width = W; keep.height = H; keep.getContext('2d').drawImage(pt.canvas, 0, 0);
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#' + m.color.getHexString(); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-in'; g.drawImage(keep, 0, 0); g.restore(); m.color.setHex(0xffffff); tinted = true; }
  if (m.vertexColors) { const u = new THREE.Vector2(), col = new THREE.Color(); slotTris(sl, (mm, geo, a, b, c) => { const vc = geo.attributes.color; if (!vc) return; col.setRGB((vc.getX(a) + vc.getX(b) + vc.getX(c)) / 3, (vc.getY(a) + vc.getY(b) + vc.getY(c)) / 3, (vc.getZ(a) + vc.getZ(b) + vc.getZ(c)) / 3);
      const uv = geo.attributes.uv; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#' + col.getHexString(); g.beginPath(); [a, b, c].forEach((i, j) => { u.set(uv.getX(i), uv.getY(i)); const [x, y] = uvToPx(pt, u); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.restore(); });
    m.vertexColors = false; tinted = true; }
  const mask = uvMask(sl, pt), img = g.getImageData(0, 0, W, H), grown = dilate(img, mask, PHONE ? 8 : 14); g.putImageData(img, 0, 0);
  m.needsUpdate = true; texDirty.add(pt.tex); const matA = {color: m.color ? m.color.getHex() : null, vc: !!m.vertexColors};
  const rec = {type: 'multi', recs: [{type: 'paint', pt, before, after: g.getImageData(0, 0, W, H)}, {type: 'mat', m, before: matB, after: matA}]};
  if (!o.noUndo) pushUndo(rec); renderPartsSoon(); if (!o.quiet) toast('✨ Paint fixed on ' + sl.label + (tinted ? ' - true colours now' : '') + (grown ? ' - seams filled' : ''));
  return rec; }

/* ---------------- 📷 PHOTO: guide behind the model, realism pass, and real AI photo -> 3D ---------------- */
async function fileToCanvas(file, max) { const u = URL.createObjectURL(file); try { const img = await loadImage(u); return imgToCanvas(img, max || 1024); } finally { URL.revokeObjectURL(u); } }
function setGuide(c, file) { S.photo = c; S.photoBox = null; S.photoFile = file || null; const gi = $('#guide'); if (!c) { gi.hidden = true; gi.removeAttribute('src'); $('#guideTools').hidden = true; return; } gi.src = c.toDataURL('image/jpeg', 0.85); gi.hidden = false; gi.style.opacity = +$('#gOpa').value / 100; $('#guideTools').hidden = false; }
function guideRect() { const r = renderer.domElement.getBoundingClientRect(), c = S.photo, k = Math.min(r.width / c.width, r.height / c.height); return {k, ox: (r.width - c.width * k) / 2, oy: (r.height - c.height * k) / 2, w: r.width, h: r.height}; }
let NOISE_N = null;
function detailNormal() { if (NOISE_N) return NOISE_N; const s = 256, c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'), img = g.createImageData(s, s), h = new Float32Array(s * s);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < s * s; i++) h[i] = rnd() * 0.6; for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const w = (Math.sin(x * 0.8) * Math.sin(y * 0.8)) * 0.25; h[y * s + x] += w; } // pores + a fine weave
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const i = y * s + x, dx = h[y * s + (x + 1) % s] - h[y * s + (x + s - 1) % s], dy = h[((y + 1) % s) * s + x] - h[((y + s - 1) % s) * s + x], l = Math.hypot(dx, dy, 1);
    img.data[i * 4] = (-dx / l * 0.5 + 0.5) * 255; img.data[i * 4 + 1] = (-dy / l * 0.5 + 0.5) * 255; img.data[i * 4 + 2] = (1 / l * 0.5 + 0.5) * 255; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); NOISE_N = new THREE.CanvasTexture(c); NOISE_N.wrapS = NOISE_N.wrapT = THREE.RepeatWrapping; NOISE_N.repeat.set(10, 10); return NOISE_N; }
function depthPass(cam, W, H) { const rt = new THREE.WebGLRenderTarget(W, H), dm = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, skinning: true}), hide = [floor, ring], vis = hide.map(o => o.visible);
  hide.forEach(o => o.visible = false); const bg = scene.background; scene.overrideMaterial = dm; renderer.setRenderTarget(rt); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(scene, cam);
  const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); renderer.setRenderTarget(null); renderer.setClearColor(0x000000, 0); scene.overrideMaterial = null; scene.background = bg; hide.forEach((o, i) => o.visible = vis[i]); rt.dispose(); dm.dispose();
  const D = new Float32Array(W * H); for (let i = 0; i < W * H; i++) { const d = px[i * 4 + 3] / 256 + px[i * 4 + 2] / 65536 + px[i * 4 + 1] / 16777216 + px[i * 4] / 4294967296; D[i] = (cam.near * cam.far) / ((cam.far - cam.near) * d - cam.far); } return D; }
function drawTri(g, img, s, d) { // affine-map the photo triangle s onto the picture triangle d
  const [x0, y0, x1, y1, x2, y2] = s, [u0, v0, u1, v1, u2, v2] = d, den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(den) < 1e-6) return;
  const a = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / den, b = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / den, c = ((u2 - u0) * (x1 - x0) - (u1 - u0) * (x2 - x0)) / den, e = ((v2 - v0) * (x1 - x0) - (v1 - v0) * (x2 - x0)) / den;
  const cx = (u0 + u1 + u2) / 3, cy = (v0 + v1 + v2) / 3, grow = q => [q[0] + (q[0] - cx) * 0.06 + Math.sign(q[0] - cx) * 0.6, q[1] + (q[1] - cy) * 0.06 + Math.sign(q[1] - cy) * 0.6];
  const p0 = grow([u0, v0]), p1 = grow([u1, v1]), p2 = grow([u2, v2]);
  g.save(); g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.closePath(); g.clip(); g.setTransform(a, b, c, e, u0 - a * x0 - c * y0, v0 - b * x0 - e * y0); g.drawImage(img, 0, 0); g.restore(); }
async function projectPhoto(o) { o = o || {}; const photo = S.photo; if (!photo || !S.root) return null; const recs = [], vw = renderer.domElement.clientWidth, vh = renderer.domElement.clientHeight;
  const DW = PHONE ? 192 : 320, DH = Math.max(32, Math.round(DW * vh / vw)), map = o.map || guideRect(), box = S.photoBox, size = Math.max(S.size.x, S.size.y, S.size.z), eps = size * 0.03;
  const passes = [{cam: camera, flip: false}]; if (o.back !== false) { const bc = camera.clone(), t = controls.target; bc.position.set(2 * t.x - camera.position.x, camera.position.y, 2 * t.z - camera.position.z); bc.lookAt(t); bc.updateMatrixWorld(); passes.push({cam: bc, flip: true}); }
  const done = new Set(), v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], w = new THREE.Vector3(), n = new THREE.Vector3(), u = new THREE.Vector2(), pts = new Map(); let drawn = 0, count = 0;
  const flipped = (() => { const c = document.createElement('canvas'); c.width = photo.width; c.height = photo.height; const g = c.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(photo, 0, 0); return c; })();
  // colour-only parts (no picture): give them a fresh front/back picture layout, so the photo lands cleanly
  for (const sl of S.slots) { if (sl.sprite || sl.orig.map || !sl.meshes.size) continue; const it = []; for (const m of sl.meshes) { const before = m.geometry, ng = before.clone(); if (ng.attributes.uv) ng.deleteAttribute('uv'); ng.userData = {prepped: 1}; m.geometry = ng; it.push({m, before}); }
    ensureUV(sl, 'fb'); for (const x of it) x.after = x.m.geometry; recs.push({type: 'geo', items: it}); if (sl.paint) { sl.paint.tex.dispose(); sl.paint = null; } sl.mat.map = null;
    if (S.photoAvg && sl.mat.color) { sl.mat.color.set(S.photoAvg); } }
  for (const sl of S.slots) { if (sl.sprite) continue; if (!sl.meshes.size) continue; for (const m of sl.meshes) if (!m.geometry.attributes.uv) ensureUV(sl, S.entry && S.entry.ai ? 'fb' : null); const pt = paintTarget(sl); pts.set(sl, {pt, before: pt.ctx.getImageData(0, 0, pt.canvas.width, pt.canvas.height)}); }
  for (const ps of passes) { const cam = ps.cam; cam.updateMatrixWorld(); let fit = null;
    if (box) { const q = new THREE.Vector3(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const m of meshes()) { const P = m.geometry.attributes.position, st = Math.max(1, (P.count / 3000) | 0); m.updateMatrixWorld(); for (let i = 0; i < P.count; i += st) { q.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld).project(cam); const sx = (q.x + 1) / 2 * map.w, sy = (1 - q.y) / 2 * map.h; if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy; } }
      const bx0 = ps.flip ? photo.width - box[2] : box[0], bx1 = ps.flip ? photo.width - box[0] : box[2]; fit = {x0, y0, sx: (bx1 - bx0) / Math.max(1, x1 - x0), sy: (box[3] - box[1]) / Math.max(1, y1 - y0), bx0, by0: box[1]}; }
    const D = depthPass(cam, DW, DH), camPos = cam.getWorldPosition(new THREE.Vector3()), img = ps.flip ? flipped : photo;
    for (const [sl, rec] of pts) { const pt = rec.pt, g = pt.ctx;
      slotTris(sl, (m, geo, a, b, c) => { const key = m.id + ':' + a + ':' + b + ':' + c; if (done.has(key)) return; const P = geo.attributes.position, uv = geo.attributes.uv; m.updateMatrixWorld();
        [a, b, c].forEach((i, j) => v[j].fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld)); n.subVectors(v[1], v[0]).cross(w.subVectors(v[2], v[0])).normalize(); w.addVectors(v[0], v[1]).add(v[2]).multiplyScalar(1 / 3);
        const toCam = camPos.clone().sub(w).normalize(); if (n.dot(toCam) < 0.08) return;
        const dist = -w.clone().applyMatrix4(cam.matrixWorldInverse).z, cc = w.clone().project(cam); if (cc.x < -1 || cc.x > 1 || cc.y < -1 || cc.y > 1) return;
        const dx = Math.min(DW - 1, Math.max(0, ((cc.x + 1) / 2 * DW) | 0)), dy = Math.min(DH - 1, Math.max(0, ((cc.y + 1) / 2 * DH) | 0)); if (dist > -D[dy * DW + dx] + eps) return;
        const s = [], d = []; for (let j = 0; j < 3; j++) { const q = v[j].clone().project(cam); let sx = (q.x + 1) / 2 * map.w, sy = (1 - q.y) / 2 * map.h; let px = fit ? fit.bx0 + (sx - fit.x0) * fit.sx : (sx - map.ox) / map.k, py = fit ? fit.by0 + (sy - fit.y0) * fit.sy : (sy - map.oy) / map.k; s.push(px, py); u.set(uv.getX([a, b, c][j]), uv.getY([a, b, c][j])); const [ux, uy] = uvToPx(pt, u); d.push(ux, uy); }
        drawTri(g, img, s, d); done.add(key); drawn++; });
      texDirty.add(pt.tex); count++; if (count % 3 === 0) await new Promise(r => setTimeout(r, 0)); } }
  for (const [sl, rec] of pts) { const m = sl.mat; const emB = m.emissive ? {hex: m.emissive.getHex(), map: m.emissiveMap || null, int: m.emissiveIntensity} : null; const matB = {color: m.color ? m.color.getHex() : null, vc: !!m.vertexColors, nm: m.normalMap || null, em: emB}; if (m.color) m.color.setHex(0xffffff); m.vertexColors = false;
    if (o.detail !== false) { const g = rec.pt.ctx, W = rec.pt.canvas.width, H = rec.pt.canvas.height; g.save(); g.globalAlpha = 0.07; g.globalCompositeOperation = 'overlay'; const nc = detailNormal().image; for (let y = 0; y < H; y += 256) for (let x = 0; x < W; x += 256) g.drawImage(nc, x, y); g.restore();
      if ('normalMap' in m && (m.isMeshStandardMaterial || m.isMeshPhongMaterial)) { m.normalMap = detailNormal(); m.normalScale = new THREE.Vector2(0.35, 0.35); } }
    // lift the photo colours so they never look darker than the normal view: let the picture glow a little by itself
    if (m.emissive && rec.pt.tex) { m.emissive.setHex(0xffffff); m.emissiveMap = rec.pt.tex; m.emissiveIntensity = 0.8; }
    const emA = m.emissive ? {hex: m.emissive.getHex(), map: m.emissiveMap || null, int: m.emissiveIntensity} : null;
    m.needsUpdate = true; recs.push({type: 'paint', pt: rec.pt, before: rec.before, after: rec.pt.ctx.getImageData(0, 0, rec.pt.canvas.width, rec.pt.canvas.height)}, {type: 'mat', m, before: matB, after: {color: m.color ? m.color.getHex() : null, vc: false, nm: m.normalMap || null, em: emA}}); }
  S.lastProject = {drawn, parts: pts.size}; needsRender = true; return recs; }
function subjectBox(c) { const g = c.getContext('2d', {willReadFrequently: true}), W = c.width, H = c.height, d = g.getImageData(0, 0, W, H).data; let alpha = false, dark = true;
  for (let i = 3; i < d.length; i += 4 * 7) if (d[i] < 250) { alpha = true; break; }
  if (!alpha) for (let x = 0; x < W; x += 4) for (const y of [0, H - 1]) { const k = (y * W + x) * 4; if (d[k] + d[k + 1] + d[k + 2] > 40) { dark = false; break; } }
  if (!alpha && !dark) return null; let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const k = (y * W + x) * 4; const on = alpha ? d[k + 3] > 40 : d[k] + d[k + 1] + d[k + 2] > 45; if (on) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  return x1 > x0 && y1 > y0 ? [x0, y0, x1, y1] : null; }
function keyBackground(c) { // the cut-out comes back on black: flood from the edges and make that black see-through, and get the subject's average colour
  const g = c.getContext('2d', {willReadFrequently: true}), W = c.width, H = c.height, img = g.getImageData(0, 0, W, H), d = img.data, seen = new Uint8Array(W * H), st = [];
  for (let x = 0; x < W; x++) st.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1);
  while (st.length) { const p = st.pop(); if (seen[p]) continue; seen[p] = 1; const k = p * 4; if (d[k] + d[k + 1] + d[k + 2] > 36) continue; d[k + 3] = 0; const x = p % W; if (x > 0) st.push(p - 1); if (x < W - 1) st.push(p + 1); if (p >= W) st.push(p - W); if (p < W * (H - 1)) st.push(p + W); }
  let r = 0, gg = 0, b = 0, n = 0; for (let i = 0; i < W * H; i += 3) if (d[i * 4 + 3]) { r += d[i * 4]; gg += d[i * 4 + 1]; b += d[i * 4 + 2]; n++; }
  g.putImageData(img, 0, 0); S.photoAvg = n ? '#' + [r / n, gg / n, b / n].map(v => Math.round(v).toString(16).padStart(2, '0')).join('') : null; }
async function cutout(blob) { // free background remover (the TRELLIS space's prep step); null if it is not answering
  const gc = await loadGradio(); const cl = await Promise.race([gc.Client.connect('trellis-community/TRELLIS'), new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 20000))]);
  const pr = await Promise.race([cl.predict('/preprocess_image', [gc.handle_file(blob)]), new Promise((_, rej) => setTimeout(() => rej(new Error('slow')), 40000))]); const f = pr.data[0]; if (!f || !f.url) return null;
  const r = await fetch(f.url); if (!r.ok) return null; const b = await r.blob(); const c = await fileToCanvas(b, 1024); keyBackground(c); return {c, blob: b}; }
async function realism() { if (!S.root) return toast('Pick a model first'); if (!S.photo) return toast('Choose a photo first (📷 Photo guide)'); setLock(true, true); $('#loading').hidden = false; $('#loadTxt').textContent = 'Painting the photo onto the model…';
  try { await new Promise(r => setTimeout(r, 30)); const recs = [];
    if (!S.photoBox) { S.photoBox = subjectBox(S.photo); if (!S.photoBox && S.photoFile && navigator.onLine !== false) { $('#loadTxt').textContent = 'Taking the background off your photo…'; try { const cut = await cutout(S.photoFile); if (cut) { const bx = subjectBox(cut.c); if (bx) { S.photo = cut.c; S.photoBox = bx; } } } catch (e) { console.warn('background remover not answering', e && e.message); } $('#loadTxt').textContent = 'Painting the photo onto the model…'; } } const fx = autoFix({strength: 0.3, mirror: false, subdiv: false, noUndo: true, quiet: true}); if (fx) recs.push(fx);
    const pr = await projectPhoto({}); if (pr) recs.push(...pr); for (const sl of S.slots) if (sl.paint && !sl.sprite) { const r = fixPaint(sl, {noUndo: true, quiet: true}); if (r) recs.push(r); }
    pushUndo({type: 'multi', recs}); renderParts(); toast('✨ Realism done: photo colours on ' + (S.lastProject ? S.lastProject.drawn : 0) + ' bits of the model. Undo to take it off.'); }
  catch (e) { console.warn(e); toast('Realism pass failed: ' + (e.message || e)); } finally { $('#loading').hidden = true; } }
// simple, fast mesh lightening for big AI models (grid clustering), so a 2 GB phone copes
function lighten(geo, target) { const p = geo.attributes.position, idx = geo.index ? geo.index.array : null, T = triCount(geo); if (T <= target) return geo; geo.computeBoundingBox(); const b = geo.boundingBox, sz = b.getSize(new THREE.Vector3()), mx = Math.max(sz.x, sz.y, sz.z) || 1;
  const run = r => { const cell = mx / r, map = new Map(), sum = [], rep = new Int32Array(p.count); for (let i = 0; i < p.count; i++) { const k = Math.floor((p.getX(i) - b.min.x) / cell) + ',' + Math.floor((p.getY(i) - b.min.y) / cell) + ',' + Math.floor((p.getZ(i) - b.min.z) / cell); let q = map.get(k); if (q === undefined) { q = sum.length / 4; map.set(k, q); sum.push(0, 0, 0, 0); } rep[i] = q; sum[q * 4] += p.getX(i); sum[q * 4 + 1] += p.getY(i); sum[q * 4 + 2] += p.getZ(i); sum[q * 4 + 3]++; }
    const tri = []; for (let t = 0; t < T; t++) { const a = rep[idx ? idx[t * 3] : t * 3], c1 = rep[idx ? idx[t * 3 + 1] : t * 3 + 1], c2 = rep[idx ? idx[t * 3 + 2] : t * 3 + 2]; if (a !== c1 && c1 !== c2 && a !== c2) tri.push(a, c1, c2); } return {sum, tri}; };
  let lo = 16, hi = 400, best = null; for (let s = 0; s < 9; s++) { const mid = (lo + hi) >> 1, r = run(mid); if (r.tri.length / 3 <= target) { best = r; lo = mid + 1; } else hi = mid - 1; } if (!best) best = run(16);
  const n = best.sum.length / 4, pos = new Float32Array(n * 3); for (let q = 0; q < n; q++) { const c = best.sum[q * 4 + 3] || 1; pos[q * 3] = best.sum[q * 4] / c; pos[q * 3 + 1] = best.sum[q * 4 + 1] / c; pos[q * 3 + 2] = best.sum[q * 4 + 2] / c; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setIndex(new THREE.BufferAttribute(new Uint32Array(best.tri), 1)); out.computeVertexNormals(); return out; }
let gradio = null;
function loadGradio() { return gradio || (gradio = import('https://cdn.jsdelivr.net/npm/@gradio/client@2.9.0/dist/browser.js').catch(() => import(new URL('studio/vendor/gradio-client.js', location.href).href))); }
const AI_SPACES = [
  {id: 'tencent/Hunyuan3D-2', label: 'Hunyuan3D-2 (Tencent, free on Hugging Face)', ep: '/shape_generation', args: f => ({caption: '', image: f, steps: 30, guidance_scale: 5, seed: 1234, octree_resolution: PHONE ? 160 : 224, check_box_rembg: true, num_chunks: 8000, randomize_seed: true}), pick: d => d && d[0] && (d[0].value || d[0])},
  {id: 'tencent/Hunyuan3D-2.1', label: 'Hunyuan3D-2.1 (Tencent)', ep: '/shape_generation', args: f => ({caption: '', image: f, steps: 30, guidance_scale: 5, seed: 1234, octree_resolution: PHONE ? 160 : 224, check_box_rembg: true, num_chunks: 8000, randomize_seed: true}), pick: d => d && d[0] && (d[0].value || d[0])},
  {id: 'trellis-community/TRELLIS', label: 'TRELLIS (Microsoft)', pre: '/preprocess_image', ep: '/generate_and_extract_glb', args: f => ({image: f, multiimages: [], seed: 0, ss_guidance_strength: 7.5, ss_sampling_steps: 12, slat_guidance_strength: 3, slat_sampling_steps: 12, multiimage_algo: 'stochastic', mesh_simplify: 0.95, texture_size: 1024}), pick: d => d && (d[2] || d[1])}];
async function photoBlob(file) { const c = await fileToCanvas(file, 1024), png = /png|webp/i.test(file.type); return {c, blob: await new Promise(r => c.toBlob(r, png ? 'image/png' : 'image/jpeg', 0.92))}; }
function aiStatus(t) { $('#aiStatus').textContent = t; $('#aiStatus').hidden = !t; $('#loadTxt').textContent = t; }
async function aiPhoto(file) { if (!file) return; $('#loading').hidden = false; aiStatus('Getting your photo ready…'); S.aiBusy = true;
  try { let {c, blob} = await photoBlob(file); setGuide(c, file); aiStatus('Waking up the free AI…'); const gc = await loadGradio(); let url = null, used = null, lastErr = null;
    if (!subjectBox(c)) { aiStatus('Taking the background off your photo…'); try { const cut = await cutout(blob); if (cut) { const bx = subjectBox(cut.c); if (bx) { blob = cut.blob; setGuide(cut.c, file); S.photoBox = bx; } } } catch (e) { console.warn('background remover not answering', e && e.message); } }
    for (const sp of AI_SPACES) { try { aiStatus('Connecting to ' + sp.label + '…'); const cl = await gc.Client.connect(sp.id, {events: ['data', 'status']}); let input = gc.handle_file(blob);
        if (sp.pre) { const pr = await cl.predict(sp.pre, [input]); input = pr.data[0]; }
        const job = cl.submit(sp.ep, sp.args(input)); const t0 = Date.now();
        for await (const m of job) { if (m.type === 'status') { if (m.stage === 'error') throw new Error(m.message || 'the AI could not do that one');
            if (m.stage === 'pending') aiStatus(m.position ? 'In the queue - number ' + (m.position + 1) + (m.eta ? ', about ' + Math.round(m.eta) + ' seconds' : '') + ' (' + sp.label + ')' : 'The AI is building your 3D model… ' + Math.round((Date.now() - t0) / 1000) + 's');
            else if (m.stage === 'generating') aiStatus('The AI is building your 3D model… ' + Math.round((Date.now() - t0) / 1000) + 's'); }
          if (m.type === 'data') { const f = sp.pick(m.data); url = f && (f.url || (typeof f === 'string' ? f : null)); break; } }
        if (url) { used = sp; break; } } catch (e) { lastErr = e; console.warn('AI space failed', sp.id, e && e.message || e); } }
    if (!url) throw lastErr || new Error('no model came back');
    aiStatus('Downloading your 3D model…'); const r = await fetch(url); if (!r.ok) throw new Error('download failed (' + r.status + ')'); const glb = await r.blob();
    const rec = {id: 'ai_' + Date.now().toString(36), name: 'My AI model ' + new Date().toLocaleDateString('en-GB'), made: Date.now(), glb, photo: blob, by: used.label};
    try { await DB.putModel(rec); } catch (_) {}
    const e = aiEntry(rec); CATALOG.push(e); await select(e); aiStatus('Putting your photo colours on…'); camView('front'); await new Promise(r2 => setTimeout(r2, 60)); renderer.render(scene, camera);
    await realism(); aiStatus('Done! Made by ' + used.label + '. Sculpt it, paint it, save it.'); S.lastAI = {ok: true, by: used.id, bytes: glb.size}; renderList(); }
  catch (e) { console.warn(e); S.lastAI = {ok: false, err: String(e && e.message || e)}; aiStatus('The free AI could not make it right now (' + (e && e.message || e) + '). Try again in a minute, or use 📷 Photo guide + ✨ Realism on any model.'); }
  finally { $('#loading').hidden = true; S.aiBusy = false; } }
function aiEntry(rec) { return {id: rec.id, cat: 'players', grp: 'f_ai', icon: '✨', name: rec.name, buf: rec.glb, ai: true, note: 'Made by the free AI from your photo. Sculpt, paint and save it like any other model.'}; }
async function loadAIBuffer(ab, name) { const rec = {id: 'ai_' + Date.now().toString(36), name: name || 'AI model', made: Date.now(), glb: new Blob([ab])}; const e = aiEntry(rec); CATALOG.push(e); await select(e); return e; }

/* ---------------- tabs and buttons ---------------- */
function setTab(t) { S.mode = t; $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); $$('.page').forEach(p => p.hidden = p.id !== 'pg-' + t); $('#pages').scrollTop = 0;
  if (t === 'sculpt') enterSculpt(); else if (t === 'paint') enterPaint(); else hint(t === 'pick' ? '' : S.entry ? 'Spin with one finger, pinch to zoom, two fingers to slide.' : '');
  if ((t === 'sculpt' || t === 'paint') && !S.locked) setTimeout(() => hint(($('#hint').textContent || '') + '  Tip: tap 🔒 Lock so the model stays still.'), 0);
  controls.enableRotate = true; requestAnimationFrame(resize); }
function renderSculptTools() { const b = $('#sculptTools'); b.innerHTML = ''; for (const [id, ic, n] of BRUSHES) { const x = document.createElement('button'); x.className = id === brush ? 'on' : ''; x.innerHTML = '<i>' + ic + '</i>' + n; x.dataset.brush = id; x.onclick = () => { brush = id; renderSculptTools(); hint('Sculpt: ' + n + ' brush. Drag on the model.'); }; b.appendChild(x); } }
function renderPaintTools() { const b = $('#paintTools'); b.innerHTML = ''; for (const [id, ic, n] of PTOOLS) { const x = document.createElement('button'); x.className = id === ptool ? 'on' : ''; x.innerHTML = '<i>' + ic + '</i>' + n; x.dataset.tool = id; x.onclick = () => { ptool = id; renderPaintTools(); }; b.appendChild(x); } }
function renderAnims() { const b = $('#anims'); b.innerHTML = ''; const names = S.clips.map(c => c.name); if (S.classicWalk) names.push('walk (classic)');
  if (!names.length) { b.innerHTML = '<div class="empty">This one has no moves.</div>'; return; }
  for (const n of names) { const x = document.createElement('button'); x.textContent = '▶ ' + n; x.className = (S.curClip === n && S.playing) ? 'on' : ''; x.onclick = () => { if (S.mode === 'sculpt' || S.mode === 'paint') return toast('Moves are paused while sculpting or painting'); if (n === 'walk (classic)') { S.playing = true; S.curClip = n; renderAnims(); } else playClip(n); }; b.appendChild(x); }
  const s = document.createElement('button'); s.textContent = '■ Stop'; s.onclick = stopAnim; b.appendChild(s); }
function boot() {
  renderCats(); renderList(); renderSculptTools(); renderPaintTools(); updUndo();
  for (const n in LIGHTS) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => setLight(n); $('#lights').appendChild(b); } setLight('Studio');
  $('#palette').innerHTML = PALETTE.map(c => '<button style="background:' + c + '" data-c="' + c + '"></button>').join(''); $$('#palette button').forEach(b => b.onclick = () => { $('#pColor').value = b.dataset.c; if (ptool !== 'brush' && ptool !== 'fill') { ptool = 'brush'; renderPaintTools(); } });
  $('#search').oninput = renderList; $$('#tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab)); $$('#camBar button').forEach(b => b.onclick = () => camView(b.dataset.cam));
  $('#btnUndo').onclick = undo; $('#btnRedo').onclick = redo;
  $('#saveSkin').onclick = $('#pSave').onclick = async () => { const n = prompt('Name your skin:', 'My ' + (S.entry ? S.entry.name : '') + ' skin'); if (n === null) return; await saveMySkin(n.trim() || undefined); };
  $('#upload').onclick = () => { if (!S.active) return toast('Pick a part first'); $('#fileIn').click(); }; $('#fileIn').onchange = e => { uploadTo(e.target.files[0]); e.target.value = ''; };
  $('#download').onclick = $('#pDown').onclick = downloadActive; $('#resetSkin').onclick = () => resetSkin();
  $('#sMirror').onclick = () => { mirror = !mirror; $('#sMirror').classList.toggle('on', mirror); $('#sMirror').textContent = '⇋ Mirror left/right: ' + (mirror ? 'ON' : 'OFF'); };
  $('#sReset').onclick = resetShape; $('#sExport').onclick = exportGLB;
  for (const id of ['#aHue', '#aSat', '#aBri', '#aCon']) $(id).oninput = adjust; $('#aApply').onclick = () => adjDone(true); $('#aCancel').onclick = () => adjDone(false);
  $('#vSpin').onclick = () => { spin = !spin; $('#vSpin').classList.toggle('on', spin); $('#vSpin').textContent = '⟳ Turntable: ' + (spin ? 'ON' : 'OFF'); };
  $('#vWire').onclick = () => { S.wire = !S.wire; if (S.root) S.root.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) m.wireframe = !!S.wire; }); $('#vWire').classList.toggle('on', !!S.wire); $('#vWire').textContent = '▦ Wireframe: ' + (S.wire ? 'ON' : 'OFF'); needsRender = true; };
  $('#vHD').onclick = () => { if (!S.entry || !S.entry.hd) return; if (!S.hd && PHONE && !confirm('The HD version is a big file and might be slow on a phone. Load it anyway?')) return; select(S.entry, {hd: !S.hd}); };
  $('#vShot').onclick = () => { renderer.render(scene, camera); renderer.domElement.toBlob(b => { download(b, fileName('screenshot.png')); toast('Screenshot saved'); }, 'image/png'); };
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); } if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); } });
  CLASSIC.onTex = () => { needsRender = true; renderPartsSoon(); };
  $('#lockBtn').onclick = () => setLock(!S.locked); setLock(false, true);
  $('#fxGo').onclick = () => { if (!S.root) return toast('Pick a model first'); $('#loading').hidden = false; $('#loadTxt').textContent = 'Auto fixing…'; setTimeout(() => { try { autoFix(); } finally { $('#loading').hidden = true; } }, 30); };
  for (const id of ['#fxMirror', '#fxSub']) $(id).onclick = () => { const b = $(id); b.classList.toggle('on'); b.querySelector('b').textContent = b.classList.contains('on') ? 'ON' : 'OFF'; };
  $('#pFix').onclick = () => fixPaint(); $('#pUpload').onclick = () => { if (!S.active) return toast('Pick a part first'); $('#fileIn').click(); };
  $('#gPick').onclick = () => $('#photoIn').click(); $('#photoIn').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; setGuide(await fileToCanvas(f, 1024), f); camView('front'); setLock(true, true); toast('Photo guide on - line the model up with it, then tap ✨ Realism'); };
  $('#gOpa').oninput = () => { $('#guide').style.opacity = +$('#gOpa').value / 100; }; $('#gOff').onclick = () => setGuide(null); $('#gReal').onclick = realism;
  $('#aiGo').onclick = () => { if (S.aiBusy) return toast('Still working on the last one'); $('#aiIn').click(); }; $('#aiIn').onchange = e => { const f = e.target.files[0]; e.target.value = ''; aiPhoto(f); };
  (window.FOLDERS || {}).f_ai = ['My AI models', '✨'];
  DB.allModels().then(list => { for (const r of (list || []).sort((a, b) => a.made - b.made)) CATALOG.push(aiEntry(r)); if (list && list.length) renderList(); }).catch(() => {});
  loop();
  let last = null; try { last = localStorage.getItem('gcs_last'); } catch (_) {}
  const first = CATALOG.find(e => e.id === (new URLSearchParams(location.search).get('m') || last)) || CATALOG.find(e => e.id === 'sheep');
  select(first);
}
window.addEventListener('error', e => S.errors.push(String(e.message)));
S.api = {loadGLB, prepGeometry, bakeSkins, sbox, select: (id, o) => select(CATALOG.find(e => e.id === id), o), setTab, undo, redo, exportGLB, saveMySkin, applyMySkin, resetSkin, applyLook, hitAt, DB, setBrush: b => { brush = b; renderSculptTools(); }, setTool: t => { ptool = t; renderPaintTools(); }, render: () => { renderer.render(scene, camera); }, camera, scene, renderer, controls, setLock, autoFix, fixPaint, realism, setGuide, fileToCanvas, aiPhoto, loadAIBuffer, lighten, projectPhoto, meshes, triCount};
boot();
})();
