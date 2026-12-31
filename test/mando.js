// Joysticks de mentira: el estándar tiene que manejar como siempre y uno desconocido tiene que poder asignarse
import assert from 'node:assert';
import { ORIGINAL, asignar, clavePad, claveNombre, claveValida, conectados, crearCaptura, giro, leer, leerMenu, limpiarPerfil, limpiarTodo, mezclar } from '../public/js/mando.js';
const pad = (o = {}) => ({ index: 0, id: 'Volante (Vendor: 046d Product: c24f)', mapping: '', connected: true, axes: [0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ value: 0 })), ...o });
const xbox = (axes, bot = {}) => { const p = pad({ index: 1, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', mapping: 'standard', axes }); for (const i in bot) p.buttons[i] = { value: bot[i] }; return p; };
const L = (p, D = {}) => leer(conectados([p]), D), captar = (a, pasos) => { const c = crearCaptura(a); let t = 0, r = null; for (const [p, ms] of pasos) for (const fin = t + ms; t < fin && !r; t += 16) r = c(conectados([p]), t); return r?.b; };
// de fábrica: igual que antes de poder configurarlo
for (const x of [-1, -.5, -.13, .05, .3, .8, 1]) { const v = L(xbox([x, 0, 0, 0])).steer, a = Math.abs(x) > .12 ? Math.sign(x) * ((Math.abs(x) - .12) / .88) ** 1.4 : 0; assert(Math.abs(v - a) < 1e-9, 'doblar ' + x); }
{ const r = L(xbox([.9, 0, 0, 0], { 14: 1, 7: 1, 6: .5, 0: 1, 3: 1, 9: 1 })); assert.equal(r.steer, -1); assert.equal(r.gas, 1); assert(r.freno > .4 && r.freno < .5); assert(r.mano && r.volver && r.pausa && !r.cam && !r.esp); }
for (const s of [.5, 1, 2, 3]) { assert.equal(giro(1, .12, s), 1); assert.equal(giro(.1, .12, s), 0); } assert(giro(.5, .12, 2) > giro(.5, .12, 1) && giro(.5, .12, .5) < giro(.5, .12, 1));
// desconocido sin asignar: no hace nada, aunque los pedales descansen a fondo
assert.deepEqual(L(pad({ axes: [.4, 1, -1] })), { steer: 0, gas: 0, freno: 0, mano: false, volver: false, cam: false, esp: false, pausa: false });
// pedal que descansa en 1 y, hasta moverlo, figura en 0
conectados([]); const nada = pad(), quieto = pad({ axes: [0, 1, 1] }), gas = pad({ axes: [0, -1, 1] });
const bg = captar('gas', [[nada, 100], [quieto, 100], [gas, 400], [quieto, 400]]); assert.deepEqual(bg, { e: 1, r: 1, f: -1 });
{ const D = { [clavePad(nada)]: { ...ORIGINAL, ts: 1, b: { gas: bg } } }; conectados([]); assert.equal(L(nada, D).gas, 0, 'no acelera solo al conectar'); assert.equal(L(quieto, D).gas, 0); assert.equal(L(gas, D).gas, 1); assert(Math.abs(L(pad({ axes: [0, 0, 1] }), D).gas - .45 / .95) < 1e-9); }
conectados([quieto]); assert.equal(captar('gas', [[quieto, 50], [gas, 1000]]), undefined, 'espera a que se suelte');
assert.deepEqual(captar('doblar', [[pad({ axes: [.1, 1, 1] }), 50], [pad({ axes: [.6, 1, 1] }), 50]]), { e: 0, r: 0, f: 1 }); assert.deepEqual(captar('doblar', [[pad({ axes: [.1, 1, 1] }), 50], [pad({ axes: [-.6, 1, 1] }), 50]]), { e: 0, r: 0, f: -1 });
// cruceta digital que descansa justo en 0 y salta de golpe: no tiene que quedar al revés
for (const [a, e, v] of [['doblar', 0, 1], ['gas', 1, -1]]) { conectados([]); const q = pad({ axes: [0, 0, 0].map((_, i) => i === e ? v : 0) }); assert.deepEqual(captar(a, [[nada, 100], [q, 300], [nada, 400]]), { e, r: 0, f: v }); }
// botón ya apretado al empezar no cuenta; gatillo que manda botón y eje: gana el eje
const con = (i, axes = [0, 1, 1]) => { const p = pad({ axes }); p.buttons[i] = { value: 1 }; return p; };
assert.equal(captar('mano', [[con(4), 300]]), undefined); assert.deepEqual(captar('mano', [[quieto, 50], [con(4), 50]]), { b: 4 }); assert.deepEqual(captar('gas', [[quieto, 50], [con(7), 200], [quieto, 700]]), { b: 7 });
assert.deepEqual(captar('gas', [[quieto, 50], [con(7, [0, -1, 1]), 200], [quieto, 700]]), { e: 1, r: 1, f: -1 });
// cruceta como eje: derecha también vale en diagonal, y suelta no
{ const h = v => pad({ axes: [0, 0, v] }), b = captar('der', [[h(9 / 7), 50], [h(-3 / 7), 50]]); assert.deepEqual(b, { h: 2, k: 2 }); const D = { [clavePad(nada)]: { ...ORIGINAL, ts: 1, b: { der: b } } }; for (const [v, s] of [[-3 / 7, 1], [-5 / 7, 1], [-1 / 7, 1], [-1, 0], [5 / 7, 0], [9 / 7, 0], [23 / 7, 0], [0, 0]]) assert.equal(L(h(v), D).steer, s, 'cruceta ' + v); }
// un control no queda en dos acciones; acelerar y frenar pueden compartir eje, uno para cada lado
{ const r = asignar(ORIGINAL, 'cam', { b: 0 }); assert.deepEqual(r.sacados, ['mano']); assert.equal(r.q.b.mano, undefined); assert.deepEqual(ORIGINAL.b.mano, { b: 0 }); const a = asignar({ ...ORIGINAL, b: { gas: { e: 1, r: 0, f: -1 } } }, 'freno', { e: 1, r: 0, f: 1 }); assert.deepEqual(a.sacados, []); assert.deepEqual(asignar(ORIGINAL, 'gas', { e: 0, r: 0, f: 1 }).sacados, ['doblar']); }
// volante y pedalera por USB separados manejan juntos
{ const v = pad({ axes: [1, 0, 0] }), p = pad({ index: 1, id: 'Pedalera (Vendor: 1234 Product: 0001)', axes: [-1] }), D = { [clavePad(v)]: { ...ORIGINAL, b: { doblar: { e: 0, r: 0, f: 1 } } }, [clavePad(p)]: { ...ORIGINAL, b: { gas: { e: 0, r: 1, f: -1 } } } }, r = leer(conectados([v, p]), D); assert.equal(r.steer, 1); assert.equal(r.gas, 1); }
// menús
{ const M = (p, D = {}, pr) => { const { x, y, ok, atras, pausa } = leerMenu(conectados([p]), D, pr); return [x, y, +ok, +atras, +pausa]; };
  assert.deepEqual(M(xbox([.2, .9, 0, 0])), [0, 1, 0, 0, 0]); assert.deepEqual(M(xbox([.2, .9, 0, 0]), {}, true), [0, 0, 0, 0, 0]); assert.deepEqual(M(xbox([0, 0], { 14: 1, 0: 1 }), {}, true), [-1, 0, 1, 0, 0]); assert.deepEqual(M(xbox([0, 0], { 12: 1, 1: 1 })), [0, -1, 0, 1, 0]);
  const D = { [clavePad(nada)]: { ...ORIGINAL, b: { gas: { e: 1, r: 1, f: -1 }, freno: { e: 2, r: 1, f: -1 }, doblar: { e: 0, r: 0, f: 1 }, mano: { b: 4 }, pausa: { b: 9 } } } }; assert.deepEqual(M(quieto, D), [0, 0, 0, 0, 0]); assert.deepEqual(M(gas, D), [0, -1, 0, 0, 0]); assert.deepEqual(M(pad({ axes: [-.9, 1, 1] }), D), [-1, 0, 0, 0, 0]); assert.deepEqual(M(con(4), D), [0, 0, 1, 0, 0]); assert.deepEqual(M(con(4), D, true), [0, 0, 0, 0, 0]); assert.deepEqual(M(con(9), D, true), [0, 0, 0, 0, 1]); assert.deepEqual(M(quieto), [0, 0, 0, 0, 0]); }
// perfiles
assert(claveValida(clavePad(nada)) && claveValida(clavePad(xbox([0]))) && claveValida(clavePad(pad({ id: 'Ñandú™ <b>' })))); assert(!claveValida('__proto__')); assert.equal(clavePad(pad({ id: '46d-c24f-G29' })), 'f:046d-c24f'); assert.equal(claveNombre(' Ana<b> '), 'n:anab');
assert.equal(limpiarPerfil({ ts: NaN }), null); assert.deepEqual(limpiarPerfil({ ts: 3, o: 1, b: 9 }), { ts: 3, o: 1 }); assert.deepEqual(limpiarPerfil({ ts: 3, zm: 9, b: { gas: { e: 0, r: 1, f: 1 } } }), { ts: 3, b: {}, zm: .12, zp: .05, s: 1 }); assert.deepEqual(limpiarTodo(null), {});
assert.deepEqual(mezclar({ a: { ts: 5 }, b: { ts: 1 } }, { a: { ts: 4 }, b: { ts: 2 }, c: { ts: 1 } }), { a: { ts: 5 }, b: { ts: 2 }, c: { ts: 1 } });
console.log('OK mando');
