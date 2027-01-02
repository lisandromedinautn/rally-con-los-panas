// Modo web: reemplaza al servidor y corre rivales con la misma física que el jugador
import { nuevoAuto, paso, piloto, reubicar, rebufo, ventaja, danar, PASO } from './physics.js';
import { DS } from './track.js';
import { puntosDe, penas, PENA, reglasCopa } from './reglas.js';
import { TRAMOS, tramoPorId, claveRec, conReglas, sinCopa, BACHES, N_AUTOS, colorSin } from './stages.js';
const NOM = ['Tano', 'Colo', 'Vasco', 'Rusa', 'Pampa'], HAB = [[.3, .36, .42, .48, .54], [.46, .53, .6, .67, .74], [.8, .9, 1, 1.1, 1.2]], DIF = ['fácil', 'normal', 'difícil'];
export function crearSolo({ R, yo, lee, guarda, pista }) {
  const cfg = { tramo: TRAMOS[0].id, choques: true, dif: lee('dif', 1), rebufo: true, ventaja: false, vueltas: 3, baches: BACHES, ...lee('reglas', {}) }, elegir = id => { cfg.tramo = conReglas(id, copa ? cfg : sinCopa(cfg)); }; let C = null, copa = null, li = false, camp = lee('scamp', {}), timers = [];
  const bots = () => NOM.map((n, i) => ({ id: i + 2, n, c: colorSin(yo.c + 1 + i * 2), a: (yo.a + 1 + i) % N_AUTOS, l: [0, 5, 0, 1, 8][i] }));
  const orden = () => Object.values(camp).sort((a, b) => b.pts - a.pts), recs = t => lee('srec.' + claveRec(t), []);
  const tablaCopa = () => Object.entries(copa.tabla).map(([id, x]) => ({ id: +id, ...x })).sort((a, b) => b.pts - a.pts || b.v - a.v);
  const sala = () => R.sala({ host: 1, cfg: { ...cfg }, dif: DIF[cfg.dif], corriendo: !!C, copa: copa && { ...copa, tabla: tablaCopa() }, camp: orden(), rec: recs(cfg.tramo), j: [{ id: 1, n: yo.n, c: yo.c, a: yo.a, l: yo.l }, ...bots()].map(j => ({ ...j, en: !!C && !C.ms[j.id], li: j.id > 1 || li })) });
  const record = (t, ms) => { const L = recs(t), ok = !L.length || ms < L[0].ms; L.push({ n: yo.n, ms }); L.sort((a, b) => a.ms - b.ms); guarda('srec.' + claveRec(t), L.slice(0, 10)); return ok; };
  const cancelar = () => { timers.forEach(clearTimeout); timers = []; C = null; };
  function avanzar(b, hasta) { // simula un rival hasta ese instante de carrera
    const T = C.T; while (b.t + PASO * 1000 <= hasta && !C.ms[b.id]) {
      const c = b.c; if (!(b.k++ % 4)) { b.inp = piloto(c, T, b.hab, b.carril); } if (C.ventaja && !(b.k % 12)) c.ven += (ventaja([...C.b.map(o => o.c), ...(C.yo ? [C.yo] : [])].filter(o => o.prog > c.prog).length, C.b.length + 1) - c.ven) * .1; if (C.rebufo && !(b.k % 12)) c.reb += (rebufo(c, [...C.b.filter(o => !C.ms[o.id]).map(o => o.c), ...(C.yo ? [C.yo] : [])]) - c.reb) * .35; paso(c, b.inp, T, PASO); if (!b.fan) danar(c, PASO); b.t += PASO * 1000;
      if (c.perdido > 2 || (c.vf < 1 && b.t > 4000 && (b.quieto += PASO) > 2)) { reubicar(c, T, c.prog); b.quieto = 0; C.pen[b.id] = (C.pen[b.id] || 0) + PENA; C.r[b.id] = (C.r[b.id] || 0) + 1; b.fan = b.t + 2000; } else if (c.vf > 3) b.quieto = 0;
      if (b.fan && b.t > b.fan && c.vf > 8) b.fan = 0; if (T.L && (c.prog >= T.finish || T.vuelta(c.prog) > b.vta)) { const s = b.t + (C.pen[b.id] || 0), v = Math.round(s - b.tv); b.tv = s; b.vta++; if (!C.v[b.id] || v < C.v[b.id]) C.v[b.id] = v; } if (c.prog >= T.finish) C.ms[b.id] = Math.round(b.t) + (C.pen[b.id] || 0);
    }
  }
  const marcas = () => { const k = JSON.stringify([C.v, C.r]); if (k !== C.k) { C.k = k; R.marcas({ n: 1, v: { ...C.v }, r: { ...C.r } }); } };
  const puesto = ms => Object.values(C.ms).filter(x => x < ms).length + 1;
  function terminar() {
    if (!C) return; const c = C, J = [{ id: 1, n: yo.n, c: yo.c }, ...bots()].map(j => ({ ...j, ms: c.ms[j.id] || 0, pen: c.pen[j.id] || 0, vr: c.v[j.id] || 0 })).sort((a, b) => (a.ms || 1e12) - (b.ms || 1e12));
    const filas = J.map((j, i) => { const pts = j.ms ? puntosDe(i, copa && copa.i === copa.tramos.length - 1, copa?.pts, copa?.extra) : 0, k = camp[j.id] ||= { n: j.n, pts: 0 }; k.n = j.n; k.pts += pts; return { ...j, pts, rec: j.id === 1 && c.rec }; });
    guarda('scamp', camp); cancelar(); let final = null; if (copa) { filas.forEach((f, i) => { const k = copa.tabla[f.id] ||= { n: f.n, pts: 0, v: 0 }; k.n = f.n; k.pts += f.pts; if (f.ms && !i) k.v++; }); copa.gan.push(filas[0].ms ? filas[0].n : ''); copa.ult = { tramo: c.tramo, filas }; copa.i++; if (copa.i >= copa.tramos.length) { final = { tabla: tablaCopa(), tramos: copa.tramos, gan: copa.gan }; copa = null; elegir(cfg.tramo); } else elegir(copa.tramos[copa.i]); }
    li = false; R.resultados({ tramo: c.tramo, filas, copa: !!copa, final }); sala();
  }
  return {
    cuadro(now) { // cada cuadro: mueve rivales y los reporta como si vinieran de la red
      if (!C || !C.T) return; const t = now - C.t0; if (t < 0) return;
      for (const b of C.b) { const antes = C.ms[b.id]; if (t - b.t > 2500 && !document.hidden) b.t = Math.max(b.t, t - 2500); avanzar(b, t); if (!antes && C.ms[b.id]) R.llego({ id: b.id, name: b.n, ms: C.ms[b.id], puesto: puesto(C.ms[b.id]), cierre: 0 }); }
      marcas(); R.pos({ n: 1, s: now, d: C.b.map(({ id, c, inp, fan }) => [id, c.x, c.y, c.z, c.yaw, c.vf, c.steer, c.w, c.prog, (inp.brake ? 1 : 0) | (c.suelo ? 0 : 2) | (fan ? 4 : 0) | c.dan << 3]) });
    },
    ver(c) { if (C) C.yo = c; }, // el auto del jugador, para el rebufo
    golpear(id, F, nx, nz) { const b = C?.b.find(o => o.id === id); if (b && !b.fan && F > (b.c.gF || 0)) { b.c.ajeno = [F, -nx, -nz]; } }, // el jugador le pegó a un rival: la normal es la del jugador, dada vuelta
    pausa(ms) { if (C) { C.t0 += ms; } },
    tx(m) {
      if (m.t === 'hola') { R.bienvenida({ id: 1, ip: [] }); sala(); }
      else if (m.t === 'cfg') { if (m.tramo && tramoPorId(m.tramo) && !copa) cfg.tramo = m.tramo; for (const k of ['rebufo', 'ventaja', 'vueltas', 'baches']) if (k in m && (k !== 'baches' || copa)) cfg[k] = m[k]; guarda('reglas', { rebufo: cfg.rebufo, ventaja: cfg.ventaja, vueltas: cfg.vueltas, baches: cfg.baches }); elegir(cfg.tramo); if ('choques' in m) { cfg.dif = (cfg.dif + 1) % 3; guarda('dif', cfg.dif); } sala(); }
      else if (m.t === 'largar') {
        cancelar(); const t0 = performance.now() + 4500, G = { 1: 5 }, B = bots(); B.forEach((b, i) => G[b.id] = 4 - i); C = { tramo: cfg.tramo, t0, ms: {}, pen: {}, v: {}, r: {}, k: '', b: [], T: null, rebufo: cfg.rebufo, ventaja: cfg.ventaja };
        R.largada({ n: 1, tramo: cfg.tramo, t0, choques: true, rebufo: cfg.rebufo, ventaja: cfg.ventaja, grilla: G }); C.T = pista(); C.t0 = performance.now() + 4000; R.hora(C.t0);
        C.b = B.map((b, i) => { const c = nuevoAuto(C.T.grilla(G[b.id])); c.idx = C.T.primero(C.T.nearest(c.x, c.z, {}).i); c.prog = c.idx; return { ...b, c, t: 0, vta: 1, tv: 0, k: i, quieto: 0, hab: HAB[cfg.dif][i], carril: [-2.2, 2, -1, 1.2, 0][i], inp: { steer: 0, gas: 0, brake: 0 } }; }); sala();
      }
      else if (m.t === 'marca' && C) { C.r[1] = m.r; if (!m.r) delete C.r[1]; if (m.v && (!C.v[1] || m.v < C.v[1])) C.v[1] = m.v; marcas(); }
      else if (m.t === 'fin' && C) { C.pen[1] = penas(m.r); m = { ...m, ms: m.ms + C.pen[1] }; C.ms[1] = m.ms; C.rec = !C.ventaja && record(C.tramo, m.ms); R.llego({ id: 1, name: yo.n, ms: m.ms, puesto: puesto(m.ms), rec: C.rec, cierre: 0 }); timers.push(setTimeout(() => { if (!C) return; for (const b of C.b) avanzar(b, m.ms + 90000); terminar(); }, 4500)); }
      else if (m.t === 'copa' && !C) { copa = { tramos: m.tramos, ...reglasCopa(m), i: 0, gan: [], ult: null, tabla: {} }; elegir(m.tramos[0]); sala(); }
      else if (m.t === 'copafin') { copa = null; elegir(cfg.tramo); sala(); }
      else if (m.t === 'listo' && copa && !C) this.tx({ t: 'largar' });
      else if ((m.t === 'abandono' || m.t === 'cortar') && copa && C?.T) { for (const b of C.b) avanzar(b, performance.now() - C.t0 + 300000); terminar(); }
      else if (m.t === 'abandono' || m.t === 'cortar') { cancelar(); sala(); }
      else if (m.t === 'reset') { camp = {}; guarda('scamp', camp); sala(); }
      else if (m.t === 'prac') { cancelar(); this.pr = m.tramo; }
      else if (m.t === 'pracfin') { m = { ...m, ms: m.ms + penas(m.r) }; const rec = record(this.pr, m.ms); R.pracok({ ms: m.ms, rec, top: recs(this.pr) }); }
    },
  };
}
