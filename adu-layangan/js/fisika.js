// Fisika murni tanpa Three.js supaya bisa diuji di Node. Satuan SI. y = atas.
export const RHO = 1.2, G = 9.81;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const V = {
  add: (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};

// luas m2 dan massa kg: layangan jadi. rasio = bentang^2 / luas (makin besar makin efisien). serang = sudut serang yang dicari tali kama (rad).
// cd = hambatan rangka dan ekor. sirip = kecenderungan hidung menghadap aliran, ekor = penegak dari berat ekor. liar = kelabilan saat benang kendur.
// sisi = tahanan geser menyamping. setir = daya belok dari tangan. nom = tegangan wajar di angin sedang (N), putusN = kuat benang (N), tajam = penyeimbang adu benang hasil simulasi.
export const LAYANGAN = {
  wajik: { sisi: 0.7, nama: 'Wajik', ket: 'Klasik dan jinak. Cocok untuk mulai.', luas: 1.15, massa: .17, rasio: 1.6, serang: .27, cd: .09, sirip: 5.4, ekor: 2.5, liar: .5, setir: 4.2, redam: 3, goyang: 0.35, putusN: 95, nom: 20, tajam: 0.917 },
  wau: { sisi: 0.9, nama: 'Wau', ket: 'Sayap lebar berukir. Beloknya lebar dan tenang.', luas: 2.1, massa: .42, rasio: 1.8, serang: .3, cd: .13, sirip: 4.4, ekor: 3.2, liar: .15, setir: 3.5, redam: 2.6, goyang: 0.42, putusN: 165, nom: 46, tajam: 1 },
  bebean: { sisi: 0.9, nama: 'Bebean', ket: 'Bentuk ikan dari Bali. Berat, tarikannya kuat.', luas: 2.5, massa: .6, rasio: 1.4, serang: .36, cd: .15, sirip: 5, ekor: 3.4, liar: .1, setir: 3.7, redam: 2.8, goyang: 0.42, putusN: 190, nom: 55, tajam: 1.032 },
  janggan: { sisi: 1.1, nama: 'Janggan', ket: 'Berekor naga panjang. Lambat, anggun, perlu angin.', luas: 2.8, massa: .72, rasio: 1.5, serang: 0.32, cd: .2, sirip: 5.2, ekor: 4.8, liar: 0, setir: 3.9, redam: 3.4, goyang: 0.21, putusN: 215, nom: 60, tajam: 1.049 },
  delta: { sisi: 1.3, nama: 'Delta', ket: 'Sayap segitiga modern. Terbang tinggi, lincah.', luas: 1.5, massa: .2, rasio: 2.6, serang: .22, cd: .06, sirip: 4.2, ekor: 2.9, liar: .3, setir: 4.2, redam: 3.6, goyang: 0.35, putusN: 112, nom: 28, tajam: 0.92 },
};
// benang gelasan: tebal 0,6 mm, 0,25 g per meter, mulur 11% saat hampir putus
export const TALI = { tebal: .0006, massa: .00025, mulur: .11 };
/** koefisien gaya tegak lurus kain untuk pelat datar bersudut serang a: lekat di sudut kecil (Helmbold), lalu menjadi parasut di sudut besar */
export const koefNormal = (a, rasio) => { const s = Math.sin(a), c = Math.cos(a); return 2 * Math.PI * rasio / (2 + Math.sqrt(rasio * rasio + 4)) * s * Math.max(0, c) + 1.17 * s * Math.abs(s); };
export const GULUNGAN = {
  kaleng: { nama: 'Plastik', ket: 'Ringan dan sederhana.', kapasitas: 90, laju: 2.6 },
  kayu: { nama: 'Kayu', ket: 'Gelondong kayu dengan dua piringan.', kapasitas: 130, laju: 3.2 },
  tradisional: { nama: 'Bambu', ket: 'Bilah bambu, digulung dengan tangan.', kapasitas: 110, laju: 2.2 },
  modern: { nama: 'Reel', ket: 'Engkol logam. Paling cepat dan panjang.', kapasitas: 200, laju: 5.2 },
};
export const ANGIN = { lemah: 3.7, sedang: 5.6, kencang: 8.8 };

// derau halus yang bisa diulang
function derau(x, s) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), h = n => { const q = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return (q - Math.floor(q)) * 2 - 1; }; return h(i) * (1 - u) + h(i + 1) * u; }

export class Angin {
  constructor(jenis = 'sedang', arah = 0) { this.dasar = ANGIN[jenis]; this.arah0 = arah; this.t = 0; this.halus = this.dasar; this.laju = this.dasar; this.arah = arah; this.hembus = 0; }
  set(jenis) { this.dasar = ANGIN[jenis]; }
  langkah(dt) {
    const t = this.t += dt;
    const g = this.#ayun(t); this.hembus = Math.max(0, g - .25) * 1.5;
    this.halus += (this.dasar - this.halus) * Math.min(1, dt * 1.2); this.laju = this.halus * (1 + .2 * g + .45 * this.hembus); // murni fungsi waktu: sama di semua perangkat
    this.arah = this.arah0 + .32 * derau(t * .035, 3) + .1 * derau(t * .17, 4);
  }
  #ayun(t) { return derau(t * .13, 1) * .6 + derau(t * .31, 2) * .4; } // hembusan panjang
  // kecepatan angin di titik p: lebih pelan di dekat tanah, bergolak menurut ruang dan waktu
  di(p) {
    const h = Math.max(.6, p[1]), prof = Math.min(1.35, Math.pow(h / 10, .17)), t = this.t;
    const tb = this.dasar * (.05 + .1 / (1 + h * .08));
    const jauh = Math.sin(this.arah) * p[0] - Math.cos(this.arah) * p[2], g = this.#ayun(t - clamp(jauh / Math.max(2, this.halus), -12, 40)), kuat = this.halus * (1 + .2 * g + .675 * Math.max(0, g - .25)); // hembusan berjalan searah angin: terasa di tangan dulu, sampai di layangan beberapa detik kemudian
    const s = kuat * prof + tb * derau(t * .9 + p[0] * .05, 5), a = this.arah;
    const x = tb * derau(t * .8 + p[0] * .06, 6);
    // arah 0 = bertiup ke -z (menjauhi pemain)
    return [Math.sin(a) * s + Math.cos(a) * x, tb * .8 * derau(t * 1.1 + p[2] * .05, 7), -Math.cos(a) * s + Math.sin(a) * x];
  }
}

export class Layangan {
  constructor(jenis = 'wajik') { this.ganti(jenis); }
  ganti(jenis) { this.jenis = jenis; this.spek = LAYANGAN[jenis]; this.taruh([0, 26, -30], [0, 0, 0]); this.L = 40; }
  taruh(p, v) {
    this.p = p; this.v = v; this.hidung = [0, 1, 0]; this.N = [0, .32, -.95]; this.omega = 0; this.T = 0; this.Tr = 6; this.tegang = 1; this.jungkit = .2; this.vJungkit = 0;
    this.putus = false; this.tanah = false; this.beban = 0; this.miring = 0; this.kendur = 0; this.serang = .27;
  }
  /** tangan: posisi tangan; setir -1..1 (kanan = ke kanan menurut pemain); dL: laju ubah panjang benang (m/s) */
  langkah(dt, angin, tangan, vTangan, setir, dL, tanahDi = () => 0) {
    const n = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / n;
    for (let i = 0; i < n; i++) this.#sub(h, angin, tangan, vTangan, setir, dL, tanahDi);
  }
  #sub(dt, angin, tangan, vTangan, setir, dL, tanahDi) {
    const s = this.spek; let { p, v } = this;
    this.L = Math.max(3, this.L + dL * dt);
    const r = V.sub(p, tangan), jarak = V.len(r), e = V.mul(r, 1 / (jarak || 1));
    const W = angin.di(p), Va = V.sub(W, v), va = V.len(Va) || 1e-6, q = .5 * RHO * va * va;
    const ikat = this.putus ? 0 : clamp(this.tegang * 1.4, 0, 1);       // tali kama hanya mengatur sikap bila benang tegang
    const kaku = this.putus ? 0 : clamp(this.Tr / (s.nom * .6), 0, 1);  // rangka melengkung saat ditarik: makin tegang makin stabil

    // ---- arah hidung di bidang tegak lurus benang
    let hd = V.sub(this.hidung, V.mul(e, V.dot(this.hidung, e))); hd = V.len(hd) < 1e-4 ? [0, 1, 0] : V.norm(hd);
    const atas = V.norm(V.sub([0, 1, 0], V.mul(e, e[1]))), kanan = V.cross(e, atas), sp = V.cross(e, hd); // sp = arah putar ke kanan
    const sn = V.dot(hd, kanan), cs = V.dot(hd, atas); this.miring = Math.atan2(sn, cs);
    // 1. panah angin: hidung mencari arah datangnya aliran, termasuk aliran karena layangan sendiri bergerak
    const al = V.sub(V.mul(e, V.dot(Va, e)), Va), la = V.len(al) || 1e-6, ks = V.dot(al, sp) / la, kc = V.dot(al, hd) / la, qa = clamp(la * la / 25, 0, 2.5);
    // 2. berat ekor menarik bagian bawah ke bawah   3. tangan   4. golakan, jauh lebih terasa saat kendur
    const lurus = s.sirip * qa * (.25 + .75 * kaku - s.liar * (1 - kaku)) * (kc > 0 ? ks : Math.sign(ks || 1) * (1 + .35 * kc));
    const usik = s.goyang * (angin.dasar / 5.6) * (derau(angin.t * 1.3, 11) + .5 * derau(angin.t * 3.1, 12)) * (1 + 3 * (1 - kaku));
    const kuat = clamp(va / 5, 0, 1.8) * (this.putus ? .25 : 1);
    this.omega += (lurus - s.ekor * sn + (setir * s.setir * (.45 + .55 * ikat) + usik) * kuat - s.redam * (.35 + .65 * clamp(va / 6, 0, 1.6)) * this.omega) * dt;
    this.omega = clamp(this.omega, -6, 6); hd = V.norm(V.add(hd, sp, this.omega * dt)); this.hidung = hd;

    // ---- sikap angguk: tali kama mencari sudut serangnya sendiri seperti neraca, tidak dipaku ke arah benang.
    // rangka bambu melentur saat beban besar, sehingga sebagian angin terbuang dan tarikannya tidak meledak
    const a0 = Math.atan2(V.dot(Va, this.N), -V.dot(Va, V.norm(V.sub(hd, V.mul(this.N, V.dot(hd, this.N))))));
    const wn = clamp(1.5 * va, 2, 13); this.vJungkit += (wn * wn * clamp(a0 - s.serang / (1 + .5 * Math.max(0, this.Tr / s.nom - 1)), -.6, .6) - 1.3 * wn * this.vJungkit) * dt; this.jungkit += this.vJungkit * dt;
    if (this.jungkit > .85 || this.jungkit < -.35) { this.jungkit = clamp(this.jungkit, -.35, .85); this.vJungkit = 0; }
    const Ni = V.add(V.mul(e, Math.cos(this.jungkit)), hd, Math.sin(this.jungkit));
    const rebah = V.norm([.35 * Math.sin(angin.t * 2.3), 1, .35 * Math.cos(angin.t * 1.9)]);   // tanpa tegangan: melayang rebah seperti daun
    const tuju = V.norm(V.add(V.mul(Ni, ikat + .15 * !this.putus), rebah, 1 - ikat));
    this.N = V.norm(V.add(this.N, V.sub(tuju, this.N), Math.min(1, dt * (3 + 45 * ikat))));

    // ---- gaya udara, berat, dan beban benang
    const sa = clamp(V.dot(Va, this.N) / va, -1, 1), a = Math.asin(sa); this.serang = sa;
    let F = V.mul(this.N, q * s.luas * koefNormal(a, s.rasio) * (sa < 0 ? .55 : 1));           // angin dari belakang: kain kempis
    F = V.add(F, V.mul(Va, 1 / va), q * s.luas * s.cd);
    F = V.add(F, sp, .5 * RHO * va * s.luas * s.sisi * (.35 + .65 * kaku) * V.dot(Va, sp));     // sayap menyudut (dihedral) dan ekor menahan geseran menyamping; ini yang mencegah layangan berputar menukik terus
    F = V.add(F, [0, -s.massa * G, 0]);
    if (!this.putus) { // setengah berat benang dan setengah hambatan anginnya ditanggung layangan
      const We = V.sub(W, V.mul(e, V.dot(W, e))), wl = V.len(We); F = V.add(F, [0, -.5 * TALI.massa * this.L * G, 0]); F = V.add(F, We, .25 * RHO * 1.1 * TALI.tebal * this.L * wl);
    }
    // udara yang ikut terdorong membuat layangan terasa berat bila digerakkan searah muka kain, tetapi ringan saat meluncur menyamping
    const semu = .55 * RHO * s.luas * Math.sqrt(s.luas), D = V.len(r), u = e;
    // ---- benang: pegas mulur yang hanya bisa menarik
    let T = 0; if (!this.putus) { const L = this.L * (1 - this.lendut), x = D - L; if (x > 0) { const k = s.putusN / (TALI.mulur * L), vr = V.dot(V.sub(v, vTangan), u) - dL; T = Math.max(0, k * x + .5 * Math.sqrt(k * (s.massa + semu)) * vr); F = V.add(F, u, -T); } }
    let A = V.mul(F, 1 / s.massa); const an = V.dot(A, this.N); A = V.add(A, this.N, -an * semu / (s.massa + semu));
    v = V.add(v, A, dt); p = V.add(p, v, dt);
    this.Tr += (T - this.Tr) * Math.min(1, dt * 25); this.T = this.Tr;
    this.tegang += (clamp(this.T / 4, 0, 1) - this.tegang) * Math.min(1, dt * 9);
    this.kendur = this.tegang < .12 ? this.kendur + dt : 0;
    // benang putus bila beban melewati batas cukup lama
    const lebih = this.T / s.putusN; this.beban = clamp(this.beban + (lebih > 1 ? (lebih - .8) * 1.6 : -.5) * dt, 0, 1);
    if (this.beban >= 1) this.putus = true;

    // tanah
    const g = tanahDi(p[0], p[2]) + .25;
    if (p[1] <= g) { p = [p[0], g, p[2]]; if (v[1] < 0) v = [v[0], -v[1] * .1, v[2]]; const f = Math.exp(-6 * dt); v = [v[0] * f, v[1], v[2] * f]; this.tanah = true; this.omega *= f; }
    else if (p[1] > g + .4) this.tanah = false;
    const l = V.len(v); if (l > 45) v = V.mul(v, 45 / l);
    if (![...p, ...v].every(Number.isFinite)) { p = V.add(tangan, [0, 5, -10]); v = [0, 0, 0]; }
    this.p = p; this.v = v;
  }
/** pemendekan karena benang melengkung oleh angin dan beratnya sendiri (parabola): (wL/T)^2 / 24 */
  get lendut() { const w = .012, x = w * this.L / Math.max(.4, this.Tr); return Math.min(.03, x * x / 24); }
  /** setir yang membawa layangan ke selisih samping dx (m): miringkan secukupnya, lalu tahan. Dipakai bot dan uji. */
  setirKe(dx) { return clamp((clamp(dx * .32 - this.v[0] * .13, -1.5, 1.5) - this.miring) * 1.3 - this.omega * .22, -1, 1); }
  sudut(tangan) { const r = V.sub(this.p, tangan); return Math.atan2(r[1], Math.hypot(r[0], r[2])); }
  status() {
    if (this.putus) return ['Benang putus', 'bahaya']; if (this.tanah) return ['Di tanah', 'bahaya'];
    if (this.beban > .25 || this.T > this.spek.putusN * .85) return ['Terlalu tegang, ulur', 'bahaya'];
    if (Math.abs(this.miring) > 1.75 && this.v[1] < -1) return ['Menukik', 'awas'];
    if (this.tegang < .2) return ['Kendur, tarik', 'awas'];
    if (Math.abs(this.omega) > 1.3 || Math.abs(this.miring) > 1) return ['Berbelok', 'biasa'];
    if (this.v[1] > 1) return ['Naik', 'baik']; if (this.v[1] < -1) return ['Turun', 'awas'];
    return ['Stabil', 'baik'];
  }
}

/** Benang Verlet dengan kedua ujung terpaku. Panjang istirahat mengikuti benang yang diulur, jadi kendur = melengkung. */
export class Benang {
  constructor(n = 30) { this.n = n; this.x = new Float64Array(n * 3); this.o = new Float64Array(n * 3); this.a = [0, 0, 0]; this.b = [0, 0, 0]; this.sisa = 0; this.r = new Float64Array(n * 3); }
  luruskan(a, b) { for (let i = 0; i < this.n; i++) for (let k = 0; k < 3; k++) this.x[i * 3 + k] = this.o[i * 3 + k] = a[k] + (b[k] - a[k]) * i / (this.n - 1); this.r.set(this.x); this.a = [...a]; this.b = [...b]; }
  langkah(dt, a, b, L, angin, tanahDi = () => 0) {
    this.sisa = Math.min(.05, this.sisa + dt); const h = 1 / 120;
    // geser semua simpul mengikuti ujungnya dulu; ini yang mencegah getaran
    const { x, o, n } = this, da = V.sub(a, this.a), db = V.sub(b, this.b); this.a = [...a]; this.b = [...b];
    for (let i = 0; i < n; i++) { const f = i / (n - 1); for (let k = 0; k < 3; k++) { const d = da[k] * (1 - f) + db[k] * f; x[i * 3 + k] += d; o[i * 3 + k] += d; } }
    const jarak = V.len(V.sub(b, a)), ruas = Math.max(L, jarak * 1.00005) / (n - 1), w = angin.di(V.mul(V.add(a, b), .5)), wl = Math.min(V.len(w), 9), gw = wl * .55 * RHO * TALI.tebal / TALI.massa * .3; // hambatan angin pada benang tipis jauh melebihi beratnya (diperkecil .3 karena benang ikut hanyut), jadi benang kendur melendung searah angin, bukan menggantung lurus ke bawah
    while (this.sisa >= h) {
      this.sisa -= h;
      for (let i = 1; i < n - 1; i++) {
        const j = i * 3;
        for (let k = 0; k < 3; k++) { const v = (x[j + k] - o[j + k]) * .955; o[j + k] = x[j + k]; x[j + k] += v + ((k === 1 ? -G * .55 : 0) + w[k] * gw) * h * h; }
      }
      for (let it = 0; it < 24; it++) for (let s = 0; s < n - 1; s++) {
        const i = (it & 1 ? n - 2 - s : s) * 3, j = i + 3, dx = x[j] - x[i], dy = x[j + 1] - x[i + 1], dz = x[j + 2] - x[i + 2], d = Math.hypot(dx, dy, dz) || 1e-9;
        if (d <= ruas) continue; // benang tidak mendorong
        const A = i === 0 ? 0 : j === (n - 1) * 3 ? 1 : .5, c = (d - ruas) / d;
        x[i] += dx * c * A; x[i + 1] += dy * c * A; x[i + 2] += dz * c * A; x[j] -= dx * c * (1 - A); x[j + 1] -= dy * c * (1 - A); x[j + 2] -= dz * c * (1 - A);
      }
      for (let i = 1; i < n - 1; i++) { const g = tanahDi(x[i * 3], x[i * 3 + 2]) + .03; if (x[i * 3 + 1] < g) { x[i * 3 + 1] = g; o[i * 3] = x[i * 3]; o[i * 3 + 2] = x[i * 3 + 2]; } }
    }
    for (let k = 0; k < 3; k++) { x[k] = a[k]; x[(n - 1) * 3 + k] = b[k]; }
    const f = this.sisa / h; for (let i = 0; i < x.length; i++) this.r[i] = x[i] + (x[i] - o[i]) * f; for (let k = 0; k < 3; k++) { this.r[k] = a[k]; this.r[(n - 1) * 3 + k] = b[k]; } // titik gambar, dihaluskan antarlangkah
  }
}
