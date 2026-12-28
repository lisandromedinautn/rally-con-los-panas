// Cada tramo tiene que generarse, ser determinístico y poder terminarse.
import { TRAMOS, tramoPorId } from '../public/js/stages.js';
import { buildTrack, HW } from '../public/js/track.js';
import { nuevoAuto, paso, piloto, reubicar, PASO } from '../public/js/physics.js';
let mal = 0; const azar = Array.from({ length: +(process.argv[2] || 12) }, (_, i) => tramoPorId('azar-' + (i * 83 + 1)));
for (const st of [...TRAMOS, ...azar]) {
  const t0 = performance.now(), T = buildTrack(st), ms = performance.now() - t0, c = nuevoAuto(T.grilla(0)); c.idx = 20;
  let t = 0, resets = 0, golpes = 0, aire = 0, vmax = 0;
  while (c.prog < T.finish && t < 400) { paso(c, piloto(c, T), T, PASO); t += PASO; if (c.golpe > 3) golpes++; if (!c.suelo) aire += PASO; vmax = Math.max(vmax, c.vf); if (c.perdido > 2) { resets++; reubicar(c, T, c.prog); } }
  let ob = 0; for (const p of T.plantas) if (p.r && T.nearest(p.x, p.z, {}).d < HW + 2) ob++;
  const nan = [c.x, c.y, c.z, ...T.g.h].some(v => !Number.isFinite(v)), ok = t < 400 && !nan && !ob && ms < 4000; if (!ok) mal++;
  console.log(ok ? 'OK ' : 'MAL', st.nombre.padEnd(18), st.tema.padEnd(8), `${T.len}m gen ${ms | 0}ms tiempo ${t.toFixed(1)}s vmax ${(vmax * 3.6) | 0} golpes ${golpes} resets ${resets} aire ${aire.toFixed(1)}s notas ${T.notes.length} plantas ${T.plantas.length} grilla ${T.g.nx}x${T.g.nz}`);
}
const a = buildTrack(TRAMOS[0]), b = buildTrack(TRAMOS[0]); if (JSON.stringify([...a.g.h]) !== JSON.stringify([...b.g.h])) { mal++; console.log('MAL no determinístico'); }
// baches y charcos: tienen efecto, dejan lugar para esquivar y son iguales en todas las PC
{ const es = t => T => T.baches.some(b => b.tipo === t && Math.abs(T.k[b.i]) < .006), T = TRAMOS.map(t => buildTrack(t)).find(T => es('bache')(T) && es('charco')(T)), U = buildTrack(T.st), pocos = TRAMOS.every(t => { const n = buildTrack(t).baches.filter(b => b.tipo === 'bache').length; return n >= 1 && n <= 2; }), igual = JSON.stringify(T.baches) === JSON.stringify(U.baches), ancho = T.baches.every(b => 2 * HW - (HW - (Math.abs(b.lat) - b.r)) > 3.4 || b.tipo === 'bache');
  const cruzar = (b, esta) => { const c = nuevoAuto(T.pose(b.i - 4, b.lat)); c.vx = Math.sin(c.yaw) * 25; c.vz = Math.cos(c.yaw) * 25; c.idx = b.i - 4; let salto = 0, agua = 0; const p = T.pisa; if (!esta) T.pisa = null; for (let i = 0; i < 90; i++) { paso(c, { steer: 0, gas: 0, brake: 0 }, T, PASO); salto = Math.max(salto, c.bache); agua += c.agua; } T.pisa = p; return { v: c.vf, salto, agua }; };
  const recto = t => T.baches.find(b => b.tipo === t && Math.abs(T.k[b.i]) < .006), b1 = cruzar(recto('bache'), 1), b0 = cruzar(recto('bache'), 0), c1 = cruzar(recto('charco'), 1), c0 = cruzar(recto('charco'), 0), ok = igual && pocos && ancho && b1.salto > 0 && !b0.salto && b1.v < b0.v && c1.agua > 3 && c1.v < c0.v - .5; if (!ok) mal++; console.log(ok ? 'OK ' : 'MAL', 'baches y charcos', JSON.stringify({ igual, pocos, ancho, b1, b0, c1, c0 })); }
if (mal) process.exit(1);
