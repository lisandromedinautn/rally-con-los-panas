import * as THREE from '../lib/three.module.js';
import { PENA, PUNTOS, POWER, MAXF, listaPuntos } from './reglas.js';
import { temaDe, FECHAS, TRAMOS, tramoPorId, claveRec, baseDe, MAXV, N_AUTOS, N_COLORES, N_LLANTAS } from './stages.js';
import { buildTrack, trazado, DS, HW } from './track.js';
import { nuevoAuto, paso, piloto, reubicar, choque, rebufo, ventaja, PASO } from './physics.js';
import { crearMundo, dirDe } from './world.js';
import { crearSol, calidadSombras, moverSol } from './luces.js';
import { crearAuto, animarAuto, fantasma, mFan, mOro, ponerEntorno, COLORES, LISOS, LLANTAS, MODELOS, hexa, ORIGINAL, ORIG, parDe } from './car.js';
import * as A from './audio.js';
import * as Mu from './musica.js';
import { Grabador, resumen, validar, decodificar, leer } from './replay.js';
import { crearRepro, CAMARAS } from './repro.js';
import { crearSolo } from './solo.js';
import { momentos, TOMA } from './momentos.js';
import * as Ma from './mando.js';
import { crearMandoUI } from './mandoui.js';
import { crearNav } from './navpad.js';

const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), BOT = Q.has('bot'), SOLO = Q.has('solo') || 'solo' in document.documentElement.dataset; let solo = null;
const lee = (k, d) => { try { const v = localStorage.getItem('rr.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, guarda = (k, v) => { try { localStorage.setItem('rr.' + k, JSON.stringify(v)); } catch {} };
const el = (t, p = {}, ...h) => { const e = Object.assign(document.createElement(t), p); e.append(...h); return e; };
const fmt = ms => { ms = Math.max(0, Math.round(ms)); return `${ms / 60000 | 0}:${String((ms / 1000 | 0) % 60).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`; };
const uno = lee('yo', null), yo = { n: '', c: Math.random() * (N_COLORES - 1) | 0, a: 0, l: 0, num: 0, ...(uno || {}) }; let clave = lee('clave', null); if (!clave) { clave = Math.random().toString(36).slice(2) + Date.now().toString(36); guarda('clave', clave); }
if (BOT) { yo.n = 'Bot ' + (Q.get('bot') || ''); yo.c = (+Q.get('bot') || 0) % 10; yo.a = (+Q.get('bot') || 0) % N_AUTOS; clave = 'bot' + Q.get('bot') + Math.random(); }
const aj = { cal: 2, vol: .8, mus: .5, voz: true, cam: 0, esp: false, fan: true, tac: 0, ...lee('aj', {}) }; if (aj.cam > 2) { aj.cam = aj.cam === 3 ? 0 : 2; aj.esp = true; } // antes el espejo era parte de la cámara
 A.ajustes(aj); Mu.ajustar({ vol: aj.mus });

// ---------- escena ----------
let ren; try { ren = new THREE.WebGLRenderer({ canvas: $('cv'), antialias: true, powerPreference: 'high-performance' }); } catch { $('carga').textContent = 'Este navegador no tiene WebGL. Activá la aceleración por hardware o probá con Chrome.'; throw new Error('sin WebGL'); }
const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .3, 1000), hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a60, 1), sol = crearSol(), dirSol = new THREE.Vector3(.7, .6, -.4).normalize(), pmrem = new THREE.PMREMGenerator(ren); let envRT = null, vista = 1;
const mira3 = new THREE.Vector3(); esc.add(hemi, sol, sol.target);
const foco = new THREE.SpotLight(0xffefc8, 0, 110, .55, .6, 1.1); esc.add(foco, foco.target);
let pr = 1; const DIST = [170, 230, 300];
function calidad() { pr = Math.min(devicePixelRatio || 1, [.75, 1.25, 2][aj.cal]); calidadSombras(ren, sol, aj.cal); tam(); }
function tam() { ren.setPixelRatio(pr); ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', tam);
// polvo: bocanadas suaves que miran a la cámara
function bocanada() { const q = document.createElement('canvas'); q.width = q.height = 128; const x = q.getContext('2d'); let s = 9; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = r() * 30, R = 16 + r() * 16, X = 64 + Math.cos(a) * d, Y = 64 + Math.sin(a) * d, g = x.createRadialGradient(X, Y, 0, X, Y, R), v = 225 + r() * 30 | 0; g.addColorStop(0, `rgba(${v},${v},${v},.2)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } const t = new THREE.CanvasTexture(q); t.colorSpace = THREE.SRGBColorSpace; return t; }
const NP = 170, polvo = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: bocanada(), transparent: true, opacity: .85, depthWrite: false }), NP), pp = Array.from({ length: NP }, () => ({ t: 9, v: 1 })), mz = new THREE.Matrix4(); let ip = 0; polvo.frustumCulled = false; esc.add(polvo);
const colP = new THREE.Color(1, 1, 1), colA = new THREE.Color(); function echar(x, y, z, vx, vz, s, gota) { const p = pp[ip = (ip + 1) % NP]; Object.assign(p, { x, y, z, vx: vx + (Math.random() - .5) * 2, vz: vz + (Math.random() - .5) * 2, vy: .8 + Math.random() * 1.6, s: s * (.7 + Math.random() * .7), t: 0, v: .55 + Math.random() * .45 }); if (gota) p.vy += 1.6 + Math.random() * 1.8; polvo.setColorAt(ip, gota ? colA : colP); polvo.instanceColor.needsUpdate = true; }
// agua o hielo que levanta un auto al pasar por un charco; o.moj recuerda el último para que suene una sola vez
function mojar(o, dt, fuerte) { const v = Math.abs(o.vf); if (v < 4 || !T.pisa) return; const q = T.nearest(o.x, o.z, {}).i, p = q < 0 ? null : T.pisa(o.x, o.z, o.yaw, q); if (!p || p.tipo === 'bache') { o.moj = null; return; } if (o.moj !== p) { o.moj = p; if (fuerte && p.tipo === 'charco') A.salpicar(v); } if (p.tipo !== 'charco' || !dt) return; const s = Math.sin(o.yaw), k = Math.cos(o.yaw); for (let i = 0; i < 4; i++) if (Math.random() < dt * 34) { const l = Math.random() < .5 ? 1 : -1; echar(o.x + s * 1.2 + k * l, (o.py ?? o.y) + .2, o.z + k * 1.2 - s * l, k * l * (2 + v * .13) + s * v * .3, -s * l * (2 + v * .13) + k * v * .3, .2 + v * .007, true); } }
function animarPolvo(dt) { pp.forEach((p, i) => { p.t += dt; const f = p.t / p.v; if (f < 1) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = p.s * .9 * Math.sin(Math.min(1, f * 1.1 + .15) * Math.PI) * (1 + f); mz.makeRotationFromQuaternion(qp.setFromAxisAngle(ejeZ, i * 1.7 + p.t * (i % 2 ? .6 : -.6)).premultiply(cam.quaternion)); mz.scale(tv.set(k, k, k)); mz.setPosition(p.x, p.y, p.z); } else mz.makeScale(0, 0, 0); polvo.setMatrixAt(i, mz); }); polvo.instanceMatrix.needsUpdate = true; }
const qp = new THREE.Quaternion(), ejeZ = new THREE.Vector3(0, 0, 1), tv = new THREE.Vector3(), tv2 = new THREE.Vector3();

// ---------- estado ----------
// una pizca siempre en escena: el material del fantasma queda compilado desde la carga y no hay tirón al usarlo
const pizca = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), mFan); pizca.scale.setScalar(1e-5); pizca.frustumCulled = false; pizca.receiveShadow = true; esc.add(pizca);
let T = null, W = null, calW = -1, fase = 'menu', modo = '', c = null, mio = null, t0 = 0, simT = 0, nRace = 0, choques = true, S = null, id = 0, fin = null, vueltas = 0, ultV = 0, fan = false, mira = false, lejos = 0, notaI = 0, cb = -1, pausa = false, cierre = 0, verA = 0, ultGolpe = 0, inp = { steer: 0, gas: 0, brake: 0, hb: false };
const otros = new Map(); // id -> auto remoto
let conReb = true, conVen = false; // reglas de la carrera en curso
let grab = null; const locales = []; // repeticiones de esta sesión (prácticas y modo solo)
// Fantasmas de la práctica: tu mejor pasada (queda en este navegador) y la mejor del tramo (la guarda el servidor)
let gf = null, fants = [], nFan = 0; const FANMAX = 40;
function guardarFan(tramo, ms, pen) {
  const r = gf?.cerrar([{ id, n: yo.n, c: yo.c, a: yo.a, l: yo.l, num: yo.num, ms, pen }]); gf = null; if (!r) return; const k = 'fan.' + claveRec(tramo), a = lee(k, null); if (a && a.autos[0].ms <= ms) return;
  let L = []; try { L = Object.keys(localStorage).filter(q => q.startsWith('rr.fan.') && q !== 'rr.' + k).map(q => [lee(q.slice(3), {}).ts || 0, q]).sort((p, q) => p[0] - q[0]).map(q => q[1]); } catch { return; } while (L.length >= FANMAX) localStorage.removeItem(L.shift());
  for (;;) { guarda(k, r); if (lee(k, null)?.ts === r.ts || !L.length) return; localStorage.removeItem(L.shift()); } // sin lugar: se va el más viejo
}
function sacarFants() { nFan++; for (const f of fants) { esc.remove(f.g); f.g.liberar(); } fants = []; }
function ponerFan(r, mia) {
  const a = r.autos[0], s = decodificar(a.d), g = crearAuto(Math.min(a.a, N_AUTOS - 1), a.c % N_COLORES, mia ? 'Tu mejor' : a.n, a.num || 1); g.rotation.order = 'YXZ'; fantasma(g, true); if (!mia) g.traverse(o => { if (o.material === mFan) o.material = mOro; }); g.visible = false; esc.add(g); fants.push({ g, s, mia, n: mia ? 'Tu mejor' : a.n, ms: a.ms, o: { k: 0 }, j: 0 }); fants.sort((p, q) => q.mia - p.mia);
}
async function traerFants(tramo) {
  sacarFants(); if (!aj.fan) return; const yoN = nFan, mio = validar(lee('fan.' + claveRec(tramo), null)); if (mio) ponerFan(mio, true); if (SOLO) return;
  try { const q = await fetch('replays/fantasma/' + encodeURIComponent(tramo)); if (!q.ok) return; const r = validar(await q.json()); if (r && r.tramo === tramo && yoN === nFan && modo === 'practica' && !(mio && r.autos[0].n === yo.n && Math.abs(r.autos[0].ms - mio.autos[0].ms) < 2)) ponerFan(r, false); } catch {}
}
function moverFants(dt) {
  for (const f of fants) {
    const o = leer(f.s, simT, f.o.k, f.o), gy = T.height(o.x, o.z), y = o.fl & 2 ? Math.max(gy, o.y) : gy; f.g.visible = simT > 0 && simT < f.s.t[f.s.n - 1] && Math.hypot(o.x - c.x, o.z - c.z) > (aBordo() ? 5 : 2.5);
    apoyar(f.g, o.x, y, o.z, o.yaw, dt, o.fl & 2); animarAuto(f.g, { vf: o.vf, steer: o.steer, w: o.w, brake: o.fl & 1, gas: o.gas }, dt); f.g.userData.tag.visible = f.g.visible; const e = Math.max(1, cam.position.distanceTo(f.g.position) / 16); f.g.userData.tag.scale.set(2.6 * e, .57 * e, 1);
    // diferencia: cuándo pasó el fantasma por donde estoy ahora
    const P = f.s.prog, n = f.s.n; while (f.j < n - 2 && P[f.j + 1] <= c.prog) f.j++; while (f.j > 0 && P[f.j] > c.prog) f.j--; const d = P[f.j + 1] - P[f.j], u = d > 0 ? Math.max(0, Math.min(1, (c.prog - P[f.j]) / d)) : 0; if (fase === 'corre') f.dif = simT - (f.s.t[f.j] + (f.s.t[f.j + 1] - f.s.t[f.j]) * u);
  }
}
function guardarLocal(autos) { const r = grab?.cerrar(autos); grab = null; if (!r) return null; locales.unshift(r); locales.length = Math.min(locales.length, 8); return r; }
const jugador = i => S?.j.find(j => j.id === i);
function cargar(tid) {
  if (T && T.st.id === tid && calW === aj.cal) return; if (W) { esc.remove(W.g); W.liberar(); }
  const st = tramoPorId(tid), th = temaDe(st); T = buildTrack(st); $('vuelta').textContent = ''; W = crearMundo(T, aj.cal); calW = aj.cal; frio = true; esc.add(W.g);
  esc.background = W.niebla; vista = th.vista || 1; esc.fog = new THREE.Fog(W.niebla, DIST[aj.cal] * (th.vista ? .06 : .3), DIST[aj.cal] * vista); dirSol.copy(dirDe(th)); reflejos(th); clima(th); borrarHuellas(); hemi.color.set(th.hemi ?? (th.noche ? 0x8fa4dd : 0xe9f3ff)); hemi.groundColor.set(th.ground[0]).lerp(new THREE.Color(0xffffff), .35); hemi.intensity = th.amb * (th.noche ? 1 : .86); sol.color.set(th.sol); sol.intensity = th.solI * (th.noche ? 1 : 1.12); foco.intensity = th.noche ? 700 : 0; foco.visible = !!th.noche; /* en cero igual se calculaba en cada píxel */ proxRayo = 6; rayo = 0; colP.set(th.polvo).multiplyScalar(th.noche ? .3 : 1); colA.set(th.cielo[1]).lerp(new THREE.Color(0xffffff), .45); if (th.noche) colA.multiplyScalar(.55); for (let i = 0; i < NP; i++) polvo.setColorAt(i, colP); polvo.instanceColor.needsUpdate = true; dibujarMapa();
}
// reflejos de la pintura: cielo y suelo del tramo
function reflejos(th) { const e = new THREE.Scene(), g = new THREE.SphereGeometry(50, 64, 40), p = g.attributes.position, col = [], a = new THREE.Color(th.cielo[1]), b = new THREE.Color(th.cielo[0]), s = new THREE.Color(th.road[0]), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; const an = Math.atan2(p.getZ(i), p.getX(i)); y > 0 && y < .1 + .07 * Math.sin(an * 5) + .05 * Math.sin(an * 13 + 1) ? k.set(th.ground[1]).multiplyScalar(.45) : y > 0 ? k.lerpColors(a, b, Math.pow(y, .6)) : k.lerpColors(a, s, Math.min(1, -y * 6)).multiplyScalar(.7); col.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }); e.add(new THREE.Mesh(g, m)); const lg = new THREE.SphereGeometry(7, 8, 8), lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(th.sol).multiplyScalar(th.noche ? 2 : 6) }), l = new THREE.Mesh(lg, lm); l.position.copy(dirSol).multiplyScalar(40); e.add(l); const rt = pmrem.fromScene(e, .02); ponerEntorno(rt.texture, th.noche ? .9 : .75); W.agua.envMap = rt.texture; W.agua.envMapIntensity = 1.5; W.agua.needsUpdate = true; if (W.mojado) { W.mojado.envMap = rt.texture; W.mojado.envMapIntensity = th.noche ? .8 : .7; W.mojado.needsUpdate = true; } envRT?.dispose(); envRT = rt; for (const x of [g, m, lg, lm]) x.dispose(); }
// nieve, hojas o ceniza cayendo alrededor de la cámara
const NC = 420, cg = new THREE.BufferGeometry(), cpos = new Float32Array(NC * 3).map(() => Math.random() * 44), cm = new THREE.PointsMaterial({ size: .13, transparent: true, opacity: .85, depthWrite: false }), nieve = new THREE.Points(cg, cm); cg.setAttribute('position', new THREE.BufferAttribute(cpos, 3)); nieve.frustumCulled = false; nieve.visible = false; esc.add(nieve); let cae = 1.6;
function clima(th) { const c = th.sup === 'NIEVE' ? ['nieve', 0xffffff] : th.cae; nieve.visible = !!c && aj.cal > 0; if (c) { cm.color.set(c[1]); cm.size = c[0] === 'hojas' ? .2 : .12; cae = c[0] === 'nieve' ? 2.2 : 1.1; } }
// lluvia: rayitas que caen alrededor de la cámara, gotas que salpican el piso y, de vez en cuando, un refucilo
const NG = 900, gpos = new Float32Array(NG * 6), gpt = new Float32Array(NG * 3).map(() => Math.random() * 30), gg = new THREE.BufferGeometry(), gm = new THREE.LineBasicMaterial({ color: 0xc8d6e2, transparent: true, opacity: .34, depthWrite: false }), gotas = new THREE.LineSegments(gg, gm); gg.setAttribute('position', new THREE.BufferAttribute(gpos, 3)); gotas.frustumCulled = false; gotas.visible = false; esc.add(gotas);
const NS = 90, sgeo = new THREE.RingGeometry(.05, .085, 8).rotateX(-Math.PI / 2), smat = new THREE.MeshBasicMaterial({ color: 0xdfe9f2, transparent: true, opacity: .4, depthWrite: false }), salp = new THREE.InstancedMesh(sgeo, smat, NS), sest = Array.from({ length: NS }, () => ({ t: Math.random() })); salp.frustumCulled = false; salp.visible = false; esc.add(salp); const ms = new THREE.Matrix4(); let rayo = 0, proxRayo = 9, hemiB = 1;
function animarLluvia(dt, f) {
  const th = T?.T, si = !!th?.lluvia; gotas.visible = si; salp.visible = si && aj.cal > 0; A.lluvia(si ? fase === 'menu' ? .4 : 1 : 0); if (!si) return; const p = cam.position, w = 30, m = (v, k) => ((v - k + 15) % w + w) % w + k - 15, vx = -(f.vx || 0) * .035, vz = -(f.vz || 0) * .035, N = [300, 600, NG][aj.cal]; gg.setDrawRange(0, N * 2); gm.opacity = th.noche ? .22 : .36;
  for (let i = 0; i < N; i++) { const o = i * 3, q = i * 6; gpt[o] = m(gpt[o] + dt * 1.6, p.x); gpt[o + 1] = m(gpt[o + 1] - dt * (24 + i % 7), p.y); gpt[o + 2] = m(gpt[o + 2] + dt * .8, p.z); gpos[q] = gpt[o]; gpos[q + 1] = gpt[o + 1]; gpos[q + 2] = gpt[o + 2]; gpos[q + 3] = gpt[o] + vx - .05; gpos[q + 4] = gpt[o + 1] + .62; gpos[q + 5] = gpt[o + 2] + vz - .03; } gg.attributes.position.needsUpdate = true;
  if (salp.visible) { sest.forEach((s, i) => { s.t += dt * 3.2; if (s.t > 1 || s.x === undefined) { s.t = Math.random() * .3; const a = cam.rotation.y, d = 6 + Math.random() * 22, g = f.yaw + (Math.random() - .5) * 1.5; s.x = p.x + Math.sin(g) * d; s.z = p.z + Math.cos(g) * d; s.y = T.height(s.x, s.z) + .05; } const k = .35 + s.t * 1.3; ms.makeScale(k, 1, k).setPosition(s.x, s.y, s.z); salp.setMatrixAt(i, ms); }); salp.instanceMatrix.needsUpdate = true; }
  if (th.noche && (proxRayo -= dt) < 0) { proxRayo = 11 + Math.random() * 16; rayo = 1; setTimeout(() => T?.T.lluvia && fase !== 'menu' && A.trueno(), 500 + Math.random() * 1500); } if (rayo > 0) { rayo = Math.max(0, rayo - dt * 2.6); hemi.intensity = th.amb * (1 + (rayo > .75 || rayo < .5 ? rayo * 2.2 : .2)); }
}
// estela de agua detrás de los autos con el piso mojado
function estela(o, dt) { const v = Math.abs(o.vf); if (!T.T.lluvia || v < 9 || o.fl & 2 || Math.random() > dt * v * 1.1) return; const s = Math.sin(o.yaw), k = Math.cos(o.yaw), l = Math.random() < .5 ? .75 : -.75; echar(o.x - s * 1.9 + k * l, (o.py ?? o.y) + .25, o.z - k * 1.9 - s * l, s * v * .22, k * v * .22, .45 + v * .012, true); }
function animarClima(dt, t) { if (!nieve.visible) return; const p = cam.position, w = 44, m = (v, c) => ((v - c + 22) % w + w) % w + c - 22; for (let i = 0; i < NC; i++) { const o = i * 3; cpos[o] = m(cpos[o] + Math.sin(t / 900 + i) * dt * 1.2 + dt * .8, p.x); cpos[o + 1] = m(cpos[o + 1] - cae * dt * (.7 + (i % 7) / 10), p.y); cpos[o + 2] = m(cpos[o + 2] + Math.cos(t / 1100 + i * 2) * dt * 1.2, p.z); } cg.attributes.position.needsUpdate = true; }
// huellas de derrape
const NH = 700, hp = new Float32Array(NH * 18), hg = new THREE.BufferGeometry(), hm = new THREE.MeshBasicMaterial({ color: 0x1a120c, transparent: true, opacity: .34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide }), huellas = new THREE.Mesh(hg, hm); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3)); huellas.frustumCulled = false; esc.add(huellas); let ih = 0; const hu = [null, null];
function borrarHuellas() { hp.fill(0); hg.attributes.position.needsUpdate = true; hu[0] = hu[1] = null; }
function marcar() { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), on = c.suelo && !c.fuera && fase === 'corre' && Math.hypot(c.vf, c.vl) > 5 && (Math.abs(c.vl) > 2.4 || inp.hb || (inp.brake && c.vf > 9)); [.76, -.76].forEach((l, i) => { if (!on) { hu[i] = null; return; } const x = c.x - s * 1.28 + k * l, z = c.z - k * 1.28 - s * l, a = hu[i]; if (a && Math.hypot(a.x - x, a.z - z) < .35) return; const v = Math.atan2(c.vx, c.vz), px = Math.cos(v) * .11, pz = -Math.sin(v) * .11, y = T.height(x, z) + .07, b = { x, z, A: [x + px, y, z + pz], B: [x - px, y, z - pz] }; if (a && Math.hypot(a.x - x, a.z - z) < 3) { hp.set([...a.A, ...b.A, ...a.B, ...a.B, ...b.A, ...b.B], ih * 18); ih = (ih + 1) % NH; hg.attributes.position.needsUpdate = true; } hu[i] = b; }); }
function ponerMio(p) { if (mio) { esc.remove(mio); mio.liberar(); } mio = crearAuto(yo.a, yo.c, yo.n || 'RALLY', yo.num || (id % 99) || 1, true, yo.l); mio.rotation.order = 'YXZ'; esc.add(mio); c = nuevoAuto(p); c.idx = c.prog = T.primero(T.nearest(c.x, c.z, {}).i); }
function sacarOtros() { sacarFants(); for (const o of otros.values()) { esc.remove(o.g); o.g.liberar(); } otros.clear(); }

// ---------- red ----------
let ws = null, off = 0, mejor = 1e9; const tx = m => { if (solo) return solo.tx(m); if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
const srv = () => performance.now() + off;
function conectar() {
  if (SOLO) { off = 0; $('chat').hidden = true; document.body.classList.add('solo'); solo = crearSolo({ R, yo, lee, guarda, pista: () => T }); if (yo.n) hola(); return; }
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
  ws.onopen = () => { $('red').hidden = true; mejor = 1e9; for (let i = 0; i < 6; i++) setTimeout(() => tx({ t: 'reloj', c: performance.now() }), i * 90); if (yo.n) hola(); };
  ws.onclose = () => { if (afuera) return; if (HL) { HL = null; if (fase === 'replay') cerrarReplay(); else alMenu(); } $('red').hidden = false; id = 0; if (fase !== 'menu' && modo === 'carrera') { alMenu(); msj('', 'Se cortó la conexión y quedaste fuera de la carrera.'); } setTimeout(conectar, 1500); };
  ws.onmessage = e => { const m = JSON.parse(e.data); R[m.t]?.(m); };
}
let afuera = false, verServ = ''; const PAG = Date.now(), hola = () => { mandosDe(); tx({ t: 'hola', v: 1, pg: PAG, k: clave, n: yo.n, c: yo.c, a: yo.a, l: yo.l, num: yo.num }); };
if (!SOLO) setInterval(() => tx({ t: 'reloj', c: performance.now() }), 5000);
const R = {
  reloj(m) { const n = performance.now(), r = n - m.c; if (r <= mejor) { mejor = r; off = m.s - (m.c + r / 2); } else mejor += .5; },
  lleno(m) { modal(el('h3', { textContent: 'Sala llena' }), el('p', { textContent: `Ya hay ${m.max} jugadores.` })); },
  otra() { afuera = true; HL = null; if (fase === 'replay') cerrarReplay(); else if (fase !== 'menu') alMenu(); id = 0; $('menu').hidden = true; modal(el('h3', { textContent: 'El juego está abierto en otra pestaña' }), el('p', { textContent: 'Seguís jugando en esa. Esta la podés cerrar.' }), boton('Jugar en esta', () => location.reload(), 'pri')); },
  sacado(m) { afuera = true; HL = null; if (fase === 'replay') cerrarReplay(); else if (fase !== 'menu') alMenu(); id = 0; $('menu').hidden = true; modal(el('h3', { textContent: 'Te sacaron de la sala' }), el('p', { textContent: `Podés volver a entrar en ${m.min} ${m.min > 1 ? 'minutos' : 'minuto'}.` }), boton('Volver a entrar', () => location.reload(), 'pri')); },
  hora(t) { t0 = t; },
  bienvenida(m) { if (verServ && m.v && m.v !== verServ) { location.reload(); return; } verServ = m.v; id = m.id; if (SOLO) { $('dir').textContent = 'Corrés contra cinco rivales. Tus puntos y récords quedan en este navegador.'; return; } const h = location.hostname, l = /^(localhost|127\.|\[)/.test(h), L = l ? m.ip : [h]; $('dir').replaceChildren('Para sumarse, abrir: ', ...L.slice(0, 2).flatMap((a, i) => [i ? ' o ' : '', el('b', { textContent: l ? `http://${a}:${m.puerto}` : location.origin })])); },
  mando(m) { // lo que el servidor tiene guardado con mi nombre
    if (BOT || m.n !== deQuien) return; const suyo = Ma.limpiarTodo(m.d); mandos = Ma.mezclar(mandosTodos[deQuien] || !Object.keys(suyo).length ? mandos : {}, suyo);
    if (Object.keys(mandos).length) { mandosTodos[deQuien] = mandos; guarda('mandos', mandosTodos); } for (const k in mandos) if (!(suyo[k]?.ts >= mandos[k].ts)) tx({ t: 'mando', k, p: mandos[k] }); if (joy?.ala()) joy.refrescar();
  },
  sala(m) { S = m; if (fase === 'menu') { previa(); } pintarSala(); },
  largada(m) {
    const ver = m.mira || !(id in m.grilla); if (ver && !m.mira && !(jugador(id)?.esp && (HL || fase === 'menu'))) return; HL = null; if (fase === 'replay') cerrarReplay(); cerrarModal(); A.iniciar(); cargar(m.tramo); modo = 'carrera'; grab = SOLO ? new Grabador(m.tramo) : null; gf = ver ? null : new Grabador(m.tramo); nRace = m.n; choques = m.choques; conReb = m.rebufo !== false; conVen = !!m.ventaja; cierre = 0; sacarOtros(); empezar(m.t0 - off, T.grilla(ver ? 0 : m.grilla[id])); if (ver) { mira = true; fin = { ms: 0, pen: 0, t: 0 }; cierre = m.cierre ? m.cierre - off : 0; document.body.classList.add('mirando'); } setTimeout(() => { if (A.dichas().estado !== 'running') aviso('Tocá una tecla para activar el sonido', 5000); }, 700);
    for (const [i, s] of Object.entries(m.grilla)) if (+i !== id) { const j = jugador(+i); if (!j) continue; const g = crearAuto(j.a, j.c, j.n, j.num || j.id % 99 || 1, false, j.l); g.rotation.order = 'YXZ'; esc.add(g); const p = T.grilla(s); otros.set(+i, { id: +i, g, n: j.n, a: j.a, col: j.c, x: p.x, y: p.y, z: p.z, yaw: p.yaw, vf: 0, steer: 0, w: 0, prog: T.start, ms: m.llegaron?.[i] || 0, fl: 0, ts: 0 }); }
  },
  pos(m) { if (fase === 'menu' || modo !== 'carrera' || m.n !== nRace) return; for (const [i, x, y, z, yaw, vf, steer, w, prog, fl, edad = 0] of m.d) { const o = otros.get(i); if (o) { o.p = { x, y, z, yaw, vf, steer, w, prog, fl, ts: m.s - edad }; if (Math.abs(vf) > 1 && !(fl & 2)) barrer(o, x, z, yaw, vf); else o.bx = o.bz = undefined; } } },
  rocola(m) { RO = m; textoRocola(); vivo?.(); }, musica() { if (!BOT) Mu.recargar(); }, rocok(m) { avisoRo = m.m; vivo?.(); },
  llego(m) { if (fase === 'menu' || modo !== 'carrera') { return; } cierre = m.cierre - off; const o = otros.get(m.id); if (o) o.ms = m.ms; if (m.id === id && !mira) { fin.ms = m.ms; grande(`${m.puesto}º`, fmt(m.ms) + (fin.pen ? ` · incluye +${fin.pen / 1000} s` : '') + (m.rec ? ' · ¡récord del tramo!' : ''), 5000); } else aviso(`${m.name} llegó ${m.puesto}º · ${fmt(m.ms)}`); },
  marcas(m) { if (fase === 'menu' || modo !== 'carrera' || m.n !== nRace) return; const a = rapida(marca.v), q = rapida(m.v), antes = a && marca.v[a]; marca = m; if (q && m.v[q] !== antes) { const n = +q === id ? 'tuya' : 'de ' + (jugador(+q)?.n || otros.get(+q)?.n || 'otro'); if (+q !== id || antes) aviso(`Vuelta rápida ${n}: ${fmt(m.v[q])}`, 2200); } },
  resultados(m, visto) {
    const mia = modo === 'carrera' && fase !== 'menu', loc = SOLO && (visto ? locales[0] : guardarLocal(m.filas.map(f => ({ ...f, a: jugador(f.id)?.a ?? 0, num: f.id === id ? yo.num : 0 })))), ver = loc ? () => abrirReplay(loc) : m.rep ? () => pedirReplay(m.rep) : null; if (mia && !BOT && !visto && !sinHL && (loc || m.rep)) { destacados(loc || m.rep, () => R.resultados(m, true)); return; } if (mia) alMenu(); else if (fase !== 'menu') return; if (m.copa) { $('menu').scrollTop = $('copa').scrollTop = 0; return; } if (m.final) { finCopa(m.final, ver); return; }
    modal(el('h3', { textContent: 'Resultados' }), el('p', { textContent: tramoPorId(m.tramo).nombre }), el('table', {}, ...m.filas.map((f, i) => el('tr', { className: f.id === id ? 'yo' : '' }, el('td', { textContent: f.ms ? i + 1 + 'º' : '–' }), el('td', {}, f.n + conPena(f.ms && f.pen), ...signosDe(f, m.filas)), el('td', { textContent: f.ms ? fmt(f.ms) + (f.rec ? ' ★' : '') : 'No llegó' }), el('td', { textContent: f.pts ? '+' + f.pts : '' })))), el('div', { className: 'fila' }, ...(ver ? [boton('Ver replay', ver)] : []), ...(m.rep ? [boton('Guardar replay', e => { tx({ t: 'rep', id: m.rep }); e.currentTarget.disabled = true; e.currentTarget.textContent = '★ Guardado'; })] : []), boton('Seguir', cerrarModal, 'pri')));
  },
  repok(m) { m.g ? repsG.add(m.id) : repsG.delete(m.id); if (repAct?.rid === m.id) repAct.g = m.g; const t = m.m || (m.g ? 'Replay guardado: no se borra' : 'Ya no está guardado'); if (fase === 'replay') { aviso(t); textoReplay(); } else msj('', t); },
  pracok(m) { if (fase === 'menu') return; aviso(m.rec ? '¡Récord del tramo!' : m.top[0] ? `Récord: ${m.top[0].n} ${fmt(m.top[0].ms)}` : '', 6000); },
  quieto(m) { aviso(`¿Seguís ahí? Si no te movés, en ${m.s} s pasás a mirar`, 6000); },
  chat(m) { msj(m.n, m.m); if (fase !== 'menu') aviso(m.n ? `${m.n}: ${m.m}` : m.m); },
};
function msj(n, t) { const d = $('msjs'); d.append(el('div', {}, ...(n ? [el('b', { textContent: n + ': ' })] : []), t)); while (d.children.length > 60) d.firstChild.remove(); d.scrollTop = 1e6; }

// ---------- menú ----------
const boton = (t, f, cl = '') => el('button', { textContent: t, onclick: f, className: cl });
let vivo = null; // la ventana abierta que se redibuja cuando cambia la sala
function modal(...h) { vivo = null; $('mc').replaceChildren(...h); $('modal').hidden = false; } function cerrarModal() { vivo = null; $('modal').hidden = true; pausa = false; }
let clavePrevia = ''; const cartas = [];
const pest = []; let fechaV = 0, tramoVisto = '';
function verFecha(f) { fechaV = f; pest.forEach((b, i) => { b.className = i === f ? 'on' : ''; b.setAttribute('aria-pressed', i === f); }); cartas.forEach((b, i) => b.hidden = TRAMOS[i].fecha !== f); $('cards').scrollTop = 0; }
function mapita(cv, t) { const t2 = trazado(t), { px, pz } = t2, n = t2.L ? t2.L + 51 : t2.n, g = cv.getContext('2d'); let a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (let i = 24; i < n - 26; i++) { a = Math.min(a, -px[i]); b = Math.max(b, -px[i]); e = Math.min(e, -pz[i]); f = Math.max(f, -pz[i]); } const k = Math.min(136 / (b - a), 88 / (f - e)), P = i => [80 + (-px[i] - (a + b) / 2) * k, 56 + (-pz[i] - (e + f) / 2) * k]; g.lineJoin = g.lineCap = 'round'; for (const [w, s] of [[11, '#0c1c22cc'], [5, '#fff']]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); for (let i = 24; i < n - 26; i += 4) g.lineTo(...P(i)); g.stroke(); } const [x, y] = P(24), [u, v] = P(n - 27); g.lineWidth = 2; g.strokeStyle = '#fff'; g.fillStyle = '#17a04d'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(u - 8, v - 8, 16, 16); g.fillStyle = '#15161a'; g.fillRect(u - 8, v - 8, 8, 8); g.fillRect(u, v, 8, 8); g.strokeStyle = '#15161a'; g.strokeRect(u - 8, v - 8, 16, 16); }
function previa() { const tr = S?.cfg.tramo || T?.st.id; if (!tr || fase !== 'menu') return; const k = [tr, yo.a, yo.c, yo.l, yo.n, yo.num, aj.cal, id].join(); if (k === clavePrevia && T?.st.id === tr) return; clavePrevia = k; cargar(tr); ponerMio(T.pose(T.start - 4, 0)); $('carga').hidden = true; }
const punto = (i, a) => { const e = el('i', { className: 'pt' }), p = parDe(i, a); e.style.background = hexa(p[0]); e.style.setProperty('--s', hexa(p[1])); return e; };
const lista = (id, L, vac) => $(id).replaceChildren(...(L.length ? L : [el('li', { className: 'vac', textContent: vac })]));
// ---------- campeonato ----------
const tabla = L => el('table', {}, ...L), fila = (yo, ...c) => el('tr', { className: yo ? 'yo' : '' }, ...c.map(t => Array.isArray(t) ? el('td', {}, ...t) : el('td', { textContent: t })));
let sel = [], fechaC = 0;
const PRESETS = [['Mundial', PUNTOS, POWER], ['Clásico', [10, 6, 4, 3, 2, 1], []], ['Parejo', Array.from({ length: 16 }, (_, i) => 16 - i), []], ['Podio', [3, 2, 1], []], ['Todo o nada', [10], []]];
const textoPuntos = (p, x) => `Puntos: ${p.join('-')}.${x.length ? ` La última suma ${x.join('-')} extra.` : ''}`;
function armarCopa() {
  const TOT = TRAMOS.length; let N = lee('copaN', 5) | 0; if (N !== TOT && (N < 5 || N > 30 || N % 5)) N = 5; let pts = listaPuntos(lee('copaP', PUNTOS)) || PUNTOS, extra = listaPuntos(lee('copaX', POWER), true) || POWER; if (sel.length > N) sel.length = N;
  // N tramos parejos de un grupo; si el grupo es más chico, completa con otros de dificultad parecida
  const noche = t => !!temaDe(t).noche, arma = f => { const L = TRAMOS.filter(f), G = L.length ? L.reduce((a, t) => a + t.dif, 0) / L.length : 3; if (L.length > N) return (N === 1 ? [L[0]] : Array.from({ length: N }, (_, i) => L[Math.round(i * (L.length - 1) / (N - 1))])).map(t => t.id); return [...L, ...TRAMOS.filter(t => !L.includes(t) && !!t.vueltas === !!L[0]?.vueltas).sort((a, b) => Math.abs(a.dif - G) - Math.abs(b.dif - G)).slice(0, N - L.length)].map(t => t.id); }, conFinal = L => [...L.filter(t => t !== 'f4-granfinal').slice(0, N - 1), 'f4-granfinal'];
  const vuelta = () => { const F = [0, 1, 2, 3].map(f => TRAMOS.filter(t => t.fecha === f && t.id !== 'f4-granfinal')); return conFinal(Array.from({ length: N }, (_, i) => { const L = F[i % 4]; return L[((i >> 2) * 5 + 2 + i % 4) % L.length].id; })); };
  const copas = () => [['Por dificultad', [['Principiante', arma(t => t.dif === 2 && !t.vueltas && !noche(t))], ['Intermedia', arma(t => t.dif === 3 && !t.vueltas && !noche(t))], ['Experto', arma(t => t.dif >= 4 && !t.vueltas && !noche(t))], ['Leyenda', conFinal(arma(t => t.dif >= 4 && !t.vueltas))]]], ['Por ambiente', FECHAS.map((f, i) => [f, arma(t => t.fecha === i)])], ['Temáticas', [['Nocturna', arma(noche)], ['Mundial F1', TRAMOS.filter(t => t.fecha === 5).slice(0, N).map(t => t.id)], ['Con lluvia', arma(t => !!temaDe(t).lluvia)], ['Atardeceres', arma(t => /atardecer/.test(t.amb))], ['A fondo', arma(t => t.rapido && !t.vueltas)], ['Vuelta completa', vuelta()]]]];
  const listas = el('div', { className: 'copas' }), cab = el('div', { className: 'elegidos' }), tabs = el('div', { className: 'fila' }), g = el('div', { id: 'ccartas' }), cuantas = el('div', { className: 'fila cuantas' }), pre = el('div', { className: 'fila pre' }), ay = el('small'), guia = el('p');
  const campo = (t, v) => el('input', { type: 'text', inputMode: 'text', value: v.join(' - '), maxLength: 90, 'ariaLabel': t }), ip = campo('Puntos por puesto', pts), ix = campo('Puntos extra en la última', extra), numeros = t => (t.match(/\d+/g) || []).map(Number);
  const vale = () => { const p = listaPuntos(numeros(ip.value)), x = listaPuntos(numeros(ix.value), true); if (p && x) { pts = p; extra = x; guarda('copaP', pts); guarda('copaX', extra); } return p && x; };
  const ok = boton('EMPEZAR', () => { if (sel.length === N && vale()) { tx({ t: 'copa', tramos: sel, pts, extra }); sel = []; cerrarModal(); } }, 'pri');
  const reglas = () => { const v = vale(); ay.textContent = v ? `${pts.length === 1 ? 'Suma solo el ganador' : `Suman los primeros ${pts.length}`}. Volver a la pista: +5 s.` : 'Poné hasta 16 números de 0 a 500, separados por guiones. El primero es el del ganador.'; ay.className = v ? '' : 'mal'; pre.replaceChildren(...PRESETS.map(([n, p, x]) => boton(n, () => { ip.value = p.join(' - '); ix.value = x.join(' - '); reglas(); }, v && p.join() === pts.join() && x.join() === extra.join() ? 'on' : ''))); ok.disabled = sel.length !== N || !v; };
  ip.oninput = ix.oninput = reglas;
  const pon = n => { N = n; guarda('copaN', N); if (N === TOT) sel = TRAMOS.map(t => t.id); else if (sel.length > N) sel.length = N; pinta(); };
  const pinta = () => {
    cuantas.replaceChildren(...[5, 10, 15, 20, 25, 30, TOT].map(n => boton(n === TOT ? `Todos (${TOT})` : n, () => pon(n), n === N ? 'on' : '')));
    listas.replaceChildren(...copas().flatMap(([t, L]) => [el('small', { textContent: t }), el('div', {}, ...L.map(([n, l]) => boton(n, () => { sel = [...l]; fechaC = TRAMOS.find(t => t.id === l[0]).fecha; pinta(); }, l.join() === sel.join() ? 'on' : '')))]));
    guia.textContent = `O armalo vos: tocá ${N} ${N === 1 ? 'tramo' : 'tramos en el orden en que se corren'}.`;
    cab.replaceChildren(...Array.from({ length: N }, (_, i) => { const t = sel[i] && tramoPorId(sel[i]), b = boton(t ? `${i + 1}. ${t.nombre} ×` : `${i + 1}. —`, () => { sel.splice(i, 1); pinta(); }); b.disabled = !t; if (t) b.setAttribute('aria-label', 'Sacar ' + t.nombre); return b; }));
    tabs.replaceChildren(...FECHAS.map((f, i) => boton(f, () => { fechaC = i; pinta(); }, i === fechaC ? 'on' : '')));
    g.replaceChildren(...TRAMOS.flatMap((t, i) => { if (t.fecha !== fechaC) return []; const p = sel.indexOf(t.id), b = cartas[i].cloneNode(true); b.disabled = p < 0 && sel.length === N; b.hidden = false; b.className = p < 0 ? '' : 'on'; b.setAttribute('aria-pressed', p >= 0); b.firstChild.getContext('2d').drawImage(cartas[i].firstChild, 0, 0); if (p >= 0) b.append(el('em', { textContent: p + 1 })); b.onclick = () => { p < 0 ? sel.push(t.id) : sel.splice(p, 1); pinta(); }; return [b]; }));
    ok.textContent = sel.length === N ? 'EMPEZAR' : N - sel.length === 1 ? 'ELEGÍ 1 MÁS' : `ELEGÍ ${N - sel.length} MÁS`; reglas();
  }; pinta();
  modal(el('h3', { textContent: 'Campeonato' }), el('h4', { textContent: 'Cantidad de fechas' }), cuantas, el('h4', { textContent: 'Puntos por puesto' }), pre, el('div', { className: 'puntos' }, el('label', {}, 'Del primero para abajo', ip), el('label', {}, 'Extra en la última fecha', ix)), ay, el('h4', { textContent: 'Tramos' }), listas, guia, cab, tabs, g, el('div', { className: 'fila' }, boton('Completar al azar', () => { const L = TRAMOS.map(t => t.id).filter(t => !sel.includes(t)); while (sel.length < N) sel.push(L.splice(Math.random() * L.length | 0, 1)[0]); pinta(); }), boton('Cancelar', cerrarModal)), ok); ok.classList.add('abajo');
}
// botones para mirar: pasar a mirar o volver a correr, y ver la carrera que está en curso
function botonesMirar() {
  if (SOLO || !S) return []; const j = jugador(id), e = j?.esp; return [...(S.corriendo && !j?.en ? [boton('Mirar la carrera', () => tx({ t: 'mirar' }))] : []), boton(e ? 'Volver a correr' : 'Solo mirar', () => { tx({ t: 'esp', v: !e }); if (!e && S.corriendo && !j?.en) tx({ t: 'mirar' }); }, e ? 'on' : '')];
}
setInterval(() => { const p = $('plazo'); if (p && S?.plazo) p.textContent = ` (en ${Math.max(0, Math.ceil((S.plazo - srv()) / 1000))} s pasan a mirar)`; }, 500);
function pintarCopa() {
  const C = S.copa, d = $('copa'); $('izq').hidden = !!C; d.hidden = !C; if (!C) { d.replaceChildren(); return; }
  const soy = S.host === id, st = tramoPorId(baseDe(S.cfg.tramo) === C.tramos[C.i] ? S.cfg.tramo : C.tramos[C.i]), li = jugador(id)?.li, esp = jugador(id)?.esp, faltan = S.j.filter(j => !j.li && !j.esp).map(j => j.n), u = C.ult, foco = document.activeElement?.id === 'blisto';
  const b = boton(li ? 'ESPERANDO A LOS DEMÁS' : 'LISTO', () => { A.iniciar(); tx({ t: 'listo', v: !li }); }, li ? 'hecho' : 'pri'); b.id = 'blisto'; b.setAttribute('aria-pressed', !!li); if (li) b.title = 'Tocá para cancelar';
  d.replaceChildren(el('h2', { textContent: `Campeonato · carrera ${C.i + 1} de ${C.tramos.length}${C.i === C.tramos.length - 1 && C.tramos.length > 1 ? C.extra?.length ? ' · Power Stage' : ' · la última' : ''}` }), el('div', { className: 'prox' }, el('b', { textContent: st.nombre }), el('small', {}, el('i', { textContent: temaDe(st).sup + (temaDe(st).lluvia ? ' · LLUVIA' : '') + (temaDe(st).noche ? ' · NOCHE' : '') }), `${st.vueltas ? st.vueltas + ' vueltas · ' : ''}${st.rapido ? 'Rápido · ' : ''}Dificultad ${st.dif}/5 · ${((st.largo - 150) / 1000).toFixed(1)} km`), el('small', { className: 'regl', textContent: textoReglas(st) })),
    ...(S.corriendo ? [el('p', { textContent: 'La carrera está en curso. Cuando termine aparecen los resultados y el próximo tramo.' })] : [esp ? el('p', { textContent: 'Estás mirando: la carrera larga sin vos.' }) : b, el('p', { className: 'faltan' }, SOLO ? 'Tocá LISTO para largar.' : faltan.length ? 'Faltan: ' + faltan.join(', ') : S.j.every(j => j.esp) ? 'Están todos mirando.' : 'Están todos. ¡Largamos!', ...(S.plazo && faltan.length ? [el('span', { id: 'plazo' })] : []))]),
    ...(SOLO ? [] : [el('div', { className: 'fila' }, ...botonesMirar())]),
    ...(u ? [el('div', { className: 'caja' }, el('h2', { textContent: 'Recién: ' + tramoPorId(u.tramo).nombre }), tabla(u.filas.map((f, i) => fila(f.id === id, f.ms ? i + 1 + 'º' : '–', [f.n + conPena(f.ms && f.pen), ...signosDe(f, u.filas)], f.ms ? fmt(f.ms) + (f.rec ? ' ★' : '') : 'No llegó', f.pts ? '+' + f.pts : ''))))] : []),
    ...(C.pts ? [el('small', { className: 'rpts', textContent: textoPuntos(C.pts, C.extra) })] : []),
    el('ol', { className: 'ruta' }, ...C.tramos.map((t, i) => el('li', { className: i < C.i ? 'ya' : i === C.i ? 'va' : '' }, el('span', { textContent: `${i + 1}. ${tramoPorId(t).nombre}` }), el('small', { textContent: i < C.i ? (C.gan[i] ? 'ganó ' + C.gan[i] : 'nadie llegó') : i === C.i ? (S.corriendo ? 'corriendo' : 'ahora') : '' })))),
    el('div', { className: 'fila' }, ...(u && !S.corriendo && (u.rep || SOLO && locales.length) ? [boton('Ver replay', () => u.rep ? pedirReplay(u.rep) : abrirReplay(locales[0]))] : []), boton('Garaje', () => garaje(false)), boton('Reglas', reglasUI), ...(SOLO ? [] : [boton(nombreRo(), rocolaUI)]), boton('Ajustes', ajustesUI)),
    ...(soy ? [el('div', { className: 'fila' }, ...(S.corriendo ? [boton('Terminar carrera', () => tx({ t: 'cortar' }))] : SOLO ? [] : [boton('Largar igual', () => tx({ t: 'largar' }))]), boton('Cancelar campeonato', () => modal(el('h3', { textContent: '¿Cancelar el campeonato?' }), el('p', { textContent: 'Se pierde la tabla de este campeonato y vuelven todos al menú.' }), el('div', { className: 'fila' }, boton('Cancelar campeonato', () => { tx({ t: 'copafin' }); cerrarModal(); }), boton('Seguir jugando', cerrarModal)))))] : []));
  if (foco && !S.corriendo) b.focus();
}
function finCopa(f, ver) {
  const g = f.tabla[0]; A.fanfarria(true); modal(el('h3', { textContent: g?.pts ? `¡${g.n} es campeón!` : 'Terminó el campeonato' }), tabla(f.tabla.map((x, i) => fila(x.id === id, i + 1 + 'º', x.n, x.v ? x.v + (x.v > 1 ? ' victorias' : ' victoria') : '', x.pts + ' pts'))),
    el('ol', { className: 'ruta' }, ...f.tramos.map((t, i) => el('li', { className: 'ya' }, el('span', { textContent: `${i + 1}. ${tramoPorId(t).nombre}` }), el('small', { textContent: f.gan[i] ? 'ganó ' + f.gan[i] : 'nadie llegó' })))), el('div', { className: 'fila' }, ...(ver ? [boton('Ver replay', ver)] : []), boton('Volver al menú', cerrarModal, 'pri')));
}
function pintarSala() {
  if (!S || !T) return; pintarCopa(); vivo?.(); textoRocola(); if (BOT && S.copa && !S.corriendo && fase === 'menu' && jugador(id) && !jugador(id).li) tx({ t: 'listo' }); const soy = S.host === id, st = tramoPorId(S.cfg.tramo), hn = jugador(S.host)?.n || '';
  $('tramo').replaceChildren(el('b', { textContent: st.nombre }), el('small', {}, el('i', { textContent: temaDe(st).sup + (temaDe(st).lluvia ? ' · LLUVIA' : '') + (temaDe(st).noche ? ' · NOCHE' : '') }), st.vueltas ? `${plural(st.vueltas, 'vuelta')} · ` : '', st.rapido ? 'Rápido · ' : '', st.dif ? `Dificultad ${st.dif}/5 · ` : '', `${((T.st.id === st.id ? T.len : st.largo - 150) / 1000).toFixed(1)} km`), el('small', { className: 'regl', textContent: textoReglas(st) }));
  if (!cartas.length) {
    FECHAS.forEach((f, i) => { const b = boton(f, () => verFecha(i)); b.title = 'Fecha ' + (i + 1); pest.push(b); $('fechas').append(b); });
    TRAMOS.forEach((t, i) => { const q = temaDe(t), b = el('button', { onclick: () => tx({ t: 'cfg', tramo: t.id }) }, el('canvas', { width: 160, height: 112 }), el('span', { textContent: t.num + '. ' + t.nombre }), el('small', { textContent: `${t.vueltas ? t.vueltas + ' vueltas' : (t.rapido ? 'rápido · ' : '') + t.amb} · ${(t.largo / 1000).toFixed(1)} km · dif. ${t.dif}` })); b.style.setProperty('--k', `linear-gradient(${hexa(q.cielo[0])}, ${hexa(q.cielo[1])} 48%, ${hexa(q.ground[0])} 49%, ${hexa(q.ground[1])})`); cartas.push(b); $('cards').append(b); setTimeout(() => mapita(b.firstChild, t), 60 + i * 35); });
  }
  const bs = baseDe(st.id); if (bs !== tramoVisto) { tramoVisto = bs; verFecha(st.fecha ?? fechaV); } cartas.forEach((b, i) => { b.disabled = !soy || S.corriendo; b.className = TRAMOS[i].id === bs ? 'on' : ''; }); if (S.cfg.vueltas !== vueltasV) { vueltasV = S.cfg.vueltas; cartas.forEach((b, i) => { const t = TRAMOS[i]; if (t.vueltas) b.lastChild.textContent = `${plural(vueltasV, 'vuelta')} · ${((t.vuelta * vueltasV + 150) / 1000).toFixed(1)} km · dif. ${t.dif}`; }); } $('breg').disabled = false;
  $('bazar').disabled = $('bchoq').disabled = !soy || S.corriendo; $('bchoq').textContent = SOLO ? 'Rivales: ' + S.dif : 'Choques: ' + (S.cfg.choques ? 'sí' : 'no');
  $('fmira').hidden = SOLO; $('fmira').replaceChildren(...botonesMirar());
  const L = $('blargar'); L.disabled = !soy; L.textContent = S.corriendo ? (soy ? 'TERMINAR CARRERA' : 'CARRERA EN CURSO') : soy ? 'LARGAR' : 'ESPERANDO'; L.style.fontSize = S.corriendo || !soy ? '22px' : ''; L.title = soy ? '' : `Larga ${hn}`; $('breset').hidden = !soy;
  $('cuantos').textContent = S.j.length; lista('jug', S.j.map(j => { const h = j.id === S.host, li = el('li', { className: j.id === id ? 'yo' : '' }, punto(j.c, j.a), el('span', { textContent: j.n }), el('small', { className: S.copa && !S.corriendo && j.li ? 'li' : '', textContent: j.esp ? (h ? 'dirige · mira' : 'mira') : S.copa && !S.corriendo && !SOLO ? (j.li ? '✓ listo' : 'falta') : h ? (SOLO ? 'vos' : 'dirige') : j.en ? 'corriendo' : j.pr ? 'practicando' : '' })); if (soy && !h && !SOLO) li.append(el('button', { className: 'mini', textContent: 'Mando', title: 'Pasarle el mando a ' + j.n, onclick: () => tx({ t: 'host', id: j.id }) }), el('button', { className: 'mini', textContent: 'Sacar', title: 'Sacar a ' + j.n, onclick: () => modal(el('h3', { textContent: `¿Sacar a ${j.n}?` }), el('p', { textContent: 'Sale de la sala y no puede volver por 5 minutos.' }), el('div', { className: 'fila' }, boton('Sacar', () => { tx({ t: 'sacar', id: j.id }); cerrarModal(); }), boton('Cancelar', cerrarModal))) })); return li; }), 'Nadie todavía');
  $('tcamp').textContent = S.copa ? 'Campeonato' : 'Puntos acumulados'; $('bcopa').disabled = !soy || S.corriendo; if (S.copa) $('breset').hidden = true;
  lista('camp', (S.copa ? S.copa.tabla : S.camp).slice(0, S.copa ? 16 : 8).map((x, i) => el('li', {}, el('small', { textContent: i + 1 + 'º' }), el('span', { textContent: x.n }), el('small', { textContent: x.pts + ' pts' }))), 'Se suma al terminar cada carrera.');
  lista('rec', S.rec.slice(0, 6).map((x, i) => el('li', {}, el('small', { textContent: i + 1 + 'º' }), el('span', { textContent: x.n }), el('small', { textContent: fmt(x.ms) }))), 'Nadie marcó tiempo acá.');
}
// ---------- reglas de la carrera ----------
let vueltasV = 0; const plural = (n, t) => n + ' ' + t + (n === 1 ? '' : 's');
function textoReglas(st) { const g = S.cfg; return [...(st.vueltas ? [plural(st.vueltas, 'vuelta')] : []), ...(SOLO ? [] : [g.choques ? 'con choques' : 'sin choques']), g.rebufo ? 'con rebufo' : 'sin rebufo', ...(g.ventaja ? ['ventaja al de atrás'] : [])].join(' · '); }
function reglasUI() {
  const d = el('div', { className: 'regs' }), pinta = () => {
    const g = S.cfg, puede = S.host === id && !S.corriendo, si = (k, t, ex) => el('div', {}, el('b', { textContent: t }), el('small', { textContent: ex }), el('div', { className: 'fila', role: 'group', ariaLabel: t }, ...[[true, 'Sí'], [false, 'No']].map(([v, n]) => { const b = boton(n, () => tx({ t: 'cfg', [k]: v }), g[k] === v ? 'on' : ''); b.disabled = !puede; b.setAttribute('aria-pressed', g[k] === v); return b; })));
    d.replaceChildren(...(puede ? [] : [el('p', { textContent: S.corriendo ? 'Se pueden cambiar cuando termine la carrera.' : 'Las cambia el que dirige.' })]),
      el('div', {}, el('b', { textContent: 'Vueltas en los circuitos' }), el('small', { textContent: 'Los tramos de rally se corren una sola vez. Cada cantidad de vueltas tiene sus récords.' }), el('div', { className: 'fila cuantas', role: 'group', ariaLabel: 'Vueltas en los circuitos' }, ...Array.from({ length: MAXV }, (_, i) => { const b = boton(i + 1, () => tx({ t: 'cfg', vueltas: i + 1 }), g.vueltas === i + 1 ? 'on' : ''); b.disabled = !puede; b.setAttribute('aria-pressed', g.vueltas === i + 1); return b; }))),
      ...(SOLO ? [] : [si('choques', 'Choques', 'Los autos se golpean entre ellos.')]), si('rebufo', 'Rebufo', 'Ir pegado atrás de otro da más velocidad.'),
      si('ventaja', 'Ventaja al de atrás', 'Cuanto más atrás vas, más empuja el motor: el 5º va más rápido que el 4º, el 4º que el 3º, y así hasta el 1º, que no recibe nada. Con esto no se marcan récords.'));
  }; pinta(); modal(el('h3', { textContent: 'Reglas de la carrera' }), d, boton('Listo', cerrarModal, 'pri abajo')); vivo = pinta;
}
// ---------- rocola ----------
let RO = { pend: [], lista: [], paso: '' }, avisoRo = ''; const nombreRo = () => { const n = S?.host === id ? RO.pend.length : 0; return 'Rocola' + (n ? ` (${n})` : ''); };
function textoRocola() { const b = $('brocola'); if (b) { b.hidden = SOLO; b.textContent = nombreRo(); } }
function rocolaUI() {
  avisoRo = ''; const campo = el('input', { placeholder: 'Link de YouTube', maxLength: 1500, autocomplete: 'off', ariaLabel: 'Link de YouTube' }), av = el('small'), pe = el('div'), li = el('div'), pie = el('div', { className: 'fila pie' }), mandar = boton('', () => { const x = campo.value.trim(); if (!x) { campo.focus(); return; } tx({ t: 'roc', a: 'sug', x }); campo.value = ''; });
  const cargarLista = () => { const f = el('input', { type: 'file', accept: '.txt,text/plain' }); f.onchange = async () => { const a = f.files[0]; if (!a || a.size > 2e5) return; let q = ''; const manda = () => { if (q) tx({ t: 'roc', a: 'sug', x: q }); q = ''; }; for (const r of (await a.text()).split(/\r?\n/)) { if (!r.trim() || r.trim()[0] === '#') continue; if (q.length + r.length > 1300) manda(); q += r.slice(0, 300) + '\n'; } manda(); }; f.click(); };
  const EST = { baja: 'bajando…', cola: 'en cola', listo: '✓', falta: 'sin bajar', mal: 'falló' }, nom = x => el('a', { href: 'https://www.youtube.com/watch?v=' + x.v, target: '_blank', rel: 'noopener noreferrer', textContent: x.t || 'youtu.be/' + x.v }), chico = (t, a, v, ar) => { const b = boton(t, () => tx({ t: 'roc', a, v }), 'mini'); b.setAttribute('aria-label', ar); return b; };
  const pinta = () => {
    const soy = S?.host === id, L = RO.lista, faltan = L.filter(x => x.e === 'falta' || x.e === 'mal').length, bajando = L.filter(x => x.e === 'baja' || x.e === 'cola').length; mandar.textContent = soy ? 'Agregar' : 'Sugerir'; av.textContent = avisoRo || RO.paso || (soy ? 'Los temas se bajan en la PC que abrió el juego y suenan para todos.' : 'Sugerí los que quieras: el que dirige elige cuáles quedan.');
    pe.replaceChildren(...(RO.pend.length ? [el('h4', { textContent: 'Sugeridos' }), el('ul', { className: 'temas' }, ...RO.pend.map(x => el('li', {}, nom(x), el('small', { textContent: x.de }), ...(soy ? [chico('Aprobar', 'ok', x.v, 'Aprobar ' + (x.t || x.v)), chico('No', 'no', x.v, 'Rechazar ' + (x.t || x.v))] : []))))] : []));
    li.replaceChildren(el('h4', { textContent: `En la rocola (${L.length})` }), L.length ? el('ul', { className: 'temas' }, ...L.map(x => el('li', { className: x.e }, nom(x), el('small', { textContent: x.e === 'mal' && x.m ? 'falló: ' + x.m : EST[x.e], title: x.m || '' }), ...(soy ? [chico('×', 'no', x.v, 'Sacar ' + (x.t || x.v))] : [])))) : el('p', { className: 'vac', textContent: 'Todavía no hay temas.' }));
    const b = boton(bajando ? `Bajando, ${bajando === 1 ? 'falta 1' : 'faltan ' + bajando}` : faltan ? `Descargar ${plural(faltan, 'tema')}` : 'Está todo bajado', () => tx({ t: 'roc', a: 'bajar' }), 'on'); b.disabled = !faltan || !!bajando;
    pie.replaceChildren(...(soy && L.length ? [b] : []), ...(L.length ? [boton('Guardar la lista', () => el('a', { href: 'rocola/lista.txt', download: 'lista.txt' }).click())] : []), ...(soy ? [boton('Cargar una lista', cargarLista)] : []));
  };
  pinta(); campo.onkeydown = e => { if (e.key === 'Enter') mandar.click(); };
  modal(el('h3', { textContent: 'Rocola' }), el('div', { className: 'fila sugiere' }, campo, mandar), av, pe, li, pie, el('small', { textContent: 'La lista guardada sirve para que otro abra la sala con los mismos temas: la carga acá y toca Descargar.' }), boton('Listo', cerrarModal, 'pri abajo')); vivo = pinta; campo.focus();
}
$('breg').onclick = reglasUI; $('brocola').onclick = rocolaUI;
$('bazar').onclick = () => tx({ t: 'cfg', tramo: 'azar-' + (1 + Math.random() * 99998 | 0) }); $('bchoq').onclick = () => tx({ t: 'cfg', choques: !S.cfg.choques });
$('blargar').onclick = () => tx({ t: S.corriendo ? 'cortar' : 'largar' }); $('bprac').onclick = () => practicar(); $('bgar').onclick = () => garaje(false); $('baj').onclick = ajustesUI; $('brep').onclick = listaReplays;
$('bcopa').onclick = armarCopa; $('breset').onclick = () => modal(el('h3', { textContent: '¿Reiniciar los puntos?' }), el('p', { textContent: 'Se borran los puntos acumulados de todos. Los récords quedan.' }), el('div', { className: 'fila' }, boton('Reiniciar', () => { tx({ t: 'reset' }); cerrarModal(); }), boton('Cancelar', cerrarModal)));
$('fchat').onsubmit = e => { e.preventDefault(); const v = $('ichat').value.trim(); if (v) tx({ t: 'chat', m: v }); $('ichat').value = ''; };
function garaje(primera) {
  const n = el('input', { value: yo.n, maxLength: 14, placeholder: 'Tu nombre', autocomplete: 'off' }), num = el('input', { value: yo.num || '', maxLength: 2, inputMode: 'numeric', placeholder: 'Del 1 al 99; vacío, al azar', autocomplete: 'off', oninput() { num.value = num.value.replace(/\D/g, ''); yo.num = +num.value; clearTimeout(num.t); num.t = setTimeout(previa, 250); } }), cols = el('div', { className: 'cols' }), lisos = el('div', { className: 'cols' }), llan = el('div', { className: 'cols' }), mods = el('div', { className: 'fila mods' });
  const orig = el('div', { className: 'cols' }), lorig = el('label', {}, 'Original del disfraz', orig); let antes = yo.c === ORIGINAL ? 0 : yo.c;
  const pinta = () => { if (yo.c === ORIGINAL && !ORIG[yo.a]) yo.c = antes; if (yo.c !== ORIGINAL) antes = yo.c; lorig.hidden = !ORIG[yo.a]; const bs = COLORES.map((_, i) => { const [a, b] = parDe(i, yo.a); const x = boton('', () => { yo.c = i; pinta(); previa(); }, yo.c === i ? 'on' : ''); x.style.background = `linear-gradient(115deg,${hexa(a)} 62%,${hexa(b)} 62%)`; x.setAttribute('aria-label', i === ORIGINAL ? 'Original' : (a === b ? 'Liso ' : 'Color ') + (i + 1)); return x; }); orig.replaceChildren(bs[ORIGINAL]); lisos.replaceChildren(...bs.slice(LISOS, ORIGINAL)); cols.replaceChildren(...bs.slice(0, LISOS)); llan.replaceChildren(...LLANTAS.map((c, i) => { const x = boton('', () => { yo.l = i; pinta(); previa(); }, (yo.l === i ? 'on ' : '') + 'llanta'); x.style.setProperty('--ll', c === null ? 'conic-gradient(#d9a01f 25%,#b9c0c8 0 50%,#26282e 0 75%,#e9e9e4 0)' : hexa(c)); x.title = i ? 'Llantas ' + i : 'Llantas de fábrica'; x.setAttribute('aria-label', x.title); return x; })); mods.replaceChildren(...MODELOS.map((m, i) => boton(m, () => { yo.a = i; pinta(); previa(); A.rugido(i); }, yo.a === i ? 'on' : ''))); };
  const ok = () => { yo.n = n.value.trim(); if (!yo.n) { n.focus(); return; } guarda('yo', yo); A.iniciar(); hola(); cerrarModal(); $('menu').hidden = false; };
  num.onkeydown = n.onkeydown = e => { if (e.key === 'Enter') ok(); }; pinta();
  modal(el('h3', { textContent: primera ? 'Rally Revancha' : 'Garaje' }), el('small', { className: 'girame', textContent: 'Arrastrá el auto para girarlo. Con la rueda o dos dedos, lo acercás.' }), el('div', { className: 'dos' }, el('label', {}, 'Piloto', n), el('label', {}, 'Dorsal', num)), el('label', {}, 'Auto (todos corren igual)', mods), el('label', {}, 'Llantas (la primera, de fábrica)', llan), lorig, el('label', {}, 'Un solo color', lisos), el('label', {}, 'Dos colores', cols), ...(primera ? [teclas()] : []), boton(primera ? 'ENTRAR' : 'LISTO', ok, 'pri abajo')); n.focus();
}
const teclas = () => el('div', { className: 'tec' }, ...[['Flechas o WASD', 'manejar'], ['Espacio', 'freno de mano'], ['R', 'volver a la pista (+5 s)'], ['C', 'cámara'], ['X', 'espejo retrovisor'], ...(Mu.estado().hay ? [['M / N', 'música: parar / siguiente']] : []), ...(hayPC ? [['F', 'pantalla completa']] : []), ['Esc', 'pausa'], ['Joystick', 'gatillos, stick y A; se cambia en Ajustes'], ['En los menús', 'cruceta o stick, A elige, B vuelve']].flatMap(([a, b]) => [el('b', { textContent: a }), el('span', { textContent: b })]));
// ---------- joystick ----------
// Perfiles por jugador y por modelo de joystick: { nombre: { modelo: perfil } }. Copia acá y en el servidor, porque con cada link nuevo el navegador arranca vacío
let mandosTodos = lee('mandos', {}), mandos = {}, deQuien = '', joy = null, esperaMando = 0; const porMandar = new Set(); if (!mandosTodos || typeof mandosTodos !== 'object') mandosTodos = {};
function mandarMandos() { clearTimeout(esperaMando); for (const k of porMandar) tx({ t: 'mando', k, p: mandos[k] }); porMandar.clear(); }
function mandosDe() { const k = Ma.claveNombre(yo.n); if (BOT || k === deQuien) return; mandarMandos(); deQuien = k; mandos = Ma.limpiarTodo(mandosTodos[k] || mandos); } // nombre nuevo sin nada guardado: sigue con lo que tenía
function ponerMando(k, q) { mandos[k] = q; mandosTodos[deQuien] = mandos; guarda('mandos', mandosTodos); porMandar.add(k); clearTimeout(esperaMando); esperaMando = setTimeout(mandarMandos, 500); }
const pestanas = j => el('div', { className: 'fila', role: 'group', ariaLabel: 'Ajustes' }, ...[['General', ajustesUI], ['Joystick', joystickUI]].map(([t, f], i) => { const b = boton(t, f, i === j ? 'on' : ''); b.setAttribute('aria-pressed', i === j); return b; }));
function joystickUI() {
  joy = crearMandoUI({ el, boton, datos: () => mandos, poner: ponerMando, abierta: () => !$('modal').hidden, pie: () => SOLO ? 'Se guarda solo, en este navegador.' : `Se guarda solo, en este navegador y en el servidor con el nombre ${yo.n}. Si entrás con otro link, usá el mismo nombre.` });
  modal(el('h3', { textContent: 'Ajustes' }), pestanas(1), joy.raiz, boton('Listo', cerrarModal, 'pri abajo')); joy.empezar();
}
function ajustesUI() {
  const cal = el('div', { className: 'fila' }), voz = el('div', { className: 'fila' }), esp = el('div', { className: 'fila' }), pc = el('div', { className: 'fila' }), tac = el('div', { className: 'fila' }), fa = el('div', { className: 'fila' }), v = el('input', { type: 'range', min: 0, max: 1, step: .05, value: aj.vol, oninput() { aj.vol = +v.value; sv(); } }), vm = el('input', { type: 'range', min: 0, max: 1, step: .05, value: aj.mus, oninput() { aj.mus = +vm.value; sv(); Mu.ajustar({ vol: aj.mus }); } }), sv = () => { guarda('aj', aj); A.ajustes(aj); };
  const pinta = () => { cal.replaceChildren(...['Baja', 'Media', 'Alta'].map((t, i) => boton(t, () => { aj.cal = i; sv(); calidad(); if (fase === 'menu') previa(); pinta(); }, aj.cal === i ? 'on' : ''))); voz.replaceChildren(...['Sí', 'No'].map((t, i) => boton(t, () => { aj.voz = !i; sv(); pinta(); }, aj.voz === !i ? 'on' : ''))); fa.replaceChildren(...['Sí', 'No'].map((t, i) => boton(t, () => { aj.fan = !i; sv(); pinta(); if (modo === 'practica' && fase !== 'menu') traerFants(T.st.id); }, aj.fan === !i ? 'on' : ''))); esp.replaceChildren(...['Sí', 'No'].map((t, i) => boton(t, () => { aj.esp = !i; sv(); pinta(); }, aj.esp === !i ? 'on' : ''))); pc.replaceChildren(...['Sí', 'No'].map((t, i) => boton(t, () => { if (enPC() !== !i) alternarPC(); }, enPC() === !i ? 'on' : ''))); tac.replaceChildren(...['Automático', 'Sí', 'No'].map((t, i) => boton(t, () => { aj.tac = i; sv(); tactil(); pinta(); }, aj.tac === i ? 'on' : ''))); }; pinta(); pintaAj = pinta;
  modal(el('h3', { textContent: 'Ajustes' }), pestanas(0), el('label', {}, 'Volumen del juego', v), ...(Mu.estado().hay ? [el('label', {}, 'Volumen de la música', vm)] : []), el('label', {}, 'Voz del copiloto', voz), el('label', {}, 'Espejo retrovisor', esp), el('label', {}, 'Fantasmas en la práctica', fa), el('label', {}, 'Gráficos', cal), ...(hayPC ? [el('label', {}, 'Pantalla completa', pc)] : /iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone ? [el('small', { textContent: 'En iPhone, para jugar sin las barras: Compartir, Agregar a inicio, y abrilo desde ese ícono.' })] : []), el('label', {}, 'Botones y pedales en pantalla', tac), teclas(), boton("Listo", cerrarModal, "pri abajo"));
}
function menuPausa() { if (fase === 'menu' || fase === 'replay') return; pausa = true; modal(el('h3', { textContent: modo === 'carrera' && !SOLO ? 'La carrera sigue' : 'Pausa' }), boton(mira ? 'Seguir mirando' : 'Seguir', cerrarModal, 'pri'), boton('Ajustes', ajustesUI), ...(hayPC ? [boton(enPC() ? 'Salir de pantalla completa' : 'Pantalla completa', () => { cerrarModal(); alternarPC(); })] : []), ...(modo === 'carrera' && !SOLO && !mira ? [boton('Dejar de correr y mirar', () => { cerrarModal(); if (fase !== 'fin') tx({ t: 'abandono' }); alMenu(); tx({ t: 'esp', v: true }); tx({ t: 'mirar' }); })] : []), ...(modo === 'practica' ? [boton('Empezar de nuevo', () => { cerrarModal(); practicar(T.st.id); }), ...(fase === 'fin' ? [boton('Ver replay', () => { const r = guardarLocal([{ id, n: yo.n, c: yo.c, a: yo.a, l: yo.l, num: yo.num, ms: fin.ms, pen: fin.pen }]) || locales[0]; if (r) { cerrarModal(); alMenu(); abrirReplay(r); } })] : [])] : []), boton(modo === 'carrera' && !mira ? 'Abandonar' : 'Volver a la sala', () => { cerrarModal(); if (modo === 'carrera' && !mira) { sinHL = true; tx({ t: 'abandono' }); sinHL = false; } alMenu(); })); }
$('bpausa').onclick = menuPausa; $('bpausa').onpointerup = e => { if (!e.isPrimary && !pausa) menuPausa(); }; $('bvolver').onpointerdown = volver; $('bcam').onpointerdown = camara; // con otro dedo en GAS no llega el clic

// ---------- carrera ----------
// marcas de la carrera: reloj para la vuelta más rápida (circuitos) y advertencia para los que tienen penalización
let marca = { v: {}, r: {} }; const SVG = (d, c) => `<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true">${d}</svg>`, RELOJ = SVG('<path d="M9 1h6v3H9z"/><circle cx="12" cy="14" r="9"/><path d="M12 8.5V14l3.6 2.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', 'reloj'), PELI = SVG('<path d="M12 2.2 23 21.5H1z" stroke-linejoin="round"/><path d="M12 9v6M12 18v.4" fill="none" stroke="#17181c" stroke-width="2.6" stroke-linecap="round"/>', 'peli');
const rapida = v => { let q = null; for (const i in v) if (v[i] && (q === null || v[i] < v[q])) q = i; return q; }; // de quién es la vuelta más rápida
const signos = (rap, r) => [...(rap ? [el('i', { className: 'signo', title: 'Vuelta más rápida: ' + fmt(rap), innerHTML: RELOJ })] : []), ...(r ? [el('i', { className: 'signo', title: `Penalización: +${r * PENA / 1000} s`, innerHTML: PELI + (r > 1 ? r : '') })] : [])];
const signosDe = (f, L) => { const q = rapida(Object.fromEntries(L.map(x => [x.id, x.vr]))); return signos(+q === f.id && q !== null ? f.vr : 0, Math.round((f.pen || 0) / PENA)); };
function empezar(cuando, p) { marca = { v: {}, r: {} }; frio = true; fase = 'cuenta'; Mu.ajustar({ carrera: true }); t0 = cuando; simT = 0; mira = false; document.body.classList.remove('mirando'); T.reponer(); fin = null; vueltas = 0; vta = 1; tVta = 0; ultV = -1e9; fan = false; lejos = 0; notaI = 0; cb = -1; verA = 0; ultGolpe = 0; ponerMio(p); clavePrevia = ''; $('menu').hidden = true; $('hud').hidden = false; $('carga').hidden = true; $('aviso').textContent = ''; $('grande').replaceChildren(); document.activeElement?.blur(); camOk = false; }
function practicar(tid = S?.cfg.tramo) { if (!tid) return; if (modo === 'practica' && fin) guardarLocal([{ id, n: yo.n, c: yo.c, a: yo.a, l: yo.l, num: yo.num, ms: fin.ms, pen: fin.pen }]); A.iniciar(); cargar(tid); modo = 'practica'; grab = new Grabador(tid); gf = new Grabador(tid); sacarOtros(); tx({ t: 'prac', tramo: tid, en: 3000 }); empezar(performance.now() + 3000, T.pose(T.start - 3, 0)); traerFants(tid); }
function alMenu() { if (modo === 'practica') { tx({ t: 'prac' }); if (fin) guardarLocal([{ id, n: yo.n, c: yo.c, a: yo.a, l: yo.l, num: yo.num, ms: fin.ms, pen: fin.pen }]); } grab = gf = null; mira = false; document.body.classList.remove('mirando'); fase = 'menu'; modo = ''; Mu.ajustar({ carrera: false }); sacarOtros(); $('hud').hidden = true; $('menu').hidden = !yo.n; clavePrevia = ''; A.motor(0, 0, 0, 1, 0, false); previa(); pintarSala(); camOk = false; }
let dPiano = 0, vta = 1, tVta = 0; // vuelta del circuito y cuándo empezó
let tg = 0, ta = 0; function grande(t, s = '', ms = 1200) { $('grande').replaceChildren(t, ...(s ? [el('small', { textContent: s })] : [])); clearTimeout(tg); tg = setTimeout(() => $('grande').replaceChildren(), ms); }
function aviso(t, ms = 3500) { $('aviso').textContent = t; clearTimeout(ta); ta = setTimeout(() => $('aviso').textContent = '', ms); }

const K = {}, MAPA = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'freno', KeyS: 'freno', ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', Space: 'mano' };
const escribe = e => /^(INPUT|TEXTAREA)$/.test(e.target.tagName);
addEventListener('keydown', e => {
  if (e.code === 'Escape' && !e.repeat) { if (joy?.ala() && joy.escuchando()) joy.cancelar(); else if (HL) { if (fase === 'replay') finDestacados(); } else if (fase === 'replay') cerrarReplay(); else if (fase !== 'menu') pausa ? cerrarModal() : menuPausa(); else if (yo.n && id) cerrarModal(); return; }
  if (!escribe(e) && !e.repeat && !e.ctrlKey && !e.metaKey) { if (e.code === 'KeyM') Mu.alternar(); if (e.code === 'KeyN') Mu.siguiente(); if (e.code === 'KeyF' && !e.altKey) alternarPC(); }
  if (HL) { if (!e.repeat && fase === 'replay' && ['Space', 'Enter'].includes(e.code)) { e.preventDefault(); finDestacados(); } return; }
  if (fase === 'replay') { if (!escribe(e) && !e.ctrlKey && !e.metaKey) teclaReplay(e); return; }
  if (escribe(e) || fase === 'menu' || pausa) return; const k = MAPA[e.code]; if (k) { if (toca) tactil(false); K[k] = 1; e.preventDefault(); }
  if (e.repeat) return; if (e.code === 'KeyR') volver(); if (e.code === 'KeyC') camara(); if (e.code === 'KeyX') conEspejo(); if (fase === 'fin' && (k === 'izq' || k === 'der')) verA += k === 'der' ? 1 : -1;
});
addEventListener('keyup', e => { const k = MAPA[e.code]; if (k) K[k] = 0; }); addEventListener('blur', () => { for (const k in K) K[k] = 0; });
const conPena = p => p ? ` (+${p / 1000} s)` : '';
function volver() { if (fase !== 'corre' || simT - ultV < 1500) return; ultV = simT; lejos = 0; vueltas++; if (modo === 'carrera') tx({ t: 'marca', n: nRace, v: 0, r: vueltas }); fan = modo === 'carrera'; reubicar(c, T, Math.min(c.prog, T.finish - 2)); camOk = false; aviso(`De vuelta a la pista: +${PENA / 1000} s`); } function camara() { aj.cam = (aj.cam + 1) % 3; aviso(['De atrás', 'De cerca', 'A bordo'][aj.cam], 900); guarda('aj', aj); } function conEspejo() { aj.esp = !aj.esp; aviso(aj.esp ? 'Espejo puesto' : 'Sin espejo', 900); guarda('aj', aj); }
// botones en pantalla: no alcanza con preguntar qué punteros hay, porque un celular con lápiz (o con un mouse por Bluetooth) dice tener uno fino. Se prenden al tocar la pantalla y se apagan al manejar con teclado
const MOVIL = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad|iPod/.test(navigator.userAgent); let toca = MOVIL && !BOT;
function tactil(v = toca) { toca = v; const on = aj.tac ? aj.tac === 1 : toca; if ($('tactil').hidden !== on) return; document.body.classList.toggle('tactil', on); $('tactil').hidden = !on; for (const b of $('tactil').children) K[b.dataset.k] = 0; }
for (const b of $('tactil').children) { b.onpointerdown = e => { b.setPointerCapture(e.pointerId); if (fase === 'fin' && /izq|der/.test(b.dataset.k)) verA += b.dataset.k === 'der' ? 1 : -1; K[b.dataset.k] = 1; }; b.onpointerup = b.onpointercancel = () => K[b.dataset.k] = 0; b.oncontextmenu = e => e.preventDefault(); }
addEventListener('pointerdown', e => { if (!toca && (e.pointerType === 'touch' || MOVIL && e.pointerType === 'pen')) tactil(true); }, true); tactil();
// pantalla completa: botón, tecla F, Ajustes y pausa. El iPhone no la ofrece a las páginas: ahí no aparecen los botones
const raiz = document.documentElement, enPC = () => !!(document.fullscreenElement || document.webkitFullscreenElement), hayPC = !BOT && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); let salioPC = false, pintaAj = null;
async function entrarPC() {
  if (!hayPC) return; try { if (!enPC()) await (raiz.requestFullscreen ? raiz.requestFullscreen({ navigationUI: 'hide' }) : raiz.webkitRequestFullscreen()); } catch { return; }
  if (MOVIL) try { await screen.orientation?.lock?.('landscape'); } catch {} // en el teléfono se juega acostado
}
function alternarPC() { if (enPC()) { salioPC = true; (document.exitFullscreen || document.webkitExitFullscreen).call(document)?.catch?.(() => {}); } else { salioPC = false; entrarPC(); } }
function pintarPC() { const t = enPC() ? 'Salir de pantalla completa' : 'Pantalla completa'; for (const i of ['bpch', 'bpcm']) { $(i).hidden = !hayPC; $(i).title = t + ' (F)'; $(i).setAttribute('aria-label', t); } $('bgirar').hidden = !hayPC; pintaAj?.(); }
for (const i of ['bpch', 'bpcm']) $(i).onclick = () => { $(i).blur(); alternarPC(); }; for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, pintarPC); pintarPC();
// en el teléfono entra sola al largar, salvo que el jugador haya salido a propósito
addEventListener('click', e => { const b = MOVIL && e.target.closest?.('.pri,#bprac,#bgirar'); if (b && (b.id === 'bgirar' || !salioPC)) entrarPC(); }, true); $('bigual').onclick = () => document.body.classList.add('parado');
// el navegador bloquea el audio hasta que haya un clic o una tecla: el que solo espera la largada lo activa al manejar
for (const t of ['pointerup', 'keydown']) addEventListener(t, () => A.iniciar());
// música: arranca con el primer clic o tecla (los navegadores no dejan antes)
function pintarMusica(nuevo) { const m = Mu.estado(); $('musica').hidden = !m.hay; if (!m.hay) return; $('mtema').textContent = m.tema; $('mpausa').textContent = m.suena ? 'Parar' : 'Tocar'; if (nuevo && fase !== 'menu') aviso('♪ ' + m.tema, 3000); }
if (!BOT && !('solo' in document.documentElement.dataset)) { Mu.cargar(pintarMusica); $('mpausa').onclick = Mu.alternar; $('msig').onclick = Mu.siguiente; const g = e => { if (e.target.closest?.('#musica') || e.code === 'KeyM' || e.code === 'KeyN') return; Mu.iniciar(); if (Mu.estado().suena) for (const t of ['pointerup', 'keydown']) removeEventListener(t, g); }; for (const t of ['pointerup', 'keydown']) addEventListener(t, g); }
let padAnt = {};
function entrada() {
  if (BOT || (Q.has('test') && window.__auto)) { inp = piloto(c, T, .72); return; }
  let s = (K.der ? 1 : 0) - (K.izq ? 1 : 0), g = K.gas ? 1 : 0, b = K.freno ? 1 : 0, h = !!K.mano;
  const a = Ma.leer(Ma.conectados(), mandos), nuevo = k => a[k] && !padAnt[k]; if (a.steer) s = a.steer; g = Math.max(g, a.gas); b = Math.max(b, a.freno); h ||= a.mano; if (toca && !MOVIL && (a.gas || a.freno)) tactil(false);
  if (!joy?.ala()) { if (!pausa) { if (nuevo('volver')) volver(); if (nuevo('cam')) camara(); if (nuevo('esp')) conEspejo(); } if (nuevo('pausa')) pausa ? cerrarModal() : menuPausa(); } padAnt = a; // mientras se asignan, los botones no hacen nada
  if (pausa) s = g = b = h = 0; inp = { steer: s, gas: g, brake: b, hb: !!h };
}
// menús con joystick. En carrera, el botón de pausa lo atiende entrada(); en los no reconocidos es también el de volver
const navegar = crearNav({
  donde: () => BOT ? null : !$('modal').hidden ? $('mc') : HL ? $('hl') : fase === 'replay' ? $('rbar') : fase === 'menu' && !$('menu').hidden ? $('menu') : null,
  leer: () => { const m = Ma.leerMenu(Ma.conectados(), mandos, !!joy?.ala()); m.atras ||= m.pausa && (fase === 'menu' || fase === 'replay' || mira || !!joy?.ala()); return m; },
  frenado: () => !!joy?.ala() && joy.escuchando(),
  atras: () => { if (!$('modal').hidden) { if (fase !== 'menu' || yo.n && id) cerrarModal(); } else if (HL) finDestacados(); else if (fase === 'replay') cerrarReplay(); },
  uso: () => { padAnt = Ma.leer(Ma.conectados(), mandos); }, // lo que se apretó en el menú no cuenta como orden en la pista
});
let pausaMira = false; function pausaMirando() { const p = mira && Ma.leer(Ma.conectados(), mandos).pausa; if (p && !pausaMira && $('modal').hidden) menuPausa(); pausaMira = p; } // mirando no corre entrada()
// mientras la compu estuvo trabada no hubo cómo doblar: se mantiene el carril, y se frena si la curva lo pide
function enTiron() { const i = Math.max(0, Math.min(T.n - 1, c.idx)), lat = (T.px[i] - c.x) * Math.cos(T.hd[i]) - (T.pz[i] - c.z) * Math.sin(T.hd[i]), p = piloto(c, T, .8, Math.max(-3, Math.min(3, lat))); return { steer: p.steer, gas: p.brake ? 0 : inp.gas, brake: Math.max(inp.brake, inp.gas ? p.brake : 0), hb: false }; }
function simular(now) {
  const meta = now - t0;
  if (meta < 0) { fase = 'cuenta'; const n = Math.ceil(-meta / 1000); if (n !== cb) { cb = n; if (n <= 3) { grande(n, '', 950); A.bip(440); } else grande('', 'Preparate', 1000); } return 0; }
  if (fase === 'cuenta') { fase = 'corre'; grande('¡YA!', '', 1000); A.bip(880, .5); }
  if (pausa && (SOLO || modo === 'practica') && fase === 'corre') { const d = meta - simT; t0 += d; solo?.pausa(d); return 0; }
  if (meta - simT > 2500) simT = meta - 2500; // después de un tirón se recupera el tiempo: el auto sigue por la pista con el gas como estaba
  while (simT + PASO * 1000 <= meta) {
    const prev = c.prog, e = fase === 'fin' ? { steer: BOT ? inp.steer : Math.max(-1, Math.min(1, (T.nearest(c.x, c.z, {}).lat) * -.1)), gas: 0, brake: c.vf > 1 ? 1 : 0, hb: c.vf > 1 } : meta - simT > 180 || now - antV > 150 ? enTiron() : inp; paso(c, e, T, PASO); simT += PASO * 1000;
    // recién vuelto a la pista: fantasma hasta retomar velocidad sin nadie encima. Un par que se tocó siendo fantasma recién choca cuando se separa
    if (fan && (fase === 'fin' || simT - ultV > 2000 && c.vf > 8 && ![...otros.values()].some(o => o.p && !o.ms && Math.hypot(o.x - c.x, o.z - c.z) < 5.5))) fan = false;
    if (choques && modo === 'carrera' && fase !== 'fin') for (const o of otros.values()) if (o.p && !o.ms) {
      if (fan || o.p.fl & 4) { o.libre = true; continue; } if (o.libre) { if (Math.hypot(o.x - c.x, o.z - c.z) < 5) continue; o.libre = false; } if (Math.abs(o.x - c.x) + Math.abs(o.z - c.z) >= 9) continue;
      const fx = Math.sin(o.yaw), fz = Math.cos(o.yaw), ox = fx * o.vf, oz = fz * o.vf, a = [c.x, c.z, c.vx, c.vz]; c.vx -= ox; c.vz -= oz; let F = 0; for (const d of [1.15, -1.15]) F = Math.max(F, choque(c, o.x + fx * d, o.z + fz * d, .88, .1)); c.vx += ox; c.vz += oz;
      c.x = a[0] + (c.x - a[0]) * .6; c.z = a[1] + (c.z - a[1]) * .6; c.vx = a[2] + (c.vx - a[2]) * .6; c.vz = a[3] + (c.vz - a[3]) * .6; if (F > c.golpe) c.golpe = F;
    }
    if (c.tiro) { const v = Math.hypot(c.vx, c.vz), p = c.tiro; A.golpe(2 + p.f * 28 * Math.min(1, v / 20)); sacudon = Math.max(sacudon, Math.min(.42, p.f * 2.2)); for (let i = 0; i < 2 + p.f * 30; i++) echar(p.x, p.y + .6, p.z, c.vx * .4, c.vz * .4, .4); }
    if (c.piano) { if ((dPiano += Math.abs(c.vf) * PASO) > .95) { dPiano = 0; A.golpe(1.3 + Math.abs(c.vf) * .035); sacudon = Math.max(sacudon, Math.min(.075, Math.abs(c.vf) * .003)); } }
    if (c.bache) { A.golpe(2 + c.bache * 3.5); sacudon = Math.min(.45, .1 + c.bache * .22); for (let i = 0; i < 4; i++) echar(c.x, c.y + .2, c.z, 0, 0, .45); }
    const f = Math.max(c.golpe, c.caida * .5); if (f > 2.5 && simT - ultGolpe > 180) { ultGolpe = simT; A.golpe(f); sacudon = Math.min(.5, f * .03); for (let i = 0; i < 8; i++) echar(c.x, c.y + .4, c.z, 0, 0, 1); }
    if (T.L && fase === 'corre' && c.prog < T.finish && T.vuelta(c.prog) > vta) { const s = simT + vueltas * PENA; vta = T.vuelta(c.prog); grande(vta === T.st.vueltas ? '¡Última vuelta!' : `Vuelta ${vta}/${T.st.vueltas}`, 'vuelta en ' + fmt(s - tVta), 1700); if (modo === 'carrera') tx({ t: 'marca', n: nRace, v: Math.round(s - tVta), r: vueltas }); tVta = s; A.bip(vta === T.st.vueltas ? 880 : 660, .25); }
    if (fase === 'corre' && c.prog >= T.finish) { const u = c.prog > prev ? (T.finish - prev) / (c.prog - prev) : 1, ms = Math.round(simT - PASO * 1000 * (1 - Math.max(0, Math.min(1, u)))); fase = 'fin'; const pen = vueltas * PENA, total = ms + pen; fin = { ms: total, pen, t: now }; guardarFan(T.st.id, total, pen); if (modo === 'carrera' && T.L) tx({ t: 'marca', n: nRace, v: Math.round(total - tVta), r: vueltas }); if (modo === 'carrera') tx({ t: 'fin', n: nRace, ms, r: vueltas }); else { tx({ t: 'pracfin', ms, r: vueltas }); const k = 'mt.' + claveRec(T.st.id), a = lee(k, 0); if (!a || total < a) guarda(k, total); grande(fmt(total), (a ? (total < a ? `Mejoraste ${((a - total) / 1000).toFixed(3)} s` : `A ${((total - a) / 1000).toFixed(3)} s de tu mejor`) : 'Primer tiempo') + (pen ? ` · incluye +${pen / 1000} s` : ''), 6000); setTimeout(() => { if (fase === 'fin' && modo === 'practica' && !pausa) menuPausa(); }, 3500); } A.fanfarria(true); }
    if (fase === 'corre') { const L = Math.abs(c.lat); lejos = L > 15 && L < 30 && T.hondo?.(c.idx, c.lat) > 0 ? 0 : L > 15 && L >= lejosAnt - .002 ? lejos + PASO : L > 15 ? lejos : 0; lejosAnt = L; if (lejos > 1 && !$('aviso').textContent) aviso('Volvé a la pista', 900); if (c.perdido > 2.2 || lejos > 3) volver(); }
  }
  return (meta - simT) / 1000;
}
// inclinación según el terreno
function apoyar(g, x, y, z, yaw, dt, aire) { g.userData.sb.visible = !aire; const s = Math.sin(yaw), k = Math.cos(yaw), h = (f, l) => T.height(x + s * f + k * l, z + k * f - s * l), u = g.userData, m = Math.min(1, dt * (aire ? 1.2 : 14)); const px = aire ? .12 : -Math.atan2(h(1.28, 0) - h(-1.28, 0), 2.56), pz = aire ? 0 : Math.atan2(h(0, .8) - h(0, -.8), 1.6); u.px = (u.px || 0) + (px - (u.px || 0)) * m; u.pz = (u.pz || 0) + (pz - (u.pz || 0)) * m; g.position.set(x, y, z); g.rotation.set(u.px, yaw, u.pz); }
// el rival más cercano, para escucharlo
function vecino(f) { let m = null, D = 60; for (const o of otros.values()) { if (o === f || !o.p || o.ms) continue; const d = Math.hypot(o.x - f.x, o.z - f.z); if (d < D) { D = d; m = o; } } const vx = f.vx ?? Math.sin(f.yaw) * f.vf, vz = f.vz ?? Math.cos(f.yaw) * f.vf; if (m) A.cerca({ x: m.x, z: m.z, yaw: m.yaw, vf: m.vf, fl: m.fl, a: jugador(m.id)?.a || 0 }, f.x, f.z, f.yaw, vx, vz); else A.cerca(null); }
// rebufo: se calcula una vez por cuadro y entra y sale de a poco
function chupar(dt) { const q = fase === 'corre' && modo === 'carrera' && !fan && conReb ? rebufo(c, [...otros.values()].filter(o => o.p && !o.ms && !(o.fl & 4))) : 0; c.reb += (q - c.reb) * Math.min(1, dt * (q > c.reb ? 3.5 : 2)); if (c.reb < .01) c.reb = 0; { const L = conVen && fase === 'corre' && modo === 'carrera' ? [...otros.values()].filter(o => o.ms || jugador(o.id)?.en) : [], v = L.length && simT > 4000 ? ventaja(L.filter(o => o.ms || o.prog > c.prog).length, L.length + 1) : 0; c.ven += (v - c.ven) * Math.min(1, dt * .8); } document.body.classList.toggle('rebufo', c.reb > .3); }
// voltea lo que haya entre el punto anterior y este: con pocos cuadros por segundo el auto avanza varios metros de golpe
function barrer(o, x, z, yaw, vf) { const a = o.bx ?? x, b = o.bz ?? z, d = Math.hypot(x - a, z - b), N = d > 20 ? 1 : Math.max(1, Math.ceil(d / 1.2)); for (let i = 1; i <= N; i++) { const k = i / N; T.tumbar(d > 20 ? x : a + (x - a) * k, d > 20 ? z : b + (z - b) * k, yaw, Math.sin(yaw) * vf, Math.cos(yaw) * vf); } o.bx = x; o.bz = z; }
// sin noticias de un auto por un rato: se lo supone siguiendo la pista por su carril, en vez de dejarlo clavado y que después salte
function seguir(p, a, e) { const i = Math.max(0, Math.min(T.n - 1, Math.round(p.prog))), lat = (T.px[i] - p.x) * Math.cos(T.hd[i]) - (T.pz[i] - p.z) * Math.sin(T.hd[i]); if (Math.abs(lat) > 7 || p.prog >= T.finish) return null; const s = Math.min(T.n - 1.01, p.prog + p.vf * e / DS), k = s | 0, f = s - k, h = T.hd[k]; return [T.px[k] + (T.px[k + 1] - T.px[k]) * f - Math.cos(h) * lat, T.pz[k] + (T.pz[k + 1] - T.pz[k]) * f + Math.sin(h) * lat, h]; }
function remotos(dt) {
  const now = srv(); for (const o of otros.values()) {
    if (!jugador(o.id)) { esc.remove(o.g); o.g.liberar(); otros.delete(o.id); continue; } const p = o.p;
    if (p) { const e = Math.max(0, (now - p.ts) / 1000 + .03), a = Math.min(.25, e), ym = p.yaw + p.w * a / 2; let tx = p.x + Math.sin(ym) * p.vf * a, tz = p.z + Math.cos(ym) * p.vf * a, ty0 = p.yaw + p.w * a; if (e > .25 && p.vf > 4 && !o.ms) { const s = seguir(p, a, Math.min(1.2, e)); if (s) [tx, tz, ty0] = s; } const far = Math.hypot(tx - o.x, tz - o.z) > 30, q = far ? 1 : 1 - Math.exp(-13 * dt); if (!far) { o.x += Math.sin(o.yaw) * o.vf * dt; o.z += Math.cos(o.yaw) * o.vf * dt; } o.x += (tx - o.x) * q; o.z += (tz - o.z) * q; const gy = T.height(o.x, o.z), ty = p.fl & 2 ? Math.max(gy, p.y) : gy; o.y = p.fl & 2 ? o.y + (ty - o.y) * q : gy; let d = ty0 - o.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); o.yaw += d * q; o.vf = p.vf; o.steer += (p.steer - o.steer) * q; o.w = p.w; o.prog = p.prog; o.fl = p.fl; }
    estela(o, dt); mojar(o, dt, false); fantasma(o.g, o.fl & 4 && !o.ms); apoyar(o.g, o.x, o.y, o.z, o.yaw, dt, o.fl & 2); animarAuto(o.g, { vf: o.vf, steer: o.steer, w: o.w, brake: o.fl & 1, gas: 0 }, dt); const D = cam.position.distanceTo(o.g.position), t = o.g.userData.tag; t.visible = D < 160 && D > 5; const e = Math.max(1, D / 16); t.scale.set(2.6 * e, .57 * e, 1); if (Math.abs(o.vf) > 8 && D < 90 && !(o.fl & 2) && T.T.sup !== 'ASFALTO' && Math.random() < dt * 25) echar(o.x - Math.sin(o.yaw) * 1.8, o.y + .2, o.z - Math.cos(o.yaw) * 1.8, 0, 0, .8);
  }
}
// ---------- cámara ----------
const aBordo = () => aj.cam === 2;
// espejo: lo que viene atrás, dibujado aparte y dado vuelta
let esPj = null, esN = 0; const camE = new THREE.PerspectiveCamera(34, 3.6, .4, 150); cam.layers.enable(1);
function espejo() {
  const si = aj.esp && !mira && (fase === 'corre' || fase === 'cuenta'); if (document.body.classList.contains('espejo') !== si) document.body.classList.toggle('espejo', si); if (!si) return null;
  if (!esPj) { const rt = new THREE.WebGLRenderTarget(576, 160, { type: THREE.HalfFloatType, samples: 2 }), g = new THREE.PlaneGeometry(2, 2), u = g.attributes.uv, e = new THREE.Scene(); for (let i = 0; i < 4; i++) u.setX(i, 1 - u.getX(i)); e.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: rt.texture, toneMapped: false, fog: false, depthTest: false }))); esPj = { rt, e, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2) }; esPj.cam.position.z = 1; }
  if (esN++ % 2 === 0) { // cuadro por medio, sin rehacer las sombras
    const s = Math.sin(c.yaw), k = Math.cos(c.yaw), v = mio.visible, Y = T.height(c.x - s * 12, c.z - k * 12); camE.position.set(c.x - s * .8, c.y + 1.75, c.z - k * .8); camE.lookAt(c.x - s * 12.8, (c.y + Y) / 2 + 1.1, c.z - k * 12.8);
    mio.visible = false; W.cielo.position.copy(camE.position); W.cielo.position.y -= 12; W.ver(camE.position, Math.min(150, DIST[aj.cal]) * vista); ren.shadowMap.autoUpdate = false; ren.setRenderTarget(esPj.rt); ren.render(esc, camE); ren.setRenderTarget(null); ren.shadowMap.autoUpdate = true; mio.visible = v;
  } return esPj;
}
function pintarEspejo(e) { const w = Math.min(430, innerWidth * .36), h = w / 3.6; if (e.w !== w) { e.w = w; document.body.style.setProperty('--ew', w + 'px'); document.body.style.setProperty('--eh', h + 'px'); } ren.autoClear = false; ren.setViewport((innerWidth - w) / 2, innerHeight - 8 - h, w, h); ren.render(e.e, e.cam); ren.setViewport(0, 0, innerWidth, innerHeight); ren.autoClear = true; }
// garaje: el auto se mira arrastrando (mouse o dedo), con la rueda o dos dedos se acerca, y con el stick derecho. Hasta que lo tocan, la cámara se mueve sola
const enGaraje = () => fase === 'menu' && !!document.querySelector('#modal:not([hidden]) .mods'), costado = matchMedia('(min-width:760px),(orientation:landscape)');
const orb = { libre: false, a: 0, e: 0, d: 0, va: 0, ve: 0, dedos: new Map() }, lim = (v, a, b) => Math.max(a, Math.min(b, v)), solo0 = () => .62 + Math.sin(performance.now() / 9000) * .28;
const tomar = () => { if (!orb.libre) Object.assign(orb, { libre: true, a: solo0(), e: .12, d: 6, va: 0, ve: 0 }); }, girar = (da, de) => { orb.a += da; orb.e = lim(orb.e + de, -.1, 1.45); }, acercar = k => { tomar(); orb.d = lim(orb.d * k, 3.6, 8); };
{ const m = $('modal'), D = orb.dedos, sep = () => { const [p, q] = [...D.values()]; return Math.hypot(p.x - q.x, p.y - q.y); };
  m.addEventListener('pointerdown', e => { if (e.target !== m || e.button || !enGaraje()) return; e.preventDefault(); document.activeElement?.blur(); m.setPointerCapture(e.pointerId); D.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp }); tomar(); orb.va = orb.ve = 0; m.classList.add('agarrado'); });
  m.addEventListener('pointermove', e => { const p = D.get(e.pointerId); if (!p) return; const antes = D.size === 2 ? sep() : 0, dx = e.clientX - p.x, dy = e.clientY - p.y, dt = Math.max(.004, (e.timeStamp - p.t) / 1000); p.x = e.clientX; p.y = e.clientY; p.t = e.timeStamp;
    if (antes) { acercar(antes / Math.max(20, sep())); return; } if (D.size > 1) return; const da = -dx * .0085, de = dy * .006; girar(da, de); orb.va = lim(da / dt, -5, 5); orb.ve = lim(de / dt, -3, 3); });
  const soltar = e => { const p = D.get(e.pointerId); if (!p) return; D.delete(e.pointerId); if (D.size || e.timeStamp - p.t > 60) orb.va = orb.ve = 0; if (!D.size) m.classList.remove('agarrado'); }; for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) m.addEventListener(t, soltar);
  m.addEventListener('wheel', e => { if (e.target !== m || !enGaraje()) return; e.preventDefault(); acercar(Math.exp(lim(e.deltaY * (e.deltaMode ? 30 : 1), -200, 200) * .0012)); }, { passive: false });
  m.addEventListener('dblclick', e => { if (e.target === m) orb.libre = false; }); }
function orbita(dt) {
  if (!enGaraje()) { orb.libre = false; orb.dedos.clear(); $('modal').classList.remove('agarrado'); return false; }
  for (const p of document.hasFocus() ? navigator.getGamepads?.() || [] : []) if (p?.mapping === 'standard') { const [x, y] = [p.axes[2], p.axes[3]].map(v => Math.abs(v) > .2 ? v : 0); if (x || y) { tomar(); orb.va = orb.ve = 0; girar(-x * dt * 2.6, y * dt * 1.6); } }
  if (orb.libre && !orb.dedos.size) { girar(orb.va * dt, orb.ve * dt); const f = Math.exp(-4 * dt); orb.va *= f; orb.ve *= f; } return orb.libre;
}
let lejosAnt = 0, camOk = false, cyaw = 0, sacudon = 0; const cp = new THREE.Vector3(), cl = new THREE.Vector3();
function mover(o, dt) {
  const s = Math.sin(o.yaw), k = Math.cos(o.yaw);
  if (orbita(dt)) { const a = o.yaw + orb.a, R = orb.d * Math.cos(orb.e), x = o.x + Math.sin(a) * R, z = o.z + Math.cos(a) * R; cam.position.set(x, Math.max(o.y + .75 + orb.d * Math.sin(orb.e), T.height(x, z) + .35), z); cam.lookAt(o.x, o.y + .75, o.z); if (cam.fov !== 48) { cam.fov = 48; cam.updateProjectionMatrix(); } return; }
  if (fase === 'menu') { const a = o.yaw + .62 + Math.sin(performance.now() / 9000) * .28; cam.position.set(o.x + Math.sin(a) * 5.9, 0, o.z + Math.cos(a) * 5.9); cam.position.y = Math.max(o.y + 1.45, T.height(cam.position.x, cam.position.z) + .7); cam.lookAt(o.x, o.y + .75, o.z); if (cam.fov !== 48) { cam.fov = 48; cam.updateProjectionMatrix(); } return; }
  if (!camOk) cyaw = o.yaw; const v = Math.abs(o.vf), mv = o.vx !== undefined && v > 6 && o.vf > 0 ? Math.atan2(o.vx, o.vz) : o.yaw; let ob = Math.atan2(Math.sin(mv - o.yaw), Math.cos(mv - o.yaw)) * .45 + o.yaw; let d = Math.atan2(Math.sin(ob - cyaw), Math.cos(ob - cyaw)); cyaw += d * (camOk ? 1 - Math.exp(-6.5 * dt) : 1);
  const fov = 62 + Math.min(18, v * .38); if (Math.abs(fov - cam.fov) > .05) { cam.fov += (fov - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix(); } const S = Math.sin(cyaw), C = Math.cos(cyaw);
  if (aBordo() && fase !== 'fin') { cam.position.set(o.x + s * .45, o.y + 1.42, o.z + k * .45); cl.set(o.x + s * 20, o.y + 1.1 - Math.sin(mio.userData.px || 0) * 14, o.z + k * 20); camOk = true; }
  else { const [D, H] = aj.cam === 1 ? [4.7, 1.95] : [6.4, 2.75]; cp.set(o.x - S * D, o.y + H, o.z - C * D); cp.y = Math.max(cp.y, T.height(cp.x, cp.z) + .9); const y = camOk ? cam.position.y + (cp.y - cam.position.y) * (1 - Math.exp(-9 * dt)) : cp.y; cam.position.set(cp.x, Math.max(y, T.height(cp.x, cp.z) + .5), cp.z); cl.set(o.x + S * 5, o.y + 1.05, o.z + C * 5); camOk = true; }
  if (sacudon > .003) { cam.position.x += (Math.random() - .5) * sacudon; cam.position.y += (Math.random() - .5) * sacudon; sacudon *= Math.exp(-7 * dt); } cam.lookAt(cl);
}
// ---------- HUD ----------
const ANG = [0, 175, 112, 82, 56, 36, 18];
function icono(n) {
  if (n.salto) return '<svg viewBox="0 0 88 88"><path d="M12 62Q44 22 76 62" fill="none" stroke="currentColor" stroke-width="8"/><path d="M44 12v18M36 22l8 9 8-9" fill="none" stroke="currentColor" stroke-width="6"/></svg>';
  const a = ANG[n.sev] * Math.PI / 180, r = 13 + n.sev * n.sev * 2.4, L = Math.min(r * a, 36), aa = n.sev === 1 ? a : L / r; let x = 0, y = 0, P = [[0, 24], [0, 0]]; for (let i = 1; i <= 10; i++) { const t = aa * i / 10; P.push([(1 - Math.cos(t)) * r, -Math.sin(t) * r]); } const f = [Math.sin(aa), -Math.cos(aa)], u = P.at(-1); if (n.sev > 1) P.push([u[0] + f[0] * 5, u[1] + f[1] * 5]); const e = P.at(-1), xs = P.map(p => p[0]), ys = P.map(p => p[1]), ox = 42 - (Math.min(...xs) + Math.max(...xs)) / 2 * n.dir, oy = 42 - (Math.min(...ys) + Math.max(...ys)) / 2; const pt = ([x, y]) => `${(x * n.dir + ox).toFixed(1)} ${(y + oy).toFixed(1)}`, w = 9, tip = [e[0] + f[0] * 12, e[1] + f[1] * 12];
  return `<svg viewBox="0 0 88 88"><path d="M${P.map(pt).join('L')}" fill="none" stroke="currentColor" stroke-width="8"/><path d="M${pt(tip)}L${pt([e[0] - f[1] * w, e[1] + f[0] * w])}L${pt([e[0] + f[1] * w, e[1] - f[0] * w])}Z" fill="currentColor"/></svg>`;
}
let notaV = ''; function notas() {
  const N = T.notes; while (notaI < N.length && c.idx > N[notaI].i + N[notaI].n * .7) notaI++; const V = []; for (let i = notaI; i < N.length && V.length < 2; i++) { const d = (N[i].i - c.idx) * DS; if (d < 40 + Math.max(0, c.vf) * 3.4) { V.push(N[i]); if (!N[i].dicha || N[i].dicha !== t0) { N[i].dicha = t0; if (!V[1] || true) A.decir(N[i].salto ? 'salto' : (N[i].dir > 0 ? 'd' : 'i') + N[i].sev); } } else break; }
  const k = V.map(n => n.i).join() + fase; if (k === notaV) return; notaV = k; $('notas').innerHTML = fase === 'fin' ? '' : V.map(n => `<div class="nota${!n.salto && n.sev <= 2 ? ' dura' : ''}">${icono(n)}${n.salto || n.sev === 1 ? '' : `<b>${n.sev}</b>`}</div>`).join('');
}
const fondo = document.createElement('canvas'); let mp = null; fondo.width = fondo.height = 360;
function dibujarMapa() { let a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (let i = 0; i < T.n; i++) { a = Math.min(a, -T.px[i]); b = Math.max(b, -T.px[i]); e = Math.min(e, -T.pz[i]); f = Math.max(f, -T.pz[i]); } const k = 320 / Math.max(b - a, f - e); mp = (x, z) => [180 + (-x - (a + b) / 2) * k, 180 + (-z - (e + f) / 2) * k]; const g = fondo.getContext('2d'); g.clearRect(0, 0, 360, 360); g.lineJoin = 'round'; for (const [w, s] of [[13, '#0c1c22'], [6, '#fff3dc']]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); for (let i = T.start; i <= T.finish; i += 2) g.lineTo(...mp(T.px[i], T.pz[i])); g.stroke(); } g.fillStyle = '#ff7a1a'; g.beginPath(); g.arc(...mp(T.px[T.finish], T.pz[T.finish]), 8, 0, 7); g.fill(); }
let th = 0; function hud(now) {
  $('reloj').textContent = fmt(mira ? simT : fin ? fin.ms : fase === 'cuenta' ? 0 : simT + vueltas * PENA); if (now - th < 90) return; th = now;
  if (T.L) $('vuelta').textContent = `Vuelta ${T.vuelta(c.prog)}/${T.st.vueltas}`; if (!mira) notas(); const v = Math.abs(c.vf), m = A.marcha(c.vf); $('vel').firstChild.textContent = Math.round(v * 3.6); $('marcha').textContent = c.vf < -.5 ? 'R' : m.g; $('rpm').firstChild.style.transform = `scaleX(${v < 1 && !inp.gas ? .12 : m.rpm})`; $('avance').firstChild.style.transform = `scaleX(${Math.max(0, Math.min(1, (c.prog - T.start) / (T.finish - T.start)))})`;
  const g = $('mapa').getContext('2d'); g.clearRect(0, 0, 360, 360); g.drawImage(fondo, 0, 0); const P = (x, z, col, r) => { g.fillStyle = col; g.strokeStyle = '#0c1c22'; g.lineWidth = 4; g.beginPath(); g.arc(...mp(x, z), r, 0, 7); g.fill(); g.stroke(); }; for (const o of otros.values()) P(o.x, o.z, hexa(parDe(o.col, o.a)[0]), 9); P(c.x, c.z, '#ff7a1a', 12);
  if (modo === 'carrera') { const L = [...(mira ? [] : [{ id, n: yo.n, a: yo.a, col: yo.c, prog: c.prog, ms: fin?.ms || 0, vf: c.vf }]), ...otros.values()].sort((a, b) => (a.ms || 1e12) - (b.ms || 1e12) || b.prog - a.prog), p = L[0], rap = rapida(marca.v); $('puestos').replaceChildren(...L.slice(0, 16).map((o, i) => el('li', { className: o.id === (mira ? mirado : id) ? 'yo' : '' }, String(i + 1), punto(o.col, o.a), el('span', { textContent: o.n }), ...signos(+rap === o.id && rap !== null ? marca.v[rap] : 0, o.id === id && !mira ? vueltas : marca.r[o.id]), el('small', { textContent: o.ms ? fmt(o.ms) : i && !p.ms ? `+${((p.prog - o.prog) * DS / Math.max(12, o.vf)).toFixed(1)}` : '' })))); if (cierre && fase !== 'menu') { const q = Math.ceil((cierre - now) / 1000); if (q > 0 && q <= 90 && !$('aviso').textContent) aviso(mira ? `Quedan ${q} s para llegar` : fase === 'fin' ? `Esperando a los demás · ${q} s · ◀ ▶ para mirar` : `Quedan ${q} s para llegar`, 950); } } else $('puestos').replaceChildren(...(fants.length ? fants.map(f => el('li', { className: f.mia ? 'fmio' : 'foro' }, el('span', { textContent: f.n }), el('small', { textContent: fmt(f.ms) }), ...(f.dif !== undefined && fase === 'corre' ? [el('small', { className: f.dif > 0 ? 'peor' : 'mejor', textContent: (f.dif > 0 ? '+' : '−') + (Math.abs(f.dif) / 1000).toFixed(1) })] : []))) : lee('mt.' + claveRec(T.st.id), 0) ? [el('li', {}, 'Tu mejor', el('small', { textContent: fmt(lee('mt.' + claveRec(T.st.id), 0)) }))] : []));
}
// ---------- replays ----------
const Re = crearRepro({ esc, cam, pista: () => T, apoyar, echar, mojar }), VEL = [.25, .5, 1, 2, 4]; let ocultaBarra = false;
async function pedirReplay(rid) { try { const r = await fetch('replays/' + rid); if (!r.ok) throw 0; const d = await r.json(); if (fase === 'menu') abrirReplay(d, rid); } catch { msj('', 'No se pudo abrir ese replay.'); } }
async function listaReplays() {
  let L = []; if (!SOLO) try { L = await (await fetch('replays/lista.json')).json(); } catch {} const vig = r => r.v === undefined || tramoPorId(r.tramo) && claveRec(r.tramo) === (String(r.tramo).startsWith('azar-') ? r.tramo : r.tramo + '@' + r.v);
  const mis = misReps(), F = [...[...locales, ...mis.filter(r => !locales.some(q => q.ts === r.ts))].map((r, i) => ({ ...resumen(r, ''), loc: r, g: mis.some(q => q.ts === r.ts) })), ...L].filter(vig).sort((a, b) => !!b.g - !!a.g || b.ts - a.ts); if (fase !== 'menu') return;
  modal(el('h3', { textContent: 'Replays' }), el('div', { id: 'lreps' }, ...(F.length ? F.map(r => el('button', { onclick: () => r.loc ? abrirReplay(r.loc) : pedirReplay(r.id) }, el('b', { textContent: (r.g ? '★ ' : '') + tramoPorId(r.tramo).nombre }), el('small', { textContent: new Date(r.ts).toLocaleString('es-AR', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) + (r.loc && r.autos.length < 2 ? ' · práctica' : ` · ${r.autos.length} autos`) }), el('span', { textContent: r.autos[0].ms ? `${r.autos[0].n} ${fmt(r.autos[0].ms)}` : 'Nadie llegó' }))) : [el('p', { className: 'vac', textContent: 'Todavía no hay ninguno. Corré una carrera y aparece acá.' })])), el('small', { textContent: 'Se borran los más viejos. Los que tienen ★ quedan guardados.' }), el('div', { className: 'fila' }, ...(archivos ? [boton('Abrir archivo', () => { const i = el('input', { type: 'file', accept: '.json,application/json' }); i.onchange = () => i.files[0] && traerReplay(i.files[0]); i.click(); })] : []), boton('Cerrar', cerrarModal)));
}
// guardar: las de la sala quedan en la PC que hace de servidor; las prácticas y el modo solo, en este navegador
let repAct = null; const misReps = () => lee('reps', []), GUARDA_MAX = 10, archivos = !SOLO || window.top === window;
async function abrirReplay(d, rid = '') { repAct = { d, rid, g: rid ? repsG.has(rid) : misReps().some(r => r.ts === d.ts) }; verReplay(d); if (rid && !HL) try { const L = await (await fetch('replays/lista.json')).json(); repsG.clear(); for (const r of L) if (r.g) repsG.add(r.id); if (repAct?.rid === rid) { repAct.g = repsG.has(rid); textoReplay(); } } catch {} }
const repsG = new Set();
function guardarReplay() {
  const r = repAct; if (!r) return; if (r.rid) { tx({ t: 'rep', id: r.rid, g: !r.g }); return; }
  const L = misReps(); if (r.g) guarda('reps', L.filter(x => x.ts !== r.d.ts)); else { if (L.length >= GUARDA_MAX) { aviso(`Ya guardaste ${GUARDA_MAX} en este navegador. Sacá alguno o descargalo.`); return; } guarda('reps', [r.d, ...L]); }
  const quedo = misReps().some(x => x.ts === r.d.ts); if (!r.g && !quedo) aviso('No entró en este navegador. Descargalo como archivo.'); else aviso(quedo ? 'Replay guardado en este navegador' : 'Ya no está guardado'); r.g = quedo; textoReplay();
}
function bajarReplay() { const r = repAct?.d; if (!r) return; const f = new Date(r.ts), dd = x => String(x).padStart(2, '0'), a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(r)], { type: 'application/json' })), download: `rally-${r.tramo}-${f.getFullYear()}${dd(f.getMonth() + 1)}${dd(f.getDate())}-${dd(f.getHours())}${dd(f.getMinutes())}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); aviso('Replay descargado'); }
async function traerReplay(f) { let r = null; try { if (f.size < 3e7) r = validar(JSON.parse(await f.text())); if (r && (!tramoPorId(r.tramo) || r.autos.some(a => a.a >= N_AUTOS || a.c >= N_COLORES || a.l >= N_LLANTAS))) r = null; } catch { r = null; } if (fase !== 'menu') return; if (!r) { msj('', 'Ese archivo no es un replay de esta versión del juego.'); return; } abrirReplay(r); }
function verReplay(d) { cerrarModal(); if (fase !== 'menu') return; A.iniciar(); cargar(d.tramo); borrarHuellas(); sacarOtros(); if (mio) mio.visible = false; modo = 'replay'; fase = 'replay'; Re.abrir(d); clavePrevia = ''; ocultaBarra = false; $('menu').hidden = true; $('hud').hidden = false; $('notas').innerHTML = ''; notaV = ''; $('aviso').textContent = ''; $('grande').replaceChildren(); document.body.classList.add('viendo'); $('rbar').hidden = false; $('rpos').max = Re.r.dur; document.activeElement?.blur(); textoReplay(); }
// mejores momentos: tres tomas de 5 segundos entre el final de la carrera y la sala
let HL = null, sinHL = false;
async function destacados(o, sigue) {
  const h = HL = { sigue, i: -1, L: null }; let d = o; if (typeof o === 'string') try { d = await Promise.race([fetch('replays/' + o).then(r => r.ok ? r.json() : null), new Promise(r => setTimeout(r, 4000))]); } catch { d = null; }
  if (HL !== h) return; let L = []; try { L = d ? momentos(d) : []; } catch (e) { console.warn(e); } if (!L.length) { HL = null; sigue(); return; }
  h.L = L; cerrarModal(); sacarOtros(); fase = 'menu'; abrirReplay(d); $('rbar').hidden = true; $('hl').hidden = false; document.body.classList.add('momentos'); tomaHL(0);
}
function tomaHL(i) { const c = HL.L[i]; HL.i = i; Re.r.foco = c.foco; Re.r.cam = c.cam; Re.r.pausa = false; Re.ir(c.t0); HL.fin = Math.min(Re.r.dur - 20, Re.r.t + TOMA); HL.reloj = performance.now(); $('hltxt').textContent = c.txt; $('hlpts').replaceChildren(...HL.L.map((_, k) => el('i', { className: k <= i ? 'on' : '' }))); $('hlcorte').style.animation = 'none'; void $('hlcorte').offsetWidth; $('hlcorte').style.animation = ''; }
function finDestacados() { const f = HL?.sigue; HL = null; cerrarReplay(true); if (f) f(); else alMenu(); }
$('hlsal').onclick = finDestacados;
function cerrarReplay(sin) { $('hl').hidden = true; document.body.classList.remove('momentos');  if (fase !== 'replay') return; Re.cerrar(); document.body.classList.remove('viendo', 'limpio'); $('rbar').hidden = true; if (mio) mio.visible = true; if (sin === true) { modo = 'carrera'; fase = 'fin'; } else alMenu(); }
function textoReplay() { const r = Re.r; if (!r) return; $('rplay').textContent = r.pausa ? 'Seguir' : 'Pausa'; $('rvel').textContent = r.vel + '×'; $('rcam').textContent = 'Cámara: ' + CAMARAS[r.cam]; $('rauto').textContent = r.autos[r.foco].n; $('rgua').textContent = repAct?.g ? '★ Guardado' : 'Guardar'; $('rgua').setAttribute('aria-pressed', !!repAct?.g); $('rgua').disabled = !!(repAct?.rid && repAct.g && S?.host !== id); $('rbaj').hidden = !archivos; for (const b of ['rant', 'rsig']) $(b).hidden = r.autos.length < 2; document.body.classList.toggle('limpio', ocultaBarra); }
const mandoRep = { play() { const r = Re.r; if (r.pausa && r.t >= r.dur) Re.ir(-1200); r.pausa = !r.pausa; }, vel(d) { const r = Re.r, i = VEL.indexOf(r.vel) + d; r.vel = VEL[d === 1 && i >= VEL.length ? 0 : Math.max(0, Math.min(VEL.length - 1, i))]; }, cam() { const r = Re.r; r.cam = (r.cam + 1) % CAMARAS.length; }, auto(d) { const r = Re.r; r.foco = (r.foco + d + r.autos.length) % r.autos.length; r.listo = false; }, salto(s) { const r = Re.r; Re.ir(r.t + s * 1000); if (r.pausa && r.t < r.dur) r.pausa = false; } };
const manda = (f, ...a) => () => { if (!Re.r) return; mandoRep[f](...a); textoReplay(); }; $('rplay').onclick = manda('play'); $('rvel').onclick = manda('vel', 1); $('rcam').onclick = manda('cam'); $('rant').onclick = manda('auto', -1); $('rsig').onclick = manda('auto', 1); $('rsal').onclick = cerrarReplay; $('rgua').onclick = guardarReplay; $('rbaj').onclick = bajarReplay; $('rpos').oninput = () => { if (Re.r) Re.ir(+$('rpos').value); };
function teclaReplay(e) { const f = { Space: ['play'], KeyC: ['cam'], ArrowRight: ['salto', 5], ArrowLeft: ['salto', -5], ArrowUp: ['auto', -1], ArrowDown: ['auto', 1], Period: ['vel', 1], Comma: ['vel', -1] }[e.code]; if (f) { e.preventDefault(); if (!e.repeat || f[0] === 'salto') manda(...f)(); } else if (e.code === 'KeyH' && !e.repeat) { ocultaBarra = !ocultaBarra; textoReplay(); } if (document.activeElement?.closest?.('#rbar')) document.activeElement.blur(); }
let thr = 0; function cuadroReplay(now, dt) {
  if (HL && (Re.r.t >= HL.fin || now - HL.reloj > TOMA + 1500)) { if (HL.i + 1 < HL.L.length) tomaHL(HL.i + 1); else { finDestacados(); return; } }
  const r = Re.r, antes = r.pausa, f = Re.cuadro(dt); if (antes !== r.pausa) textoReplay(); final(now, dt, f, f); A.motor(f.vf, f.gas, Math.abs(f.vl), !f.aire, T.T.sup === 'ASFALTO', !r.pausa && r.vel <= 1, r.autos[r.foco].a); if (now - thr < 90) return; thr = now; const t = Math.max(0, r.t);
  $('reloj').textContent = fmt(t); if (document.activeElement !== $('rpos')) $('rpos').value = r.t; const v = Math.abs(f.vf), m = A.marcha(f.vf); $('vel').firstChild.textContent = Math.round(v * 3.6); $('marcha').textContent = m.g; $('rpm').firstChild.style.transform = `scaleX(${v < 1 ? .12 : m.rpm})`; if (T.L) $('vuelta').textContent = `Vuelta ${T.vuelta(f.prog)}/${T.st.vueltas}`; $('avance').firstChild.style.transform = `scaleX(${Math.max(0, Math.min(1, (f.prog - T.start) / (T.finish - T.start)))})`;
  const g = $('mapa').getContext('2d'); g.clearRect(0, 0, 360, 360); g.drawImage(fondo, 0, 0); r.autos.forEach((a, i) => { g.fillStyle = hexa(parDe(a.c, a.a)[0]); g.strokeStyle = i === r.foco ? '#fff' : '#0c1c22'; g.lineWidth = 4; g.beginPath(); g.arc(...mp(a.o.x, a.o.z), i === r.foco ? 12 : 9, 0, 7); g.fill(); g.stroke(); });
  const L = r.autos.map((a, i) => ({ a, i, llego: a.ms && t >= a.ms - a.pen ? a.ms : 0 })).sort((p, q) => (p.llego || 1e12) - (q.llego || 1e12) || q.a.o.prog - p.a.o.prog), p = L[0]; $('puestos').replaceChildren(...L.map((x, i) => el('li', { className: x.i === r.foco ? 'yo' : '' }, String(i + 1), punto(x.a.c, x.a.a), el('span', { textContent: x.a.n }), el('small', { textContent: x.llego ? fmt(x.llego) : i && !p.llego ? `+${((p.a.o.prog - x.a.o.prog) * DS / Math.max(12, x.a.o.vf)).toFixed(1)}` : '' }))));
}
// ---------- bucle ----------
let ant = performance.now(), antV = ant, latidos = 0, sinAviso = 0, envio = 0, lentos = 0, cuadros = 0, tq = 0;
// un paso de carrera sin dibujar. Lo usa cada cuadro y, si el navegador deja de pedir cuadros, también el latido
function correr(now) { const d = Math.max(0, Math.min(.1, (now - ant) / 1000)); ant = Math.max(ant, now); entrada(); chupar(d); solo?.ver(c); const ex = simular(now); if (fase !== 'menu') { solo?.cuadro(now); remotos(d); } return ex; }
function posicion(now) { if (modo !== 'carrera' || now - envio <= 48) return; envio = now; const r = x => Math.round(x * 1000) / 1000; tx({ t: 'p', d: [r(c.x), r(c.y), r(c.z), r(c.yaw), r(c.vf), r(c.steer), r(c.w), r(c.prog), (inp.brake ? 1 : 0) | (c.suelo ? 0 : 2) | (fan ? 4 : 0), Math.round(simT)] }); }
// la imagen se puede congelar con la página viva: el auto sigue por su carril y los demás lo siguen viendo andar
setInterval(() => { const now = performance.now(); if (now - antV < 120 || document.hidden || !T || !c || mira || (fase !== 'corre' && fase !== 'fin') || (pausa && (SOLO || modo === 'practica'))) return; latidos++; correr(now); if (fase !== 'menu') posicion(now); }, 40);
function cuadro(now) {
  requestAnimationFrame(cuadro); if (fase === 'menu' && now - ant < 30) return; /* el menú va a 30 cuadros: no le saca placa a nadie */ const paro = now - antV, dt = Math.max(0, Math.min(.1, paro / 1000)); antV = now; if (fase === 'menu' || fase === 'replay' || mira) ant = now;
  if (paro > 250 && fase === 'corre' && !document.hidden && !SOLO && sinAviso++ < 60) tx({ t: 'tiron', ms: Math.round(paro), l: latidos }); latidos = 0; if (!T || !c) return; let ex = 0;
  navegar(now); pausaMirando();
  if (fase === 'replay') { cuadroReplay(now, dt); return; }
  if (mira) { cuadroMira(now, dt); return; }
  if (fase !== 'menu') { ex = correr(now); if (fase === 'menu') return; }
  const vis = { x: c.x + c.vx * ex, y: c.y + (c.suelo ? 0 : c.vy * ex), z: c.z + c.vz * ex, yaw: c.yaw + c.w * ex, vf: c.vf, vx: c.vx, vz: c.vz }; if (c.suelo) vis.y = T.height(vis.x, vis.z);
  const acel = fase === 'corre'; fantasma(mio, fan); apoyar(mio, vis.x, vis.y, vis.z, vis.yaw, dt, !c.suelo); animarAuto(mio, { vf: c.vf, steer: fase === 'menu' ? .5 : c.steer, w: c.w, brake: acel ? inp.brake : fase === 'fin', gas: acel ? inp.gas : 0 }, dt); mio.userData.cuerpo.visible = true;
  let foc = vis; if (fase === 'fin' && modo === 'carrera' && now - fin.t > 4000) { const L = [...otros.values()].filter(o => !o.ms && jugador(o.id)?.en); if (L.length) foc = L[((verA % L.length) + L.length) % L.length]; }
  mover(foc, dt); mio.visible = !(aBordo() && fase !== 'fin' && fase !== 'menu');
  if (fase !== 'menu') {
    mojar(c, dt, true); if (c.suelo) estela(c, dt);
    const asf = T.T.sup === 'ASFALTO' && !c.fuera, v = Math.abs(c.vf), sl = Math.abs(c.vl); if (c.suelo && (v > 6 || sl > 2)) { const q = (asf ? Math.max(0, sl - 3) * 5 : 14 + v * .7 + sl * 6) * dt; for (let i = 0; i < 3; i++) if (Math.random() < q / 3) { const l = Math.random() < .5 ? .75 : -.75; echar(c.x - Math.sin(c.yaw) * 1.6 + Math.cos(c.yaw) * l, c.y + .15, c.z - Math.cos(c.yaw) * 1.6 - Math.sin(c.yaw) * l, c.vx * .15, c.vz * .15, .34 + Math.min(.3, sl * .035)); } }
    A.motor(c.vf, pausa ? 0 : inp.gas, sl, c.suelo, asf, !(pausa && (SOLO || modo === 'practica')), yo.a, c.reb); vecino(c); if (fants.length) moverFants(dt); hud(now);
    posicion(now);
    if (gf && !fin && !mira && fase === 'corre') gf.muestra(id, simT, c.x, c.y, c.z, c.yaw, c.vf, c.steer, c.prog, (inp.brake ? 1 : 0) | (c.suelo ? 0 : 2) | (fan ? 4 : 0));
    if (modo === 'practica' && fase === 'corre' && !SOLO && now - envio > 95) { envio = now; const r = x => Math.round(x * 1000) / 1000; tx({ t: 'pp', d: [Math.round(simT), r(c.x), r(c.y), r(c.z), r(c.yaw), r(c.vf), r(c.steer), r(c.prog), (inp.brake ? 1 : 0) | (c.suelo ? 0 : 2) | (fan ? 4 : 0)] }); }
    if (grab && (!fin || simT < fin.ms - fin.pen + 3500)) grab.muestra(id, simT, c.x, c.y, c.z, c.yaw, c.vf, c.steer, c.prog, (inp.brake ? 1 : 0) | (c.suelo ? 0 : 2) | (fan ? 4 : 0)); if (grab) for (const o of otros.values()) if (o.p && now >= t0) grab.muestra(o.id, now - t0, o.p.x, o.p.y, o.p.z, o.p.yaw, o.p.vf, o.p.steer, o.p.prog, o.p.fl);
  }
  marcar(); final(now, dt, foc, vis);
}
// mirar la carrera sin correr: cámara detrás de un auto, con el reloj y los puestos de siempre
let mirado = ''; function cuadroMira(now, dt) {
  const meta = now - t0; if (meta < 0) { const n = Math.ceil(-meta / 1000); fase = 'cuenta'; if (n !== cb) { cb = n; if (n <= 3) { grande(n, '', 950); A.bip(440); } } } else if (fase === 'cuenta') { fase = 'fin'; if (cb >= 0) grande('¡YA!', '', 1000); } simT = Math.max(0, meta);
  remotos(dt); const T0 = [...otros.values()], en = T0.filter(o => !o.ms && jugador(o.id)?.en), L = en.length ? en : T0; mio.visible = false; const o = L[((verA % L.length) + L.length) % L.length]; if (!o) { final(now, dt, c, c); return; }
  if (mirado !== o.id) { mirado = o.id; camOk = false; } const t = `Mirando a ${o.n}${L.length > 1 ? ' · ◀ ▶ para cambiar' : ''}`; if ($('viendoa').textContent !== t) $('viendoa').textContent = t;
  c.x = o.x; c.y = o.y; c.z = o.z; c.yaw = o.yaw; c.vf = o.vf; c.prog = o.prog; c.idx = Math.round(o.prog); mover(o, dt); if (o.g.userData.tag) o.g.userData.tag.visible = false;
  A.motor(o.vf, o.fl & 1 ? 0 : 1, 0, !(o.fl & 2), T.T.sup === 'ASFALTO', true, jugador(o.id)?.a); vecino(o); hud(now); marcar(); final(now, dt, o, o);
}
// Dibuja todo una vez, aunque esté lejos o escondido, para que la placa lo tenga listo antes de largar: si no, cada cosa nueva que aparece en carrera traba el juego
let avisoLento = false, frio = false; const espiritu = [mFan, mOro].map(m => { const o = new THREE.Mesh(new THREE.BoxGeometry(.01, .01, .01), m); o.visible = false; o.receiveShadow = true; esc.add(o); return o; });
function calentar(ep) {
  frio = false; const F = [], V = [], ver = o => { if (!o.visible) { V.push(o); o.visible = true; } }; W.ver(cam.position, 1e6); espiritu.forEach(ver); for (const g of [mio, ...[...otros.values()].map(o => o.g), ...fants.map(f => f.g)]) g?.traverse(ver);
  esc.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; F.push(o); } }); ren.setViewport(0, 0, 8, 8); ren.render(esc, cam); ren.setViewport(0, 0, innerWidth, innerHeight);
  if (ep) { ren.shadowMap.autoUpdate = false; ren.setRenderTarget(ep.rt); ren.render(esc, camE); ren.setRenderTarget(null); ren.shadowMap.autoUpdate = true; esN = 0; espejo(); } for (const o of F) o.frustumCulled = true; for (const o of V) o.visible = false;
}
function final(now, dt, f, vis) {
  animarPolvo(dt); animarClima(dt, now); animarLluvia(dt, f); cam.getWorldDirection(mira3); moverSol(sol, dirSol, f, mira3.x, mira3.z);
  if (foco.intensity) { const s = Math.sin(vis.yaw), k = Math.cos(vis.yaw); foco.position.set(vis.x + s * 1.6, vis.y + 1.3, vis.z + k * 1.6); foco.target.position.set(vis.x + s * 22, vis.y - .3 - Math.sin(mio.userData.px || 0) * 18, vis.z + k * 22); }
  const gj = costado.matches && enGaraje(); if (gj) cam.setViewOffset(innerWidth, innerHeight, -innerWidth * .23, 0, innerWidth, innerHeight); else if (cam.view?.enabled) cam.clearViewOffset(); // en el garaje, el auto a la derecha
  W.cosas(dt); ren.info.autoReset = false; ren.info.reset(); const ep = espejo(); if (frio) calentar(ep); W.cielo.position.copy(cam.position); W.cielo.position.y -= 12; W.ver(cam.position, DIST[aj.cal] * vista); ren.render(esc, cam); if (ep) pintarEspejo(ep);
  // si la placa no llega, baja la resolución sola
  cuadros++; if (now - tq > 2000) { const fps = cuadros * 1000 / (now - tq); window.__fps = fps; tq = now; cuadros = 0; lentos = fps < 40 && !document.hidden && (fase === 'corre' || fase === 'replay') ? lentos + 1 : 0; if (lentos >= 2 && pr > .6) { pr = Math.max(.6, pr * .8); lentos = 0; tam(); } else if (lentos === 4 && aj.cal && !avisoLento) { avisoLento = true; aviso('Va lento: en Ajustes poné Gráficos en ' + (aj.cal > 1 ? 'Media' : 'Baja'), 5000); } }
}
if (BOT || Q.has('test')) window.__rr = { get e() { return { fase, modo, fan, mira, mirado, x: c?.x, z: c?.z, ven: [...otros.values()].map(o => !!o.g.userData.fan), vf: c?.vf, prog: c?.prog, fin: T?.finish, golpe: ultGolpe, otros: otros.size, caidas: T?.tirables.filter(p => p.caido).length, calls: ren.info.render.calls, tris: ren.info.render.triangles, geos: ren.info.memory.geometries, id, host: S?.host, host_: S?.host === id }; }, tx, Re, abrirReplay, T: () => T, otros, ren, esc, aj, ir(s) { reubicar(c, T, s); c.prog = s; } };
await Promise.race([Promise.all(['600', '800'].map(w => document.fonts.load(w + ' 20px "Saira Condensed"'))), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
calidad(); cargar(TRAMOS[0].id); ponerMio(T.pose(T.start - 4, 0)); $('carga').hidden = true; conectar(); if (yo.n) $('menu').hidden = false; else garaje(true); requestAnimationFrame(cuadro);
