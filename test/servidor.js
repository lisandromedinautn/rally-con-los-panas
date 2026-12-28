// Prueba el protocolo con clientes reales contra un servidor aparte
import { spawn } from 'node:child_process'; import os from 'node:os'; import fs from 'node:fs'; import path from 'node:path'; import assert from 'node:assert'; import WebSocket from 'ws'; import { TRAMOS } from '../public/js/stages.js';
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
  // sacar a alguien: solo el que dirige, no a sí mismo, y no vuelve enseguida
  { const d = await con('Dani', 'kd'); await w(60); c.tx({ t: 'sacar', id: d.id }); a.tx({ t: 'sacar', id: a.id }); await w(80); assert.equal(a.last('sala').j.length, 3); let cerro = false; d.s.on('close', () => cerro = true); a.tx({ t: 'sacar', id: d.id }); await w(200); assert.equal(d.last('sacado').min, 5); assert(cerro); assert.equal(a.last('sala').j.length, 2);
    const s2 = new WebSocket('ws://localhost:' + PORT), v = []; s2.on('message', r => v.push(JSON.parse(r).t)); s2.on('open', () => s2.send(JSON.stringify({ t: 'hola', n: 'Dani', k: 'kd' }))); await w(200); assert.deepEqual(v, ['sacado']); assert.equal(a.last('sala').j.length, 2); }
  // campeonato de 5 tramos
  const CT = ['f1-costanera', 'f3-lago', 'f1-caracol', 'f4-medano', 'f1-triangulo'].filter(t => TRAMOS.some(x => x.id === t)); for (const t of TRAMOS) if (CT.length < 5 && !CT.includes(t.id)) CT.push(t.id);
  c.tx({ t: 'copa', tramos: CT }); a.tx({ t: 'copa', tramos: CT.slice(1) }); a.tx({ t: 'copa', tramos: [...CT.slice(1), 'azar-3'] }); await w(80); assert(!a.last('sala').copa, 'solo el host y con 5 tramos válidos');
  a.tx({ t: 'copa', tramos: CT }); await w(80); assert.equal(c.last('sala').copa.i, 0); assert.equal(c.last('sala').cfg.tramo, CT[0]); a.tx({ t: 'cfg', tramo: CT[3] });
  const nl = () => a.m.filter(x => x.t === 'largada').length, nr = () => a.m.filter(x => x.t === 'resultados').length;
  for (let i = 0; i < 5; i++) {
    const l0 = nl(), r0 = nr(); a.tx({ t: 'listo' }); await w(80); assert.equal(nl(), l0, 'no larga hasta que estén todos'); assert.equal(a.last('sala').j.find(j => j.id === a.id).li, true); if (i === 1) { a.tx({ t: 'listo', v: false }); c.tx({ t: 'listo' }); await w(80); assert.equal(nl(), l0, 'se puede sacar el listo'); a.tx({ t: 'listo' }); } else if (i === 2) a.tx({ t: 'largar' }); else c.tx({ t: 'listo' });
    for (let q = 0; q < 80 && nl() === l0; q++) await w(25); assert.equal(nl(), l0 + 1, 'larga con todos listos'); assert.equal(a.last('largada').tramo, CT[i]); a.tx({ t: 'abandono' }); c.tx({ t: 'abandono' }); for (let q = 0; q < 80 && nr() === r0; q++) await w(25); await w(60); assert.equal(nr(), r0 + 1); const s = a.last('sala'), r = a.last('resultados');
    assert(s.j.every(j => !j.li), 'el listo se borra'); if (i < 4) { assert.equal(r.copa, true); assert.equal(s.copa.i, i + 1); assert.equal(s.cfg.tramo, CT[i + 1]); assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'd.json'))).copa.i, i + 1); } else { assert.equal(r.final.tabla.length, 2); assert.equal(s.copa, null); }
  }
  assert(!JSON.stringify(a.m).includes('"kc"'), 'no se filtran las claves'); a.tx({ t: 'copa', tramos: CT }); a.tx({ t: 'listo' }); await w(80); a.tx({ t: 'copafin' }); await w(80); assert.equal(a.last('sala').copa, null); a.tx({ t: 'copa', tramos: CT }); c.tx({ t: 'listo' }); await w(80); const cl = c.m.filter(x => x.t === 'largada').length;
  a.s.close(); for (let q = 0; q < 80 && c.m.filter(x => x.t === 'largada').length === cl; q++) await w(25); assert.equal(c.last('sala').host, c.id, 'el host pasa a otro'); assert.equal(c.m.filter(x => x.t === 'largada').length, cl + 1, 'si se va el que faltaba, larga'); c.tx({ t: 'abandono' }); await w(80); c.tx({ t: 'copafin' });
  for (const u of ['/', '/lib/three.module.js', '/lib/three.core.js', '/js/track.js']) assert.equal((await fetch(`http://localhost:${PORT}${u}`)).status, 200, u);
  for (const u of ['/..%2fserver.js', '/%2e%2e%2fpackage.json', '/lib/..%2f..%2f..%2fpackage.json']) assert.notEqual((await fetch(`http://localhost:${PORT}${u}`)).status, 200, u);
  fs.writeFileSync(path.join(dir, 'Tema 🎵 ñandú.mp3'), Buffer.alloc(1000, 7)); const mu = 'http://localhost:' + PORT + '/musica/'; const ml = await (await fetch(mu + 'lista.json')).json(); assert.equal(ml.length, 1); assert.equal(ml[0].t, 'Tema ñandú');
  const mr = await fetch(mu + encodeURIComponent(ml[0].f), { headers: { range: 'bytes=100-299' } }); assert.equal(mr.status, 206); assert.equal((await mr.arrayBuffer()).byteLength, 200); assert.equal((await fetch(mu + encodeURIComponent(ml[0].f), { headers: { range: 'bytes=5000-' } })).status, 416);
  for (const u of ['d.json', '..%2fserver.js', '%2e%2e%2f%2e%2e%2fpackage.json']) assert.equal((await fetch(mu + u)).status, 404, u);
  console.log('OK servidor');
} catch (e) { console.log('MAL', e); process.exitCode = 1; } finally { sp.kill(); await w(200); fs.rmSync(dir, { recursive: true, force: true }); process.exit(); }
