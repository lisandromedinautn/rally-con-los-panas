// Elige los mejores momentos de una carrera grabada: 5 tomas de 5 segundos
import { decodificar } from './replay.js';
export const TOMA = 5000, CIERRE = 1000; // CIERRE: diferencia máxima, en milisegundos, para que una llegada entre en los momentos
// 0 TV, 1 detrás, 2 a bordo, 3 rueda, 4 helicóptero
const PLANOS = [[/^Gana | llega /, [0, 4]], [/^Largada/, [4, 0, 3, 1]], [/ vuela /, [0, 4, 3, 1]], [/ de costado/, [4, 0, 3, 1]], [/^Palo /, [0, 4, 1]], [/ pasa a /, [1, 4, 0, 3]], [/ persigue /, [2, 1, 4, 3]], [/./, [3, 2, 0, 1, 4]]];
export function momentos(dat, cuantas = 5) {
  const A = dat.autos.map((a, i) => ({ ...a, i, s: decodificar(a.d) })), C = [], mete = (t, foco, pts, txt, cam) => C.push({ t0: Math.max(0, t), foco, pts, txt, cam });
  for (const a of A) {
    const s = a.s, tope = a.ms - (a.pen || 0) || s.t[s.n - 1]; const rap = [0, 0, 0]; let der = 0, sal = -1; // rap: lo más rápido de cada tercio de la carrera
    for (let k = 3; k < s.n - 3 && s.t[k] < tope; k++) {
      const v = Math.abs(s.vf[k]), dt = (s.t[k + 1] - s.t[k]) / 1000, dx = s.x[k + 1] - s.x[k], dz = s.z[k + 1] - s.z[k], corte = Math.hypot(dx, dz) / dt > 85; const ter = Math.min(2, s.t[k] / tope * 3 | 0); if (v > Math.abs(s.vf[rap[ter]])) rap[ter] = k;
      if (s.fl[k] & 2) { if (sal < 0) sal = k; } else if (sal >= 0) { const T = (s.t[k] - s.t[sal]) / 1000, m = Math.hypot(s.x[k] - s.x[sal], s.z[k] - s.z[sal]); if (T > .45 && m < 120) mete(s.t[sal] - 1900, a.i, 2.5 + T * 3, `${a.n} vuela ${Math.round(m)} metros`, 0); sal = -1; }
      if (!corte && v > 9) { const g = Math.atan2(dx, dz) - s.yaw[k], ang = Math.abs(Math.atan2(Math.sin(g), Math.cos(g))); if (ang > .32 && ang < 1.7) { der += dt; if (der > .7) { mete(s.t[k] - 2300, a.i, 2 + der * 2 + ang, `${a.n} de costado`, 4); der = 0; k += 25; } } else der = 0; } else der = 0;
      if (!corte && v > 13 && Math.abs(s.vf[k + 3]) < v - 9 && s.t[k + 3] - s.t[k] < 500) { mete(s.t[k] - 2600, a.i, 5 + (v - Math.abs(s.vf[k + 3])) * .12, `Palo de ${a.n}`, 0); k += 30; }
    }
    for (const k of rap) if (k) mete(s.t[k] - 2500, a.i, 1 + Math.abs(s.vf[k]) / 60, `${a.n} a ${Math.round(Math.abs(s.vf[k]) * 3.6)} km/h`, 3);
  }
  // adelantamientos: b venía adelante y a queda adelante, los dos cerca y andando
  const en = (s, t) => { let a = 0, b = s.n - 1; while (b - a > 1) { const m = a + b >> 1; s.t[m] <= t ? a = m : b = m; } return a; };
  for (const a of A) for (const b of A) if (a !== b) { const fin = Math.min(a.ms - (a.pen || 0) || a.s.t[a.s.n - 1], b.ms - (b.pen || 0) || b.s.t[b.s.n - 1]); let ult = -1e9; for (let t = 5000; t < fin - 900; t += 200) { const i = en(a.s, t - 800), j = en(b.s, t - 800), k = en(a.s, t + 800), l = en(b.s, t + 800), d0 = a.s.prog[i] - b.s.prog[j], d1 = a.s.prog[k] - b.s.prog[l]; if (d0 < -.8 && d0 > -14 && d1 > .8 && d1 < 14 && a.s.vf[k] > 7 && t - ult > 4000) { ult = t; mete(t - 2700, a.i, 6 + Math.min(2, b.s.vf[l] / 15), `${a.n} pasa a ${b.n}`, 1); } } }
  // relleno para carreras tranquilas: la largada y las persecuciones de más de tres segundos
  if (A.length > 1) mete(0, A[0].i, 1.2, 'Largada', 4);
  for (const a of A) for (const b of A) if (a !== b) { const fin = Math.min(...[a, b].map(q => q.ms - (q.pen || 0) || q.s.t[q.s.n - 1])); let des = -1; for (let t = 4000; t < fin; t += 250) { const i = en(a.s, t), d = b.s.prog[en(b.s, t)] - a.s.prog[i]; if (d < 1.5 || d > 4.5 || a.s.vf[i] < 12) { des = -1; continue; } if (des < 0) des = t; if (t - des >= 3000) { mete(des - 1000, a.i, 2.4, `${a.n} persigue a ${b.n}`, 1); des = -1; t += 12000; } } }
  // llegadas: solo las apretadas. La de los dos primeros entra siempre; las de los otros puestos compiten con el resto
  const S = [], L = A.filter(a => a.ms).sort((a, b) => a.ms - b.ms), cruce = a => a.ms - (a.pen || 0);
  for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], dif = b.ms - a.ms, pista = cruce(b) - cruce(a); if (dif > CIERRE || pista < 0 || pista > CIERRE) continue; // con penalizaciones de por medio, en la pista no llegaron juntos
    const t = Math.max(0, cruce(a) - 3400), seg = (dif / 1000).toFixed(dif < 100 ? 3 : 2).replace('.', ','); if (i === 1) S.push({ t0: t, foco: a.i, pts: 0, txt: `Gana ${a.n} por ${seg} s`, cam: 0 }); else mete(t, a.i, 5 + (1 - dif / CIERRE) * 4, `${a.n} llega ${i}º por ${seg} s`, 0); }
  if (!S.length && L.length) { const x = cruce(L[0]); for (let i = C.length; i--;) if (C[i].t0 < x + 500 && C[i].t0 + TOMA > x && !/ llega /.test(C[i].txt)) C.splice(i, 1); } // si ganó cómodo, su llegada tampoco se cuela en otra toma
  const tipos = new Map(), clase = c => c.txt.replace(c.foco >= 0 ? A[c.foco].n : '', '').split(' ').filter(Boolean)[0];
  while (S.length < cuantas) { let m = null, mp = -1e9; for (const c of C) { if (S.some(x => Math.abs(x.t0 - c.t0) < TOMA)) continue; const p = c.pts - (tipos.get(clase(c)) || 0) * 2.5 - (S.some(x => x.foco === c.foco) ? .8 : 0); if (p > mp) { mp = p; m = c; } } if (!m) break; tipos.set(clase(m), (tipos.get(clase(m)) || 0) + 1); S.push(m); }
  // si no alcanza (el que corre solo, por ejemplo), se completa con lo más rápido de los huecos que quedaron
  while (S.length < cuantas) { let m = null; for (const a of A) { const s = a.s, tope = (a.ms ? cruce(a) : s.t[s.n - 1]) - TOMA - 500; for (let k = 0; k < s.n && s.t[k] <= tope; k += 5) { if (S.some(x => Math.abs(x.t0 - s.t[k]) < TOMA)) continue; const q = en(s, s.t[k] + 2500), v = Math.abs(s.vf[q]); if (!m || v > m.v) m = { v, t0: s.t[k], foco: a.i, pts: 0, txt: s.t[k] < 1000 ? 'Largada' : `${a.n} a ${Math.round(v * 3.6)} km/h`, cam: [3, 0, 4, 1][S.length % 4] }; } } if (!m) break; S.push(m); }
  // cámaras: cada tipo de toma tiene las que le sirven; no se repite la anterior, se reparten y cambian de una carrera a otra
  S.sort((a, b) => a.t0 - b.t0); const usos = [0, 0, 0, 0, 0]; let az = (dat.ts || 1) % 2147483646 + 1, ant = -1; const al = () => (az = az * 48271 % 2147483647) / 2147483647; al();
  for (const c of S) { let m = 0, mp = 1e9; for (const [i, k] of (PLANOS.find(([r]) => r.test(c.txt)) || PLANOS.at(-1))[1].entries()) { const p = usos[k] * 4 + (k === ant ? 50 : 0) + i * .5 + al() * 2.5; if (p < mp) { mp = p; m = k; } } c.cam = ant = m; usos[m]++; }
  return S;
}
