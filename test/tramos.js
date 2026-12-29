// Cada tramo tiene que generarse, ser determinístico y poder terminarse.
import { TRAMOS, tramoPorId } from '../public/js/stages.js';
import { buildTrack, HW } from '../public/js/track.js';
import { nuevoAuto, paso, piloto, reubicar, PASO } from '../public/js/physics.js';
let mal = 0; const azar = Array.from({ length: +(process.argv[2] || 12) }, (_, i) => tramoPorId('azar-' + (i * 83 + 1)));
for (const st of [...TRAMOS, ...azar]) {
  const t0 = performance.now(), T = buildTrack(st), ms = performance.now() - t0, c = nuevoAuto(T.grilla(0)); c.idx = 20;
  let t = 0, resets = 0, golpes = 0, aire = 0, vmax = 0;
  while (c.prog < T.finish && t < 400) { paso(c, piloto(c, T), T, PASO); t += PASO; if (c.golpe > 3) golpes++; if (!c.suelo) aire += PASO; vmax = Math.max(vmax, c.vf); if (c.perdido > 2) { resets++; reubicar(c, T, c.prog); } }
  if (c.prog >= T.finish) { /* las cuestas no tiran el auto por el aire fuera de los saltos marcados */ const c2 = nuevoAuto(T.grilla(0)), S = T.notes.filter(n => n.salto); c2.idx = 20; let h = 0, z = true, q = 0; while (c2.prog < T.finish && q < 400) { paso(c2, piloto(c2, T, 1), T, PASO); q += PASO; if (c2.suelo) z = S.some(n => c2.prog > n.i - 8 && c2.prog < n.i + 16); else if (!z) h = Math.max(h, c2.y - T.height(c2.x, c2.z)); } if (h > 1.6) { mal++; console.log('MAL', st.nombre, 'vuela', h.toFixed(2), 'm en una cuesta'); } }
  let ob = 0; for (const p of T.plantas) if (p.r && T.nearest(p.x, p.z, {}).d < HW + 2) ob++;
  const nan = [c.x, c.y, c.z, ...T.g.h].some(v => !Number.isFinite(v)), ok = t < 400 && !nan && !ob && ms < 4000; if (!ok) mal++;
  console.log(ok ? 'OK ' : 'MAL', st.nombre.padEnd(18), st.tema.padEnd(8), `${T.len}m gen ${ms | 0}ms tiempo ${t.toFixed(1)}s vmax ${(vmax * 3.6) | 0} golpes ${golpes} resets ${resets} aire ${aire.toFixed(1)}s notas ${T.notes.length} plantas ${T.plantas.length} grilla ${T.g.nx}x${T.g.nz}`);
}
const a = buildTrack(TRAMOS[0]), b = buildTrack(TRAMOS[0]); if (JSON.stringify([...a.g.h]) !== JSON.stringify([...b.g.h])) { mal++; console.log('MAL no determinístico'); }
// baches y charcos: tienen efecto, dejan lugar para esquivar y son iguales en todas las PC
{ const es = t => T => T.baches.some(b => b.tipo === t && Math.abs(T.k[b.i]) < .006), T = TRAMOS.map(t => buildTrack(t)).find(T => es('bache')(T) && es('charco')(T)), U = buildTrack(T.st), pocos = TRAMOS.every(t => { const n = buildTrack(t).baches.filter(b => b.tipo === 'bache').length; return n >= 1 && n <= 2; }), igual = JSON.stringify(T.baches) === JSON.stringify(U.baches), ancho = T.baches.every(b => 2 * HW - (HW - (Math.abs(b.lat) - b.r)) > 3.4 || b.tipo === 'bache');
  const cruzar = (b, esta) => { const c = nuevoAuto(T.pose(b.i - 4, b.lat)); c.vx = Math.sin(c.yaw) * 25; c.vz = Math.cos(c.yaw) * 25; c.idx = b.i - 4; let salto = 0, agua = 0; const p = T.pisa; if (!esta) T.pisa = null; for (let i = 0; i < 90; i++) { paso(c, { steer: 0, gas: 0, brake: 0 }, T, PASO); salto = Math.max(salto, c.bache); agua += c.agua; } T.pisa = p; return { v: c.vf, salto, agua }; };
  const recto = t => T.baches.find(b => b.tipo === t && Math.abs(T.k[b.i]) < .006), b1 = cruzar(recto('bache'), 1), b0 = cruzar(recto('bache'), 0), c1 = cruzar(recto('charco'), 1), c0 = cruzar(recto('charco'), 0), ok = igual && pocos && ancho && b1.salto > 0 && !b0.salto && b1.v < b0.v && c1.agua > 3 && c1.v < c0.v - .5; if (!ok) mal++; console.log(ok ? 'OK ' : 'MAL', 'baches y charcos', JSON.stringify({ igual, pocos, ancho, b1, b0, c1, c0 })); }
{ const { puntosDe, penas } = await import('../public/js/reglas.js'), ok = puntosDe(0) === 25 && puntosDe(9) === 1 && puntosDe(10) === 0 && puntosDe(0, true) === 30 && puntosDe(5, true) === 8 && penas(2) === 10000 && penas('x') === 0 && penas(-3) === 0; if (!ok) mal++; console.log(ok ? 'OK ' : 'MAL', 'puntos y penalización'); }
// circuitos: la vuelta cierra, se repite igual y hay que dar todas para llegar
for (const st of TRAMOS.filter(t => t.vueltas)) {
  const T = buildTrack(st), L = T.L, h = Math.hypot(T.px[L - 1] - T.px[L], T.pz[L - 1] - T.pz[L]), igual = [T.px, T.pz, T.py, T.k].every(a => { for (let i = 0; i < 3 * L; i++) if (Math.abs(a[i] - a[i + L]) > 1e-3) return false; return true; }), notas = T.notes.filter(n => n.i < L).length * 4 === T.notes.length, largada = T.primero(T.nearest(T.grilla(0).x, T.grilla(0).z, {}).i) < T.start, pend = Math.max(...Array.from({ length: L }, (_, i) => Math.abs(T.py[i + 1] - T.py[i]) / 3));
  const ok = L && T.finish === T.start + 3 * L && Math.abs(h - 3) < .3 && igual && notas && largada && T.vuelta(T.start) === 1 && T.vuelta(T.start + L) === 2 && T.vuelta(T.finish + 5) === 3 && pend < .3 && T.baches.every(b => b.i < T.start + L && (b.tipo === 'bache' || T.pisa(b.x, b.z, T.hd[b.i], b.i + L) === b)); if (!ok) mal++; console.log(ok ? 'OK ' : 'MAL', st.nombre, 'cierra', h.toFixed(2), 'pendiente', pend.toFixed(2));
}
if (mal) process.exit(1);
