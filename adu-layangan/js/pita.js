import { T, clamp, lerp } from './bantu.js';
const V3 = T.Vector3, a = new V3(), b = new V3(), d = new V3(), s = new V3();
/** SATU benang = satu geometri. Bagian dekat tangan (sampai `potong`) dan sisanya hanya dua rentang gambar dari titik yang sama. */
export class Pita {
  constructor(maks, m = 4, warna = [1, 1, .96]) { this.m = m; this.maks = maks; this.w = warna; const N = (maks - 1) * m + 1, I = []; for (let i = 0; i < N - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); this.g = new T.BufferGeometry(); this.g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3)); this.g.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 8), 4)); this.g.setIndex(I); this.mesh = new T.Mesh(this.g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; }
  /** x: titik berurutan [x,y,z,...]; px: ukuran piksel per meter jarak; sudut: titik yang dijepit jari (dua titik sebelumnya = bibir piringan), benang patah di situ dan tidak melengkung melewatinya */
  gambar(x, n, kam, px, tegang = 0, sudut = -1) {
    const { m } = this, P = this.g.attributes.position.array, C = this.g.attributes.color.array, q = (i, c) => x[clamp(i, 0, n - 1) * 3 + c], cr = (i, t, c) => { const p1 = q(i, c), p2 = q(i + 1, c), p0 = i === sudut || i === sudut - 2 ? 2 * p1 - p2 : q(i - 1, c), p3 = i + 1 === sudut || i + 3 === sudut ? 2 * p2 - p1 : q(i + 2, c); return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t); }; this.N = (n - 1) * m + 1;
    for (let j = 0; j < this.N; j++) { const i = Math.min(n - 2, Math.floor(j / m)), t = j / m - i; a.set(cr(i, t, 0), cr(i, t, 1), cr(i, t, 2)); b.set(q(i + 1, 0) - q(i, 0), q(i + 1, 1) - q(i, 1), q(i + 1, 2) - q(i, 2)); d.subVectors(kam.position, a); const l = d.length(); s.crossVectors(b, d); const sl = s.length(); sl > 1e-7 ? s.divideScalar(sl) : s.set(1, 0, 0); const w = Math.max(.0007, l * px * .72), al = clamp(.0016 / w * 1.4 + .42, .42, .95); P.set([a.x - s.x * w, a.y - s.y * w, a.z - s.z * w, a.x + s.x * w, a.y + s.y * w, a.z + s.z * w], j * 6); const r = lerp(this.w[0], 1, tegang), g = lerp(this.w[1], .4, tegang), bb = lerp(this.w[2], .28, tegang); C.set([r, g, bb, al, r, g, bb, al], j * 8); }
    this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true; this.g.setDrawRange(0, (this.N - 1) * 6);
  }
  rentang(dari, sampai) { this.g.setDrawRange(dari * this.m * 6, Math.max(0, (Math.min(sampai, (this.N - 1) / this.m) - dari) * this.m * 6)); }
  buang() { this.g.dispose(); this.mesh.material.dispose(); }
}

// ---------- dua benang yang terkait: ditekuk ke satu titik temu dan saling melilit di sekitarnya
export const LILIT = 13, PJ = 1;
const R3 = (x, i) => [x[i * 3], x[i * 3 + 1], x[i * 3 + 2]];
/** titik terdekat dua garis patah; hasil: letak di masing-masing dan indeks pecahannya */
export function dekat(x, n, y, m) {
  let best = null; for (let i = 0; i < n - 1; i++) { const a = R3(x, i), u = [x[i * 3 + 3] - a[0], x[i * 3 + 4] - a[1], x[i * 3 + 5] - a[2]], uu = u[0] * u[0] + u[1] * u[1] + u[2] * u[2] || 1e-9; for (let j = 0; j < m - 1; j++) { const b = R3(y, j), v = [y[j * 3 + 3] - b[0], y[j * 3 + 4] - b[1], y[j * 3 + 5] - b[2]], w = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2] || 1e-9, uv = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], d = u[0] * w[0] + u[1] * w[1] + u[2] * w[2], e = v[0] * w[0] + v[1] * w[1] + v[2] * w[2], D = uu * vv - uv * uv; let s = D < 1e-9 ? 0 : clamp((uv * e - vv * d) / D, 0, 1); const t = clamp((uv * s + e) / vv, 0, 1); s = clamp((uv * t - d) / uu, 0, 1); const P = [a[0] + u[0] * s, a[1] + u[1] * s, a[2] + u[2] * s], Q = [b[0] + v[0] * t, b[1] + v[1] * t, b[2] + v[2] * t], l = (P[0] - Q[0]) ** 2 + (P[1] - Q[1]) ** 2 + (P[2] - Q[2]) ** 2; if (!best || l < best.l) best = { l, P, Q, i: i + s, j: j + t }; } } return best;
}
/** menulis garis patah baru ke `ke`: x yang ditekuk supaya lewat M, dengan lilitan di sekitarnya. f 0..1 = halus masuk dan keluar. Mengembalikan jumlah titik. */
export function lilitkan(x, n, idx, P, M, sumbu, tanda, f, ke) {
  const g = [(M[0] - P[0]) * f, (M[1] - P[1]) * f, (M[2] - P[2]) * f], ax = new V3(...sumbu), e1 = new V3(0, 1, 0).cross(ax); if (e1.lengthSq() < 1e-6) e1.set(1, 0, 0); e1.normalize(); const e2 = new V3().crossVectors(ax, e1), T0 = [P[0] + g[0], P[1] + g[1], P[2] + g[2]]; let k = 0, isi = false;
  const lilit = () => { isi = true; for (let q = 0; q < LILIT; q++) { const u = (q / (LILIT - 1) * 2 - 1), r = .13 * f * (1 - u * u) * tanda, th = u * 7.5, c = Math.cos(th) * r, z = Math.sin(th) * r; ke[k++] = T0[0] + ax.x * u * PJ + e1.x * c + e2.x * z; ke[k++] = T0[1] + ax.y * u * PJ + e1.y * c + e2.y * z; ke[k++] = T0[2] + ax.z * u * PJ + e1.z * c + e2.z * z; } };
  for (let i = 0; i < n; i++) { if (!isi && i > idx) lilit(); const w = i <= idx ? i / Math.max(idx, 1e-6) : (n - 1 - i) / Math.max(n - 1 - idx, 1e-6), px = x[i * 3] + g[0] * w, py = x[i * 3 + 1] + g[1] * w, pz = x[i * 3 + 2] + g[2] * w; if (i > 4 && i < n - 1 && Math.hypot(px - T0[0], py - T0[1], pz - T0[2]) < PJ * 1.25) continue; ke[k++] = px; ke[k++] = py; ke[k++] = pz; } if (!isi) lilit(); return k / 3;
}
