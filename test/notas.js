// Copiloto: cada frase tiene que estar grabada, y cada curva cantarse en orden y terminar antes de llegar.
import fs from 'fs'; import { TRAMOS, tramoPorId } from '../public/js/stages.js'; import { buildTrack, DS } from '../public/js/track.js'; import { nuevoAuto, paso, piloto, reubicar, PASO } from '../public/js/physics.js';
import { anotar, clavesDe, crearCopiloto, texto, todas } from '../public/js/notas.js';
let mal = 0; const [parte, partes] = (process.env.PARTE || '0/1').split('/').map(Number), falla = (...a) => { mal++; console.log('MAL', ...a); }; // PARTE=1/4, como en tramos.js
const seg = {}; for (const c of todas()) { const f = new URL(`../public/voz/${c}.mp3`, import.meta.url); if (!fs.existsSync(f)) falla('falta grabar', c, texto(c)); else seg[c] = fs.statSync(f).size / 6000 + .03; } // 48 kbps
let tot = 0, dichas = 0, tarde = 0, comp = 0, margen = []; const azar = [84, 500, 777].map(n => tramoPorId('azar-' + n));
for (const st of [...TRAMOS, ...azar].filter((_, i) => i % partes === parte)) {
  const T = anotar(buildTrack(st)); for (const c of clavesDe(T)) if (!(c in seg)) falla(st.nombre, 'frase sin grabar', c);
  let t = 0, ult = null; const pend = [], c = nuevoAuto(T.grilla(0)), linea = []; c.idx = 20;
  const co = crearCopiloto(T, x => seg[x] || .5, (q, a) => { if (ult && a.i < ult.i) falla(st.nombre, 'fuera de orden'); ult = a; dichas++; if (q.length > 1 || q[0].length > 2 || !a.para) comp++; const f = t + q.reduce((s, x) => s + seg[x], 0); pend.push([a, f]); linea.push(q.map(texto).join(', ')); });
  const meta = T.L ? T.start + T.L : T.finish;
  while (c.prog < meta && t < 400) { paso(c, piloto(c, T, 1), T, PASO); t += PASO; if (c.perdido > 2) reubicar(c, T, c.prog); co(c.idx, c.vf, t); while (pend.length && c.idx >= pend[0][0].i) { const m = t - pend.shift()[1]; margen.push(m); if (m < 0) tarde++; } }
  tot += T.notes.filter(a => a.i < meta).length; if (process.env.VER === st.id) console.log(linea.join('\n'));
}
margen.sort((a, b) => a - b); const p = q => margen[margen.length * q | 0].toFixed(2);
if (dichas < tot * .97) falla('curvas sin cantar', tot - dichas, 'de', tot); if (tarde > tot * .03) falla('avisos que terminan con la curva empezada', tarde, 'de', tot);
console.log(mal ? 'MAL' : 'OK ', `${dichas}/${tot} cantadas, ${tarde} tarde, aire antes de la curva: p5 ${p(.05)}s p50 ${p(.5)}s p95 ${p(.95)}s`); process.exit(mal ? 1 : 0);
