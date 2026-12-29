// Reglamento, con el puntaje del mundial de rally. Lo usan el servidor, el modo solo y la pantalla
export const PENA = 5000; // por volver a la pista, a mano o solo
export const PUNTOS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1], POWER = [5, 4, 3, 2, 1]; // POWER: puntos extra en la última del campeonato
export const puntosDe = (i, ultima, pts = PUNTOS, extra = POWER) => (pts[i] || 0) + (ultima ? extra[i] || 0 : 0);
// campeonato a medida: de 1 a MAXF fechas y una lista de puntos por puesto. Devuelve null si no sirve
export const MAXF = 150;
export function listaPuntos(a, vacia) { if (!Array.isArray(a) || a.length > 16 || !a.every(x => Number.isInteger(x) && x >= 0 && x <= 500)) return null; const L = [...a]; while (L.length && !L.at(-1)) L.pop(); return L.length || vacia ? L : null; }
export const reglasCopa = m => ({ pts: m.pts === undefined ? PUNTOS : listaPuntos(m.pts), extra: m.extra === undefined ? POWER : listaPuntos(m.extra, true) });
export const penas = r => Math.max(0, Math.min(99, r | 0)) * PENA;
