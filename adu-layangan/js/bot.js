// Lawan komputer. Bot hanya mengirim masukan lewat Ruang.pesan seperti pemain biasa: fisika, aturan, dan batas kecepatannya sama.
import { DIAM, TARIK, ULUR, GULUNG } from './kendali.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pilih = L => L[Math.floor(Math.random() * L.length)];
// reaksi: jeda antar keputusan (detik); laju: kecepatan tangan; salah: peluang memilih gerak buruk saat benang terkait; meleset: salah bidik (m); incar: seberapa suka mengejar manusia (m)
export const TINGKAT = {
  mudah: { nama: 'Mudah', reaksi: .5, laju: .6, salah: .42, meleset: 1.4, incar: 3, gul: ['kaleng', 'tradisional'] },
  sedang: { nama: 'Sedang', reaksi: .28, laju: .85, salah: .24, meleset: 2, incar: 6, gul: ['kaleng', 'kayu', 'tradisional'] },
  sulit: { nama: 'Sulit', reaksi: .17, laju: .92, salah: .24, meleset: .7, incar: 9, gul: ['kayu', 'kaleng'] },
};
const NAMA = ['Udin', 'Joko', 'Wayan', 'Asep', 'Ucok', 'Daeng', 'Ujang', 'Made'], KAIN = { lemah: ['wajik', 'delta'], sedang: ['wajik', 'delta', 'wau'], kencang: ['wajik', 'delta'] }; // yang sanggup terbang dan tidak gampang putus di angin itu
/** manusia berdiri di tengah barisan, supaya tidak ada bot yang harus melewati benang bot lain untuk menyerangnya */
export class KawananBot {
  constructor(ruang, jumlah = 3, tingkat = 'sedang') { this.r = ruang; this.s = TINGKAT[tingkat] ?? TINGKAT.sedang; this.b = new Map; ruang.tengah = ruang.pemilik; const N = [...NAMA].sort(() => Math.random() - .5); for (let i = 0; i < clamp(jumlah, 1, 7); i++) { const id = 'bot00' + i; if (ruang.masuk(id, { n: 'Bot ' + N[i], j: pilih(KAIN[ruang.jenisAngin]), g: pilih(this.s.gul) }) === 'ok') this.b.set(id, { t: Math.random() * .3, aksi: DIAM, tuju: null, incar: null, tI: 0, arah: ULUR, rugi: 0, bidik: 0, tB: 0, f: Math.random() * 6 }); } }
  langkah(dt) {
    for (const [id, m] of this.b) { const q = this.r.p.get(id); if (!q) continue; if (!q.siap && this.r.fase === 'lobi') this.r.pesan(id, { t: 'siap', v: true }); m.tI -= dt; m.tB -= dt; m.f += dt; if ((m.t -= dt) <= 0) { m.t = this.s.reaksi * (.7 + Math.random() * .6); this.#pikir(id, q, m); }
      const h = q.kd.pegangan, k = q.kd.k, awas = k.beban > .05 || k.T > k.spek.putusN * .78, aksi = awas ? ULUR : k.T > k.spek.putusN * .62 && m.aksi !== ULUR ? DIAM : m.aksi; // jangan sampai putus sendiri
      const dx = k.p[0] - h[0], dz = k.p[2] - h[2]; this.r.pesan(id, { t: 'i', d: [q.i.x, q.i.z, Math.atan2(-dx, -dz), clamp(k.sudut(h) * .8, .1, 1.1), k.setirKe(m.tuju == null ? 0 : m.tuju - k.p[0]), clamp(Math.sin(m.f * 1.7) * .3, -1, 1), aksi, m.laju ?? 1, 0, 1] }); }
  }
  #sasaran(id, q, m) { // yang terdekat, condong ke manusia, tetapi tidak semuanya mengeroyok satu orang; selalu ada satu bot yang memburu manusia
    const L = [...this.r.p.values()].filter(a => a !== q && this.r.adu(a.id) && !a.kd.k.putus && !a.kd.k.tanah && !a.ganti); if (q.lawan) return this.r.p.get(q.lawan); const lama = L.find(a => a.id === m.incar); if (lama && m.tI > 0) return lama;
    const diburu = [...this.b].some(([i, o]) => i !== id && o.incar && !this.b.has(o.incar)); let best = null, n = 1e9; for (const a of L) { let v = (this.b.has(a.id) || diburu ? 0 : -60) + Math.abs(a.kd.k.p[0] - q.kd.k.p[0]) - (this.b.has(a.id) ? 0 : this.s.incar) + Math.random() * 4; for (const [i, o] of this.b) if (i !== id && o.incar === a.id) v += 7; if (v < n) { n = v; best = a; } } m.incar = best?.id ?? null; m.tI = 5 + Math.random() * 5; return best;
  }
  #pikir(id, q, m) {
    const s = this.s, k = q.kd.k, h = q.kd.pegangan, sd = k.sudut(h), o = this.r.adu(id) ? this.#sasaran(id, q, m) : null; m.laju = s.laju * (.9 + Math.random() * .2); if (m.tB <= 0) { m.tB = 1.5 + Math.random() * 1.5; m.bidik = (Math.random() - .5) * 2 * s.meleset; }
    if (sd < .3 || k.p[1] < 7) { m.aksi = k.L > 12 ? GULUNG : TARIK; m.tuju = null; return; } // terlalu rendah: selamatkan layangan dulu
    if (!o) { m.tuju = h[0] + Math.sin(m.f * .7) * 9; m.aksi = k.L > 42 ? TARIK : k.L < 28 ? ULUR : pilih([TARIK, ULUR, DIAM]); return; }
    const ko = o.kd.k, sisi = Math.sign(o.kd.pegangan[0] - h[0]) || 1;
    if (q.lawan) { // benang terkait: gesek panjang searah, balik arah bila kalah atau benang hampir habis
      m.rugi = q.luka > o.luka + 1.5 ? m.rugi + s.reaksi : 0; if (k.L > 54 || sd < .52) m.arah = GULUNG; else if (k.L < 20) m.arah = ULUR; else if (m.rugi > .9) { m.arah = m.arah === ULUR ? GULUNG : ULUR; m.rugi = 0; }
      m.aksi = Math.random() < s.salah ? pilih([DIAM, TARIK]) : m.arah; m.tuju = ko.p[0] + sisi * 2 + Math.sin(m.f * 2.2) * 2.5;
    } else { // memburu: benang baru bersilangan bila arahnya melewati benang lawan DAN sama tinggi, jadi keduanya dikejar
      const beda = ko.sudut(o.kd.pegangan) - sd, dx = ko.p[0] + sisi * 3.5 + m.bidik - k.p[0]; m.rugi = 0; m.tuju = beda > .12 ? k.p[0] + dx * .4 : k.p[0] + dx;
      m.aksi = beda > .04 ? k.L > 24 ? GULUNG : TARIK : beda < -.05 || k.L < 26 ? ULUR : Math.sin(m.f * 1.9) > 0 ? TARIK : ULUR; m.arah = k.L > 36 ? GULUNG : ULUR;
    }
  }
}
