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
  vina: V('asfalto', { ground: [0x7f9a3a, 0x9aa644, 0x6d8c36, 0xb8a04c], cielo: [0x5aa0dc, 0xf6e6c4], plantas: { alamo: 5, arbusto: 6, copa: 1 }, dens: 2.6, amp: 14, dir: [.6, .55, .5] }),
  altura: V('asfalto', { amp: 48, ground: [0x7d8a5a, 0x8f8a6c, 0x6b7a50, 0xa39a80], cielo: [0x3f82cc, 0xdbe6ee], monte: 0x8fa0b4, plantas: { pino: 4, roca: 4, arbusto: 1 }, dens: 1.7 }),
  rutaPuna: V('puna', { amp: 16, llamas: true }),
  neblinaRuta: V('niebla', { vista: .62, plantas: { pino: 7, copa: 1, arbusto: 2 }, dens: 3.4 }),
  nieblaCerrada: V('niebla', { vista: .42, cielo: [0x8a9aa0, 0xaebab8], ground: [0x4a5f3a, 0x3f5534, 0x5a6d42, 0x6a5f44] }),
  ripioOcaso: V('ocaso', { cielo: [0x5a4f98, 0xff9a70], amp: 28, plantas: { copa: 3, arbusto: 3, roca: 2 } }),
  polar: V('nieve', { noche: true, amb: .85, ground: [0xb8c6dc, 0xa8b8d0, 0xc6d2e4, 0x9aabc6], road: [0x93a4bc, 0x8495ae, 0xa3b3c9], cielo: [0x071a30, 0x1f7a68], sol: 0x9ff0d8, solI: .8, monte: 0x14384a, plantas: { pinonieve: 5, roca: 2 }, dens: 2 }),
  deshielo: V('nieve', { ground: [0xdfe8ee, 0x8f9a5c, 0xc8d4d8, 0x7d8450], cielo: [0x6fb0e0, 0xf4ecd8], solI: 2.7, plantas: { pinonieve: 2, pino: 3, roca: 1 }, dens: 2 }),
  oasis: V('puna', { ground: [0xe0bd7c, 0xd2ab68, 0xb8a85a, 0xe8cc92], plantas: { palmera: 6, arbusto: 4, roca: 1 }, dens: 1.7, amp: 16, llamas: false }),
  luna: V('puna', { ground: [0xb8aca0, 0xa3978c, 0xcabfb2, 0x8f8278], road: [0xc4b6a4, 0xb0a290, 0xd4c8b8], cielo: [0x4a78b8, 0xe8dcd4], monte: 0x9a8a88, polvo: 0xd8ccc0, plantas: { roca: 7, seco: 1 }, amp: 40, dens: 1.3, llamas: false }),
  pampa: V('otono', { ground: [0xc8ac58, 0xb89a4c, 0xd8bc68, 0xa08a48], amp: 9, plantas: { arbusto: 5, copa: 2, seco: 1 }, dens: 1.2, cielo: [0x4f9adc, 0xf4e4c0], cae: null }),
  final: V('ocaso', { road: [0x9a5a30, 0x86492a, 0xb0703c], polvo: 0xb98a5c, plantas: { copa: 4, alamo: 2, arbusto: 3, roca: 1 }, dens: 2.4 }),
});
// lluvia: piso mojado (menos agarre, más charcos), cielo cerrado y gotas
const LL = { lluvia: true, vista: .8, cielo: [0x68747f, 0xa3adb3], sol: 0xe4ebf0, solI: 1.25, amb: 1.5, monte: 0x7d8a92 }, NL = { lluvia: true, noche: true, vista: .8, cielo: [0x0a0f1c, 0x222c3d], sol: 0x9db0d8, solI: .5, amb: .72, monte: 0x182030 };
const AT = { sol: 0xffa65a, solI: 3.5, amb: .98, dir: [.66, .26, .7] };
Object.assign(TEMAS, {
  lluvia: V('asfalto', { ...LL, ground: [0x7f8a3e, 0x6f7d38, 0x8f9446, 0x5f7034] }),
  lluviaNoche: V('noche', { ...NL }),
  lluviaCosta: V('costa', { ...LL, ground: [0xb8a87c, 0xa8986c, 0x87904a, 0xc4b68c], monte: 0x5f7886 }),
  lluviaBosque: V('noche', { ...NL, plantas: { pino: 7, copa: 1, arbusto: 3 }, dens: 3.4 }),
  lluviaSelva: V('selva', { ...LL, cielo: [0x6f8480, 0xaab8ae] }),
  lluviaOcaso: V('ocaso', { ...AT, lluvia: true, vista: .85, cielo: [0x4a4a68, 0xe08a62], solI: 2.7, monte: 0x6a5068 }),
  ocasoCosta: V('costa', { ...AT, cielo: [0x4a68ac, 0xffa878], monte: 0x7a6a98, ground: [0xe0b888, 0xcfa678, 0xa89a4c, 0xeac89c] }),
  ocasoParque: V('otono', { ...AT, cielo: [0x54508e, 0xff9a68], monte: 0x7c5670, dens: 2.6 }),
  ocasoPuna: V('puna', { ...AT, cielo: [0x54478e, 0xff8e5e], monte: 0x8a4e62, amp: 16 }),
  ocasoVina: V('vina', { ...AT, cielo: [0x5a63a4, 0xffb27c], monte: 0x80607e }),
});
for (const t of Object.values(TEMAS)) if (t.lluvia) t.cae = null;
// La superficie de cada fecha manda sobre la del paisaje
const SUP = {
  ASFALTO: { sup: 'ASFALTO', mu: 1.42, polvo: 0xcccccc, road: [0x4c4f56, 0x45484f, 0x55585f] },
  RIPIO: { sup: 'RIPIO', mu: 1.04, polvo: 0xb3a48e, road: [0x9a8a74, 0x86775f, 0xad9c84] },
  NIEVE: { sup: 'NIEVE', mu: .78 }, ARENA: { sup: 'ARENA', mu: 1.0 }, TIERRA: { sup: 'TIERRA', mu: 1.08 }, SAL: { sup: 'SAL', mu: 1.12 },
};
const memo = new Map();
export function temaDe(st) { const k = st.tema + '|' + (st.sup || ''); if (!memo.has(k)) { const t = { ...TEMAS[st.tema], ...(SUP[st.sup] || {}) }; if (t.lluvia) { t.mu *= .84; if (t.sup === 'ASFALTO') { t.road = [0x33363c, 0x2d3036, 0x3b3f46]; t.polvo = 0xb8c2ca; } } memo.set(k, t); } return memo.get(k); }

// rapido: rectas largas y curvas abiertas.
// Los tramos del torneo y los circuitos. La ruta es la del dibujo (lienzo de 200x140); los km del dibujo se corren a 1:ESCALA
export const ESCALA = 3;
export const FECHAS = ['Asfalto', 'Ripio', 'Nieve', 'Arena y tierra', 'Circuitos'];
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
  // Circuitos cerrados: la ruta es una vuelta, el primer punto queda en plena recta principal
  { id: 'c-parque', vueltas: 3, vuelta: 1560, num: 29, fecha: 4, nombre: 'Parque Real', dif: 2, tema: 'otonoRuta', sup: 'ASFALTO', amb: 'parque', seed: 701, rapido: true, ruta: '112,125 60,125 47,122 40,113 26,107 16,92 15,72 21,56 33,46 32,32 40,18 56,12 74,13 86,24 104,48 118,58 130,58 140,68 162,82 184,94 192,108 184,122 168,126' },
  { id: 'c-lagunas', vueltas: 3, vuelta: 1500, num: 30, fecha: 4, nombre: 'Dos Lagunas', dif: 3, tema: 'asfalto', sup: 'ASFALTO', amb: 'campo', seed: 715, ruta: '104,14 60,17 42,24 36,38 22,50 20,72 30,112 44,127 70,126 98,116 108,100 96,86 72,90 54,82 52,66 66,56 90,62 116,64 130,80 142,100 162,102 176,86 176,54 164,30 140,16' },
  { id: 'c-bosque', vueltas: 3, vuelta: 1750, num: 31, fecha: 4, nombre: 'Bosque Viejo', dif: 3, tema: 'niebla', sup: 'ASFALTO', amb: 'bosque con niebla', seed: 729, ruta: '28,66 20,44 24,30 36,30 48,46 62,54 76,46 120,22 144,12 158,18 176,26 180,42 164,50 142,54 134,68 142,84 160,94 164,110 148,126 122,124 92,104 62,98 46,102 36,90' },
  { id: 'c-puerto', vueltas: 3, vuelta: 1300, num: 32, fecha: 4, nombre: 'Puerto Chico', dif: 4, tema: 'ocaso', sup: 'ASFALTO', amb: 'puerto al atardecer', seed: 743, ruta: '58,110 32,108 18,98 26,84 58,64 86,40 102,24 118,30 134,28 146,14 164,10 172,22 160,36 164,52 180,64 180,84 168,102 150,104 142,120 122,126 108,114 94,122 80,110' },
  { id: 'c-plata', vueltas: 3, vuelta: 1650, num: 33, fecha: 4, nombre: 'Autódromo del Plata', dif: 2, tema: 'costa', sup: 'ASFALTO', amb: 'costa', seed: 757, rapido: true, ruta: '96,126 150,126 176,120 186,104 174,90 148,88 134,74 142,56 170,46 178,28 162,14 126,16 104,32 82,20 48,14 24,24 18,44 34,58 58,62 66,78 50,92 26,98 18,112 34,125' },
  { id: 'c-base', vueltas: 3, vuelta: 1600, num: 34, fecha: 4, nombre: 'La Base', dif: 4, tema: 'noche', sup: 'ASFALTO', amb: 'noche', seed: 771, ruta: '70,22 106,16 130,22 140,38 158,44 178,48 186,64 178,82 154,86 126,74 104,56 84,60 78,78 92,94 120,98 142,106 138,122 112,126 70,122 40,124 20,110 30,90 20,68 24,42 44,28' },
  { id: 'c-olla', vueltas: 3, vuelta: 1250, saltos: true, num: 35, fecha: 4, nombre: 'La Olla', dif: 3, tema: 'final', sup: 'TIERRA', amb: 'rallycross', seed: 785, ruta: '100,122 50,122 24,110 22,88 42,76 64,84 82,74 74,54 46,44 36,24 58,12 98,16 118,34 112,56 126,74 148,66 156,42 174,30 188,46 184,92 162,118' },
  { id: 'c-anillo', vueltas: 3, vuelta: 1350, num: 36, fecha: 4, nombre: 'Anillo de Hielo', dif: 3, tema: 'lago', sup: 'NIEVE', amb: 'lago helado', seed: 799, ruta: '100,18 150,16 178,30 184,54 164,68 140,58 118,64 116,84 138,98 138,118 112,126 84,114 78,92 60,80 36,90 18,78 18,44 42,24' },
  // segunda tanda: cinco más por ambiente
  { id: 'f1-vinedos', fecha: 0, nombre: 'Los Viñedos', km: 9.8, dif: 2, tema: 'vina', sup: 'ASFALTO', amb: 'viñedos', seed: 901, ruta: '14,30 40,24 62,38 58,62 36,78 40,104 66,118 94,108 100,82 120,66 148,72 160,96 186,104' },
  { id: 'f1-pasoalto', zigzag: 175, fecha: 0, nombre: 'Paso Alto', km: 11.6, dif: 4, tema: 'altura', sup: 'ASFALTO', amb: 'alta montaña', seed: 914, ruta: '186,124 158,118 150,96 166,78 156,56 130,56 118,78 96,88 74,74 78,48 60,30 34,36 16,18' },
  { id: 'f1-ribera', rapido: true, fecha: 0, nombre: 'La Ribera', km: 12.0, dif: 2, tema: 'costa', sup: 'ASFALTO', amb: 'costa', seed: 927, ruta: '14,104 40,118 72,116 100,98 128,104 158,112 182,94 176,66 148,54 118,58 88,46 60,24 24,18' },
  { id: 'f1-ruta40', rapido: true, fecha: 0, nombre: 'Ruta Larga', km: 13.4, dif: 3, tema: 'rutaPuna', sup: 'ASFALTO', amb: 'puna', seed: 940, ruta: '14,20 48,28 84,18 118,26 128,52 104,70 66,68 34,82 32,108 62,122 102,114 142,118 184,104' },
  { id: 'f1-neblina', fecha: 0, nombre: 'Neblina', km: 10.9, dif: 4, tema: 'neblinaRuta', sup: 'ASFALTO', amb: 'bosque con niebla', seed: 953, ruta: '188,18 160,24 146,44 160,66 184,80 178,106 150,120 122,108 114,82 92,68 66,78 54,104 22,112' },
  { id: 'f2-mina', fecha: 1, nombre: 'La Mina', km: 11.4, dif: 3, tema: 'volcan', sup: 'RIPIO', amb: 'volcán', seed: 966, ruta: '14,18 38,30 40,56 18,74 26,100 54,108 76,92 74,64 94,46 122,54 128,82 150,98 184,90' },
  { id: 'f2-valle', rapido: true, fecha: 1, nombre: 'Valle Largo', km: 12.6, dif: 2, tema: 'sierra', sup: 'RIPIO', amb: 'sierra', seed: 979, ruta: '186,20 150,28 112,20 78,30 72,58 100,76 138,74 166,92 154,118 116,122 76,112 40,120 14,100' },
  { id: 'f2-termas', fecha: 1, nombre: 'Las Termas', km: 12.0, dif: 3, tema: 'canadon', sup: 'RIPIO', amb: 'cañón', seed: 992, ruta: '100,16 72,24 60,48 80,66 108,66 128,46 156,40 176,60 168,88 140,96 116,114 84,118 52,104 20,112' },
  { id: 'f2-elduende', fecha: 1, nombre: 'El Duende', km: 11.8, dif: 4, tema: 'nieblaCerrada', sup: 'RIPIO', amb: 'niebla cerrada', seed: 1005, ruta: '14,56 38,44 60,56 58,82 34,98 46,120 76,122 96,102 92,74 110,52 138,58 148,86 172,96 186,72 176,42 148,20' },
  { id: 'f2-atardecer', rapido: true, fecha: 1, nombre: 'Loma del Sol', km: 13.2, dif: 3, tema: 'ripioOcaso', sup: 'RIPIO', amb: 'atardecer', seed: 1018, ruta: '16,118 28,86 60,76 90,90 122,100 150,86 146,58 114,48 80,50 50,36 62,14 104,18 150,26 186,16' },
  { id: 'f3-abetos', fecha: 2, nombre: 'Los Abetos', km: 12.4, dif: 2, tema: 'pinar', sup: 'NIEVE', amb: 'pinar', seed: 1031, ruta: '186,122 156,124 136,106 144,80 168,64 158,40 130,34 108,50 98,78 72,88 46,76 42,48 16,34' },
  { id: 'f3-aurora', fecha: 2, nombre: 'Noche Polar', km: 12.9, dif: 4, tema: 'polar', sup: 'NIEVE', amb: 'noche polar', seed: 1044, ruta: '14,118 24,90 52,82 74,98 102,106 118,86 104,64 76,58 60,36 84,18 116,24 142,44 170,38 186,14' },
  { id: 'f3-valleblanco', rapido: true, fecha: 2, nombre: 'Valle Blanco', km: 13.6, dif: 3, tema: 'nieve', sup: 'NIEVE', amb: 'bosque nevado', seed: 1057, ruta: '14,24 52,18 88,28 92,56 62,72 32,88 40,114 78,122 116,108 134,82 166,78 186,52' },
  { id: 'f3-cresta', zigzag: 180, fecha: 2, nombre: 'La Cresta', km: 13.1, dif: 4, tema: 'cornisa', sup: 'NIEVE', amb: 'montaña', seed: 1070, ruta: '188,96 164,84 140,92 122,112 96,106 90,80 108,58 98,34 70,30 54,50 60,78 44,100 16,108' },
  { id: 'f3-deshielo', rapido: true, fecha: 2, nombre: 'Deshielo', km: 12.0, dif: 2, tema: 'deshielo', sup: 'NIEVE', amb: 'deshielo', seed: 1083, ruta: '20,16 18,48 42,64 76,60 104,44 136,40 160,56 152,84 122,94 92,100 88,122 124,130 182,122' },
  { id: 'f4-oasis', rapido: true, fecha: 3, nombre: 'El Oasis', km: 12.6, dif: 2, tema: 'oasis', sup: 'ARENA', amb: 'oasis', seed: 1096, ruta: '186,24 154,20 124,32 116,60 138,80 134,108 104,120 74,108 66,80 42,64 16,76' },
  { id: 'f4-yunga', fecha: 3, nombre: 'La Yunga', km: 13.4, dif: 4, tema: 'selva', sup: 'TIERRA', amb: 'selva', seed: 1109, ruta: '16,20 44,16 66,32 60,58 34,70 28,96 52,116 82,112 98,88 120,72 148,80 156,106 186,118' },
  { id: 'f4-luna', rapido: true, fecha: 3, nombre: 'Valle de la Luna', km: 14.0, dif: 3, tema: 'luna', sup: 'ARENA', amb: 'desierto lunar', seed: 1122, ruta: '14,96 44,108 76,98 88,70 68,48 80,22 114,18 136,38 130,68 146,92 176,88 188,60' },
  { id: 'f4-pampa', fecha: 3, nombre: 'Pampa Seca', km: 12.9, dif: 3, tema: 'pampa', sup: 'TIERRA', amb: 'pampa seca', seed: 1135, ruta: '188,116 160,104 132,114 104,122 82,104 92,78 120,64 126,38 100,22 72,34 58,60 32,68 14,46' },
  { id: 'f4-coloradas', fecha: 3, nombre: 'Lomas Coloradas', km: 13.8, dif: 4, tema: 'medano', sup: 'ARENA', amb: 'dunas', seed: 1148, ruta: '100,128 72,120 62,96 82,78 78,52 52,44 24,30 44,12 82,18 108,34 112,62 134,78 160,68 168,42 188,28' },
  { id: 'c-toboganes', vueltas: 3, vuelta: 1700, fecha: 4, nombre: 'Los Toboganes', dif: 4, tema: 'vina', sup: 'ASFALTO', amb: 'viñedos', seed: 1161, ruta: '100,124 48,124 22,112 18,86 40,74 66,82 86,70 80,46 52,42 36,26 58,14 96,20 116,38 142,34 168,18 186,34 178,62 150,72 142,92 170,102 174,118 150,126' },
  { id: 'c-ovalo', vueltas: 3, vuelta: 1200, rapido: true, fecha: 4, nombre: 'La Herradura Grande', dif: 2, tema: 'rutaPuna', sup: 'ASFALTO', amb: 'puna', seed: 1174, ruta: '100,120 50,120 22,104 18,70 32,38 62,22 92,34 104,58 126,64 146,42 172,34 188,60 182,98 154,118' },
  { id: 'c-estadio', vueltas: 3, vuelta: 1100, saltos: true, fecha: 4, nombre: 'El Estadio', dif: 3, tema: 'noche', sup: 'TIERRA', amb: 'rallycross de noche', seed: 1187, ruta: '100,18 146,18 176,34 180,62 158,78 132,70 112,82 118,106 98,122 66,116 60,90 36,80 18,60 30,30 60,18' },
  { id: 'c-nevado', vueltas: 3, vuelta: 1450, fecha: 4, nombre: 'Vuelta Nevada', dif: 3, tema: 'pinar', sup: 'NIEVE', amb: 'pinar', seed: 1200, ruta: '96,126 144,124 176,112 184,84 166,66 138,72 114,62 118,38 98,20 66,22 58,46 74,68 62,88 32,86 14,104 34,122' },
  { id: 'c-dunas', vueltas: 3, vuelta: 1500, rapido: true, fecha: 4, nombre: 'Gran Premio del Desierto', dif: 3, tema: 'oasis', sup: 'ARENA', amb: 'oasis', seed: 1213, ruta: '104,16 152,18 182,36 180,68 152,82 146,108 118,122 88,110 80,82 54,74 40,96 18,88 16,48 44,24' },
  // tercera tanda: circuitos con lluvia, de noche y al atardecer
  { id: 'c-tormenta', vueltas: 3, vuelta: 1550, fecha: 4, nombre: 'La Tormenta', dif: 3, tema: 'lluvia', sup: 'ASFALTO', amb: 'campo con lluvia', seed: 1301, ruta: '100,124 40,124 18,112 16,90 34,80 60,84 78,74 74,56 50,50 30,38 34,18 60,12 86,22 100,42 118,50 138,40 150,20 176,18 188,38 180,60 156,70 148,88 166,100 172,118 150,126' },
  { id: 'c-aguacero', vueltas: 3, vuelta: 1650, fecha: 4, nombre: 'Aguacero Nocturno', dif: 4, tema: 'lluviaNoche', sup: 'ASFALTO', amb: 'noche con lluvia', seed: 1314, ruta: '100,14 170,14 188,28 176,42 120,44 108,56 120,68 172,70 188,86 174,102 128,98 112,108 100,124 70,126 52,112 60,92 56,74 30,68 16,50 26,28 50,16' },
  { id: 'c-temporal', vueltas: 3, vuelta: 1450, rapido: true, fecha: 4, nombre: 'Temporal en la Costa', dif: 3, tema: 'lluviaCosta', sup: 'ASFALTO', amb: 'costa con lluvia', seed: 1327, ruta: '60,120 24,118 14,100 40,66 62,30 84,14 108,18 120,36 112,54 122,68 146,66 168,72 186,92 182,114 160,124 130,114 104,120' },
  { id: 'c-diluvio', vueltas: 3, vuelta: 1600, fecha: 4, nombre: 'El Diluvio', dif: 5, tema: 'lluviaBosque', sup: 'ASFALTO', amb: 'bosque, noche y lluvia', seed: 1340, ruta: '20,70 18,34 36,16 62,18 72,36 66,58 82,72 104,62 108,34 126,16 156,14 184,28 186,52 164,64 150,82 170,98 168,118 142,126 118,112 96,100 74,108 56,126 30,120 18,102' },
  { id: 'c-barrial', vueltas: 3, vuelta: 1300, fecha: 4, nombre: 'El Barrial', dif: 4, tema: 'lluviaSelva', sup: 'TIERRA', amb: 'selva con lluvia', seed: 1353, ruta: '102,123 62,120 38,108 20,96 21,66 25,47 31,29 79,44 103,16 114,50 167,24 184,42 156,66 172,89 123,86 142,126' },
  { id: 'c-chaparron', vueltas: 3, vuelta: 1550, rapido: true, fecha: 4, nombre: 'Último Chaparrón', dif: 3, tema: 'lluviaOcaso', sup: 'ASFALTO', amb: 'lluvia al atardecer', seed: 1366, ruta: '100,126 44,126 18,104 16,62 34,24 72,12 104,28 128,30 156,12 184,28 188,64 170,84 178,108 156,126' },
  { id: 'c-poniente', vueltas: 3, vuelta: 1600, rapido: true, fecha: 4, nombre: 'Poniente', dif: 2, tema: 'ocasoCosta', sup: 'ASFALTO', amb: 'costa al atardecer', seed: 1379, ruta: '140,115 170,111 174,83 154,67 178,54 140,48 144,20 112,20 95,36 54,15 44,41 25,52 15,65 25,84 36,105 58,121 92,124 109,119' },
  { id: 'c-crepusculo', vueltas: 3, vuelta: 1700, fecha: 4, nombre: 'Crepúsculo', dif: 3, tema: 'ocasoParque', sup: 'ASFALTO', amb: 'parque al atardecer', seed: 1392, ruta: '110,16 60,14 30,20 18,40 30,58 56,56 78,46 96,58 88,78 60,82 34,90 28,110 48,126 80,122 108,108 132,114 156,126 180,112 182,88 160,78 140,64 156,46 180,40 178,20 150,14' },
  { id: 'c-solpuna', vueltas: 3, vuelta: 1600, rapido: true, fecha: 4, nombre: 'Sol de la Puna', dif: 2, tema: 'ocasoPuna', sup: 'ASFALTO', amb: 'puna al atardecer', seed: 1405, ruta: '109,120 81,122 65,110 49,118 42,96 21,82 13,70 12,46 22,37 46,28 70,15 90,11 120,13 127,19 153,29 175,38 150,57 179,65 189,85 183,102 160,121 136,117' },
  { id: 'c-vendimia', vueltas: 3, vuelta: 1650, fecha: 4, nombre: 'La Vendimia', dif: 4, tema: 'ocasoVina', sup: 'ASFALTO', amb: 'viñedos al atardecer', seed: 1418, ruta: '186,70 188,104 170,124 138,122 126,104 138,86 130,70 108,72 96,92 84,116 58,126 26,118 14,94 30,76 56,68 58,48 36,38 28,20 52,10 90,16 112,34 136,38 158,22 182,34' },
  { id: 'c-cobre', vueltas: 3, vuelta: 1250, saltos: true, fecha: 4, nombre: 'Cerro Cobre', dif: 3, tema: 'final', sup: 'TIERRA', amb: 'atardecer', seed: 1431, ruta: '96,120 57,122 54,100 20,98 40,70 12,52 39,21 75,30 107,17 138,19 169,29 161,50 153,68 177,92 169,109 134,117' },
  { id: 'c-luces', vueltas: 3, vuelta: 1750, fecha: 4, nombre: 'Las Luces', dif: 4, tema: 'noche', sup: 'ASFALTO', amb: 'noche', seed: 1444, ruta: '100,128 152,128 184,118 186,96 160,88 120,96 104,84 116,70 158,66 184,54 182,32 154,28 110,40 92,28 64,14 32,20 18,44 36,60 62,60 66,78 40,90 18,104 30,122 62,128' },
  { id: 'c-lunallena', vueltas: 3, vuelta: 1650, rapido: true, fecha: 4, nombre: 'Luna Llena', dif: 3, tema: 'desiertoNoche', sup: 'ASFALTO', amb: 'desierto de noche', seed: 1457, ruta: '100,20 160,18 186,34 182,56 150,58 96,54 78,66 96,82 150,84 184,94 182,118 150,126 90,122 40,126 16,108 20,80 38,60 22,40 40,22' },
  { id: 'c-serrano', vueltas: 3, vuelta: 1650, fecha: 4, nombre: 'Circuito Serrano', dif: 4, tema: 'altura', sup: 'ASFALTO', amb: 'alta montaña', seed: 1470, ruta: '14,80 16,112 38,126 66,114 84,94 108,98 118,118 146,126 178,114 186,88 166,74 138,78 124,62 138,44 168,40 182,22 160,10 124,18 100,34 80,20 52,12 30,26 40,46 62,56 54,74 32,64' },
  { id: 'c-relampago', vueltas: 3, vuelta: 1750, rapido: true, fecha: 4, nombre: 'El Relámpago', dif: 2, tema: 'asfalto', sup: 'ASFALTO', amb: 'campo', seed: 1483, ruta: '66,25 92,15 106,47 146,25 169,26 179,56 185,76 172,90 138,89 149,125 120,120 92,102 68,118 27,106 44,82 25,72 25,51 39,34' },
  { id: 'c-ventisquero', vueltas: 3, vuelta: 1350, fecha: 4, nombre: 'Ventisquero', dif: 4, tema: 'nieveNoche', sup: 'NIEVE', amb: 'noche nevada', seed: 1496, ruta: '120,126 70,126 40,118 20,98 18,66 38,50 64,62 84,84 108,82 104,58 80,36 90,16 124,12 146,28 142,54 158,70 184,72 188,98 172,120' },
  { id: 'c-canaveral', vueltas: 3, vuelta: 1450, fecha: 4, nombre: 'El Cañaveral', dif: 3, tema: 'selva', sup: 'TIERRA', amb: 'selva', seed: 1509, ruta: '91,124 128,122 152,121 162,107 187,85 139,70 140,61 179,34 139,21 115,36 88,20 82,48 45,29 18,39 24,67 52,77 20,92 35,117 53,126' },
];
TRAMOS.sort((a, b) => a.fecha - b.fecha).forEach((t, i) => t.num = i + 1); // agrupados y numerados por fecha
for (const t of TRAMOS) { if (t.vueltas) t.km = (t.vuelta * t.vueltas + 150) * ESCALA / 1000; t.largo = t.km * 1000 / ESCALA; }
const KT = ['sierra', 'selva', 'puna', 'nieve', 'asfalto', 'noche', 'otono', 'volcan', 'ocaso', 'salina', 'niebla'];
// "azar-123" = tramo sorpresa: la misma semilla da el mismo tramo en todas las PC
// Los récords se guardan por trazado: si cambia el dibujo de los tramos, subir TRAZADO para no comparar tiempos de caminos distintos
export const TRAZADO = 3, claveRec = id => String(id).startsWith('azar-') ? id : id + '@' + TRAZADO;
export const N_AUTOS = 26, N_COLORES = 66;
export function tramoPorId(id) {
  const t = TRAMOS.find(t => t.id === id);
  if (t) return t;
  const m = /^azar-(\d{1,6})$/.exec(String(id));
  if (!m) return null;
  const k = +m[1];
  return { id: 'azar-' + k, nombre: 'Sorpresa ' + k, tema: KT[k % KT.length], seed: 1000 + k, largo: 2500 + (k * 37) % 1300, tipo: ['', 'rapido', 'trabado'][k % 3] };
}
