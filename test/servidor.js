// Prueba el protocolo con clientes reales contra un servidor aparte
import { spawn } from 'node:child_process'; import os from 'node:os'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert'; import WebSocket from 'ws';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rally-')), PORT = 3977, w = ms => new Promise(r => setTimeout(r, ms));
const sp = spawn(process.execPath, ['server.js'], { env: { ...process.env, PORT, DATOS: path.join(dir, 'd.json'), ESPERA: 300, MUSICA: dir, REPLAYS: path.join(dir, 'reps'), CIERRE: 1500 }, stdio: 'inherit' });
const con = (n, k) => new Promise((ok, no) => { const s = new WebSocket('ws://localhost:' + PORT), c = { s, m: [], tx: o => s.send(JSON.stringify(o)), last: t => c.m.filter(x => x.t === t).pop() }; s.on('message', r => { const m = JSON.parse(r); c.m.push(m); if (m.t === 'bienvenida') { c.id = m.id; ok(c); } }); s.on('open', () => c.tx({ t: 'hola', n, k, c: 1, a: 0 })); s.on('error', no); });
try {
  await w(900); const a = await con('Ana<b>', 'ka'), b = await con('Beto', 'kb'), c = await con('Caro', 'kc'); await w(100);
  assert.equal(a.last('sala').host, a.id); assert.equal(a.last('sala').j[0].n, 'Anab');
  b.tx({ t: 'largar' }); b.tx({ t: 'cfg', tramo: 'f3-lago' }); a.s.send('basura{'); a.tx(null); await w(100);
  assert(!b.last('largada'), 'solo el host larga'); assert.equal(a.last('sala').cfg.tramo, 'f1-caracol');
  a.tx({ t: 'cfg', tramo: 'f3-lago', choques: false }); a.tx({ t: 'largar' }); for (let i = 0; i < 60 && !c.last('largada'); i++) await w(50);
  const L = c.last('largada'); assert.equal(L.tramo, 'f3-lago'); assert.equal(new Set(Object.values(L.grilla)).size, 3);
  a.tx({ t: 'p', d: [1, 2, 3, 0, 0, 0, 5, 9, 0] }); await w(400); assert.equal(b.last('pos').d[0][0], a.id);
  a.tx({ t: 'fin', n: L.n, ms: 1000 }); await w(100); assert(!a.last('llego'), 'tiempo imposible rechazado');
  b.s.close(); await w(100); a.tx({ t: 'abandono' }); c.tx({ t: 'abandono' }); for (let i = 0; i < 60 && !a.last('resultados'); i++) await w(50); await w(50);
  assert.equal(a.last('resultados').filas.length, 3); assert.equal(a.last('sala').corriendo, false);
  a.tx({ t: 'largar' }); for (let i = 0; i < 60 && !a.last('largada')?.grilla || a.last('largada') === L; i++) await w(50); await w(350); for (let i = 0; i < 40; i++) { a.tx({ t: 'p', d: [i, 1, i * 2, 6.2 + i * .01, 10, .1, 0, 24 + i, 1, i * 100] }); await w(15); } a.tx({ t: 'p', d: [0, 0, 0, 0, 0, 0, 0, 0, 0, 9e9] }); a.tx({ t: 'abandono' }); c.tx({ t: 'abandono' }); await w(300);
  const rid = a.last('resultados').rep; assert(rid, 'la carrera deja replay'); const rl = await (await fetch(`http://localhost:${PORT}/replays/lista.json`)).json(); assert.equal(rl[0].id, rid); const { decodificar, leer } = await import('../public/js/replay.js'), rd = await (await fetch(`http://localhost:${PORT}/replays/${rid}`)).json(), rs = decodificar(rd.autos[0].d); assert.equal(rd.autos.length, 1); assert(rs.n >= 20 && rs.t[rs.n - 1] < 5000, 'muestras ' + rs.n); const ro = leer(rs, 550, 0, {}); assert(Math.abs(ro.x - 5.5) < .05 && Math.abs(ro.z - 11) < .05, JSON.stringify(ro)); assert(fs.existsSync(path.join(dir, 'reps', rid + '.rep')) || (await w(300), fs.existsSync(path.join(dir, 'reps', rid + '.rep')))); assert.equal((await fetch(`http://localhost:${PORT}/replays/..%2f..%2fserver.js`)).status, 404);
  a.s.close(); await w(100); assert.equal(c.last('sala').host, c.id, 'el host pasa a otro');
  for (const u of ['/', '/lib/three.module.js', '/lib/three.core.js', '/js/track.js']) assert.equal((await fetch(`http://localhost:${PORT}${u}`)).status, 200, u);
  for (const u of ['/..%2fserver.js', '/%2e%2e%2fpackage.json', '/lib/..%2f..%2f..%2fpackage.json']) assert.notEqual((await fetch(`http://localhost:${PORT}${u}`)).status, 200, u);
  fs.writeFileSync(path.join(dir, 'Tema 🎵 ñandú.mp3'), Buffer.alloc(1000, 7)); const mu = 'http://localhost:' + PORT + '/musica/'; const ml = await (await fetch(mu + 'lista.json')).json(); assert.equal(ml.length, 1); assert.equal(ml[0].t, 'Tema ñandú');
  const mr = await fetch(mu + encodeURIComponent(ml[0].f), { headers: { range: 'bytes=100-299' } }); assert.equal(mr.status, 206); assert.equal((await mr.arrayBuffer()).byteLength, 200); assert.equal((await fetch(mu + encodeURIComponent(ml[0].f), { headers: { range: 'bytes=5000-' } })).status, 416);
  for (const u of ['d.json', '..%2fserver.js', '%2e%2e%2f%2e%2e%2fpackage.json']) assert.equal((await fetch(mu + u)).status, 404, u);
  console.log('OK servidor');
} catch (e) { console.log('MAL', e); process.exitCode = 1; } finally { sp.kill(); await w(200); fs.rmSync(dir, { recursive: true, force: true }); process.exit(); }
