// Joysticks y volantes: lectura, asignación de controles y perfiles. Sin DOM: también lo usan el servidor (para validar) y las pruebas
// Un control asignado es { b: botón } o { e: eje, r: valor en reposo, f: valor a fondo } o { h: eje, k: 0..7 } (cruceta que llega como un eje)
export const ACCIONES = [['gas', 'Acelerar'], ['freno', 'Frenar'], ['doblar', 'Doblar'], ['izq', 'Izquierda (botón)'], ['der', 'Derecha (botón)'], ['mano', 'Freno de mano'], ['volver', 'Volver a la pista'], ['cam', 'Cámara'], ['esp', 'Espejo'], ['pausa', 'Pausa']];
export const ORIGINAL = { zm: .12, zp: .05, s: 1, b: { gas: { b: 7 }, freno: { b: 6 }, doblar: { e: 0, r: 0, f: 1 }, izq: { b: 14 }, der: { b: 15 }, mano: { b: 0 }, volver: { b: 3 }, cam: { b: 2 }, esp: { b: 8 }, pausa: { b: 9 } } };
// a uno que el navegador no reconoce no se le adivina nada: un pedal puede descansar en 1 y saldría acelerando solo
const VACIO = { ...ORIGINAL, b: {} };
export const RANGO = { zm: [0, .5], zp: [0, .5], s: [.5, 3] }, MAXPERF = 8;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), red = v => Math.round(v * 1000) / 1000;

export const estandar = p => p.mapping === 'standard';
// de qué modelo es: marca y producto, que no cambian con el puerto USB. Firefox numera distinto los ejes de los no reconocidos: van aparte
const claves = new Map();
export function clavePad(p) {
  const q = p.mapping + '|' + p.id; if (claves.has(q)) return claves.get(q);
  const ff = /^([0-9a-f]{1,4})-([0-9a-f]{1,4})-/i.exec(p.id), m = /Vendor: ([0-9a-f]{4}) Product: ([0-9a-f]{4})/i.exec(p.id) || ff;
  const n = /xinput/i.test(p.id) ? 'xinput' : m ? m[1].padStart(4, '0').toLowerCase() + '-' + m[2].padStart(4, '0').toLowerCase() : p.id.replace(/[^\w]+/g, ' ').trim().slice(0, 40) || 'joystick';
  const k = (estandar(p) ? 's:' : ff ? 'f:' : 'x:') + n; claves.set(q, k); return k;
}
export const nombrePad = p => (/xinput/i.test(p.id) ? 'Control de Xbox' : p.id.replace(/\s*\((?:STANDARD|Vendor|XInput).*$/i, '').replace(/^[0-9a-f]{1,4}-[0-9a-f]{1,4}-/i, '').trim().slice(0, 44)) || 'Joystick';
// así se guarda el nombre del jugador; el prefijo evita choques con nombres internos de los objetos
export const claveNombre = n => 'n:' + String(n ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 14).toLowerCase();

// hasta que se mueve por primera vez, el navegador puede informar 0 en un pedal que descansa en 1: se recuerda qué ejes ya dieron señales
const vistos = new Map();
export function conectados(L) {
  if (!L) try { L = navigator.getGamepads?.() || []; } catch { L = []; }
  const r = []; for (let i = 0; i < L.length; i++) {
    const p = L[i]; if (!p || !p.connected || !p.axes.length && !p.buttons.length) continue;
    let q = vistos.get(p.index); if (!q || q.id !== p.id) vistos.set(p.index, q = { id: p.id, v: [] });
    for (let e = 0; e < p.axes.length; e++) if (p.axes[e] !== 0) q.v[e] = true; r.push(p);
  } for (const i of vistos.keys()) if (!r.some(p => p.index === i)) vistos.delete(i); return r;
}
const vivo = (p, e) => !!vistos.get(p.index)?.v[e];
const rumbo = v => v === 0 || Math.abs(v) > 1.05 ? -1 : Math.round((v + 1) * 3.5); // cruceta: 0 arriba, 2 derecha, 4 abajo, 6 izquierda
export function valor(p, b) {
  if (!b) return 0; if ('b' in b) return p.buttons[b.b]?.value || 0;
  if ('h' in b) { const k = rumbo(p.axes[b.h] ?? 0), d = Math.abs(k - b.k); return k >= 0 && Math.min(d, 8 - d) <= 1 ? 1 : 0; }
  const v = p.axes[b.e]; if (v === undefined || !vivo(p, b.e) && b.r) return 0; return lim((v - b.r) / (b.f - b.r), -1, 1);
}
const zona = (v, z) => v <= z ? 0 : (v - z) / (1 - z);
// más sensibilidad: se llega a fondo con menos giro. Menos: más suave cerca del centro, pero a fondo dobla igual
export function giro(x, zm, s) { const t = zona(Math.abs(x), zm); return t ? Math.sign(x) * (s >= 1 ? Math.min(1, t * s) ** 1.4 : t ** (1.4 / s)) : 0; }
export const perfil = (p, D) => { const q = D[clavePad(p)]; return q && !q.o ? q : estandar(p) ? ORIGINAL : VACIO; };
// todos los conectados manejan a la vez: hay volantes con la pedalera o el freno de mano por USB aparte
export function leer(P, D) {
  const r = { steer: 0, gas: 0, freno: 0, mano: false, volver: false, cam: false, esp: false, pausa: false };
  for (const p of P) {
    const q = perfil(p, D), v = a => valor(p, q.b[a]), si = a => v(a) > .5, x = si('izq') ? -1 : si('der') ? 1 : giro(v('doblar'), q.zm, q.s);
    if (Math.abs(x) > Math.abs(r.steer)) r.steer = x; for (const a of ['gas', 'freno']) r[a] = Math.max(r[a], zona(v(a), q.zp)); for (const a of ['mano', 'volver', 'cam', 'esp', 'pausa']) r[a] ||= si(a);
  } return r;
}

// En los menús. Los reconocidos usan siempre cruceta o stick, A y B. Los demás, lo que tengan asignado: doblar, acelerar (sube), frenar (baja), freno de mano (elige) y pausa (vuelve)
// probando: en la pestaña Joystick se mueve todo para ver si quedó bien, así que ahí no cuentan sticks, volantes ni pedales
export function leerMenu(P, D, probando) {
  const r = { x: 0, y: 0, ok: false, atras: false, pausa: false };
  for (const p of P) {
    let x = 0, y = 0; const q = perfil(p, D), si = a => valor(p, q.b[a]) > .6;
    if (estandar(p)) { const B = i => p.buttons[i]?.value > .5; x = B(15) - B(14); y = B(13) - B(12); if (!x && !y && !probando) { const [h = 0, v = 0] = p.axes; if (Math.max(Math.abs(h), Math.abs(v)) > .55) Math.abs(h) > Math.abs(v) ? x = Math.sign(h) : y = Math.sign(v); } r.ok ||= B(0); r.atras ||= B(1); }
    else { if (!probando) { const g = giro(valor(p, q.b.doblar), q.zm, 1); x = si('der') || g > .4 ? 1 : si('izq') || g < -.4 ? -1 : 0; y = si('freno') - si('gas'); r.ok ||= si('mano'); } r.pausa ||= si('pausa'); }
    if (x) y = 0; if (!r.x && !r.y) { r.x = x; r.y = y; }
  } return r;
}

// ---------- asignar ----------
// Espera a que se use un control. Un eje se da por bueno recién al soltarlo: ahí se sabe dónde descansa y hasta dónde llega
export function crearCaptura(accion) {
  const E = new Map(), pedal = accion === 'gas' || accion === 'freno';
  return (P, now) => {
    for (const p of P) {
      let q = E.get(p.index); if (!q || q.id !== p.id) { E.set(p.index, { id: p.id, bot: p.buttons.map(b => b.value > .5), ax: p.axes.map((v, e) => ({ s: v, pk: v, u: v, tu: now, nuevo: !vivo(p, e) && !estandar(p), cruz: Math.abs(v) > 1.05 })), b: -1, tb: 0 }); continue; }
      const salto = p.axes.filter((v, e) => q.ax[e]?.nuevo && Math.abs(v) >= .5).length > 1; // el primer informe trae todos los ejes juntos; uno solo que salta es alguien moviéndolo
      let mejor = null, dm = .35; for (let e = 0; e < p.axes.length; e++) {
        const v = p.axes[e], a = q.ax[e]; if (!a) continue; if (Math.abs(v) > 1.05) { a.cruz = true; a.s = a.pk = v; continue; }
        if (a.cruz) { const k = rumbo(v); if (accion !== 'doblar' && k >= 0 && k % 2 === 0) return { p, b: { h: e, k } }; continue; }
        if (a.nuevo && v !== 0) { a.nuevo = false; if (salto) { a.s = a.pk = a.u = v; a.tu = now; } }
        if (accion === 'doblar') { const d = Math.abs(v - a.s); if (d >= dm) { dm = d; mejor = { p, b: { e, r: 0, f: Math.sign(v - a.s) } }; } continue; }
        if (Math.abs(v - a.s) > Math.abs(a.pk - a.s)) a.pk = v; if (Math.abs(v - a.u) > .04) { a.u = v; a.tu = now; }
        if (Math.abs(a.pk - a.s) >= .5 && Math.abs(v - a.s) < .2 && now - a.tu > 200) { const r = Math.abs(v) < .2 ? 0 : red(v); return { p, b: { e, r, f: r ? red(a.pk) : Math.sign(a.pk) } }; }
      }
      if (accion === 'doblar') { if (mejor) return mejor; continue; }
      for (let i = 0; i < p.buttons.length; i++) { const on = p.buttons[i].value > .5; if (on && !q.bot[i]) { if (!pedal || estandar(p)) return { p, b: { b: i } }; if (q.b < 0) q.b = i; } q.bot[i] = on; }
      // hay gatillos que mandan botón y eje a la vez: para acelerar y frenar se le da tiempo al eje, que es gradual
      if (q.b >= 0) { if (q.bot[q.b]) q.tb = now; else if (now - q.tb > 450) return { p, b: { b: q.b } }; }
    } return null;
  };
}
const choca = (a, b) => a && b && ('b' in a ? a.b === b.b : 'h' in a ? a.h === b.h && a.k === b.k : a.e === b.e && ((a.f - a.r) * (b.f - b.r) > 0 || a.r !== b.r));
// devuelve el perfil con el cambio y a qué otras acciones se les sacó ese control
export function asignar(q, accion, b) {
  const n = { ...q.b }, sacados = []; delete n[accion];
  if (b) { for (const [a] of ACCIONES) if (n[a] && (choca(b, n[a]) || (accion === 'doblar' || a === 'doblar') && 'e' in b && b.e === n[a].e)) { delete n[a]; sacados.push(a); } n[accion] = b; }
  return { q: { ...q, b: n }, sacados };
}
const BOT = ['A (✕)', 'B (○)', 'X (□)', 'Y (△)', 'LB', 'RB', 'LT', 'RT', 'Select', 'Start', 'L3', 'R3', 'Cruceta ↑', 'Cruceta ↓', 'Cruceta ←', 'Cruceta →', 'Guía'], EJE = [['Stick izq. ←', 'Stick izq. →'], ['Stick izq. ↑', 'Stick izq. ↓'], ['Stick der. ←', 'Stick der. →'], ['Stick der. ↑', 'Stick der. ↓']];
export function texto(b, std, accion) {
  if (!b) return 'Sin asignar'; if ('b' in b) return std && BOT[b.b] || 'Botón ' + (b.b + 1); if ('h' in b) return 'Cruceta ' + '↑↗→↘↓↙←↖'[b.k];
  const mas = b.f > b.r; if (accion === 'doblar') return (std && ['Stick izq.', 'Stick izq. (vertical)', 'Stick der.', 'Stick der. (vertical)'][b.e] || 'Eje ' + (b.e + 1)) + (mas ? '' : ' (invertido)'); return std && EJE[b.e]?.[+mas] || `Eje ${b.e + 1} ${mas ? '+' : '−'}`;
}

// ---------- perfiles ----------
export const claveValida = k => typeof k === 'string' && /^[sxf]:[\w -]{1,40}$/.test(k);
const ent = (v, m) => Number.isInteger(v) && v >= 0 && v <= m, num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
function limpiarControl(b) {
  if (!b || typeof b !== 'object') return null; if (ent(b.b, 63)) return { b: b.b }; if (ent(b.h, 63) && ent(b.k, 7)) return { h: b.h, k: b.k };
  return ent(b.e, 63) && num(b.r, -1.05, 1.05) && num(b.f, -1.05, 1.05) && Math.abs(b.f - b.r) >= .3 ? { e: b.e, r: red(b.r), f: red(b.f) } : null;
}
// { ts, o: 1 } = "volví a lo original": se guarda para que le gane a la copia vieja que quedó del otro lado
export function limpiarPerfil(q) {
  if (!q || typeof q !== 'object' || !num(q.ts, 0, 1e14)) return null; if (q.o) return { ts: q.ts, o: 1 }; const r = { ts: q.ts, b: {} };
  for (const k in RANGO) r[k] = num(q[k], ...RANGO[k]) ? red(q[k]) : ORIGINAL[k]; for (const [a] of ACCIONES) { const c = limpiarControl(q.b?.[a]); if (c) r.b[a] = c; } return r;
}
export function limpiarTodo(D) { const r = {}; if (D && typeof D === 'object') for (const k of Object.keys(D)) { const q = claveValida(k) && limpiarPerfil(D[k]); if (q) r[k] = q; } return r; }
// de cada joystick queda lo último que se tocó
export function mezclar(A, B) { const r = { ...A }; for (const k in B) if (!r[k] || B[k].ts > r[k].ts) r[k] = B[k]; return r; }
