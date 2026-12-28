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
if (mal) process.exit(1);
