import { T, clamp, lerp } from './bantu.js';
const V3 = T.Vector3, a = new V3(), b = new V3(), d = new V3(), s = new V3();
/** SATU benang = satu geometri. Bagian dekat tangan (sampai `potong`) dan sisanya hanya dua rentang gambar dari titik yang sama. */
export class Pita {
  constructor(maks, m = 4, warna = [1, 1, .96]) { this.m = m; this.maks = maks; this.w = warna; const N = (maks - 1) * m + 1, I = []; for (let i = 0; i < N - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); this.g = new T.BufferGeometry(); this.g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3)); this.g.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 8), 4)); this.g.setIndex(I); this.mesh = new T.Mesh(this.g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; }
  /** x: titik berurutan [x,y,z,...]; px: ukuran piksel per meter jarak */
  gambar(x, n, kam, px, tegang = 0) {
    const { m } = this, P = this.g.attributes.position.array, C = this.g.attributes.color.array, q = (i, c) => x[clamp(i, 0, n - 1) * 3 + c], cr = (i, t, c) => { const p0 = q(i - 1, c), p1 = q(i, c), p2 = q(i + 1, c), p3 = q(i + 2, c); return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t); }; this.N = (n - 1) * m + 1;
    for (let j = 0; j < this.N; j++) { const i = Math.min(n - 2, Math.floor(j / m)), t = j / m - i; a.set(cr(i, t, 0), cr(i, t, 1), cr(i, t, 2)); b.set(q(i + 1, 0) - q(i, 0), q(i + 1, 1) - q(i, 1), q(i + 1, 2) - q(i, 2)); d.subVectors(kam.position, a); const l = d.length(); s.crossVectors(b, d); const sl = s.length(); sl > 1e-7 ? s.divideScalar(sl) : s.set(1, 0, 0); const w = Math.max(.0007, l * px * .72), al = clamp(.0016 / w * 1.4 + .42, .42, .95); P.set([a.x - s.x * w, a.y - s.y * w, a.z - s.z * w, a.x + s.x * w, a.y + s.y * w, a.z + s.z * w], j * 6); const r = lerp(this.w[0], 1, tegang), g = lerp(this.w[1], .4, tegang), bb = lerp(this.w[2], .28, tegang); C.set([r, g, bb, al, r, g, bb, al], j * 8); }
    this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true; this.g.setDrawRange(0, (this.N - 1) * 6);
  }
  rentang(dari, sampai) { this.g.setDrawRange(dari * this.m * 6, Math.max(0, (Math.min(sampai, (this.N - 1) / this.m) - dari) * this.m * 6)); }
  buang() { this.g.dispose(); this.mesh.material.dispose(); }
}
