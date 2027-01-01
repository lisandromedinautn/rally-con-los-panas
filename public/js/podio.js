// Escena del podio: los tres primeros festejan pasando el arco de llegada, con sus autos atrás
import * as THREE from '../lib/three.module.js';
import { M, caja, cartel } from './geo.js';
import { crearAuto, animarAuto, fundir, tono, parDe, MODELOS, hexa } from './car.js';
import { ponerDano } from './danos.js';
import { decodificar } from './replay.js';
import { crearPiloto, animarPiloto, crearCopa } from './pilotos.js';

const X = [0, -1.55, 1.55], ALTO = [1.0, .76, .56], METAL = [0xf2bd2c, 0xd3d9df, 0xc47a42], NC = 220, sua = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export const podioDe = dat => dat.autos.filter(a => a.ms).sort((a, b) => a.ms - b.ms).slice(0, 3);
export function crearPodio({ esc, cam, T, apoyar, dat, sol }) {
  const G = podioDe(dat); if (!G.length) return null;
  // sobre el camino, a unos metros del arco y con el arco de fondo; del lado que deja el sol de frente, para que no salgan a contraluz
  const meta = T.L ? T.start : T.finish, q0 = T.pose(meta, 0), cara = Math.sin(q0.yaw) * sol.x + Math.cos(q0.yaw) * sol.z < 0 ? -1 : 1, o = T.pose(meta + 5 * cara, 0); if (cara < 0) o.yaw += Math.PI; const sn = Math.sin(o.yaw), cs = Math.cos(o.yaw), aX = (x, z) => o.x + x * cs + z * sn, aZ = (x, z) => o.z - x * sn + z * cs, piso = (x, z) => T.height(aX(x, z), aZ(x, z));
  let y0 = -1e9, ymin = 1e9; for (const x of [-2.6, 0, 2.6]) for (const z of [-1.1, 0, 1.3]) { const h = piso(x, z); y0 = Math.max(y0, h); ymin = Math.min(ymin, h); } const g = new THREE.Group(), tirar = [], H = y0 - ymin + .3; g.position.set(o.x, y0, o.z); g.rotation.y = o.yaw; g.visible = false; esc.add(g);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: THREE.DoubleSide }), [c1, c2] = [parDe(G[0].c, G[0].a)[0], tono(parDe(G[0].c, G[0].a), ['b', 0])]; tirar.push(mat);
  { const L = [caja(5.3, .12 + H, 2.5, 0, (.12 - H) / 2, .1, 0x23262d), caja(5.34, .05, 2.54, 0, .1, .1, c1)]; for (let i = 0; i < 3; i++) L.push(caja(1.5, ALTO[i], 1.3, X[i], ALTO[i] / 2 + .1, 0, 0xf4f1e8), caja(1.54, .07, 1.34, X[i], ALTO[i] + .085, 0, METAL[i])); const q = fundir(L), m = new THREE.Mesh(q, mat); m.castShadow = m.receiveShadow = true; g.add(m); tirar.push(q); }
  const F = h => `italic 800 ${h}px "Saira Condensed", "Arial Narrow", Arial, sans-serif`, letrero = (txt, col, w, h, x, y, z, px, wt = 512, ht = 128) => { const t = cartel(txt, null, col, wt, ht, F(px)), m = new THREE.MeshBasicMaterial({ map: t, transparent: true, color: T.T.noche ? 0xb8b8b8 : 0xffffff }), q = new THREE.PlaneGeometry(w, h), k = new THREE.Mesh(q, m); k.position.set(x, y, z); g.add(k); tirar.push(t, m, q); };
  const L = G.map((a, i) => { // piloto, copa y auto de cada puesto
    letrero(String(i + 1), '#17181c', Math.min(.6, ALTO[i] - .2), Math.min(.6, ALTO[i] - .2), X[i], ALTO[i] / 2 + .21, .66, 118, 128, 128); letrero(a.n.toUpperCase(), '#c8201c', 1.3, .2, X[i], .21, .665, 62, 512, 80);
    const p = crearPiloto(a.a, a.c); p.g.position.set(X[i], ALTO[i] + .12, .05); p.g.rotation.y = -X[i] * .1; g.add(p.g); const copa = crearCopa(i); if (i < 2) p.brazos[0].m.add(copa); else { copa.position.set(X[i] - .48, ALTO[i] + .12 + .13 * .85, .4); g.add(copa); } if (i < 2) copa.position.set(0, -.05, .034);
    const v = crearAuto(a.a, a.c, a.n, a.num || i + 1, dat.autos.length < 5, a.l), [x, z, r] = [[-.4, -5.4, .95], [-4.3, -2.6, .55], [4.3, -2.6, -.55]][i], wx = aX(x, z), wz = aZ(x, z); { const s = decodificar(a.d); ponerDano(v, s.n ? s.fl[s.n - 1] >> 3 & 255 : 0); } /* sube como terminó la carrera */ v.rotation.order = 'YXZ'; v.visible = false; if (v.userData.tag) v.userData.tag.visible = false; esc.add(v); apoyar(v, wx, T.height(wx, wz), wz, o.yaw + r, 1, false);
    return { ...a, p, copa, v, i };
  });
  // papelitos
  const pg = new THREE.PlaneGeometry(.075, .045), pm = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: T.T.noche ? 0xa0a0a0 : 0xffffff }), pa = new THREE.InstancedMesh(pg, pm, NC), COL = [c1, c2, 0xf2bd2c, 0xffffff, 0xff4f98, 0x35b4ff].map(c => new THREE.Color(c)), A = Math.random, S = Array.from({ length: NC }, (_, i) => { pa.setColorAt(i, COL[i % 6]); return { x: (A() - .5) * 9, y: 5 + A() * 6, z: -2 + A() * 6, v: .9 + A() * .8, f: A() * 6.3, w: 3 + A() * 5 }; }), e = new THREE.Object3D(); pa.frustumCulled = false; g.add(pa); tirar.push(pg, pm);
  const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), mira = new THREE.Vector3(); let t = 0, toma = -1; const api = { g, txt: '', corte: false, dura: 0 };
  // tomas: entrada, un primer plano por puesto (del tercero al primero) y la salida
  // cada toma sale de una lista de planos distintos, al azar y sin repetir dentro del mismo podio
  const saca = V => V.splice(Math.random() * V.length | 0, 1)[0], ENTRA = [u => [[-5.2 + u * 3, 1.3 + u * .5, 8.6 - u * 1.6], [0, 1.45, 0], 46], u => [[4.8 - u * 2.6, 4.6 - u * 2.7, 9.4 - u * 2.4], [0, 1.4, 0], 46], u => [[0, .7 + u * .7, 10.5 - u * 4], [0, 1.6 - u * .1, 0], 44], u => [[5 - u * 8, 1.1, 7.2], [0, 1.45, 0], 50]];
  // primer plano: s = lado libre del que mira, h = piso del escalón, a = alto del piloto
  const CERCA = [(px, h, a, s) => u => [[px + s * (.9 - u * .5), h + a * .72, 3.5 - u * .25], [px, h + a * .66, 0], 38], (px, h, a, s) => u => [[px + s * (.5 + u * .4), h + a * .16, 3.0 - u * .2], [px, h + a * .68, 0], 46], (px, h, a, s) => u => [[px + s * Math.sin(.95 - u * .8) * 3.3, h + a * (.95 - u * .15), Math.cos(.95 - u * .8) * 3.3], [px, h + a * .62, 0], 42], (px, h, a, s) => u => [[px + s * .25, h + a * .86, 2.15 + u * 1.5], [px, h + a * (.84 - u * .16), 0], 40], (px, h, a, s) => u => [[px + s * (.2 + u * .9), h + a * (1.35 - u * .2), 3.3], [px, h + a * .64, 0], 42]];
  const SALE = [u => [[2.6 + u * 2.2, 2.2 + u * 2, 7.4 + u * 1.8], [0, 1.35, -.6], 46], u => [[-3.6 + u * 1.2, .8 + u * .4, 6.2 + u * 1.6], [0, 1.6, -.4], 50], u => [[Math.sin(-.7 + u * 1.3) * 7.6, 2.4 + u * .8, Math.cos(-.7 + u * 1.3) * 7.6], [0, 1.35, -.4], 48], u => [[.4, 1.9 + u * 3.6, 5.2 + u * 5], [0, 1.5 - u * .3, -.8], 48]];
  const TOMAS = [{ d: 2.8, txt: 'Podio', f: saca(ENTRA) }];
  for (const x of [...L].reverse()) { const i = x.i; TOMAS.push({ d: i ? 2.4 : 3.6, i, txt: `${i + 1}º ${x.n}`, sub: MODELOS[x.a], f: saca(CERCA)(X[i], ALTO[i] + .12, x.p.alto, i === 1 ? -1 : i === 2 ? 1 : Math.random() < .5 ? -1 : 1) }); }
  TOMAS.push({ d: 3.8, txt: `¡Ganó ${G[0].n}!`, sub: '', f: saca(SALE) }); for (const c of TOMAS) { if (c.i !== undefined) L[c.i].toma = [api.dura, api.dura + c.d]; api.dura += c.d; }
  Object.assign(api, {
    empezar() { t = 0; toma = -1; g.visible = true; for (const x of L) x.v.visible = true; T.reponer(); },
    get fin() { return t >= api.dura; },
    cuadro(dt) { // devuelve dónde está la escena, para el sol y las luces
      t += dt; g.updateMatrixWorld();
      for (const x of L) { animarPiloto(x.p, t, { puesto: x.i, toma: x.toma, fin: api.dura - 3.8 }, dt); animarAuto(x.v, { vf: 0, steer: 0, w: 0, brake: 0, gas: 0 }, dt); if (x.i < 2) { x.p.g.updateMatrixWorld(true); x.p.brazos[0].m.getWorldQuaternion(q1).invert(); x.copa.quaternion.copy(q1.multiply(g.getWorldQuaternion(q2))); } } // la copa siempre queda derecha
      S.forEach((s, i) => { s.y -= s.v * dt; if (s.y < -.2) { s.y = 7 + A() * 2; s.x = (A() - .5) * 9; } e.position.set(s.x + Math.sin(t * 1.4 + s.f) * .3, s.y, s.z + Math.cos(t * 1.1 + s.f) * .2); e.rotation.set(t * s.w, s.f, t * s.w * .7); e.updateMatrix(); pa.setMatrixAt(i, e.matrix); }); pa.instanceMatrix.needsUpdate = true;
      let k = 0, r = t; while (k < TOMAS.length - 1 && r >= TOMAS[k].d) r -= TOMAS[k++].d; const c = TOMAS[k]; api.corte = k !== toma; toma = k; api.txt = c.txt; api.sub = c.sub || '';
      const [p, m, fov] = c.f(sua(Math.min(1, r / c.d))), an = Math.max(1, 1.45 / cam.aspect), wx = aX(p[0], p[2]), wz = aZ(p[0], p[2]); cam.position.set(wx, Math.max(y0 + p[1], T.height(wx, wz) + .7), wz); mira.set(aX(m[0], m[2]), y0 + m[1], aZ(m[0], m[2])); const f = Math.min(85, 2 * Math.atan(Math.tan(fov * Math.PI / 360) * an) * 180 / Math.PI); if (Math.abs(cam.fov - f) > .05) { cam.fov = f; cam.updateProjectionMatrix(); } cam.lookAt(mira);
      return { x: aX(0, 9), y: y0 + .8, z: aZ(0, 9), yaw: o.yaw + Math.PI, vf: 0, vx: 0, vz: 0 };
    },
    cerrar() { esc.remove(g); for (const x of L) { esc.remove(x.v); x.v.liberar(); x.p.liberar(); x.copa.geometry.dispose(); } pa.dispose(); for (const q of tirar) q.dispose(); },
  });
  return api;
}
