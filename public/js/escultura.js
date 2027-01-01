// Herramientas para modelar a los pilotos: volúmenes que se funden entre sí, mechones de pelo, ropa que sigue el cuerpo y un material con grano propio para cada cosa
import * as THREE from '../lib/three.module.js';
const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z), lim = (v, a, b) => v < a ? a : v > b ? b : v;
export const sua = (a, b, x) => { x = lim((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// ---------- ruido ----------
const az = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
export const ruido = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j), w = f(z - k), L = (a, b, t) => a + (b - a) * t, c = (a, b) => L(az(i, j + a, k + b), az(i + 1, j + a, k + b), u); return L(L(c(0, 0), c(1, 0), v), L(c(0, 1), c(1, 1), v), w); };
// ---------- materiales ----------
// cada pieza dice de qué está hecha con t; el grano se calcula en la placa, sin imágenes
export const PIEL = 0, TELA = 1, JEAN = 2, CUERO = 3, METAL = 4, PELO = 5, PINTURA = 6, LANA = 7, PELAJE = 8, OJO = 9, GOMA = 10, PIEDRA = 11, ESCAMA = 12;
const GRANO = /* glsl */`
  float az3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float ru3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(az3(i), az3(i + vec3(1,0,0)), f.x), mix(az3(i + vec3(0,1,0)), az3(i + vec3(1,1,0)), f.x), f.y), mix(mix(az3(i + vec3(0,0,1)), az3(i + vec3(1,0,1)), f.x), mix(az3(i + vec3(0,1,1)), az3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  vec3 relieve(vec3 N, float h, float cara){ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), a = cross(sy, N), b = cross(N, sx); float d = dot(sx, a) * cara; vec3 g = sign(d) * (dFdx(h) * a + dFdy(h) * b); return normalize(abs(d) * N - g); }`;
const conGrano = m => { m.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tipo; varying float vTipo; varying vec3 vPz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTipo = tipo; vPz = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTipo; varying vec3 vPz;' + GRANO).replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
    int ti = int(vTipo + .5); float pasoP = length(fwidth(vPz)), alto = 0., rugo = .8, meta = 0.; vec3 pz = vPz;
    { float an = atan(pz.x, pz.z), gr = ru3(pz * 21.);
      if (ti == 0) { float n = ru3(pz * 70.); diffuseColor.rgb *= .955 + .09 * n; rugo = .5 + .12 * n; alto = ru3(pz * 420.) * .00022; }
      else if (ti == 1) { float f = 1. / (1. + pow(pasoP * 1100., 4.)), w = sin(pz.y * 1250.) * sin((pz.x + pz.z) * 1250.); diffuseColor.rgb *= .93 + .13 * gr + .05 * w * f; rugo = .86; alto = w * .0003 * f + ru3(vec3(pz.x * 26., pz.y * 15., pz.z * 26.)) * .0035; }
      else if (ti == 2) { float f = 1. / (1. + pow(pasoP * 900., 4.)), w = sin((pz.x + pz.z + pz.y) * 1100.), ga = ru3(vec3(pz.x * 9., pz.y * 5., pz.z * 9.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.42, .52, .64), .26 * smoothstep(.45, .95, ga)) * (.9 + .12 * gr + .13 * w * f); rugo = .92; alto = w * .0003 * f + gr * .003; }
      else if (ti == 3) { float c = ru3(pz * 190.); diffuseColor.rgb *= .82 + .3 * ru3(pz * 30.); rugo = .42 + .22 * c; alto = c * .0006 + gr * .0012; }
      else if (ti == 4) { float c = ru3(vec3(pz.x * 60., pz.y * 9., pz.z * 60.)); diffuseColor.rgb *= .86 + .2 * c; rugo = .24 + .14 * c; meta = .55; }
      else if (ti == 5) { float m = ru3(vec3(pz.x * 210., pz.y * 26., pz.z * 210.)), q = ru3(vec3(pz.x * 60., pz.y * 9., pz.z * 60.)); diffuseColor.rgb *= .62 + .42 * m + .34 * q; rugo = .5; alto = m * .0018 + q * .002; }
      else if (ti == 6) { rugo = .2; meta = .04; }
      else if (ti == 7) { float f = 1. / (1. + pow(pasoP * 340., 4.)), w = abs(sin(pz.y * 430. + sin(an * 60.) * .9)) * f; diffuseColor.rgb *= .84 + .2 * w + .1 * gr; rugo = .97; alto = w * .0016 + gr * .002; }
      else if (ti == 8) { float m = ru3(vec3(pz.x * 150., pz.y * 52., pz.z * 150.)), q = ru3(pz * 34.); diffuseColor.rgb *= .7 + .34 * m + .24 * q; rugo = .93; alto = m * .0032 + q * .003; }
      else if (ti == 9) { rugo = .07; }
      else if (ti == 11) { float q = ru3(pz * 44.); diffuseColor.rgb *= .72 + .34 * q + .2 * gr; rugo = .96; alto = q * .005; }
      else if (ti == 12) { vec2 u = vec2(an * 9., pz.y * 62.); u.x += step(1., mod(u.y, 2.)) * .5; vec2 k = fract(u) - vec2(.5, .15); float e = smoothstep(.62, .2, length(k * vec2(1., .8))); diffuseColor.rgb *= .74 + .34 * e; rugo = .46; alto = e * .003; }
      else { rugo = .78; diffuseColor.rgb *= .94 + .1 * gr; } }`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rugo;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = meta;')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (alto != 0.) normal = relieve(normal, alto, faceDirection);')
    .replace('#include <opaque_fragment>', 'if (ti == 0) { float bo = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.5); outgoingLight += diffuseColor.rgb * vec3(.3, .11, .07) * bo; }\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'piloto'; return m; };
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
