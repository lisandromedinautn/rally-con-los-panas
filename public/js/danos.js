// Daño visual de los autos. Todo lo que se abolla, se raya, se astilla o se corta lo hace la placa: la geometría no se toca, así un choque no traba el juego.
// El daño viaja como un código de 8 bits: dos por zona (trompa, cola, costado +x, costado -x), con 0 entero, 1 golpeado y 2 roto.
import * as THREE from '../lib/three.module.js';
export const nivel = (d, z) => d >> z * 2 & 3, peor = d => Math.max(nivel(d, 0), nivel(d, 1), nivel(d, 2), nivel(d, 3));
// a qué zona pertenece cada pieza suelta: 1 disfraz de la trompa, 2 cola, 4 costado +x, 8 costado -x, 16 paragolpes
const caj = new THREE.Box3(), cen = new THREE.Vector3(), tam = new THREE.Vector3(), mt = new THREE.Matrix4();
// piezas que se tienen que caer enteras: sin esto el corte por zona las parte al medio y queda un pedazo en el aire
const JUNTAS = {
  24: (x, y, z) => y > 1 && z < -1.5 ? 2 : -1, // alerón del TC 2000
  31: (x, y, z) => y > .95 && z < -.3 ? 2 : -1, // garrafas de nitro
  34: (x, y, z) => Math.abs(x) > .6 && y > .9 && z < .5 && z > -2 ? x > 0 ? 4 : 8 : -1, // toldo
  43: (x, y, z) => y > .95 && z < 0 ? 2 : -1, // turbina
  45: (x, y, z) => z < -2.1 ? 2 : -1, // rueda de paletas
};
export function zonaDe(q, F, extra, m0, id) {
  if (!q.g.boundingBox) q.g.computeBoundingBox(); mt.identity(); if (m0) mt.multiply(m0); if (q.m) mt.multiply(q.m); caj.copy(q.g.boundingBox).applyMatrix4(mt); caj.getCenter(cen); caj.getSize(tam);
  const { x, y, z } = cen, l = x > 0 ? 4 : 8, ax = Math.abs(x);
  const j = extra && JUNTAS[id] ? JUNTAS[id](x, y, z) : -1; if (j >= 0) return j;
  if (caj.max.z > F.a - .05 && caj.min.z > F.a - .6 && caj.max.y < .52) return 16;
  if (ax > .78 && y > .9 && y < 1.2 && z > .3 && z < 1.1 && tam.y < .3) return l; // espejos
  if (ax > .75 && y > .3 && y < 1 && z < F.puerta[0] && z > F.puerta[1] && tam.z < .5) return l; // manijas y molduras de la puerta
  if (!extra) return z < F.b + .65 && y > 1.02 && tam.z < .8 ? 2 : 0; // alerón
  if (Math.max(tam.x, tam.y, tam.z) > (ax > .35 ? 2.7 : 1.9)) return 0;
  if (z > .75) return x > .1 ? 1 : 0; if (z < -1.05) return x < -.1 || (ax < .8 && y > 1.02 && z < F.b + .65 && F.est !== undefined && !F.propia) ? 2 : 0; return ax > .3 ? l : 0;
}
// puerta: del parante hasta antes de la rueda; los de fórmula pierden un pedazo de pontón
export const zonaF1 = q => { if (!q.g.boundingBox) q.g.computeBoundingBox(); caj.copy(q.g.boundingBox); if (q.m) caj.applyMatrix4(q.m); caj.getCenter(cen); const { x, y, z } = cen; return z > 1.7 && x > .12 ? 1 : z < -1.75 && y > .62 ? 2 : Math.abs(x) > .42 && Math.abs(z) < .75 && y > .2 ? x > 0 ? 4 : 8 : 0; };
export function medidas(F) { if (!F.puerta) { const c = F.cab; F.puerta = F.f1 ? [.3, -.45] : [Math.min(.84, c[3][0] - .06), Math.max(-.84, Math.min(c[2][0] - .35, F.pil ? F.pil[0] : -.4))]; } return F; }

const CAB = /* glsl */`
uniform vec4 uD, uF, uP, uC, uR; uniform vec3 uM; uniform float uK;
float hz(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float rz(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hz(i), hz(i + vec3(1, 0, 0)), f.x), mix(hz(i + vec3(0, 1, 0)), hz(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hz(i + vec3(0, 0, 1)), hz(i + vec3(1, 0, 1)), f.x), mix(hz(i + vec3(0, 1, 1)), hz(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float bollo(vec3 p) { return sin(p.x * 7. + 1.7 * sin(p.z * 5. + p.y * 3.)) * sin(p.y * 9. + 1.3 * sin(p.x * 6.)) + .6 * sin(p.z * 8. + 2. * sin(p.y * 4. + p.x * 5.)); }
vec4 zonas(vec3 p) { float ax = abs(p.x), l = smoothstep(.45, .8, ax) * (1. - smoothstep(.5, .95, abs(p.z + .05))); return vec4(smoothstep(uF.x - 1.15, uF.x - .1, p.z), 1. - smoothstep(uF.y + .1, uF.y + 1., p.z), p.x > 0. ? l : 0., p.x > 0. ? 0. : l); }
`;
const VER = /* glsl */`
vLoc = position; vNor = normal; vFijo = 1. - dan.y;
if (uD.x + uD.y + uD.z + uD.w > .5) {
  int b = int(dan.x + .5), m = int(uM.x + .5), rota = (uD.x > 1.5 ? 1 : 0) | (uD.y > 1.5 ? 2 : 0) | (uD.z > 1.5 ? 4 : 0) | (uD.w > 1.5 ? 8 : 0) | (uD.x > 1.5 ? 16 : 0) | (uD.z > 1.5 || uD.w > 1.5 ? 64 : 0);
  bool pieza = uK > 2.5 && uK < 5.5 && uK != 4.;
  if (m == 0 ? pieza && (b & rota) != 0 : pieza && (b & int(uM.y + .5)) == 0) transformed = vec3(0.);
  else {
    if (dan.y < .5) {
      vec4 w = zonas(position), a = min(uD * .5, 1.); a *= .35 + .65 * a; w *= a; float k = bollo(position);
      float pf = min(.2, (uF.x - 1.58) * .45), pr = min(.2, (-uF.y - 1.58) * .45);
      transformed.z += -w.x * pf * (.7 + .35 * sin(position.x * 2.2 + .6)) + w.y * pr * (.7 + .35 * sin(position.x * 2.4 - .5));
      transformed += vec3(.018 * k, .022 * k, .014 * k) * (w.x + w.y);
      float ca = exp(-pow((position.z - uF.x + .78) / .2, 2.)) * smoothstep(.62, .8, position.y); transformed.y += ca * a.x * (.1 + .05 * sin(position.x * 3. + 1.)) * step(position.y, 1.25);
      transformed.x += -w.z * (.085 + .035 * k) + w.w * (.085 + .035 * k);
      float t = max(0., position.y - 1.25); transformed.x += (a.w - a.z) * .1 * t; transformed.z += (a.y - a.x) * .1 * t; transformed.y -= (a.z * max(0., position.x) + a.w * max(0., -position.x)) * .12 * min(t, 1.);
    }
    if (uM.z > 0. && pieza) { float id = dan.z; transformed += vec3(sin(id * 1.7), abs(sin(id * 2.3)) * .6, sin(id * 3.1)) * uM.z; }
  }
}
`;
// qué pedazos de chapa, vidrio y faros se sacan (modo 0) o se dibujan solos (piezas que se sueltan)
const CORTE = /* glsl */`
float dAny = uD.x + uD.y + uD.z + uD.w; vec4 dz = vec4(0.);
if (dAny > .5) {
  vec3 p = vLoc; int m = int(uM.x + .5); dz = zonas(p) * uD * .5 * vFijo;
  if (uK < 2.5 || uK == 4.) {
    float j = .025 * sin(p.x * 31. + p.z * 23.) + .012 * sin(p.x * 77. + p.z * 61.), pa = p.y > uC.w ? uC.y - .17 - (p.y - uC.w) / max(.1, uC.z - uC.w) * (uC.y - uC.x) : 9.;
    bool tr = p.z > uR.x && p.y < uR.y + j, co = p.z < uR.z && p.y < uR.w + j, pu = abs(p.x) > .47 && p.y > .31 && p.y < uP.z && p.z < min(uP.x, pa) && p.z > uP.y;
    if (m == 0) { if ((tr && uD.x > 1.5) || (co && uD.y > 1.5) || (pu && (p.x > 0. ? uD.z : uD.w) > 1.5)) discard; }
    else if (m == 1 ? !tr : m == 2 ? !(pu && p.x > 0.) : m == 3 ? !(pu && p.x < 0.) : m == 4 ? !co : true) discard;
  }
}
`;
const COLOR = /* glsl */`
if (dAny > .5) {
  vec3 p = vLoc; float w = min(1., dz.x + dz.y + dz.z + dz.w);
  if (uK < .5 || uK == 4. || uK == 5.) {
    float raya = smoothstep(.72, .74, rz(vec3(p.x * 3., p.y * 42. + sin(p.z * 3.) * 2., p.z * 2.2)) * (.72 + .5 * w)) * smoothstep(.12, .4, w), pela = smoothstep(.6, .62, rz(p * vec3(8., 10., 7.)) * (.3 + .5 * w)) * step(.2, w), borde = smoothstep(.57, .6, rz(p * vec3(8., 10., 7.)) * (.3 + .5 * w)) * step(.2, w);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2, .2, .21), raya * .8); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .5, .5), borde * .6); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075, .07, .066), pela * .92);
    diffuseColor.rgb *= 1. - .45 * w * smoothstep(.35, .8, rz(p * 4.5 + 3.)); if (uD.x > 1.5) diffuseColor.rgb *= 1. - .6 * smoothstep(.45, .8, rz(p * 3.) + .2) * dz.x * smoothstep(.6, .85, p.y);
    if (uK < .5 && !gl_FrontFacing) diffuseColor.rgb = vec3(.025);
  } else if (uK < 1.5) {
    bool lado = abs(vNor.x) > .6; bool del = !lado && p.z > uC.x - .1, atr = !lado && p.z < uP.w + .1; float n = lado ? (p.x > 0. ? uD.z : uD.w) : del ? uD.x : atr ? uD.y : 0.;
    if (n > .5) {
      float lejos = length(fwidth(p)) * 8.5; vec2 u = (lado ? p.zy : vec2(p.x, p.y * 1.3)) * 8.5, ce = floor(u), f = fract(u); float d1 = 9., d2 = 9., hh = 0.;
      for (int i = -1; i < 2; i++) for (int k = -1; k < 2; k++) { vec2 g = vec2(i, k), q = ce + g; float h1 = hz(vec3(q, 1.)), h2 = hz(vec3(q, 7.)), d = length(g + vec2(h1, h2) - f); if (d < d1) { d2 = d1; d1 = d; hh = h1; } else if (d < d2) d2 = d; }
      vec2 im = lado ? p.zy - vec2(.15, 1.18) : p.xy - vec2(.3, 1.2); float r = length(im), cerca = 1. - smoothstep(.1, n > 1.5 ? 1.2 : .6, r), an = atan(im.y, im.x), ray = smoothstep(.975, 1., abs(sin(an * 4.5 + sin(r * 9.) * .25))) * (1. - smoothstep(.05, n > 1.5 ? .9 : .55, r));
      if (n > 1.5) { if (!del) { if (p.y > uC.w + .03 + hh * .16) discard; } else if (r < .13 + hh * .13) discard; }
      float gr = max((1. - smoothstep(.015, .05, d2 - d1)) * cerca, ray) * (1. - .75 * smoothstep(.03, .16, lejos)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.75, .8, .82), gr * .9); diffuseColor.a = max(diffuseColor.a, gr * .85); diffuseColor.a = mix(diffuseColor.a, .8, cerca * .15 * n);
    }
  } else if (uK < 2.5) { float n = p.z > 0. ? uD.x : uD.y; if (n > 1.5 || (n > .5 && p.x > .2)) { float t = rz(vec3(p.x * 30., p.y * 30., p.z * 20.)); diffuseColor.rgb = mix(diffuseColor.rgb * .22, vec3(.5), step(.74, t) * .5); apago = .06; } }
}
`;
// la arruga de la chapa se ve por la luz: se inclina la normal con el mismo dibujo del bollo
const NORMAL = /* glsl */`
if (dAny > .5) { float w = min(1., dz.x + dz.y + dz.z + dz.w); if (w > .02) { vec3 p = vLoc; float e = .012, b = bollo(p) + .5 * bollo(p * 2.3); vec3 g = vec3(bollo(p + vec3(e, 0, 0)) + .5 * bollo((p + vec3(e, 0, 0)) * 2.3) - b, bollo(p + vec3(0, e, 0)) + .5 * bollo((p + vec3(0, e, 0)) * 2.3) - b, bollo(p + vec3(0, 0, e)) + .5 * bollo((p + vec3(0, 0, e)) * 2.3) - b) / e; normal = normalize(normal - normalMatrix * g * .035 * w); nonPerturbedNormal = normal; } }
`;
// K: 0 chapa, 1 vidrio, 2 faros, 3 piezas sueltas, 4 número y carteles, 5 piezas pintadas, 6 luz de freno
export function preparar(m, K, dan, modo = [0, 0, 0]) {
  const u = { uD: dan.uD, uF: dan.uF, uP: dan.uP, uC: dan.uC, uR: dan.uR, uM: { value: new THREE.Vector3(...modo) }, uK: { value: K } }; m.userData = { ...m.userData, uM: u.uM, K };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); const V = 'varying vec3 vLoc, vNor; varying float vFijo;\n', N = s.fragmentShader.includes('#include <normal_fragment_begin>');
    s.vertexShader = 'attribute vec4 dan;\n' + V + CAB + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VER);
    s.fragmentShader = V + CAB + (N ? 'uniform mat3 normalMatrix;\n' : '') + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat apago = 1.;\n' + CORTE).replace('#include <color_fragment>', '#include <color_fragment>\n' + COLOR).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n' + NORMAL).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= apago;');
  }; m.customProgramCacheKey = () => 'dano'; return m;
}
export function crearDano(F) {
  medidas(F); const c = F.cab || [[-.5, .3, .8], [-.4, .3, 1], [.2, .3, 1], [.6, .3, .8]], v = (...a) => ({ value: new THREE.Vector4(...a) });
  return { code: 0, F, uD: v(0, 0, 0, 0), uF: v(F.a, F.b, F.w || .8, 0), uP: v(F.puerta[0], F.puerta[1], F.f1 ? .66 : c[2][2] - .075, c[1][0]), uC: v(c[2][0], c[3][0], c[2][2], c[3][2]), uR: F.f1 ? v(1.95, 2, -1.7, 2) : v(F.a - .42, .5, F.b + .4, .56) };
}

// ---------- cambio de estado ----------
// partes del auto que se pueden dibujar sueltas: [modo del recorte, piezas que lleva, centro]
const suelta = (F, z) => z === 0 ? [5, 1, [.4, .8, F.a - .5]] : z === 1 ? [4, 2, [0, .6, F.b + .2]] : [z, z === 2 ? 4 : 8, [(z === 2 ? 1 : -1) * (F.f1 ? .6 : .82), .8, (F.puerta[0] + F.puerta[1]) / 2]];
function copia(g, modo, piezas, centro) { const d = g.userData.dan, G = new THREE.Group(), tira = []; for (const [geo, mat] of d.mallas) { const K = mat.userData.K; if (modo === 5 && K !== 3 && K !== 5) continue; const m = mat.clone(); m.side = THREE.DoubleSide; preparar(m, K, d, [modo, piezas, 0]); d.vivos.add(m); tira.push(m); const o = new THREE.Mesh(geo, m); o.position.set(-centro[0], -centro[1], -centro[2]); o.castShadow = false; o.frustumCulled = false; o.userData.dn = true; G.add(o); } G.soltar = () => { for (const m of tira) { d.vivos.delete(m); m.dispose(); } }; G.abre = v => { for (const m of tira) m.userData.uM.value.z = v; }; return G; }
export function ponerDano(g, code) {
  const u = g.userData, d = u.dan; if (!d || d.code === code) return; d.code = code; d.uD.value.set(nivel(code, 0), nivel(code, 1), nivel(code, 2), nivel(code, 3)); const roto = nivel(code, 0) > 1;
  if (roto && !d.cuelga && !d.cayo) { const F = d.F, c = F.f1 ? [-.1, .3, 2] : [-F.w * .72, .42, F.a - .3]; d.cuelga = copia(g, 1, 16, c); d.cuelga.position.set(...c); d.cuelga.c = c; d.cuelga.rotation.set(0, .05, -.15); d.cuelga.visible = !u.fan; d.camino = 0; u.cuerpo.add(d.cuelga); }
  if (!roto) { d.cayo = false; if (d.cuelga) { u.cuerpo.remove(d.cuelga); d.cuelga.soltar(); d.cuelga = null; } } d.tripas.visible = roto || nivel(code, 1) > 1; if (d.hab) d.hab.visible = nivel(code, 2) > 1 || nivel(code, 3) > 1;
  for (const i of [0, 1]) { const r = nivel(code, 2 + i) > 1, s = i ? -1 : 1; u.ruedas[i].w.rotation.z = r ? .1 : 0; u.ruedas[i].e.rotation.z = r ? s * -.13 : 0; }
}

// ---------- pedazos que vuelan, humo y chispas ----------
export function crearRestos({ esc, cam, pista, nube }) {
  const NH = 420, NC = 70, pl = new THREE.PlaneGeometry(1, 1), malla = (mat, n) => { const o = new THREE.InstancedMesh(pl, mat, n); o.frustumCulled = false; o.count = n; for (let i = 0; i < n; i++) { o.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); o.setColorAt(i, new THREE.Color(1, 1, 1)); } esc.add(o); return o; };
  const humo = malla(new THREE.MeshBasicMaterial({ map: nube, transparent: true, opacity: .7, depthWrite: false }), NH), chis = malla(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }), NC), H = Array.from({ length: NH }, () => ({ t: 9, v: 1 })), C = Array.from({ length: NC }, () => ({ t: 9, v: 1 })), L = [];
  let ih = 0, ic = 0; const A = Math.random, mz = new THREE.Matrix4(), q = new THREE.Quaternion(), ez = new THREE.Vector3(0, 0, 1), p = new THREE.Vector3(), k3 = new THREE.Vector3(), col = new THREE.Color(), d3 = new THREE.Vector3();
  const echarHumo = (x, y, z, vx, vy, vz, s, n) => { const i = ih = (ih + 1) % NH; Object.assign(H[i], { x, y, z, vx, vy, vz, s, t: 0, v: n > 1 ? .6 + A() * .4 : .5 + A() * .3, a: A() * 6 }); const g = n > 1 ? .025 + A() * .05 : .72 + A() * .2; humo.setColorAt(i, col.setRGB(g, g, g * 1.02)); humo.instanceColor.needsUpdate = true; };
  const chispa = (x, y, z, vx, vy, vz) => { const i = ic = (ic + 1) % NC; Object.assign(C[i], { x, y, z, vx: vx + (A() - .5) * 3, vy: vy + A() * 2.5, vz: vz + (A() - .5) * 3, t: 0, v: .2 + A() * .3 }); chis.setColorAt(i, col.setRGB(1, .55 + A() * .35, .15 + A() * .2)); chis.instanceColor.needsUpdate = true; };
  function soltar(g, G, c, v, lado, abre) { // desprende una copia: sale con la velocidad del auto y rebota
    const cu = g.userData.cuerpo; cu.updateWorldMatrix(true, false); G.position.set(...c).applyMatrix4(cu.matrixWorld); G.quaternion.setFromRotationMatrix(cu.matrixWorld); esc.add(G); if (L.length > 11) quitar(0);
    d3.set(...lado).applyQuaternion(G.quaternion); L.push({ g, G, abre, t: 0, vx: v[0] * .62 + d3.x * (3 + A() * 2), vy: 2.6 + A() * 2, vz: v[1] * .62 + d3.z * (3 + A() * 2), wx: (A() - .5) * 9, wy: (A() - .5) * 8, wz: (A() - .5) * 9 });
  }
  const quitar = i => { const o = L.splice(i, 1)[0]; esc.remove(o.G); o.G.soltar(); };
  return {
    lista: L, limpiar() { while (L.length) quitar(0); for (const o of H) o.t = 9; for (const o of C) o.t = 9; },
    olvidar(g) { for (let i = L.length - 1; i >= 0; i--) if (L[i].g === g) quitar(i); },
    // o: posición, rumbo y velocidad del auto; vivo: pasó recién (no es un salto en la repetición ni un auto que ya llegó roto)
    ver(g, code, o, dt, vivo) {
      const u = g.userData, d = u.dan; if (!d) return; const s = Math.sin(o.yaw), k = Math.cos(o.yaw), v = [o.vx ?? s * o.vf, o.vz ?? k * o.vf], an = d.code;
      if (code !== an) { ponerDano(g, code); if (vivo && d.visto && g.visible) for (let z = 0; z < 4; z++) { const a = nivel(an, z), b = nivel(code, z); if (b < 2 || a > 1) continue; const [m, pz, c] = suelta(d.F, z); soltar(g, copia(g, m, pz, c), c, v, z === 0 ? [.5, 0, .4] : z === 1 ? [0, 0, -1] : [z === 2 ? 1 : -1, 0, 0], z !== 1); } if (vivo && d.visto) for (let i = 0; i < 14; i++) chispa(o.x + s, o.y + .5, o.z + k, v[0] * .4, 1, v[1] * .4); }
      d.visto = true; const n = peor(code), D = cam.position.distanceTo(g.position); if (!n || !(dt > 0) || D > 110 || u.fan) return;
      // humo del capot: sale por los bordes y se abre a los costados, para no tapar el camino
      const F = d.F, av = F.f1 ? -.6 : F.a - .75, vel = Math.abs(o.vf); d.hu = (d.hu || 0) + dt * (n > 1 ? 18 : 10); while (d.hu > 1) { d.hu--; const l = A() < .5 ? 1 : -1, lx = l * (.35 + A() * .4), y = o.y + (F.f1 ? .8 : .85) + (F.monstruo || 0), sal = .5 + vel * .03; echarHumo(o.x + s * av + k * lx, y, o.z + k * av - s * lx, v[0] * .86 + k * l * sal, 1 + A() * .5, v[1] * .86 - s * l * sal, (n > 1 ? .6 : .5) * (.7 + A() * .6), n); }
      if (d.cuelga) { const G = d.cuelga, ra = !o.aire && vel > 3; d.camino += vel * dt; G.rotation.z = -.15 - .035 * Math.sin(d.camino * 1.9) * Math.min(1, vel / 8) - .015 * Math.sin(d.camino * 5.3); G.rotation.y = .05 + .02 * Math.sin(d.camino * 2.7);
        if (ra && A() < dt * vel * 2.2) { const x = F.f1 ? .6 : F.w * .75, z = F.f1 ? 2.2 : F.a - .25; chispa(o.x + s * z + k * x, o.y + .06, o.z + k * z - s * x, v[0] * .35, .6, v[1] * .35); }
        if (vivo && d.camino > 420 && !F.f1) { u.cuerpo.remove(G); d.cuelga = null; d.cayo = true; G.position.set(0, 0, 0); soltar(g, G, G.c, v, [.6, 0, .2], false); } }
    },
    cuadro(dt) {
      const T = pista(); for (let i = L.length - 1; i >= 0; i--) { const o = L[i], G = o.G; o.t += dt; if (o.t > 6) { quitar(i); continue; } if (o.abre) G.abre(Math.min(1.1, o.t * .9)); o.vy -= 13 * dt; G.position.x += o.vx * dt; G.position.y += o.vy * dt; G.position.z += o.vz * dt; const y = T.height(G.position.x, G.position.z) + .16;
        if (G.position.y < y) { G.position.y = y; const r = Math.abs(o.vy) > 1.2; o.vy = r ? -o.vy * .38 : 0; const f = r ? .7 : Math.exp(-3.5 * dt); o.vx *= f; o.vz *= f; o.wx *= f; o.wy *= f; o.wz *= f; } G.rotation.x += o.wx * dt; G.rotation.y += o.wy * dt; G.rotation.z += o.wz * dt; G.scale.setScalar(Math.min(1, (6 - o.t) * 1.6 + .001)); }
      const pinta = (P, M, f) => { P.forEach((o, i) => { o.t += dt; if (o.t < o.v) f(o, i); else if (!o.no) { o.no = true; M.setMatrixAt(i, mz.makeScale(0, 0, 0)); } }); M.instanceMatrix.needsUpdate = true; };
      pinta(H, humo, (o, i) => { o.no = false; const t = o.t / o.v, e = Math.exp(-.6 * dt); o.vx *= e; o.vz *= e; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; const k = o.s * (.5 + 1.5 * t) * Math.max(0, Math.min(1, (Math.hypot(o.x - cam.position.x, o.y - cam.position.y, o.z - cam.position.z) - 4) / 2.5)) /* cerca de la cámara se borra: no tapa la vista */ * Math.min(1, t * 8 + .2) * Math.min(1, (1 - t) * 2.2); q.setFromAxisAngle(ez, o.a + o.t).premultiply(cam.quaternion); humo.setMatrixAt(i, mz.compose(p.set(o.x, o.y, o.z), q, k3.set(k, k, k))); });
      pinta(C, chis, (o, i) => { o.no = false; o.vy -= 9 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; const k = .05 * (1 - o.t / o.v) + .012; chis.setMatrixAt(i, mz.compose(p.set(o.x, o.y, o.z), cam.quaternion, k3.set(k, k, k))); });
    },
  };
}
