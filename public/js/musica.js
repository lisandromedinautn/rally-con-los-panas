// Música: temas que el servidor encuentra en la carpeta musica/. Si no hay ninguno, el juego sigue igual y no muestra nada
let L = [], i = -1, vol = .5, fallas = 0, carrera = false, quiere = true, arrancada = false, avisa = () => {}; const au = new Audio(); au.preload = 'none';
const nivel = () => { au.volume = Math.max(0, Math.min(1, vol * (carrera ? .6 : 1))); };
export const estado = () => ({ hay: L.length > 0, tema: L[i]?.t || '', suena: !au.paused, lista: L.length });
export async function cargar(f) { avisa = f; try { const r = await fetch('musica/lista.json'); if (r.ok) L = await r.json(); } catch {} for (let k = L.length - 1; k > 0; k--) { const q = Math.random() * (k + 1) | 0; [L[k], L[q]] = [L[q], L[k]]; } if (L.length) i = 0; if (arrancada) iniciar(); avisa(false); }
// la rocola cambió: los temas nuevos suenan a continuación, los que sacaron salen, y lo que está sonando sigue
export async function recargar() {
  let N; try { const r = await fetch('musica/lista.json'); if (!r.ok) return; N = await r.json(); } catch { return; }
  const act = L[i]?.f, nuevos = N.filter(x => !L.some(y => y.f === x.f)); L = L.filter(x => N.some(y => y.f === x.f)); i = L.findIndex(x => x.f === act); const sigue = i >= 0;
  if (!sigue && act && !au.paused) i = -1; L.splice(i + 1 + cola, 0, ...nuevos); cola += nuevos.length; if (!L.length) { au.pause(); au.removeAttribute('src'); i = -1; avisa(false); return; }
  if (!sigue) { cola = Math.max(0, cola - 1); const sonaba = !au.paused; i = 0; au.removeAttribute('src'); if (sonaba || arrancada && quiere && vol > 0) { poner(0); return; } au.pause(); } avisa(false);
}
let cola = 0; // cuántos de los que siguen son recién llegados
function poner(k) { i = (k + L.length) % L.length; au.src = 'musica/' + encodeURIComponent(L[i].f); nivel(); tocar(true); }
function tocar(nuevo) { au.play().then(() => { fallas = 0; avisa(nuevo); }).catch(e => { if (e.name === 'NotAllowedError') arrancada = false; avisa(false); }); }
export function iniciar() { if (arrancada && !au.paused) return; arrancada = true; if (!L.length || !quiere || vol <= 0) return; au.src ? tocar(false) : poner(i); } // hace falta un clic o tecla antes
export function siguiente() { if (L.length) { quiere = true; cola = Math.max(0, cola - 1); poner(i + 1); } }
export function alternar() { if (!L.length) return; if (au.paused) { quiere = true; au.src ? tocar(true) : poner(i); } else { quiere = false; au.pause(); avisa(false); } }
export function ajustar(o) { if ('vol' in o) { vol = o.vol; if (vol <= 0) au.pause(); else if (arrancada && quiere && au.paused) iniciar(); } if ('carrera' in o) carrera = o.carrera; nivel(); }
au.onended = () => { cola = Math.max(0, cola - 1); poner(i + 1); }; au.onerror = () => { if (au.getAttribute('src') && ++fallas < L.length) setTimeout(() => poner(i + 1), 600); };
