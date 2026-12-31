// Motor, piso, golpes y avisos sintetizados; el copiloto son frases grabadas
import { texto } from './notas.js';
let ac = null, n = null, vol = 1, voz = true;
export const ajustes = o => { if ('vol' in o) { vol = o.vol; if (n) n.m.gain.value = vol * .8; } if ('voz' in o) { voz = o.voz; if (!voz) try { speechSynthesis.cancel(); } catch {} } };
// Un motor por auto. a/b/c: formas de onda; f: Hz en ralentí y a fondo; r: relación de b y c con a; m: peso de cada una; lp: filtro cerrado y abierto;
// am: [golpeteo respecto de la nota, profundidad]; tur: silbido del turbo; tac: ruido de taqués o gasoil; g: volumen
const SQ = 'square', SA = 'sawtooth', TR = 'triangle', SI = 'sine', mot = (a, b, c, f, r, m, lp, am = [.5, 0], tur = 0, tac = 0, g = 1) => ({ a, b, c, f, r, m, lp, am, tur, tac, g });
const SON = [
  mot(SA, SQ, TR, [45, 190], [.5, 1.01], [.5, .3, .6], [350, 1450], [.5, 0], .25), // Hatch
  mot(SA, SQ, TR, [42, 172], [.5, 1.5], [.45, .4, .5], [330, 1300], [.25, .35], .35), // Sedán: bóxer turbo
  mot(SA, SA, TR, [50, 205], [.505, 2], [.5, .3, .35], [450, 1900], [.5, .12]), // Clásico
  mot(SA, SQ, SI, [48, 215], [1.5, .5], [.45, .2, .6], [400, 1700], [.5, .1], .12), // Coupé
  mot(SA, SA, SQ, [44, 210], [1.25, .625], [.42, .32, .3], [420, 2100], [.625, .3], .7), // Grupo B: cinco en línea
  mot(SQ, SA, TR, [58, 236], [2, .5], [.28, .3, .5], [420, 1700], [.5, .15], 0, .1, .9), // Mini
  mot(SA, TR, SI, [40, 160], [.5, 1.5], [.45, .6, .4], [300, 1150], [.5, .1], .2), // Rural
  mot(SA, SQ, TR, [32, 122], [.5, 1.01], [.5, .3, .7], [240, 900], [.5, .3], .3, .35, 1.05), // Camioneta
  mot(SA, SA, TR, [54, 262], [1.5, 3], [.45, .3, .25], [500, 2700], [.5, .06]), // Deportivo: seis bóxer
  mot(SA, SQ, TR, [30, 124], [.5, 1.5], [.55, .4, .6], [280, 1250], [.25, .6], 0, 0, 1.15), // Muscle: V8
  mot(SA, TR, SI, [28, 108], [1.5, .5], [.5, .5, .7], [230, 850], [.5, .25], .35, .5, 1.05), // Todoterreno
  mot(SA, SQ, TR, [34, 130], [2, .5], [.4, .15, .6], [260, 950], [.5, .3], .45, .55), // Furgón diésel
  mot(SA, SA, SQ, [56, 250], [.5, 2.01], [.5, .35, .12], [520, 2300], [.5, .22], 0, .08), // Berlineta
  mot(SA, SQ, TR, [46, 208], [1.01, .5], [.4, .3, .6], [380, 1800], [.5, .1], .95), // Turbo 80
  mot(SQ, TR, SI, [52, 198], [1.5, .5], [.3, .5, .5], [350, 1300], [.5, .2], .15, .12, .9), // Cubito
  mot(SA, SA, SA, [96, 560], [1.5, .5], [.4, .3, .28], [900, 5200], [.25, .05], .3, 0, .85), // Fórmula
  mot(SA, SQ, TR, [44, 176], [.5, 2], [.42, .35, .35], [330, 1250], [.5, .18], 0, .15, .95), // Duna
  mot(SQ, SA, TR, [54, 222], [1.01, .5], [.25, .35, .5], [430, 1600], [.5, .2], 0, .1, .92), // Uno
  mot(SA, TR, SQ, [43, 168], [1.5, .5], [.45, .4, .2], [340, 1200], [.25, .22], 0, .28, .95), // R12
  mot(SA, SQ, TR, [27, 104], [1.51, .5], [.5, .25, .8], [220, 880], [.25, .5], 0, .15, 1.15), // F100: V8
  mot(SQ, SA, TR, [24, 84], [2.02, .5], [.35, .35, .6], [260, 900], [1, .75], 0, .95, 1), // Rastrojero: diésel
  mot(SA, SA, TR, [38, 168], [1.5, .5], [.5, .4, .55], [320, 1750], [.5, .28], 0, .05, 1.12), // Torino: seis en línea
  mot(SA, TR, SQ, [35, 142], [1.5, .5], [.5, .55, .22], [270, 1150], [.5, .2], 0, .08, 1.08), // Falcon
  mot(SA, SQ, SA, [37, 158], [.5, 1.5], [.48, .28, .32], [300, 1500], [.5, .34], 0, .05, 1.1), // Chevy
  mot(SA, SA, SQ, [66, 330], [.5, 1.5], [.45, .4, .14], [650, 3400], [.5, .12], 0, 0, .95), // TC 2000
  mot(SA, SQ, SA, [21, 92], [.505, 1.5], [.55, .45, .35], [260, 1400], [.25, .85], 0, .1, 1.35), // Monster truck
  mot(SQ, SA, TR, [62, 246], [.5, 2], [.3, .22, .55], [480, 1500], [.5, .3], 0, .3, .88), // Fitito: chiquito y atrás
  mot(SQ, TR, SI, [38, 150], [.5, 1.5], [.4, .5, .5], [380, 1150], [.5, .7], 0, .5, .95), // 3CV: dos cilindros por aire
  mot(SA, SQ, SI, [40, 200], [1.01, .5], [.42, .3, .85], [340, 1600], [.25, .3], .8, 0, 1.08), // Bafle: turbo y mucho grave
  mot(SA, SQ, TR, [50, 224], [1.5, .505], [.45, .38, .4], [420, 2000], [.5, .4], .55, .1, 1), // Gorrudo: escape libre
  mot(SA, TR, SQ, [60, 290], [1.5, 2], [.42, .4, .15], [520, 2800], [.5, .1], .15, 0, .95), // Pichón
  mot(SA, SA, SQ, [36, 176], [1.02, .5], [.5, .4, .3], [320, 1700], [.25, .45], .6, .05, 1.08), // Ventajero: nitro
  mot(SA, SA, TR, [33, 146], [.5, 1.5], [.5, .42, .6], [290, 1400], [.25, .42], 0, .12, 1.12), // Don Campeón: ocho en V de antes
  mot(SA, TR, SQ, [31, 118], [1.5, .5], [.48, .45, .3], [260, 980], [.5, .32], 0, .45, 1.02), // Jeep
  mot(SQ, TR, SI, [36, 138], [2, 3], [.35, .5, .35], [300, 1150], [.5, .25], .1, .4, .95), // Heladero
  mot(SQ, SA, TR, [26, 92], [1.5, .5], [.36, .35, .6], [250, 860], [1, .65], .2, .85, 1.02), // Fletero: gasolero cargado
  mot(SA, TR, SQ, [40, 166], [1.5, .5], [.46, .45, .2], [330, 1250], [.5, .16], 0, .12, 1), // Peugeot 504
  mot(SQ, TR, SA, [50, 192], [.5, 1.5], [.3, .5, .2], [380, 1350], [.5, .34], 0, .32, .9), // Renoleta
  mot(SA, SQ, TR, [34, 132], [2, .5], [.42, .2, .55], [280, 1000], [1, .4], .05, .6, .98), // Tachero: gasolero
  mot(SA, SQ, TR, [40, 184], [1.5, .5], [.5, .3, .5], [340, 1650], [.25, .28], .45, 0, 1.06), // Patrullero
  mot(SA, SQ, TR, [25, 100], [1.5, .5], [.48, .3, .75], [240, 960], [.5, .4], .6, .55, 1.1), // Bombero
  mot(SA, SQ, TR, [22, 80], [2, .5], [.42, .28, .75], [230, 820], [1, .5], .5, .9, 1.1), // Colectivo: 1114
  mot(SA, SA, SI, [36, 190], [1.01, .5], [.42, .38, .9], [300, 1500], [.5, .2], .5, 0, 1.05), // Tiburón
  mot(SA, SA, SI, [70, 300], [1.007, .5], [.34, .34, .6], [700, 3800], [.25, .05], 1, 0, 1), // Cohete: turbina
  mot(SQ, TR, SI, [62, 240], [1.015, .5], [.3, .5, .4], [420, 1500], [.12, .4], 0, .1, .92), // Osito Mielero: zumba como un panal
  mot(SQ, TR, SI, [18, 74], [2, 1.5], [.4, .5, .8], [260, 900], [.5, .85], .15, .8, 1.1), // Vapor: pistones lentos
  mot(SA, SA, TR, [27, 118], [1.03, .5], [.5, .42, .7], [260, 1500], [.33, .5], .1, .3, 1.1), // Dragón: gruñido
  mot(SA, SQ, TR, [33, 138], [.5, 1.5], [.5, .3, .7], [240, 1050], [.25, .5], .1, .2, 1.08), // Oso Karateca
  mot(SA, SQ, SI, [60, 280], [1.5, .5], [.42, .22, .6], [520, 2900], [.5, .05], .85), // Superhéroe
  mot(SA, SQ, SA, [34, 166], [1.06, .5], [.42, .3, .4], [300, 1500], [.25, .45], .6, 0, 1.05), // Villano: desafinado a propósito
  mot(SI, TR, SQ, [66, 270], [1.5, 2.01], [.6, .5, .14], [600, 2600], [.08, .3], .7, 0, .98), // Hechicera
  mot(SQ, SA, TR, [40, 160], [2.02, .5], [.32, .35, .6], [380, 1700], [.5, .4], .1, .85, 1), // Caballero: chapa que repiquetea
  mot(SA, TR, SI, [36, 172], [.5, 1.5], [.42, .55, .8], [280, 1400], [.25, .2], .3, 0, 1.06), // Cantero: grave y parejo
  mot(SQ, SA, SQ, [47, 205], [1.07, .5], [.3, .4, .26], [420, 2000], [.37, .75], .2, .9, .98), // La Roñosa: chilla, tose y falla
  mot(SI, TR, SA, [70, 330], [2.01, 3], [.6, .4, .1], [700, 2600], [.5, .05], .6, 0, 1), // El Expreso: motor eléctrico
  mot(SA, TR, SI, [34, 150], [1.5, .5], [.36, .5, .7], [280, 1300], [.125, .55], .1, .35, 1), // Cronómetro: ocho en línea, con tic-tac
  mot(TR, SI, SA, [38, 166], [.5, 1.5], [.7, .7, .16], [320, 1300], [.5, .06], .3, 0, 1.05), // Pavo Real: suave y grave
  mot(SQ, SA, SI, [32, 148], [.5, 1.02], [.34, .5, .8], [240, 1250], [.25, .125], .35, .2, 1.06), // Invasor: tambor de guerra
  mot(SI, SA, TR, [24, 112], [1.04, .5], [.62, .4, .7], [220, 1050], [.2, .33], .25, .25, 1.12), // Abisal: burbujeo grave
  mot(TR, SI, SQ, [58, 236], [2, .5], [.62, .6, .1], [520, 2100], [.5, .3], .15, .3, 1.02), // Bonete: motorcito agudo y alegre
  mot(SI, TR, SI, [54, 248], [1.5, 3], [.62, .45, .22], [560, 2400], [.5, .22], .12, .1, 1), // Kitsune: silbido suave, casi un canto
];
function crearVoz(sal) {
  const o = [0, 1, 2].map(() => { const o = ac.createOscillator(), g = ac.createGain(); o.connect(g); o.start(); return [o, g]; }), lp = ac.createBiquadFilter(), amg = ac.createGain(), am = ac.createOscillator(), amk = ac.createGain(), out = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(), tu = ac.createOscillator(), tg = ac.createGain(), nz = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain();
  lp.type = 'lowpass'; lp.Q.value = 1.1; out.gain.value = 0; for (const [, g] of o) g.connect(amg); am.type = 'sawtooth'; am.connect(amk).connect(amg.gain); am.start(); amg.connect(lp).connect(out); tu.type = 'sine'; tg.gain.value = 0; tu.connect(tg).connect(out); tu.start(); nz.buffer = n?.b || ruidoB; nz.loop = true; nf.type = 'bandpass'; nf.frequency.value = 1900; nf.Q.value = .8; ng.gain.value = 0; nz.connect(nf).connect(ng); const na = ac.createGain(); na.gain.value = .5; amk.connect(na.gain); ng.connect(na).connect(out); nz.start(); out.connect(pan).connect(sal);
  let cual = -1, P = SON[0], pr = 0; return { poner(mod, r, gas, vol2, pn = 0, dop = 1) {
    const t = ac.currentTime, s = (p, x, k = .05) => p.setTargetAtTime(x, t, k); if (cual !== mod) { cual = mod; P = SON[mod] || SON[0]; [P.a, P.b, P.c].forEach((w, i) => { o[i][0].type = w; o[i][1].gain.value = P.m[i]; }); amg.gain.value = 1 - P.am[1] * .4; amk.gain.value = P.am[1] * .6; }
    const f = (P.f[0] + r * (P.f[1] - P.f[0])) * dop; pr += ((gas ? r : 0) - pr) * .06; s(o[0][0].frequency, f); s(o[1][0].frequency, f * P.r[0]); s(o[2][0].frequency, f * P.r[1]); s(am.frequency, f * P.am[0]); s(lp.frequency, P.lp[0] + r * (P.lp[1] - P.lp[0]) + gas * (P.lp[1] - P.lp[0]) * .7); s(tu.frequency, 1400 + pr * 5200); s(tg.gain, P.tur * .05 * pr * pr); s(ng.gain, P.tac * (.16 + r * .2)); s(out.gain, vol2 * P.g, .08); if (pan.pan) s(pan.pan, pn);
  } }; }
let ruidoB = null;
export function iniciar() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const m = ac.createGain(); m.gain.value = vol * .8; const cp = ac.createDynamicsCompressor(); m.connect(cp).connect(ac.destination);
  const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ruidoB = b;
  const eg2 = ac.createGain(); eg2.connect(m); const mio = crearVoz(eg2), vecino = crearVoz(eg2); // eg2 baja el motor mientras habla el copiloto
  const ruido = (tipo, f, q) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; fl.type = tipo; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl).connect(g).connect(m); s.start(); return { fl, g }; };
  n = { m, b, eg2, mio, vecino, agua: ruido('bandpass', 3800, .35), piso: ruido('lowpass', 500, .5), der: ruido('bandpass', 1100, 1.5), viento: ruido('highpass', 2500, .3) }; cargarVoz([]);
}
const RAT = [0, 13, 21, 30, 40, 54];
export function marcha(v) { v = Math.abs(v); let g = 1; while (g < 5 && v > RAT[g]) g++; return { g, rpm: Math.min(1, .3 + .7 * (v - RAT[g - 1] * .55) / (RAT[g] - RAT[g - 1] * .55)) }; }
// el auto más cercano también se escucha: más fuerte de cerca, del lado que está y con efecto Doppler
export function cerca(o, x, z, yaw, vx, vz) { if (!n) return; if (!o) { n.vecino.poner(0, 0, 0, 0); return; } const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz) || 1, pn = (-dx * Math.cos(yaw) + dz * Math.sin(yaw)) / d, ap = ((Math.sin(o.yaw) * o.vf - vx) * dx + (Math.cos(o.yaw) * o.vf - vz) * dz) / d; n.vecino.poner(o.a, marcha(o.vf).rpm, o.fl & 1 ? 0 : 1, .13 / (1 + (d / 9) ** 2), Math.max(-.8, Math.min(.8, pn * Math.min(1, d / 5))), Math.max(.8, Math.min(1.25, 343 / (343 + ap)))); }
export function lluvia(k) { if (n) n.agua.g.gain.setTargetAtTime(k * .085, ac.currentTime, .4); }
export function trueno() { if (!n) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), k = ac.createGain(); s.buffer = n.b; s.playbackRate.value = .5; f.type = 'lowpass'; f.frequency.setValueAtTime(420, t); f.frequency.exponentialRampToValueAtTime(70, t + 2.6); k.gain.setValueAtTime(.001, t); k.gain.linearRampToValueAtTime(.55, t + .08); k.gain.exponentialRampToValueAtTime(.12, t + .7); k.gain.linearRampToValueAtTime(.3, t + 1); k.gain.exponentialRampToValueAtTime(.001, t + 3); s.connect(f).connect(k).connect(n.m); s.start(t, Math.random() * .4, 3.1); }
// acelerada de muestra al elegir el auto en el garaje
let rug = 0; export function rugido(mod) { iniciar(); if (!n) return; clearInterval(rug); let i = 0; rug = setInterval(() => { const t = i++ / 30, r = t < .35 ? .15 + t * 2.2 : t < .55 ? .95 - (t - .35) * 1.5 : t < 1 ? .65 + (t - .55) * .8 : Math.max(.05, 1 - (t - 1) * 1.4), on = t < 1.7; n.mio.poner(mod, r, t < .35 || t > .55 && t < 1 ? 1 : 0, on ? .2 : 0); if (!on) clearInterval(rug); }, 33); }
export function motor(v, gas, desl, suelo, asf, on, mod = 0, reb = 0) {
  if (!n) return; const t = ac.currentTime, { rpm } = marcha(v), r = !suelo && gas ? 1 : Math.max(rpm, .22 + (Math.abs(v) < 2 ? gas * .5 : 0)) , s = (p, x, k = .05) => p.setTargetAtTime(x, t, k);
  if (on) clearInterval(rug); n.mio.poner(mod, Math.max(0, (r - .22) / .78), gas, on ? .1 + gas * .1 : 0); if (!on) cerca(null);
  s(n.piso.g.gain, on && suelo ? Math.min(.3, Math.abs(v) * .008) * (asf ? .5 : 1) : 0); s(n.piso.fl.frequency, 250 + Math.abs(v) * 14); s(n.der.g.gain, on && suelo ? Math.min(.28, Math.max(0, desl - 2) * .04) : 0); s(n.der.fl.frequency, asf ? 1500 : 700); s(n.viento.g.gain, on ? Math.min(.07, v * v * .00003) * (1 + reb * 1.8) : 0);
}
export function bip(f, d = .15, g = .25, tipo = 'square') { if (!n) return; const t = ac.currentTime, o = ac.createOscillator(), k = ac.createGain(); o.type = tipo; o.frequency.value = f; k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(k).connect(n.m); o.start(); o.stop(t + d); }
// rebote en una seta: resorte simpático que baja y vuelve a subir
export function boing(F) { if (!n) return; const t = ac.currentTime, o = ac.createOscillator(), k = ac.createGain(), v = Math.min(.34, .16 + F * .012); o.type = 'triangle'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(130, t + .09); o.frequency.exponentialRampToValueAtTime(420, t + .3); k.gain.setValueAtTime(.001, t); k.gain.linearRampToValueAtTime(v, t + .015); k.gain.exponentialRampToValueAtTime(.001, t + .42); o.connect(k).connect(n.m); o.start(t); o.stop(t + .45); }
export function golpe(F) { if (!n) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), k = ac.createGain(); s.buffer = n.b; f.type = 'lowpass'; f.frequency.value = 900; k.gain.setValueAtTime(Math.min(.9, F * .06), t); k.gain.exponentialRampToValueAtTime(.001, t + .35); s.connect(f).connect(k).connect(n.m); s.start(t, Math.random(), .4); bip(70, .2, Math.min(.5, F * .04), 'sine'); }
export function salpicar(F) { if (!n) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), k = ac.createGain(); s.buffer = n.b; f.type = 'bandpass'; f.Q.value = .6; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(700, t + .45); k.gain.setValueAtTime(.001, t); k.gain.linearRampToValueAtTime(Math.min(.55, .12 + F * .012), t + .03); k.gain.exponentialRampToValueAtTime(.001, t + .5); s.connect(f).connect(k).connect(n.m); s.start(t, Math.random(), .55); }
// aplausos del público: cientos de palmas sueltas, armadas una sola vez. seg = 0 los corta
let palmas = null, suenan = null; export function aplauso(seg) {
  if (suenan) { const { s, k } = suenan; suenan = null; k.gain.cancelScheduledValues(ac.currentTime); k.gain.setTargetAtTime(0, ac.currentTime, .12); s.stop(ac.currentTime + .6); } if (!n || !seg) return;
  if (!palmas) { const F = ac.sampleRate, D = F * 3; palmas = ac.createBuffer(1, D, F); const d = palmas.getChannelData(0); for (let q = 0; q < 420; q++) { const i0 = Math.random() * D | 0, a = .1 + Math.random() * .22, l = F * (.006 + Math.random() * .012); for (let i = 0; i < l * 5; i++) d[(i0 + i) % D] += (Math.random() * 2 - 1) * a * Math.exp(-i / l); } }
  const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), k = ac.createGain(); s.buffer = palmas; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .5; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(.3, t + .8); k.gain.setValueAtTime(.3, t + Math.max(1, seg - 1.5)); k.gain.linearRampToValueAtTime(0, t + seg); s.connect(f).connect(k).connect(n.m); s.start(t); s.stop(t + seg + .1); suenan = { s, k };
  s.onended = () => { if (suenan?.s === s) suenan = null; };
}
export function fanfarria(ok) { (ok ? [523, 659, 784, 1047] : [392, 330]).forEach((f, i) => setTimeout(() => bip(f, .3, .16, 'triangle'), i * 130)); }
// Copiloto: frases grabadas (voz/*.mp3), iguales para todos; se bajan las del tramo. Si no cargan, usa la voz del navegador
const grab = {}, pedidas = new Set(); let libre = 0, ultima = '';
export function cargarVoz(claves) { for (const c of claves) pedidas.add(c); if (!ac) return; for (const f of pedidas) if (!(f in grab)) { grab[f] = null; fetch(`voz/${f}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { grab[f] = b; }).catch(() => { delete grab[f]; }); } }
export const dichas = () => ({ n: Object.values(grab).filter(Boolean).length, ultima, estado: ac?.state || 'sin iniciar' });
export const duraVoz = c => grab[c] ? grab[c].duration + .03 : .15 + texto(c).length * .055;
export function decir(claves) { // claves de notas.js, en orden: se dicen pegadas, como una sola frase
  if (!voz || !vol) return;
  if (n && ac.state === 'running' && claves.every(c => grab[c])) { const t0 = Math.max(ac.currentTime, libre); let t = t0; if (t - ac.currentTime > 1) return; for (const c of claves) { const s = ac.createBufferSource(), k = ac.createGain(); s.buffer = grab[c]; k.gain.value = 2.6; s.connect(k).connect(n.m); s.start(t); t += grab[c].duration + .03; } libre = t; ultima = claves.join(' '); const g = n.eg2.gain; g.cancelScheduledValues(t0); g.setTargetAtTime(.45, t0, .04); g.setTargetAtTime(1, libre, .15); return; }
  try { const S = speechSynthesis; if (S.pending) S.cancel(); const vs = S.getVoices(), v = vs.find(v => /es[-_]AR/i.test(v.lang)) || vs.find(v => /^es/i.test(v.lang)), u = new SpeechSynthesisUtterance(claves.map(texto).join(', ')); if (v) u.voice = v; u.lang = v?.lang || 'es-AR'; u.rate = 1.35; u.volume = vol; S.speak(u); } catch {}
}
