// Formato de las repeticiones. Lo usan el servidor (graba las carreras) y el navegador (prácticas y modo solo)
// Cada muestra son 9 enteros guardados como diferencia con la anterior: tiempo, x, y, z, rumbo, velocidad, volante, avance, marcas (1 freno, 2 en el aire, 4 fantasma)
import { TRAZADO } from './stages.js';
const ESC = [1, 100, 100, 100, 1000, 10, 20, 10, 1], N = 9, MAX = 21600; // 21600 muestras = 36 minutos
export class Grabador {
  constructor(tramo) { this.tramo = tramo; this.m = new Map(); }
  muestra(id, t, x, y, z, yaw, vf, steer, prog, fl) {
    let a = this.m.get(id); if (!a) this.m.set(id, a = { d: [], u: new Array(N).fill(0), n: 0 }); t = Math.round(t); if (!(t >= 0) || (a.n && t - a.u[0] < 90) || a.n >= MAX) return;
    const v = [t, x, y, z, yaw, vf, steer, prog, fl]; for (let i = 0; i < N; i++) { const q = Math.round(v[i] * ESC[i]); if (!Number.isFinite(q) || Math.abs(q) > 1e9) return; v[i] = q; } for (let i = 0; i < N; i++) { a.d.push(v[i] - a.u[i]); a.u[i] = v[i]; } a.n++;
  }
  // autos: [{ id, n, c, a, l, ms, pen }] (ms ya incluye la penalización); devuelve null si no hay nada que valga la pena ver
  cerrar(autos) { const L = autos.map(({ id, n, c, a, l, num, ms, pen }) => ({ n, c, a, l: l || 0, num: num || 0, ms: ms || 0, pen: pen || 0, d: this.m.get(id)?.d || [] })).filter(x => x.d.length >= 20 * N).sort((p, q) => (p.ms || 1e12) - (q.ms || 1e12)); return L.length ? { v: TRAZADO, tramo: this.tramo, ts: Date.now(), autos: L } : null; }
}
// un archivo que trae un jugador puede venir roto o de otra versión: devuelve el replay limpio, o null
export function validar(r) {
  if (!r || r.v !== TRAZADO || typeof r.tramo !== 'string' || !Array.isArray(r.autos) || !r.autos.length || r.autos.length > 16) return null; const ent = (x, m) => Math.max(0, Math.min(m, x | 0)), autos = [];
  for (const a of r.autos) { if (!a || !Array.isArray(a.d) || a.d.length < 20 * N || a.d.length % N || a.d.length > MAX * N || !a.d.every(x => Number.isInteger(x) && Math.abs(x) < 1e9)) return null; for (let i = N; i < a.d.length; i += N) if (a.d[i] <= 0) return null; autos.push({ n: String(a.n ?? '').slice(0, 14) || 'Piloto', c: ent(a.c, 99), a: ent(a.a, 99), l: ent(a.l, 99), num: ent(a.num, 99), ms: ent(a.ms, 36e5), pen: ent(a.pen, 36e5), d: a.d }); }
  return { v: TRAZADO, tramo: r.tramo, ts: Number.isFinite(r.ts) ? r.ts : Date.now(), autos };
}
export const resumen = (r, id) => ({ id, v: r.v, tramo: r.tramo, ts: r.ts, autos: r.autos.map(({ n, ms }) => ({ n, ms })) });
export function decodificar(d) { const n = d.length / N | 0, c = Array.from({ length: N }, () => new Float64Array(n)), u = new Array(N).fill(0); for (let k = 0; k < n; k++) for (let i = 0; i < N; i++) { u[i] += d[k * N + i]; c[i][k] = u[i] / ESC[i]; } const y = c[4]; for (let k = 1; k < n; k++) { while (y[k] - y[k - 1] > Math.PI) y[k] -= 2 * Math.PI; while (y[k] - y[k - 1] < -Math.PI) y[k] += 2 * Math.PI; } return { n, t: c[0], x: c[1], y: c[2], z: c[3], yaw: y, vf: c[5], steer: c[6], prog: c[7], fl: c[8] }; }
// estado de un auto en el instante t (curva suave entre muestras; los regresos a la pista son un corte)
export function leer(s, t, k, o) {
  if (k >= s.n - 1 || s.t[k] > t) k = 0; if (s.t[Math.min(s.n - 1, k + 40)] < t) { let a = k, b = s.n - 1; while (b - a > 1) { const m = a + b >> 1; s.t[m] <= t ? a = m : b = m; } k = a; } while (k < s.n - 2 && s.t[k + 1] <= t) k++;
  const j = Math.min(s.n - 1, k + 1), dt = (s.t[j] - s.t[k]) / 1000, f = dt > 0 ? Math.max(0, Math.min(1, (t - s.t[k]) / 1000 / dt)) : 0, salto = dt > 0 && Math.hypot(s.x[j] - s.x[k], s.z[j] - s.z[k]) / dt > 85, mix = c => c[k] + (c[j] - c[k]) * f;
  const her = c => { const h = Math.max(0, k - 1), q = Math.min(s.n - 1, j + 1), m0 = (c[j] - c[h]) / ((s.t[j] - s.t[h]) / 1000 || 1) * dt, m1 = (c[q] - c[k]) / ((s.t[q] - s.t[k]) / 1000 || 1) * dt, g = f * f, e = g * f; return c[k] * (2 * e - 3 * g + 1) + m0 * (e - 2 * g + f) + c[j] * (3 * g - 2 * e) + m1 * (e - g); };
  o.k = k; if (salto) { const q = f < .5 ? k : j; o.x = s.x[q]; o.y = s.y[q]; o.z = s.z[q]; o.yaw = s.yaw[q]; o.w = 0; } else { const cerca = i => i >= 0 && i < s.n && Math.hypot(s.x[i] - s.x[k], s.z[i] - s.z[k]) < 60, h = cerca(k - 1) && cerca(j + 1) ? her : mix; o.x = h(s.x); o.y = mix(s.y); o.z = h(s.z); o.yaw = h(s.yaw); o.w = dt > 0 ? (s.yaw[j] - s.yaw[k]) / dt : 0; }
  o.vf = mix(s.vf); o.steer = mix(s.steer); o.prog = mix(s.prog); o.fl = s.fl[k]; o.gas = dt > 0 && s.vf[j] - s.vf[k] > -.05 && !(o.fl & 1) ? 1 : 0; o.vl = dt > 0 && !salto ? -(s.x[j] - s.x[k]) / dt * Math.cos(o.yaw) + (s.z[j] - s.z[k]) / dt * Math.sin(o.yaw) : 0; return o;
}
