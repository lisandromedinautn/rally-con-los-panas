import http from 'node:http'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { TRAMOS, tramoPorId, claveRec, conReglas, sinCopa, valeB, BACHES, MAXV, N_AUTOS, N_COLORES, N_LLANTAS, TRAZADO } from './public/js/stages.js';
import { buildTrack } from './public/js/track.js';
import { Grabador, resumen } from './public/js/replay.js';
import { puntosDe, penas, MAXF, reglasCopa } from './public/js/reglas.js';

import { claveNombre, claveValida, limpiarPerfil, MAXPERF } from './public/js/mando.js';
import { crearRocola } from './rocola.js';

const DIR = path.dirname(fileURLToPath(import.meta.url)), PUB = path.join(DIR, 'public'), LIB = path.join(DIR, 'node_modules', 'three', 'build'), MUS = process.env.MUSICA || path.join(DIR, 'musica');
const LATIDO = +(process.env.LATIDO || 8000), PORT = +(process.env.PORT || 3000), DATA = process.env.DATOS || path.join(DIR, 'datos.json');
const ESPERA = +(process.env.ESPERA || 8000), CIERRE = +(process.env.CIERRE || 90000), MAX = 16;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2' };

let db = { records: {}, camp: {}, mandos: {} };
try { const d = JSON.parse(fs.readFileSync(DATA, 'utf8')); db = { records: d.records || {}, camp: d.camp || {}, copa: d.copa || null, reglas: d.reglas || {}, mandos: d.mandos || {} }; }
catch (e) { if (e.code !== 'ENOENT') { try { fs.copyFileSync(DATA, DATA + '.roto'); } catch {} console.log('datos.json no se pudo leer; guardé una copia en datos.json.roto'); } }
function guardar() { try { fs.writeFileSync(DATA + '.tmp', JSON.stringify(db, null, 1)); fs.renameSync(DATA + '.tmp', DATA); } catch (e) { console.log('No pude guardar datos:', e.message); } }

// Música: lo que haya en la carpeta musica/ (no va al repo). Se manda de a medio mega: arranca enseguida y al cambiar de tema no queda una descarga entera cortada
const AUD = { '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.wav': 'audio/wav', '.flac': 'audio/flac', '.webm': 'audio/webm' };
const titulo = f => path.parse(f).name.replace(/ \[[\w-]{11}\]$/, '').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/[_\s]+/g, ' ').replace(/^[\s\-–]+|[\s\-–]+$/g, '').slice(0, 70);
function musica(u, q, r) {
  fs.readdir(MUS, (e, L) => {
    L = (L || []).filter(f => AUD[path.extname(f).toLowerCase()] && rocola.suena(f)); const f = u.slice(8);
    if (f === 'lista.json') { r.writeHead(200, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-cache' }); r.end(JSON.stringify(L.map(f => ({ f, t: titulo(f) })))); return; }
    if (!L.includes(f)) { r.writeHead(404).end('No existe'); return; }
    const p = path.join(MUS, f); fs.stat(p, (e2, st) => {
      if (e2 || !st.isFile()) { r.writeHead(404).end('No existe'); return; } const h = { 'Content-Type': AUD[path.extname(f).toLowerCase()], 'Accept-Ranges': 'bytes', 'Cache-Control': 'private, max-age=86400' }, m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || ''); let a = 0, b = st.size - 1, cod = 200;
      if (m && (m[1] || m[2])) { if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, st.size - +m[2]); if (a > b) { r.writeHead(416, { 'Content-Range': 'bytes */' + st.size }).end(); return; } b = Math.min(b, a + 524287); cod = 206; h['Content-Range'] = `bytes ${a}-${b}/${st.size}`; }
      h['Content-Length'] = b - a + 1; r.writeHead(cod, h); if (q.method === 'HEAD') { r.end(); return; } const s = fs.createReadStream(p, { start: a, end: b }); s.on('error', () => r.destroy()); r.on('close', () => s.destroy()); s.pipe(r);
    });
  });
}
// Repeticiones: cada carrera queda en replays/ comprimida; se guardan las últimas MAXREP
const REPS = process.env.REPLAYS || path.join(DIR, 'replays'), MAXREP = 40, MAXG = 100, reps = []; // { id, res, gz, g }, la más nueva primero; g = guardada: no se borra sola y su archivo termina en .g.rep
try { let q = 0; for (const f of fs.readdirSync(REPS).filter(f => /^\d{13}(\.g)?\.rep$/.test(f)).sort().reverse()) try { const g = f.includes('.g.'), i0 = f.slice(0, 13), ya = reps.find(x => x.id === i0); if (ya) { ya.g ||= g; continue; } if (!g && ++q > MAXREP) continue; const gz = fs.readFileSync(path.join(REPS, f)), id = f.slice(0, 13); reps.push({ id, gz, g, res: resumen(JSON.parse(zlib.gunzipSync(gz)), id) }); } catch { console.log('Repetición ilegible, la salteo:', f); } } catch {}
function guardarRep(r) {
  if (!r) return ''; let n = r.ts; while (reps.some(x => x.id === String(n))) n++; const id = String(n), gz = zlib.gzipSync(JSON.stringify(r)); reps.unshift({ id, gz, res: resumen(r, id) }); const viejas = reps.filter(x => !x.g).slice(MAXREP); for (const v of viejas) reps.splice(reps.indexOf(v), 1);
  fs.promises.mkdir(REPS, { recursive: true }).then(() => fs.promises.writeFile(path.join(REPS, id + '.rep'), gz)).then(() => Promise.all(viejas.map(v => fs.promises.unlink(path.join(REPS, v.id + '.rep')).catch(() => {})))).catch(e => console.log('No pude guardar la repetición:', e.message)); return id;
}
async function marcarRep(j, id, g) {
  const x = reps.find(x => x.id === id), di = t => manda(j, { t: 'repok', id, g: !!x?.g, m: t }); if (!x) { di('Ese replay ya no está.'); return; } if (!!x.g === g) { di(''); return; }
  if (!g && j.id !== host) { di('Solo el que dirige puede sacar un replay guardado.'); return; } if (g && reps.filter(x => x.g).length >= MAXG) { di(`Ya hay ${MAXG} replays guardados. Saquen alguno primero.`); return; }
  x.g = g; const n = g => path.join(REPS, id + (g ? '.g.rep' : '.rep')); try { await fs.promises.mkdir(REPS, { recursive: true }); await fs.promises.writeFile(n(g), x.gz); await fs.promises.unlink(n(!g)).catch(() => {}); di(''); } catch (e) { x.g = !g; console.log('No pude guardar la repetición:', e.message); di('No se pudo guardar el replay.'); }
}
// Fantasma del récord de cada tramo: queda en replays/fantasmas. Si el récord es de antes de que existieran, sirve la mejor carrera grabada
const FANT = path.join(REPS, 'fantasmas'), fantF = tr => path.join(FANT, claveRec(tr).replace(/[^\w@-]/g, '_') + '.rep');
function guardarFant(g, tr, j, ms, pen) { const r = g.cerrar([{ id: j.id, n: j.n, c: j.c, a: j.a, l: j.l, num: j.num, ms, pen }]); if (r) try { fs.mkdirSync(FANT, { recursive: true }); fs.writeFileSync(fantF(tr), zlib.gzipSync(JSON.stringify(r))); } catch (e) { console.log('No pude guardar el fantasma:', e.message); } }
function fantasma(tr, r, h) {
  if (!tramoPorId(tr)) { r.writeHead(404).end('No existe'); return; } let gz = null, ms = 1e12; try { gz = fs.readFileSync(fantF(tr)); ms = JSON.parse(zlib.gunzipSync(gz)).autos[0].ms; } catch { gz = null; }
  let x = null; for (const q of reps) if (q.res.tramo === tr && q.res.v === TRAZADO) for (const a of q.res.autos) if (a.ms && a.ms < ms) { ms = a.ms; x = q; }
  if (x) try { const o = JSON.parse(zlib.gunzipSync(x.gz)); gz = zlib.gzipSync(JSON.stringify({ ...o, autos: o.autos.filter(a => a.ms === ms).slice(0, 1) })); } catch {}
  if (!gz) { r.writeHead(404).end('Sin fantasma'); return; } r.writeHead(200, { ...h, 'Content-Encoding': 'gzip' }); r.end(gz);
}
function replays(u, r) {
  const h = { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-cache' }; if (u === '/replays/lista.json') { r.writeHead(200, h); r.end(JSON.stringify(reps.map(x => x.g ? { ...x.res, g: true } : x.res))); return; }
  if (u.startsWith('/replays/fantasma/')) { fantasma(u.slice(18), r, h); return; }
  const x = reps.find(x => x.id === u.slice(9)); if (!x) { r.writeHead(404).end('No existe'); return; } r.writeHead(200, { ...h, 'Content-Encoding': 'gzip' }); r.end(x.gz);
}
const rocola = crearRocola({ dir: process.env.ROCOLA || path.join(DIR, 'rocola'), base: DIR, mus: MUS, cambio: () => todos(rocola.ver()), nueva: () => todos({ t: 'musica' }) });
// sugerir puede cualquiera; aprobar, sacar, cargar una lista y descargar, solo el que dirige
function enRocola(j, m) {
  if (m.a === 'sug') { const dirige = j.id === host, r = rocola.sugerir(String(m.x ?? '').slice(0, 4000), j.n, j.k, dirige); manda(j, { t: 'rocok', m: r.n ? dirige ? '' : 'Listo, ahora lo tiene que aprobar el que dirige.' : r.m }); if (r.n && !dirige) todos({ t: 'chat', n: '', m: `${j.n} sugirió ${r.n > 1 ? r.n + ' temas' : 'un tema'} para la rocola` }); return; }
  if (j.id !== host) return; if (m.a === 'ok') rocola.aprobar(m.v); else if (m.a === 'no') rocola.sacar(m.v); else if (m.a === 'bajar') rocola.bajar();
}
// Botones del joystick de cada jugador, por nombre: el link del túnel cambia y con él se pierde lo que guardó el navegador
const MAXMANDOS = 300, ultimo = d => Math.max(0, ...Object.values(d).map(q => q.ts)); let porGuardar = 0;
const verMando = j => manda(j, { t: 'mando', n: claveNombre(j.n), d: db.mandos[claveNombre(j.n)] || {} });
function guardarMando(j, m) {
  const q = claveValida(m.k) && limpiarPerfil(m.p); if (!q) return; q.ts = Math.min(q.ts, Date.now() + 60000); const d = db.mandos[claveNombre(j.n)] ||= {}; if (d[m.k]?.ts > q.ts) return; d[m.k] = q;
  const sobra = (o, n, ts) => { const L = Object.keys(o); if (L.length > n) for (const k of L.sort((a, b) => ts(o[a]) - ts(o[b])).slice(0, L.length - n)) delete o[k]; }; sobra(d, MAXPERF, q => q.ts); sobra(db.mandos, MAXMANDOS, ultimo);
  porGuardar ||= setTimeout(() => { porGuardar = 0; guardar(); }, 300);
}
const cache = new Map(); // archivos ya comprimidos: por túnel pesan mucho menos
const server = http.createServer((q, r) => {
  let u; try { u = decodeURIComponent(q.url.split('?')[0]); } catch { r.writeHead(400).end(); return; }
  if (u === '/') u = '/index.html';
  if (u.startsWith('/musica/')) { musica(u, q, r); return; }
  if (u.startsWith('/replays/')) { replays(u, r); return; }
  if (u === '/rocola/lista.txt') { r.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache', 'Content-Disposition': 'attachment; filename="lista.txt"' }); r.end(rocola.texto()); return; }
  const base = u.startsWith('/lib/') ? LIB : PUB, f = path.join(base, u.startsWith('/lib/') ? u.slice(5) : u);
  if (!f.startsWith(base + path.sep)) { r.writeHead(403).end(); return; }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { r.writeHead(404).end('No existe'); return; }
    const v = f + st.mtimeMs, listo = o => {
      const h = { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache', ETag: o.tag, Vary: 'Accept-Encoding' };
      if (q.headers['if-none-match']?.includes(o.tag.slice(1, -1))) { r.writeHead(304, h).end(); return; }
      if (/\bgzip\b/.test(q.headers['accept-encoding'] || '')) { r.writeHead(200, { ...h, 'Content-Encoding': 'gzip' }); r.end(o.gz); } else { r.writeHead(200, h); r.end(o.b); }
    };
    if (cache.get(f)?.v === v) { listo(cache.get(f)); return; }
    fs.readFile(f, (e2, b) => { if (e2) { r.writeHead(500).end(); return; } zlib.gzip(b, (e3, gz) => { if (e3) { r.writeHead(500).end(); return; } const o = { v, b, gz, tag: '"' + crypto.createHash('sha1').update(b).digest('hex').slice(0, 16) + '"' }; cache.set(f, o); listo(o); }); });
  });
});
const wss = new WebSocketServer({ server, maxPayload: 4096 });

// Huella del juego: si cambia al reiniciar, las páginas que quedaron abiertas se recargan solas
const VER = (() => { const h = crypto.createHash('sha1'); for (const d of [PUB, path.join(PUB, 'js')]) for (const f of fs.readdirSync(d).sort()) if (/\.(js|css|html)$/.test(f)) h.update(fs.readFileSync(path.join(d, f))); return h.digest('hex').slice(0, 10); })();
const J = new Map(); // id -> jugador
const AFUERA = 5 * 60000, sacados = new Map(); // clave -> hasta cuándo no puede volver a entrar
const chau = (ws, k) => { ws.send(JSON.stringify({ t: 'sacado', min: Math.ceil((sacados.get(k) - Date.now()) / 60000) })); ws.close(); setTimeout(() => ws.terminate(), 1500); };
let sig = 1, host = 0, cfg = { tramo: TRAMOS[0].id, choques: true, rebufo: true, ventaja: false, vueltas: 3, baches: BACHES }, carrera = null, nCarrera = 0, copa = null;
// Reglas de la carrera: las cambia el que dirige y quedan guardadas
const siNo = ['choques', 'rebufo', 'ventaja'], valeV = v => Number.isInteger(v) && v >= 1 && v <= MAXV, elegir = id => { cfg.tramo = conReglas(id, copa ? cfg : sinCopa(cfg)); };
function reglas(m) { for (const k of siNo) if (typeof m?.[k] === 'boolean') cfg[k] = m[k]; if (valeV(m?.vueltas)) cfg.vueltas = m.vueltas; if (valeB(m?.baches) && (copa || m === db.reglas)) cfg.baches = m.baches; elegir(cfg.tramo); }
reglas(db.reglas);
const largos = new Map(), largo = id => { if (!largos.has(id)) { if (largos.size > 200) largos.clear(); largos.set(id, buildTrack(tramoPorId(id)).len); } return largos.get(id); };
const manda = (j, m) => { if (j.ws.readyState === 1) j.ws.send(typeof m === 'string' ? m : JSON.stringify(m)); };
const todos = m => { const s = JSON.stringify(m); for (const j of J.values()) manda(j, s); };
const limpio = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);
const campeonato = () => Object.values(db.camp).sort((a, b) => b.pts - a.pts || b.v - a.v).slice(0, 20).map(c => ({ n: c.n, pts: c.pts, v: c.v }));
// Campeonato armado de antemano: hasta MAXF tramos seguidos, con tabla y puntaje propios. Larga solo cuando todos marcaron LISTO
const fijo = t => TRAMOS.some(x => x.id === t), ordenar = o => Object.entries(o).sort((a, b) => b[1].pts - a[1].pts || b[1].v - a[1].v);
{ const c = db.copa; if (c && Array.isArray(c.tramos) && c.tramos.length > 0 && c.tramos.length <= MAXF && c.tramos.every(fijo) && c.i >= 0 && c.i < c.tramos.length && Object.values(reglasCopa(c)).every(Boolean) && c.tabla) { copa = c; elegir(c.tramos[c.i]); } }
const tablaCopa = c => ordenar(c.tabla).map(([k, x]) => ({ id: [...J.values()].find(j => j.k === k)?.id || 0, n: x.n, pts: x.pts, v: x.v }));
const verCopa = () => copa && { tramos: copa.tramos, i: copa.i, gan: copa.gan, ult: copa.ult, tabla: tablaCopa(copa), ...reglasCopa(copa) };
function guardarCopa(c) { copa = c; db.copa = c; guardar(); }
const desmarcar = () => { plazo = resto = 0; for (const j of J.values()) j.listo = false; };
// Los que miran (esp) no cuentan para largar. Si ya hay al menos la mitad lista, el resto tiene PLAZO para marcar LISTO; si no, pasa a mirar
const PLAZO = +(process.env.PLAZO || 60000), QUIETO = +(process.env.QUIETO || 45000); let plazo = 0, resto = 0; /* resto: lo que quedaba de la cuenta si está en pausa */ const corren = () => [...J.values()].filter(j => !j.esp);
function siListos() {
  const L = corren(), q = L.filter(j => j.listo).length, antes = plazo; if (!copa || carrera || !L.length) { plazo = resto = 0; return; } if (q === L.length) { largar(); return; } if (resto) return;
  plazo = q && q * 2 >= L.length ? plazo || Date.now() + PLAZO : 0; if (plazo !== antes) sala();
}
function aMirar(j, v, porque) {
  j.esp = v; j.listo = false; if (v) { todos({ t: 'chat', n: '', m: `${j.n} pasa a mirar${porque ? ': ' + porque : ''}` }); if (host === j.id) { const o = corren()[0]; if (o) { host = o.id; todos({ t: 'chat', n: '', m: `Ahora dirige ${o.n}` }); } } }
}
// quién tiene la vuelta más rápida y cuántas veces volvió cada uno a la pista
const marcas = () => ({ t: 'marcas', n: carrera.n, v: Object.fromEntries([...carrera.p].filter(([, p]) => p.vr).map(([id, p]) => [id, p.vr])), r: Object.fromEntries([...carrera.p].filter(([, p]) => p.r).map(([id, p]) => [id, p.r])) });
const datosCarrera = () => ({ t: 'largada', n: carrera.n, tramo: carrera.tramo, t0: carrera.t0, choques: cfg.choques, rebufo: cfg.rebufo, ventaja: cfg.ventaja, grilla: Object.fromEntries([...carrera.p].map(([id, p]) => [id, p.slot])), autos: Object.fromEntries([...carrera.p].map(([id, p]) => [id, p.f])) });
const mostrar = j => { manda(j, { ...datosCarrera(), mira: true, llegaron: Object.fromEntries([...carrera.p].filter(([, p]) => p.ms).map(([id, p]) => [id, p.ms])), cierre: carrera.cierre }); manda(j, marcas()); };
function sala() {
  todos({ t: 'sala', host, cfg, corriendo: !!carrera, plazo, pausa: !!resto, copa: verCopa(), camp: campeonato(), rec: (db.records[claveRec(cfg.tramo)] || []).slice(0, 10).map(({ n, ms }) => ({ n, ms })),
    j: [...J.values()].map(j => ({ id: j.id, n: j.n, c: j.c, a: j.a, l: j.l, num: j.num, en: !!(carrera && carrera.p.has(j.id) && !carrera.p.get(j.id).listo), pr: !!j.prac, li: !!j.listo, esp: !!j.esp })) });
}
function record(tr, j, ms) {
  const L = db.records[claveRec(tr)] ||= [], prev = L.find(r => r.k === j.k); if (prev && prev.ms <= ms) return false;
  if (prev) { prev.ms = ms; prev.n = j.n; } else L.push({ k: j.k, n: j.n, ms }); L.sort((a, b) => a.ms - b.ms); L.length = Math.min(L.length, 50); guardar(); return L[0].k === j.k;
}
// El tiempo lo mide el cliente (al milisegundo); el servidor lo contrasta con su propio reloj
const tiempo = (ms, desde, tr) => { const real = Date.now() - desde; if (real < largo(tr) / 62 * 1000) return 0; ms = Math.round(+ms); return Number.isFinite(ms) && Math.abs(ms - real) < 1500 ? ms : real; };

function largar() {
  if (!corren().length) { todos({ t: 'chat', n: '', m: 'Están todos mirando: alguien tiene que volver a correr' }); return; } desmarcar(); const ids = corren().map(j => j.id); for (let i = ids.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0;[ids[i], ids[k]] = [ids[k], ids[i]]; }
  largo(cfg.tramo); carrera = { n: ++nCarrera, tramo: cfg.tramo, t0: Date.now() + ESPERA, p: new Map(), cierre: 0, copa, g: new Grabador(cfg.tramo) };
  ids.forEach((id, slot) => { const j = J.get(id); j.prac = null; j.pos = null; carrera.p.set(id, { j, f: { c: j.c, a: j.a, l: j.l, num: j.num }, /* con qué larga: si después cambia de auto en el garaje, la repetición no se entera */ slot, listo: false, ms: 0, mt: carrera.t0, mx: 0, mz: 0 }); });
  todos(datosCarrera()); sala();
}
function revisar() {
  if (!carrera) return; const ps = [...carrera.p.values()], ya = Date.now();
  for (const p of ps) if (!p.listo && ya - p.mt > QUIETO * .67) { // se fue: avisa y después lo pasa a mirar, así no frena a los demás
    if (ya - p.mt > QUIETO) { p.listo = true; aMirar(p.j, true, 'no se movía'); mostrar(p.j); sala(); } else if (!p.aviso) { p.aviso = true; manda(p.j, { t: 'quieto', s: Math.round(QUIETO * .33 / 1000) }); } }
  if (ps.every(p => p.listo) || (carrera.cierre && Date.now() > carrera.cierre) || Date.now() > carrera.t0 + Math.max(15 * 60000, largo(carrera.tramo) / 15 * 1000)) terminar();
}
function terminar() {
  const c = carrera, power = !!copa && c.copa === copa && copa.i === copa.tramos.length - 1, rg = copa && c.copa === copa ? reglasCopa(copa) : null; carrera = null; const ps = [...c.p.values()].sort((a, b) => (a.ms || 1e12) - (b.ms || 1e12));
  const filas = ps.map((p, i) => {
    const pts = p.ms ? rg ? puntosDe(i, power, rg.pts, rg.extra) : puntosDe(i) : 0;
    if (p.ms) { const k = db.camp[p.j.k] ||= { n: p.j.n, pts: 0, v: 0 }; k.n = p.j.n; k.pts += puntosDe(i); if (i === 0 && ps.length > 1) k.v++; }
    return { id: p.j.id, n: p.j.n, c: p.f.c, ms: p.ms, pen: p.pen || p.r * 5000 || 0, vr: p.vr || 0, pts, rec: !!p.rec };
  });
  const rep = guardarRep(c.g.cerrar(ps.map(p => ({ id: p.j.id, n: p.j.n, c: p.f.c, a: p.f.a, l: p.f.l, num: p.f.num || p.j.id % 99 || 1, ms: p.ms, pen: p.pen }))));
  let final = null; desmarcar();
  if (copa && c.copa === copa) {
    ps.forEach((p, i) => { const k = copa.tabla[p.j.k] ||= { n: p.j.n, pts: 0, v: 0 }; k.n = p.j.n; k.pts += filas[i].pts; if (p.ms && i === 0) k.v++; });
    copa.gan.push(ps[0]?.ms ? ps[0].j.n : ''); copa.ult = { tramo: c.tramo, rep, filas }; copa.i++;
    if (copa.i >= copa.tramos.length) { final = { tabla: tablaCopa(copa), tramos: copa.tramos, gan: copa.gan }; guardarCopa(null); elegir(cfg.tramo); } else elegir(copa.tramos[copa.i]);
  }
  guardar(); sala(); todos({ t: 'resultados', rep, tramo: c.tramo, filas, camp: campeonato(), copa: !!copa, final });
}

wss.on('connection', ws => {
  let j = null; ws.faltas = 0; ws.on('pong', () => ws.faltas = 0); ws.on('error', () => {});
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.t === 'reloj') { ws.send(JSON.stringify({ t: 'reloj', c: m.c, s: Date.now() })); return; }
    if (m.t === 'hola') {
      const datos = { n: limpio(m.n, 14) || 'Piloto', c: Math.abs(m.c | 0) % N_COLORES, a: Math.abs(m.a | 0) % N_AUTOS, l: Math.abs(m.l | 0) % N_LLANTAS, num: Math.max(0, Math.min(99, m.num | 0)) };
      if (j) { Object.assign(j, datos); verMando(j); sala(); return; }
      if (sacados.get(limpio(m.k, 40)) > Date.now()) { chau(ws, limpio(m.k, 40)); return; }
      // la misma persona en dos pestañas: queda la que se abrió última (al reiniciar, la vieja se reconecta sola)
      const pg = Number.isFinite(m.pg) ? m.pg : 0, k = limpio(m.k, 40), doble = k && pg ? [...J.values()].find(o => o.k === k && o.pg) : null, otra = w => { w.send(JSON.stringify({ t: 'otra' })); w.close(); setTimeout(() => w.terminate(), 1500); }; if (doble && doble.pg > pg) { otra(ws); return; } if (doble) J.delete(doble.id);
      if (J.size >= MAX) { ws.send(JSON.stringify({ t: 'lleno', max: MAX })); ws.close(); return; }
      j = { id: sig++, ws, k: limpio(m.k, 40) || 'x' + sig + Math.random(), pos: null, prac: null, pg, ...datos };
      J.set(j.id, j); if (doble) { if (host === doble.id) host = j.id; j.esp = doble.esp; otra(doble.ws); } if (!J.has(host)) host = j.id;
      manda(j, { t: 'bienvenida', id: j.id, v: VER, ip: ips(), puerto: PORT }); manda(j, rocola.ver()); verMando(j); sala(); siListos(); if (!m.v) manda(j, { t: 'chat', n: '', m: 'Hay una versión nueva del juego: apretá F5.' }); return;
    }
    if (!j) return; const p = carrera?.p.get(j.id);
    switch (m.t) {
      case 'p': if (!Array.isArray(m.d) || m.d.length < 9 || m.d.length > 10 || !m.d.every(Number.isFinite)) break; j.pos = m.d.slice(0, 9); j.posT = Date.now(); if (p && Math.hypot(m.d[0] - p.mx, m.d[2] - p.mz) > 3) { p.mx = m.d[0]; p.mz = m.d[2]; p.mt = Math.max(Date.now(), carrera.t0); p.aviso = false; } if (p && m.d.length === 10) { const [x, y, z, yaw, vf, st, , prog, fl, t] = m.d; if (t <= Date.now() - carrera.t0 + 2000 && (!p.ms || t < p.ms - p.pen + 4500)) carrera.g.muestra(j.id, t, x, y, z, yaw, vf, st, prog, fl & 2047); } break;
      case 'cfg': if (j.id !== host || carrera) break; if (!copa && typeof m.tramo === 'string' && tramoPorId(m.tramo)) cfg.tramo = m.tramo; reglas(m); db.reglas = { choques: cfg.choques, rebufo: cfg.rebufo, ventaja: cfg.ventaja, vueltas: cfg.vueltas, baches: cfg.baches }; guardar(); sala(); break;
      case 'largar': if (j.id === host && !carrera) largar(); break;
      case 'copa': if (j.id !== host || carrera || copa || !Array.isArray(m.tramos) || !m.tramos.length || m.tramos.length > MAXF || !m.tramos.every(fijo) || !Object.values(reglasCopa(m)).every(Boolean)) break; desmarcar(); guardarCopa({ tramos: m.tramos, ...reglasCopa(m), i: 0, gan: [], ult: null, tabla: {} }); elegir(m.tramos[0]); sala(); break;
      case 'copafin': if (j.id !== host || !copa) break; guardarCopa(null); elegir(cfg.tramo); desmarcar(); todos({ t: 'chat', n: '', m: j.n + ' canceló el campeonato' }); sala(); break;
      case 'listo': if (!copa || carrera) break; j.listo = m.v !== false; if (j.listo) j.esp = false; sala(); siListos(); break;
      case 'pausa': if (!copa || carrera || !!m.v === !!resto || m.v && !plazo) break; if (m.v) { resto = Math.max(1, plazo - Date.now()); plazo = 0; } else { plazo = Date.now() + Math.max(resto, Math.min(PLAZO, 10000)); resto = 0; } todos({ t: 'chat', n: '', m: j.n + (m.v ? ' puso en pausa la cuenta para largar' : ' reanudó la cuenta para largar') }); sala(); siListos(); break;
      case 'esp': if (p && !p.listo) break; if (!!j.esp !== !!m.v) aMirar(j, !!m.v); sala(); siListos(); break;
      case 'mirar': if (carrera && (!p || p.listo)) mostrar(j); break;
      case 'cortar': if (j.id === host && carrera) terminar(); break;
      case 'reset': if (j.id === host) { db.camp = {}; guardar(); sala(); } break;
      case 'host': if (j.id === host && J.has(m.id)) { host = m.id; sala(); } break;
      case 'sacar': { const q = J.get(m.id); if (j.id !== host || !q || q === j) break; sacados.set(q.k, Date.now() + AFUERA); todos({ t: 'chat', n: '', m: `${j.n} sacó a ${q.n}` }); chau(q.ws, q.k); break; }
      case 'marca': {
        if (!p || p.listo || m.n !== carrera.n) break; const st = tramoPorId(carrera.tramo), v = m.v | 0, r = Math.max(p.r || 0, Math.min(99, m.r | 0)); let cambia = r !== (p.r || 0); p.r = r;
        if (st.vueltas && v >= st.vuelta / 62 * 1000 && v <= Date.now() - carrera.t0 + 1500 + penas(r) && (!p.vr || v < p.vr)) { p.vr = v; cambia = true; } if (cambia) todos(marcas()); break;
      }
      case 'fin': {
        if (!p || p.listo || m.n !== carrera.n) break; let ms = tiempo(m.ms, carrera.t0, carrera.tramo); if (!ms) break;
        p.pen = penas(m.r); ms += p.pen; p.ms = ms; p.listo = true; p.rec = !cfg.ventaja && record(carrera.tramo, j, ms); /* con ventaja no hay récord: no se corre en igualdad */ if (p.rec) guardarFant(carrera.g, carrera.tramo, j, ms, p.pen);
        const puesto = [...carrera.p.values()].filter(q => q.ms && q.ms < ms).length + 1;
        if (!carrera.cierre) carrera.cierre = Date.now() + CIERRE;
        todos({ t: 'llego', id: j.id, name: j.n, ms, puesto, rec: p.rec, cierre: carrera.cierre }); sala(); revisar(); break;
      }
      case 'abandono': if (p && !p.listo) { p.listo = true; todos({ t: 'chat', n: '', m: j.n + ' abandonó' }); sala(); revisar(); } break;
      case 'prac': j.pos = null; j.prac = m.tramo && tramoPorId(m.tramo) && (!p || p.listo) ? { tramo: m.tramo, t0: Date.now() + (Math.max(0, Math.min(5000, m.en | 0))), g: new Grabador(m.tramo) } : null; sala(); break;
      case 'tiron': if (Number.isFinite(m.ms) && Number.isFinite(m.l)) console.log(`tirón ${new Date().toLocaleTimeString()} ${j.n}: ${m.ms | 0} ms, ${m.l | 0} latidos`); break;
      case 'pp': if (j.prac && Array.isArray(m.d) && m.d.length === 9 && m.d.every(Number.isFinite) && m.d[0] <= Date.now() - j.prac.t0 + 2000) { const [t, x, y, z, yaw, vf, st, prog, fl] = m.d; j.prac.g.muestra(j.id, t, x, y, z, yaw, vf, st, prog, fl & 2047); } break;
      case 'pracfin': { if (!j.prac) break; const { tramo, t0, g } = j.prac, real = tiempo(m.ms, t0, tramo), ms = real && real + penas(m.r); j.prac = null; if (!ms) break; const rec = record(tramo, j, ms); if (rec) guardarFant(g, tramo, j, ms, penas(m.r)); if (rec) todos({ t: 'chat', n: '', m: `¡${j.n} hizo récord en ${tramoPorId(tramo).nombre}!` }); manda(j, { t: 'pracok', ms, tramo, rec: rec, top: db.records[claveRec(tramo)].slice(0, 5).map(({ n, ms }) => ({ n, ms })) }); sala(); break; }
      case 'roc': enRocola(j, m); break;
      case 'mando': guardarMando(j, m); break;
      case 'rep': if (typeof m.id === 'string') marcarRep(j, m.id, m.g !== false); break;
      case 'chat': { const s = limpio(m.m, 120); if (s) todos({ t: 'chat', n: j.n, c: j.c, m: s }); break; }
    }
  });
  ws.on('close', cod => { if (!j) return; console.log(`salió ${new Date().toLocaleTimeString()} ${j.n}: ${ws.corte || 'código ' + cod}`); J.delete(j.id); const p = carrera?.p.get(j.id); if (p && !p.listo) p.listo = true; if (host === j.id) host = J.keys().next().value || 0; sala(); revisar(); if (!resto) siListos(); /* en pausa se lo espera aunque se le haya cortado */ });
});
setInterval(() => { // posiciones a 20 Hz
  if (!carrera) return; const d = []; for (const [id, p] of carrera.p) if (p.j.pos && J.has(id)) d.push([id, ...p.j.pos, Math.min(5000, Date.now() - p.j.posT)]);
  if (d.length) todos({ t: 'pos', s: Date.now(), n: carrera.n, d }); revisar();
}, 50);
setInterval(() => { if (!plazo || Date.now() < plazo) return; plazo = 0; for (const j of corren()) if (!j.listo) aMirar(j, true, 'no marcó LISTO'); sala(); siListos(); }, 500);
// Sigue ahí? Un corte corto del túnel no saca a nadie: recién se va el que no contesta por unos 30 segundos. Si el que se trabó fue el servidor, esa ronda no cuenta
let ronda = Date.now(); setInterval(() => { const ya = Date.now(), tarde = ya - ronda - LATIDO; ronda = ya; if (tarde > 1500) console.log(`servidor trabado ${new Date().toLocaleTimeString()}: ${tarde} ms`); for (const w of wss.clients) { if (tarde > 1500) w.faltas = 0; if (w.faltas >= 4) { w.corte = 'sin respuesta'; w.terminate(); continue; } w.faltas++; w.ping(); } }, LATIDO);

function ips() { const o = []; for (const [n, L] of Object.entries(os.networkInterfaces())) for (const a of L) if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254')) o.push({ a: a.address, v: /virtual|vethernet|vmware|vbox|wsl|docker|tailscale|zerotier|radmin|hamachi/i.test(n) || a.address.startsWith('192.168.56.') }); return o.sort((a, b) => a.v - b.v).map(x => x.a); }
server.on('error', e => { console.log(e.code === 'EADDRINUSE' ? `\n  El puerto ${PORT} ya está en uso. ¿Ya tenés el servidor abierto en otra ventana?\n  Si no, probá otro puerto:  set PORT=3001 && node server.js\n` : e); process.exit(1); });
wss.on('error', () => {});
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  RALLY REVANCHA - servidor LAN listo\n\n  En esta PC:      http://127.0.0.1:${PORT}`); for (const a of ips()) console.log(`  Los demás:       http://${a}:${PORT}`);
  console.log('\n  Si a los demás no les abre, permití Node.js en el Firewall de Windows (redes privadas).\n  Dejá esta ventana abierta mientras juegan. Ctrl+C para cerrar.\n');
});
