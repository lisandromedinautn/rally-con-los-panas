// Copiloto: qué se canta de cada curva y cuándo (sin dependencias: corre en Node y en el navegador)
import { DS, HW } from './track.js';
// Una curva se canta: [atento] [rasante] lado número [cerrada] [corta|larga] [se cierra a N | se abre] [no cortes] [para | metros hasta la próxima]
const sevDe = R => R < 30 ? 2 : R < 47 ? 3 : R < 74 ? 4 : R < 115 ? 5 : 6;
// larga: [grados, metros] mínimos; corta: máximos. Por número, porque una 2 dobla mucho más que una 5
const LARGA = [0, [180, 80], [118, 75], [92, 75], [66, 75], [42, 70], [28, 60]], CORTA = [0, 0, [62, 36], [36, 40], [22, 34], 0, 0];
const CERRADA = [0, 0, 0, 34, 54, 0, 0]; // con menos radio que esto, la 3 y la 4 son "cerradas"
const METROS = [50, 100, 150, 200, 300, 400];
const NUM = ['', '', 'dos', 'tres', 'cuatro', 'cinco', 'seis'];

export function anotar(T) {
  const N = T.notes, { k, py, L } = T, C = N.filter(a => !a.salto);
  for (const a of C) {
    const m = a.i, z = a.i + a.n, pico = (x, y) => { let p = 1e-6; for (let i = x; i < y; i++) p = Math.max(p, Math.abs(k[i])); return p; }, giro = (x, y) => { let g = 0; for (let i = x; i < y; i++) g += Math.abs(k[i]) * DS; return g * 57.3; };
    a.ang = giro(m, z); const largo = a.n * DS, R = 1 / pico(m, z), q = Math.round(a.n * .45), e = pico(m, m + q), s = pico(z - q, z);
    a.largo = a.ang >= LARGA[a.sev][0] && largo >= LARGA[a.sev][1] ? 'larga' : CORTA[a.sev] && a.ang <= CORTA[a.sev][0] && largo <= CORTA[a.sev][1] ? 'corta' : '';
    a.forma = ''; a.ent = a.sev;
    if (a.n >= 9 && s > e * 1.35 && giro(m, m + q) > 9 && sevDe(1 / e) > a.sev) { a.forma = 'cierra'; a.ent = sevDe(1 / e); } else if (a.n >= 9 && e > s * 1.45 && giro(z - q, z) > 9) a.forma = 'abre';
    if (a.forma && a.largo === 'corta') a.largo = '';
    a.cerrada = !a.forma && R < CERRADA[a.sev];
    // rasante: desde 45 m antes, una loma tapa la entrada de la curva
    a.rasante = false; const o = m - 15, f = m + 2; if (o > 0) { const A = py[o] + 1.3, B = py[f] + .2; for (let i = o + 2; i < f - 1; i++) if (py[i] > A + (B - A) * (i - o) / (f - o)) { a.rasante = true; break; } }
    // no cortes: un árbol o una piedra contra el borde de adentro, o el precipicio
    a.nocortes = false; if (a.sev <= 3) for (let i = m + (a.n * .2 | 0); i < z - a.n * .2 && !a.nocortes; i++) { if (T.caida(i) * a.dir > 0) a.nocortes = true; const x = T.px[i] - Math.cos(T.hd[i]) * a.dir * (HW + 2.2), h = T.pz[i] + Math.sin(T.hd[i]) * a.dir * (HW + 2.2); T.solidos(x, h, p => { if (p.kind !== 'arco' && Math.hypot(p.x - x, p.z - h) < p.r + .5) a.nocortes = true; }); }
  }
  N.forEach((a, j) => {
    const b = N[j + 1], fin = a.i + a.n, d = b ? (b.i - fin) * DS : 0, ant = N[j - 1], libre = (a.i - (ant ? ant.i + ant.n : T.start)) * DS;
    a.para = !!b && d <= 9; a.metros = 0; a.meta = false; a.atento = !a.salto && Math.min(a.sev, 6) <= 2 && libre >= 110;
    const D = !L && (!b || b.i > T.finish) && fin < T.finish ? (a.meta = true, a.para = false, (T.finish - fin) * DS) : d; if (D >= 38) a.metros = METROS.reduce((x, y) => Math.abs(y - D) < Math.abs(x - D) ? y : x);
  });
  return T;
}
const curva = a => (a.dir > 0 ? 'd' : 'i') + a.ent;
export const claveCurva = a => a.salto ? 'salto' : curva(a) + (a.cerrada ? '-cerrada' : '') + (a.largo ? '-' + a.largo : '') + (a.forma ? '-' + a.forma + (a.forma === 'cierra' ? a.sev : '') : '');
// de más a menos detalle; el copiloto usa la más completa que entra en el tiempo que queda
export function versiones(a) {
  const c = claveCurva(a), u = a.para ? ['para'] : [], p = [...(a.atento ? ['atento'] : []), ...(a.rasante && !a.salto ? ['rasante'] : [])], nc = a.nocortes ? ['nocortes'] : [], s = a.para ? u : [...(a.metros ? ['m' + a.metros] : []), ...(a.meta ? ['meta'] : [])];
  return [[...p, c, ...nc, ...s], [...p, c, ...nc, ...u], [c, ...u], [c], [a.salto ? c : (a.dir > 0 ? 'd' : 'i') + a.sev]];
}
export const clavesDe = T => [...new Set(T.notes.flatMap(a => versiones(a).flat()))];
// todas las que hay que tener grabadas en voz/ (es-UY-MateoNeural de edge-tts, tono -5Hz, ritmo +20%, sin silencios en las puntas; ffmpeg: highpass=f=110,equalizer=f=1700:t=o:w=1.3:g=6,treble=g=6:f=4000,lowpass=f=6800,volume=-1dB,alimiter=limit=0.8:level=0)
export function todas() {
  const r = Object.keys(SUELTAS); for (const l of 'di') for (let s = 1; s <= 6; s++) for (const g of ['', '-larga', ...(CORTA[s] ? ['-corta'] : [])]) { const b = l + s + g; r.push(b); if (CERRADA[s]) r.push(l + s + '-cerrada' + g); if (g === '-corta') continue; r.push(b + '-abre'); for (let q = 1; q < s; q++) r.push(b + '-cierra' + q); } return r;
}
const SUELTAS = { salto: 'salto', para: 'para', atento: '¡atento!', rasante: 'rasante', nocortes: 'no cortes', meta: 'meta', m50: 'cincuenta', m100: 'cien', m150: 'ciento cincuenta', m200: 'doscientos', m300: 'trescientos', m400: 'cuatrocientos' };
export function texto(c) {
  if (SUELTAS[c]) return SUELTAS[c]; const [b, ...r] = c.split('-'), l = b[0] === 'd' ? 'derecha' : 'izquierda';
  return (b[1] === '1' ? 'horquilla ' + l : l + ' ' + NUM[b[1]]) + r.map(x => x.startsWith('cierra') ? x[6] === '1' ? ', se cierra en horquilla' : ', se cierra a ' + NUM[x[6]] : x === 'abre' ? ', se abre' : ' ' + x).join('');
}
// lo que dice el cartel debajo del dibujo
export const detalle = a => a.salto ? '' : [a.rasante && 'rasante', a.cerrada && 'cerrada', a.largo, a.forma && 'se ' + a.forma, a.nocortes && 'no cortes'].filter(Boolean);

// dura(clave): segundos que tarda en decirse; decir(claves): la canta. Avisar en cada cuadro con el lugar, la velocidad y la hora en segundos
export function crearCopiloto(T, dura, decir) {
  const N = T.notes; let j = 0, hasta = -1, unida = false; const largo = v => v.reduce((s, c) => s + dura(c), 0);
  return (idx, v, ahora) => {
    while (j < N.length && idx > N[j].i + N[j].n * .3) { j++; unida = false; }
    const a = N[j]; if (!a || ahora < hasta || !T.L && a.i > T.finish) return; const V = versiones(a), d = (a.i - idx) * DS, vel = Math.max(v, 10), b = N[j + 1];
    if (!unida && d > 30 + Math.max(v, 0) * (2.4 + largo(V[0]))) return;
    // tiene que terminar antes de la curva y dejar lugar para cantar la que sigue
    const queda = Math.min(d / vel - .8, b ? (b.i - idx) * DS / vel - .9 - largo(versiones(b)[4]) : 99), q = V.find(x => largo(x) <= queda) || V[4];
    decir(q, a); hasta = ahora + largo(q) + .04; unida = a.para; j++;
  };
}
