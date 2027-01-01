// Herramientas para modelar a los pilotos: volúmenes que se funden entre sí, mechones de pelo, ropa que sigue el cuerpo y un material con grano propio para cada cosa
import * as THREE from '../lib/three.module.js';
const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z), lim = (v, a, b) => v < a ? a : v > b ? b : v;
export const sua = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// ---------- ruido ----------
const az = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
export const ruido = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k), L = (a, b, t) => a + (b - a) * t, c = (a, b) => L(az(i, j + a, k + b), az(i + 1, j + a, k + b), u); return L(L(c(0, 0), c(1, 0), v), L(c(0, 1), c(1, 1), v), w); };
// ---------- materiales ----------
// cada pieza dice de qué está hecha con t; el grano se calcula en la placa, sin imágenes
export const PIEL = 0, TELA = 1, JEAN = 2, CUERO = 3, METAL = 4, PELO = 5, PINTURA = 6, LANA = 7, PELAJE = 8, OJO = 9, GOMA = 10, PIEDRA = 11, ESCAMA = 12, CUERO_VIVO = 13; // CUERO_VIVO: piel de tiburón, húmeda
const GRANO = /* glsl */`
  float az3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float ru3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(az3(i), az3(i + vec3(1,0,0)), f.x), mix(az3(i + vec3(0,1,0)), az3(i + vec3(1,1,0)), f.x), f.y), mix(mix(az3(i + vec3(0,0,1)), az3(i + vec3(1,0,1)), f.x), mix(az3(i + vec3(0,1,1)), az3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  // tela arrugada: crestas finas y quebradas
  float arruga(vec3 p){ vec3 q = p + .9 * vec3(ru3(p * .6 + 3.), ru3(p * .6 + 9.), ru3(p * .6 + 15.)); float a = 2. * ru3(q) - 1., b = 2. * ru3(q * 2.1 + 5.) - 1.; a = 1.12 - sqrt(a * a + .03); b = 1.12 - sqrt(b * b + .03); return a * a * .7 + b * b * .3; }
  // celdas: escamas de reptil. Devuelve distancia al borde y un número por celda
  vec2 celdas(vec3 x){ vec3 i = floor(x), f = fract(x); float a = 9., b = 9., id = 0.; for (int z = -1; z < 2; z++) for (int y = -1; y < 2; y++) for (int w = -1; w < 2; w++) { vec3 g = vec3(w, y, z), h = i + g, o = .5 + .36 * (vec3(az3(h), az3(h + 7.3), az3(h + 13.7)) * 2. - 1.); float d = length(g + o - f); if (d < a) { b = a; a = d; id = az3(h + 3.1); } else if (d < b) b = d; } return vec2(b - a, id); }
  vec3 relieve(vec3 N, float h, float cara){ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, N), b = cross(N, sx); float d = dot(sx, a) * cara; vec3 g = sign(d) * (dFdx(h) * a + dFdy(h) * b); return normalize(abs(d) * N - g); }`;
const conGrano = m => { m.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tipo; varying float vTipo; varying vec3 vPz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTipo = tipo; vPz = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTipo; varying vec3 vPz;' + GRANO).replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
    int ti = int(vTipo + .5); float pasoP = length(fwidth(vPz)), alto = 0., rugo = .8, meta = 0.; vec3 pz = vPz;
    { float an = atan(pz.x, pz.z), gr = ru3(pz * 21.);
      if (ti == 0) { float n = ru3(pz * 70.); diffuseColor.rgb *= .955 + .09 * n; rugo = .5 + .12 * n; alto = ru3(pz * 420.) * .00022; }
      else if (ti == 1) { float f = 1. / (1. + pow(pasoP * 1100., 4.)), w = sin(pz.y * 1250.) * sin((pz.x + pz.z) * 1250.); float ar = arruga(vec3(pz.x * 10., pz.y * 12., pz.z * 10.)); float l = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, .86) * (.74 + .1 * gr + .2 * ar + .05 * w * f); rugo = .9; alto = w * .0003 * f + ar * .0044; }
      else if (ti == 2) { float f = 1. / (1. + pow(pasoP * 900., 4.)), w = sin((pz.x + pz.z + pz.y) * 1100.), ga = ru3(vec3(pz.x * 9., pz.y * 5., pz.z * 9.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .52, .64), .26 * smoothstep(.45, .95, ga)) * (.9 + .12 * gr + .13 * w * f); float ar = arruga(vec3(pz.x * 10., pz.y * 17., pz.z * 10.)); diffuseColor.rgb *= .84 + .24 * ar; rugo = .92; alto = w * .0003 * f + ar * .0055; }
      else if (ti == 3) { float c = ru3(pz * 190.); diffuseColor.rgb *= .82 + .3 * ru3(pz * 30.); float ar = arruga(pz * 16.); diffuseColor.rgb *= .86 + .2 * ar; rugo = .46 + .22 * c; alto = c * .0006 + ar * .0026; }
      else if (ti == 4) { float c = ru3(vec3(pz.x * 60., pz.y * 9., pz.z * 60.)); float ra = ru3(vec3(pz.x * 300., pz.y * 20., pz.z * 300.)); diffuseColor.rgb *= .66 + .3 * c + .12 * gr; rugo = .26 + .22 * c + .1 * ra; meta = .72; alto = gr * .0012; }
      else if (ti == 5) { float m = ru3(vec3(pz.x * 210., pz.y * 26., pz.z * 210.)), q = ru3(vec3(pz.x * 60., pz.y * 9., pz.z * 60.)); diffuseColor.rgb *= .62 + .42 * m + .34 * q; rugo = .5; alto = m * .0018 + q * .002; }
      else if (ti == 6) { rugo = .2; meta = .04; }
      else if (ti == 7) { float f = 1. / (1. + pow(pasoP * 340., 4.)), w = abs(sin(pz.y * 430. + sin(an * 60.) * .9)) * f; diffuseColor.rgb *= .84 + .2 * w + .1 * gr; rugo = .97; alto = w * .0016 + gr * .002; }
      else if (ti == 8) { float m = ru3(vec3(pz.x * 150., pz.y * 52., pz.z * 150.)), q = ru3(pz * 34.); diffuseColor.rgb *= .7 + .34 * m + .24 * q; rugo = .93; alto = m * .0032 + q * .003; }
      else if (ti == 9) { rugo = .07; }
      else if (ti == 11) { float q = ru3(pz * 44.); diffuseColor.rgb *= .72 + .34 * q + .2 * gr; rugo = .96; alto = q * .005; }
      else if (ti == 12) { vec2 k = celdas(pz * vec3(52., 40., 52.)); float e = smoothstep(.0, .26, k.x); diffuseColor.rgb *= (.5 + .42 * e) * (.86 + .2 * k.y) * (.72 + .42 * gr); rugo = .36 + .2 * k.y; alto = e * .003; }
      else if (ti == 13) { float m = ru3(pz * 11.), n = ru3(pz * 60.), l = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, .78) * .92; diffuseColor.rgb *= .66 + .3 * m + .14 * n; rugo = .3 + .2 * n; alto = ru3(pz * 300.) * .0004 + m * .002; }
      else { rugo = .78; diffuseColor.rgb *= .94 + .1 * gr; } }`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rugo;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = meta;')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (alto != 0.) normal = relieve(normal, alto, faceDirection);')
    .replace('#include <opaque_fragment>', 'if (ti == 0) { float bo = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.5); outgoingLight += diffuseColor.rgb * vec3(.16, .06, .04) * bo; }\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'piloto'; return m; };
export const mat = conGrano(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide })), matS = conGrano(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide })); // matS: para las mallas que se doblan
// junta piezas {g, c, m, t} en una sola malla; col: color propio por vértice
const tc = new THREE.Color();
export function juntar(L) {
  let n = 0; const G = L.map(p => { const g = p.g.index ? p.g.toNonIndexed() : p.m ? p.g.clone() : p.g; if (p.m) g.applyMatrix4(p.m); if (!g.attributes.normal) g.computeVertexNormals(); n += g.attributes.position.count; return g; }), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), T = new Float32Array(n); let o = 0;
  L.forEach((p, i) => { const g = G[i], k = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); T.fill(p.t ?? TELA, o, o + k); if (g.attributes.color) C.set(g.attributes.color.array, o * 3); else { tc.set(p.c); for (let j = o; j < o + k; j++) { C[j * 3] = tc.r; C[j * 3 + 1] = tc.g; C[j * 3 + 2] = tc.b; } } o += k; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('tipo', new THREE.BufferAttribute(T, 1)); return g;
}
// malla de (nu+1)×(nv+1) puntos: f(u, v) devuelve [x, y, z]; col(u, v, p) pinta. Las normales salen de la forma ya deformada
export function paño(nu, nv, f, c, t, { col = null, cierra = false, da = false } = {}) {
  const P = new Float32Array((nu + 1) * (nv + 1) * 3), C = col ? new Float32Array(P.length) : null, I = []; for (let j = 0, o = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, o += 3) { const p = f(i / nu, j / nv); P[o] = p[0]; P[o + 1] = p[1]; P[o + 2] = p[2]; if (C) { col(i / nu, j / nv, p, tc); C[o] = tc.r; C[o + 1] = tc.g; C[o + 2] = tc.b; } if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; if (da) I.push(a, a + 1, b, a + 1, b + 1, b); else I.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); if (C) g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  if (cierra) { const N = g.attributes.normal.array; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1) * 3, b = a + nu * 3, x = N[a] + N[b], y = N[a + 1] + N[b + 1], z = N[a + 2] + N[b + 2], l = Math.hypot(x, y, z) || 1; N[a] = N[b] = x / l; N[a + 1] = N[b + 1] = y / l; N[a + 2] = N[b + 2] = z / l; } }
  return { g, c, t };
}
// ---------- volúmenes que se funden ----------
// elipsoide: radio y escala como en una esfera aplastada; k: cuánto se funde con lo anterior; c: color; resta: hunde en vez de sumar
export const vol = (r, x, y, z, c, sx = 1, sy = 1, sz = 1, k = .02, rx = 0, ry = 0, rz = 0) => { const V = { x, y, z, a: r * sx, b: r * sy, d: r * sz, k, c: new THREE.Color(c ?? 0) }; if (rx || ry || rz) V.q = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).transpose()).elements; return V; };
export const resta = V => ({ ...V, resta: 1 });
const distancia = (V, px, py, pz) => { let x = px - V.x, y = py - V.y, z = pz - V.z; if (V.q) { const q = V.q; [x, y, z] = [q[0] * x + q[3] * y + q[6] * z, q[1] * x + q[4] * y + q[7] * z, q[2] * x + q[5] * y + q[8] * z]; } const a = x / V.a, b = y / V.b, c = z / V.d, k0 = Math.sqrt(a * a + b * b + c * c), a2 = a / V.a, b2 = b / V.b, c2 = c / V.d, k1 = Math.sqrt(a2 * a2 + b2 * b2 + c2 * c2); return k1 < 1e-9 ? -Math.min(V.a, V.b, V.d) : k0 * (k0 - 1) / k1; };
const mezC = new THREE.Color();
export function forma(L) { // distancia a la forma completa; con out, también el color mezclado
  return (x, y, z, out) => { let d = 1e9; for (let i = 0; i < L.length; i++) { const V = L[i], e = distancia(V, x, y, z); if (V.resta) { const h = Math.max(V.k - Math.abs(-e - d), 0) / V.k; d = Math.max(d, -e) + h * h * V.k * .25; continue; } if (i === 0) { d = e; out?.copy(V.c); continue; } const h = Math.max(V.k - Math.abs(d - e), 0) / V.k; if (out) { const w = lim(.5 + (d - e) / (V.k * .6), 0, 1); out.lerp(V.c, w); } d = Math.min(d, e) - h * h * V.k * .25; } return d; };
}
// radio de la forma en la dirección (dx, dy, dz) desde o. Busca de afuera hacia adentro
const radioEn = (F, o, dx, dy, dz, max, t) => { for (let i = 0; i < 26; i++) { const d = F(o[0] + dx * t, o[1] + dy * t, o[2] + dz * t); if (d < .0004) break; t -= d * .92; if (t < .004) return .004; if (t > max) return t = max; } return t; };
// cada punto arranca del radio del vecino: en tres o cuatro pasos llega
// malla de una forma vista desde su centro o: más puntos adelante (+z), donde está la cara. Con pinta(p, n, c) se retoca el color
export function esculpir(L, { t = PIEL, o = [0, 0, 0], nu = 52, nv = 34, max = .6, denso = .55, pinta = null, infla = null } = {}) {
  let r0 = max, u0 = 2; const F = forma(L), dir = (u, v) => { const a = u * PI * 2 + denso * Math.sin(u * PI * 2), b = PI * v, s = Math.sin(b); return [-Math.sin(a) * s, Math.cos(b), -Math.cos(a) * s]; };
  const q = paño(nu, nv, (u, v) => { const [x, y, z] = dir(u, v), r = radioEn(F, o, x, y, z, max, u < u0 || r0 < .006 ? max : Math.min(max, r0 + .012)), p = [o[0] + x * r, o[1] + y * r, o[2] + z * r], e = infla ? infla(p, [x, y, z]) : 0; r0 = r; u0 = u; return e ? [p[0] + x * e, p[1] + y * e, p[2] + z * e] : p; }, 0, t, { cierra: true, col: (u, v, p, c) => { F(p[0], p[1], p[2], mezC); c.copy(mezC); pinta?.(p, c); } });
  { const N = q.g.attributes.normal.array, k = nu + 1; for (const j of [0, nv]) { let x = 0, y = 0, z = 0; for (let i = 0; i < k; i++) { x += N[(j * k + i) * 3]; y += N[(j * k + i) * 3 + 1]; z += N[(j * k + i) * 3 + 2]; } const l = Math.hypot(x, y, z) || 1; for (let i = 0; i < k; i++) N.set([x / l, y / l, z / l], (j * k + i) * 3); } } return q;
}
// ---------- mechones ----------
// tubo que se afina: P puntos, r radio en el medio, plano: cuánto se aplasta hacia adentro
export function mechon(P, r, c, { t = PELO, n = 8, l = 5, raiz = .55, punta = .06, m } = {}) {
  const C = new THREE.CatmullRomCurve3(P.map(p => V3(...p))), g = new THREE.TubeGeometry(C, n, r, l), a = g.attributes.position; for (let i = 0; i <= n; i++) { const s = i / n, q = C.getPointAt(s), k = s < .35 ? raiz + (1 - raiz) * Math.sin(s / .35 * PI / 2) : 1 - (1 - punta) * ((s - .35) / .65) ** 1.7; for (let j = 0; j <= l; j++) { const o = (i * (l + 1) + j) * 3; for (let e = 0; e < 3; e++) { const v = [q.x, q.y, q.z][e]; a.array[o + e] = v + (a.array[o + e] - v) * k; } } }
  g.computeVertexNormals(); return { g, c, t, m };
}
// ---------- pelaje ----------
// hojitas que nacen de la superficie de una pieza y siguen el pelo. flujo(p): hacia dónde va (si no, cae); filtro(p): dónde nace; forma 'pluma': ancha y redondeada
export function pelambre(q, { dens = 3200, l = .03, a = .0042, alza = .28, flujo = null, filtro = null, tope = 5200, t = q.t, contraste = .5, pluma = 0 } = {}) {
  const g = q.g.index ? q.g.toNonIndexed() : q.g.clone(); if (q.m) g.applyMatrix4(q.m); if (!g.attributes.normal) g.computeVertexNormals(); const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color?.array, nt = P.length / 9, acu = new Float32Array(nt); let s = 0;
  for (let i = 0; i < nt; i++) { const o = i * 9, ax = P[o + 3] - P[o], ay = P[o + 4] - P[o + 1], ax2 = P[o + 5] - P[o + 2], bx = P[o + 6] - P[o], by = P[o + 7] - P[o + 1], bz = P[o + 8] - P[o + 2]; s += Math.hypot(ay * bz - ax2 * by, ax2 * bx - ax * bz, ax * by - ay * bx) / 2; acu[i] = s; }
  const n = Math.min(tope, Math.round(s * dens)), V = [], W = [], K = [], col = new THREE.Color(q.c ?? 0), p = V3(), m = V3(), d = V3(), la = V3(); let sem = 7; const az_ = () => (sem = Math.imul(sem, 48271) % 2147483647, Math.abs(sem) / 2147483647); let i = 0;
  for (let k = 0; k < n; k++) { const w = (k + az_()) / n * s; while (i < nt - 1 && acu[i] < w) i++; let u = az_(), v = az_(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const o = i * 9, e = 1 - u - v, L = (A, j) => A[o + j] * e + A[o + 3 + j] * u + A[o + 6 + j] * v; p.set(L(P, 0), L(P, 1), L(P, 2)); if (filtro && !filtro(p)) continue; m.set(L(N, 0), L(N, 1), L(N, 2)).normalize();
    if (flujo) { const f = flujo(p); d.set(f[0], f[1], f[2]); } else d.set(0, -1, 0); d.x += (az_() - .5) * .5; d.y += (az_() - .5) * .3; d.z += (az_() - .5) * .5; d.addScaledVector(m, -d.dot(m)); if (d.lengthSq() < .04) { d.set(az_() - .5, az_() - .5, az_() - .5); d.addScaledVector(m, -d.dot(m)); } d.normalize(); la.crossVectors(d, m).normalize();
    const lg = l * (.6 + .7 * az_()), an = a * (.7 + .6 * az_()), tn = .82 + .36 * az_(), al = alza * (.5 + az_()), r = C ? L(C, 0) : col.r, gg = C ? L(C, 1) : col.g, b = C ? L(C, 2) : col.b, pt = (x, y, h) => [p.x + la.x * x + d.x * y + m.x * h, p.y + la.y * x + d.y * y + m.y * h, p.z + la.z * x + d.z * y + m.z * h];
    const A0 = pt(-an, 0, -.001), B0 = pt(an, 0, -.001), wm = pluma ? 1.15 : .72, A1 = pt(-an * wm, lg * .55, lg * al * .6), B1 = pt(an * wm, lg * .55, lg * al * .6), T = pt(0, lg, lg * al * (pluma ? .7 : .75)), c0 = tn * (1 - contraste * .6), c1 = tn, c2 = tn * (1 + contraste * .5);
    for (const [X, c] of [[A0, c0], [A1, c1], [B0, c0], [B0, c0], [A1, c1], [B1, c1], [A1, c1], [T, c2], [B1, c1]]) { V.push(...X); W.push(m.x, m.y, m.z); K.push(r * c, gg * c, b * c); } }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V), 3)); h.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(W), 3)); h.setAttribute('color', new THREE.BufferAttribute(new Float32Array(K), 3));
  { // que la cara de adelante sea la de afuera
    const A = h.attributes.position.array, B = h.attributes.normal.array, D = h.attributes.color.array; for (let j = 0; j < A.length; j += 9) { const x1 = A[j + 3] - A[j], y1 = A[j + 4] - A[j + 1], z1 = A[j + 5] - A[j + 2], x2 = A[j + 6] - A[j], y2 = A[j + 7] - A[j + 1], z2 = A[j + 8] - A[j + 2]; if ((y1 * z2 - z1 * y2) * B[j] + (z1 * x2 - x1 * z2) * B[j + 1] + (x1 * y2 - y1 * x2) * B[j + 2] < 0) for (const Q of [A, D]) for (let e = 0; e < 3; e++) { const z = Q[j + 3 + e]; Q[j + 3 + e] = Q[j + 6 + e]; Q[j + 6 + e] = z; } } }
  return { g: h, c: 0, t };
}
