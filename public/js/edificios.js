// Casas, torres, tanques, camionetas y carteles grandes de los mapas sin muro. Se sortean acá, con el trazado, para que estén en el mismo lugar en todas las PC y con cualquier calidad:
// el dibujo (world.js, hierro.js) y el choque (physics.js) salen de la misma lista. En los mapas con muro no hacen falta: no se llega a los edificios
// Forma de cada tipo, en metros antes de escalar: [r, x, z] = redondo; [medio ancho, z de atrás, z de adelante, 'caja'] = rectángulo. El frente mira a +z
import { hueco } from './track.js';
const caja = (a, b0, b1) => [a, b0, b1, 'caja'];
export const FORMAS = {
  casa: [caja(3.1, -2.4, 2.4)], molino: [[.85, 0, 0]], rollo: [[.85, 0, 0]], carpa: [caja(1.7, -1.7, 1.7)],
  camioneta: [caja(.95, -2.25, 2.25)], tanque: [caja(1.1, -1.1, 1.1)], cartelon: [caja(1.52, -.05, .42)], fogon: [],
  hogar0: [caja(2.75, -2.35, 2.35)], hogar1: [caja(2.25, -2.25, 2.25)], torre: [[2.8, 0, 0]], penon: [[8.8, 0, -3], [5.4, -6, -1], [4.8, 7, -2]],
  terraza: [caja(6.5, -1.5, 1.5), caja(5.2, -4.5, -1.5), caja(3.9, -7.5, -4.5)], bloque: [[1.15, 0, 0], [.85, 1.9, .4]],
  hongo: [[2.5, 0, 0]], entramada: [caja(2.9, -2.5, 2.5)], madriguera: [[3.2, 0, 0]], caseron: [caja(4.6, -3.6, 3.6)], fuente: [[2.9, 0, 0]], setota: [[.95, 0, 0]], cristal: [[4.2, 0, 0], [3, 8.5, 3], [2.6, -7.5, 4]], pozo: [[1.1, 0, 0]], // Bosque Bonete
  ...Object.fromEntries([14, 18, 12].map((w, v) => ['cuartel' + v, [caja(w / 2 + .15, -4.1, 4.7)]])), ...Object.fromEntries([8, 9, 8, 6.5, 6].map((w, v) => ['guerra' + v, [caja(w * .54, -w * .54, w * .54)]])),
};
const BAJOS = { camioneta: 2.2, rollo: 2, bloque: 2.8 }; // altura desde la que se pasa por arriba; el resto no se salta
const radio = (tipo, s) => Math.max(1, ...FORMAS[tipo].map(f => f[3] ? Math.hypot(f[0], Math.max(-f[1], f[2])) : Math.hypot(f[1], f[2]) + f[0])) * s, C = 8, clave = (a, b) => a * 65536 + b;
// t: el tramo ya armado · R: sorteo propio, así no cambia nada de lo demás
export function edificar(t, R, { HW }) {
  const { T, L, st, px, pz, hd, start, finish } = t, N = L || t.n, E = t.edificios = [], H = new Map(), q = {};
  t.edifCerca = (x, z) => H.get(clave(Math.floor(x / C), Math.floor(z / C)));
  t.enEdif = (x, z, m = 0) => !!t.edifCerca(x, z)?.some(f => { const e = hundido(f, x, z, m); return !!e; });
  if (t.muro) return;
  const punto = (i, l) => ({ x: px[i] - Math.cos(hd[i]) * l, z: pz[i] + Math.sin(hd[i]) * l }), lado = () => R() < .5 ? -1 : 1, mira = (i, p) => Math.atan2(px[i] - p.x, pz[i] - p.z);
  const pon = (tipo, i, p, rot, s, baja, sep = 3.5) => {
    const r = radio(tipo, s); if (E.some(o => Math.hypot(o.x - p.x, o.z - p.z) < o.r + r + sep) || t.gradas.some(g => Math.hypot(g.x + Math.sin(g.rot) * 2 - p.x, g.z + Math.cos(g.rot) * 2 - p.z) < 9 + r)) return false; // entre dos siempre pasa un auto: nadie queda trabado
    const e = { tipo, i, x: p.x, z: p.z, y: t.gridH(p.x, p.z) - baja, rot, s, r, alto: BAJOS[tipo] || 99 }; E.push(e); const sn = Math.sin(rot), cs = Math.cos(rot);
    for (const f of FORMAS[tipo]) {
      const g = f[3] ? { x: p.x, z: p.z, sn, cs, a: f[0] * s, b0: f[1] * s, b1: f[2] * s, e } : { x: p.x + (cs * f[1] + sn * f[2]) * s, z: p.z + (-sn * f[1] + cs * f[2]) * s, r: f[0] * s, e }, m = (f[3] ? Math.hypot(f[0], Math.max(-f[1], f[2])) * s : g.r) + 3;
      for (let b = Math.floor((g.z - m) / C); b <= Math.floor((g.z + m) / C); b++) for (let a = Math.floor((g.x - m) / C); a <= Math.floor((g.x + m) / C); a++) { const k = clave(a, b); if (!H.has(k)) H.set(k, []); H.get(k).push(g); }
    } return true;
  };
  // hasta n de un tipo, a entre a y b metros del camino y nunca a menos de min de ninguna parte
  const varios = (tipo, n, a, b, s, baja, rot = mira, min = 29, veces = 6) => { for (let k = 0, c = 0; k < n && c < n * veces; c++) { const i = 10 + (R() * (N - 20) | 0), p = punto(i, lado() * (a + R() * (b - a))); if (t.nearest(p.x, p.z, q).d >= min && pon(tipo, i, p, rot(i, p), s(), baja)) k++; } }, azar = (a, b) => () => a + R() * b, vuelta = () => R() * 6.28, casi = (i, p) => mira(i, p) + (R() - .5) * .6;
  if (T.bajos === 'hierro') {
    for (const [tipo, m, n, a, b] of [['cuartel', 3, 58, 33, 62], ['guerra', 5, 46, 32, 70]]) for (let k = 0, c = 0; k < n && c < n * 12; c++) {
      const i = R() * N | 0, s = lado(), p = punto(i, s * (Math.max(a, t.caida(i) === s ? 45 : 0) + R() * (b - a) * .7)); t.nearest(p.x, p.z, q); if (q.i < 0 || q.d > 70 || q.d < (t.caida(q.i) === Math.sign(q.lat) ? 43 : 31)) continue;
      if (pon(tipo + (R() * m | 0), i, p, mira(q.i, p), .9 + R() * .35, .4)) k++;
    }
    return;
  }
  if (T.bajos === 'bonete') {
    const Z = st.zonas, i1 = f => Math.round(f * N), va = (i, k) => ((i % N) + N) % N, cabe = (p, r, m = 3.2) => t.nearest(p.x, p.z, q).d > r + HW + m && !t.arcos.some(a => Math.hypot(a.x - p.x, a.z - p.z) < 17 + r), casa = ['entramada', 'hongo', 'entramada', 'madriguera', 'hongo'];
    // la plaza: fuente de un lado de la largada y caserón del otro
    for (const [tipo, d, l, s] of [['fuente', 9, HW + 9, 1], ['caseron', 12, HW + 12.5, -1], ['pozo', 24, HW + 7, 1]]) for (const k of [1, -1]) { const i = va(start + d), p = punto(i, l * s * k); if (cabe(p, radio(tipo, s)) && pon(tipo, i, p, mira(i, p), s, .1)) break; }
    // casas a los dos lados en el pueblo y en la aldea, con una segunda fila más atrás
    for (const [a, b] of [Z.pueblo, Z.aldea, ...(Z.llegada ? [Z.llegada] : [])]) for (const f of [0, 1]) for (const s of [-1, 1]) for (let j = i1(a) + (s > 0 ? 1 : 3); j < i1(b); j += f ? 5 : 4) { const i = va(j), tipo = casa[R() * 5 | 0], e = .9 + R() * .22, r = radio(tipo, e), p = punto(i, s * (HW + r + (f ? 13 : 3.6) + R() * (f ? 9 : 1.6))); if (cabe(p, r, f ? 9 : 3.2) && pon(tipo, i, p, mira(i, p) + (R() - .5) * .3, e, .12)) E.at(-1).v = R() * 3 | 0; }
    // casitas sueltas por el bosque
    for (let k = 0, c = 0; k < 16 && c < 200; c++) { const i = R() * N | 0, tipo = casa[R() * 5 | 0], e = .85 + R() * .25, r = radio(tipo, e), p = punto(i, lado() * (HW + r + 6 + R() * 16)); if (cabe(p, r, 5) && pon(tipo, i, p, mira(i, p) + (R() - .5) * .6, e, .12)) { E.at(-1).v = R() * 3 | 0; k++; } }
    // setas gigantes: apretadas en su zona, y algunas en el resto. Las del borde tapan el camino con el sombrero
    for (let i = 4; i < N - 2; i += 2) { const f = i / N, den = f > Z.setas[0] && f < Z.setas[1]; if (!den && R() > .2) continue; for (const s of [-1, 1]) if (R() < (den ? .62 : .5)) { const e = den ? 1 + R() * .9 : .8 + R() * .7, cerca = R() < .45, p = punto(i, s * (HW + .95 * e + (cerca ? 4.6 : 9) + R() * (cerca ? 1.5 : 18))); if (cabe(p, .95 * e, 4) && pon('setota', i, p, vuelta(), e, .3)) E.at(-1).v = R() * 3 | 0; } }
    // torres de cristal: en el hueco más grande del medio, a la vista desde casi toda la vuelta
    const m = hueco(t, t.g, N, 4);
    if (m.d > 28) { for (let k = E.length - 1; k >= 0; k--) if (Math.hypot(E[k].x - m.x, E[k].z - m.z) < 16) m.d = 0; if (m.d) pon('cristal', 0, m, mira(start, m), 1, .5); }
    return;
  }
  if (T.bajos) return;
  // paradas al costado, lo más cerca que hay: camioneta de los que miran, tanque de agua, fogón con carpa y cartelón de ruta
  for (const b of L ? [start] : [start, finish]) for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const i = Math.min(t.n - 1, b + 1 + k * 3), p = punto(i, s * (HW + 10.5)); if (t.nearest(p.x, p.z, q).d > HW + 8 && pon('carpa', i, p, hd[i], 1, 0)) E.at(-1).v = k; }
  for (let i = 26; i < N - 20; i += 20 + (R() * 16 | 0)) {
    const s = lado(), g = R(), p = punto(i, s * (17 + R() * 9)); p.x += (R() - .5) * 2; p.z += (R() - .5) * 2; if (t.nearest(p.x, p.z, q).d < 15) continue; const m = mira(i, p);
    if (g < .36 ? pon('camioneta', i, p, m + (R() - .5) * 2.4, 1, .04) : g < .5 ? pon('tanque', i, p, vuelta(), 1, .04) : g < .74 ? pon('fogon', i, p, m + 1.6, 1, .04) : pon('cartelon', i, p, hd[i] + (s > 0 ? -1 : 1) * .75, 2.6, .04)) { E.at(-1).v = R() * 24 | 0; E.at(-1).lado = s; }
  }
  if (T.cantera) { const s = azar(.92, .25); for (const [tipo, n, a, b, h] of [['penon', 11, 44, 60, 2], ['terraza', 24, 30, 40, .4], ['torre', 16, 30, 46, .5], ['hogar0', 34, 29, 42, .2], ['hogar1', 28, 29, 46, .2], ['bloque', 40, 29, 34, .1]]) varios(tipo, n, a, b, s, h, mira, 29, 8); }
  else { varios('casa', 16, 30, 48, azar(.92, .16), .05, casi); E.filter(e => e.tipo === 'casa').forEach((e, k) => e.v = k % 2); }
  if (!T.arido || T.llamas) varios('molino', 6, 30, 50, azar(1.06, .18), .05, casi);
  if (!T.arido && !T.llamas) varios('rollo', 26, 29, 46, azar(1.1, .19), .05, vuelta);
}
// si un círculo de radio m en (x, z) toca la forma: hacia dónde sale y cuánto [nx, nz, metros]; si no, null
export function hundido(f, x, z, m) {
  const dx = x - f.x, dz = z - f.z; if (f.r) { const d = Math.hypot(dx, dz), h = f.r + m - d; return h <= 0 ? null : d < 1e-4 ? [1, 0, h] : [dx / d, dz / d, h]; }
  const a = dx * f.cs - dz * f.sn, b = dx * f.sn + dz * f.cs, ca = Math.max(-f.a, Math.min(f.a, a)), cb = Math.max(f.b0, Math.min(f.b1, b)), ea = a - ca, eb = b - cb, d = Math.hypot(ea, eb); let na, nb, h;
  if (d > 0) { h = m - d; if (h <= 0) return null; na = ea / d; nb = eb / d; } // afuera de la caja: contra una cara o una esquina
  else { const l = f.a - Math.abs(a), p0 = b - f.b0, p1 = f.b1 - b, k = Math.min(l, p0, p1); h = k + m; na = k === l ? Math.sign(a) || 1 : 0; nb = k === l ? 0 : k === p0 ? -1 : 1; }
  return [na * f.cs + nb * f.sn, -na * f.sn + nb * f.cs, h];
}
