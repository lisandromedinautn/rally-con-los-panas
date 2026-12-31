// Los menús con joystick: el foco salta al control más cercano hacia donde se apunta
const QUE = 'button:not(:disabled),input:not([type=file]):not(:disabled),a[href]', ESPERA = 380, SIGUE = 110;
// donde(): el contenedor a la vista o null · leer(): { x, y, ok, atras } · frenado(): no tocar nada (se está asignando un control) · atras(): volver · uso(): después de apretar algo
export function crearNav({ donde, leer, frenado, atras, uso }) {
  let ant = {}, caja = null, titulo = '', pos = null, prox = 0, trabado = false, activo = false; const memo = new Map();
  for (const t of ['pointerdown', 'pointermove', 'keydown']) addEventListener(t, e => { if (e.isTrusted) { activo = false; document.body.classList.remove('conpad'); } });
  const lista = c => [...c.querySelectorAll(QUE)].filter(e => e.offsetParent || e.getClientRects().length), lugar = e => {
    const r = e.getBoundingClientRect(), y = e.classList.contains('abajo') ? 1e5 : 0; return { l: r.left, r: r.right, t: r.top + y, b: r.bottom + y, x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 + y }; // el botón fijo de abajo tapa lo que falta ver: va último
  };
  const enfocar = e => { if (!e) return; e.focus({ preventScroll: true }); if (!e.classList.contains('abajo')) e.scrollIntoView({ block: 'center' }); pos = lugar(e); if (caja?.id !== 'mc') memo.set(titulo, pos); };
  function mover(L, dx, dy) {
    const f = document.activeElement, a = lugar(f), vistas = new Map(); let q = null, m = 1e7;
    // la lista con desplazamiento propio donde está cada control: lo escondido de una lista ajena se cuenta en el borde, no encima de lo que hay más abajo
    const rollo = e => { for (let p = e.parentElement; p && p !== caja; p = p.parentElement) { if (!vistas.has(p)) vistas.set(p, p.scrollHeight > p.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(p).overflowY)); if (vistas.get(p)) return p; } return null; }, mio = rollo(f);
    for (const e of L) {
      if (e === f) continue; const b = lugar(e), real = b.y; for (let r = rollo(e); r; r = rollo(r)) if (!r.contains(f)) { const v = r.getBoundingClientRect(), k = y => Math.max(v.top, Math.min(v.bottom, y)); b.t = k(b.t); b.b = k(b.b); b.y = (b.t + b.b) / 2; }
      const d = dx ? (b.x - a.x) * dx : (b.y - a.y) * dy; if (d < 6 || dy && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 8) continue;
      const g = dx ? Math.max(0, a.t - b.b, b.t - a.b) : Math.max(0, a.l - b.r, b.l - a.r), n = d + g * 4 + Math.abs(real - a.y) * .01 + (dy ? Math.abs(b.l - a.l) * .05 + (mio && !mio.contains(e) ? 2000 : 0) : g ? 2000 : 0); // primero la misma fila, o la misma lista
      if (n < m) { m = n; q = e; }
    } enfocar(q);
  }
  return now => {
    const s = leer(), algo = s.x || s.y || s.ok || s.atras, a = ant; ant = s;
    if (frenado()) { trabado = true; return; } if (trabado) { if (algo) return; trabado = false; } // el botón recién asignado no tiene que apretar nada
    const c = document.hasFocus() ? donde() : null; if (!c) { caja = null; return; } if (!algo && !activo) return;
    if (algo && !activo) { activo = true; document.body.classList.add('conpad'); }
    const t = c.id === 'mc' ? 'h3 ' + (c.querySelector('h3')?.textContent || '') : c.id + (c.querySelector('section:not([hidden])')?.id || ''), L = lista(c), cambio = c !== caja || t !== titulo; caja = c; titulo = t; let recien = false;
    if (!L.includes(document.activeElement) && L.length) { if (cambio) pos = memo.get(t); const cerca = pos; let q = (c.id !== 'mc' && L.find(e => e.matches('.pri,.hecho'))) || L[0]; // al volver de una ventana, donde estaba
      if (cerca) { let m = 1e9; for (const e of L) { const b = lugar(e), d = Math.hypot(b.x - pos.x, b.y - pos.y); if (d < m) { m = d; q = e; } } } enfocar(q); recien = !cerca; }
    const f = document.activeElement;
    if (s.atras && !a.atras) { atras(); uso(); return; }
    if (s.ok && !a.ok) { if (!recien && L.includes(f)) { f.click(); uso(); } return; } // el primer toque solo muestra dónde está el foco
    if (!s.x && !s.y) return; const nuevo = s.x !== a.x || s.y !== a.y; if (!nuevo && now < prox) return; prox = now + (nuevo ? ESPERA : SIGUE); if (recien) return;
    if (s.x && f.type === 'range') { s.x > 0 ? f.stepUp(paso(f)) : f.stepDown(paso(f)); f.dispatchEvent(new Event('input', { bubbles: true })); } else mover(L, s.x, s.y);
  };
}
const paso = f => Math.max(1, Math.round((f.max - f.min) / f.step / 40)); // de punta a punta en unos 40 toques
