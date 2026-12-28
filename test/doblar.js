// Radio de giro a fondo de volante, y si a esa velocidad se puede tomar cada curva
import { nuevoAuto, paso, PASO } from '../public/js/physics.js';
for (const [n, mu] of [['tierra', 1.08], ['nieve', .74], ['asfalto', 1.42]]) for (const v0 of [40, 60, 80, 110]) {
  const T = { T: { mu }, n: 9, height: () => 0, solidos() {}, nearest: (x, z, o) => (o.lat = 0, o), refine: (x, z, i, w, o) => Object.assign(o, { i: 0, f: 0, lat: 0, d: 0 }) };
  const c = nuevoAuto({ x: 0, y: 0, z: 0, yaw: 0 }); c.vz = v0 / 3.6; let g = 0, t45 = 0, R = 0;
  for (let t = 0; t < 1.5; t += PASO) { const v = Math.hypot(c.vx, c.vz), a = Math.atan2(c.vx, c.vz); paso(c, { steer: 1, gas: v < v0 / 3.6 ? 1 : 0, brake: 0, hb: false }, T, PASO); let d = Math.atan2(c.vx, c.vz) - a; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); g += d; if (!t45 && g > Math.PI / 4) t45 = t; R = v * PASO / d; }
  console.log(n.padEnd(8), v0 + ' km/h', 'radio', R.toFixed(0) + ' m', ' 45° en', t45 ? t45.toFixed(2) + ' s' : 'más de 1.5 s', ' queda a', (Math.hypot(c.vx, c.vz) * 3.6).toFixed(0), 'derrape', (Math.abs(Math.atan2(c.vl, c.vf)) * 57.3).toFixed(0) + '°');
}
