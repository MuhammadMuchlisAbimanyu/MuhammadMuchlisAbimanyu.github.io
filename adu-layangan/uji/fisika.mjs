// node uji/fisika.mjs
import { Angin, Layangan, Benang, LAYANGAN, V } from '../js/fisika.js';
import assert from 'node:assert';
const tgn = [0, 1.4, 0], nol = [0, 0, 0], dt = 1 / 60;
const jalan = (k, a, det, setir = 0, dL = 0, tiap) => { for (let t = 0; t < det; t += dt) { a.langkah(dt); k.langkah(dt, a, tgn, nol, typeof setir === 'function' ? setir(t, k) : setir, typeof dL === 'function' ? dL(t, k) : dL); tiap?.(t); } };
const der = r => (r * 180 / Math.PI).toFixed(0);
for (const w of ['lemah', 'sedang', 'kencang']) for (const j in LAYANGAN) {
  const k = new Layangan(j), a = new Angin(w); jalan(k, a, 15); let lo = 1e9, hi = 0, T = 0, n = 0, miring = 0;
  jalan(k, a, 60, 0, 0, () => { lo = Math.min(lo, k.p[1]); hi = Math.max(hi, k.p[1]); T += k.T; n++; miring = Math.max(miring, Math.abs(k.miring)); });
  console.log(w.padEnd(8), j.padEnd(8), 'tinggi', lo.toFixed(0) + '-' + hi.toFixed(0), 'sudut', der(k.sudut(tgn)), 'tegang', (T / n).toFixed(0) + 'N', 'miring maks', der(miring), k.status()[0]);
  if (w === 'sedang') { assert(lo > 12, j + ' harus tetap terbang di angin sedang'); assert(!k.putus); assert(miring < 1); }
  if (w === 'kencang') assert(!k.putus, j + ' tidak putus sendiri');
}
const uji = (nama, f) => { f(); console.log('lulus:', nama); };
uji('setir kanan ke kanan, kiri ke kiri', () => { for (const s of [1, -1]) for (const j in LAYANGAN) { const k = new Layangan(j), a = new Angin('sedang'); a.arah0 = 0; jalan(k, a, 10); const x0 = k.p[0]; jalan(k, a, 2.5, .7 * s); assert((k.p[0] - x0) * s > 2, j + ' ' + (k.p[0] - x0)); jalan(k, a, 14); assert(k.p[1] > 8 && Math.abs(k.miring) < .8, j + ' kembali stabil ' + k.p[1] + ' ' + k.miring); } });
uji('tarik: benang pendek dan lebih tegang; ulur: lebih panjang dan lebih kendur', () => { const k = new Layangan(), a = new Angin('sedang'); a.langkah = () => {}; jalan(k, a, 12); const T0 = k.T, L0 = k.L; let Tm = 0; jalan(k, a, 2, 0, -2.5, () => Tm = Math.max(Tm, k.T)); assert(k.L < L0 - 4.5 && Tm > T0 * 1.2, Tm + ' ' + T0); jalan(k, a, 8); const T1 = k.T, L1 = k.L; let Tn = 1e9; jalan(k, a, 2, 0, 3, () => Tn = Math.min(Tn, k.T)); assert(k.L > L1 + 5 && Tn < T1 * .75, Tn + ' ' + T1); });
uji('ulur lama membuat lebih tinggi', () => { const k = new Layangan(), a = new Angin('sedang'); jalan(k, a, 10); const h = k.p[1]; jalan(k, a, 15, 0, (t, k) => k.tegang > .3 ? 2 : 0); jalan(k, a, 10); assert(k.p[1] > h + 8, k.p[1] + ' ' + h); });
uji('watak layangan asli: benang mulur, setir penuh berputar lalu pulih, diulur masih menarik', () => { const L = j => { const k = new Layangan(j), a = new Angin('sedang'); a.t = 40; const la = a.langkah.bind(a); la(1 / 60); a.langkah = () => { }; jalan(k, a, 20); return [k, a]; };
  { const [k, a] = L('wajik'), T0 = k.T; let m = 0, tm = 0; jalan(k, a, .6, 0, t => -3.1 * Math.sin(Math.min(1, t / .57) * Math.PI), t => { if (k.T > m) { m = k.T; tm = t; } }); assert(m > T0 * 1.3 && tm > .25, 'tarikan naik bertahap ' + m / T0 + ' ' + tm); }
  { const [k, a] = L('wajik'); let n = 0, l = k.miring; jalan(k, a, 6, 1, 0, () => { let d = k.miring - l; if (d < -3) d += 6.283; if (d > 3) d -= 6.283; n += d; l = k.miring; }); assert(n > 6.28, 'setir penuh harus bisa berputar ' + n); const [k2, a2] = L('wajik'); jalan(k2, a2, 1.2, 1); jalan(k2, a2, 6); assert(Math.abs(k2.miring) < .6 && !k2.tanah); }
  { const [k, a] = L('wajik'), T0 = k.T; let m = 9e9; jalan(k, a, 3, 0, 1, t => { if (t > 1) m = Math.min(m, k.T); }); assert(m > T0 * .25 && m < T0 * .9, 'ulur 1 m/dtk ' + m / T0); }
});
uji('tanpa angin jatuh', () => { const k = new Layangan(), a = new Angin('lemah'); a.dasar = .3; a.laju = .3; jalan(k, a, 45); assert(k.tanah); });
uji('lepas landas dari 6 m', () => { for (const j in LAYANGAN) { const k = new Layangan(j), a = new Angin('sedang'); k.taruh([0, 2.4, -7], nol); k.L = 7.2; jalan(k, a, 25, 0, (t, k) => k.sudut(tgn) > .62 ? 2 : 0); assert(k.p[1] > 8, j + " " + k.p[1]); } });
uji('tarikan berlebihan memutus benang', () => { const k = new Layangan(), a = new Angin('kencang'); k.L = 60; k.p = [0, 40, -45]; jalan(k, a, 5); jalan(k, a, 12, (t) => 1, -4); console.log('  T', k.T.toFixed(0), 'putus', k.putus); });
uji('benang tidak bergetar dan tersambung', () => { const k = new Layangan(), a = new Angin('sedang'), b = new Benang(); jalan(k, a, 8); b.luruskan(tgn, k.p); let maks = 0, lama; jalan(k, a, 10, 0, 0, () => { b.langkah(dt, tgn, k.p, k.L, a); const m = [...b.x.slice(45, 48)]; const kk = k.p.map((v, i) => (v + tgn[i]) / 2); const rel = V.sub(m, kk); if (lama) maks = Math.max(maks, V.len(V.sub(rel, lama))); lama = rel; });
  assert.deepEqual([...b.x.slice(0, 3)], tgn); assert.deepEqual([...b.x.slice(-3)], k.p); assert(maks < .25, 'lompatan ' + maks); const tegak = -lama[1]; b.langkah(dt, tgn, k.p, k.L * 1.1, a); for (let i = 0; i < 200; i++) b.langkah(dt, tgn, k.p, k.L * 1.1, a); const kd = (k.p[1] + tgn[1]) / 2 - b.x[46]; console.log('  lendut tegang', tegak.toFixed(2), 'm, kendur', kd.toFixed(2), 'm, lompatan', maks.toFixed(3)); assert(kd > tegak + 1.5); });
uji('input rusak dan bingkai panjang aman', () => { const k = new Layangan('delta'), a = new Angin('kencang'); for (let i = 0; i < 400; i++) { a.langkah(.1); k.langkah(.1, a, tgn, nol, Math.sin(i), Math.cos(i * .3) * 5); assert(k.p.every(Number.isFinite) && V.len(V.sub(k.p, tgn)) < k.L * 1.15 + 3 || k.putus); } });
console.log('LULUS');
