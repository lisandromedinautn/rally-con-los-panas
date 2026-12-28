// Elige los mejores momentos de una carrera grabada: 3 tomas de 5 segundos
import { decodificar } from './replay.js';
export const TOMA = 5000;
export function momentos(dat, cuantas = 3) {
  const A = dat.autos.map((a, i) => ({ ...a, i, s: decodificar(a.d) })), C = [], mete = (t, foco, pts, txt, cam) => C.push({ t0: Math.max(0, t), foco, pts, txt, cam });
  for (const a of A) {
    const s = a.s, tope = a.ms - (a.pen || 0) || s.t[s.n - 1]; let rap = 0, der = 0, sal = -1;
    for (let k = 3; k < s.n - 3 && s.t[k] < tope; k++) {
      const v = Math.abs(s.vf[k]), dt = (s.t[k + 1] - s.t[k]) / 1000, dx = s.x[k + 1] - s.x[k], dz = s.z[k + 1] - s.z[k], corte = Math.hypot(dx, dz) / dt > 85; if (v > Math.abs(s.vf[rap])) rap = k;
      if (s.fl[k] & 2) { if (sal < 0) sal = k; } else if (sal >= 0) { const T = (s.t[k] - s.t[sal]) / 1000, m = Math.hypot(s.x[k] - s.x[sal], s.z[k] - s.z[sal]); if (T > .45 && m < 120) mete(s.t[sal] - 1900, a.i, 2.5 + T * 3, `${a.n} vuela ${Math.round(m)} metros`, 0); sal = -1; }
      if (!corte && v > 9) { const g = Math.atan2(dx, dz) - s.yaw[k], ang = Math.abs(Math.atan2(Math.sin(g), Math.cos(g))); if (ang > .32 && ang < 1.7) { der += dt; if (der > .7) { mete(s.t[k] - 2300, a.i, 2 + der * 2 + ang, `${a.n} de costado`, 4); der = 0; k += 25; } } else der = 0; } else der = 0;
      if (!corte && v > 13 && Math.abs(s.vf[k + 3]) < v - 9 && s.t[k + 3] - s.t[k] < 500) { mete(s.t[k] - 2600, a.i, 5 + (v - Math.abs(s.vf[k + 3])) * .12, `Palo de ${a.n}`, 0); k += 30; }
    }
    if (rap) mete(s.t[rap] - 2500, a.i, 1 + Math.abs(s.vf[rap]) / 60, `${a.n} a ${Math.round(Math.abs(s.vf[rap]) * 3.6)} km/h`, 3);
  }
  // adelantamientos: b venía adelante y a queda adelante, los dos cerca y andando
  const en = (s, t) => { let a = 0, b = s.n - 1; while (b - a > 1) { const m = a + b >> 1; s.t[m] <= t ? a = m : b = m; } return a; };
  for (const a of A) for (const b of A) if (a !== b) { const fin = Math.min(a.ms - (a.pen || 0) || a.s.t[a.s.n - 1], b.ms - (b.pen || 0) || b.s.t[b.s.n - 1]); let ult = -1e9; for (let t = 5000; t < fin - 900; t += 200) { const i = en(a.s, t - 800), j = en(b.s, t - 800), k = en(a.s, t + 800), l = en(b.s, t + 800), d0 = a.s.prog[i] - b.s.prog[j], d1 = a.s.prog[k] - b.s.prog[l]; if (d0 < -.8 && d0 > -14 && d1 > .8 && d1 < 14 && a.s.vf[k] > 7 && t - ult > 4000) { ult = t; mete(t - 2700, a.i, 6 + Math.min(2, b.s.vf[l] / 15), `${a.n} pasa a ${b.n}`, 1); } } }
  const g = A.find(a => a.ms), S = []; if (g) S.push({ t0: Math.max(0, g.ms - (g.pen || 0) - 3600), foco: g.i, pts: 0, txt: `Gana ${g.n}`, cam: 0 });
  const tipos = new Map(), clase = c => c.txt.replace(c.foco >= 0 ? A[c.foco].n : '', '').split(' ').filter(Boolean)[0];
  while (S.length < cuantas) { let m = null, mp = -1; for (const c of C) { if (S.some(x => Math.abs(x.t0 - c.t0) < TOMA)) continue; const p = c.pts - (tipos.get(clase(c)) || 0) * 2.5 - (S.some(x => x.foco === c.foco) ? .8 : 0); if (p > mp) { mp = p; m = c; } } if (!m) break; tipos.set(clase(m), (tipos.get(clase(m)) || 0) + 1); S.push(m); }
  return S.sort((a, b) => a.t0 - b.t0);
}
