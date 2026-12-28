// Generador determinístico de tramos (sin dependencias: corre en Node y en el navegador)
import { TEMAS } from './stages.js';
export const DS = 3, HW = 5, CS = 4, FAR = 72;
export function rng(a) { a |= 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const h2 = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (h2(i, j, s) * (1 - u) + h2(i + 1, j, s) * u) * (1 - v) + (h2(i, j + 1, s) * (1 - u) + h2(i + 1, j + 1, s) * u) * v;
}
export const sstep = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const RAD = [0, 15, 24, 38, 58, 90, 140];

export function trazado(seed, largo, tipo) {
  for (let att = 0; att < 400; att++) {
    const R = rng(seed * 7919 + att), curv = [], notes = [], N = Math.round(largo / DS);
    const recta = L => { for (let i = 0; i < L / DS; i++) curv.push(0); };
    recta(130);
    let h = 0, last = 0;
    while (curv.length < N - 45) {
      let dir = R() < 0.5 ? 1 : -1;
      if (last && R() < 0.55) dir = -last;
      if (h > 0.9) dir = 1; else if (h < -0.9) dir = -1; // el rumbo vuelve hacia adelante
      let q = R(); if (tipo === 'rapido') q = Math.pow(q, .5); else if (tipo === 'trabado') q = Math.pow(q, 1.45); let sev = q < .1 ? 1 : q < .25 ? 2 : q < .47 ? 3 : q < .68 ? 4 : q < .86 ? 5 : 6;
      const room = dir > 0 ? h + 1.75 : 1.75 - h;
      if (sev === 1 && room < 2.4) sev = 2;
      let ang = sev === 1 ? 2.4 + R() * .6 : sev === 2 ? 1 + R() * .7 : sev === 3 ? .7 + R() * .8 : sev === 4 ? .5 + R() * .7 : .3 + R() * .5;
      ang = Math.min(ang, room); if (ang < .22) continue;
      const n = Math.max(4, Math.round(ang * RAD[sev] / DS));
      notes.push({ i: curv.length, n, dir, sev });
      for (let i = 0; i < n; i++) curv.push(dir / RAD[sev]);
      h -= dir * n * DS / RAD[sev]; last = dir;
      let r = R(); if (tipo === 'rapido') r = Math.pow(r, .7); else if (tipo === 'trabado') r *= .88; recta(r < .35 ? 12 : r < .8 ? 25 + R() * 50 : 90 + R() * 90);
    }
    while (curv.length < N) curv.push(0);
    const n = curv.length, px = new Float32Array(n), pz = new Float32Array(n), hd = new Float32Array(n), k = new Float32Array(n);
    let x = 0, z = 0, a = 0;
    for (let i = 0; i < n; i++) {
      let c = 0, w = 0; for (let j = -2; j <= 2; j++) if (curv[i + j] !== undefined) { c += curv[i + j]; w++; }
      k[i] = c / w; px[i] = x; pz[i] = z; hd[i] = a;
      const am = a - k[i] * DS / 2; x += Math.sin(am) * DS; z += Math.cos(am) * DS; a -= k[i] * DS;
    }
    let ok = true; // ningún par de partes del camino puede tocarse
    for (let i = 0; ok && i < n; i += 2) for (let j = i + 14; j < n; j += 2) {
      const dx = px[i] - px[j], dz = pz[i] - pz[j], min = j - i < 40 ? 24 : 34;
      if (dx * dx + dz * dz < min * min) { ok = false; break; }
    }
    if (ok) return { n, px, pz, hd, k, notes, R };
  }
  throw new Error('No se pudo generar el tramo ' + seed);
}

export function buildTrack(st) {
  const T = TEMAS[st.tema], { n, px, pz, hd, k, notes, R } = trazado(st.seed, st.largo, st.tipo), sd = st.seed;
  const hills = (x, z) => T.amp * (noise(x / 210, z / 210, sd) * 1.5 + noise(x / 75, z / 75, sd + 1) * .55 + noise(x / 19, z / 19, sd + 2) * .06);
  let py = new Float32Array(n); for (let i = 0; i < n; i++) py[i] = hills(px[i], pz[i]);
  for (let p = 0; p < 3; p++) { const q = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let j = -14; j <= 14; j++) { const m = i + j; if (m >= 0 && m < n) { s += py[m]; w++; } } q[i] = s / w; } py = q; }
  // rasantes con salto, solo en rectas
  for (let i = 60; i < n - 60; i++) {
    let recto = true; for (let j = -6; j <= 9; j++) if (Math.abs(k[i + j]) > .004) { recto = false; break; }
    if (recto && R() < .3) {
      const H = 1.1 + R() * .6; for (let j = -9; j <= 9; j++) { const d = j * DS; py[i + j] += H * Math.exp(-d * d / 105); }
      notes.push({ i: i - 4, n: 8, salto: true }); i += 60;
    }
  }
  notes.sort((a, b) => a.i - b.i);
  const start = 24, finish = n - 26;

  // grilla de terreno
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (let i = 0; i < n; i++) { x0 = Math.min(x0, px[i]); x1 = Math.max(x1, px[i]); z0 = Math.min(z0, pz[i]); z1 = Math.max(z1, pz[i]); }
  x0 = Math.floor(x0 / CS) * CS - 260; z0 = Math.floor(z0 / CS) * CS - 260;
  const nx = Math.ceil((x1 + 260 - x0) / CS) + 1, nz = Math.ceil((z1 + 260 - z0) / CS) + 1;
  const g = { x0, z0, nx, nz, h: new Float32Array(nx * nz), near: new Int32Array(nx * nz).fill(-1), dist: new Float32Array(nx * nz).fill(FAR + 1) };
  const sw = new Float32Array(nx * nz), sy = new Float32Array(nx * nz), rc = Math.ceil(FAR / CS);
  for (let i = 0; i < n; i++) {
    const ci = Math.round((px[i] - x0) / CS), cj = Math.round((pz[i] - z0) / CS);
    for (let b = -rc; b <= rc; b++) for (let a = -rc; a <= rc; a++) {
      const gx = ci + a, gz = cj + b, o = gz * nx + gx, dx = x0 + gx * CS - px[i], dz = z0 + gz * CS - pz[i], d2 = dx * dx + dz * dz;
      if (d2 > FAR * FAR) continue;
      const w = 1 / (d2 * d2 + 400); sw[o] += w; sy[o] += w * py[i];
      const d = Math.sqrt(d2); if (d < g.dist[o]) { g.dist[o] = d; g.near[o] = i; }
    }
  }
  const t = { st, T, n, px, py, pz, hd, k, notes, start, finish, len: (finish - start) * DS, g };
  // punto más cercano del camino, global
  t.refine = (x, z, i0, win, out) => {
    let best = 1e9, bi = i0; const a = Math.max(0, i0 - win), b = Math.min(n - 1, i0 + win);
    for (let i = a; i <= b; i++) { const dx = x - px[i], dz = z - pz[i], d = dx * dx + dz * dz; if (d < best) { best = d; bi = i; } }
    const s = Math.sin(hd[bi]), c = Math.cos(hd[bi]), dx = x - px[bi], dz = z - pz[bi];
    out.i = bi; out.f = Math.max(-1, Math.min(1, (dx * s + dz * c) / DS)); out.lat = -dx * c + dz * s; out.d = Math.sqrt(best);
    const o = out.f >= 0 ? Math.min(n - 1, bi + 1) : Math.max(0, bi - 1); out.y = py[bi] + (py[o] - py[bi]) * Math.abs(out.f);
    return out;
  };
  const cell = (x, z) => Math.max(0, Math.min(nz - 1, Math.round((z - z0) / CS))) * nx + Math.max(0, Math.min(nx - 1, Math.round((x - x0) / CS)));
  t.nearest = (x, z, out) => { const i = g.near[cell(x, z)]; if (i < 0) { out.i = -1; out.d = 999; out.lat = 999; out.y = 0; out.f = 0; return out; } return t.refine(x, z, i, 3, out); };
  const tmp = {};
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const o = j * nx + i, x = x0 + i * CS, z = z0 + j * CS, hl = hills(x, z);
    if (g.near[o] < 0) { g.h[o] = hl; continue; }
    t.refine(x, z, g.near[o], 1, tmp);
    const d = Math.min(tmp.d, Math.abs(tmp.lat) + 1), av = sy[o] / sw[o], base = tmp.y + (av - tmp.y) * sstep(HW + 2, HW + 20, d);
    g.h[o] = base + (hl - base) * sstep(HW + 3, 58, d) - .45 * (1 - sstep(HW + 1, HW + 7, d)) + (d > HW + 5 ? (noise(x / 9, z / 9, sd + 5) - .4) * 1.1 : 0);
  }
  t.gridH = (x, z) => {
    const u = Math.max(0, Math.min(nx - 1.001, (x - x0) / CS)), v = Math.max(0, Math.min(nz - 1.001, (z - z0) / CS)), i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * nx + i, h = g.h;
    // misma triangulación que la malla visible
    return a + b <= 1 ? h[o] + (h[o + 1] - h[o]) * a + (h[o + nx] - h[o]) * b : h[o + nx + 1] + (h[o + nx] - h[o + nx + 1]) * (1 - a) + (h[o + 1] - h[o + nx + 1]) * (1 - b);
  };
  const q = {};
  t.height = (x, z) => {
    t.nearest(x, z, q); const l = Math.abs(q.lat);
    if (q.i < 0 || l > HW + 3 || q.d > HW + 5) return t.gridH(x, z);
    return l <= HW ? q.y : q.y + (t.gridH(x, z) - q.y) * (l - HW) / 3;
  };
  // vegetación
  const bolsa = []; for (const [k2, c] of Object.entries(T.plantas)) for (let i = 0; i < c; i++) bolsa.push(k2);
  t.plantas = []; const hash = new Map();
  for (let i = 0; i < n; i++) for (let side = -1; side <= 1; side += 2) {
    let c = T.dens / 2; c = Math.floor(c) + (R() < c % 1 ? 1 : 0);
    while (c-- > 0) {
      const lat = side * (HW + 3 + Math.pow(R(), 1.5) * 58), kind = bolsa[R() * bolsa.length | 0], s = .75 + R() * .6, rot = R() * 6.283, off = R() * DS;
      const sn = Math.sin(hd[i]), cs = Math.cos(hd[i]), x = px[i] - cs * lat + sn * off, z = pz[i] + sn * lat + cs * off;
      t.nearest(x, z, q); const minD = kind === 'arbusto' ? HW + 1.8 : kind === 'roca' ? HW + 4 : HW + 2.8;
      if (q.d < minD || ((i < start + 14 || i > finish - 10) && Math.abs(lat) < HW + 9)) continue;
      const r = kind === 'arbusto' ? 0 : kind === 'roca' ? .85 * s : .42 * s;
      const p = { x, z, y: t.gridH(x, z) - .12, kind, s, rot, r, i }; t.plantas.push(p);
      if (r) { const key = (x >> 3) + ',' + (z >> 3); let L = hash.get(key); if (!L) hash.set(key, L = []); L.push(p); }
    }
  }
  t.solidos = (x, z, fn) => { const a = x >> 3, b = z >> 3; for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const L = hash.get(i + ',' + j); if (L) for (const p of L) fn(p); } };
  // pose sobre el camino
  t.pose = (s, lat) => { const i = Math.max(0, Math.min(n - 1, s)); const j = Math.floor(i), f = i - j, m = Math.min(n - 1, j + 1), a = hd[j]; const x = px[j] + (px[m] - px[j]) * f - Math.cos(a) * lat, z = pz[j] + (pz[m] - pz[j]) * f + Math.sin(a) * lat; return { x, z, y: t.height(x, z), yaw: a }; };
  t.grilla = slot => t.pose(start - 3 - Math.floor(slot / 2) * 2.4, slot % 2 ? 2.2 : -2.2);
  return t;
}
