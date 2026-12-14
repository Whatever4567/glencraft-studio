/* Glencraft Studio - runs the extra mobs copied from the game (studio/mobs-extra.js) inside a safe little sandbox,
   so only their model-building code is used: no world, no timers, no game loop. Loaded only when you pick one of these mobs. */
(function () {
const MOBX = window.MOBX = {X: {}, err: {}, top: false, ran: {}};
const noop = function () {};
const STUB = new Proxy(function () {}, {
  get(t, k) { if (k === Symbol.toPrimitive) return () => 0; if (k === Symbol.iterator) return function* () {}; if (typeof k === 'symbol') return undefined;
    if (k === '__stub') return true; if (k === 'then') return undefined; if (k === 'length') return 0; return STUB; },
  apply() { return STUB; }, construct() { return STUB; }, set() { return true; }, has() { return false; }, deleteProperty() { return true; }
});
MOBX.isStub = v => !!(v && (typeof v === 'function' || typeof v === 'object') && v.__stub === true);
const winPriv = MOBX.win = {};
const NOOPS = {addEventListener: noop, removeEventListener: noop, dispatchEvent: noop, setInterval: () => 0, setTimeout: () => 0, clearInterval: noop, clearTimeout: noop,
  requestAnimationFrame: () => 0, cancelAnimationFrame: noop, fetch: () => new Promise(noop), alert: noop, postMessage: noop, open: noop, requestIdleCallback: () => 0};
const fakeStore = {getItem: () => null, setItem: noop, removeItem: noop, key: () => null, length: 0, clear: noop};
let fakeEl = null; const fake = () => fakeEl || (fakeEl = document.createElement('div'));
const docProxy = new Proxy({}, {
  get(t, k) { if (k === 'getElementById' || k === 'querySelector') return () => null; if (k === 'querySelectorAll' || k === 'getElementsByClassName' || k === 'getElementsByTagName') return () => [];
    if (k === 'body' || k === 'head' || k === 'documentElement') return fake(); if (k in NOOPS) return NOOPS[k]; if (k === 'hidden') return true;
    const v = document[k]; return typeof v === 'function' ? v.bind(document) : v; },
  set() { return true; }
});
const winProxy = new Proxy({}, {
  get(t, k) { if (typeof k === 'symbol') return undefined; if (k in winPriv) return winPriv[k]; if (k in NOOPS) return NOOPS[k];
    if (k === 'window' || k === 'self' || k === 'globalThis' || k === 'top' || k === 'parent') return winProxy; if (k === 'document') return docProxy; if (k === 'localStorage' || k === 'sessionStorage') return fakeStore;
    const v = window[k]; return (typeof v === 'function' && !/^[A-Z]/.test(k)) ? v.bind(window) : v; },
  set(t, k, v) { winPriv[k] = v; return true; }, has(t, k) { return true; }
});
const HIDE = new Set(['__S', '__X', '__g', '__T']);
let store = null, S = null;
function texUrl(k) { const ext = (window.CLASSIC && CLASSIC.TEXEXT && CLASSIC.TEXEXT[k]) || 'jpg'; return 'studio/tex/' + k + '.' + ext; }
function makeStore() {
  store = Object.create(null);
  const dummyScene = MOBX.scene = new THREE.Scene();
  Object.assign(store, NOOPS, {
    window: winProxy, self: winProxy, globalThis: winProxy, document: docProxy, localStorage: fakeStore, sessionStorage: fakeStore,
    tex: k => CLASSIC.tex(k), TEX: new Proxy({}, {get: (t, k) => typeof k === 'string' ? texUrl(k) : undefined}), TEX30: new Proxy({}, {get: (t, k) => typeof k === 'string' ? texUrl(k) : undefined}),
    scene: dummyScene, camera: new THREE.PerspectiveCamera(60, 1, 0.1, 100), ERR: noop, NM_PLACEHOLDERS: false, mobs: [], P: {x: 0, y: 8, z: 0, yaw: 0, vy: 0},
    HIGH: true, PH: false, console: {log: noop, warn: noop, error: noop, info: noop, debug: noop}
  });
  S = new Proxy(store, {
    has(t, k) { return typeof k === 'string' && !HIDE.has(k); },
    get(t, k) { if (typeof k === 'symbol') return undefined; if (k in t) return t[k]; if (k in window && !/^(name|status|length|origin|event|top|parent|frames|opener|closed)$/.test(k)) return window[k]; return STUB; },
    set(t, k, v) { t[k] = v; return true; }
  });
}
const getter = f => { try { return f(); } catch (e) { return undefined; } };
MOBX.ensure = function (mod) {
  if (!store) makeStore();
  if (!MOBX.top && window.MOBX_TOP) { MOBX.top = true; try { MOBX_TOP(S, store); } catch (e) { MOBX.err.top = String(e); } }
  if (mod && !MOBX.ran[mod] && window.MOBX_MODS && MOBX_MODS[mod]) { MOBX.ran[mod] = 1; try { MOBX_MODS[mod](S, MOBX.X, getter); } catch (e) { MOBX.err[mod] = String(e && e.message || e); } }
  return MOBX.X[mod] || {};
};
MOBX.fn = (mod, name) => { const X = MOBX.ensure(mod); let f = X[name]; if (!f || MOBX.isStub(f)) f = store[name]; if (!f || MOBX.isStub(f)) f = winPriv[name]; return (f && !MOBX.isStub(f)) ? f : null; };
MOBX.val = (mod, name) => { const X = MOBX.ensure(mod); const v = X[name]; return (v && !MOBX.isStub(v)) ? v : null; };
let loading = null;
MOBX.load = () => loading || (loading = new Promise((res, rej) => { if (window.MOBX_MODS) return res(); const s = document.createElement('script'); s.src = 'studio/mobs-extra.js?v=' + (window.STUDIO_V || 1); s.onload = () => res(); s.onerror = () => rej(new Error('mobs-extra.js failed')); document.head.appendChild(s); }));
// build one: spec = {mod, fn, args, path} -> THREE.Object3D
MOBX.build = async function (spec) {
  await MOBX.load();
  MOBX.ensure(spec.mod);
  const sc = MOBX.scene, before = new Set(sc.children);
  let r = null;
  if (spec.call) r = spec.call(MOBX);
  else if (spec.nm) { const U = MOBX.val('nm', 'U') || winPriv.__c123; if (!U || !U.DEF || !U.DEF[spec.nm]) throw new Error('night mob not found ' + spec.nm);
    if (spec.pic) { const bp = MOBX.fn('nm', 'buildPic'); U.setPH && U.setPH(true); try { r = bp(U.DEF[spec.nm]); } finally { U.setPH && U.setPH(false); } }
    else r = U.build(U.DEF[spec.nm]); }
  else if (spec.yellow) { const a = CLASSIC.build('creeper'); r = MOBX.fn('yellow', 'makeYellow')(a); }
  else if (spec.obj || spec.win) { const o = spec.win ? winPriv[spec.win] : (MOBX.val(spec.mod, spec.obj) || winPriv[spec.wobj]); if (!o || typeof o[spec.fn] !== 'function') throw new Error('builder not found ' + spec.fn); r = o[spec.fn].apply(o, spec.args || []); }
  else { const f = MOBX.fn(spec.mod, spec.fn); if (!f) throw new Error('builder not found: ' + spec.mod + '.' + spec.fn + (MOBX.err[spec.mod] ? ' (' + MOBX.err[spec.mod] + ')' : '')); r = f.apply(null, spec.args || []); }
  let g = r && (r.isObject3D ? r : (r.g || r.root || r.group || r.mesh));
  const added = sc.children.filter(o => !before.has(o));
  if ((!g || !g.isObject3D) && added.length) g = added[added.length - 1];
  for (const o of added) sc.remove(o);
  if (g && g.parent) g.parent.remove(g);
  if (!g || !g.isObject3D) throw new Error('nothing built');
  g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.visible = true; g.traverse(o => { o.visible = o.visible !== false; });
  return {g, obj: r};
};
})();
