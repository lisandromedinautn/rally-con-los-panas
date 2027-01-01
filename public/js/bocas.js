// Entrada y salida de los puentes: un umbral de lado a lado que tapa la unión entre la tierra y el tablero, y un pilar en cada punta, donde el muro se une con la baranda
import * as THREE from '../lib/three.module.js';
import { unir, M, caja, cil, bola } from './geo.js';
import { HW } from './track.js';
// corre: dónde empieza a dibujarse el tablero de cada región, en puntos del camino. asfalto: el umbral va solo a los costados y el camino pasa liso
// (Mil Cerezos dibuja los suyos en cerezos.js)
const ESTILO = {
  true: { asfalto: true, corre: 0, piso: 0x55584e, pilar: [caja(1, 4.2, 1, 0, -.5, 0, 0x4a4d45), caja(1.2, .2, 1.2, 0, 1.65, 0, 0x7a4326), caja(1.1, .22, 1.1, 0, .5, 0, 0x7a4326), ...[-1, 1].flatMap(a => [-1, 1].map(b => bola(.09, a * .38, 1.8, b * .38, 0x2b2e2c, 1, 0)))] },
  aurea: { asfalto: true, corre: 0, piso: 0xcdbb95, pilar: [caja(1.15, 4.4, 1.15, 0, -.6, 0, 0xd9caa6), caja(1.4, .22, 1.4, 0, 1.7, 0, 0xb8862f), caja(1.25, .14, 1.25, 0, .3, 0, 0xb8862f), cil(.3, .42, .3, 8, 0, 1.95, 0, 0xd9caa6), bola(.34, 0, 2.35, 0, 0xe3b75a, 1, 1)] },
  turbio: { corre: .5, piso: 0x556a60, pilar: [caja(1, 4, 1, 0, -.6, 0, 0x40544e), caja(1.25, .2, 1.25, 0, 1.5, 0, 0x556a60), cil(.26, .32, .6, 8, 0, 1.85, 0, 0x3b2e27), cil(.36, .36, .14, 8, 0, 2.2, 0, 0x241e1b), ...[.9, .6].map(y => caja(1.08, .09, 1.08, 0, y, 0, 0xa08a5c))] },
};
export function bocas({ T, add, mat, trozos, R }) {
  const e = ESTILO[T.T.bajos], W = T.muro; if (!e || !T.st.puentes) return; const ultimo = T.n - 1, girada = (m, L) => L.map(p => ({ ...p, m: m.clone().multiply(p.m) }));
  for (let i = 0; i < ultimo; i++) { const a = T.puente(i) > 0, b = T.puente(i + 1) > 0; if (a === b) continue; const en = b ? i + e.corre : i + 1, k = Math.floor(en), f = en - k, L = [];
    const lado = l => { const p = T.pose(k, l), q = T.pose(Math.min(ultimo, k + 1), l); return [p.x + (q.x - p.x) * f, p.y + (q.y - p.y) * f, p.z + (q.z - p.z) * f]; }, [x, y, z] = lado(0), yaw = T.pose(k, 0).yaw, j = Math.min(ultimo, k + 1), cae = Math.atan2(T.py[j] - T.py[j - 1], 3);
    L.push(...girada(M(x, y, z, 1, 1, 1, 0, yaw).multiply(M(0, 0, 0, 1, 1, 1, -cae)), e.asfalto ? [-1, 1].map(s => caja(W - HW + .1, 1.4, 1.1, s * (W + HW - .1) / 2, -.65, 0, e.piso)) : [caja(W * 2 + .2, 1.4, 1.1, 0, -.65, 0, e.piso)]));
    for (const s of [-1, 1]) { const [px, py, pz] = lado(s * (W + .42)); if (T.nearest(px, pz, {}).d > W - .7) L.push(...girada(M(px, py, pz, 1, 1, 1, 0, yaw), e.pilar)); } // sin pilar donde otro tramo del camino pasa pegado
    trozos.push(add(unir(L, .03, R, .1), mat, true)); }
}
