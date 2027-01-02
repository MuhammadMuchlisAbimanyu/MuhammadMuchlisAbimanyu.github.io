// Arena "Pabrik Ciprat". Satuan meter. x = arah antar markas (Jingga di x negatif, Toska di x positif), z = lebar, y = tinggi.
// Hanya separuh yang ditulis; separuh lain adalah putaran 180 derajat (x,z) -> (-x,-z), jadi kedua tim persis setara.
export const LUAS = { x: 34, z: 22 };
// [nama, x, z, panjang x, panjang z, tinggi, alas (bawaan 0)]
const SEPARUH = [
  ['dinding', -25, 0, 1, 18, 3.4],            // tembok markas: pintu keluar di kiri dan kanannya
  ['dinding', -25, 18.5, 1, 7, 3.4], ['dinding', -25, -18.5, 1, 7, 3.4],
  ['rendah', -28, 11, 1.2, 2.6, 1.1], ['rendah', -28, -11, 1.2, 2.6, 1.1],
  ['peti', -21.5, -8.6, 2.4, 3.4, 2.6], ['peti', -21.8, 7, 2.4, 2.4, 2.6], // memotong garis tembak panjang dari pintu markas
  // jalur tengah: kuali
  ['rendah', -19.5, 1.5, 1.4, 4.2, 1.1], ['peti', -15.5, -4.5, 2, 2, 2], ['rendah', -13.5, 4.6, 3, 1.2, 1.1], ['drum', -11.2, -2.6, 1.3, 1.3, 1.3],
  // jalur kiri tim sendiri (z positif): lorong kontainer, jarak dekat
  ['kontainer', -17, 11, 6.4, 2.6, 2.7], ['kontainer', -18.5, 18, 2.6, 6.4, 2.7], ['kontainer', -8, 15.6, 2.6, 6.4, 2.7], ['peti', -12.6, 19.8, 1.6, 1.6, 1.6], ['rendah', -12.4, 15, 1.2, 2.6, 1.1], ['kontainer', -3.6, 10, 6.4, 2.6, 2.7], ['rendah', -2.6, 19, 2.8, 1.2, 1.1],
  // jalur kanan tim sendiri (z negatif): halaman balon, jarak jauh
  ['balon', -19.5, -14.5, 2.4, 2.4, 1.6], ['balon', -13.5, -18.4, 2.6, 4.2, 2.2], ['rendah', -11.5, -12.5, 3, 1.2, 1.1],
];
const putar = b => { const c = [...b]; c[1] = -b[1]; c[2] = -b[2]; return c; };
export const PANGGUNG = ['panggung', 0, 0, 11, 8, 2.2], KUALI = { r: 2.3, tinggi: 2.6, alas: 2.2 };
// [x rendah, x tinggi, z, lebar]: tanjakan dari lantai ke panggung
export const TANJAKAN = [[-10.2, -5.5, 1.6, 2.8], [10.2, 5.5, -1.6, 2.8]];
export const PAGAR = [['pagar', -2.6, 3.8, 3.4, .3, 1, 2.2], ['pagar', 2.6, -3.8, 3.4, .3, 1, 2.2]];
export const BALOK = [...SEPARUH, ...SEPARUH.map(putar), PANGGUNG, ...PAGAR];
export const MUNCUL = { jingga: [-6, -3.6, -1.2, 1.2, 3.6, 6].map(z => [-30.5, z]), toska: [-6, -3.6, -1.2, 1.2, 3.6, 6].map(z => [30.5, z]) };
export const TITIK_EMBER = [[0, 14.2], [0, 3.2, 2.2], [0, -14.2]];
/** tinggi lantai yang bisa dipijak di (x,z) tanpa memanjat */
export const lantai = (x, z) => { for (const [a, b, tz, l] of TANJAKAN) { const t = (x - a) / (b - a); if (t >= 0 && t <= 1 && Math.abs(z - tz) < l / 2) return t * 2.2; } const P = PANGGUNG; return Math.abs(x) < P[3] / 2 && Math.abs(z) < P[4] / 2 ? 2.2 : 0; };
/** senjata: kerusakan badan, tembakan per detik, isi, jarak penuh dan jarak lemah (m), kerusakan di jarak lemah, laju bola (m/dtk) */
export const SENJATA = {
  serbu: { nama: 'Serbu', r: 18, d: 8, isi: 30, dekat: 28, jauh: 50, lemah: 13, laju: 110, kepala: 1.5 },
  semprot: { nama: 'Semprot', r: 13, d: 14, isi: 36, dekat: 11, jauh: 24, lemah: 7, laju: 85, kepala: 1.3 },
  gayung: { nama: 'Gayung', r: 10, butir: 9, d: 1.15, isi: 6, dekat: 5, jauh: 13, lemah: 3, laju: 70, kepala: 1.2 },
  pipet: { nama: 'Pipet', r: 78, d: .75, isi: 5, dekat: 99, jauh: 99, lemah: 78, laju: 190, kepala: 1.9 },
  cubit: { nama: 'Cubit', r: 23, d: 5, isi: 12, dekat: 18, jauh: 35, lemah: 15, laju: 100, kepala: 1.5 },
};
