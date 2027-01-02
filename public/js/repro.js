// Reproductor: mueve los autos grabados y maneja las cámaras
import * as THREE from '../lib/three.module.js';
import { decodificar, leer } from './replay.js';
import { crearAuto, animarAuto, fantasma } from './car.js';
import { DS, HW } from './track.js';
export const CAMARAS = ['TV', 'Detrás', 'A bordo', 'Rueda', 'Helicóptero'];
export function crearRepro({ restos, esc, cam, pista, apoyar, echar, mojar }) {
  let R = null; const mira = new THREE.Vector3(), cl = v => Math.max(0, Math.min(1, v));
  // puestos de cámara al costado del camino: se prueban varios lugares y queda el que menos cosas tiene adelante
  const PASO = 32; function puesto(q) {
    if (R.tv.has(q)) return R.tv.get(q); const T = pista(), base = Math.max(6, Math.min(T.n - 6, T.start + 8 + q * PASO)); let mejor = null, pts = 1e9; const alt = [2.2, 4.5, 8], lej = [HW + 4, HW + 8, HW + 14];
    for (const di of [0, 6, -6]) for (const s of q % 2 ? [1, -1] : [-1, 1]) for (const d of lej) { const i = Math.max(0, Math.min(T.n - 1, base + di)), x = T.px[i] - Math.cos(T.hd[i]) * d * s, z = T.pz[i] + Math.sin(T.hd[i]) * d * s, y0 = T.height(x, z); if (T.nearest(x, z, {}).d < HW + 2.5 || T.tapa?.(x, z)) continue;
      for (const h of alt) { const y = y0 + h; let mal = h * .12 + d * .05 + Math.abs(di) * .05 + (h < 4 && T.notes.some(n => !n.salto && n.sev <= 3 && i > n.i - 10 && i < n.i + n.n + 10 && s === -n.dir) ? 3 : 0); for (let j = -20; j <= 16 && mal < pts; j += 4) { const n = Math.max(0, Math.min(T.n - 1, i + j)), a = T.px[n], b = T.pz[n], c = T.py[n] + 1; for (let k = 1; k < 7; k++) { const f = k / 7, X = x + (a - x) * f, Z = z + (b - z) * f, Y = y + (c - y) * f; if (T.gridH(X, Z) > Y - .25 || T.tapa?.(X, Z)) mal += 1.2; T.solidos(X, Z, p => { const r = p.kind === 'roca' ? 1.2 : 2.1; if ((p.x - X) ** 2 + (p.z - Z) ** 2 < r * r * p.s && Y < p.y + 9 * p.s) mal += k === 1 ? 1.5 : .45; }); } } if (mal < pts) { pts = mal; mejor = { i, x, y, z }; } } }
    mejor ||= { i: base, x: T.px[base], y: T.py[base] + 6, z: T.pz[base] }; R.tv.set(q, mejor); return mejor;
  }
  const api = {
    get r() { return R; },
    abrir(dat) {
      api.cerrar(); const autos = dat.autos.map((a, i) => { const s = decodificar(a.d), g = crearAuto(a.a, a.c, a.n, a.num || i + 1, dat.autos.length < 5, a.l); g.rotation.order = 'YXZ'; if (g.userData.tag) g.userData.tag.visible = false; esc.add(g); return { n: a.n, c: a.c, ms: a.ms, pen: a.pen || 0, s, g, o: { k: 0 } }; }), fin = Math.max(...autos.map(a => Math.min(a.s.t[a.s.n - 1], a.ms ? a.ms - a.pen + 3500 : 1e12)));
      R = { dat, autos, t: -1200, dur: fin, vel: 1, pausa: false, foco: 0, cam: 0, tv: new Map(), corte: -1, giro: 0, cy: 0, listo: false }; return R;
    },
    cerrar() { if (!R) return; restos.limpiar(); for (const a of R.autos) { esc.remove(a.g); a.g.liberar(); } R = null; },
    ir(t) { R.t = Math.max(-1200, Math.min(R.dur, t)); R.listo = false; },
    cuadro(dt) { // devuelve el auto enfocado
      const T = pista(), ade = R.pausa ? 0 : dt * R.vel; const t0 = R.ta ?? 1e9; R.t = Math.min(R.dur, R.t + ade * 1000); if (R.t < t0 - 60) T.reponer(); R.ta = R.t; if (R.t >= R.dur) R.pausa = true;
      for (const a of R.autos) {
        const o = leer(a.s, Math.max(0, R.t), a.o.k, a.o), gy = T.height(o.x, o.z), aire = !!(o.fl & 2), y = aire ? Math.max(gy, o.y) : gy, quieto = R.t < 0 || R.t >= R.dur; if (quieto) o.vf = 0; o.py = o.py === undefined || !R.listo || Math.abs(o.py - y) > 3 ? y : aire ? y : o.py + (y - o.py) * Math.min(1, ade * 25 + (R.pausa ? 1 : 0));
        fantasma(a.g, o.fl & 4); apoyar(a.g, o.x, o.py, o.z, o.yaw, R.listo ? ade : 1, aire); animarAuto(a.g, { vf: o.vf, steer: o.steer, w: o.w, brake: o.fl & 1, gas: o.gas }, ade); restos.ver(a.g, o.fl >> 3 & 255, { x: o.x, y: o.py, z: o.z, yaw: o.yaw, vf: o.vf, aire }, ade, R.listo && ade > 0);
        if (ade && !aire && R.t > 0) { const d = a.bx === undefined ? 0 : Math.hypot(o.x - a.bx, o.z - a.bz), N = d > 20 ? 1 : Math.max(1, Math.ceil(d / 1.2)); for (let i = N - 1; i >= 0; i--) { const k = d > 20 ? 0 : i / N; T.tumbar(o.x + ((a.bx ?? o.x) - o.x) * k, o.z + ((a.bz ?? o.z) - o.z) * k, o.yaw, Math.sin(o.yaw) * o.vf, Math.cos(o.yaw) * o.vf); } a.bx = o.x; a.bz = o.z; } else a.bx = a.bz = undefined;
        if (ade && !aire) mojar(o, ade, a === R.autos[R.foco] && R.vel === 1);
        const D = cam.position.distanceTo(a.g.position); if (ade && !aire && D < 110 && Math.abs(o.vf) > 6 && Math.random() < ade * (T.T.sup === 'ASFALTO' ? (Math.abs(o.vl) > 3 ? 20 : 0) : 22 + Math.abs(o.vl) * 4)) { const l = Math.random() < .5 ? .75 : -.75; echar(o.x - Math.sin(o.yaw) * 1.7 + Math.cos(o.yaw) * l, o.py + .15, o.z - Math.cos(o.yaw) * 1.7 - Math.sin(o.yaw) * l, 0, 0, .5); }
      }
      const F = R.autos[R.foco], o = F.o, s = Math.sin(o.yaw), k = Math.cos(o.yaw), x = o.x, y = o.py, z = o.z; let fov = 58, m = CAMARAS[R.cam]; F.g.visible = true; F.g.userData.cuerpo.visible = true;
      if (!R.listo) R.cy = o.yaw; { const d = Math.atan2(Math.sin(o.yaw - R.cy), Math.cos(o.yaw - R.cy)); R.cy += d * (1 - Math.exp(-6 * ade)); }
      if (m === 'TV') { const q = Math.max(0, Math.ceil((o.prog - T.start - 8 - 13) / PASO)), p = puesto(q); cam.position.set(p.x, p.y, p.z); mira.set(x, y + .7, z); const D = cam.position.distanceTo(mira); fov = Math.max(9, Math.min(56, 2 * Math.atan(5.2 / D) * 57.3)); if (R.corte !== q) { R.corte = q; if (!R.pausa) setTimeout(() => { if (R) puesto(q + 1); }, 60); } }
      else if (m === 'Detrás') { const S = Math.sin(R.cy), C = Math.cos(R.cy); cam.position.set(x - S * 6, 0, z - C * 6); cam.position.y = Math.max(y + 2.3, T.height(cam.position.x, cam.position.z) + .8); mira.set(x + S * 5, y + 1, z + C * 5); }
      else if (m === 'A bordo') { cam.position.set(x + s * .45, y + 1.42, z + k * .45); mira.set(x + s * 20, y + 1.1 - Math.sin(F.g.userData.px || 0) * 14, z + k * 20); F.g.visible = false; fov = 68; }
      else if (m === 'Rueda') { const l = 1.95; cam.position.set(x - s * 3.5 + k * l, 0, z - k * 3.5 - s * l); cam.position.y = Math.max(y + .62, T.height(cam.position.x, cam.position.z) + .3); mira.set(x + s * 5 + k * .5, y + .65, z + k * 5 - s * .5); fov = 62; }
      else { R.giro += ade * .12; const a = R.cy + 2.5 + Math.sin(R.giro) * .7; cam.position.set(x + Math.sin(a) * 21, 0, z + Math.cos(a) * 21); cam.position.y = Math.max(y + 15, T.height(cam.position.x, cam.position.z) + 9); mira.set(x, y, z); fov = 40; }
      if (Math.abs(cam.fov - fov) > .05) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.lookAt(mira);
      for (const a of R.autos) if (a.g.userData.tag) { const D = cam.position.distanceTo(a.g.position), e = Math.max(1, D / 16) * cam.fov / 58; a.g.userData.tag.visible = D < 190 && a !== F; a.g.userData.tag.scale.set(2.6 * e, .57 * e, 1); } R.listo = true;
      return { x, y, z, yaw: o.yaw, vf: R.pausa ? 0 : o.vf, vl: o.vl, prog: o.prog, gas: o.gas, aire: !!(o.fl & 2), col: F.c, n: F.n };
    },
  };
  return api;
}
