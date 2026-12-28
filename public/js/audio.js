// Todo sintetizado: no hay archivos de sonido
let ac = null, n = null, vol = 1, voz = true;
export const ajustes = o => { if ('vol' in o) { vol = o.vol; if (n) n.m.gain.value = vol * .8; } if ('voz' in o) { voz = o.voz; if (!voz) try { speechSynthesis.cancel(); } catch {} } };
export function iniciar() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const m = ac.createGain(); m.gain.value = vol * .8; const cp = ac.createDynamicsCompressor(); m.connect(cp).connect(ac.destination);
  const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const osc = (t, k) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = t; g.gain.value = k; o.connect(g); o.start(); return [o, g]; };
  const eg = ac.createGain(), lp = ac.createBiquadFilter(); eg.gain.value = 0; lp.type = 'lowpass'; lp.connect(eg).connect(m); const [o1, a] = osc('sawtooth', .5), [o2, c] = osc('square', .3), [o3, e] = osc('triangle', .6); a.connect(lp); c.connect(lp); e.connect(lp);
  const ruido = (tipo, f, q) => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; fl.type = tipo; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl).connect(g).connect(m); s.start(); return { fl, g }; };
  n = { m, b, eg, lp, o1, o2, o3, piso: ruido('lowpass', 500, .5), der: ruido('bandpass', 1100, 1.5), viento: ruido('highpass', 2500, .3) };
}
const RAT = [0, 13, 21, 30, 40, 54];
export function marcha(v) { v = Math.abs(v); let g = 1; while (g < 5 && v > RAT[g]) g++; return { g, rpm: Math.min(1, .3 + .7 * (v - RAT[g - 1] * .55) / (RAT[g] - RAT[g - 1] * .55)) }; }
export function motor(v, gas, desl, suelo, asf, on) {
  if (!n) return; const t = ac.currentTime, { rpm } = marcha(v), r = !suelo && gas ? 1 : Math.max(rpm, .22 + (Math.abs(v) < 2 ? gas * .5 : 0)), f = 45 + r * 145, s = (p, x, k = .05) => p.setTargetAtTime(x, t, k);
  s(n.o1.frequency, f); s(n.o2.frequency, f * .5); s(n.o3.frequency, f * 1.01); s(n.lp.frequency, 350 + r * 1100 + gas * 900); s(n.eg.gain, on ? .1 + gas * .1 : 0, .08);
  s(n.piso.g.gain, on && suelo ? Math.min(.3, Math.abs(v) * .008) * (asf ? .5 : 1) : 0); s(n.piso.fl.frequency, 250 + Math.abs(v) * 14); s(n.der.g.gain, on && suelo ? Math.min(.28, Math.max(0, desl - 2) * .04) : 0); s(n.der.fl.frequency, asf ? 1500 : 700); s(n.viento.g.gain, on ? Math.min(.07, v * v * .00003) : 0);
}
export function bip(f, d = .15, g = .25, tipo = 'square') { if (!n) return; const t = ac.currentTime, o = ac.createOscillator(), k = ac.createGain(); o.type = tipo; o.frequency.value = f; k.gain.setValueAtTime(g, t); k.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(k).connect(n.m); o.start(); o.stop(t + d); }
export function golpe(F) { if (!n) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), k = ac.createGain(); s.buffer = n.b; f.type = 'lowpass'; f.frequency.value = 900; k.gain.setValueAtTime(Math.min(.9, F * .06), t); k.gain.exponentialRampToValueAtTime(.001, t + .35); s.connect(f).connect(k).connect(n.m); s.start(t, Math.random(), .4); bip(70, .2, Math.min(.5, F * .04), 'sine'); }
export function fanfarria(ok) { (ok ? [523, 659, 784, 1047] : [392, 330]).forEach((f, i) => setTimeout(() => bip(f, .3, .16, 'triangle'), i * 130)); }
export function decir(t) { if (!voz || !vol) return; try { const S = speechSynthesis; if (S.pending) S.cancel(); const u = new SpeechSynthesisUtterance(t); const vs = S.getVoices(); const v = vs.find(v => v.localService && /es[-_]AR/i.test(v.lang)) || vs.find(v => v.localService && /^es/i.test(v.lang)); if (!v) return; u.voice = v; u.lang = v.lang; u.rate = 1.35; u.volume = vol; S.speak(u); } catch {} }
