// Generador determinístico de tramos (sin dependencias: corre en Node y en el navegador)
import { temaDe } from './stages.js';
export const DS = 3, HW = 5, CS = 4, FAR = 72;
export function rng(a) { a |= 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const h2 = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (h2(i, j, s) * (1 - u) + h2(i + 1, j, s) * u) * (1 - v) + (h2(i, j + 1, s) * (1 - u) + h2(i + 1, j + 1, s) * u) * v;
}
export const sstep = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const RAD = [0, 15, 24, 38, 58, 90, 140];

// Tramo dibujado: la curva del dibujo a escala, con curvas suaves encima y, en algunas partes, lugares CERRADOS (chicanas y codos)
// CERRADO: metros que se aparta el camino en esos lugares; RMIN: radio más chico permitido
const CERRADO = 1, RMIN = 13;
function trazadoRuta(st) {
  const P = st.ruta.split(' ').map(c => c.split(',').map(Number)), at = i => P[Math.max(0, Math.min(P.length - 1, i))], base = [];
  for (let i = 0; i < P.length - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), q0 = st.rapido ? .25 : 1, p = [b, [b[0] + (c[0] - b[0]) / 3 * (1 - q0) + (c[0] - a[0]) / 6 * q0, b[1] + (c[1] - b[1]) / 3 * (1 - q0) + (c[1] - a[1]) / 6 * q0], [c[0] - (c[0] - b[0]) / 3 * (1 - q0) - (e[0] - b[0]) / 6 * q0, c[1] - (c[1] - b[1]) / 3 * (1 - q0) - (e[1] - b[1]) / 6 * q0], c]; for (let q = 0; q < 60; q++) { const t = q / 60, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; base.push([-(w[0] * p[0][0] + w[1] * p[1][0] + w[2] * p[2][0] + w[3] * p[3][0]), -(w[0] * p[0][1] + w[1] * p[1][1] + w[2] * p[2][1] + w[3] * p[3][1])]); } }
  base.push([-P.at(-1)[0], -P.at(-1)[1]]);
  const remuestrear = (L, paso) => { const o = [L[0]]; let falta = paso, a = L[0]; for (let i = 1; i < L.length;) { const b = L[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d >= falta) { const f = falta / d; a = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; o.push(a); falta = paso; } else { falta -= d; a = b; i++; } } return o; };
  const curvaDe = (L, i) => { const a = L[i - 1], b = L[i], c = L[i + 1], x = Math.atan2(b[0] - a[0], b[1] - a[1]), y = Math.atan2(c[0] - b[0], c[1] - b[1]); return -Math.atan2(Math.sin(y - x), Math.cos(y - x)) / DS; };
  const largo = L => { let s = 0; for (let i = 1; i < L.length; i++) s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return s; }, l0 = largo(base), nPts = Math.round(st.largo / DS), sd = st.seed;
  for (let att = 0; att < 60; att++) {
    const rmin = st.rapido ? 40 : RMIN, amp = (st.rapido ? 5 : st.zigzag ? 44 : 11 + st.dif * 3.4) * (1 - att * .012), onda = st.rapido ? 420 : st.zigzag || 215 - st.dif * 15, Q = rng(sd * 131 + att * 17), nc = st.rapido ? 0 : Math.max(3, Math.round(st.largo / 1000 * (.45 + st.dif * .1))), cerr = Array.from({ length: nc }, (_, i) => { const codo = Q() < .45, H = codo ? 50 + Q() * 12 : 88 + Q() * 22; return { s: .07 + .86 * (i + .25 + Q() * .5) / nc, codo, H, l: 92 + Q() * 22, a: (codo ? 27 + Q() * 9 : 15 + Q() * 5) * (Q() < .5 ? 1 : -1) * CERRADO * (1 - Math.max(0, att - 12) * .018) }; }); let k = st.largo / l0 * .95, L;
    for (let it = 0; it < 6; it++) {
      const B = remuestrear(base.map(p => [p[0] * k, p[1] * k]), DS), n = B.length, D = []; let fase = 0;
      for (let i = 0; i < n; i++) { const s = i * DS, a = B[Math.max(0, i - 1)], b = B[Math.min(n - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; fase += 2 * Math.PI * DS / (onda * (.72 + .6 * noise(s / 170, att, sd + 3))); const e = sstep(.22, .6, noise(s / 230, att + .5, sd + 4)) * sstep(60, 170, s) * sstep(60, 170, (n - 1 - i) * DS), w = amp * (.7 + .7 * noise(s / 120, att, sd + 6)) * e * Math.sin(fase), z = cerr.reduce((o, c) => { const d = s - c.s * (n - 1) * DS; if (Math.abs(d) >= c.H) return o; const v = Math.cos(Math.PI * d / 2 / c.H) ** 2; return [o[0] + c.a * (c.codo ? v : Math.min(1, v * 1.6) * Math.sin(2 * Math.PI * d / c.l)), Math.max(o[1], Math.min(1, v * 1.5))]; }, [0, 0]), w2 = w * (1 - z[1] * .7) + z[0]; D.push([B[i][0] + (b[1] - a[1]) / h * w2, B[i][1] - (b[0] - a[0]) / h * w2]); }
      L = remuestrear(D, DS); const m = largo(L) / st.largo; if (Math.abs(m - 1) < .002) break; k /= m;
    }
    // ninguna curva más cerrada que RMIN
    for (let r = 0; r < 3; r++) { for (let v = 0; v < 400; v++) { let mal = 0; for (let i = 1; i < L.length - 1; i++) if (Math.abs(curvaDe(L, i)) > 1 / rmin) { mal++; const q = st.rapido ? 8 : 3; for (let j = Math.max(1, i - q); j <= Math.min(L.length - 2, i + q); j++) L[j] = [L[j][0] * .5 + (L[j - 1][0] + L[j + 1][0]) * .25, L[j][1] * .5 + (L[j - 1][1] + L[j + 1][1]) * .25]; } if (!mal) break; }
    L = remuestrear(L, DS); } const u = L.length - 1, a = [L[0][0] - L[2][0], L[0][1] - L[2][1]], b = [L[u][0] - L[u - 2][0], L[u][1] - L[u - 2][1]], ha = Math.hypot(...a), hb = Math.hypot(...b);
    const pre = [], post = []; for (let i = 24; i > 0; i--) pre.push([L[0][0] + a[0] / ha * i * DS, L[0][1] + a[1] / ha * i * DS]); for (let i = 1; i <= 26; i++) post.push([L[u][0] + b[0] / hb * i * DS, L[u][1] + b[1] / hb * i * DS]); L = [...pre, ...L, ...post];
    const n = L.length, px = new Float32Array(n), pz = new Float32Array(n), hd = new Float32Array(n), kk = new Float32Array(n); L.forEach((p, i) => { px[i] = p[0]; pz[i] = p[1]; });
    for (let i = 0; i < n; i++) { const p = L[Math.max(0, i - 1)], q = L[Math.min(n - 1, i + 1)]; let h = Math.atan2(q[0] - p[0], q[1] - p[1]); if (i) { while (h - hd[i - 1] > Math.PI) h -= 2 * Math.PI; while (h - hd[i - 1] < -Math.PI) h += 2 * Math.PI; } hd[i] = h; }
    for (let i = 1; i < n - 1; i++) kk[i] = -(hd[i + 1] - hd[i - 1]) / (2 * DS);
    let ok = true; for (let i = 0; ok && i < n; i += 2) for (let j = i + 14; j < n; j += 2) { const dx = px[i] - px[j], dz = pz[i] - pz[j], min = j - i < 40 ? 24 : 34; if (dx * dx + dz * dz < min * min) { ok = false; break; } } if (!ok) continue;
    const notes = []; for (let i = 26; i < n - 30;) { if (Math.abs(kk[i]) < 1 / 170) { i++; continue; } const d = Math.sign(kk[i]); let j = i, pico = 0, ang = 0; while (j < n - 26 && kk[j] * d > 1 / 190) { pico = Math.max(pico, Math.abs(kk[j])); ang += Math.abs(kk[j]) * DS; j++; } const Rm = 1 / pico; if (ang > .22) notes.push({ i, n: Math.max(4, j - i), dir: d, sev: Rm < 21 && ang > 2 ? 1 : Rm < 30 ? 2 : Rm < 47 ? 3 : Rm < 74 ? 4 : Rm < 115 ? 5 : 6 }); i = Math.max(j, i + 1); }
    return { n, px, pz, hd, k: kk, notes, R: rng(sd * 7919 + att) };
  }
  throw new Error('No se pudo armar ' + st.nombre);
}
export function trazado(st) {
  if (st.ruta) return trazadoRuta(st); const { seed, largo, tipo } = st;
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
  const T = temaDe(st), { n, px, pz, hd, k, notes, R } = trazado(st), sd = st.seed;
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
  // baches y charcos (en la nieve, placas de hielo): siempre de un lado, para que quede por dónde esquivar
  { const D = { RIPIO: [15, 5], TIERRA: [12, 7], BARRO: [11, 11], ARENA: [8, 1.5], ASFALTO: [4, 5], SAL: [3, 5], NIEVE: [3, 7] }[T.sup] || [8, 3], km = n * DS / 1000, B = rng(sd * 977 + 5), hielo = T.sup === 'NIEVE', L = t.baches = [], porI = new Map(), usado = new Uint8Array(n), saltos = notes.filter(q => q.salto);
    const pon = (tipo, i, lat, r, la) => { const a = hd[i], b = { tipo, i, lat, r, la, x: px[i] - Math.cos(a) * lat, z: pz[i] + Math.sin(a) * lat, s: Math.sin(a), c: Math.cos(a), sem: L.length }; L.push(b); const m = Math.ceil(la / DS) + 1; for (let j = i - m; j <= i + m; j++) { if (!porI.has(j)) porI.set(j, []); porI.get(j).push(b); usado[Math.max(0, Math.min(n - 1, j))] = 1; } }, libre = (i, m) => { for (let j = i - m; j <= i + m; j++) if (usado[Math.max(0, Math.min(n - 1, j))]) return false; return !saltos.some(q => Math.abs(q.i - i) < 16); };
    for (const [tipo, dens] of [['charco', D[1] * (T.arido && !hielo && T.sup !== 'SAL' ? .3 : 1)], ['bache', D[0] * (st.rapido ? .6 : 1)]]) for (let q = Math.round(km * dens), v = 0; q > 0 && v < 2000; v++) {
      const i = start + 22 + (B() * (finish - start - 40) | 0); if (!libre(i, 7) || Math.abs(k[i]) > 1 / 24) continue; const lado = B() < .5 ? -1 : 1; q--;
      if (tipo === 'charco') { const r = 1.3 + B() * .85; pon(hielo ? 'hielo' : 'charco', i, lado * (HW - .5 - r - B() * .7), r, r * (1.15 + B() * .8)); } else for (let c = 1 + (B() * 2.6 | 0), j = i; c > 0; c--, j += 1 + (B() * 2 | 0)) { const r = .52 + B() * .42; pon('bache', j, lado * (.7 + B() * 3), r, r * (.9 + B() * .5)); }
    }
    t.pozo = (x, z, i) => { const P = porI.get(i); if (P) for (const b of P) { const dx = x - b.x, dz = z - b.z, u = (dx * b.s + dz * b.c) / b.la, v = (-dx * b.c + dz * b.s) / b.r; if (u * u + v * v < 1) return b; } return null; };
    // pisa: el auto tiene 1,6 m de ancho; devuelve qué toca alguna de sus ruedas
    t.pisa = (x, z, yaw, i) => { if (!porI.has(i)) return null; const s = Math.sin(yaw), c = Math.cos(yaw); return t.pozo(x + s * 1.28 + c * .8, z + c * 1.28 - s * .8, i) || t.pozo(x + s * 1.28 - c * .8, z + c * 1.28 + s * .8, i) || t.pozo(x, z, i); };
  }
  // pose sobre el camino
  t.pose = (s, lat) => { const i = Math.max(0, Math.min(n - 1, s)); const j = Math.floor(i), f = i - j, m = Math.min(n - 1, j + 1), a = hd[j]; const x = px[j] + (px[m] - px[j]) * f - Math.cos(a) * lat, z = pz[j] + (pz[m] - pz[j]) * f + Math.sin(a) * lat; return { x, z, y: t.height(x, z), yaw: a }; };
  t.grilla = slot => t.pose(start - 3 - Math.floor(slot / 2) * 2.4, slot % 2 ? 2.2 : -2.2);
  return t;
}
