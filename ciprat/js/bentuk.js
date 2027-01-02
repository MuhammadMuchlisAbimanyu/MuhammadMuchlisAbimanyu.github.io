// Bahan bangun bentuk: semua model dibuat dari kode, warna per titik, digabung supaya ringan.
import * as T from '../pustaka/three.min.js';
export { T };
export const WARNA = [0xff7a1a, 0x12c4b4, 0xe8488f, 0x7a5cf0, 0xf2c21a, 0x3f8cf5, 0x8fce2e, 0xd94f3a]; // dua yang pertama = warna tim
export const INDEKS = { jingga: 0, toska: 1 };
const V = new T.Vector3, C = new T.Color;
/** kotak bersudut bulat */
export function kotak(w, h, d, r = .1, s = 3) { const g = new T.BoxGeometry(w, h, d, s * 2, s * 2, s * 2), p = g.attributes.position, n = g.attributes.normal; r = Math.min(r, w / 2, h / 2, d / 2); const i = [w / 2 - r, h / 2 - r, d / 2 - r], H = [w / 2, h / 2, d / 2]; for (let k = 0; k < p.count; k++) { const q = [p.getX(k), p.getY(k), p.getZ(k)], e = q.map((v, a) => { const u = Math.round((v / H[a] * .5 + .5) * s * 2), t = u / (s * 2) * 2 - 1, f = Math.abs(t); return Math.sign(t) * (f > .999 ? H[a] : f < 1e-6 ? 0 : i[a] + r * Math.sin(Math.max(0, (f * s - (s - 2)) / 2) * Math.PI / 2 * .5) * (f * s > s - 2 ? 1 : 0)); }); const c = e.map((v, a) => Math.max(-i[a], Math.min(i[a], v))); V.set(e[0] - c[0], e[1] - c[1], e[2] - c[2]); const l = V.length(); if (l > 1e-5) { V.divideScalar(l); p.setXYZ(k, c[0] + V.x * r, c[1] + V.y * r, c[2] + V.z * r); n.setXYZ(k, V.x, V.y, V.z); } } return g; }
export const bola = (r, a = 20, b = 14) => new T.SphereGeometry(r, a, b), tabung = (a, b, h, s = 20) => new T.CylinderGeometry(a, b, h, s), kapsul = (r, l, s = 12) => new T.CapsuleGeometry(r, l, 6, s), cincin = (r, t, a = 20, b = 8, busur = Math.PI * 2) => new T.TorusGeometry(r, t, b, a, busur);
export const mat = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
/** kumpulan bentuk berwarna yang digabung menjadi satu geometri */
export class Rakit {
  constructor() { this.L = []; }
  /** f(x,y,z,ny) -> pengali terang, untuk gradasi dan bayangan lekukan */
  tambah(g, warna, m, f) { if (g.index) g = g.toNonIndexed(); else g = g.clone(); if (m) g.applyMatrix4(m); g.deleteAttribute('uv'); g.deleteAttribute('uv1'); const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3); C.set(warna); for (let i = 0; i < p.count; i++) { const k = f ? f(p.getX(i), p.getY(i), p.getZ(i), n.getY(i)) : 1; c[i * 3] = C.r * k; c[i * 3 + 1] = C.g * k; c[i * 3 + 2] = C.b * k; } g.setAttribute('color', new T.BufferAttribute(c, 3)); this.L.push(g); return this; }
  geo() { return T.mergeGeometries(this.L); }
}
export const acakTetap = s => () => (s = s * 16807 % 2147483647) / 2147483647;
