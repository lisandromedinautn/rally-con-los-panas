// Física arcade del auto. Sin dependencias: la usan el juego, el piloto automático y los tests.
import { HW, DS, LAB, PISO } from './track.js';
import { hundido } from './edificios.js';
export const PASO = 1 / 120;
// Ajuste de manejo: LATERAL = cuánto dobla, VOLANTE = rapidez de respuesta, FRENO = potencia
const LATERAL = 1.75, VOLANTE = 9, FRENO = 1.35;
// Cuestas: BASE = medio largo sobre el que se promedia la pendiente (los quiebres entre polígonos no cuentan), PEGA = cuánto aguanta la suspensión antes de despegar
const BASE = 1.6, GRAV = 13, PEGA = 1.35;
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
export function nuevoAuto(p) {
  return { x: p.x, y: p.y, z: p.z, yaw: p.yaw, vx: 0, vz: 0, vy: 0, w: 0, steer: 0, suelo: true, vf: 0, vl: 0, idx: 0, prog: 0, lat: 0, fuera: false, golpe: 0, caida: 0, bache: 0, agua: 0, piano: 0, reb: 0, ven: 0, tiro: null, ult: null, perdido: 0, near: {}, nl: {}, dan: 0, pts: [0, 0, 0, 0], gF: 0, gx: 0, gz: 0, gT: 0, ajeno: null };
}
export function reubicar(c, T, s) { const p = T.pose(cl(s, 0, T.n - 1), 0); c.x = p.x; c.y = p.y; c.z = p.z; c.yaw = p.yaw; c.vx = c.vz = c.vy = c.w = c.vf = c.vl = 0; c.suelo = true; c.perdido = 0; c.idx = Math.round(s); }

// ---------- daño: solo dibujo, no cambia el manejo ----------
const anota = (c, F, nx, nz) => { if (F > c.gF) { c.gF = F; c.gx = nx; c.gz = nz; } };
// Cada golpe suma según la velocidad que se pierde contra el obstáculo (m/s), cada vez más: a 22 km/h un punto, a 64 queda golpeado y a 120 (SECO) pasa de entero a roto de una. Suma en la zona donde pegó (trompa, cola, costado +x, costado -x). LEVE: de ahí para abajo es un roce. Con E1 puntos queda golpeado y con E2, roto
const LEVE = 3.5, FUERTE = 6, SECO = 120 / 3.6, E1 = 3, E2 = 7;
export function danar(c, dt) {
  c.gT -= dt; if (c.ajeno) { anota(c, ...c.ajeno); c.ajeno = null; } const F = c.gF; if (F < LEVE || c.gT > 0) return false; c.gT = .35;
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), f = -(c.gx * fx + c.gz * fz), l = -(c.gx * fz - c.gz * fx), z = Math.abs(f) > Math.abs(l) ? f > 0 ? 0 : 1 : l > 0 ? 2 : 3, P = c.pts;
  P[z] += F < FUERTE ? .35 : 1 + 6 * ((F - FUERTE) / (SECO - FUERTE)) ** 1.3; const E = P[0] + P[1] + P[2] + P[3], e = E >= E2 ? 2 : E >= E1 ? 1 : 0; if (!e) return false;
  const mas = P.indexOf(Math.max(...P)); let d = 0; for (let i = 0; i < 4; i++) d |= Math.max(c.dan >> i * 2 & 3, i === mas ? e : P[i] >= 2.2 ? e : P[i] >= .7 ? 1 : 0) << i * 2; const cambio = d !== c.dan; c.dan = d; return cambio;
}
export function choque(c, ox, oz, or, rebote) {
  // auto = dos círculos (trompa y cola); devuelve la fuerza del impacto
  let F = 0; const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
  for (const e of [1.15, -1.15]) {
    const cx = c.x + fx * e, cz = c.z + fz * e; let dx = cx - ox, dz = cz - oz; const R = .88 + or, d = Math.hypot(dx, dz);
    if (d >= R) continue; if (d < 1e-4) { dx = 1; dz = 0; } else { dx /= d; dz /= d; }
    c.x += dx * (R - d); c.z += dz * (R - d);
    const vn = c.vx * dx + c.vz * dz;
    if (vn < 0) { c.vx -= (1 + rebote) * vn * dx; c.vz -= (1 + rebote) * vn * dz; const lev = e * (fz * dx - fx * dz); c.w = cl(c.w + lev * -vn * .16, -4, 4); F = Math.max(F, -vn); anota(c, -vn, dx, dz); }
  }
  return F;
}

// pared recta: mismo auto de dos círculos. fn(x, z) devuelve [nx, nz, metros metidos] con la normal hacia la pista, o null
function pared(c, fn) {
  let F = 0; const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
  for (const e of [1.15, -1.15]) {
    const q = fn(c.x + fx * e, c.z + fz * e); if (!q) continue; const [nx, nz, m] = q; c.x += nx * m; c.z += nz * m;
    const vn = c.vx * nx + c.vz * nz; if (vn >= 0) continue;
    const tx = -nz, tz = nx, roce = Math.max(.55, 1 + vn * .035), vt = (c.vx * tx + c.vz * tz) * roce, r = -vn * .25; c.vx = tx * vt + nx * r; c.vz = tz * vt + nz * r;
    c.w = cl(c.w + e * (fz * nx - fx * nz) * -vn * .16, -4, 4); F = Math.max(F, -vn); anota(c, -vn, nx, nz);
  }
  return F;
}
const MURALLA = PISO[1] + 4.6, RA = .88, GA = 7.9, G0 = -.8, G1 = 5; // radio del auto; medio frente y fondo de una tribuna
export function paredes(c, T) {
  let F = 0;
  if (T.muro && (c.near.d > T.muro - 4 || Math.abs(c.near.lat) > T.muro - 4)) F = pared(c, (x, z) => { const q = T.nearest(x, z, c.nm ||= {}), W = T.ancho(q.i, q.lat), m = Math.abs(q.lat) + RA - W; if (q.i < 0 || m <= 0 || q.d < W - RA - 1) return null; const s = q.lat > 0 ? 1 : -1, h = T.hd[q.i]; return [Math.cos(h) * s, -Math.sin(h) * s, m]; });
  // muralla del otro lado del camino de abajo: el que cae fuerte no se va del mapa
  if (!T.muro && T.hondo && Math.abs(c.near.lat) > PISO[1]) F = pared(c, (x, z) => { const q = T.nearest(x, z, c.nm ||= {}), m = Math.abs(q.lat) + RA - MURALLA; if (q.i < 0 || m <= 0 || m > 4 || q.d < MURALLA - RA - 1 || T.hondo(q.i, q.lat) < .8) return null; const s = q.lat > 0 ? 1 : -1, h = T.hd[q.i]; return [Math.cos(h) * s, -Math.sin(h) * s, m]; });
  for (const g of T.gradas || []) { if (Math.abs(g.x - c.x) > 14 || Math.abs(g.z - c.z) > 14) continue; const s = Math.sin(g.rot), k = Math.cos(g.rot);
    F = Math.max(F, pared(c, (x, z) => { const dx = x - g.x, dz = z - g.z, a = dx * k - dz * s, b = dx * s + dz * k, pa = GA + RA - Math.abs(a), p0 = b - G0 + RA, p1 = G1 + RA - b; if (pa <= 0 || p0 <= 0 || p1 <= 0) return null; if (p0 <= pa && p0 <= p1) return [-s, -k, p0]; if (p1 <= pa) return [s, k, p1]; const l = a > 0 ? 1 : -1; return [k * l, -s * l, pa]; })); }
  return F;
}

// ventaja al de atrás: cada puesto empuja un poco más que el de adelante. El primero no recibe nada y el último, como mucho, VENTAJA
export const VENTAJA = .4;
export const ventaja = (delante, autos) => cl(delante / Math.max(4, autos - 1), 0, 1);
// rebufo: ir pegado atrás de otro auto, a fondo, en un circuito de asfalto. Devuelve cuánto (0 a 1) chupa el que está mejor ubicado
export const hayRebufo = T => !!T; // en todos los mapas
export function rebufo(c, L) {
  let q = 0; if (c.vf > 18 && c.suelo && !c.fuera) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); for (const o of L) { if (o === c || o.vf < 15) continue; const dx = o.x - c.x, dz = o.z - c.z, ad = dx * s + dz * k, la = Math.abs(dx * k - dz * s); if (ad < 3 || ad > 26 || la > 2.2 || Math.cos(o.yaw - c.yaw) < .92) continue; q = Math.max(q, Math.min(1, (26 - ad) / 13) * Math.min(1, (2.2 - la) / .9)); } } return q;
}
// seta que rebota: del lado de la pista devuelve el auto hacia el camino, le da un saltito y le endereza la trompa; de atrás, solo lo empuja
function rebotar(c, p, T) {
  if (c.y - p.y > 1.7) return; const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw);
  for (const e of [1.15, -1.15]) {
    let dx = c.x + fx * e - p.x, dz = c.z + fz * e - p.z; const d = Math.hypot(dx, dz), R = .88 + p.r; if (d >= R) continue; if (d < 1e-4) { dx = 1; dz = 0; } else { dx /= d; dz /= d; }
    c.x += dx * (R - d); c.z += dz * (R - d); const vn = c.vx * dx + c.vz * dz; if (vn >= 0) continue;
    const V = Math.hypot(c.vx, c.vz), h = T.hd[p.i], q = T.nearest(p.x, p.z, {}).lat, s = Math.sign(q), ax = Math.cos(h) * s, az = -Math.sin(h) * s, adentro = Math.abs(c.near.lat) < Math.abs(q) + .4;
    if (adentro && V > 5) { const tx = Math.sin(h), tz = Math.cos(h), dir = c.vx * tx + c.vz * tz < 0 ? -1 : 1, va = Math.min(6, 2 + -vn * .35), vt = Math.sqrt(Math.max(0, V * V * .94 - va * va)) * dir; c.vx = tx * vt + ax * va; c.vz = tz * vt + az * va;
      let g = Math.atan2(c.vx, c.vz) - c.yaw; g = Math.atan2(Math.sin(g), Math.cos(g)); c.w = Math.abs(g) < 1.6 ? cl(g * 2.6, -2.6, 2.6) : c.w * .5; c.vy = Math.max(c.vy, 1.2 + Math.min(1.4, -vn * .12)); c.suelo = false; }
    else { c.vx -= 1.7 * vn * dx; c.vz -= 1.7 * vn * dz; }
    c.bote = Math.max(c.bote, -vn); if (T.botes.length < 40) T.botes.push([p, -vn]);
  }
}
export function paso(c, inp, T, dt) {
  const near = T.nearest(c.x, c.z, c.near), mt = T.agarre ? T.agarre(near.i) : T.T.mu;
  c.fuera = Math.abs(near.lat) > HW + .6; const hon = near.i >= 0 && T.hondo ? T.hondo(near.i, near.lat) : 0, al = Math.abs(near.lat); c.abajo = hon > 1.5 && (T.filo ? al > T.filo && c.y < near.y + .3 : al > LAB && c.y < near.y - 1.2); // en los muelles, con medio auto afuera ya se cae
  // charco: menos agarre y frena; hielo: casi sin agarre; bache: salto corto, pierde un poco de velocidad y tuerce la trompa
  const pz = c.suelo && near.i >= 0 && T.pisa ? T.pisa(c.x, c.z, c.yaw, near.i) : null, agua = pz && pz.tipo !== 'bache' ? pz.tipo : ''; c.agua = agua ? 1 : 0; c.bache = 0; c.tiro = null;
  c.piano = c.suelo && T.enPiano?.(near.i, near.lat) ? 1 : 0; // el cordón frena y afloja un poco el agarre
  const mu = (c.piano ? .93 : 1) * (agua === 'hielo' ? .45 : agua ? .66 : 1) * (c.fuera ? Math.min(mt, .95) * .78 : mt);
  c.steer += cl(inp.steer - c.steer, -(Math.abs(inp.steer) < .05 ? 11 : VOLANTE) * dt, (Math.abs(inp.steer) < .05 ? 11 : VOLANTE) * dt);
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), rx = -fz, rz = fx;
  let vf = c.vx * fx + c.vz * fz, vl = c.vx * rx + c.vz * rz; const v = Math.hypot(vf, vl);
  if (c.suelo) {
    const slope = (T.height(c.x + fx * 1.4, c.z + fz * 1.4) - T.height(c.x - fx * 1.4, c.z - fz * 1.4)) / 2.8;
    let a = -cl(slope, -.6, .6) * 7;
    if (inp.gas > 0) a += inp.gas * Math.min(mu * 8.6, 205 / Math.max(Math.abs(vf), 5)) * (1 + VENTAJA * c.ven);
    if (inp.brake > 0) { if (vf > .8) a -= inp.brake * mu * 10.5 * FRENO; else if (vf > -9) a -= inp.brake * 5; }
    if (inp.hb && Math.abs(vf) > .3) a -= Math.sign(vf) * mu * 3.6;
    a -= vf * Math.abs(vf) * .0016 * (1 - .4 * c.reb) - (inp.gas > 0 && vf > 12 ? c.reb * 1.1 : 0) + cl(vf * 2, -.4, .4);
    if (c.fuera) a -= vf * (c.abajo && al > PISO[0] - 1 ? .13 : .2); if (agua === 'charco') a -= vf * .42; if (c.piano && !c.fuera) a -= vf * .13;
    const nv = vf + a * dt;
    vf = (!inp.gas && !inp.brake && Math.abs(vf) < .25) ? 0 : nv;
    // dirección: el auto puede rotar más de lo que agarra => derrapa
    const ang = .58 / (1 + Math.pow(v / 30, 2) * .45) * c.steer, lim = mu * LATERAL * 9.81 * (inp.hb ? 1.9 : 1.35) / Math.max(v, 4);
    let wt = cl(-vf * Math.tan(ang) / 2.5, -lim, lim);
    if (inp.hb && v > 5) wt -= c.steer * .5;
    if (v > 4 && vf > 0) wt -= cl(Math.atan2(vl, vf), -.9, .9) * (inp.hb ? .5 : 1.7);
    c.w += (wt - c.w) * Math.min(1, (inp.hb ? 6 : 10) * dt);
    const ml = mu * LATERAL * 9.81 * (inp.hb ? .45 : 1) * dt; vl += cl(-vl * 9 * dt, -ml, ml);
    c.vx = fx * vf + rx * vl; c.vz = fz * vf + rz * vl;
  } else c.w *= 1 - .6 * dt;
  // ladera: tierra suelta, se cae pero no se trepa
  if (c.suelo && c.abajo && al < PISO[0] - .5) { const s = Math.sign(near.lat), h = T.hd[near.i], ox = -Math.cos(h) * s, oz = Math.sin(h) * s, va = c.vx * ox + c.vz * oz, q = Math.min(1, hon / 4) * dt, d = va < 0 ? -va * Math.min(1, 7 * q) + 8 * q : va < 9 ? 6 * q : 0; c.vx += ox * d; c.vz += oz * d; }
  if (pz && pz.tipo === 'bache' && c.ult !== pz && v > 7) { const F = Math.min(1, v / 34) * (.55 + pz.r * .6); c.bache = F; c.vy = Math.max(c.vy, 0) + 2.5 * F; c.vx *= 1 - .05 * F; c.vz *= 1 - .05 * F; c.w += (Math.sign((pz.x - c.x) * rx + (pz.z - c.z) * rz) || 1) * -.32 * F; c.suelo = false; } if (pz) c.ult = pz;
  c.yaw += c.w * dt; c.x += c.vx * dt; c.z += c.vz * dt;
  c.golpe = 0; c.caida = 0; c.gF = 0;
  T.solidos(c.x, c.z, p => { const F = choque(c, p.x, p.z, p.r, .25); if (F > c.golpe) c.golpe = F; }); if (c.suelo || c.y - near.y < 3) c.golpe = Math.max(c.golpe, paredes(c, T));
  c.bote = 0; T.setaCerca?.(c.x, c.z, p => rebotar(c, p, T));
  for (const f of T.edifCerca?.(c.x, c.z) || []) if (c.y < f.e.y + f.e.alto) c.golpe = Math.max(c.golpe, pared(c, (x, z) => hundido(f, x, z, RA))); // por arriba solo se salta lo bajo
  if (c.y - near.y < 1.4 && T.tumbar) { const L = T.tumbar(c.x, c.z, c.yaw, c.vx, c.vz); if (L) for (const p of L) { c.tiro = p; const vv = Math.hypot(c.vx, c.vz); c.vx *= 1 - p.f; c.vz *= 1 - p.f; c.w += (Math.sign((p.x - c.x) * -fz + (p.z - c.z) * fx) || 1) * -p.f * Math.min(1, vv / 25) * 1.3; } }
  const y1 = T.height(c.x, c.z), vh = Math.hypot(c.vx, c.vz), dx = vh > .5 ? c.vx / vh : 0, dz = vh > .5 ? c.vz / vh : 0, tope = c.fuera ? 5 : 16;
  const vg = cl((T.height(c.x + dx * BASE, c.z + dz * BASE) - T.height(c.x - dx * BASE, c.z - dz * BASE)) / (2 * BASE) * vh, -16, tope);
  if (c.suelo) { // sigue el piso, salvo que la loma se le vaya más rápido de lo que cae
    const comba = (2 * y1 - T.height(c.x + dx * 3, c.z + dz * 3) - T.height(c.x - dx * 3, c.z - dz * 3)) / 9;
    c.y = y1; c.vy = vg; if (vh * vh * comba > GRAV * PEGA) c.suelo = false;
  } else {
    c.vy -= GRAV * (1 + Math.max(0, c.y - y1 - .9)) * dt; c.y += c.vy * dt;
    if (c.y <= y1) { if (vg - c.vy > 3) c.caida = vg - c.vy; c.y = y1; c.vy = vg; c.suelo = true; }
  }
  c.vf = c.vx * Math.sin(c.yaw) + c.vz * Math.cos(c.yaw); c.vl = -c.vx * Math.cos(c.yaw) + c.vz * Math.sin(c.yaw);
  // progreso por búsqueda local: no se puede cortar camino
  const nl = T.refine(c.x, c.z, c.idx, 14, c.nl); c.idx = nl.i; c.lat = nl.lat;
  if (nl.d < 26 || c.abajo && nl.d < 32) { c.prog = nl.i + nl.f; c.perdido = 0; } else c.perdido += dt;
}

// piloto automático (tests y ?bot=1)
export function piloto(c, T, hab = .8, carril = 0) {
  const v = Math.max(0, c.vf), look = Math.min(T.n - 1, c.idx + Math.round((5 + v * .42) / DS) + 1);
  if (c.abajo) carril = Math.sign(c.lat) * (PISO[0] + PISO[1]) / 2; // en el camino de abajo, seguirlo hasta que vuelve a la pista
  let e = Math.atan2(T.px[look] - Math.cos(T.hd[look]) * carril - c.x, T.pz[look] + Math.sin(T.hd[look]) * carril - c.z) - c.yaw; e = Math.atan2(Math.sin(e), Math.cos(e));
  const mu = T.T.mu; let vm = 60;
  for (let j = 0; j < 45; j++) { const i = c.idx + j; if (i >= T.n) break; const k = Math.abs(T.k[i]); if (k > .001) vm = Math.min(vm, Math.sqrt(mu * 9.81 * hab / k + 2 * mu * 6 * j * DS)); }
  return { steer: cl(-e * 3.2, -1, 1), gas: v < vm ? 1 : 0, brake: v > vm + 1.5 ? 1 : 0, hb: false };
}
