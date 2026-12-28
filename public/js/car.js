// Autos: carrocería curva generada por secciones + librea pintada en un canvas (pasarruedas y ventanas se recortan con el alfa)
import * as THREE from '../lib/three.module.js';
import { unir, caja, cil, bola, cartel, M } from './geo.js';
export const COLORES = [[0xd9141c, 0xffd84a], [0x1750e0, 0xd8f23a], [0xffb000, 0x17181c], [0x0f9a52, 0xffffff], [0xf2f3f0, 0xe0202a], [0x6a2bd0, 0x6fffd0], [0xff5f0a, 0x102c4c], [0x10aebf, 0xffffff], [0x23262e, 0xff6a13], [0xff4f98, 0x20222a]];
export const MODELOS = ['Hatch', 'Sedán', 'Clásico'];
export const hexa = n => '#' + n.toString(16).padStart(6, '0');
const css = (n, k) => { const c = new THREE.Color(n); k > 0 ? c.lerp(new THREE.Color(0xffffff), k) : c.lerp(new THREE.Color(0), -k); return '#' + c.getHexString(); };
// a: trompa, b: cola, w: medio ancho, tapa: perfil [z, alto], cab: base parabrisas / techo / luneta [z, medio ancho, alto]
const FORMA = [
  { a: 2.0, b: -1.93, w: .87, red: .15, tapa: [[-1.93, .92], [-1.7, .99], [-1, 1.0], [.9, .955], [1.45, .89], [1.8, .82], [2.0, .755]], cab: [[-1.84, .7, .97], [-1.5, .57, 1.44], [.02, .565, 1.475], [.98, .7, .94]], pil: [-.42, -1.2] },
  { a: 2.1, b: -2.12, w: .87, red: .15, tapa: [[-2.12, .93], [-1.95, 1.0], [-1.3, 1.015], [.9, .955], [1.5, .89], [1.88, .82], [2.1, .755]], cab: [[-1.52, .7, 1.0], [-.92, .565, 1.415], [.1, .56, 1.435], [1.0, .7, .94]], pil: [-.36, -1.05] },
  { a: 1.98, b: -1.93, w: .85, red: .06, tapa: [[-1.93, .92], [-1.8, .95], [-1.2, .96], [.8, .95], [1.6, .92], [1.88, .88], [1.98, .8]], cab: [[-1.38, .7, .95], [-1.05, .6, 1.4], [.2, .59, 1.415], [.76, .7, .945]], pil: [-.36, -1.1] },
];
const RZ = 1.28, RR = .345, RA = .425, K = 222, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const curva = (P, z) => { let i = 0; while (i < P.length - 2 && z > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], t = clamp((z - a[0]) / (b[0] - a[0]), 0, 1), p = P[Math.max(0, i - 1)], q = P[Math.min(P.length - 1, i + 2)], h = b[0] - a[0], m0 = (b[1] - p[1]) / (b[0] - p[0] || 1) * h, m1 = (q[1] - a[1]) / (q[0] - a[0] || 1) * h, t2 = t * t, t3 = t2 * t; return a[1] * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + b[1] * (3 * t2 - 2 * t3) + m1 * (t3 - t2); };
const lineal = (P, z, k) => { if (z <= P[0][0]) return P[0][k]; for (let i = 0; i < P.length - 1; i++) if (z <= P[i + 1][0]) return P[i][k] + (P[i + 1][k] - P[i][k]) * (z - P[i][0]) / (P[i + 1][0] - P[i][0]); return P.at(-1)[k]; };
const ancho = (F, z) => { const t = z > 0 ? clamp((z - F.a + .62) / .62, 0, 1) : clamp((F.b + .5 - z) / .5, 0, 1); return F.w * (1 - F.red * Math.pow(t, 2.3) * (z > 0 ? 1.15 : .8)); };
const piso = (F, z) => .24 + .1 * Math.pow(clamp((F.b + .45 - z) / .45, 0, 1), 2) + .02 * clamp((z - F.a + .3) / .3, 0, 1);
const flanco = (F, z, y) => { const yb = piso(F, z), ys = curva(F.tapa, z) - .085, s = clamp((y - yb) / (ys - yb), 0, 1); let x = ancho(F, z) * (1 - .06 * Math.pow(1 - s, 3) - .045 * s * s * s); x += .012 * Math.exp(-Math.pow((y - .72) / .035, 2)); for (const c of [RZ, -RZ]) { const d = Math.hypot(z - c, (y - RR) * 1.05); x += .06 * Math.exp(-Math.pow(Math.max(0, d - RA) / .13, 2)) * (1 - .35 * s); } return x; };

function malla(filas, uv, espejo, partir) { // filas[i][j] = [x,y,z]; normales suaves; uv por proyección lateral o superior
  const n = filas.length, m = filas[0].length, pos = [], nor = [], tex = [], idx = [], s = espejo ? -1 : 1, a = new THREE.Vector3(), b = new THREE.Vector3();
  const N = filas.map((f, i) => f.map((_, j) => { const p = filas[Math.min(n - 1, i + 1)][j], q = filas[Math.max(0, i - 1)][j], r = f[Math.min(m - 1, j + 1)], t = f[Math.max(0, j - 1)]; a.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); b.set(r[0] - t[0], r[1] - t[1], r[2] - t[2]); b.cross(a).normalize(); if (j === m - 1) b.x = 0, b.normalize(); return [b.x, b.y, b.z]; }));
  for (const [j0, j1, top] of [[0, partir, 0], [partir, m - 1, 1]]) { const base = pos.length / 3, w = j1 - j0 + 1; for (let i = 0; i < n; i++) for (let j = j0; j <= j1; j++) { const p = filas[i][j], q = N[i][j]; pos.push(p[0] * s, p[1], p[2]); nor.push(q[0] * s, q[1], q[2]); tex.push(...uv(p[0] * s, p[1], p[2], top)); } for (let i = 0; i < n - 1; i++) for (let j = 0; j < w - 1; j++) { const o = base + i * w + j; espejo ? idx.push(o, o + w, o + 1, o + 1, o + w, o + w + 1) : idx.push(o, o + 1, o + w, o + 1, o + w + 1, o + w); } }
  return { pos, nor, tex, idx };
}
const UVL = (z, y) => [(z + 2.3) * K / 1024, 1 - (1.5 - y) * K / 1024], UVT = (z, x) => [(z + 2.3) * K / 1024, 1 - (333 + (x + 1) * K) / 1024], UVF = (x, y, at) => [(at ? 460 + (1 - x) * K : (x + 1) * K) / 1024, 1 - (777 + (1.11 - y) * K) / 1024];
const proy = (x, y, z, top) => top ? UVT(z, x) : UVL(z, y);
const armar = L => { const g = new THREE.BufferGeometry(), P = [], N = [], T = [], I = []; for (const m of L) { const o = P.length / 3; for (const v of m.pos) P.push(v); for (const v of m.nor) N.push(v); for (const v of m.tex) T.push(v); for (const v of m.idx) I.push(v + o); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); return g; };
const seccion = (F, z) => { const L = [], yb = piso(F, z), yt = curva(F.tapa, z), ys = yt - .085, xs = flanco(F, z, ys); for (let j = 0; j <= 13; j++) { const y = yb + (ys - yb) * j / 13; L.push([flanco(F, z, y), y, z]); } for (let j = 1; j <= 5; j++) { const a = j / 5 * Math.PI / 2; L.push([xs - .1 * (1 - Math.cos(a)), ys + .055 * Math.sin(a), z]); } for (let j = 1; j <= 5; j++) { const f = 1 - j / 5; L.push([(xs - .1) * f, ys + .055 + .03 * (1 - f * f), z]); } return L; };
const zTapa = (F, x, y, at) => { const e = at ? F.b : F.a, w = ancho(F, e), k = 1 - Math.pow(Math.min(1, Math.abs(x) / w), 2.2); return e + (at ? -1 : 1) * (.07 * k + (y < .5 ? .035 * k : 0)); };
function frente(F, at) { const S = seccion(F, at ? F.b : F.a), R = 12, pos = [], nor = [], tex = [], idx = [], n = S.length; for (const [x, y] of S) for (let i = 0; i <= R; i++) { const u = x * (i / R * 2 - 1); pos.push(u, y, zTapa(F, u, y, at)); nor.push(u * .35, .06, at ? -1 : 1); tex.push(...UVF(u, y, at)); } for (let j = 0; j < n - 1; j++) for (let i = 0; i < R; i++) { const o = j * (R + 1) + i, q = o + R + 1; at ? idx.push(o, q, o + 1, o + 1, q, q + 1) : idx.push(o, o + 1, q, o + 1, q + 1, q); } return { pos, nor, tex, idx }; }
const alto = (F, z) => lineal(F.cab, z, 2), sup = (F, z) => lineal(F.cab, z, 1);
function cabina(F, d) { const c = F.cab, Z = []; for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) Z.push(c[k][0] + (c[k + 1][0] - c[k][0]) * i / 9); Z.push(c[3][0]); return Z.map(z => { const base = curva(F.tapa, z) - .05, y = Math.max(base + .012, alto(F, z) - d), w0 = .755 - d, w1 = sup(F, z) - d, L = []; for (let j = 0; j <= 8; j++) { const f = j / 8, yy = base + (y - .05 - base) * f; L.push([w0 + (w1 + .025 - w0) * clamp((yy - .9) / .5, 0, 1), Math.max(base, yy), z]); } const e = L.at(-1); for (let j = 1; j <= 4; j++) { const a = j / 4 * Math.PI / 2; L.push([e[0] - .07 * (1 - Math.cos(a)), e[1] + .05 * Math.sin(a), z]); } const q = L.at(-1); for (let j = 1; j <= 4; j++) { const f = 1 - j / 4; L.push([q[0] * f, q[1] + .022 * (1 - f * f), z]); } return L; }); }
const parche = (f, W, H, volteo) => { const pos = [], nor = [], tex = [], idx = [], n = 6; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / n, [p, q] = f((u - .5) * W, (v - .5) * H); pos.push(...p); nor.push(...q); tex.push(volteo ? 1 - u : u, v); } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = j * (n + 1) + i; idx.push(o, o + 1, o + n + 1, o + 1, o + n + 2, o + n + 1); } return { pos, nor, tex, idx }; };

const NEG = 0x121317, cache = [];
function piezas(mod) {
  if (cache[mod]) return cache[mod]; const F = FORMA[mod], Z = [], n = 72; for (let i = 0; i <= n; i++) Z.push(F.b + (F.a - F.b) * i / n);
  const S = Z.map(z => seccion(F, z)), C = cabina(F, 0), V = cabina(F, .014);
  const casco = armar([malla(S, proy, false, 13), malla(S, proy, true, 13), frente(F, false), frente(F, true), malla(C, proy, false, 10), malla(C, proy, true, 10)]), vid = armar([malla(V, proy, false, 10), malla(V, proy, true, 10)]);
  // piezas negras e interior: pasarruedas, piso, butacas, jaula, piloto
  const P = [caja(1.36, .1, F.a - F.b - .5, 0, .3, (F.a + F.b) / 2, NEG), caja(1.3, .42, 1.5, 0, .5, 0, NEG), caja(1.2, .3, .3, 0, .45, F.a - .4, NEG), caja(1.2, .3, .3, 0, .5, F.b + .3, NEG), caja(1.3, .16, .3, 0, .93, .72, 0x1d1f24)];
  for (const s of [-1, 1]) {
    for (const z of [RZ, -RZ]) P.push({ g: new THREE.CylinderGeometry(RA + .03, RA + .03, .34, 20, 1, true, -Math.PI * .56, Math.PI * 1.12), c: 0x0b0c0e, m: M(s * .68, RR, z, 1, 1, 1, 0, 0, Math.PI / 2).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2 + Math.PI)) }, cil(RA, RA, .02, 20, s * .52, RR, z, 0x0b0c0e, 0, Math.PI / 2));
    P.push(caja(.44, .5, .12, s * .32, .92, -.42, 0x23262d, -.15), caja(.44, .1, .42, s * .32, .72, -.2, 0x23262d), caja(.24, .16, .1, s * .32, 1.2, -.46, 0x23262d, -.15));
    const [c0, c1, c2, c3] = F.cab, L = Math.hypot(c3[0] - c2[0], c3[2] - c2[2]) * .72; P.push(cil(.022, .022, .5, 6, s * .53, 1.1, -.6, 0xd8dade, 0, s * .18), cil(.022, .022, .5, 6, s * .5, 1.12, -.8, 0xd8dade, -.75), cil(.02, .02, L, 6, s * .55, (c2[2] + c3[2]) / 2 - .07, (c2[0] + c3[0]) / 2 - .09, 0xd8dade, -Math.atan2(c3[0] - c2[0], c2[2] - c3[2])));
    P.push(caja(.26, .24, .025, s * (F.w - .1), .2, -RZ - .44, NEG, .12), caja(.22, .12, .025, s * (F.w - .1), .2, RZ - .45, NEG, .12)); // barreros
  }
  P.push(cil(.022, .022, 1.0, 6, 0, 1.33, -.6, 0xd8dade, 0, Math.PI / 2), bola(.135, .32, 1.17, -.24, 0xf4f4f2), caja(.2, .07, .06, .32, 1.17, -.11, 0x15161a), caja(.36, .34, .2, .32, .92, -.27, 0x1f55c8), bola(.135, -.32, 1.17, -.24, 0xf4f4f2), caja(.2, .07, .06, -.32, 1.17, -.11, 0x15161a), caja(.36, .34, .2, -.32, .92, -.27, 0xc42a2a), { g: new THREE.TorusGeometry(.15, .018, 6, 16), c: 0x15161a, m: M(.32, .97, .22, 1, 1, 1, -.4) }, cil(.045, .05, .24, 10, -.46, .3, F.b - .05, 0xb9bcc2, Math.PI / 2), cil(.034, .034, .245, 10, -.46, .3, F.b - .054, 0x050505, Math.PI / 2));
  // color de carrocería (1) y de detalle (2)
  const Q = [], D = [], tz = F.cab[2][0], ty = F.cab[2][2], hz = 1.3, hy = curva(F.tapa, hz);
  Q.push(caja(.5, .07, .42, 0, ty + .035, tz - .24, 1, .07)); D.push(caja(.42, .045, .02, 0, ty + .035, tz - .022, 3));
  if (mod < 2) { Q.push(caja(.56, .075, .5, 0, hy + .025, hz - .12, 1, .15)); D.push(caja(.48, .05, .03, 0, hy + .02, hz + .13, 3)); } else { for (const x of [-.45, -.15, .15, .45]) P.push(cil(.115, .1, .09, 16, x, F.tapa.at(-1)[1] + .15, F.a - .02, NEG, Math.PI / 2)); P.push(caja(1.1, .05, .06, 0, F.tapa.at(-1)[1] + .03, F.a - .06, NEG)); }
  for (const s of [-1, 1]) { Q.push({ g: new THREE.SphereGeometry(.1, 12, 8), c: 1, m: M(s * .93, 1.03, .56, 1.15, .72, .8) }); P.push(caja(.12, .03, .05, s * .82, .98, .58, NEG), { g: new THREE.CircleGeometry(.075, 12), c: 0x9fb4c4, m: M(s * .935, 1.03, .475, 1.1, .75, 1, 0, Math.PI) }); }
  const ala = (y, z, w, c) => ({ g: (() => { const g = new THREE.BoxGeometry(w, .035, .3, 1, 1, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + .35 * p.getZ(i) ** 2 * 3); return g; })(), c, m: M(0, y, z, 1, 1, 1, .12) });
  if (mod === 0) { Q.push(ala(1.5, -1.62, 1.16, 1)); for (const s of [-1, 1]) Q.push(caja(.03, .14, .32, s * .58, 1.47, -1.62, 1, .12)); }
  if (mod === 1) { Q.push(ala(1.36, -1.98, 1.5, 1), ala(1.2, -1.96, 1.44, 2)); for (const s of [-1, 1]) Q.push(caja(.035, .3, .4, s * .75, 1.27, -1.97, 1), caja(.04, .34, .16, s * .5, 1.14, -1.9, 1, -.1)); }
  if (mod === 2) Q.push({ g: new THREE.BoxGeometry(1.4, .09, .14), c: 1, m: M(0, .985, F.b + .1, 1, 1, 1, -.35) });
  { const sh = new THREE.Shape(), n = 14, wx = ancho(F, F.a - .12); for (let i = 0; i <= n; i++) { const x = (i / n * 2 - 1) * wx; sh.lineTo(x, F.a + .11 - .13 * Math.pow(Math.abs(x) / wx, 3)); } sh.lineTo(wx + .02, F.a - .3); sh.lineTo(-wx - .02, F.a - .3); D.push({ g: new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: false }).rotateX(Math.PI / 2), c: 2, m: M(0, .262, 0) }); } for (const s of [-1, 1]) D.push(caja(.05, .06, 1.62, s * (F.w - .045), .235, 0, 3));
  const lado = s => parche((u, v) => { const z = -.12 - s * u, y = .62 + v; return [[s * (flanco(F, z, y) + .006), y, z], [s, 0, 0]]; }, .44, .44), stop = s => parche((u, v) => { const x = s * .56 - u, y = (mod === 2 ? .72 : .755) + v; return [[x, y, zTapa(F, x, y, true) - .008], [0, 0, -1]]; }, mod === 2 ? .34 : .36, .12);
  return cache[mod] = { F, casco, vid, neg: unir(P, .02), Q, D, num: armar([lado(1), lado(-1)]), stop: armar([stop(1), stop(-1)]) };
}
// ---------- librea ----------
function malla2(g, x, y, w, h, r = 8) { g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = '#0b0c0f'; g.fill(); g.clip(); g.strokeStyle = '#3a3e47'; g.lineWidth = 1.3; for (let i = -h; i < w + h; i += 7) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i + h, y + h); g.moveTo(x + i + h, y); g.lineTo(x + i, y + h); g.stroke(); } g.restore(); g.strokeStyle = '#0b0c0f'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); }
function librea(mod, ci, nombre, S) {
  const F = FORMA[mod], cv = document.createElement('canvas'); cv.width = cv.height = 1024 * S; const g = cv.getContext('2d'); g.scale(S, S); const [n1, n2] = COLORES[ci], c1 = hexa(n1), c2 = hexa(n2), X = z => (z + 2.3) * K, Y = y => (1.5 - y) * K, W = x => 333 + (x + 1) * K;
  g.fillStyle = c1; g.fillRect(0, 0, 1024, 1024); g.lineJoin = 'round'; g.lineCap = 'round';
  const hoja = (P, f) => { g.beginPath(); g.moveTo(f(P[0]), f(P[0], 1)); g.quadraticCurveTo(f(P[1]), f(P[1], 1), f(P[2]), f(P[2], 1)); g.quadraticCurveTo(f(P[3]), f(P[3], 1), f(P[0]), f(P[0], 1)); g.fill(); }, L = (p, e) => e ? Y(p[1]) : X(p[0]);
  // lateral
  g.save(); g.beginPath(); g.rect(0, 0, 1024, 333); g.clip(); g.fillStyle = c2;
  if (mod === 0) { for (const P of [[[1.75, .62], [.6, .82], [-1.9, 1.0], [.3, .6]], [[1.0, .34], [.2, .5], [-1.95, .9], [-.3, .3]], [[.95, .3], [-.2, .3], [-1.0, .56], [-.2, .24]], [[-1.0, .95], [-1.5, 1.1], [-1.75, 1.45], [-1.7, 1.05]], [[.7, .9], [.2, .95], [-.5, .93], [.2, .86]]]) hoja(P, L); }
  else if (mod === 1) { for (const P of [[[1.95, .5], [1.1, .98], [-.2, .84], [1.0, .74]], [[.85, .26], [.35, .72], [-.95, .98], [-.1, .4]], [[.45, .24], [-.2, .5], [-1.35, .97], [-.7, .36]], [[-.1, .24], [-.8, .4], [-2.1, .98], [-1.2, .55]], [[-1.65, .4], [-1.95, .6], [-2.12, .9], [-2.1, .5]], [[-.95, .98], [-1.2, 1.2], [-1.0, 1.42], [-1.35, 1.12]]]) hoja(P, L); }
  else { [[.84, .1], [.7, .055], [.62, .03]].forEach(([y, h]) => { g.beginPath(); g.moveTo(X(2.1), Y(y - .02)); g.lineTo(X(-.4), Y(y - .02)); g.lineTo(X(-1.2), Y(y + .06)); g.lineTo(X(-2.1), Y(y + .06)); g.lineTo(X(-2.1), Y(y + .06 - h)); g.lineTo(X(-1.2), Y(y + .06 - h)); g.lineTo(X(-.4), Y(y - .02 - h)); g.lineTo(X(2.1), Y(y - .02 - h)); g.fill(); }); }
  const gr = g.createLinearGradient(0, Y(.5), 0, Y(.22)); gr.addColorStop(0, '#0000'); gr.addColorStop(1, '#0007'); g.fillStyle = gr; g.fillRect(0, Y(.5), 1024, 70);
  // puertas, manija, tapa de nafta
  const [p1, p2] = F.pil; g.strokeStyle = '#0009'; g.lineWidth = 2; const linea = (...p) => { g.beginPath(); p.forEach(([z, y], i) => i ? g.lineTo(X(z), Y(y)) : g.moveTo(X(z), Y(y))); g.stroke(); };
  linea([.74, .95], [.7, .36], [.62, .3], [p1 + .05, .3], [p1 - .02, .42], [p1, .97]); if (mod === 1) linea([p1 - .02, .42], [p1 - .06, .3], [-.8, .3], [-.86, .6], [p2, .97]);
  linea([F.a - .42, .84], [F.a - .36, .3]); linea([F.b + .3, .9], [F.b + .34, .5], [F.b + .1, .46]);
  g.fillStyle = '#000a'; for (const z of mod === 1 ? [p1 + .16, p2 + .18] : [p1 + .16]) { g.beginPath(); g.roundRect(X(z) - 16, Y(.845) - 4, 34, 8, 4); g.fill(); } g.strokeStyle = '#0007'; g.beginPath(); g.arc(X(-1.35), Y(.86), 12, 0, 7); g.stroke();
  // ópticas que doblan hacia el costado
  g.fillStyle = '#dfe9ef'; if (mod < 2) { g.beginPath(); g.moveTo(X(F.a), Y(.7)); g.lineTo(X(F.a - .34), Y(.735)); g.lineTo(X(F.a - .2), Y(.57)); g.lineTo(X(F.a), Y(.53)); g.fill(); g.fillStyle = '#ff9a1f'; g.beginPath(); g.moveTo(X(F.a - .17), Y(.72)); g.lineTo(X(F.a - .34), Y(.735)); g.lineTo(X(F.a - .2), Y(.57)); g.fill(); } g.fillStyle = '#b3131b'; g.fillRect(X(F.b), Y(.82), 26, 27);
  // borde de pasarruedas y recorte
  for (const z of [RZ, -RZ]) { g.strokeStyle = css(n1, -.45); g.lineWidth = 7; g.beginPath(); g.arc(X(z), Y(RR), RA * K, 0, 7); g.stroke(); }
  g.globalCompositeOperation = 'destination-out'; for (const z of [RZ, -RZ]) { g.beginPath(); g.arc(X(z), Y(RR), RA * K, 0, 7); g.fill(); g.fillRect(X(z) - RA * K, Y(RR), RA * 2 * K, 60); }
  // ventanas laterales
  const [c0, c1b, c2b, c3] = F.cab, vent = (za, zb) => { const y0 = 1.005, yT = z => Math.min(alto(F, z) - .115, lineal(F.cab, z, 2) - .1), N = 14; g.beginPath(); for (let i = 0; i <= N; i++) { const z = za + (zb - za) * i / N; g.lineTo(X(z), Y(Math.max(y0, yT(z)))); } g.lineTo(X(zb), Y(y0)); g.lineTo(X(za), Y(y0)); g.closePath(); g.fill(); };
  vent(p1 + .05, c3[0] - .22); if (mod === 1) { vent(p2 + .1, p1 - .04); vent(c0[0] + .2, p2 + .04); } else vent(c0[0] + (mod ? .16 : .24), p1 - .05); g.restore();
  // vista de arriba: capot, techo, baúl
  g.save(); g.beginPath(); g.rect(0, 333, 1024, 444); g.clip(); g.fillStyle = c2; const Tt = s => (p, e) => e ? W(p[1] * s) : X(p[0]);
  if (mod === 2) { g.fillStyle = '#17181c'; g.beginPath(); g.roundRect(X(.92), W(-.62), .85 * K, 1.24 * K, 14); g.fill(); g.fillStyle = c2; g.fillRect(X(-2.2), W(-.3), 3.0 * K, 24); g.fillRect(X(-2.2), W(.3) - 24, 3.0 * K, 24); }
  else for (const s of [-1, 1]) { const f = Tt(s); for (const P of [[[2.05, .5], [1.5, .74], [.85, .72], [1.45, .52]], [[1.95, .3], [1.5, .5], [.9, .42], [1.5, .34]], [[.05, .5], [-.4, .36], [-1.5, .5], [-.5, .14]], [[.0, .22], [-.5, .1], [-1.2, .08], [-.5, .02]], [[-1.4, .62], [-1.7, .5], [-2.1, .7], [-1.7, .3]]]) hoja(P, f); }
  g.strokeStyle = '#0008'; g.lineWidth = 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(1.02), W(s * .74)); g.lineTo(X(F.a - .06), W(s * .62)); g.stroke(); } g.beginPath(); g.moveTo(X(1.03), W(-.74)); g.lineTo(X(1.03), W(.74)); g.stroke(); if (mod) { g.beginPath(); g.moveTo(X(c0[0] - .06), W(-.68)); g.lineTo(X(c0[0] - .06), W(.68)); g.moveTo(X(c0[0] - .06), W(-.62)); g.lineTo(X(F.b), W(-.62)); g.moveTo(X(c0[0] - .06), W(.62)); g.lineTo(X(F.b), W(.62)); g.stroke(); }
  g.globalCompositeOperation = 'destination-out'; const vid = (za, wa, zb, wb) => { g.beginPath(); g.moveTo(X(za), W(-wa)); g.lineTo(X(zb), W(-wb)); g.lineTo(X(zb), W(wb)); g.lineTo(X(za), W(wa)); g.closePath(); g.fill(); };
  vid(c3[0] - .07, .62, c2b[0] + .1, .49); vid(c0[0] + .07, .6, c1b[0] - .05, .49); g.globalCompositeOperation = 'source-over'; g.fillStyle = c2; g.beginPath(); g.moveTo(X(c2b[0] + .06), W(-.5)); g.lineTo(X(c2b[0] + .2), W(-.53)); g.lineTo(X(c2b[0] + .2), W(.53)); g.lineTo(X(c2b[0] + .06), W(.5)); g.fill(); g.restore();
  // trompa
  const patente = (x, y, w, h) => { g.fillStyle = '#f7f7f4'; g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y, w, h, 5); g.fill(); g.stroke(); g.fillStyle = '#2f6fd0'; g.fillRect(x - w / 2 + 2, y + 2, 11, h - 4); g.fillStyle = '#111'; g.font = '700 ' + (h - 7) + 'px "Saira Condensed", "Arial Narrow", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nombre.toUpperCase(), x + 6, y + h / 2 + 1, w - 24); };
  for (const at of [0, 1]) {
    g.save(); g.beginPath(); g.rect(at ? 460 : 0, 777, 444, 247); g.clip(); const cx = at ? 460 + K : K, y = v => 777 + (1.11 - v) * K, e = (x, v, w, h, c, r = 6) => { g.fillStyle = c; g.beginPath(); g.roundRect(cx + x * K - w * K / 2, y(v) - h * K / 2, w * K, h * K, r); g.fill(); };
    const s2 = g.createLinearGradient(0, y(.46), 0, y(.24)); s2.addColorStop(0, '#0000'); s2.addColorStop(1, '#0006'); g.fillStyle = s2; g.fillRect(cx - K, y(.46), 444, 60); g.strokeStyle = '#0008'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - K, y(.53)); g.lineTo(cx + K, y(.53)); g.stroke();
    if (!at) {
      g.fillStyle = c2; if (mod < 2) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * .86 * K, y(.52)); g.quadraticCurveTo(cx + s * .6 * K, y(.5), cx + s * .52 * K, y(.27)); g.quadraticCurveTo(cx + s * .74 * K, y(.32), cx + s * .86 * K, y(.4)); g.fill(); }
      const faro = (x, v, r) => { const q = g.createRadialGradient(x, v, 1, x, v, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.45, '#e8f2f8'); q.addColorStop(.6, '#7f8d98'); q.addColorStop(.75, '#f4f9fc'); q.addColorStop(1, '#59636d'); g.fillStyle = q; g.beginPath(); g.arc(x, v, r, 0, 7); g.fill(); };
      if (mod < 2) { malla2(g, cx - .32 * K, y(.7), .64 * K, 28); malla2(g, cx - .4 * K, y(.445), .8 * K, 36); for (const s of [-1, 1]) { malla2(g, cx + s * .6 * K - 19, y(.43), 38, 30, 6); g.fillStyle = '#1a1d22'; g.beginPath(); g.moveTo(cx + s * .37 * K, y(.685)); g.lineTo(cx + s * .84 * K, y(.72)); g.lineTo(cx + s * .88 * K, y(.535)); g.lineTo(cx + s * .45 * K, y(.51)); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#aebcc6'; g.fillRect(cx - K, y(.7), 444, 4); g.fillStyle = '#ff9a1f'; g.fillRect(cx + s * .8 * K - 9, y(.72), 18, 44); faro(cx + s * .685 * K, y(.605), 18); faro(cx + s * .51 * K, y(.6), 14); g.restore(); } }
      else { malla2(g, cx - .74 * K, y(.79), 1.48 * K, 46, 5); for (const s of [-1, 1]) { faro(cx + s * .6 * K, y(.687), 20); faro(cx + s * .39 * K, y(.687), 16); e(s * .62, .47, .18, .06, '#ff9a1f'); } e(0, .52, 1.66, .07, '#c9ced4', 4); malla2(g, cx - .3 * K, y(.4), .6 * K, 24); }
      patente(cx, y(mod === 2 ? .555 : .55), 104, 24);
    } else {
      const by = mod === 2 ? .72 : .755; for (const s of [-1, 1]) { e(s * .57, by, .42, .16, '#16171b', 8); e(s * .57, by, .38, .125, '#8e0f16', 6); e(s * .43, by, .09, .125, '#e9e4dc', 3); e(s * .72, by, .07, .125, '#ff9a1f', 3); } e(0, .81, 1.0, .012, '#000a'); e(0, .3, 1.0, .1, '#121317', 5); for (const x of [-.3, -.1, .1, .3]) e(x, .3, .015, .1, '#33363d', 1); if (mod === 2) e(0, .5, 1.6, .06, '#c9ced4', 4);
      patente(cx, y(mod === 2 ? .66 : .7), 104, 24);
    } g.restore();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// ---------- rueda ----------
const rueda = (() => {
  const P = [[.2, -.11], [.3, -.125], [.335, -.11], [.345, -.07], [.345, .07], [.335, .11], [.3, .125], [.2, .11]].map(p => new THREE.Vector2(...p)), goma = new THREE.LatheGeometry(P, 28); goma.rotateZ(Math.PI / 2);
  const aro = c => { const L = [{ g: new THREE.TorusGeometry(.222, .02, 6, 28), c, m: M(.105, 0, 0, 1, 1, 1, 0, Math.PI / 2) }, { g: new THREE.TorusGeometry(.222, .02, 6, 28), c, m: M(-.105, 0, 0, 1, 1, 1, 0, Math.PI / 2) }, cil(.05, .05, .2, 12, 0, 0, 0, c, 0, Math.PI / 2), cil(.16, .16, .03, 20, 0, 0, 0, 0x8d9299, 0, Math.PI / 2), cil(.215, .215, .02, 20, 0, 0, 0, 0x191a1e, 0, Math.PI / 2)]; for (let i = 0; i < 6; i++) for (const d of [-.09, .09]) { const a = i * Math.PI / 3 + d; for (const x of [-.085, .085]) L.push({ g: new THREE.BoxGeometry(.03, .2, .026), c, m: new THREE.Matrix4().makeRotationX(a).multiply(M(x, .125, 0)) }); } return unir(L, .02); };
  for (let i = 0, p = goma.attributes.position; i < p.count; i++); return { goma, aros: [aro(0xe2b23c), aro(0xd9dce0), aro(0x33363d)] };
})();
const mNeg = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: THREE.DoubleSide }), mGoma = new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: .95 }), mAro = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .45 }), mVid = new THREE.MeshStandardMaterial({ color: 0x0d1419, roughness: .06, metalness: .2, transparent: true, opacity: .62, depthWrite: false });
let entorno = null; export function ponerEntorno(t, k) { entorno = t; for (const m of [mNeg, mAro, mVid]) { m.envMap = t; m.envMapIntensity = k; m.needsUpdate = true; } entorno.k = k; }

export function crearAuto(mod, ci, nombre, num, propio) {
  const p = piezas(mod), g = new THREE.Group(), cuerpo = new THREE.Group(), [n1, n2] = COLORES[ci], tira = []; g.add(cuerpo);
  const tx = librea(mod, ci, nombre, propio ? 2 : 1), pint = new THREE.MeshStandardMaterial({ map: tx, alphaTest: .5, side: THREE.DoubleSide, roughness: .3, metalness: .08, envMap: entorno, envMapIntensity: entorno?.k ?? 1 }), dt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .08, envMap: entorno, envMapIntensity: entorno?.k ?? 1 });
  const cols = { 1: n1, 2: n2, 3: NEG }, gd = unir([...p.Q, ...p.D].map(q => ({ ...q, c: cols[q.c] })), .01); tira.push(tx, pint, dt, gd);
  const pon = (geo, m, s = true) => { const o = new THREE.Mesh(geo, m); o.castShadow = s; o.receiveShadow = true; cuerpo.add(o); return o; };
  pon(p.casco, pint); pon(p.neg, mNeg); pon(gd, dt); const v = pon(p.vid, mVid, false); v.receiveShadow = false; v.renderOrder = 2;
  const cn = document.createElement('canvas'); cn.width = cn.height = 128; { const c = cn.getContext('2d'); c.fillStyle = '#fff'; c.strokeStyle = '#15161a'; c.lineWidth = 6; c.beginPath(); c.roundRect(6, 6, 116, 116, 16); c.fill(); c.stroke(); c.fillStyle = '#15161a'; c.font = 'italic 800 84px "Saira Condensed", "Arial Narrow", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(num), 62, 70, 100); } const tn = new THREE.CanvasTexture(cn); tn.colorSpace = THREE.SRGBColorSpace; tn.anisotropy = 4; const mn = new THREE.MeshStandardMaterial({ map: tn, transparent: true, roughness: .5, side: THREE.DoubleSide }); tira.push(tn, mn); pon(p.num, mn, false);
  const freno = new THREE.MeshBasicMaterial({ color: 0xff2a1a, side: THREE.DoubleSide }), st = pon(p.stop, freno, false); st.visible = false; tira.push(freno);
  const ruedas = [[.79, RZ], [-.79, RZ], [.79, -RZ], [-.79, -RZ]].map(([x, z]) => { const e = new THREE.Group(), w = new THREE.Group(), a = new THREE.Mesh(rueda.goma, mGoma), b = new THREE.Mesh(rueda.aros[mod === 2 ? 1 : ci % 3], mAro); a.castShadow = true; a.receiveShadow = b.receiveShadow = true; w.add(a, b); e.position.set(x, RR, z); e.add(w); g.add(e); return { e, w }; });
  let tag = null; if (!propio) { const tt = cartel(nombre, 'rgba(12,24,32,.78)', '#fff', 256, 56, '800 34px "Saira Condensed", "Arial Narrow", Arial, sans-serif'); tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tt, depthTest: false, transparent: true, fog: false })); tag.scale.set(2.6, .57, 1); tag.position.y = 2.35; g.add(tag); tira.push(tt, tag.material); }
  g.userData = { cuerpo, ruedas, st, tag, giro: 0, rol: 0, cab: 0 }; g.liberar = () => { for (const t of tira) t.dispose(); }; return g;
}
export function animarAuto(g, e, dt) { // e: vf, steer, brake, gas, w
  const u = g.userData; u.giro += e.vf * dt / RR; const k = Math.min(1, dt * 8);
  u.rol += (Math.max(-.08, Math.min(.08, -e.w * e.vf * .005)) - u.rol) * k; u.cab += ((e.brake ? .028 : e.gas ? -.02 : 0) - u.cab) * k;
  u.cuerpo.rotation.set(u.cab, 0, u.rol); u.st.visible = !!e.brake; u.ruedas.forEach((r, i) => { r.w.rotation.x = u.giro; if (i < 2) r.e.rotation.y = -e.steer * .45; });
}
