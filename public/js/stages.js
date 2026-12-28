// Temas y tramos. Compartido entre servidor y navegador.
export const TEMAS = {
  sierra: { sup: 'TIERRA', mu: 1.08, amp: 26, road: [0x9a5a30, 0x86492a, 0xb0703c], ground: [0x7f9a2e, 0x6d8a2b, 0x99a83a, 0x8a7a35],
    cielo: [0x6fa9d8, 0xe6dcc2], sol: 0xfff0cf, solI: 2.9, amb: 1.25, monte: 0x7f97a0, polvo: 0xb98a5c, plantas: { copa: 4, pino: 2, arbusto: 3, roca: 1 }, dens: 2.6 },
  selva: { sup: 'BARRO', mu: 0.95, amp: 18, road: [0xa63f1d, 0x8e3419, 0xb84f28], ground: [0x3f7a2a, 0x336b27, 0x55892f, 0x2f6030],
    cielo: [0x7fb4c4, 0xd9e6cf], sol: 0xfff4d8, solI: 2.6, amb: 1.4, monte: 0x5f8573, polvo: 0xa85a38, plantas: { copa: 5, palmera: 2, arbusto: 4 }, dens: 3.3 },
  puna: { sup: 'ARENA', mu: 1.0, amp: 32, road: [0xcfa468, 0xc09358, 0xdcb47a], ground: [0xc98d55, 0xb97a48, 0xd6a066, 0xa96a44],
    cielo: [0x4d97d6, 0xf3dcb8], sol: 0xfff1d6, solI: 3.2, amb: 1.2, monte: 0xb58a7c, polvo: 0xe0bd88, plantas: { cardon: 4, roca: 3, arbusto: 2 }, dens: 1.3 },
  nieve: { sup: 'NIEVE', mu: 0.74, amp: 28, road: [0xc9d6e2, 0xb8c8d8, 0xdbe5ee], ground: [0xf0f5fa, 0xe2ebf4, 0xf8fbff, 0xd3e0ec],
    cielo: [0x8bb3d9, 0xe9eef4], sol: 0xfff3e2, solI: 2.2, amb: 1.5, monte: 0xa9bccf, polvo: 0xffffff, plantas: { pinonieve: 6, roca: 1 }, dens: 2.5 },
  asfalto: { sup: 'ASFALTO', mu: 1.42, amp: 22, road: [0x4c4f56, 0x45484f, 0x55585f], ground: [0xa9a045, 0x93963c, 0xbcaa50, 0x7f8a38],
    cielo: [0x5f9fdc, 0xf0e2c8], sol: 0xfff0d0, solI: 3.0, amb: 1.25, monte: 0x8b98ad, polvo: 0xcccccc, plantas: { alamo: 4, copa: 2, arbusto: 2, roca: 1 }, dens: 1.8 },
  noche: { sup: 'TIERRA', mu: 1.08, amp: 24, road: [0x8f5b38, 0x7e4e30, 0xa06a42], ground: [0x5b7a3a, 0x4c6a34, 0x6c8840, 0x506036],
    cielo: [0x0b1330, 0x27365e], sol: 0x9db8ff, solI: 0.75, amb: 0.75, monte: 0x1a2646, polvo: 0x8c745c, plantas: { pino: 5, copa: 2, arbusto: 2, roca: 1 }, dens: 2.5, noche: true },
  otono: { sup: 'TIERRA', mu: 1.05, amp: 26, road: [0x7d4f33, 0x6b4129, 0x94643f], ground: [0xa8842f, 0x8f7a2e, 0xb8752a, 0x9a5a28],
    cielo: [0x7ea6c8, 0xf0dcb8], sol: 0xffdca4, solI: 3.1, amb: 1.05, monte: 0x9a8f8a, polvo: 0xa67c55, plantas: { otonal: 6, pino: 1, arbusto: 2, roca: 1 }, dens: 3, dir: [.75, .5, -.4], cae: ['hojas', 0xe08a2a] },
  volcan: { sup: 'RIPIO', mu: 1.0, amp: 34, road: [0x7c6e68, 0x695c57, 0x8f807a], ground: [0x3a3534, 0x4a4240, 0x2f2b2c, 0x5a3f36],
    cielo: [0x5a6478, 0xd9a98a], sol: 0xffc090, solI: 3.0, amb: 1.0, monte: 0x5a4a50, polvo: 0x7a6e6a, plantas: { seco: 3, roca: 5, arbusto: 1 }, dens: 1.5, dir: [.7, .5, .45], cae: ['ceniza', 0xbdb4b0] },
  ocaso: { sup: 'ASFALTO', mu: 1.42, amp: 24, road: [0x4a4750, 0x413e48, 0x55515b], ground: [0x9c8436, 0x86753a, 0xb08c3c, 0x776a3c],
    cielo: [0x4f5d9c, 0xffae74], sol: 0xffb066, solI: 3.6, amb: .95, monte: 0x8a5f7c, polvo: 0xd8b090, plantas: { alamo: 3, copa: 3, arbusto: 2 }, dens: 2, dir: [.62, .3, .7] },
  salina: { sup: 'SAL', mu: 1.12, amp: 7, road: [0xc9b697, 0xb9a586, 0xd8c8ac], ground: [0xf1ede6, 0xe6e0d6, 0xf7f4ee, 0xdcd2c4],
    cielo: [0x3f8fdc, 0xdfeaf2], sol: 0xfff4e0, solI: 2.4, amb: 1.25, monte: 0x9d8fa8, polvo: 0xffffff, plantas: { roca: 2, cardon: 1, arbusto: 1 }, dens: .6 },
  niebla: { sup: 'BARRO', mu: .98, amp: 24, road: [0x6b5540, 0x5c4836, 0x7d654c], ground: [0x4f6b3c, 0x456036, 0x5f7a45, 0x566a44],
    cielo: [0x9fb0b4, 0xc3cdcb], sol: 0xf0f4ee, solI: 1.5, amb: 1.6, monte: 0xa5b2b2, polvo: 0x8a7862, plantas: { pino: 5, copa: 2, arbusto: 3, roca: 1 }, dens: 3.2, vista: .5 },
};
export const TRAMOS = [
  { id: 'zorro', nombre: 'Cuesta del Zorro', tema: 'sierra', seed: 11, largo: 2900 },
  { id: 'colorada', nombre: 'Picada Colorada', tema: 'selva', seed: 23, largo: 3000 },
  { id: 'viento', nombre: 'Ruta del Viento', tema: 'asfalto', seed: 37, largo: 3800 },
  { id: 'salar', nombre: 'Quebrada Seca', tema: 'puna', seed: 41, largo: 3400 },
  { id: 'blanco', nombre: 'Paso Blanco', tema: 'nieve', seed: 53, largo: 2700 },
  { id: 'luna', nombre: 'Monte sin Luna', tema: 'noche', seed: 67, largo: 2800 },
  { id: 'cabras', nombre: 'Paso de las Cabras', tema: 'otono', seed: 71, largo: 3100, tipo: 'trabado' },
  { id: 'ceniza', nombre: 'Boca de Ceniza', tema: 'volcan', seed: 79, largo: 3300 },
  { id: 'siesta', nombre: 'Ruta de la Siesta', tema: 'ocaso', seed: 83, largo: 4600, tipo: 'rapido' },
  { id: 'salina', nombre: 'Salina Brava', tema: 'salina', seed: 97, largo: 4800, tipo: 'rapido' },
  { id: 'bruma', nombre: 'Bosque de Bruma', tema: 'niebla', seed: 101, largo: 2900 },
  { id: 'tigre', nombre: 'Huella del Yaguareté', tema: 'selva', seed: 109, largo: 3500, tipo: 'trabado' },
  { id: 'condor', nombre: 'Vuelta del Cóndor', tema: 'puna', seed: 113, largo: 4200 },
  { id: 'glaciar', nombre: 'Espalda del Glaciar', tema: 'nieve', seed: 127, largo: 3600, tipo: 'rapido' },
  { id: 'herradura', nombre: 'Las Herraduras', tema: 'asfalto', seed: 131, largo: 3200, tipo: 'trabado' },
  { id: 'fogon', nombre: 'Último Fogón', tema: 'noche', seed: 139, largo: 3500 },
  { id: 'hojas', nombre: 'Camino de Hojas', tema: 'otono', seed: 149, largo: 3800, tipo: 'rapido' },
  { id: 'diablo', nombre: 'Garganta del Diablo Flaco', tema: 'volcan', seed: 151, largo: 2800, tipo: 'trabado' },
  { id: 'molinos', nombre: 'Los Molinos', tema: 'sierra', seed: 163, largo: 4000, tipo: 'rapido' },
  { id: 'costera', nombre: 'Costera del Ocaso', tema: 'ocaso', seed: 173, largo: 3700 },
  { id: 'duende', nombre: 'Monte del Duende', tema: 'niebla', seed: 181, largo: 3400, tipo: 'trabado' },
  { id: 'espejo', nombre: 'El Espejo', tema: 'salina', seed: 191, largo: 3600 },
  { id: 'lobizon', nombre: 'Picada del Lobizón', tema: 'noche', seed: 193, largo: 3900, tipo: 'trabado' },
  { id: 'panas', nombre: 'Gran Final de los Panas', tema: 'sierra', seed: 211, largo: 5200 },
];
const KT = Object.keys(TEMAS);
// "azar-123" = tramo sorpresa: la misma semilla da el mismo tramo en todas las PC
export function tramoPorId(id) {
  const t = TRAMOS.find(t => t.id === id);
  if (t) return t;
  const m = /^azar-(\d{1,6})$/.exec(String(id));
  if (!m) return null;
  const k = +m[1];
  return { id: 'azar-' + k, nombre: 'Sorpresa ' + k, tema: KT[k % KT.length], seed: 1000 + k, largo: 2500 + (k * 37) % 1300, tipo: ['', 'rapido', 'trabado'][k % 3] };
}
