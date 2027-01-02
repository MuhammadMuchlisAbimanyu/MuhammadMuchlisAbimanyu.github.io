// Satu pertandingan: penentu semua hasil. Berjalan di browser pembuat ruang (atau Node untuk uji). Pemain hanya mengirim tombol dan arah.
import { MUNCUL, SENJATA, LUAS, lantai } from './arena.js';
import { DT, T, GBOLA, UTAMA, clamp, lerp, arah, badan, kepala, laras, sinar, bebas, butir, langkahPemain, pemainBaru, padatkan, namaSenjata, selisih } from './aturan.js';
export const TOKOH = ['kaleng', 'tunas', 'gumpal', 'sirip'], MODE = { tim: { nama: 'Adu Tim', waktu: 360, target: 30 }, babak: { nama: 'Babak Asli', waktu: 100, target: 4 }, bebas: { nama: 'Bebas', waktu: 360, target: 20 } }, TIM = ['Jingga', 'Toska'];
export const BD = { hidup: 1, tanah: 2, lari: 4, bidik: 8, isi: 16, kebal: 32, bahu: 64, bendera: 128, luncur: 256, lempar: 512, tepuk: 1024, tembak: 2048 };
const r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000, nama = s => String(s ?? '').replace(/[<>&"'\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, 12);
const SEBAR_BEBAS = [[-30, -18], [30, 18], [-30, 18], [30, -18], [-30.5, 0], [30.5, 0], [0, 20], [0, -20], [-16, 7.6], [16, -7.6], [-7, -20], [7, 20]];
export class Laga {
  constructor({ mode = 'tim', maks = 8 } = {}) { this.mode = MODE[mode] ? mode : 'tim'; this.maks = clamp(maks, 2, 8); this.p = new Map; this.t = 0; this.n = 0; this.bola = []; this.gr = []; this.asap = []; this.kj = []; this.nk = 0; this.sisa = 0; this.kotor = true; this.#mulai(); }
  get beregu() { return this.mode !== 'bebas'; } get asli() { return this.mode === 'babak'; }
  kabar(t, ...d) { this.kj.push([++this.nk, t, ...d]); if (this.kj.length > 400) this.kj.splice(0, 200); }
  // ---------------- keluar masuk
  masuk(id, o = {}) {
    let q = this.p.get(id); if (q) { q.diam = 0; q.putus = false; if (o.segar) { q.ack = 0; q.antre = []; } return q; } if (this.p.size >= this.maks) { const b = o.bot ? null : [...this.p.values()].filter(a => a.bot).sort((a, b) => this.#ramai(b.tim) - this.#ramai(a.tim))[0]; if (!b) return null; q = b; this.p.delete(b.id); this.#jatuhkanBendera(b); } // manusia mengambil kursi bot
    const pakai = new Set([...this.p.values()].map(a => a.sl)), sl = q ? q.sl : [0, 1, 2, 3, 4, 5, 6, 7].find(i => !pakai.has(i)), tim = this.beregu ? q ? q.tim : this.#ramai(0) <= this.#ramai(1) ? 0 : 1 : sl;
    const p = { ...pemainBaru(), id, sl, tim, bot: !!o.bot, nama: nama(o.n) || 'Pemain', tk: TOKOH.includes(o.k) ? o.k : TOKOH[sl % 4], utama: UTAMA.includes(o.u) ? o.u : 'serbu', mau: null, hidup: false, cat: 0, tCat: 9, tLahir: 0, kebal: 0, poin: 0, kena: 0, keluar: 0, antre: [], ack: 0, akhir: { s: 0, mx: 0, mz: 0, yw: 0, pt: 0, b: 0, ay: 0, ap: 0 }, mundur: 0, jejak: [], diam: 0, putus: false, beruntun: 0 }; this.p.set(id, p); this.#lahir(p, this.fase !== 'main' || !this.asli); if (this.asli && this.fase === 'main') p.hidup = false; this.kotor = true; return p;
  }
  keluarkan(id) { const p = this.p.get(id); if (!p) return; this.#jatuhkanBendera(p); this.p.delete(id); this.kotor = true; }
  #ramai(t) { let n = 0; for (const q of this.p.values()) if (q.tim === t) n++; return n; }
  atur(id, o) { const p = this.p.get(id); if (!p) return; if (UTAMA.includes(o.u)) { if (this.fase === 'hitung') { p.utama = o.u; this.#bekal(p); } else p.mau = o.u; } if (TOKOH.includes(o.k)) p.tk = o.k; this.kotor = true; }
  /** L: daftar masukan berurutan; tr: waktu ruang yang sedang dilihat pemain itu (untuk memundurkan sasaran) */
  masukan(id, L, tr) { const p = this.p.get(id); if (!p || !Array.isArray(L)) return; p.diam = 0; p.putus = false; if (Number.isFinite(tr)) p.mundur = clamp(this.t - tr, 0, .25); let m = p.antre.at(-1)?.s ?? p.ack; for (const a of L.slice(-40)) { if (!Array.isArray(a) || a.length !== 8 || a.some(v => !Number.isFinite(v))) continue; if (a[0] <= m || a[0] > 1e9) continue; m = a[0]; p.antre.push({ s: a[0], mx: a[1], mz: a[2], yw: a[3], pt: clamp(a[4], -1.4, 1.4), b: a[5] | 0, ay: a[6], ap: clamp(a[7], -1.5, 1.5) }); } if (p.antre.length > 24) p.antre.splice(0, p.antre.length - 24); }
  // ---------------- alur pertandingan
  #mulai() { this.skor = [0, 0]; this.babak = 1; this.juara = null; for (const p of this.p.values()) { p.poin = p.kena = p.keluar = p.beruntun = 0; } this.#babakBaru(); this.kabar('mulai'); }
  #babakBaru() { this.fase = 'hitung'; this.waktu = 3.5; this.bola = []; this.gr = []; this.asap = []; this.bd = this.asli ? { di: -1, x: 0, y: 2.2, z: -3.1 } : null; for (const p of this.p.values()) this.#lahir(p, true); this.kotor = true; }
  #bekal(p) { p.isi = [SENJATA[p.utama].isi, SENJATA.cubit.isi]; p.pod = 4; p.ud = 100; p.balon = 2; p.asap = 1; p.tI = p.tT = p.tL = p.tP = p.mk = p.kt = 0; p.sj = 0; }
  #lahir(p, hidup) {
    if (p.mau) { p.utama = p.mau; p.mau = null; } let x, z; const lawan = [...this.p.values()].filter(q => q !== p && q.hidup && this.musuh(p, q)), nilai = (a, b) => Math.min(60, ...lawan.map(q => Math.hypot(q.x - a, q.z - b) * (bebas([a, 1.4, b], [q.x, q.y + 1.3, q.z]) ? .5 : 1)));
    if (this.beregu) { const L = p.tim ? MUNCUL.toska : MUNCUL.jingga, kawan = [...this.p.values()].filter(q => q !== p && q.hidup && q.tim === p.tim); [x, z] = L.map(a => [a, nilai(...a) + Math.min(3, ...kawan.map(q => Math.hypot(q.x - a[0], q.z - a[1]))) * 4 + Math.random()]).sort((a, b) => b[1] - a[1])[0][0]; } else [x, z] = SEBAR_BEBAS.map(a => [a, nilai(...a) + Math.random() * 6]).sort((a, b) => b[1] - a[1])[0][0];
    Object.assign(p, { x, y: lantai(x, z), z, vx: 0, vy: 0, vz: 0, jk: 0, ln: 0, tanah: 1, lc: 0, lcJ: 0, hidup, cat: 0, tCat: 9, kebal: 2, yw: this.beregu ? (x < 0 ? -Math.PI / 2 : Math.PI / 2) : Math.atan2(x, z), pt: 0, jejak: [], beruntun: 0, cepat: 1 }); this.#bekal(p); p.antre = []; this.kabar('lahir', p.sl, r3(p.yw)); this.kotor = true;
  }
  musuh(a, b) { return a !== b && (this.beregu ? a.tim !== b.tim : true); }
  maju(dt) { this.sisa = Math.min(this.sisa + dt, .25); while (this.sisa >= DT) { this.sisa -= DT; this.#langkah(); } }
  #langkah() {
    const dt = DT; this.t += dt; this.n++; this.waktu -= dt; const main = this.fase === 'main', P = [...this.p.values()];
    if (this.waktu <= 0) { if (this.fase === 'hitung') { this.fase = 'main'; this.waktu = MODE[this.mode].waktu; this.kabar('terompet'); this.kotor = true; } else if (main) this.asli ? this.#menangBabak(this.#hitungHidup(0) === this.#hitungHidup(1) ? -1 : this.#hitungHidup(0) > this.#hitungHidup(1) ? 0 : 1, 'waktu') : this.#selesai(); else if (this.fase === 'jeda') { this.babak++; this.#babakBaru(); } else this.#mulai(); }
    for (const p of P) {
      if (!p.bot && (p.diam += dt) > 12) { this.keluarkan(p.id); this.kabar('pergi', p.nama); continue; } if (p.diam > 2) p.putus = true;
      // satu masukan per langkah; bila menumpuk, dua sekaligus supaya jeda tidak menumpuk
      let n = p.antre.length > 5 ? 2 : 1; if (p.bot || p.antre.length) while (n-- && p.antre.length) { const i = p.antre.shift(); p.ack = i.s; p.akhir = i; this.#satu(p, i); } else if (p.hidup) { if (p.telat === undefined) p.telat = 0; if (++p.telat > 10) this.#satu(p, { ...p.akhir, b: p.diam > .4 ? 0 : p.akhir.b & ~T.tembak, mx: p.diam > .4 ? 0 : p.akhir.mx, mz: p.diam > .4 ? 0 : p.akhir.mz }); } if (p.antre.length) p.telat = 0;
      if (p.hidup) { p.tCat += dt; p.kebal = Math.max(0, p.kebal - dt); if (!this.asli && p.tCat > 5 && p.cat > 0) p.cat = Math.max(0, p.cat - 14 * dt); } else if (main && !this.asli && (p.tLahir -= dt) <= 0) this.#lahir(p, true);
      p.jejak.push([this.t, p.x, p.y, p.z, p.yw, p.jk, p.ln]); if (p.jejak.length > 22) p.jejak.shift();
    }
    this.#terbang(dt); this.#lemparan(dt); this.asap = this.asap.filter(a => (a.t -= dt) > 0); if (main && this.bd) this.#bendera(P); if (main && this.asli && P.length > 1) { const a = this.#hitungHidup(0), b = this.#hitungHidup(1); if (!a || !b) this.#menangBabak(a ? 0 : b ? 1 : -1, 'habis'); }
  }
  #hitungHidup(t) { let n = 0; for (const p of this.p.values()) if (p.hidup && p.tim === t) n++; return n; }
  #satu(p, i) {
    if (!p.hidup) return; const kunci = this.fase === 'hitung' || this.fase === 'akhir' || this.fase === 'jeda'; p.cepat = this.bd?.di === p.sl ? .92 : 1;
    langkahPemain(p, i, kunci, (t, ...d) => {
      if (t === 'tembak') { const [w, o, ay, ap, sb, n, u] = d, S = SENJATA[w]; p.tTembak = this.t; p.tBunyi = this.t; this.kabar('b', p.sl, w, o.map(r2), r3(ay), r3(ap), r3(sb), n, u); const dalam = sinar(p.x, o[1], p.z, ...o); for (let k = 0; k < (S.butir ?? 1); k++) { const a = butir(ay, ap, sb, n, p.sl, k), v = S.laju * u; this.bola.push({ p, w, S, x: dalam ? p.x : o[0], y: o[1], z: dalam ? p.z : o[2], vx: a[0] * v, vy: a[1] * v, vz: a[2] * v, jauh: 0, t: 0, m: p.mundur }); } }
      else if (t === 'lempar') { const [j, a] = d, h = kepala(p); this.gr.push({ id: ++this.nk, j, p, x: h[0] + a[0] * .4, y: h[1] + .1, z: h[2] + a[2] * .4, vx: a[0] * 15 + p.vx * .5, vy: a[1] * 15 + 3.4, vz: a[2] * 15 + p.vz * .5, t: 1.5 }); this.kabar('lempar', p.sl, j); }
      else if (t === 'tepuk') this.#tepuk(p); else if (t === 'isi' || t === 'luncur' || t === 'lompat' || t === 'darat') this.kabar('a', p.sl, t);
    });
  }
  #tepuk(p) { this.kabar('a', p.sl, 'tepuk'); const d = arah(p.yw, 0); let best = null, bd = 1.9; for (const q of this.p.values()) { if (!q.hidup || !this.musuh(p, q) || q.kebal > 0) continue; const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz); if (l < bd && Math.abs(q.y - p.y) < 1.2 && (dx * d[0] + dz * d[2]) / (l || 1) > .5 && bebas([p.x, p.y + 1, p.z], [q.x, q.y + 1, q.z])) { bd = l; best = q; } } if (!best) return; const belakang = Math.abs(selisih(p.yw, best.yw)) < 1.25, h = [best.x, best.y + 1, best.z]; this.#kena(best, p, belakang || this.asli ? 100 : 50, h, false, 'tepuk', belakang); }
  // ---------------- bola cat
  #dulu(q, m) { if (m < .01 || !q.jejak.length) return q; const t = this.t - m, J = q.jejak; let i = J.length - 1; while (i > 0 && J[i][0] > t) i--; const a = J[i], b = J[i + 1] ?? a, u = b === a ? 0 : clamp((t - a[0]) / (b[0] - a[0]), 0, 1); return { x: lerp(a[1], b[1], u), y: lerp(a[2], b[2], u), z: lerp(a[3], b[3], u), yw: a[4], jk: lerp(a[5], b[5], u), ln: lerp(a[6], b[6], u) }; }
  #terbang(dt) {
    const sisa = []; for (const b of this.bola) {
      const ax = b.x, ay = b.y, az = b.z; b.vy -= GBOLA * dt; const bx = ax + b.vx * dt, by = ay + b.vy * dt, bz = az + b.vz * dt, L = Math.hypot(bx - ax, by - ay, bz - az) || 1e-6, d = [(bx - ax) / L, (by - ay) / L, (bz - az) / L], s = sinar(ax, ay, az, bx, by, bz); let m = s ? s.t * L : L, k = null;
      for (const q of this.p.values()) { if (!q.hidup || !this.musuh(b.p, q) || q.kebal > 0) continue; const e = this.#dulu(q, b.m); if (Math.abs(e.x - ax) > L + 2 || Math.abs(e.z - az) > L + 2) continue; const h = tembusBadan(e, ax, ay, az, d, m); if (h) { m = h.t; k = { q, h }; } }
      b.jauh += m; b.t += dt; if (k) { const { q, h } = k, x = [ax + d[0] * m, ay + d[1] * m, az + d[2] * m], c = -(d[0] * h.n[0] + d[1] * h.n[1] + d[2] * h.n[2]); if (c < .32 && !b.S.butir) { this.kabar('pantul', q.sl, b.p.sl, x.map(r2)); continue; } const S = b.S, u = clamp((b.jauh - S.dekat) / (S.jauh - S.dekat || 1), 0, 1); this.#kena(q, b.p, lerp(S.r, S.lemah, u) * (h.kepala ? S.kepala : 1), x, h.kepala, b.w); continue; }
      if (s) { const c = -(d[0] * s.n[0] + d[1] * s.n[1] + d[2] * s.n[2]); if (c < .16 && !b.pantul && s.k.nama !== 'jaring') { b.pantul = 1; const v = Math.hypot(b.vx, b.vy, b.vz) * .55; b.x = ax + d[0] * (m - .02); b.y = ay + d[1] * (m - .02); b.z = az + d[2] * (m - .02); b.vx = (d[0] + 1.6 * c * s.n[0]) * v; b.vy = (d[1] + 1.6 * c * s.n[1]) * v; b.vz = (d[2] + 1.6 * c * s.n[2]) * v; sisa.push(b); } continue; }
      b.x = bx; b.y = by; b.z = bz; if (b.t < 1.6) sisa.push(b);
    } this.bola = sisa;
  }
  #kena(q, p, r, x, kpl, w, belakang) {
    if (!q.hidup || this.fase !== 'main') return; if (this.asli) r = 100; q.cat = Math.min(100, q.cat + r); q.tCat = 0; q.penyerang = p.sl; p.kena += r; this.kabar('k', q.sl, p.sl, Math.round(r), x.map(r2), kpl ? 1 : 0, w, Math.round(q.cat)); if (q.cat < 99.5) return;
    q.hidup = false; q.keluar++; q.tLahir = 4; this.#jatuhkanBendera(q); if (p !== q) { p.poin++; p.beruntun++; if (this.beregu && !this.asli) this.skor[p.tim]++; } this.kabar('x', q.sl, p.sl, w, kpl ? 1 : 0, belakang ? 1 : 0, p.beruntun); this.kotor = true;
    const t = MODE[this.mode].target; if (this.mode === 'tim' && this.skor[p.tim] >= t || this.mode === 'bebas' && p.poin >= t) this.#selesai();
  }
  // ---------------- balon cat dan asap
  #lemparan(dt) {
    const L = []; for (const g of this.gr) { g.t -= dt; g.vy -= 15 * dt; const nx = g.x + g.vx * dt, ny = g.y + g.vy * dt, nz = g.z + g.vz * dt, s = sinar(g.x, g.y, g.z, nx, ny - .08, nz); if (s) { const v = g.vx * s.n[0] + g.vy * s.n[1] + g.vz * s.n[2]; g.x += g.vx * dt * s.t * .9; g.y += g.vy * dt * s.t * .9; g.z += g.vz * dt * s.t * .9; if (v < 0) { g.vx = (g.vx - 1.45 * v * s.n[0]) * .62; g.vy = (g.vy - 1.45 * v * s.n[1]) * .62; g.vz = (g.vz - 1.45 * v * s.n[2]) * .62; } } else { g.x = nx; g.y = ny; g.z = nz; } if (g.t > 0) { L.push(g); continue; }
      if (g.j === 'asap') { this.asap.push({ x: g.x, y: g.y + 1, z: g.z, t: 7 }); this.kabar('asap', r2(g.x), r2(g.y), r2(g.z)); continue; } this.kabar('ledak', r2(g.x), r2(g.y), r2(g.z), g.p.sl); for (const q of this.p.values()) { if (!q.hidup || q.kebal > 0 || !(this.musuh(g.p, q) || q === g.p)) continue; const c = [q.x, q.y + .8, q.z], d = Math.hypot(c[0] - g.x, c[1] - g.y, c[2] - g.z); if (d < 3.4 && (bebas([g.x, g.y + .25, g.z], c) || bebas([g.x, g.y + .25, g.z], kepala(q)))) this.#kena(q, g.p, lerp(65, 18, clamp((d - .8) / 2.6, 0, 1)) * (q === g.p ? .5 : 1), c, false, 'balon'); } } this.gr = L;
  }
  // ---------------- bendera tengah
  #jatuhkanBendera(p) { if (this.bd?.di === p.sl) { this.bd = { di: -1, x: p.x, y: p.y, z: p.z }; this.kabar('bendera', 'jatuh', p.sl); } }
  #bendera(P) { const f = this.bd; if (f.di < 0) { for (const p of P) if (p.hidup && Math.hypot(p.x - f.x, p.z - f.z) < 1.1 && Math.abs(p.y - f.y) < 1.3) { f.di = p.sl; this.kabar('bendera', 'ambil', p.sl); break; } return; } const p = P.find(q => q.sl === f.di); if (!p) { f.di = -1; return; } f.x = p.x; f.y = p.y; f.z = p.z; if (p.tim ? p.x < -26.5 : p.x > 26.5) { p.poin += 2; this.#menangBabak(p.tim, 'bendera'); } }
  #menangBabak(t, cara) { if (this.fase !== 'main') return; if (t >= 0) this.skor[t]++; this.kabar('babak', t, cara); this.kotor = true; if (t >= 0 && this.skor[t] >= MODE.babak.target) this.#selesai(); else { this.fase = 'jeda'; this.waktu = 4; } }
  #selesai() { if (this.fase === 'akhir') return; this.fase = 'akhir'; this.waktu = 14; if (this.beregu) this.juara = this.skor[0] === this.skor[1] ? -1 : this.skor[0] > this.skor[1] ? 0 : 1; else { const L = [...this.p.values()].sort((a, b) => b.poin - a.poin); this.juara = L.length > 1 && L[0].poin === L[1].poin ? -1 : L[0]?.sl ?? -1; } this.kabar('akhir', this.juara); this.kotor = true; }
  lagi() { if (this.fase === 'akhir') this.#mulai(); }
  // ---------------- kiriman
  info() { this.kotor = false; return { m: this.mode, f: this.fase, sk: this.skor, j: this.juara, bb: this.babak, p: [...this.p.values()].map(p => [p.sl, p.nama, p.tk, p.tim, p.bot ? 1 : 0, p.poin, p.keluar, Math.round(p.kena), p.utama, p.putus ? 1 : 0]) }; }
  foto() { return { t: r3(this.t), f: this.fase, w: r2(this.waktu), sk: this.skor, p: [...this.p.values()].map(p => [p.sl, r2(p.x), r2(p.y), r2(p.z), r2(p.vx), r2(p.vy), r2(p.vz), r3(p.yw), r3(p.pt), r2(p.jk), r2(p.ln), (p.hidup ? BD.hidup : 0) | (p.tanah ? BD.tanah : 0) | (p.lari ? BD.lari : 0) | (p.akhir.b & T.bidik ? BD.bidik : 0) | (p.tI > 0 ? BD.isi : 0) | (p.kebal > 0 ? BD.kebal : 0) | (p.bahu ? BD.bahu : 0) | (this.bd?.di === p.sl ? BD.bendera : 0) | (p.lc > 0 ? BD.luncur : 0) | (p.tL > .15 ? BD.lempar : 0) | (p.tP > .45 ? BD.tepuk : 0), Math.round(p.cat), p.sj]), g: this.gr.map(g => [g.id, r2(g.x), r2(g.y), r2(g.z), g.j === 'asap' ? 1 : 0, g.p.sl]), bd: this.bd && [this.bd.di, r2(this.bd.x), r2(this.bd.y), r2(this.bd.z)] }; }
  pribadi(id) { const p = this.p.get(id); return p && { sl: p.sl, a: p.ack, h: p.hidup ? 1 : 0, l: r2(Math.max(0, p.tLahir)), u: p.utama, c: p.cepat, d: padatkan(p) }; }
}
/** sinar terhadap kepala (bola) dan badan (kapsul). Mengembalikan jarak, normal, dan bagian yang kena */
export function tembusBadan(e, ax, ay, az, d, maks) {
  let H = null; const bolaKe = (c, r, kpl) => { const ox = ax - c[0], oy = ay - c[1], oz = az - c[2], B = ox * d[0] + oy * d[1] + oz * d[2], C = ox * ox + oy * oy + oz * oz - r * r, D = B * B - C; if (D < 0) return; const t = -B - Math.sqrt(D); if (t < 0 && C > 0 || t > maks || H && t >= H.t) return; const q = Math.max(0, t); H = { t: q, n: [(ox + d[0] * q) / r, (oy + d[1] * q) / r, (oz + d[2] * q) / r], kepala: kpl }; };
  bolaKe(kepala(e), .3, true); const [a, b] = badan(e); for (const u of [0, .33, .66, 1]) bolaKe([lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], .32, false); return H;
}
