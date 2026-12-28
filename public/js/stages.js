// Temas y tramos. Compartido entre servidor y navegador.
export const TEMAS = {
  sierra: { sup: 'TIERRA', mu: 1.08, amp: 26, road: [0x9a5a30, 0x86492a, 0xb0703c], ground: [0x7f9a2e, 0x6d8a2b, 0x99a83a, 0x8a7a35],
    cielo: [0x6fa9d8, 0xe6dcc2], sol: 0xfff0cf, solI: 2.9, amb: 1.25, monte: 0x7f97a0, polvo: 0xb98a5c, plantas: { copa: 4, pino: 2, arbusto: 3, roca: 1 }, dens: 2.6 },
  selva: { sup: 'BARRO', mu: 0.95, amp: 18, road: [0xa63f1d, 0x8e3419, 0xb84f28], ground: [0x3f7a2a, 0x336b27, 0x55892f, 0x2f6030],
    cielo: [0x7fb4c4, 0xd9e6cf], sol: 0xfff4d8, solI: 2.6, amb: 1.4, monte: 0x5f8573, polvo: 0xa85a38, plantas: { copa: 5, palmera: 2, arbusto: 4 }, dens: 3.3 },
  puna: { arido: true, llamas: true, pasto: 2, sup: 'ARENA', mu: 1.0, amp: 32, road: [0xcfa468, 0xc09358, 0xdcb47a], ground: [0xc98d55, 0xb97a48, 0xd6a066, 0xa96a44],
    cielo: [0x4d97d6, 0xf3dcb8], sol: 0xfff1d6, solI: 3.2, amb: 1.2, monte: 0xb58a7c, polvo: 0xe0bd88, plantas: { cardon: 4, roca: 3, arbusto: 2 }, dens: 1.3 },
  nieve: { arido: true, pasto: 1, sup: 'NIEVE', mu: 0.74, amp: 28, road: [0xc9d6e2, 0xb8c8d8, 0xdbe5ee], ground: [0xf0f5fa, 0xe2ebf4, 0xf8fbff, 0xd3e0ec],
    cielo: [0x8bb3d9, 0xe9eef4], sol: 0xfff3e2, solI: 2.2, amb: 1.5, monte: 0xa9bccf, polvo: 0xffffff, plantas: { pinonieve: 6, roca: 1 }, dens: 2.5 },
  asfalto: { sup: 'ASFALTO', mu: 1.42, amp: 22, road: [0x4c4f56, 0x45484f, 0x55585f], ground: [0xa9a045, 0x93963c, 0xbcaa50, 0x7f8a38],
    cielo: [0x5f9fdc, 0xf0e2c8], sol: 0xfff0d0, solI: 3.0, amb: 1.25, monte: 0x8b98ad, polvo: 0xcccccc, plantas: { alamo: 4, copa: 2, arbusto: 2, roca: 1 }, dens: 1.8 },
  noche: { sup: 'TIERRA', mu: 1.08, amp: 24, road: [0x8f5b38, 0x7e4e30, 0xa06a42], ground: [0x5b7a3a, 0x4c6a34, 0x6c8840, 0x506036],
    cielo: [0x0b1330, 0x27365e], sol: 0x9db8ff, solI: 0.75, amb: 0.75, monte: 0x1a2646, polvo: 0x8c745c, plantas: { pino: 5, copa: 2, arbusto: 2, roca: 1 }, dens: 2.5, noche: true },
  otono: { sup: 'TIERRA', mu: 1.05, amp: 26, road: [0x7d4f33, 0x6b4129, 0x94643f], ground: [0xa8842f, 0x8f7a2e, 0xb8752a, 0x9a5a28],
    cielo: [0x7ea6c8, 0xf0dcb8], sol: 0xffdca4, solI: 3.1, amb: 1.05, monte: 0x9a8f8a, polvo: 0xa67c55, plantas: { otonal: 6, pino: 1, arbusto: 2, roca: 1 }, dens: 3, dir: [.75, .5, -.4], cae: ['hojas', 0xe08a2a] },
  volcan: { arido: true, pasto: 2, sup: 'RIPIO', mu: 1.0, amp: 34, road: [0x7c6e68, 0x695c57, 0x8f807a], ground: [0x3a3534, 0x4a4240, 0x2f2b2c, 0x5a3f36],
    cielo: [0x5a6478, 0xd9a98a], sol: 0xffc090, solI: 3.0, amb: 1.0, monte: 0x5a4a50, polvo: 0x7a6e6a, plantas: { seco: 3, roca: 5, arbusto: 1 }, dens: 1.5, dir: [.7, .5, .45], cae: ['ceniza', 0xbdb4b0] },
  ocaso: { sup: 'ASFALTO', mu: 1.42, amp: 24, road: [0x4a4750, 0x413e48, 0x55515b], ground: [0x9c8436, 0x86753a, 0xb08c3c, 0x776a3c],
    cielo: [0x4f5d9c, 0xffae74], sol: 0xffb066, solI: 3.6, amb: .95, monte: 0x8a5f7c, polvo: 0xd8b090, plantas: { alamo: 3, copa: 3, arbusto: 2 }, dens: 2, dir: [.62, .3, .7] },
  salina: { arido: true, pasto: 1, sup: 'SAL', mu: 1.12, amp: 7, road: [0xc9b697, 0xb9a586, 0xd8c8ac], ground: [0xf1ede6, 0xe6e0d6, 0xf7f4ee, 0xdcd2c4],
    cielo: [0x3f8fdc, 0xdfeaf2], sol: 0xfff4e0, solI: 2.4, amb: 1.25, monte: 0x9d8fa8, polvo: 0xffffff, plantas: { roca: 2, cardon: 1, arbusto: 1 }, dens: .6 },
  niebla: { sup: 'BARRO', mu: .98, amp: 24, road: [0x6b5540, 0x5c4836, 0x7d654c], ground: [0x4f6b3c, 0x456036, 0x5f7a45, 0x566a44],
    cielo: [0x9fb0b4, 0xc3cdcb], sol: 0xf0f4ee, solI: 1.5, amb: 1.6, monte: 0xa5b2b2, polvo: 0x8a7862, plantas: { pino: 5, copa: 2, arbusto: 3, roca: 1 }, dens: 3.2, vista: .5 },
};
// variantes de ambiente a partir de los de arriba
const V = (b, o) => ({ ...TEMAS[b], ...o });
Object.assign(TEMAS, {
  costa: V('asfalto', { ground: [0xe2cc94, 0xd2b97e, 0xa9b04e, 0xeedcaa], cielo: [0x3f9be0, 0xd8eef2], monte: 0x2f86b0, plantas: { palmera: 6, arbusto: 3, roca: 1 }, amp: 12, dens: 1.8, solI: 3.2 }),
  otonoRuta: V('otono', { dens: 2.6 }),
  medano: V('puna', { ground: [0xc8643a, 0xb5522e, 0xd97a48, 0xa84a2c], road: [0xd98a58, 0xc67748, 0xe69c6a], cielo: [0x4d8fd0, 0xf6cfa4], monte: 0xb0604a, polvo: 0xe09a6c, plantas: { arbusto: 3, roca: 2, seco: 1 }, amp: 30, dens: .9 }),
  canadon: V('puna', { amp: 50, plantas: { roca: 5, cardon: 1, arbusto: 2 }, dens: 1.7, dir: [.7, .5, .4] }),
  cardones: V('puna', { plantas: { cardon: 8, roca: 1, arbusto: 2 }, dens: 2 }),
  desiertoNoche: V('noche', { arido: true, llamas: true, pasto: 2, road: [0xa88458, 0x95734a, 0xba9668], ground: [0x8a6a50, 0x795a44, 0x9a785a, 0x6c5142], plantas: { cardon: 3, roca: 3, arbusto: 2 }, dens: 1.3 }),
  ventisca: V('nieve', { cielo: [0xb4c2d0, 0xdce4ec], solI: 1.3, amb: 1.75, vista: .55, amp: 24 }),
  lago: V('nieve', { amp: 9, dens: 1.5, cielo: [0x5fa4dc, 0xe4f0f8], ground: [0xe4eff8, 0xcfe2f0, 0xf6fbff, 0xbdd6e8] }),
  cornisa: V('nieve', { amp: 52, dens: 1.9, plantas: { pinonieve: 4, roca: 3 } }),
  nieveNoche: V('nieve', { noche: true, cielo: [0x0c1636, 0x33476e], sol: 0xa8c2ff, solI: .85, amb: .85, monte: 0x24345a, ground: [0xb8c6dc, 0xa8b8d0, 0xc6d2e4, 0x9aabc6], road: [0x93a4bc, 0x8495ae, 0xa3b3c9] }),
  pinar: V('nieve', { plantas: { pinonieve: 9, roca: 1 }, dens: 4 }),
  glaciar: V('nieve', { plantas: { roca: 5, pinonieve: 1 }, dens: .9, amp: 34, ground: [0xcfe6f4, 0xb4d6ec, 0xe8f5fc, 0x9cc6e2], cielo: [0x5c86c8, 0xf4d8cc], sol: 0xffd9b8, dir: [.7, .42, .5], monte: 0x86a8cc }),
  final: V('ocaso', { road: [0x9a5a30, 0x86492a, 0xb0703c], polvo: 0xb98a5c, plantas: { copa: 4, alamo: 2, arbusto: 3, roca: 1 }, dens: 2.4 }),
});
// La superficie de cada fecha manda sobre la del paisaje
const SUP = {
  ASFALTO: { sup: 'ASFALTO', mu: 1.42, polvo: 0xcccccc, road: [0x4c4f56, 0x45484f, 0x55585f] },
  RIPIO: { sup: 'RIPIO', mu: 1.04, polvo: 0xb3a48e, road: [0x9a8a74, 0x86775f, 0xad9c84] },
  NIEVE: { sup: 'NIEVE', mu: .78 }, ARENA: { sup: 'ARENA', mu: 1.0 }, TIERRA: { sup: 'TIERRA', mu: 1.08 }, SAL: { sup: 'SAL', mu: 1.12 },
};
const memo = new Map();
export function temaDe(st) { const k = st.tema + '|' + (st.sup || ''); if (!memo.has(k)) memo.set(k, { ...TEMAS[st.tema], ...(SUP[st.sup] || {}) }); return memo.get(k); }

// rapido: rectas largas y curvas abiertas.
// Los 28 tramos del torneo. La ruta es la del dibujo (lienzo de 200x140); los km del dibujo se corren a 1:ESCALA
export const ESCALA = 3;
export const FECHAS = ['Asfalto', 'Ripio', 'Nieve', 'Arena y tierra'];
export const TRAMOS = [
  { id: 'f1-caracol', num: 1, fecha: 0, nombre: 'El Caracol', km: 9.0, dif: 2, tema: 'asfalto', sup: 'ASFALTO', amb: 'campo', seed: 301, ruta: '15,120 34,107 55,115 80,95 75,70 95,55 130,60 150,45 145,25 168,31 185,15' },
  { id: 'f1-herradura', num: 2, fecha: 0, nombre: 'La Herradura', km: 10.4, dif: 2, tema: 'otonoRuta', sup: 'ASFALTO', amb: 'otoño', seed: 314, ruta: '15,25 60,20 87,13 110,28 135,45 120,62 70,65 50,80 65,100 92,113 120,105 150,95 185,120' },
  { id: 'f1-costanera', rapido: true, num: 3, fecha: 0, nombre: 'Costanera', km: 11.3, dif: 3, tema: 'costa', sup: 'ASFALTO', amb: 'costa', seed: 327, ruta: '20,125 33,104 25,80 45,50 80,45 95,65 90,95 110,115 140,105 145,70 145,47 165,35 185,20' },
  { id: 'f1-horquillas', num: 4, fecha: 0, nombre: 'Las Horquillas', zigzag: 165, km: 10.7, dif: 3, tema: 'asfalto', sup: 'ASFALTO', amb: 'campo', seed: 340, ruta: '12,70 19,49 40,45 70,40 90,60 94,82 115,90 145,95 160,75 145,55 150,30 185,25' },
  { id: 'f1-puerto', num: 5, fecha: 0, nombre: 'Puerto Viejo', km: 12.1, dif: 3, tema: 'ocaso', sup: 'ASFALTO', amb: 'atardecer', seed: 353, ruta: '18,20 16,44 35,60 41,83 25,100 50,120 85,110 95,75 115,45 150,40 165,65 155,100 185,120' },
  { id: 'f1-triangulo', num: 6, fecha: 0, nombre: 'El Triángulo', km: 13.0, dif: 4, tema: 'noche', sup: 'ASFALTO', amb: 'noche', seed: 366, ruta: '15,115 42,128 70,120 93,105 120,112 135,95 115,82 75,85 55,70 70,52 120,50 150,35 140,18 95,15' },
  { id: 'f1-autodromo', rapido: true, num: 7, fecha: 0, nombre: 'Autódromo Sur', km: 12.4, dif: 4, tema: 'costa', sup: 'ASFALTO', amb: 'costa', seed: 379, ruta: '15,40 23,20 45,18 75,30 80,65 60,95 80,120 103,130 125,118 140,90 130,60 150,40 185,50' },
  { id: 'f2-pelado', rapido: true, num: 8, fecha: 1, nombre: 'Cerro Pelado', km: 11.6, dif: 2, tema: 'volcan', sup: 'RIPIO', amb: 'volcán', seed: 392, ruta: '20,120 45,95 40,65 55,40 68,22 90,25 109,38 130,30 160,50 185,45 188,20' },
  { id: 'f2-quebrada', num: 9, fecha: 1, nombre: 'La Quebrada', km: 11.0, dif: 2, tema: 'canadon', sup: 'RIPIO', amb: 'cañón', seed: 405, ruta: '15,60 35,30 65,35 70,60 95,75 110,55 135,35 165,45 175,75 155,95 141,111 120,105 100,125 81,112 60,120' },
  { id: 'f2-arroyo', num: 10, fecha: 1, nombre: 'Arroyo Seco', km: 11.9, dif: 3, tema: 'sierra', sup: 'RIPIO', amb: 'sierra', seed: 418, ruta: '185,125 171,109 150,115 135,90 155,70 175,55 165,30 145,37 130,22 105,40 80,60 50,55 40,35 15,20' },
  { id: 'f2-losmolinos', num: 11, fecha: 1, nombre: 'Los Molinos', km: 11.3, dif: 3, tema: 'sierra', sup: 'RIPIO', amb: 'sierra', seed: 431, ruta: '15,125 30,95 65,85 86,98 110,90 140,75 135,55 100,50 85,35 100,18 122,10 145,15 185,35' },
  { id: 'f2-elzorro', num: 12, fecha: 1, nombre: 'El Zorro', km: 12.7, dif: 3, tema: 'noche', sup: 'RIPIO', amb: 'noche', seed: 444, ruta: '12,100 40,115 70,100 75,70 55,45 70,22 105,25 120,50 112,71 125,90 145,95 150,115 180,100 185,65' },
  { id: 'f2-estancia', rapido: true, num: 13, fecha: 1, nombre: 'Estancia Grande', km: 13.6, dif: 4, tema: 'otono', sup: 'RIPIO', amb: 'otoño', seed: 457, ruta: '20,20 43,36 70,30 100,20 140,25 170,45 160,70 120,72 95,90 105,115 145,122 162,105 185,110' },
  { id: 'f2-real', num: 14, fecha: 1, nombre: 'Camino Real', km: 13.0, dif: 4, tema: 'niebla', sup: 'RIPIO', amb: 'niebla', seed: 470, ruta: '15,80 32,90 30,110 60,120 85,100 80,75 100,55 130,70 145,100 170,105 185,80 188,58 170,45 180,15' },
  { id: 'f3-helado', num: 15, fecha: 2, nombre: 'Paso Helado', km: 12.2, dif: 2, tema: 'nieve', sup: 'NIEVE', amb: 'bosque nevado', seed: 483, ruta: '185,125 168,109 145,115 150,95 130,80 95,85 75,70 80,45 55,25 34,33 15,20' },
  { id: 'f3-ventisquero', rapido: true, num: 16, fecha: 2, nombre: 'Ventisquero', km: 11.6, dif: 2, tema: 'ventisca', sup: 'NIEVE', amb: 'ventisca', seed: 496, ruta: '15,120 50,95 80,105 108,113 135,100 150,80 130,65 80,62 65,45 90,28 113,13 140,20 185,25' },
  { id: 'f3-lago', rapido: true, num: 17, fecha: 2, nombre: 'Lago Blanco', km: 12.5, dif: 3, tema: 'lago', sup: 'NIEVE', amb: 'lago helado', seed: 509, ruta: '185,120 165,105 145,93 145,70 140,35 110,25 90,45 95,75 80,95 45,90 25,60 33,36 20,15' },
  { id: 'f3-cornisa', num: 18, fecha: 2, nombre: 'La Cornisa', km: 13.9, dif: 3, tema: 'cornisa', sup: 'NIEVE', amb: 'montaña', seed: 522, ruta: '15,25 50,30 55,55 40,75 55,95 85,90 106,82 110,60 130,40 160,45 181,49 188,70' },
  { id: 'f3-refugio', num: 19, fecha: 2, nombre: 'Refugio', km: 13.3, dif: 3, tema: 'nieveNoche', sup: 'NIEVE', amb: 'noche nevada', seed: 535, ruta: '185,20 155,40 165,75 150,100 115,95 95,65 85,30 50,20 25,40 41,57 35,80 16,96 18,120' },
  { id: 'f3-pinar', num: 20, fecha: 2, nombre: 'Pinar Alto', km: 14.2, dif: 4, tema: 'pinar', sup: 'NIEVE', amb: 'pinar', seed: 548, ruta: '105,15 60,18 50,35 80,50 130,52 145,70 125,85 85,82 65,95 80,112 107,105 130,120 158,128 185,115' },
  { id: 'f3-elglaciar', num: 21, fecha: 2, nombre: 'Glaciar', km: 13.6, dif: 4, tema: 'glaciar', sup: 'NIEVE', amb: 'glaciar', seed: 561, ruta: '185,90 150,100 130,80 140,50 125,22 103,10 80,20 60,45 80,75 75,110 45,122 23,120 15,100' },
  { id: 'f4-medano', rapido: true, num: 22, fecha: 3, nombre: 'Médano Rojo', km: 12.8, dif: 2, tema: 'medano', sup: 'ARENA', amb: 'dunas', seed: 574, ruta: '12,20 15,45 40,50 70,30 91,38 110,25 132,22 145,40 160,65 155,95 180,120' },
  { id: 'f4-canadon', num: 23, fecha: 3, nombre: 'El Cañadón', km: 12.2, dif: 2, tema: 'canadon', sup: 'ARENA', amb: 'cañón', seed: 587, ruta: '60,20 81,28 100,15 120,35 141,29 155,45 175,65 165,95 135,105 110,85 95,65 70,80 65,105 35,110 15,80' },
  { id: 'f4-salinas', rapido: true, num: 24, fecha: 3, nombre: 'Salinas', km: 13.1, dif: 3, tema: 'salina', sup: 'SAL', amb: 'salar', seed: 600, ruta: '185,20 160,35 150,55 120,60 95,40 70,22 55,37 35,30 25,55 45,70 65,90 50,115 29,109 15,125' },
  { id: 'f4-serpiente', num: 25, fecha: 3, nombre: 'La Serpiente', km: 14.5, dif: 3, tema: 'selva', sup: 'TIERRA', amb: 'selva', seed: 613, ruta: '185,105 145,125 122,130 100,122 85,105 100,90 135,85 140,65 110,50 86,42 65,55 30,45 15,15' },
  { id: 'f4-huella', num: 26, fecha: 3, nombre: 'Huella Perdida', km: 13.9, dif: 3, tema: 'desiertoNoche', sup: 'ARENA', amb: 'desierto de noche', seed: 626, ruta: '15,65 28,81 20,100 50,115 75,90 88,71 80,50 95,25 130,22 145,45 125,70 130,100 160,115 188,100' },
  { id: 'f4-loscardones', rapido: true, num: 27, fecha: 3, nombre: 'Los Cardones', km: 14.8, dif: 4, tema: 'cardones', sup: 'ARENA', amb: 'cardonal', seed: 639, ruta: '185,30 162,35 145,18 105,25 95,50 120,68 160,70 170,95 140,115 100,120 70,110 43,104 20,120' },
  { id: 'f4-granfinal', num: 28, fecha: 3, nombre: 'Gran Final', km: 17.7, dif: 5, tema: 'final', sup: 'TIERRA', amb: 'atardecer', seed: 652, ruta: '20,15 30,45 12,58 15,80 30,105 55,100 53,80 70,70 100,55 120,75 115,100 140,120 170,110 185,80' },
];
for (const t of TRAMOS) t.largo = t.km * 1000 / ESCALA;
const KT = ['sierra', 'selva', 'puna', 'nieve', 'asfalto', 'noche', 'otono', 'volcan', 'ocaso', 'salina', 'niebla'];
// "azar-123" = tramo sorpresa: la misma semilla da el mismo tramo en todas las PC
// Los récords se guardan por trazado: si cambia el dibujo de los tramos, subir TRAZADO para no comparar tiempos de caminos distintos
export const TRAZADO = 3, claveRec = id => String(id).startsWith('azar-') ? id : id + '@' + TRAZADO;
export const N_AUTOS = 8;
export function tramoPorId(id) {
  const t = TRAMOS.find(t => t.id === id);
  if (t) return t;
  const m = /^azar-(\d{1,6})$/.exec(String(id));
  if (!m) return null;
  const k = +m[1];
  return { id: 'azar-' + k, nombre: 'Sorpresa ' + k, tema: KT[k % KT.length], seed: 1000 + k, largo: 2500 + (k * 37) % 1300, tipo: ['', 'rapido', 'trabado'][k % 3] };
}
