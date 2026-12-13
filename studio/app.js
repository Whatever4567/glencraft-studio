/* Glencraft Studio - model viewer, skin organiser, sculpt and paint. Plain three.js r128, no game code runs here. */
(function () {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const UA = navigator.userAgent, PHONE = /Android|iPhone|iPad|Mobile/i.test(UA) || Math.min(screen.width, screen.height) < 600;
const TEXMAX = window.STUDIO_TEXMAX = PHONE ? 1024 : 2048, UNDO_MAX = PHONE ? 6 : 12;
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
function renderList() { const q = $('#search').value.trim().toLowerCase(), L = $('#list'); L.innerHTML = ''; let lastCat = null, n = 0;
  for (const e of CATALOG) { if (curCat !== 'all' && e.cat !== curCat) continue; if (q && !(e.name + ' ' + e.id + ' ' + e.cat).toLowerCase().includes(q)) continue;
    if (curCat === 'all' && e.cat !== lastCat) { const h = document.createElement('div'); h.className = 'grp'; h.textContent = (CATS.find(c => c[0] === e.cat) || [0, e.cat])[1]; h.style.gridColumn = '1/-1'; L.appendChild(h); lastCat = e.cat; }
    const b = document.createElement('button'); b.className = 'item' + (S.entry === e ? ' on' : ''); b.dataset.id = e.id; const cnt = countSkins(e);
    b.innerHTML = '<span class="ico"></span><span><b></b><small></small></span>'; const ico = b.querySelector('.ico'); if (e.thumb) ico.style.backgroundImage = 'url(' + e.thumb + ')'; else ico.textContent = e.icon || '•';
    b.querySelector('b').textContent = e.name; b.querySelector('small').textContent = cnt;
    b.onclick = () => { select(e).then(() => setTab('skins')); }; L.appendChild(b); n++; }
  if (!n) L.innerHTML = '<div class="empty">Nothing called that - try another word.</div>'; }
function countSkins(e) { const x = (e.skins || e.extra || []).length, l = (e.looks || []).length; const parts = []; if (e.kind === 'block' || e.kind === 'plant') parts.push(x + ' texture' + (x === 1 ? '' : 's')); else { parts.push(e.classic ? 'Built in code' : 'Model'); if (x) parts.push(x + ' extra texture' + (x === 1 ? '' : 's')); if (l) parts.push(l + ' looks'); } if (e.heavy) parts.push('big file'); return parts.join(' · '); }

/* ---------------- UI: skins ---------------- */
function renderAll() { renderList(); renderLooks(); renderParts(); renderGameSkins(); renderMySkins(); renderAnims(); const e = S.entry;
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
  for (const s of (e.skins || e.extra || [])) { if (s.hd && PHONE) continue; cards.push({name: s.name, thumb: s.thumb, file: s.file, apply: () => applyFileSkin(s), on: S.slots.some(x => x.curSkin === s.id)}); }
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

/* ---------------- my skins: saved on the device (IndexedDB) ---------------- */
const DB = (() => { let p = null; const open = () => p || (p = new Promise((res, rej) => { const r = indexedDB.open('glencraft-studio', 1); r.onupgradeneeded = () => { const s = r.result.createObjectStore('skins', {keyPath: 'id'}); s.createIndex('mob', 'mob'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const tx = (mode, fn) => open().then(db => new Promise((res, rej) => { const t = db.transaction('skins', mode), st = t.objectStore('skins'); let out; const r = fn(st); if (r) r.onsuccess = () => out = r.result; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); }));
  return {all: mob => tx('readonly', st => st.index('mob').getAll(mob)), put: v => tx('readwrite', st => st.put(v)), del: id => tx('readwrite', st => st.delete(id)), get: id => tx('readonly', st => st.get(id))}; })();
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
    (S.extraTex = S.extraTex || []).push(t); setSlotMap(sl, t); renderParts(); renderGameSkins(); if (S.mode === 'paint') enterPaint(); toast('Your picture is on ' + sl.label); }).catch(e => toast(String(e.message || e))); }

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
function resetShape() { const rec = {type: 'shape', items: []}; for (const m of meshes()) { const sc = m.geometry.userData.sc; if (!sc) continue; rec.items.push({m, before: new Float32Array(m.geometry.attributes.position.array), after: sc.orig.slice()}); setShape(m, sc.orig); } if (rec.items.length) pushUndo(rec); needsRender = true; toast('Shape back to the original'); }
function exportGLB() { if (!S.root) return; const ex = new THREE.GLTFExporter(); toast('Packing your 3D model…'); stopAnim();
  const done = r => { download(new Blob([r], {type: 'model/gltf-binary'}), fileName('sculpt.glb')); toast('Downloading your 3D model'); S.lastExport = r.byteLength; };
  try { ex.parse(S.root, done, {binary: true, animations: S.clips, onlyVisible: true, maxTextureSize: TEXMAX}); }
  catch (e) { console.warn('export with animations failed, retrying', e); try { ex.parse(S.root, done, {binary: true, onlyVisible: true, maxTextureSize: TEXMAX}); } catch (e2) { toast('Could not save that model: ' + e2.message); S.errors.push(String(e2)); } } }

/* ---------------- undo / redo (shape and paint) ---------------- */
S.undo = []; S.redo = [];
function pushUndo(r) { S.undo.push(r); if (S.undo.length > UNDO_MAX) S.undo.shift(); S.redo = []; updUndo(); }
function undo() { const r = S.undo.pop(); if (!r) return; doRec(r, 'before'); S.redo.push(r); updUndo(); toast('Undone'); }
function redo() { const r = S.redo.pop(); if (!r) return; doRec(r, 'after'); S.undo.push(r); updUndo(); toast('Redone'); }
function doRec(r, k) { if (r.type === 'shape') for (const it of r.items) setShape(it.m, it[k]); else if (r.type === 'paint') { r.pt.ctx.putImageData(r[k], 0, 0); texDirty.add(r.pt.tex); renderParts(); } needsRender = true; }
function updUndo() { $('#btnUndo').disabled = !S.undo.length; $('#btnRedo').disabled = !S.redo.length; }

/* ---------------- paint ---------------- */
const PTOOLS = [['brush', '🖌', 'Brush'], ['fill', '🪣', 'Fill'], ['pick', '💧', 'Pick colour'], ['erase', '🧽', 'Rubber']];
const PALETTE = ['#ffffff', '#111111', '#7a5636', '#c0262d', '#1d4a2c', '#16264f', '#e6c84a', '#d8c3ad', '#e0ac86', '#8c8a86', '#3fb6ff', '#ff7ac8'];
let ptool = 'brush';
function ensureUV(sl) { for (const m of sl.meshes) { const g = m.geometry; if (g.attributes.uv) continue; g.computeBoundingBox(); const b = g.boundingBox, sz = b.getSize(new THREE.Vector3()), p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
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
  if (S.mode !== 'sculpt' && S.mode !== 'paint') return; if (ev.target !== renderer.domElement) return; const h = hitAt(ev.clientX, ev.clientY); if (!h) return;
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

/* ---------------- tabs and buttons ---------------- */
function setTab(t) { S.mode = t; $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); $$('.page').forEach(p => p.hidden = p.id !== 'pg-' + t); $('#pages').scrollTop = 0;
  if (t === 'sculpt') enterSculpt(); else if (t === 'paint') enterPaint(); else hint(t === 'pick' ? '' : S.entry ? 'Spin with one finger, pinch to zoom, two fingers to slide.' : '');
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
  loop();
  let last = null; try { last = localStorage.getItem('gcs_last'); } catch (_) {}
  const first = CATALOG.find(e => e.id === (new URLSearchParams(location.search).get('m') || last)) || CATALOG.find(e => e.id === 'sheep');
  select(first);
}
window.addEventListener('error', e => S.errors.push(String(e.message)));
S.api = {loadGLB, prepGeometry, bakeSkins, sbox, select: (id, o) => select(CATALOG.find(e => e.id === id), o), setTab, undo, redo, exportGLB, saveMySkin, applyMySkin, resetSkin, applyLook, hitAt, DB, setBrush: b => { brush = b; renderSculptTools(); }, setTool: t => { ptool = t; renderPaintTools(); }, render: () => { renderer.render(scene, camera); }, camera, scene, renderer, controls};
boot();
})();
