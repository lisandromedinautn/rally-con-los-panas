// El daño suma por zona, no castiga los roces y nunca baja
import assert from 'node:assert'; import { nuevoAuto, danar } from '../public/js/physics.js';
const auto = () => nuevoAuto({ x: 0, y: 0, z: 0, yaw: .7 }), dar = (c, F, f, l) => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); c.gF = F; c.gx = -(s * f + k * l); c.gz = -(k * f - s * l); c.gT = 0; danar(c, 1 / 120); c.gF = 0; }, niv = c => [0, 1, 2, 3].map(z => c.dan >> z * 2 & 3);
let c = auto(); for (let i = 0; i < 50; i++) dar(c, 3, 1, 0); assert.equal(c.dan, 0, 'los roces no cuentan');
[[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([f, l], z) => { c = auto(); dar(c, 6, f, l); dar(c, 6, f, l); assert.equal(c.dan, 0); dar(c, 6, f, l); assert.equal(niv(c)[z], 1, 'golpeado al tercero'); for (let i = 0; i < 4; i++) dar(c, 6, f, l); assert.deepEqual(niv(c), [0, 1, 2, 3].map(q => q === z ? 2 : 0), 'roto al séptimo, solo donde pegó'); });
c = auto(); dar(c, 21, 1, 0); assert.equal(niv(c)[0], 2, 'un palo muy duro lo rompe de una'); c = auto(); dar(c, 12.5, 1, 0); assert.equal(niv(c)[0], 1, 'uno fuerte lo deja golpeado'); c = auto(); let ant = niv(c); for (let i = 0; i < 300; i++) { dar(c, Math.random() * 25, Math.random() * 2 - 1, Math.random() * 2 - 1); const n = niv(c); assert(n.every((v, z) => v >= ant[z]), 'no se arregla solo'); ant = n; }
console.log('OK daños');
