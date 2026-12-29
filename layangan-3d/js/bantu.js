import * as T from '../pustaka/three.min.js';
export { T };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, halus = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const redam = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export function acak(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function derau2(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); }
export const matriks = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
export function warnai(geo, warna, ac) { // satu warna per bagian, sedikit bervariasi
  const c = new T.Color(warna), n = geo.attributes.position.count, a = new Float32Array(n * 3), k = ac ? 1 + (ac() - .5) * .16 : 1;
  for (let i = 0; i < n; i++) a.set([c.r * k, c.g * k, c.b * k], i * 3); geo.setAttribute('color', new T.BufferAttribute(a, 3)); return geo;
}
export function uvMeter(geo, s = 1) { // proyeksi kotak: ukuran tekstur sesuai ukuran benda
  if (geo.index) geo = geo.toNonIndexed(); geo.computeVertexNormals(); const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); uv[i * 2] = (ax > az && ax > ay ? p.getZ(i) : p.getX(i)) * s; uv[i * 2 + 1] = (ay > ax && ay > az ? p.getZ(i) : p.getY(i)) * s; }
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); return geo;
}
export const ANGIN_U = { uT: { value: 0 }, uW: { value: new T.Vector2(0, -1) } };
// pipa mengikuti titik-titik, jari-jari bisa mengecil
export function pipa(titik, r0, r1, sisi = 7, ruas = 10) {
  const k = new T.CatmullRomCurve3(titik.map(p => new T.Vector3(...p))), g = new T.TubeGeometry(k, ruas, 1, sisi), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i <= ruas; i++) { const c = k.getPointAt(i / ruas), r = lerp(r0, r1, i / ruas); for (let j = 0; j <= sisi; j++) { const q = i * (sisi + 1) + j; v.fromBufferAttribute(p, q).sub(c).multiplyScalar(r).add(c); p.setXYZ(q, v.x, v.y, v.z); } }
  return g;
}
