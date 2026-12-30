// Pestaña Joystick de Ajustes
import { ACCIONES, RANGO, asignar, clavePad, conectados, crearCaptura, estandar, giro, nombrePad, perfil, texto, valor } from './mando.js';

const PIDE = { gas: 'Apretá a fondo y soltá…', freno: 'Apretá a fondo y soltá…', doblar: 'Doblá a la derecha…' }, ESPERA = 12000, nombre = a => ACCIONES.find(x => x[0] === a)[1];
// datos(): perfiles del jugador · poner(clave, perfil): guarda · abierta(): si la ventana sigue a la vista
export function crearMandoUI({ el, boton, datos, poner, abierta, pie }) {
  const raiz = el('div', { className: 'joy' }); let elegido = '', firma = null, cap = null, hasta = 0, accion = '', msj = '', filas = [], pad = null;
  const cancelar = t => { cap = null; accion = ''; msj = t || ''; pintar(); };
  const guardar = q => { const { o, ...r } = q; poner(clavePad(pad), { ...r, ts: Date.now() }); };
  function pintar() {
    const P = conectados(), claves = [...new Map(P.map(p => [clavePad(p), p])).values()]; pad = claves.find(p => clavePad(p) === elegido) || claves.find(estandar) || claves[0] || null; elegido = pad ? clavePad(pad) : ''; filas = [];
    if (!pad) { raiz.replaceChildren(el('p', { textContent: 'No hay ningún joystick a la vista. Conectalo y apretá cualquier botón: el navegador recién ahí lo muestra.' })); return; }
    const q = perfil(pad, datos()), std = estandar(pad), algo = Object.keys(q.b).length;
    const lista = ACCIONES.map(([a, t]) => {
      const oye = accion === a, b = boton(oye ? PIDE[a] || 'Apretá el botón…' : texto(q.b[a], std, a), () => { if (accion === a) { cancelar(); return; } accion = a; msj = ''; cap = crearCaptura(a); hasta = performance.now() + ESPERA; pintar(); }, oye ? 'on' : q.b[a] ? '' : 'nada'), barra = el('u');
      b.setAttribute('aria-label', `${t}: ${b.textContent}. Cambiar`); const x = boton('×', () => { accion = ''; cap = null; msj = ''; guardar(asignar(perfil(pad, datos()), a, null).q); pintar(); }, 'mini'); x.setAttribute('aria-label', 'Dejar sin asignar: ' + t); x.disabled = !q.b[a];
      const f = el('div', { className: 'ctl' + (a === 'doblar' ? ' eje' : '') }, el('span', { textContent: t }), el('i', { ariaHidden: 'true' }, barra), b, x); filas.push([a, f, barra]); return f;
    });
    const desliza = (k, t, paso, ver) => { const n = el('b', { textContent: ver(q[k]) }), i = el('input', { type: 'range', min: RANGO[k][0], max: RANGO[k][1], step: paso, oninput() { n.textContent = ver(+i.value); guardar({ ...perfil(pad, datos()), [k]: +i.value }); } }); i.value = q[k]; return el('label', {}, el('span', {}, t + ' ', n), i); }, pct = v => Math.round(v * 100) + '%';
    raiz.replaceChildren(
      ...(claves.length > 1 ? [el('div', { className: 'fila cuales', role: 'group', ariaLabel: 'Joystick' }, ...claves.map(p => boton(nombrePad(p), () => { elegido = clavePad(p); cancelar(); }, p === pad ? 'on' : '')))] : [el('b', { className: 'cual', textContent: nombrePad(pad) })]),
      el('p', { className: msj ? 'ojo' : '', role: 'status', textContent: msj || (!std && !algo ? 'El navegador no conoce este modelo: tocá cada renglón y usá el control que quieras. Se hace una sola vez.' : 'Tocá un control y apretá el botón o mové el eje que quieras.') }),
      el('div', { className: 'ctls' }, ...lista), desliza('zm', 'Zona muerta al doblar', .01, pct), desliza('zp', 'Zona muerta de gatillos y pedales', .01, pct), desliza('s', 'Sensibilidad al doblar', .05, pct),
      boton(std ? 'Volver a lo original' : 'Borrar lo asignado', () => { poner(clavePad(pad), { ts: Date.now(), o: 1 }); cancelar(std ? 'Quedó como venía.' : 'Quedó sin asignar.'); }), el('small', { textContent: pie() }));
  }
  function cuadro(now) {
    if (!raiz.isConnected || !abierta()) { cap = null; accion = ''; return; } requestAnimationFrame(cuadro);
    const P = conectados(), f = P.map(clavePad).join(); if (f !== firma) { firma = f; msj = ''; pintar(); }
    if (cap) {
      const r = cap(P, now); if (r) { const a = accion; elegido = clavePad(r.p); pad = r.p; const n = asignar(perfil(pad, datos()), a, r.b); guardar(n.q); cancelar(n.sacados.length ? `Ese control era de ${n.sacados.map(nombre).join(' y ')}, que quedó sin asignar.` : ''); }
      else if (now > hasta) cancelar('No llegó ninguna señal. Probá de nuevo.');
    }
    // lo que se está apretando ahora, para ver si quedó bien
    const p = P.find(p => clavePad(p) === elegido); if (!p) return; const q = perfil(p, datos());
    for (const [a, fila, barra] of filas) { let v = valor(p, q.b[a]); if (a === 'doblar') { const x = v = giro(v, q.zm, q.s); barra.style.left = Math.min(50, 50 + x * 50) + '%'; barra.style.width = Math.abs(x) * 50 + '%'; } else barra.style.width = Math.max(0, v <= q.zp ? 0 : v) * 100 + '%'; fila.classList.toggle('va', Math.abs(v) > .5); }
  }
  return { raiz, empezar() { firma = null; pintar(); requestAnimationFrame(cuadro); }, refrescar() { if (!cap && !raiz.contains(document.activeElement?.closest?.('input'))) pintar(); }, escuchando: () => !!cap, cancelar: () => cancelar(), ala: () => raiz.isConnected && abierta() };
}
