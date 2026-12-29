// Inti ruang bermain bersama: SATU-SATUNYA yang memutuskan letak layangan, gesekan benang, dan pemenang.
// Berjalan di server Node (server/server.mjs) atau di browser tuan rumah. Pemain lain hanya mengirim masukan.
import { Angin, LAYANGAN, GULUNGAN, ANGIN, V } from './fisika.js';
import { Kendali, LANGKAH, DIAM, ULUR, BATAS } from './kendali.js';
import { tinggi } from './medan.js';
export const MAKS = 8, MODE = { bebas: 'Terbang bebas', adu: 'Adu benang', turnamen: 'Turnamen' }, LAMA = 240, TARGET = 3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), bil = (v, a, b, d) => typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d, b2 = v => Math.round(v * 100) / 100, b3 = v => Math.round(v * 1000) / 1000;
const ada = (D, k) => typeof k === 'string' && Object.hasOwn(D, k);
export const bersihNama = v => String(v ?? '').replace(/[\p{C}\p{Zl}\p{Zp}<>]/gu, '').trim().slice(0, 12) || 'Pemain';
export const BENDERA = { putus: 1, tanah: 2, ganti: 4, kebal: 8, kontak: 16, hilang: 32, tanding: 64, adu: 128, kunci: 256 };
const SLOT = i => [[0, 1], [-7, 1], [7, 1], [-14, 1], [14, 1], [-21, 1], [21, 1], [28, 1]][i];

// titik terdekat dua garis lurus A0->A1 dan B0->B1 (parameter 0..1 di sepanjang benang)
export function terdekat(A0, A1, B0, B1) { const u = V.sub(A1, A0), v = V.sub(B1, B0), w = V.sub(A0, B0), a = V.dot(u, u), b = V.dot(u, v), c = V.dot(v, v), d = V.dot(u, w), e = V.dot(v, w), D = a * c - b * b; if (D < 1e-6 * a * c) return null; const s = (b * e - c * d) / D, t = (a * e - b * d) / D, P = V.add(A0, u, s), Q = V.add(B0, v, t); return { s, t, P, Q, beda: V.sub(Q, P), sisi: Math.sign(V.dot(V.sub(Q, P), V.cross(u, v))) || 1, sinus: Math.sqrt(D / (a * c)) }; }

/** sudah terkait lalu bergeser ke ujung: tersangkut di tali kama, tidak lolos begitu saja */
function jepit(c, A0, A1, B0, B1) { const u = V.sub(A1, A0), v = V.sub(B1, B0); let s = clamp(c.s, .08, .985), t = clamp(V.dot(V.sub(V.add(A0, u, s), B0), v) / V.dot(v, v), .08, .985); s = clamp(V.dot(V.sub(V.add(B0, v, t), A0), u) / V.dot(u, u), .08, .985); const P = V.add(A0, u, s), Q = V.add(B0, v, t); return { ...c, s, t, P, Q, beda: V.sub(Q, P) }; }

export class Ruang {
  constructor({ kode = 'uji', mode = 'adu', angin = 'sedang', umum = false, epoch = 1 } = {}) { this.kode = kode; this.mode = ada(MODE, mode) ? mode : 'adu'; this.jenisAngin = ada(ANGIN, angin) ? angin : 'sedang'; this.umum = !!umum; this.epoch = epoch; this.angin = new Angin(this.jenisAngin); this.angin.t = 20 + Math.random() * 400; this.p = new Map; this.fase = 'lobi'; this.sisa = 0; this.pemilik = null; this.t = 0; this.akum = 0; this.kontak = new Map; this.kabar = []; this.nk = 0; this.n = 0; this.kotor = true; this.laga = null; this.antre = []; this.hasil = null; }
  masuk(id, m = {}) {
    if (typeof id !== 'string' || !/^[a-z0-9]{6,24}$/.test(id)) return 'tolak'; let q = this.p.get(id); if (q) { q.hilang = false; q.diam = 0; this.kotor = true; return 'ok'; }
    if (this.p.size >= MAKS) return 'penuh'; const pakai = [...this.p.values()].map(a => a.slot), slot = [...Array(MAKS).keys()].find(i => !pakai.includes(i)), [x, z] = SLOT(slot), kd = new Kendali(ada(LAYANGAN, m.j) ? m.j : 'wajik', ada(GULUNGAN, m.g) ? m.g : 'kaleng');
    q = { id, slot, nama: bersihNama(m.n), kd, i: { x, z, yaw: 0, hx: 0, hy: 0, aksi: DIAM, laju: 1 }, pitch: .5, jalan: 0, siap: false, poin: 0, kali: 0, hp: 100, tenang: 0, kebal: 3, ganti: 0, lahir: 1, diam: 0, hilang: false, bangkit: 0, cap: 0, tujuan: [x, z] }; if (this.terkunci) { const X = [...this.p.values()].map(a => a.i.x); q.i.x = q.tujuan[0] = Math.max(...X) + 7 <= BATAS.x1 ? Math.max(...X) + 7 : Math.min(...X) - 7; q.i.z = q.tujuan[1] = 1; } kd.letak(q.i.x, q.i.z, 0, tinggi); kd.diLangit(this.angin); this.p.set(id, q); this.pemilik ??= id; this.berita(`${q.nama} masuk`); return 'ok';
  }
  keluar(id) { const q = this.p.get(id); if (!q) return; this.p.delete(id); for (const k of this.kontak.keys()) if (k.split('|').includes(id)) this.kontak.delete(k); if (this.pemilik === id) this.pemilik = [...this.p.values()].filter(a => !a.hilang).sort((a, b) => a.slot - b.slot)[0]?.id ?? [...this.p.keys()][0] ?? null; this.berita(`${q.nama} keluar`); this.antre = this.antre.filter(a => a !== id); if (this.laga?.includes(id) && this.fase === 'main') this.#akhirLaga(this.laga.find(a => a !== id)); else if (this.fase === 'main' && this.p.size < 2 && this.mode !== 'bebas') this.#selesai(); }
  berita(t, jenis = 'info', a, b) { this.kabar.push({ n: ++this.nk, t, j: jenis, a, b }); if (this.kabar.length > 5) this.kabar.shift(); this.kotor = true; }
  // ---------- pesan dari pemain; semuanya diperiksa
  pesan(id, m) {
    if (!m || typeof m !== 'object') return; const q = this.p.get(id); if (m.t === 'masuk') return this.masuk(id, m); if (!q) return; q.diam = 0; if (q.hilang) { q.hilang = false; this.kotor = true; }
    const punya = id === this.pemilik, lobi = this.fase === 'lobi' || this.fase === 'hasil';
    switch (m.t) {
      case 'i': { const [x, z, yaw, pitch, hx, hy, aksi, laju, jalan, cap] = Array.isArray(m.d) ? m.d : []; if (!this.terkunci) q.tujuan = [bil(x, BATAS.x0, BATAS.x1, q.tujuan[0]), bil(z, BATAS.z0, BATAS.z1, q.tujuan[1])]; q.i.yaw = bil(yaw, -1e4, 1e4, q.i.yaw); q.pitch = bil(pitch, -1.2, 1.45, q.pitch); q.i.hx = bil(hx, -1, 1, 0); q.i.hy = bil(hy, -1, 1, 0); q.i.aksi = [0, 1, 2, 3].includes(aksi) ? aksi : DIAM; q.i.laju = bil(laju, .4, 1.6, 1); q.jalan = this.terkunci ? 0 : bil(jalan, 0, 1, 0); q.cap = bil(cap, 0, 1e9, 0); break; }
      case 'siap': if (lobi) { q.siap = !!m.v; this.kotor = true; } break;
      case 'ganti': if (this.#dipakai(q) && !q.kd.k.putus && !q.kd.k.tanah) break; if (this.fase === 'main' && this.mode !== 'bebas' && m.j !== q.kd.k.jenis) break; if (ada(LAYANGAN, m.j) && !q.ganti) { q.kd.jenis(m.j); q.ganti = 2.15; q.kebal = 6; this.kotor = true; } break;
      case 'gul': if (ada(GULUNGAN, m.g) && !this.#dipakai(q)) { q.kd.gul = m.g; q.kd.k.L = Math.min(q.kd.k.L, GULUNGAN[m.g].kapasitas); this.kotor = true; } break;
      case 'mode': if (punya && lobi && ada(MODE, m.v)) { this.mode = m.v; for (const a of this.p.values()) a.siap = false; this.kotor = true; } break;
      case 'angin': if (punya && lobi && ada(ANGIN, m.v)) { this.jenisAngin = m.v; this.angin.set(m.v); this.kotor = true; } break;
      case 'umum': if (punya) { this.umum = !!m.v; this.kotor = true; } break;
      case 'mulai': if (punya && lobi && !this.alasan()) this.#mulai(); break;
      case 'lobi': if (punya && this.fase !== 'lobi') this.#keLobi(); break;
      case 'keluar': this.keluar(id); break;
    }
  }
  /** kenapa pertandingan belum bisa dimulai; kosong = bisa */
  alasan() { const a = [...this.p.values()].filter(q => !q.hilang); if (this.mode !== 'bebas' && a.length < 2) return 'Perlu minimal 2 pemain'; if (a.some(q => q.id !== this.pemilik && !q.siap)) return 'Menunggu semua siap'; return ''; }
  #dipakai(q) { return this.fase === 'main' && this.tanding(q.id); }
  tanding(id) { return this.fase === 'main' && (this.mode === 'adu' || this.mode === 'turnamen' && !!this.laga?.includes(id)); }
  /** benang bisa rusak: saat bertanding, dan saat pemanasan di lobi (tanpa poin) */
  adu(id) { return this.mode !== 'bebas' && (this.fase === 'main' ? this.tanding(id) : this.fase !== 'hitung'); }
  get terkunci() { return this.mode !== 'bebas' && (this.fase === 'main' || this.fase === 'hitung'); }
  #baris() { // letak ditentukan ruang, bukan pemain
    const s = [...this.p.values()].sort((a, b) => a.slot - b.slot); if (this.tengah && this.p.has(this.tengah)) { const i = s.findIndex(q => q.id === this.tengah); s.splice(s.length >> 1, 0, ...s.splice(i, 1)); } const L = this.laga ? [...this.laga.map(a => this.p.get(a)), ...s.filter(q => !this.laga.includes(q.id))] : s; L.forEach((q, i) => { const x = this.laga ? [-3.5, 3.5, -10.5, 10.5, -17.5, 17.5, -24.5, 24.5][i] : (i - (L.length - 1) / 2) * 7; q.i.x = q.tujuan[0] = x; q.i.z = q.tujuan[1] = 1; q.kd.kunci = true; q.kd.letak(x, 1, q.i.yaw, tinggi); }); }
  #segar(q, L = 34) { q.kd.diLangit(this.angin, L); q.hp = 100; q.kebal = 3; q.ganti = 0; q.bangkit = 0; q.lahir++; }
  #mulai() { this.hasil = null; if (this.mode !== 'bebas' && this.mode !== 'turnamen') { this.laga = null; this.#baris(); } for (const q of this.p.values()) { q.poin = 0; q.kali = 0; this.#segar(q); } this.kontak.clear(); if (this.mode === 'turnamen') { this.antre = [...this.p.keys()]; for (let i = this.antre.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [this.antre[i], this.antre[j]] = [this.antre[j], this.antre[i]]; } this.babak = 0; this.gugur = []; this.#lagaBaru(); } else { this.laga = null; this.fase = 'hitung'; this.sisa = 3; } this.kotor = true; }
  #lagaBaru() { this.laga = this.antre.splice(0, 2); this.babak++; this.#baris(); for (const id of this.laga) this.p.get(id).poin = 0; for (const q of this.p.values()) this.#segar(q); this.kontak.clear(); this.fase = 'hitung'; this.sisa = 4; this.berita(`Laga ${this.babak}: ${this.laga.map(a => this.p.get(a).nama).join(' lawan ')}`); }
  #akhirLaga(menang) { const kalah = this.laga?.find(a => a !== menang), m = this.p.get(menang); if (kalah && this.p.has(kalah)) this.gugur.unshift(kalah); if (m) { m.kali++; this.antre.push(menang); this.berita(`${m.nama} memenangkan laga ${this.babak}`, 'menang', menang); } this.antre = this.antre.filter(a => this.p.has(a)); this.laga = null; if (this.antre.length > 1) this.#lagaBaru(); else this.#selesai([...this.antre, ...this.gugur]); }
  #selesai(urut) { const L = urut ? urut.filter(a => this.p.has(a)).map(a => this.p.get(a)) : [...this.p.values()].sort((a, b) => b.poin - a.poin || b.hp - a.hp); this.hasil = { u: L.map(q => ({ id: q.id, n: q.nama, po: this.mode === 'turnamen' ? q.kali : q.poin })), seri: !urut && L.length > 1 && L[0].poin === L[1].poin }; this.fase = 'hasil'; this.sisa = 0; this.laga = null; this.kontak.clear(); for (const q of this.p.values()) q.siap = false; this.kotor = true; }
  #keLobi() { this.fase = 'lobi'; this.hasil = null; this.laga = null; this.kontak.clear(); for (const q of this.p.values()) { q.siap = false; q.poin = 0; if (q.kd.k.putus) this.#segar(q); } this.kotor = true; }
  // ---------- waktu: langkah tetap, berapa pun laju pemanggilnya
  maju(detik) { this.akum = Math.min(.5, this.akum + detik); while (this.akum >= LANGKAH) { this.akum -= LANGKAH; this.#langkah(LANGKAH); } }
  #langkah(dt) {
    this.t += dt; this.angin.langkah(dt); for (const q of this.p.values()) {
      q.diam += dt; if (q.diam > 1) q.i.aksi = DIAM; if (q.diam > 4 && !q.hilang) { q.hilang = true; this.berita(`${q.nama} terputus`); if (q.id === this.pemilik) { const b = [...this.p.values()].filter(a => !a.hilang).sort((a, b) => a.slot - b.slot)[0]; if (b) this.pemilik = b.id; } } if (q.diam > 30) { this.keluar(q.id); continue; }
      // jalan: paling cepat 3 m/dtk ke letak yang diminta, jadi tidak bisa berpindah seketika
      const dx = q.tujuan[0] - q.i.x, dz = q.tujuan[1] - q.i.z, l = Math.hypot(dx, dz), s = Math.min(1, 3 * dt / (l || 1)); q.i.x += dx * s; q.i.z += dz * s; q.kebal = Math.max(0, q.kebal - dt);
      if (q.ganti > 0) { q.ganti -= dt; if (q.ganti <= 0) { q.ganti = 0; q.kd.lepas(this.angin); q.hp = 100; q.kebal = 4; q.lahir++; } else continue; }
      q.kd.kunci = this.terkunci; q.kd.langkah(dt, this.angin, q.i, tinggi); if (q.tenang > 6) q.hp = Math.min(100, q.hp + 2 * dt); q.tenang += dt; const k = q.kd.k;
      if (this.adu(q.id)) { if (k.putus && !q.bangkit) { q.bangkit = 4; if (!q.dipotong) this.berita(`Benang ${q.nama} putus sendiri`, 'putus', null, q.id); q.dipotong = false; } if (k.tanah && !q.bangkit) q.bangkit = 3.5; if (q.bangkit > 0) { q.bangkit -= dt; if (q.bangkit <= 0) { if (k.putus || k.tanah) this.#segar(q, 30); q.bangkit = 0; } } }
    }
    if (this.fase === 'hitung') { this.sisa -= dt; if (this.sisa <= 0) { this.fase = 'main'; this.sisa = this.mode === 'bebas' ? 0 : this.mode === 'adu' ? LAMA : 120; this.kotor = true; } } else if (this.fase === 'main' && this.mode !== 'bebas') { this.sisa -= dt; if (this.sisa <= 0) this.#waktuHabis(); }
    if (this.fase !== 'hitung') this.#gesek(dt);
  }
  #waktuHabis() { if (this.mode === 'adu') return this.#selesai(); const [a, b] = this.laga.map(i => this.p.get(i)); if (a.poin !== b.poin) return this.#akhirLaga(a.poin > b.poin ? a.id : b.id); if (!this.tambah) { this.tambah = true; this.sisa = 45; this.berita('Seri, tambahan 45 detik'); return; } this.tambah = false; this.#akhirLaga(a.hp >= b.hp ? a.id : b.id); }
  // ---------- adu benang
  #gesek(dt) {
    const main = this.fase === 'main', L = [...this.p.values()].filter(q => (!main || this.mode !== 'turnamen' || this.tanding(q.id)) && !q.kd.k.putus && !q.kd.k.tanah && !q.ganti && !q.hilang); for (const q of this.p.values()) { q.luka = 0; q.lawan = null; q.F = [0, 0, 0]; }
    const ada = new Set; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], ka = a.kd.k, kb = b.kd.k, kunci = a.id + '|' + b.id; if (a.kebal > 0 || b.kebal > 0) continue; let c = terdekat(a.kd.pegangan, ka.p, b.kd.pegangan, kb.p); let K = this.kontak.get(kunci); if (!c) continue; ada.add(kunci);
      const dalam = c.s > .08 && c.s < .985 && c.t > .08 && c.t < .985, sisi = c.sisi; if (K?.kena && !dalam) c = jepit(c, a.kd.pegangan, ka.p, b.kd.pegangan, kb.p); const jarak = V.len(c.beda); if (!K) this.kontak.set(kunci, K = { sisi, kena: false, lama: 0, dalam: false });
      if (!K.kena) { if (dalam && (jarak < 1.2 || K.dalam && sisi !== K.sisi && jarak < 4)) { K.kena = true; K.lama = 0; if (!(K.dalam && sisi !== K.sisi)) K.sisi = sisi; } else { K.sisi = sisi; K.dalam = dalam; continue; } }
      if (!dalam) K.ujung = true; else if (K.ujung) { K.ujung = false; K.sisi = sisi; } // memutari ujung layangan, bukan menembus benang
      const tembus = dalam && sisi !== K.sisi; if (!tembus && jarak > 3.2) { K.kena = false; K.dalam = dalam; K.sisi = sisi; continue; } K.dalam = true; K.lama += dt;
      // benang terkait: titik temunya menyatu. Menembus ditahan penuh; menjauh ditahan pegas, jadi bisa lepas bila ditarik cukup kuat.
      const ma = ka.spek.massa + .19 * ka.spek.luas, mb = kb.spek.massa + .19 * kb.spek.luas, me = 1 / (c.s * c.s / ma + c.t * c.t / mb), rel = V.sub(V.mul(kb.v, c.t), V.mul(ka.v, c.s)); let F = tembus ? V.mul(V.add(V.mul(c.beda, 9), rel), me * 45) : V.add(V.mul(c.beda, 12), rel, .8); const Fm = tembus ? 260 : 30, Fl = V.len(F); if (Fl > Fm) F = V.mul(F, Fm / Fl);
      const Fa = V.mul(F, c.s / ma), Fb = V.mul(F, -c.t / mb); ka.v = V.add(ka.v, Fa, dt); kb.v = V.add(kb.v, Fb, dt); a.F = V.add(a.F, Fa); b.F = V.add(b.F, Fb); a.lawan = b.id; b.lawan = a.id; if (!this.adu(a.id) || !this.adu(b.id)) continue;
      // yang memotong: benang yang bergerak, cukup tegang, dan menyilang tajam. Benang yang ikut bergerak lebih tahan.
      const daya = q => { const k = q.kd.k, e = V.norm(V.sub(k.p, q.kd.pegangan)), vl = V.len(V.sub(k.v, V.mul(e, V.dot(k.v, e)))); return (Math.abs(q.kd.dL) + .16 * Math.min(vl, 8)) * clamp(k.T / (k.spek.nom * 1.25), .12, 1.25) * k.spek.tajam; }, da = daya(a), db = daya(b), sd = .45 + .55 * Math.min(1, c.sinus * 1.8), ats = c.beda[1] > 0 ? [.97, 1.04] : [1.04, .97];
      const luka = (dari, diri, kd) => (4 + 9 * Math.max(0, dari - .5 * diri)) * sd * (.6 + .6 * clamp(kd.T / (kd.spek.nom * 2.2), 0, 1)); const la = luka(db * ats[1], da * ats[0], ka), lb = luka(da * ats[0], db * ats[1], kb);
      a.hp -= la * dt; b.hp -= lb * dt; a.tenang = b.tenang = 0; a.luka += la; b.luka += lb; if (a.hp <= 0 && b.hp <= 0) a.hp > b.hp ? a.hp = 1 : b.hp = 1;
      for (const [k, m] of [[a, b], [b, a]]) if (k.hp <= 0) { k.hp = 0; k.kd.k.putus = true; k.dipotong = true; if (main) m.poin++; m.hp = Math.min(100, m.hp + 25); this.kontak.delete(kunci); this.berita(`${m.nama} memutus ${k.nama}`, 'potong', m.id, k.id); const target = this.mode === 'turnamen' ? 2 : TARGET; if (main && m.poin >= target) { if (this.mode === 'turnamen') { this.tambah = false; this.#akhirLaga(m.id); } else this.#selesai(); return; } break; }
    }
    for (const k of this.kontak.keys()) if (!ada.has(k)) this.kontak.delete(k);
  }
  // ---------- keadaan yang dikirim. foto: sering dan ringkas. info: saat berubah.
  foto() { const P = []; for (const q of this.p.values()) { const k = q.kd.k, K = this.kontak, f = (k.putus ? 1 : 0) | (k.tanah ? 2 : 0) | (q.ganti ? 4 : 0) | (q.kebal > 0 ? 8 : 0) | (q.lawan ? 16 : 0) | (q.hilang ? 32 : 0) | (this.tanding(q.id) ? 64 : 0) | (this.adu(q.id) ? 128 : 0) | (q.kd.kunci ? 256 : 0); P.push([q.slot, b2(q.i.x), b2(q.i.z), b3(q.kd.yaw), b2(q.pitch), b2(q.kd.hx), b2(q.kd.hy), q.kd.aksi, b2(q.jalan), b2(q.kd.fase), ...k.p.map(b2), ...k.v.map(b2), ...k.hidung.map(b3), b2(k.L), b2(k.T), Math.round(q.hp), Math.round(q.luka || 0), q.lawan ? this.p.get(q.lawan)?.slot ?? -1 : -1, f, q.lahir, Math.round(q.cap), b2(q.kd.dL), ...(q.F || [0, 0, 0]).map(b2)]); } return { e: this.epoch, n: ++this.n, t: b3(this.t), w: b3(this.angin.t), s: b2(this.sisa), p: P }; }
  info() { this.kotor = false; return { e: this.epoch, k: this.kode, f: this.fase, m: this.mode, a: this.jenisAngin, u: this.umum, o: this.pemilik, al: this.alasan(), p: [...this.p.values()].map(q => ({ id: q.id, sl: q.slot, n: q.nama, j: q.kd.k.jenis, g: q.kd.gul, s: q.siap, po: q.poin, h: q.hilang })), kb: this.kabar, l: this.laga, an: this.mode === 'turnamen' ? this.antre : [], bk: this.babak || 0, r: this.hasil }; }
  /** tuan rumah lama hilang: lanjutkan dari info dan foto terakhir */
  static pulih(info, foto, buang) { const r = new Ruang({ kode: info.k, mode: info.m, angin: info.a, umum: info.u, epoch: info.e + 1 }); r.angin.t = foto?.w ?? r.angin.t; r.t = foto?.t ?? 0; for (const a of info.p) { if (a.id === buang || r.masuk(a.id, a) !== 'ok') continue; const q = r.p.get(a.id); q.slot = a.sl; q.siap = a.s; q.poin = a.po; const f = foto?.p.find(b => b[0] === a.sl); if (f) { q.i.x = q.tujuan[0] = f[1]; q.i.z = q.tujuan[1] = f[2]; q.i.yaw = f[3]; q.kd.letak(f[1], f[2], f[3], tinggi); const k = q.kd.k; k.p = f.slice(10, 13); k.v = f.slice(13, 16); k.hidung = f.slice(16, 19); k.L = f[19]; k.T = k.Tr = f[20]; q.hp = f[21]; k.putus = !!(f[24] & 1); q.lahir = f[25]; if (f[24] & 4) q.ganti = 1; } q.kebal = 2; } r.pemilik = r.p.has(info.o) ? info.o : [...r.p.keys()][0]; r.kabar = [...info.kb]; r.nk = info.kb.at(-1)?.n ?? 0; r.fase = info.f === 'hitung' ? 'main' : info.f; r.sisa = info.f === 'hitung' ? LAMA : foto?.s ?? 0; r.hasil = info.r; r.laga = info.l?.every(a => r.p.has(a)) ? info.l : null; r.antre = (info.an || []).filter(a => r.p.has(a)); r.gugur = []; r.babak = info.bk; if (r.mode === 'turnamen' && r.fase === 'main' && !r.laga) { const s = (info.l || []).find(a => r.p.has(a)); if (s) r.antre.push(s); r.antre.length > 1 ? r.#lagaBaru() : r.#selesai(r.antre); } r.n = foto?.n ?? 0; r.kotor = true; return r; }
}
export { ULUR };
