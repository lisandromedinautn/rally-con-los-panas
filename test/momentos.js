// Mejores momentos: cinco tomas, y las llegadas solo si fueron apretadas. También, que haya un piloto por modelo
import assert from 'node:assert'; import fs from 'node:fs';
import { momentos, TOMA, CIERRE } from '../public/js/momentos.js'; import { Grabador } from '../public/js/replay.js'; import { N_AUTOS } from '../public/js/stages.js';
// carrera inventada: todos en fila, cada uno cruza la meta en el instante pedido; pen se suma aparte
const carrera = L => { const G = new Grabador('f1-caracol'); L.forEach(([ms], id) => { for (let t = 0; t <= ms + 3400; t += 100) { const v = 25 + 8 * Math.sin(t / 7000 + id), p = t / ms * 900; G.muestra(id, t, id * 2, 0, p * 3, 0, v, 0, p, 0); } }); return G.cerrar(L.map(([ms, pen = 0], id) => ({ id, n: 'J' + id, c: 0, a: id, ms: ms + pen, pen }))); };
const ver = (L, si, no) => { const M = momentos(carrera(L)), t = M.map(m => m.txt).join(' | '); assert.equal(M.length, 5, t); for (let i = 1; i < 5; i++) assert(M[i].t0 - M[i - 1].t0 >= TOMA, 'tomas encimadas: ' + t); for (let i = 1; i < 5; i++) assert(M[i].cam !== M[i - 1].cam, 'cámara repetida: ' + M.map(m => m.cam)); assert(new Set(M.map(m => m.cam)).size >= 3, 'poca variedad de cámaras'); for (const x of si) assert(t.includes(x), `falta "${x}" en ${t}`); for (const x of no) assert(!t.includes(x), `sobra "${x}" en ${t}`); return M; };
ver([[90000], [90300], [99000]], ['Gana J0 por 0,30 s'], ['llega']);
{ const M = ver([[90000], [90000 + CIERRE + 500], [99000]], [], ['Gana', 'llega']); assert(!M.some(m => m.t0 < 90000 && m.t0 + TOMA > 90000), 'la victoria cómoda no se muestra'); }
ver([[90000], [96000], [96200], [110000]], ['J1 llega 2º por 0,20 s'], ['Gana']);
ver([[90000]], [], ['Gana', 'llega']); // corriendo solo también son cinco
ver([[90000, 5000], [95200], [110000]], [], ['Gana']); // cerca en los papeles, lejos en la pista
{ const s = fs.readFileSync(new URL('../public/js/pilotos.js', import.meta.url), 'utf8'), a = s.indexOf('const P = [\n') < 0 ? s.indexOf('const P = [\r\n') : s.indexOf('const P = [\n'), n = (s.slice(a, s.indexOf('export const N_PILOTOS')).match(/^ {2}\(a, b\) =>/gm) || []).length; assert.equal(n, N_AUTOS, 'un piloto por modelo'); }
console.log('OK  momentos y pilotos');
