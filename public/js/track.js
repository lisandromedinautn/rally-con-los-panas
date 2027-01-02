// Generador determinístico de tramos (sin dependencias: corre en Node y en el navegador)
import { temaDe, BACHES } from './stages.js';
import { edificar } from './edificios.js';
export const PIANO = 1.15, TIRA = { mojon: [.06, .035], flecha: [1.1, .1], publi: [1.5, .17], valla: [1.45, .12], fardo: [.6, .2], gomas: [.5, .22], cono: [.12, .015], barril: [.55, .2], gente: [.2, .05] }; // [medio ancho, velocidad que se pierde]
// camino de abajo: bordes sin baranda. LAB: desde dónde cae; PISO: dónde corre el camino de abajo; HONDO: cuánto baja. Todo en metros desde el eje
export const LAB = 8.5, PISO = [17, 26.5], HONDO = 7.5;
export const DS = 3, HW = 5, CS = 4, FAR = 72, MURO = 14.8; // MURO: guardarraíl de los de F1, en metros desde el eje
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
    const rmin = st.ida ? 16 : st.rapido ? 40 : RMIN, amp = st.ida ? (st.onda ?? 7) * (1 - att * .012) : (st.rapido ? 5 : st.zigzag ? 44 : 11 + st.dif * 3.4) * (1 - att * .012), onda = st.rapido ? 420 : st.zigzag || 215 - st.dif * 15, Q = rng(sd * 131 + att * 17), nc = st.rapido || st.ida ? 0 : Math.max(3, Math.round(st.largo / 1000 * (.45 + st.dif * .1))), cerr = st.ida ? (st.codos || []).map(([s, a]) => { const codo = Math.abs(a) > 20; return { s, codo, H: codo ? 54 : 92, l: 98, a }; }) : Array.from({ length: nc }, (_, i) => { const codo = Q() < .45, H = codo ? 50 + Q() * 12 : 88 + Q() * 22; return { s: .07 + .86 * (i + .25 + Q() * .5) / nc, codo, H, l: 92 + Q() * 22, a: (codo ? 27 + Q() * 9 : 15 + Q() * 5) * (Q() < .5 ? 1 : -1) * CERRADO * (1 - Math.max(0, att - 12) * .018) }; }); let k = st.largo / l0 * .95, L;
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
// Circuito cerrado: la vuelta tiene L puntos exactos y se repite; el punto i del camino es el i % L de la vuelta.
// Se arma una vuelta de más para que haya por dónde frenar después de la llegada
function trazadoCircuito(st) {
  const P = st.ruta.split(' ').map(c => c.split(',').map(v => -v)), m = P.length, L = Math.round(st.vuelta / DS), base = [], dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const tg = P.map((b, i) => { const a = P[(i + m - 1) % m], c = P[(i + 1) % m], u = dist(a, b), v = dist(b, c), x = (b[0] - a[0]) / u + (c[0] - b[0]) / v, y = (b[1] - a[1]) / u + (c[1] - b[1]) / v, h = Math.hypot(x, y) || 1; return [x / h, y / h]; });
  for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % m], s = tg[i], e = tg[(i + 1) % m], d = dist(a, b) * .37; for (let q = 0; q < 40; q++) { const t = q / 40, u = 1 - t; base.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * (a[k] + s[k] * d) + 3 * u * t * t * (b[k] - e[k] * d) + t * t * t * b[k])); } }
  // L puntos a la misma distancia, a escala para que la vuelta mida justo
  const igualar = V => { const n = V.length; let tot = 0; for (let i = 0; i < n; i++) tot += dist(V[i], V[(i + 1) % n]); const esc = L * DS / tot, paso = tot / L, o = []; let ac = 0, i = 0; for (let q = 0; q < L; q++) { const s = q * paso; while (ac + dist(V[i % n], V[(i + 1) % n]) < s) { ac += dist(V[i % n], V[(i + 1) % n]); i++; } const a = V[i % n], b = V[(i + 1) % n], f = (s - ac) / dist(a, b); o.push([(a[0] + (b[0] - a[0]) * f) * esc, (a[1] + (b[1] - a[1]) * f) * esc]); } return o; };
  const giro = (V, i) => { const n = V.length, a = V[(i + n - 1) % n], b = V[i], c = V[(i + 1) % n], x = Math.atan2(b[0] - a[0], b[1] - a[1]), y = Math.atan2(c[0] - b[0], c[1] - b[1]); return Math.atan2(Math.sin(y - x), Math.cos(y - x)); };
  const rmin = st.rapido ? 24 : 16; let V = igualar(base);
  for (let r = 0; r < 6; r++) { for (let v = 0; v < 500; v++) { let mal = 0; for (let i = 0; i < L; i++) if (Math.abs(giro(V, i)) / DS > 1 / rmin) { mal++; for (let j = i - 4; j <= i + 4; j++) { const a = V[(j + L - 1) % L], b = V[(j + L) % L], c = V[(j + L + 1) % L]; b[0] = b[0] * .5 + (a[0] + c[0]) * .25; b[1] = b[1] * .5 + (a[1] + c[1]) * .25; } } if (!mal) break; } V = igualar(V); }
  // la línea de largada va en el índice 24
  const n = Math.max(3, st.vueltas + 1) * L, px = new Float32Array(n), pz = new Float32Array(n), hd = new Float32Array(n), k = new Float32Array(n), h1 = [], pt = i => V[(i - 24 + 2 * L) % L];
  for (let i = 0; i <= L; i++) { const p = pt(i - 1 + L), q = pt(i + 1); let h = Math.atan2(q[0] - p[0], q[1] - p[1]); if (i) h = h1[i - 1] + Math.atan2(Math.sin(h - h1[i - 1]), Math.cos(h - h1[i - 1])); h1.push(h); }
  for (let i = 0; i < n; i++) { const p = pt(i); px[i] = p[0]; pz[i] = p[1]; hd[i] = h1[i % L] + (h1[L] - h1[0]) * Math.floor(i / L); }
  for (let i = 0; i < n; i++) { const j = i % L + L; k[i] = -(hd[j + 1] - hd[j - 1]) / (2 * DS); }
  for (let i = 0; i < L; i += 2) for (let j = i + 14; j < L; j += 2) { const s = Math.min(j - i, L - j + i), min = s < 14 ? 0 : s < 40 ? 24 : 34; if (Math.hypot(px[i] - px[j], pz[i] - pz[j]) < min) throw new Error(`${st.nombre}: el camino se toca en ${i} y ${j}`); }
  const una = []; for (let i = 0; i < L;) { if (Math.abs(k[i]) < 1 / 170) { i++; continue; } const d = Math.sign(k[i]); let j = i, pico = 0, ang = 0; while (j < L && k[j] * d > 1 / 190) { pico = Math.max(pico, Math.abs(k[j])); ang += Math.abs(k[j]) * DS; j++; } const Rm = 1 / pico; if (ang > .22) una.push({ i, n: Math.max(4, j - i), dir: d, sev: Rm < 21 && ang > 2 ? 1 : Rm < 30 ? 2 : Rm < 47 ? 3 : Rm < 74 ? 4 : Rm < 115 ? 5 : 6 }); i = Math.max(j, i + 1); }
  return { n, L, px, pz, hd, k, notes: una, R: rng(st.seed * 7919) };
}
// lugar para lo más grande del decorado: en un circuito, el hueco más grande de adentro; en un tramo de ida, lo más al medio que se pueda sin quedar encima del camino
export function hueco(T, G, L0, paso) {
  const dentro = (x, z) => { let c = false; for (let i = 0, j = L0 - 1; i < L0; j = i++) if ((T.pz[i] > z) !== (T.pz[j] > z) && x < (T.px[j] - T.px[i]) * (z - T.pz[i]) / (T.pz[j] - T.pz[i]) + T.px[i]) c = !c; return c; }, m = { d: 0 }; let cx = 0, cz = 0, cerca = 1e9;
  for (let i = 0; i < L0; i++) { cx += T.px[i] / L0; cz += T.pz[i] / L0; }
  for (let j = 0; j < G.nz; j += 4) for (let i = 0; i < G.nx; i += 4) {
    const x = G.x0 + i * CS, z = G.z0 + j * CS, r = Math.hypot(x - cx, z - cz); if (T.L ? !dentro(x, z) : r >= cerca) continue;
    let d = 1e9; for (let k = 0; k < L0; k += paso) d = Math.min(d, Math.hypot(T.px[k] - x, T.pz[k] - z));
    if (T.L ? d > m.d : d > 70) { Object.assign(m, { d, x, z }); cerca = r; }
  }
  return m;
}
export function trazado(st) {
  if (st.vueltas) return trazadoCircuito(st); if (st.ruta) return trazadoRuta(st); const { seed, largo, tipo } = st;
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
  const T = temaDe(st), { n, L = 0, px, pz, hd, k, notes, R } = trazado(st), sd = st.seed, V1 = L || n /* puntos de la vuelta, o del tramo entero */, amp = T.amp * (st.relieve || (L || st.ida ? .5 : 1)), llano = st.fecha === 5, muro = llano ? MURO : st.muro || 0, v = i => L ? (i + 4 * L) % L : i; // v: índice dentro de la vuelta
  const hills = (x, z) => amp * (noise(x / 210, z / 210, sd) * 1.5 + noise(x / 75, z / 75, sd + 1) * .55 + noise(x / 19, z / 19, sd + 2) * .06);
  let py = new Float32Array(n); for (let i = 0; i < n; i++) py[i] = hills(px[i], pz[i]);
  // perfil: alturas fijas de la vuelta, en [parte de la vuelta, metros]; adentro la ciudad acompaña y afuera cae al mar
  const pf = st.perfil, dentro = pf ? L ? -Math.sign(hd[L] - hd[0]) : st.dentro || 1 : 0; if (pf) for (let i = 0; i < n; i++) { const f = v(i) / V1; let j = pf.length - 1; while (j > 0 && pf[j][0] > f) j--; const [a, ya] = pf[j], [b, yb] = pf[j + 1] || [1 + pf[0][0], pf[0][1]]; py[i] += ya + (yb - ya) * sstep(a, b, f); }
  for (let p = 0; p < 3; p++) { const q = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0, w = 0; for (let j = -14; j <= 14; j++) { const m = L ? (i + j + n) % n : i + j; if (m >= 0 && m < n) { s += py[m]; w++; } } q[i] = s / w; } py = q; }
  // rasantes con salto, solo en rectas
  if (st.saltos || !L && !st.ida) for (let i = 60; i < (L || n) - 60; i++) {
    let recto = true; for (let j = -6; j <= 9; j++) if (Math.abs(k[i + j]) > .004) { recto = false; break; }
    if (recto && R() < .3) {
      const H = 1.1 + R() * .6; for (let j = -9; j <= 9; j++) { const d = j * DS; const h = H * Math.exp(-d * d / 105); for (let q = i + j; q < n; q += L || n) py[q] += h; }
      notes.push({ i: i - 4, n: 8, salto: true }); i += 60;
    }
  }
  if (L) { const una = notes.splice(0); for (let q = 0; q < n / L; q++) for (const a of una) notes.push({ ...a, i: a.i + q * L }); }
  notes.sort((a, b) => a.i - b.i);
  // puentes: de 0 (tierra firme) a 1 (en el aire) en cada punto de la vuelta; nivel: altura del río de abajo
  const pu = new Float32Array(L || n), nivel = st.puentes ? Math.min(...py) - (st.mar || 5) : null; for (const [a, b] of st.puentes || []) for (let i = Math.round(a * pu.length); i <= b * pu.length; i++) pu[i % pu.length] = Math.min(1, (i - a * pu.length + 1) / 4, (b * pu.length - i + 1) / 4);
  // la tierra firme sigue unos metros por debajo del puente y llega a su altura: sin pozos al costado de la entrada ni de la salida
  const firme = !!st.puentes, vp = i => L ? (i + L) % L : Math.max(0, Math.min(n - 1, i)), hoyo = firme ? pu.map((_, i) => { let m = 1; for (let d = -5; d <= 5; d++) m = Math.min(m, pu[vp(i + d)]); return m; }) : pu, boca = firme ? pu.map((_, i) => { let m = 0; for (let d = -7; d <= 7; d++) if (pu[vp(i + d)] > 0) m = Math.max(m, Math.min(1, (8 - Math.abs(d)) / 4)); return m * (pu[i] > .3 ? 0 : 1); }) : null;
  // caídas: [desde, hasta, lado] en partes de la vuelta. hondo: cuántos metros baja el camino de abajo en cada punto; al final sube y vuelve a la pista
  const caida = st.caidas ? new Int8Array(V1) : null, hondo = st.caidas ? new Float32Array(V1) : null; for (const [a, b, s] of st.caidas || []) { const i0 = Math.round(a * V1), i1 = Math.round(b * V1); for (let i = i0; i <= i1; i++) { caida[i % V1] = s; hondo[i % V1] = (st.mar ? py[i] - nivel + .02 + .2 * Math.sin(i * .4) : HONDO) * sstep(0, 9, i - i0) * (1 - sstep(i1 - 34, i1 - 4, i)); } } // en los puertos el camino de abajo va a ras del agua
  // ancho: a cuántos metros del eje está la pared de cada lado. Se abre en las caídas y se cierra de a poco al final, para que el de abajo vuelva a la pista
  const abre = muro && caida ? [-1, 1].map(s => { const A = new Float32Array(V1).fill(muro); for (const [a, b, q] of st.caidas) if (q === s) for (let i0 = Math.round(a * V1), i1 = Math.round(b * V1), i = i0 - 2; i < i1 + 8; i++) A[(i + V1) % V1] = muro + (PISO[1] + 4.6 - muro) * Math.min(1, (i - i0 + 2) / 6) * Math.min(1, (i1 + 8 - i) / 28); return A; }) : null;
  const start = 24, finish = L ? start + st.vueltas * L : n - 26;

  // grilla de terreno
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (let i = 0; i < n; i++) { x0 = Math.min(x0, px[i]); x1 = Math.max(x1, px[i]); z0 = Math.min(z0, pz[i]); z1 = Math.max(z1, pz[i]); }
  x0 = Math.floor(x0 / CS) * CS - 260; z0 = Math.floor(z0 / CS) * CS - 260;
  const nx = Math.ceil((x1 + 260 - x0) / CS) + 1, nz = Math.ceil((z1 + 260 - z0) / CS) + 1;
  const g = { x0, z0, nx, nz, h: new Float32Array(nx * nz), near: new Int32Array(nx * nz).fill(-1), dist: new Float32Array(nx * nz).fill(FAR + 1) };
  const sw = new Float32Array(nx * nz), sy = new Float32Array(nx * nz), rc = Math.ceil(FAR / CS);
  for (let i = L; i < (L ? 2 * L : n); i++) { // en los circuitos alcanza con la segunda vuelta: tiene camino a los dos lados
    const ci = Math.round((px[i] - x0) / CS), cj = Math.round((pz[i] - z0) / CS);
    for (let b = -rc; b <= rc; b++) for (let a = -rc; a <= rc; a++) {
      const gx = ci + a, gz = cj + b, o = gz * nx + gx, dx = x0 + gx * CS - px[i], dz = z0 + gz * CS - pz[i], d2 = dx * dx + dz * dz;
      if (d2 > FAR * FAR) continue;
      const w = 1 / (d2 * d2 + 400); sw[o] += w; sy[o] += w * py[i];
      const d = Math.sqrt(d2); if (d < g.dist[o]) { g.dist[o] = d; g.near[o] = i; }
    }
  }
  const t = { st, T, n, L, px, py, pz, hd, k, notes, start, finish, len: (finish - start) * DS, g, primero: i => i < 0 ? 0 : v(i), vuelta: s => Math.max(1, Math.min(st.vueltas || 1, L ? 1 + Math.floor((s - start) / L) : 1)) };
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
  // metros de caída de ese lado del camino, o 0 si no hay
  t.hondo = (i, lat) => caida && i >= 0 && caida[v(i)] * lat > 0 ? hondo[v(i)] : 0; t.caida = i => caida ? caida[v(i)] : 0;
  t.ancho = (i, lat) => abre && i >= 0 ? abre[lat > 0 ? 1 : 0][v(i)] : muro;
  t.nearest = (x, z, out) => { const i = g.near[cell(x, z)]; if (i < 0) { out.i = -1; out.d = 999; out.lat = 999; out.y = 0; out.f = 0; return out; } return t.refine(x, z, i, 3, out); };
  const tmp = {}, plaza = pf ? new Uint8Array(nx * nz) : null;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const o = j * nx + i, x = x0 + i * CS, z = z0 + j * CS; let hl = hills(x, z) - (pf && !st.tierra ? 16 : 0);
    if (g.near[o] < 0) { g.h[o] = hl; continue; }
    t.refine(x, z, g.near[o], 1, tmp);
    const d = Math.min(tmp.d, Math.abs(tmp.lat) + 1), av = sy[o] / sw[o], base = tmp.y + (av - tmp.y) * sstep(HW + 2, HW + 20, d);
    if (pf && !st.mar && (st.tierra || tmp.lat * dentro > 0)) plaza[o] = 1, hl = av + (noise(x / 40, z / 40, sd + 8) - .5) * 4;
    g.h[o] = base + (hl - base) * sstep(pf ? HW + 10 : HW + 3, pf ? 64 : 58, d) - .45 * (1 - sstep(HW + 1, HW + 7, d)) * (boca ? 1 - .9 * boca[v(g.near[o])] : 1) + (d > HW + 5 && !(boca && d < 14 && (boca[v(g.near[o])] || pu[v(g.near[o])])) ? (noise(x / 9, z / 9, sd + 5) - .4) * 1.1 * (llano || st.vereda ? sstep(16, 30, d) : 1) : 0) - (st.vereda ? .5 * sstep(HW + 5, HW + 9, d) : 0); // los de F1 tienen la escapatoria lisa
    if (caida && caida[v(g.near[o])] * tmp.lat > 0) { const q = v(g.near[o]), l = Math.abs(tmp.lat), H = hondo[q], bor = Math.min(1, H / 2 + .25), y = tmp.y - H * (st.mar ? sstep(HW + .4, 13.5, l) : sstep(LAB - 1, PISO[0] - .5, l)) + (H + 3) * sstep(PISO[1] + (st.mar ? 5 : 0), PISO[1] + (st.mar ? 12 : 8), l); g.h[o] += (y - g.h[o]) * bor * (st.mar ? sstep(HW, HW + 1.2, l) : sstep(HW + 1, HW + 3, l)) * (1 - sstep(PISO[1] + 8, 58, l)); }
    const w = nivel === null ? 0 : hoyo[v(g.near[o])]; if (w > 0) g.h[o] += (Math.min(g.h[o], nivel - 3.5) - g.h[o]) * w * sstep(HW + .5, HW + 4, d) * (1 - sstep(46, 62, d));
  }
  // el medio de la ciudad, lejos de todo el camino, se rellena con la altura de los vecinos
  if (pf && !st.mar) for (let otra = true; otra;) { otra = false; const nuevos = []; for (let o = nx; o < nx * (nz - 1); o++) if (g.near[o] < 0 && !plaza[o]) { let h = 0, w = 0; for (const q of [o - 1, o + 1, o - nx, o + nx]) if (plaza[q]) { h += g.h[q]; w++; } if (w) nuevos.push([o, h / w]); } for (const [o, h] of nuevos) { g.h[o] = h; plaza[o] = 1; otra = true; } }
  t.gridH = (x, z) => {
    const u = Math.max(0, Math.min(nx - 1.001, (x - x0) / CS)), v = Math.max(0, Math.min(nz - 1.001, (z - z0) / CS)), i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * nx + i, h = g.h;
    // misma triangulación que la malla visible
    return a + b <= 1 ? h[o] + (h[o + 1] - h[o]) * a + (h[o + nx] - h[o]) * b : h[o + nx + 1] + (h[o + nx] - h[o + nx + 1]) * (1 - a) + (h[o + 1] - h[o + nx + 1]) * (1 - b);
  };
  const q = {};
  t.height = (x, z) => {
    t.nearest(x, z, q); const l = Math.abs(q.lat);
    if (nivel !== null && q.i >= 0 && l < muro + 1 && q.d < muro + 3 && pu[v(q.i)] > 0) return q.y; // tablero del puente
    if (q.i < 0 || l > HW + 3 || q.d > HW + 5) return t.gridH(x, z);
    return l <= HW ? q.y : q.y + (t.gridH(x, z) - q.y) * (l - HW) / 3;
  };
  // piso mixto: adoquín en los pueblos, tierra en el bosque. agarre: cuánto agarra el camino en cada punto
  const bonete = T.bajos === 'bonete', enZona = (Z, i) => { const f = v(i) / (L || n); return Z.some(([a, b]) => f >= a && f <= b || f + 1 <= b); };
  if (st.adoquin) { t.adoquin = i => i >= 0 && enZona(st.adoquin, i); t.agarre = i => t.adoquin(i) ? 1.3 : T.mu; }
  const cerezo = T.bajos === 'cerezo';
  // vegetación
  const bolsa = []; for (const [k2, c] of Object.entries(T.plantas)) for (let i = 0; i < c; i++) bolsa.push(k2);
  t.plantas = []; const hash = new Map();
  for (let i = 0; i < (L || n); i++) for (let side = -1; side <= 1; side += 2) {
    let c = T.dens / 2; c = Math.floor(c) + (R() < c % 1 ? 1 : 0);
    while (c-- > 0) {
      const lat = side * (HW + 3 + Math.pow(R(), 1.5) * 58), kind = bolsa[R() * bolsa.length | 0], s = .75 + R() * .6, rot = R() * 6.283, off = R() * DS;
      const sn = Math.sin(hd[i]), cs = Math.cos(hd[i]), x = px[i] - cs * lat + sn * off, z = pz[i] + sn * lat + cs * off;
      t.nearest(x, z, q); const minD = kind === 'arbusto' ? HW + 1.8 : kind === 'roca' ? HW + 4 : HW + 2.8; if (muro && q.d < (abre ? t.ancho(q.i, q.lat) : muro) + (st.vereda || 1.6)) continue; if (caida && q.i >= 0 && caida[v(q.i)] * q.lat > 0 && q.d < PISO[1] + 2) continue; // en los de F1, nada plantado antes del guardarraíl
     
      if (cerezo && q.i >= 0 && pu[v(q.i)] > 0 && q.d < 26) continue; // nada pegado a los puentes: las copas atraviesan la baranda
      if (bonete && kind !== 'arbusto' && q.d < HW + 9) continue; // paseo: el que se va al pasto no se encuentra un tronco enseguida
      if (q.d < minD || ((i < start + 14 || i > (L ? start + L : finish) - 10) && Math.abs(lat) < HW + 9)) continue;
      const r = kind === 'arbusto' ? 0 : kind === 'roca' ? .85 * s : .42 * s;
      const p = { x, z, y: t.gridH(x, z) - .12, kind, s, rot, r, i }; t.plantas.push(p);
      if (r) { const key = (x >> 3) + ',' + (z >> 3); let L = hash.get(key); if (!L) hash.set(key, L = []); L.push(p); }
    }
  }
  t.solidos = (x, z, fn) => { const a = x >> 3, b = z >> 3; for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const L = hash.get(i + ',' + j); if (L) for (const p of L) fn(p); } };
  // arcos sobre el camino (Altacumbre y Marcha de Hierro): el dibujo sale de esta lista y cada pata es un sólido redondo
  t.arcos = []; const plantar = p => {
    const choca = o => o.kind !== 'arco' && Math.hypot(o.x - p.x, o.z - p.z) < p.r + o.r + 1; t.plantas = t.plantas.filter(o => !choca(o)); for (const [c, Q] of hash) hash.set(c, Q.filter(o => !choca(o)));
    const key = (p.x >> 3) + ',' + (p.z >> 3); if (!hash.has(key)) hash.set(key, []); hash.get(key).push(p);
  };
  // y en todos los mapas, los postes de la meta (o de la largada y la llegada)
  t.metas = (L ? [start] : [start, finish]).map(i => ({ i, x: px[i], y: py[i], z: pz[i], rot: hd[i], patas: [-1, 1].map(s => ({ x: px[i] - Math.cos(hd[i]) * s * (HW + 1.6), z: pz[i] + Math.sin(hd[i]) * s * (HW + 1.6), r: .62, i, kind: 'arco' })) })); for (const a of t.metas) a.patas.forEach(plantar);
  if ((L || st.ida) && (T.cantera || T.bajos === 'hierro')) {
    const hierro = !T.cantera, [pata, r, sep, borde, lib] = hierro ? [HW + 6, 1.9, 45, 30, HW + 4.1] : [HW + 2.9, 1.15, 75, 45, HW + 2], al = (i, l) => [px[i] - Math.cos(hd[i]) * l, pz[i] + Math.sin(hd[i]) * l], ve = hierro ? HW + 5.6 : HW + 3;
    // en la de Hierro, lejos del final de cada caída: por ahí vuelven a la pista los que vienen de abajo
    const firme = i => { if (caida) for (let d = -24; d <= 5; d++) if (t.caida(i + d)) return false; return true; }, recta = i => hierro ? Math.abs(k[i]) < .02 : [-2, 0, 2].every(d => Math.abs(k[i + d]) < .012);
    let ult = -99; for (let i = borde; i < V1 + (hierro || !L ? 0 : 1) - borde; i++) if (i - ult > sep && firme(i) && recta(i) && [-1, 1].every(s => t.nearest(...al(i, s * ve), q).d > lib)) { ult = i; t.arcos.push({ i, x: px[i], y: py[i], z: pz[i], rot: hd[i], patas: [-1, 1].map(s => { const [x, z] = al(i, s * pata); return { x, z, r, i, kind: 'arco' }; }) }); }
    for (const a of t.arcos) a.patas.forEach(plantar);
  }
  // el árbol abuelo: el camino pasa entre las dos raíces, en el punto más recto cerca de su lugar
  if (bonete) { const c = Math.round(st.zonas.arbol * V1); let m = null; for (let i = c - 26; i <= c + 26; i++) { let k2 = 0; for (let d = -5; d <= 5; d++) k2 = Math.max(k2, Math.abs(k[i + d])); if (!m || k2 < m[0]) m = [k2, i]; } const i = m[1]; t.arcos.push({ i, x: px[i], y: py[i], z: pz[i], rot: hd[i], patas: [-1, 1].map(s => ({ x: px[i] - Math.cos(hd[i]) * s * (HW + 6), z: pz[i] + Math.sin(hd[i]) * s * (HW + 6), r: 3.4, i, kind: 'arco' })) }); t.arcos[0].patas.forEach(plantar); }
  // baches (st.baches, o BACHES si no dice), y charcos (en la nieve, placas de hielo): siempre de un lado, para que quede por dónde esquivar
  { const D = { RIPIO: 5, TIERRA: 7, BARRO: 11, ARENA: 1.5, ASFALTO: 5, SAL: 5, NIEVE: 7 }[T.sup] || 3, km = (L || n) * DS / 1000 * (T.lluvia ? 1.9 : 1), B = rng(sd * 977 + 5), hielo = T.sup === 'NIEVE', Bz = t.baches = [], porI = new Map(), usado = new Uint8Array(n), saltos = notes.filter(q => q.salto), nb = st.baches ?? BACHES;
    const pon = (tipo, i, lat, r, la) => { const a = hd[i], b = { tipo, i, lat, r, la, x: px[i] - Math.cos(a) * lat, z: pz[i] + Math.sin(a) * lat, s: Math.sin(a), c: Math.cos(a), sem: Bz.length }; Bz.push(b); const m = Math.ceil(la / DS) + 1; for (let j = i - m; j <= i + m; j++) { const o = v(j); if (!porI.has(o)) porI.set(o, []); porI.get(o).push(b); usado[Math.max(0, Math.min(n - 1, j))] = 1; } }, libre = (i, m) => { for (let j = i - m; j <= i + m; j++) if (usado[Math.max(0, Math.min(n - 1, j))]) return false; return !saltos.some(q => Math.abs(q.i - i) < 16); };
    for (const [tipo, dens] of [['charco', D * (bonete || cerezo || T.arido && !hielo && T.sup !== 'SAL' ? .3 : 1)], ['bache', 0]]) for (let q = tipo === 'bache' ? nb : Math.round(km * dens), z = 0; q > 0 && z < 2000; z++) {
      const i = start + 22 + (B() * ((L || finish - start) - 40) | 0); if (!libre(i, tipo === 'bache' && nb - q >= BACHES ? 2 : 7) /* los agregados pueden ir más juntos, para que entren todos */ || Math.abs(k[i]) > 1 / 24) continue; const lado = B() < .5 ? -1 : 1; q--;
      if (tipo === 'charco') { const r = 1.3 + B() * .85; pon(hielo ? 'hielo' : 'charco', i, lado * (HW - .5 - r - B() * .7), r, r * (1.15 + B() * .8)); } else { const r = .52 + B() * .42; pon('bache', i, lado * (.7 + B() * 3), r, r * (.9 + B() * .5)); }
    }
    t.pozo = (x, z, i) => { const P = porI.get(v(i)); if (P) for (const b of P) { const dx = x - b.x, dz = z - b.z, u = (dx * b.s + dz * b.c) / b.la, v = (-dx * b.c + dz * b.s) / b.r; if (u * u + v * v < 1) return b; } return null; };
    // pisa: el auto tiene 1,6 m de ancho; devuelve qué toca alguna de sus ruedas
    t.pisa = (x, z, yaw, i) => { if (!porI.has(v(i))) return null; const s = Math.sin(yaw), c = Math.cos(yaw); return t.pozo(x + s * 1.28 + c * .8, z + c * 1.28 - s * .8, i) || t.pozo(x + s * 1.28 - c * .8, z + c * 1.28 + s * .8, i) || t.pozo(x, z, i); };
  }
  // pianos: qué costado tiene cordón en cada punto (1 = lat positiva, 2 = negativa); por dentro de la curva y a la salida, por fuera
  t.pianos = new Uint8Array(n);
  if (T.sup === 'ASFALTO' || L) for (const a of notes) if (!a.salto && a.sev <= 4) for (const [d, p, q] of [[a.dir, 0, a.n], [-a.dir, a.n * .55 | 0, a.n + 5]]) for (let i = Math.max(0, a.i + p); i < Math.min(n, a.i + q); i++) t.pianos[i] |= d > 0 ? 1 : 2;
  t.enPiano = (i, lat) => { if (i < 0) return false; const l = Math.abs(lat); return l > HW - .7 && l < HW + PIANO + .6 && !!(t.pianos[i] & (lat > 0 ? 1 : 2)); };
  let D2 = null, HT = null;
  // cosas que se llevan por delante: carteles, mojones, vallas, fardos, gomas y conos. m: medio ancho, f: cuánta velocidad se pierde
  {
    const B = rng(sd * 613 + 7), N = L || n, D = t.tirables = [], H = new Map(), nv = T.sup === 'NIEVE', asf = T.sup === 'ASFALTO', cur = notes.filter(a => !a.salto && a.i < N);
    D2 = D; HT = H;
    const puerto = T.bajos === 'turbio', pon = (tipo, i, lat, giro = 0, v = 0) => {
      if (bonete && tipo !== 'mojon') return; // en el bosque, en las curvas hay setas que rebotan
      if (cerezo && tipo !== 'mojon' && tipo !== 'flecha') return; // camino de peregrinos: ni publicidad ni conos
      if (puerto) { if (tipo === 'publi' || tipo === 'valla') return; if (tipo === 'gomas' || tipo === 'cono') tipo = 'barril'; }
      if (muro && Math.abs(lat) > muro - .6 || caida && t.caida(i) * lat > 0 && tipo !== 'mojon') return; const [m, f] = TIRA[tipo]; i = Math.max(0, Math.min(n - 1, i)); const a = hd[i], x = px[i] - Math.cos(a) * lat, z = pz[i] + Math.sin(a) * lat, rot = a + giro; let ok = true;
      for (const u of m > .5 ? [-m, 0, m] : [0]) if (t.nearest(x + Math.cos(rot) * u, z - Math.sin(rot) * u, q).d < HW + 1) ok = false; if (!ok) return; t.solidos(x, z, p => { if (Math.hypot(p.x - x, p.z - z) < p.r + m + .3) ok = false; });
      const key = (x >> 3) + ',' + (z >> 3); if (ok) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const p of H.get(((x >> 3) + c) + ',' + ((z >> 3) + b)) || []) if (Math.hypot(p.x - x, p.z - z) < (p.tipo === tipo ? .35 : .5) + Math.max(p.m, m)) ok = false; if (!ok) return;
      const p = { tipo, i, x, z, y: t.height(x, z), rot, m, f, v, caido: null }; D.push(p); if (!H.has(key)) H.set(key, []); H.get(key).push(p);
    };
    for (const a of cur) { if (a.sev <= 3) for (let k = 2; k < a.n; k += 4) pon('flecha', a.i + k, -a.dir * (HW + 1.9), 0, a.dir);
      if (a.sev <= 2) { const c = a.i + (a.n >> 1); for (let k = -2; k <= 2; k++) pon(L ? 'gomas' : 'fardo', c + k, -a.dir * (HW + 3.7), Math.PI / 2, k + 2); for (const k of [-2, 0, 2]) if (B() < .7) pon('cono', c + k, a.dir * (HW + 1.7)); } }
    for (let i = 6; i < N - 6; i += Math.abs(k[i]) > .012 ? 5 : asf || nv ? 12 : 16) for (const s of [-1, 1]) pon('mojon', i, s * (HW + 1.75));
    // en el puerto, grupos de barriles al borde de la calle: el que se abre de más los lleva puestos y pierde velocidad
    if (puerto) for (let i = start + 16; i < N - 20; i += 7 + (B() * 9 | 0)) { const s = B() < .5 ? -1 : 1, m = 1 + (B() * 3 | 0); for (let j = 0; j < m; j++) pon('barril', i + j, s * (HW + 1.65 + B() * .9), B() * 6, B() * 2 | 0); }
    // publicidad cerca de la largada y la llegada, y de a ratos en las rectas
    for (const b of L ? [start] : [start, finish]) for (const d of [-20, 13, 17, 21, 25]) for (const s of [-1, 1]) pon('publi', b + d, s * (HW + 3.3), -s * 1.15, B() * 8 | 0);
    for (let i = start + 40; i < N - 30; i += 16 + (B() * (L ? 14 : 45) | 0)) if (Math.abs(k[i]) < .008) { const s = B() < .5 ? -1 : 1, v = B() * 8 | 0; for (let j = 0; j < (L ? 3 : 1 + (B() * 2 | 0)); j++) pon('publi', i + j * 2, s * (HW + 2.9), -s * 1.15, (v + j) % 8); }
    // tramos de valla de madera (en la nieve, red naranja) que acompañan el camino
    for (let i = start + 20; i < N - 20; i++) for (const s of [-1, 1]) if (noise(i / 26, s * 7.3, sd + 61) > (T.arido && !nv ? .74 : .6)) pon('valla', i, s * (HW + 5.2), Math.PI / 2);
    t.cercaTira = (x, z, fn) => { const a = x >> 3, b = z >> 3; for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const Q = H.get(i + ',' + j); if (Q) for (const p of Q) if (!p.caido) fn(p); } };
    // tumba lo que toca un auto en esa pose; devuelve lo que tiró
    t.tumbar = (x, z, yaw, vx, vz) => { let R = null; const s = Math.sin(yaw), c = Math.cos(yaw); t.cercaTira(x, z, p => { const cr = Math.cos(p.rot), sr = Math.sin(p.rot); for (const e of [1.15, -1.15]) { const dx = x + s * e - p.x, dz = z + c * e - p.z, u = Math.max(0, Math.abs(dx * cr - dz * sr) - p.m), w = dx * sr + dz * cr; if (u * u + w * w < .92) { p.caido = { t: 0, vx, vz }; t.nuevos.push(p); (R ||= []).push(p); break; } } }); return R; };
    // el público lo planta el mundo al dibujarse: se voltea igual que las demás cosas, y si se rehace el mundo reemplaza al anterior
    t.gente = []; t.ponerGente = L => { if (t.gente.length) for (const [c, Q] of H) H.set(c, Q.filter(p => p.tipo !== 'gente')); t.gente = L; for (const p of L) { const key = (p.x >> 3) + ',' + (p.z >> 3); Object.assign(p, { tipo: 'gente', m: TIRA.gente[0], f: TIRA.gente[1], caido: null }); if (!H.has(key)) H.set(key, []); H.get(key).push(p); } };
    t.nuevos = []; t.reponer = () => { for (const p of D) p.caido = null; for (const p of t.gente) p.caido = null; t.nuevos.length = 0; t.repuesto = (t.repuesto || 0) + 1; };
  }
  // pose sobre el camino
  // lo que frena de verdad al auto: el guardarraíl en los de F1, y en los otros circuitos las tribunas de la recta (cajas con el frente en x,z)
  t.muro = muro; t.filo = st.mar && caida ? HW + 1.2 : 0; t.gradas = []; t.puente = i => pu[v(i)]; t.nivel = nivel; t.dentro = dentro;
  t.pose = (s, lat) => { const i = Math.max(0, Math.min(n - 1, s)); const j = Math.floor(i), f = i - j, m = Math.min(n - 1, j + 1), a = hd[j]; const x = px[j] + (px[m] - px[j]) * f - Math.cos(a) * lat, z = pz[j] + (pz[m] - pz[j]) * f + Math.sin(a) * lat; return { x, z, y: t.height(x, z), yaw: a }; };
  if (L && !muro && !bonete) for (const s of [-1, 1]) for (const d of [-22, -16, -10, 9, 15]) { const p = t.pose(start + d, s * (HW + 11)), p1 = t.pose(start + d, s * (HW + 16)); if (t.nearest(p.x, p.z, {}).d < HW + 9 || t.nearest(p1.x, p1.z, {}).d < HW + 9) continue; t.gradas.push({ x: p.x, z: p.z, y: Math.min(t.gridH(p.x, p.z), t.gridH(p1.x, p1.z)) - .1, rot: Math.atan2(-Math.cos(p.yaw) * s, Math.sin(p.yaw) * s) }); }
  // edificios: último, con sorteo propio, para no mover nada de lo anterior. Lo plantado que quedaba adentro se saca
  edificar(t, rng(sd * 389 + 23), { HW }); if (t.edificios.length) { const libre = p => p.kind === 'arco' || !t.enEdif(p.x, p.z, p.r + .4); t.plantas = t.plantas.filter(libre); for (const [c, Q] of hash) hash.set(c, Q.filter(libre)); }
  // setas que rebotan: por fuera de las curvas, a unos pasos del camino. Devuelven el auto a la pista casi sin sacarle velocidad
  if (bonete) {
    const H = new Map(), S = t.setas = [], B = rng(sd * 271 + 9); t.botes = [];
    for (const a of notes) if (!a.salto && a.i < V1) for (let j = -1; j <= a.n + 2; j += 2) { const i = v(a.i + j), l = -a.dir * (HW + 3.1 + B() * .3), x = px[i] - Math.cos(hd[i]) * l, z = pz[i] + Math.sin(hd[i]) * l, r = .9 + B() * .18; if (t.nearest(x, z, q).d < HW + 2.9 || t.enEdif(x, z, r + 1.9) || S.some(o => Math.hypot(o.x - x, o.z - z) < o.r + r + 2.2)) continue; let ok = true; t.solidos(x, z, p => { if (Math.hypot(p.x - x, p.z - z) < p.r + r + 1.9) ok = false; }); if (!ok) continue; const p = { x, z, y: t.height(x, z), r, i, v: B() * 3 | 0, rot: B() * 6.28, k: S.length }; S.push(p); const key = (x >> 3) + ',' + (z >> 3); if (!H.has(key)) H.set(key, []); H.get(key).push(p); }
    t.setaCerca = (x, z, fn) => { const a = x >> 3, b = z >> 3; for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) { const Q = H.get(i + ',' + j); if (Q) for (const p of Q) fn(p); } };
    const libre = p => { let ok = true; t.setaCerca(p.x, p.z, o => { if (Math.hypot(o.x - p.x, o.z - p.z) < o.r + .25) ok = false; }); return ok; }; for (const p of D2) if (!libre(p)) p.fuera = true; if (D2.some(p => p.fuera)) { for (const [c, Q] of HT) HT.set(c, Q.filter(p => !p.fuera)); for (let i = D2.length - 1; i >= 0; i--) if (D2[i].fuera) D2.splice(i, 1); }
  }
  t.grilla = slot => t.pose(start - 3 - Math.floor(slot / 2) * 2.4, slot % 2 ? 2.2 : -2.2);
  return t;
}
