// Satu sumber untuk "tangan pemain -> benang -> layangan". Dipakai main sendiri, prediksi di klien, dan ruang (server). Tanpa Three.js.
import { Layangan, LAYANGAN, GULUNGAN, V } from './fisika.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), redam = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const LANGKAH = 1 / 120, DIAM = 0, TARIK = 1, ULUR = 2, GULUNG = 3, BATAS = { x0: -31, x1: 43, z0: -64, z1: 42 };
export class Kendali {
  constructor(jenis = 'wajik', gul = 'kaleng') { this.k = new Layangan(jenis); this.gul = gul; this.x = 0; this.z = 0; this.yaw = 0; this.hx = 0; this.hy = 0; this.fase = 0; this.menarik = 0; this.dL = 0; this.aksi = DIAM; this.pegangan = [0, 1.36, -.42]; this.v = [0, 0, 0]; this.habis = false; this.baru = true; }
  letak(x, z, yaw, tinggi) { this.x = x; this.z = z; this.yaw = yaw; this.#pegang(1, tinggi, true); }
  #pegang(dt, tinggi, langsung) {
    const y = this.kunci ? 0 : this.yaw, s = Math.sin(y), c = Math.cos(y), ox = this.hx * .32, oz = .42, a = [this.x + ox * c - oz * s, tinggi(this.x, this.z) + 1.36 + this.hy * .25, this.z - ox * s - oz * c];
    for (let i = 0; i < 3; i++) this.v[i] = langsung ? 0 : clamp((a[i] - this.pegangan[i]) / dt, -3, 3) * .8; this.pegangan = a;
  }
  /** kunci = sedang bertanding: arah badan tidak menggeser titik tarik benang, jadi semua setara.
   *  i: {x,z,yaw,hx,hy,aksi,laju}. Dipanggil dengan dt tetap (LANGKAH). */
  langkah(dt, angin, i, tinggi) {
    const g = GULUNGAN[this.gul], k = this.k, bbn = clamp(k.T / k.spek.putusN, 0, 1), laju = clamp(i.laju ?? 1, .4, 1.6), aksi = k.putus ? DIAM : i.aksi; this.aksi = aksi;
    this.hx = redam(this.hx, clamp(i.hx, -1, 1), 14, dt); this.hy = redam(this.hy, clamp(i.hy, -1, 1), 14, dt); let dy = i.yaw - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.yaw += dy * (1 - Math.exp(-14 * dt)); this.x = i.x; this.z = i.z;
    this.fase = aksi === TARIK ? (this.fase + dt * 1.05 * laju) % 1 : redam(this.fase, this.fase > .5 ? 1 : 0, 5, dt) % 1; this.menarik = aksi === TARIK && this.fase < .6 ? Math.sin(this.fase / .6 * Math.PI) : 0;
    // mengulur: benang lari ditarik layangan dan direm gesekan jari, jadi lajunya mengikuti tegangan
    let d = aksi === TARIK ? -3.1 * this.menarik * laju * (1 - bbn * .75) : aksi === ULUR ? (.3 + g.laju * 1.1 * k.T / (k.T + .5 * k.spek.nom)) * laju : aksi === GULUNG ? -g.laju * laju * (1 - bbn * .7) : 0;
    if (k.L <= 4 && d < 0) d = 0; this.habis = k.L >= g.kapasitas && d > 0; if (this.habis) d = 0; this.dL = redam(this.dL, d, 16, dt); if (k.L >= g.kapasitas && this.dL > 0) this.dL = 0;
    this.#pegang(dt, tinggi); k.langkah(dt, angin, this.pegangan, this.v, this.hx, this.dL, tinggi);
  }
  /** lepas dari tangan: pendek dan rendah, harus diterbangkan */
  lepas(angin) { const p = this.pegangan, w = angin.di([p[0], 3, p[2]]), l = Math.hypot(w[0], w[2]) || 1, k = this.k; k.taruh([p[0] + w[0] / l * 6.6, p[1] + 1.7, p[2] + w[2] / l * 6.6], [w[0] * .3, 1.6, w[2] * .3]); k.L = 7.1; k.N = V.norm([w[0], .35 * l, w[2]]); this.dL = 0; }
  /** langsung di langit, untuk awal bermain dan sesudah putus di pertandingan */
  diLangit(angin, L = 34) { const p = this.pegangan, w = angin.di([p[0], 12, p[2]]), l = Math.hypot(w[0], w[2]) || 1, k = this.k; k.taruh([p[0] + w[0] / l * L * .58, p[1] + L * .76, p[2] + w[2] / l * L * .58], [0, 0, 0]); k.L = L; this.dL = 0; }
  jenis(j) { if (LAYANGAN[j]) this.k.ganti(j); }
}
