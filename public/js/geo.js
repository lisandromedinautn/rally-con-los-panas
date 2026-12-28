import * as THREE from '../lib/three.module.js';
const c = new THREE.Color();
// Une piezas {g, c, m} en una geometría facetada con color por cara
export function unir(partes, jitter = .07, R = Math.random, luz = 0) { // luz: aclara caras hacia arriba y oscurece las de abajo
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  const pos = [], col = [];
  for (const p of partes) {
    let g = p.g.index ? p.g.toNonIndexed() : p.g.clone(); if (p.m) g.applyMatrix4(p.m);
    const a = g.attributes.position.array;
    for (let i = 0; i < a.length; i += 9) { c.set(p.c); let k = 1 + (R() - .5) * 2 * jitter; if (luz) { e1.set(a[i + 3] - a[i], a[i + 4] - a[i + 1], a[i + 5] - a[i + 2]); e2.set(a[i + 6] - a[i], a[i + 7] - a[i + 1], a[i + 8] - a[i + 2]); e1.cross(e2).normalize(); k *= 1 + e1.y * luz; } for (let v = 0; v < 3; v++) { pos.push(a[i + v * 3], a[i + v * 3 + 1], a[i + v * 3 + 2]); col.push(c.r * k, c.g * k, c.b * k); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
export const M = (x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
export const caja = (w, h, d, x, y, z, c, rx = 0, ry = 0, rz = 0) => ({ g: new THREE.BoxGeometry(w, h, d), c, m: M(x, y, z, 1, 1, 1, rx, ry, rz) });
export const cil = (r1, r2, h, n, x, y, z, c, rx = 0, rz = 0) => ({ g: new THREE.CylinderGeometry(r1, r2, h, n), c, m: M(x, y, z, 1, 1, 1, rx, 0, rz) });
export const bola = (r, x, y, z, c, sy = 1, d = 1) => ({ g: new THREE.IcosahedronGeometry(r, d), c, m: M(x, y, z, 1, sy, 1, 0, x * 3 + y) });
export const cono = (r, h, n, x, y, z, c) => ({ g: new THREE.ConeGeometry(r, h, n), c, m: M(x, y, z, 1, 1, 1, 0, y) });
export function cartel(txt, bg, fg, w = 512, h = 128, font = 'italic 900 84px "Arial Narrow", Arial, sans-serif') {
  const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 4, w - 30);
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
