/* Glencraft Studio - Pro Fix worker: voxel remesh (closes holes, drops junk and floating bits), snap back to the
   original surface, find where every new point came from (so colours can be baked across), and picture clean-up.
   Runs off the main thread so the phone does not freeze. */
'use strict';
const say = t => postMessage({progress: t});
self.onmessage = async e => { const m = e.data; try { const r = await (m.op === 'remesh' ? remesh(m) : m.op === 'nearest' ? nearestOp(m) : m.op === 'clean' ? clean(m) : m.op === 'plan' ? plan(m) : null); postMessage(Object.assign({ok: 1, id: m.id}, r.res), r.tr || []); }
  catch (err) { postMessage({ok: 0, id: m.id, err: String(err && err.stack || err)}); } };

/* ---------- triangle lookup grid + closest point ---------- */
function triGrid(P, cell) { const T = P.length / 9; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { const v = P[i + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
  const o = mn.map(v => v - cell), d = mx.map((v, k) => Math.max(1, Math.ceil((v - o[k]) / cell) + 2)); const N = new Float32Array(T * 3);
  const lists = new Map(); const push = (key, t) => { let l = lists.get(key); if (!l) lists.set(key, l = []); l.push(t); };
  for (let t = 0; t < T; t++) { const b = t * 9, ax = P[b], ay = P[b + 1], az = P[b + 2], e1x = P[b + 3] - ax, e1y = P[b + 4] - ay, e1z = P[b + 5] - az, e2x = P[b + 6] - ax, e2y = P[b + 7] - ay, e2z = P[b + 8] - az;
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; N[t * 3] = nx; N[t * 3 + 1] = ny; N[t * 3 + 2] = nz;
    const lo = [0, 1, 2].map(k => Math.floor((Math.min(P[b + k], P[b + 3 + k], P[b + 6 + k]) - o[k]) / cell)), hi = [0, 1, 2].map(k => Math.floor((Math.max(P[b + k], P[b + 3 + k], P[b + 6 + k]) - o[k]) / cell));
    const big = (hi[0] - lo[0] + 1) * (hi[1] - lo[1] + 1) * (hi[2] - lo[2] + 1) > 8, pd = ax * nx + ay * ny + az * nz, rr = cell * 0.87;
    for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) {
      if (big) { const cx = o[0] + (x + 0.5) * cell, cy = o[1] + (y + 0.5) * cell, cz = o[2] + (z + 0.5) * cell; if (Math.abs(cx * nx + cy * ny + cz * nz - pd) > rr) continue; }
      push((x * d[1] + y) * d[2] + z, t); } }
  return {o, d, cell, lists, N, P, stamp: new Int32Array(T).fill(-1), q: 0}; }
const CP = new Float64Array(5);
function closest(P, t, px, py, pz) { // Ericson: closest point on triangle; CP = [x,y,z,v,w] (point = a + v(b-a) + w(c-a))
  const b = t * 9, ax = P[b], ay = P[b + 1], az = P[b + 2], abx = P[b + 3] - ax, aby = P[b + 4] - ay, abz = P[b + 5] - az, acx = P[b + 6] - ax, acy = P[b + 7] - ay, acz = P[b + 8] - az, apx = px - ax, apy = py - ay, apz = pz - az;
  const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz; let v, w;
  if (d1 <= 0 && d2 <= 0) { v = 0; w = 0; } else { const bpx = px - P[b + 3], bpy = py - P[b + 4], bpz = pz - P[b + 5], d3 = abx * bpx + aby * bpy + abz * bpz, d4 = acx * bpx + acy * bpy + acz * bpz;
    if (d3 >= 0 && d4 <= d3) { v = 1; w = 0; } else { const vc = d1 * d4 - d3 * d2;
      if (vc <= 0 && d1 >= 0 && d3 <= 0) { v = d1 / (d1 - d3); w = 0; } else { const cpx = px - P[b + 6], cpy = py - P[b + 7], cpz = pz - P[b + 8], d5 = abx * cpx + aby * cpy + abz * cpz, d6 = acx * cpx + acy * cpy + acz * cpz;
        if (d6 >= 0 && d5 <= d6) { v = 0; w = 1; } else { const vb = d5 * d2 - d1 * d6;
          if (vb <= 0 && d2 >= 0 && d6 <= 0) { v = 0; w = d2 / (d2 - d6); } else { const va = d3 * d6 - d5 * d4;
            if (va <= 0 && (d4 - d3) >= 0 && (d5 - d6) >= 0) { w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); v = 1 - w; } else { const den = 1 / (va + vb + vc); v = vb * den; w = vc * den; } } } } } }
  CP[0] = ax + abx * v + acx * w; CP[1] = ay + aby * v + acy * w; CP[2] = az + abz * v + acz * w; CP[3] = v; CP[4] = w; }
// best triangle near p; nx/ny/nz = which way the point faces (prefer triangles facing the same way). returns [t, dist, x, y, z, v, w, agrees]
function nearest(G, px, py, pz, R, nx, ny, nz) { const c = G.cell, r = Math.ceil(R / c), cx = Math.floor((px - G.o[0]) / c), cy = Math.floor((py - G.o[1]) / c), cz = Math.floor((pz - G.o[2]) / c); G.q++;
  let best = -1, bd = 1e30, bx = 0, by = 0, bz = 0, bv = 0, bw = 0, ag = 0, any = -1, ad = 1e30, ax = 0, ay = 0, az = 0, av = 0, aw = 0;
  for (let x = cx - r; x <= cx + r; x++) { if (x < 0 || x >= G.d[0]) continue; for (let y = cy - r; y <= cy + r; y++) { if (y < 0 || y >= G.d[1]) continue; for (let z = cz - r; z <= cz + r; z++) { if (z < 0 || z >= G.d[2]) continue;
    const l = G.lists.get((x * G.d[1] + y) * G.d[2] + z); if (!l) continue;
    for (const t of l) { if (G.stamp[t] === G.q) continue; G.stamp[t] = G.q; closest(G.P, t, px, py, pz); const dd = (CP[0] - px) ** 2 + (CP[1] - py) ** 2 + (CP[2] - pz) ** 2;
      const dot = nx * G.N[t * 3] + ny * G.N[t * 3 + 1] + nz * G.N[t * 3 + 2];
      if (dot > 0.25 && dd < bd) { bd = dd; best = t; bx = CP[0]; by = CP[1]; bz = CP[2]; bv = CP[3]; bw = CP[4]; }
      if (dd < ad) { ad = dd; any = t; ax = CP[0]; ay = CP[1]; az = CP[2]; av = CP[3]; aw = CP[4]; } } } } }
  if (best >= 0 && bd <= ad * 4 + (c * 0.5) ** 2) return [best, Math.sqrt(bd), bx, by, bz, bv, bw, 1];
  if (any >= 0) return [any, Math.sqrt(ad), ax, ay, az, av, aw, 0]; return null; }
function findSources(G, V, Nv, nV, R, out) { // out: srcTri Int32(nV), bary Float32(nV*2)
  for (let i = 0; i < nV; i++) { let h = nearest(G, V[i * 3], V[i * 3 + 1], V[i * 3 + 2], R, Nv[i * 3], Nv[i * 3 + 1], Nv[i * 3 + 2]); if (!h) h = nearest(G, V[i * 3], V[i * 3 + 1], V[i * 3 + 2], R * 4, Nv[i * 3], Nv[i * 3 + 1], Nv[i * 3 + 2]);
    out.tri[i] = h ? h[0] : 0; out.bary[i * 2] = h ? h[5] : 0; out.bary[i * 2 + 1] = h ? h[6] : 0; if (out.hit) out.hit[i] = h; if (i % 20000 === 0 && i) say('Matching colours… ' + Math.round(100 * i / nV) + '%'); } }

/* ---------- voxel remesh ---------- */
function remesh(m) { const P = m.pos, T = P.length / 9, t0 = Date.now(); let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { const v = P[i + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
  const ext = [0, 1, 2].map(k => mx[k] - mn[k]), size = Math.max(...ext) || 1; let area = 0;
  for (let t = 0; t < T; t++) { const b = t * 9, e1 = [P[b + 3] - P[b], P[b + 4] - P[b + 1], P[b + 5] - P[b + 2]], e2 = [P[b + 6] - P[b], P[b + 7] - P[b + 1], P[b + 8] - P[b + 2]]; area += Math.hypot(e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]) / 2; }
  const Q = m.target / 2; let cell = Math.sqrt(area * 0.55 / Q); cell = Math.max(cell, size / (m.maxRes || 400)); let out = null;
  for (let pass = 0; pass < 3; pass++) { const PADV = 3; let dims = ext.map(e => Math.ceil(e / cell) + PADV * 2);
    while (dims[0] * dims[1] * dims[2] > m.maxVox) { cell *= 1.08; dims = ext.map(e => Math.ceil(e / cell) + PADV * 2); }
    say('Rebuilding the shape (' + dims.join('×') + ' blocks)…'); out = voxelMesh(P, mn.map(v => v - PADV * cell), dims, cell, m);
    const q = out.nQ; if (q <= Q * 1.25 || pass === 2) break; cell *= Math.sqrt(q / Q) * 1.02; }
  // where did every new point come from? (for snapping and for the colours)
  say('Keeping the details…'); const G = triGrid(P, cell * 2), nV = out.nV, V = out.V, Nv = out.N, src = {tri: new Int32Array(nV), bary: new Float32Array(nV * 2), hit: new Array(nV)};
  findSources(G, V, Nv, nV, cell * 3, src); let snapped = 0;
  for (let i = 0; i < nV; i++) { const h = src.hit[i]; if (h && h[7] && h[1] < cell * 2.6) { V[i * 3] = h[2]; V[i * 3 + 1] = h[3]; V[i * 3 + 2] = h[4]; snapped++; } else { V[i * 3] -= Nv[i * 3] * cell * 1.2; V[i * 3 + 1] -= Nv[i * 3 + 1] * cell * 1.2; V[i * 3 + 2] -= Nv[i * 3 + 2] * cell * 1.2; } }
  src.hit = null; relax(V, out.nb, 1, 0.25); vertNormals(V, out.Qd, nV, Nv);
  const r = soupFromQuads(V, Nv, out.Qd, src, m.crease == null ? 0.72 : m.crease);
  return {res: Object.assign(r, {stats: {quads: out.nQ, verts: nV, snapped, dropped: out.dropped, holesClosed: out.holes, cell, ms: Date.now() - t0}}), tr: [r.pos.buffer, r.nrm.buffer, r.tri.buffer, r.bary.buffer]}; }
function voxelMesh(P, o, d, c, m) { const [X, Y, Z] = d, N = X * Y * Z, idx = (x, y, z) => (x * Y + y) * Z + z, T = P.length / 9; const sh = new Uint8Array(N);
  for (let t = 0; t < T; t++) { const b = t * 9, ax = P[b], ay = P[b + 1], az = P[b + 2], e1 = [P[b + 3] - ax, P[b + 4] - ay, P[b + 5] - az], e2 = [P[b + 6] - ax, P[b + 7] - ay, P[b + 8] - az];
    const L = Math.max(Math.hypot(...e1), Math.hypot(...e2), Math.hypot(e2[0] - e1[0], e2[1] - e1[1], e2[2] - e1[2])), s = Math.max(1, Math.ceil(L / (c * 0.5)));
    for (let i = 0; i <= s; i++) for (let j = 0; j <= s - i; j++) { const u = i / s, v = j / s, x = ((ax + e1[0] * u + e2[0] * v - o[0]) / c) | 0, y = ((ay + e1[1] * u + e2[1] * v - o[1]) / c) | 0, z = ((az + e1[2] * u + e2[2] * v - o[2]) / c) | 0; if (x >= 0 && y >= 0 && z >= 0 && x < X && y < Y && z < Z) sh[idx(x, y, z)] = 1; } }
  // thicken the skin one block so small holes and cracks close up
  const sh2 = new Uint8Array(N); for (let x = 1; x < X - 1; x++) for (let y = 1; y < Y - 1; y++) for (let z = 1; z < Z - 1; z++) { const i = idx(x, y, z); if (sh[i] || sh[i - 1] || sh[i + 1] || sh[i - Z] || sh[i + Z] || sh[i - Y * Z] || sh[i + Y * Z]) sh2[i] = 1; }
  // flood the outside air; whatever the air can't reach is solid model
  const out = sh; out.fill(0); const q = new Int32Array(N); let h = 0, tl = 0; q[tl++] = 0; out[0] = 1;
  while (h < tl) { const i = q[h++], z = i % Z, y = ((i / Z) | 0) % Y, x = (i / (Y * Z)) | 0;
    const nb = [x > 0 ? i - Y * Z : -1, x < X - 1 ? i + Y * Z : -1, y > 0 ? i - Z : -1, y < Y - 1 ? i + Z : -1, z > 0 ? i - 1 : -1, z < Z - 1 ? i + 1 : -1];
    for (const j of nb) if (j >= 0 && !out[j] && !sh2[j]) { out[j] = 1; q[tl++] = j; } }
  let holes = 0; for (let i = 0; i < N; i++) if (!out[i] && !sh2[i]) holes++;
  // soft solid field (3x3x3 blur), surface at the half-way mark
  const f = sh2; for (let i = 0; i < N; i++) f[i] = out[i] ? 0 : 1; const tmp = out;
  const blur = (a, b, st, len, pos) => { for (let i = 0; i < N; i++) { const p = pos(i); b[i] = a[i] + (p > 0 ? a[i - st] : 0) + (p < len - 1 ? a[i + st] : 0); } };
  blur(f, tmp, Y * Z, X, i => (i / (Y * Z)) | 0); blur(tmp, f, Z, Y, i => ((i / Z) | 0) % Y); blur(f, tmp, 1, Z, i => i % Z); const F = tmp, ISO = 13.5;
  // surface nets: one point per mixed cell, one 4-sided face per crossing edge
  const vid = q; vid.fill(-1); const V = [], at = (x, y, z) => F[idx(x, y, z)];
  for (let x = 0; x < X - 1; x++) for (let y = 0; y < Y - 1; y++) for (let z = 0; z < Z - 1; z++) { let ins = 0, cnt = 0, sx = 0, sy = 0, sz = 0; const g = [];
    for (let k = 0; k < 8; k++) { const v = at(x + (k & 1), y + ((k >> 1) & 1), z + ((k >> 2) & 1)); g.push(v); if (v > ISO) ins++; }
    if (!ins || ins === 8) continue;
    for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) { if ((g[a] > ISO) === (g[b] > ISO)) continue; const t = (ISO - g[a]) / (g[b] - g[a]);
      const ax = a & 1, ay = (a >> 1) & 1, az = (a >> 2) & 1, bx = b & 1, by = (b >> 1) & 1, bz = (b >> 2) & 1; sx += ax + (bx - ax) * t; sy += ay + (by - ay) * t; sz += az + (bz - az) * t; cnt++; }
    vid[idx(x, y, z)] = V.length / 3; V.push(o[0] + (x + 0.5 + sx / cnt) * c, o[1] + (y + 0.5 + sy / cnt) * c, o[2] + (z + 0.5 + sz / cnt) * c); }
  const Qd = [];
  for (let x = 1; x < X - 1; x++) for (let y = 1; y < Y - 1; y++) for (let z = 1; z < Z - 1; z++) { const a = at(x, y, z) > ISO;
    // edge along x: cells (x, y-1..y, z-1..z)
    if (a !== (at(x + 1, y, z) > ISO)) { const q4 = [vid[idx(x, y - 1, z - 1)], vid[idx(x, y, z - 1)], vid[idx(x, y, z)], vid[idx(x, y - 1, z)]]; if (q4.every(v => v >= 0)) Qd.push(...(a ? q4 : q4.reverse())); }
    if (a !== (at(x, y + 1, z) > ISO)) { const q4 = [vid[idx(x - 1, y, z - 1)], vid[idx(x - 1, y, z)], vid[idx(x, y, z)], vid[idx(x, y, z - 1)]]; if (q4.every(v => v >= 0)) Qd.push(...(a ? q4 : q4.reverse())); }
    if (a !== (at(x, y, z + 1) > ISO)) { const q4 = [vid[idx(x - 1, y - 1, z)], vid[idx(x, y - 1, z)], vid[idx(x, y, z)], vid[idx(x - 1, y, z)]]; if (q4.every(v => v >= 0)) Qd.push(...(a ? q4 : q4.reverse())); } }
  let nV0 = V.length / 3; const Vf = Float32Array.from(V);
  // drop floating bits: keep pieces with a decent share of the model
  const par = new Int32Array(nV0); for (let i = 0; i < nV0; i++) par[i] = i; const fd = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
  for (let k = 0; k < Qd.length; k += 4) for (let j = 1; j < 4; j++) { const a = fd(Qd[k]), b = fd(Qd[k + j]); if (a !== b) par[a] = b; }
  const qc = new Map(); for (let k = 0; k < Qd.length; k += 4) { const r = fd(Qd[k]); qc.set(r, (qc.get(r) || 0) + 1); }
  const tot = Qd.length / 4, keep = new Set(); let dropped = 0; for (const [r, n] of qc) { if (n >= Math.max(24, tot * (m.junk == null ? 0.012 : m.junk))) keep.add(r); else dropped++; }
  const map = new Int32Array(nV0).fill(-1), Q2 = []; let nV = 0; const V2 = [];
  for (let k = 0; k < Qd.length; k += 4) { if (!keep.has(fd(Qd[k]))) continue; for (let j = 0; j < 4; j++) { const v = Qd[k + j]; if (map[v] < 0) { map[v] = nV++; V2.push(Vf[v * 3], Vf[v * 3 + 1], Vf[v * 3 + 2]); } Q2.push(map[v]); } }
  const Vo = Float32Array.from(V2), Qo = Uint32Array.from(Q2), nQ = Qo.length / 4;
  // neighbours, smooth out the block steps (fixed amount every time - never stacks up)
  const nbs = Array.from({length: nV}, () => new Set()); for (let k = 0; k < Qo.length; k += 4) for (let j = 0; j < 4; j++) { const a = Qo[k + j], b = Qo[k + (j + 1) % 4]; nbs[a].add(b); nbs[b].add(a); }
  const off = new Int32Array(nV + 1); for (let i = 0; i < nV; i++) off[i + 1] = off[i] + nbs[i].size; const nbr = new Int32Array(off[nV]); for (let i = 0; i < nV; i++) { let j = off[i]; for (const b of nbs[i]) nbr[j++] = b; }
  const nb = {off, nbr}; relax(Vo, nb, 4, 0.5); const Nn = new Float32Array(nV * 3); vertNormals(Vo, Qo, nV, Nn);
  return {V: Vo, N: Nn, Qd: Qo, nV, nQ, nb, dropped, holes}; }
function relax(V, nb, it, lam) { const n = V.length / 3, L = new Float32Array(n * 3);
  for (let s = 0; s < it * 2; s++) { const f = s % 2 ? -(lam + 0.03) : lam; for (let i = 0; i < n; i++) { const a = nb.off[i], b = nb.off[i + 1]; if (b <= a) { L[i * 3] = L[i * 3 + 1] = L[i * 3 + 2] = 0; continue; } let x = 0, y = 0, z = 0; for (let j = a; j < b; j++) { const r = nb.nbr[j] * 3; x += V[r]; y += V[r + 1]; z += V[r + 2]; } const c = b - a; L[i * 3] = x / c - V[i * 3]; L[i * 3 + 1] = y / c - V[i * 3 + 1]; L[i * 3 + 2] = z / c - V[i * 3 + 2]; }
    for (let i = 0; i < n * 3; i++) V[i] += f * L[i]; } }
function vertNormals(V, Qd, nV, N) { N.fill(0); for (let k = 0; k < Qd.length; k += 4) { const a = Qd[k] * 3, b = Qd[k + 1] * 3, c = Qd[k + 2] * 3, d = Qd[k + 3] * 3; const ux = V[c] - V[a], uy = V[c + 1] - V[a + 1], uz = V[c + 2] - V[a + 2], vx = V[d] - V[b], vy = V[d + 1] - V[b + 1], vz = V[d + 2] - V[b + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const i of [a, b, c, d]) { N[i] += nx; N[i + 1] += ny; N[i + 2] += nz; } }
  for (let i = 0; i < nV; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; N[i * 3] /= l; N[i * 3 + 1] /= l; N[i * 3 + 2] /= l; } }
// quads -> two triangles each, own copy of each corner (so every face gets its own patch of the new picture). Sharp corners keep a sharp look.
function soupFromQuads(V, Nv, Qd, src, crease) { const nQ = Qd.length / 4, pos = new Float32Array(nQ * 18), nrm = new Float32Array(nQ * 18), tri = new Int32Array(nQ * 6), bary = new Float32Array(nQ * 12);
  let w = 0; for (let k = 0; k < nQ; k++) { const q = [Qd[k * 4], Qd[k * 4 + 1], Qd[k * 4 + 2], Qd[k * 4 + 3]];
    for (const tr of [[0, 1, 2], [0, 2, 3]]) { const a = q[tr[0]] * 3, b = q[tr[1]] * 3, c = q[tr[2]] * 3; let fx = (V[b + 1] - V[a + 1]) * (V[c + 2] - V[a + 2]) - (V[b + 2] - V[a + 2]) * (V[c + 1] - V[a + 1]), fy = (V[b + 2] - V[a + 2]) * (V[c] - V[a]) - (V[b] - V[a]) * (V[c + 2] - V[a + 2]), fz = (V[b] - V[a]) * (V[c + 1] - V[a + 1]) - (V[b + 1] - V[a + 1]) * (V[c] - V[a]); const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
      for (const j of tr) { const v = q[j]; pos[w * 3] = V[v * 3]; pos[w * 3 + 1] = V[v * 3 + 1]; pos[w * 3 + 2] = V[v * 3 + 2]; const dot = Nv[v * 3] * fx + Nv[v * 3 + 1] * fy + Nv[v * 3 + 2] * fz, sm = dot > crease;
        nrm[w * 3] = sm ? Nv[v * 3] : fx; nrm[w * 3 + 1] = sm ? Nv[v * 3 + 1] : fy; nrm[w * 3 + 2] = sm ? Nv[v * 3 + 2] : fz; tri[w] = src.tri[v]; bary[w * 2] = src.bary[v * 2]; bary[w * 2 + 1] = src.bary[v * 2 + 1]; w++; } } }
  return {pos, nrm, tri, bary}; }

/* ---------- AI mesh: line it up with the original, then find colour sources ---------- */
function nearestOp(m) { const P = m.pos, A = m.tgt, nA = A.length / 3; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], an = [1e9, 1e9, 1e9], ax = [-1e9, -1e9, -1e9];
  for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], P[i + k]); mx[k] = Math.max(mx[k], P[i + k]); }
  for (let i = 0; i < A.length; i += 3) for (let k = 0; k < 3; k++) { an[k] = Math.min(an[k], A[i + k]); ax[k] = Math.max(ax[k], A[i + k]); }
  const s = (mx[1] - mn[1]) / ((ax[1] - an[1]) || 1), cS = [(mn[0] + mx[0]) / 2, mn[1], (mn[2] + mx[2]) / 2], cA = [(an[0] + ax[0]) / 2, an[1], (an[2] + ax[2]) / 2];
  const size = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) || 1, G = triGrid(P, size / 40); let best = null;
  const place = (yaw, out) => { const cs = Math.cos(yaw), sn = Math.sin(yaw); for (let i = 0; i < nA; i++) { const x = (A[i * 3] - cA[0]) * s, y = (A[i * 3 + 1] - cA[1]) * s, z = (A[i * 3 + 2] - cA[2]) * s; out[i * 3] = cS[0] + x * cs + z * sn; out[i * 3 + 1] = cS[1] + y; out[i * 3 + 2] = cS[2] - x * sn + z * cs; } };
  const tmp = new Float32Array(A.length);
  for (const yaw of [0, Math.PI, Math.PI / 2, -Math.PI / 2]) { place(yaw, tmp); let sum = 0, n = 0; const st = Math.max(1, (nA / 600) | 0); for (let i = 0; i < nA; i += st) { const h = nearest(G, tmp[i * 3], tmp[i * 3 + 1], tmp[i * 3 + 2], size / 8, 0, 0, 0); sum += h ? Math.min(h[1], size / 8) : size / 8; n++; } const sc = sum / n; if (!best || sc < best.sc) best = {yaw, sc}; }
  place(best.yaw, tmp); const T = nA / 3, Nv = new Float32Array(nA * 3);
  for (let t = 0; t < T; t++) { const b = t * 9; const ux = tmp[b + 3] - tmp[b], uy = tmp[b + 4] - tmp[b + 1], uz = tmp[b + 5] - tmp[b + 2], vx = tmp[b + 6] - tmp[b], vy = tmp[b + 7] - tmp[b + 1], vz = tmp[b + 8] - tmp[b + 2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; for (let j = 0; j < 3; j++) { Nv[b + j * 3] = nx / l; Nv[b + j * 3 + 1] = ny / l; Nv[b + j * 3 + 2] = nz / l; } }
  // smooth normals for the AI mesh (it is already smooth), welded by position
  const key = new Map(), acc = new Float32Array(nA * 3), rep = new Int32Array(nA); for (let i = 0; i < nA; i++) { const k = Math.round(tmp[i * 3] * 1e4) + ',' + Math.round(tmp[i * 3 + 1] * 1e4) + ',' + Math.round(tmp[i * 3 + 2] * 1e4); let r = key.get(k); if (r === undefined) { key.set(k, i); r = i; } rep[i] = r; for (let j = 0; j < 3; j++) acc[r * 3 + j] += Nv[i * 3 + j]; }
  const nrm = new Float32Array(nA * 3); for (let i = 0; i < nA; i++) { const r = rep[i]; let x = acc[r * 3], y = acc[r * 3 + 1], z = acc[r * 3 + 2]; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const sm = x * Nv[i * 3] + y * Nv[i * 3 + 1] + z * Nv[i * 3 + 2] > 0.6; nrm[i * 3] = sm ? x : Nv[i * 3]; nrm[i * 3 + 1] = sm ? y : Nv[i * 3 + 1]; nrm[i * 3 + 2] = sm ? z : Nv[i * 3 + 2]; }
  const G2 = triGrid(P, size / 60), src = {tri: new Int32Array(nA), bary: new Float32Array(nA * 2)}; findSources(G2, tmp, nrm, nA, size / 30, src);
  return {res: {pos: tmp, nrm, tri: src.tri, bary: src.bary, stats: {yaw: best.yaw, fit: best.sc / size}}, tr: [tmp.buffer, nrm.buffer, src.tri.buffer, src.bary.buffer]}; }

/* ---------- picture clean-up: gentle denoise + sharpen, optional colour match to the reference photos ---------- */
function clean(m) { const d = new Uint8ClampedArray(m.buf); cleanData(d, m.w, m.h, m.amount, m.thr, m.stats); return {res: {buf: d.buffer}, tr: [d.buffer]}; }
function cleanData(d, W, H, amount, thr0, stats) { const n = W * H, amt = amount || 0.5, thr = thr0 == null ? 4 : thr0, src = new Uint8ClampedArray(d); const m = {stats};
  for (let y = 0; y < H; y++) { const y0 = y > 0 ? y - 1 : y, y1 = y < H - 1 ? y + 1 : y; for (let x = 0; x < W; x++) { const x0 = x > 0 ? x - 1 : x, x1 = x < W - 1 ? x + 1 : x, i = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) { const v = src[i + c], b = (src[(y0 * W + x0) * 4 + c] + 2 * src[(y0 * W + x) * 4 + c] + src[(y0 * W + x1) * 4 + c] + 2 * src[(y * W + x0) * 4 + c] + 4 * v + 2 * src[(y * W + x1) * 4 + c] + src[(y1 * W + x0) * 4 + c] + 2 * src[(y1 * W + x) * 4 + c] + src[(y1 * W + x1) * 4 + c]) / 16, df = v - b;
        d[i + c] = Math.abs(df) < thr ? b * 0.5 + v * 0.5 : v + df * amt; } }
    if (y % 512 === 0 && y) say('Sharpening the picture… ' + Math.round(100 * y / H) + '%'); }
  if (m.stats) { const k = m.stats.k || 0.3, mu = [0, 0, 0], sd = [0, 0, 0]; let c = 0; for (let i = 0; i < n; i += 7) { for (let j = 0; j < 3; j++) { mu[j] += d[i * 4 + j]; sd[j] += d[i * 4 + j] ** 2; } c++; }
    for (let j = 0; j < 3; j++) { mu[j] /= c; sd[j] = Math.sqrt(Math.max(1, sd[j] / c - mu[j] ** 2)); }
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const v = d[i * 4 + j], t = (v - mu[j]) / sd[j] * m.stats.sd[j] + m.stats.mu[j]; d[i * 4 + j] = v + (t - v) * k; } } }

/* ---------- bake plan: for every new triangle, which bit of which original picture fills it.
   Where the original picture is cut into pieces (seams), the triangle is split into smaller bits until each bit comes from one piece. ---------- */
function tUV(s, u, v) { if (!s.M) return [u, 1 - v]; const M = s.M; let x = M[0] * u + M[3] * v + M[6], y = M[1] * u + M[4] * v + M[7];
  const wrap = (a, mode) => { if (a >= 0 && a <= 1) return a; if (mode === 1000) return a - Math.floor(a); if (mode === 1001) return Math.min(1, Math.max(0, a)); const f = a - Math.floor(a); return (Math.abs(Math.floor(a)) % 2 === 1) ? 1 - f : f; };
  x = wrap(x, s.ws); y = wrap(y, s.wt); if (s.flipY) y = 1 - y; return [x, y]; }
function plan(m) { const P = m.src, UV = m.uv, VC = m.vc, SL = m.sl, slots = m.slots, D = m.pos, T = D.length / 9, size = m.size, cell = m.cell;
  const G = triGrid(P, cell * 2), nC = Math.ceil(T / 2), side = Math.ceil(Math.sqrt(nC)), cs = size / side, pad = Math.min(1.6, cs * 0.12), uvOut = new Float32Array(T * 6), ops = []; let draws = 0, fills = 0, splits = 0;
  const corner = [[[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 1], [0, 1]]], R = cell * 3;
  // what the original looks like at point (x,y,z) facing n: slot, picture spot, tint
  const probe = (x, y, z, nx, ny, nz, hint) => { let t, b1, b2; if (hint) { t = hint[0]; b1 = hint[1]; b2 = hint[2]; } else { const h = nearest(G, x, y, z, R, nx, ny, nz) || nearest(G, x, y, z, R * 4, nx, ny, nz); if (!h) return null; t = h[0]; b1 = h[5]; b2 = h[6]; }
    const w0 = 1 - b1 - b2, si = SL[t], s = slots[si], o = t * 6, c = t * 9; const tint = [VC[c] * w0 + VC[c + 3] * b1 + VC[c + 6] * b2, VC[c + 1] * w0 + VC[c + 4] * b1 + VC[c + 7] * b2, VC[c + 2] * w0 + VC[c + 5] * b1 + VC[c + 8] * b2];
    if (s) { tint[0] *= s.col[0]; tint[1] *= s.col[1]; tint[2] *= s.col[2]; }
    const u = UV[o] * w0 + UV[o + 2] * b1 + UV[o + 4] * b2, v = UV[o + 1] * w0 + UV[o + 3] * b1 + UV[o + 5] * b2; const has = s && s.data && !isNaN(u); return {si, uv: has ? tUV(s, u, v) : null, tint}; };
  const sample = (q) => { const s = slots[q.si]; if (!q.uv || !s || !s.data) return q.tint; const x = Math.min(s.w - 1, Math.max(0, (q.uv[0] * s.w) | 0)), y = Math.min(s.h - 1, Math.max(0, (q.uv[1] * s.h) | 0)), k = (y * s.w + x) * 4, L = a => s.lin ? a / 255 : Math.pow(a / 255, 2.2); return [L(s.data[k]) * q.tint[0], L(s.data[k + 1]) * q.tint[1], L(s.data[k + 2]) * q.tint[2]]; };
  const emit = (V, N, Dp, Q, depth) => { // V: 3 points (9), N: normal, Dp: 3 dest px (6), Q: 3 probes
    const ok = Q[0] && Q[1] && Q[2] && Q[0].uv && Q[1].uv && Q[2].uv && Q[0].si === Q[1].si && Q[1].si === Q[2].si;
    let good = false; if (ok) { const a = Q[0].uv, b = Q[1].uv, c = Q[2].uv, span = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(a[0] - c[0], a[1] - c[1]), Math.hypot(b[0] - c[0], b[1] - c[1]));
      if (span < 0.2) { const cq = probe((V[0] + V[3] + V[6]) / 3, (V[1] + V[4] + V[7]) / 3, (V[2] + V[5] + V[8]) / 3, N[0], N[1], N[2]); const s = slots[Q[0].si];
        if (cq && cq.uv && cq.si === Q[0].si) { const pu = (a[0] + b[0] + c[0]) / 3, pv = (a[1] + b[1] + c[1]) / 3; good = Math.hypot((cq.uv[0] - pu) * s.w, (cq.uv[1] - pv) * s.h) < Math.max(2, span * s.w * 0.15); } } }
    if (good) { const ti = [0, 1, 2].map(k => (Q[0].tint[k] + Q[1].tint[k] + Q[2].tint[k]) / 3); ops.push(0, Q[0].si, Q[0].uv[0], Q[0].uv[1], Q[1].uv[0], Q[1].uv[1], Q[2].uv[0], Q[2].uv[1], ...Dp, ...ti); draws++; return; }
    const area = Math.abs((Dp[2] - Dp[0]) * (Dp[5] - Dp[1]) - (Dp[4] - Dp[0]) * (Dp[3] - Dp[1])) / 2;
    if (depth < 3 && area > 6) { splits++; const mid = (i, j) => [(V[i * 3] + V[j * 3]) / 2, (V[i * 3 + 1] + V[j * 3 + 1]) / 2, (V[i * 3 + 2] + V[j * 3 + 2]) / 2], dm = (i, j) => [(Dp[i * 2] + Dp[j * 2]) / 2, (Dp[i * 2 + 1] + Dp[j * 2 + 1]) / 2];
      const m01 = mid(0, 1), m12 = mid(1, 2), m20 = mid(2, 0), d01 = dm(0, 1), d12 = dm(1, 2), d20 = dm(2, 0); const q01 = probe(...m01, ...N), q12 = probe(...m12, ...N), q20 = probe(...m20, ...N);
      const p = i => [V[i * 3], V[i * 3 + 1], V[i * 3 + 2]], dd = i => [Dp[i * 2], Dp[i * 2 + 1]];
      emit([...p(0), ...m01, ...m20], N, [...dd(0), ...d01, ...d20], [Q[0], q01, q20], depth + 1); emit([...m01, ...p(1), ...m12], N, [...d01, ...dd(1), ...d12], [q01, Q[1], q12], depth + 1);
      emit([...m20, ...m12, ...p(2)], N, [...d20, ...d12, ...dd(2)], [q20, q12, Q[2]], depth + 1); emit([...m01, ...m12, ...m20], N, [...d01, ...d12, ...d20], [q01, q12, q20], depth + 1); return; }
    const cq = probe((V[0] + V[3] + V[6]) / 3, (V[1] + V[4] + V[7]) / 3, (V[2] + V[5] + V[8]) / 3, N[0], N[1], N[2]) || Q[0] || Q[1] || Q[2]; const c = cq ? sample(cq) : [0.5, 0.5, 0.5]; ops.push(1, -1, 0, 0, 0, 0, 0, 0, ...Dp, ...c); fills++; };
  for (let t = 0; t < T; t++) { const ci = t >> 1, ox = (ci % side) * cs, oy = Math.floor(ci / side) * cs, L = corner[t & 1], d = [];
    for (let j = 0; j < 3; j++) d.push(ox + L[j][0] * cs, oy + L[j][1] * cs);
    const mx = (d[0] + d[2] + d[4]) / 3, my = (d[1] + d[3] + d[5]) / 3; for (let j = 0; j < 3; j++) { const dx = mx - d[j * 2], dy = my - d[j * 2 + 1], l = Math.hypot(dx, dy) || 1; d[j * 2] += dx / l * pad; d[j * 2 + 1] += dy / l * pad; uvOut[t * 6 + j * 2] = d[j * 2] / size; uvOut[t * 6 + j * 2 + 1] = d[j * 2 + 1] / size; }
    const b = t * 9, V = Array.from(D.subarray(b, b + 9)); let nx = (V[4] - V[1]) * (V[8] - V[2]) - (V[5] - V[2]) * (V[7] - V[1]), ny = (V[5] - V[2]) * (V[6] - V[0]) - (V[3] - V[0]) * (V[8] - V[2]), nz = (V[3] - V[0]) * (V[7] - V[1]) - (V[4] - V[1]) * (V[6] - V[0]); const nl = Math.hypot(nx, ny, nz) || 1;
    const N = [nx / nl, ny / nl, nz / nl], Q = [0, 1, 2].map(j => probe(V[j * 3], V[j * 3 + 1], V[j * 3 + 2], N[0], N[1], N[2], [m.tri[t * 3 + j], m.bary[(t * 3 + j) * 2], m.bary[(t * 3 + j) * 2 + 1]]));
    emit(V, N, d, Q, 0); if (t % 5000 === 4999) say('Working out the HD skin… ' + Math.round(100 * t / T) + '%'); }
  const O = Float32Array.from(ops), st = {draws, fills, splits};
  if (m.paint && typeof OffscreenCanvas !== 'undefined') return paintOps(m, O, uvOut, st);
  return {res: {ops: O, uv: uvOut, stats: st}, tr: [O.buffer, uvOut.buffer]}; }
const hex = (r, g, b) => '#' + [r, g, b].map(v => { v = Math.max(0, Math.min(1, v)); v = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return Math.round(v * 255).toString(16).padStart(2, '0'); }).join('');
function wTriPath(g, d, grow) { const mx = (d[0] + d[2] + d[4]) / 3, my = (d[1] + d[3] + d[5]) / 3; g.beginPath(); for (let j = 0; j < 3; j++) { const dx = d[j * 2] - mx, dy = d[j * 2 + 1] - my, l = Math.hypot(dx, dy) || 1, x = d[j * 2] + dx / l * grow, y = d[j * 2 + 1] + dy / l * grow; j ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); }
function wDrawTri(g, img, s, d) { const [x0, y0, x1, y1, x2, y2] = s, [u0, v0, u1, v1, u2, v2] = d, den = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(den) < 1e-6) return false;
  const a = ((u1 - u0) * (y2 - y0) - (u2 - u0) * (y1 - y0)) / den, b = ((v1 - v0) * (y2 - y0) - (v2 - v0) * (y1 - y0)) / den, c = ((u2 - u0) * (x1 - x0) - (u1 - u0) * (x2 - x0)) / den, e = ((v2 - v0) * (x1 - x0) - (v1 - v0) * (x2 - x0)) / den;
  g.save(); wTriPath(g, d, 0.9); g.clip(); g.setTransform(a, b, c, e, u0 - a * x0 - c * y0, v0 - b * x0 - e * y0); g.drawImage(img, 0, 0); g.restore(); return true; }
async function paintOps(m, O, uv, st) { const size = m.size, oc = new OffscreenCanvas(size, size), g = oc.getContext('2d', {willReadFrequently: true}); g.fillStyle = '#7f7f7f'; g.fillRect(0, 0, size, size); const n = O.length / 17, B = [];
  for (const px of m.bitmaps || []) { if (!px) { B.push(null); continue; } const c = new OffscreenCanvas(px.width, px.height); c.getContext('2d', {willReadFrequently: true}).putImageData(px, 0, 0); B.push(c); }
  for (let i = 0; i < n; i++) { const k = i * 17, d = [O[k + 8], O[k + 9], O[k + 10], O[k + 11], O[k + 12], O[k + 13]];
    if (O[k] === 0 && B[O[k + 1]]) { const im = B[O[k + 1]], w = im.width, h = im.height; wDrawTri(g, im, [O[k + 2] * w, O[k + 3] * h, O[k + 4] * w, O[k + 5] * h, O[k + 6] * w, O[k + 7] * h], d);
      if (O[k + 14] < 0.99 || O[k + 15] < 0.99 || O[k + 16] < 0.99) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = hex(O[k + 14], O[k + 15], O[k + 16]); wTriPath(g, d, 0.8); g.fill(); g.restore(); } }
    else { g.fillStyle = g.strokeStyle = hex(O[k + 14], O[k + 15], O[k + 16]); g.lineWidth = 1; wTriPath(g, d, 0.8); g.fill(); g.stroke(); }
    if (i % 20000 === 19999) say('Painting the new HD skin… ' + Math.round(100 * i / n) + '%'); }
  for (const b of B) if (b && b.close) b.close();
  say('Cleaning up the skin (denoise + sharpen)…'); const img = g.getImageData(0, 0, size, size); cleanData(img.data, size, size, m.sharp, 3, m.stats); g.putImageData(img, 0, 0);
  let full = null; if (m.fullBlob) full = await oc.convertToBlob({type: 'image/jpeg', quality: 0.92});
  let bmp; if (m.showMax && m.showMax < size) { const sc = new OffscreenCanvas(m.showMax, m.showMax), sg = sc.getContext('2d'); sg.imageSmoothingQuality = 'high'; sg.drawImage(oc, 0, 0, m.showMax, m.showMax); bmp = sc.transferToImageBitmap(); } else bmp = oc.transferToImageBitmap();
  return {res: {bitmap: bmp, full, uv, stats: Object.assign(st, {painted: 'helper'})}, tr: [bmp, uv.buffer]}; }
