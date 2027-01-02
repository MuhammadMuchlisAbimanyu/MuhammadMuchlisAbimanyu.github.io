// Gerak, penanda, dan geometri. Dipakai sama persis oleh ruang (penentu hasil) dan oleh tiap pemain (ramalan seketika). Tanpa Three.js.
import { BALOK, KUALI, TANJAKAN, LUAS, lantai, SENJATA } from './arena.js';
export const DT = 1 / 60, T = { tembak: 1, bidik: 2, lompat: 4, jongkok: 8, lari: 16, intipKi: 32, intipKa: 64, isi: 128, tepuk: 256, balon: 512, asap: 1024, satu: 2048, dua: 4096, bahuKi: 8192 };
export const JEJARI = .38, GRAV = 18, GBOLA = 5, LANGKAH_NAIK = .45, PANJAT = 1.75;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, redam = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), selisih = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
// hopper, pod, waktu isi, sebaran berdiri (rad), tambahan per tembakan, hentakan (rad), bunyi
export const ISI = {
  serbu: { pod: 4, tIsi: 1.9, sebar: .006, mekar: .0035, naik: .0105, samping: .004, udara: .45 },
  semprot: { pod: 4, tIsi: 1.7, sebar: .013, mekar: .0026, naik: .0062, samping: .005, udara: .35 },
  gayung: { pod: 4, tIsi: 2.3, sebar: .05, mekar: .012, naik: .04, samping: .008, udara: 2.2 },
  pipet: { pod: 4, tIsi: 2.3, sebar: .016, mekar: .02, naik: .034, samping: .004, udara: 2.5 },
  cubit: { pod: 99, tIsi: 1.25, sebar: .007, mekar: .006, naik: .014, samping: .004, udara: .5 },
};
export const UTAMA = ['serbu', 'semprot', 'gayung', 'pipet'];
export const acakDari = n => { let t = (n ^ 0x9E3779B9) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------------- geometri
const KOTAK = BALOK.map(([nama, x, z, w, d, h, al = 0]) => ({ nama, x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: al, y1: al + h }));
export { KOTAK };
/** sinar dari a ke b terhadap arena. Mengembalikan {t 0..1, n normal, k kotak} atau null */
export function sinar(ax, ay, az, bx, by, bz) {
  const dx = bx - ax, dy = by - ay, dz = bz - az; let T0 = 1, n = null, kk = null;
  for (const k of KOTAK) {
    let t0 = 0, t1 = T0, s = -1, g = 0, ok = true;
    for (let i = 0; i < 3; i++) { const o = i === 0 ? ax : i === 1 ? ay : az, d = i === 0 ? dx : i === 1 ? dy : dz, lo = i === 0 ? k.x0 : i === 1 ? k.y0 : k.z0, hi = i === 0 ? k.x1 : i === 1 ? k.y1 : k.z1; if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) { ok = false; break; } continue; } let p = (lo - o) / d, q = (hi - o) / d, a = -1; if (p > q) { const r = p; p = q; q = r; a = 1; } if (p > t0) { t0 = p; s = i; g = a; } if (q < t1) t1 = q; if (t0 > t1) { ok = false; break; } }
    if (ok && s >= 0 && t0 < T0) { T0 = t0; n = [0, 0, 0]; n[s] = g; kk = k; }
  }
  { // kuali
    const A = dx * dx + dz * dz, B = ax * dx + az * dz, C = ax * ax + az * az - KUALI.r ** 2, D = B * B - A * C; if (A > 1e-9 && D > 0) { const t = (-B - Math.sqrt(D)) / A, y = ay + dy * t; if (t > 0 && t < T0 && y > KUALI.alas && y < KUALI.alas + KUALI.tinggi) { T0 = t; n = [(ax + dx * t) / KUALI.r, 0, (az + dz * t) / KUALI.r]; kk = { nama: 'kuali' }; } }
  }
  if (dy < 0 && by < 0) { const t = ay / -dy; if (t >= 0 && t < T0) { T0 = t; n = [0, 1, 0]; kk = { nama: 'lantai', x0: -LUAS.x, x1: LUAS.x, z0: -LUAS.z, z1: LUAS.z, y0: -1, y1: 0 }; } }
  for (const [a, b, tz, l] of TANJAKAN) { // bidang miring: cari titik di bawah permukaannya
    const kemiringan = 2.2 / (b - a), f = (x, y) => y - clamp((x - a) * kemiringan, 0, 2.2), dalam = (x, z) => { const t = (x - a) / (b - a); return t >= 0 && t <= 1 && Math.abs(z - tz) < l / 2; }; const m = Math.ceil(Math.hypot(dx, dz) * T0 / .3) + 1; let lalu = 0; if (!((Math.min(ax, bx) > Math.max(a, b)) || Math.max(ax, bx) < Math.min(a, b) || Math.min(az, bz) > tz + l / 2 || Math.max(az, bz) < tz - l / 2)) for (let i = 1; i <= m; i++) { const t = T0 * i / m, x = ax + dx * t, z = az + dz * t; if (dalam(x, z) && f(x, ay + dy * t) < 0) { const q = Math.hypot(1, kemiringan); T0 = lerp(lalu, t, .5); n = dalam(ax + dx * lalu, az + dz * lalu) ? [-kemiringan / q, 1 / q, 0] : [0, 0, Math.sign(az - tz) || 1]; kk = { nama: 'tanjakan' }; break; } lalu = t; }
  }
  const s = LUAS; for (const [o, d, L, i] of [[ax, dx, s.x, 0], [az, dz, s.z, 2]]) if (Math.abs(o + d * T0) > L && Math.abs(d) > 1e-9) { const t = (Math.sign(d) * L - o) / d; if (t >= 0 && t < T0) { T0 = t; n = [0, 0, 0]; n[i] = -Math.sign(d); kk = { nama: 'jaring' }; } }
  return n ? { t: T0, n, k: kk } : null;
}
export const bebas = (a, b) => !sinar(a[0], a[1], a[2], b[0], b[1], b[2]);
/** tinggi pijakan di bawah kaki; hanya yang bisa dinaiki dari ketinggian y */
export function pijakan(x, z, y) { let g = lantai(x, z); if (g > y + LANGKAH_NAIK) g = 0; for (const k of KOTAK) if (k.y1 > g && k.y1 <= y + LANGKAH_NAIK && x > k.x0 - .16 && x < k.x1 + .16 && z > k.z0 - .16 && z < k.z1 + .16) g = k.y1; return g; }

// ---------------- titik badan: satu sumber untuk kotak kena, laras, kamera, dan gambar
export const TEGAK = { kepala: 1.42, rKepala: .3, badanA: .34, badanB: 1.02, rBadan: .32 };
export const kanan = yw => [Math.cos(yw), -Math.sin(yw)], arah = (yw, pt) => [-Math.sin(yw) * Math.cos(pt), Math.sin(pt), -Math.cos(yw) * Math.cos(pt)];
export const INTIP = .45;
export const kepala = p => { const [c, s] = kanan(p.yw), l = p.ln * INTIP; return [p.x + c * l, p.y + lerp(1.42, .78, p.jk), p.z + s * l]; };
export const badan = p => { const [c, s] = kanan(p.yw), l = p.ln * .24; return [[p.x, p.y + .34, p.z], [p.x + c * l, p.y + lerp(1.02, .5, p.jk), p.z + s * l]]; };
export const laras = (p, d) => { const [c, s] = kanan(p.yw), l = p.ln * INTIP + (p.bahu ? -.2 : .2), h = kepala(p); return [p.x + c * l + d[0] * .55, h[1] - lerp(.16, .05, p.jk) + d[1] * .55, p.z + s * l + d[2] * .55]; };

// ---------------- pemain
export const pemainBaru = () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yw: 0, pt: 0, jk: 0, ln: 0, bahu: 0, tanah: 1, coy: 0, lb: 0, lc: 0, lcJ: 0, lari: 0, sj: 0, isi: [30, 12], pod: 4, ud: 100, tI: 0, tT: 0, mk: 0, kt: 0, balon: 2, asap: 1, tL: 0, tP: 0, bl: 0, nT: 0 });
export const KUNCI = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'yw', 'pt', 'jk', 'ln', 'bahu', 'tanah', 'coy', 'lb', 'lc', 'lcJ', 'lari', 'sj', 'i0', 'i1', 'pod', 'ud', 'tI', 'tT', 'mk', 'kt', 'balon', 'asap', 'tL', 'tP', 'bl', 'nT'];
export const padatkan = p => KUNCI.map(k => { const v = k === 'i0' ? p.isi[0] : k === 'i1' ? p.isi[1] : p[k]; return Math.round(v * 10000) / 10000; });
export const uraikan = (p, a) => { KUNCI.forEach((k, i) => { if (k === 'i0') p.isi[0] = a[i]; else if (k === 'i1') p.isi[1] = a[i]; else p[k] = a[i]; }); return p; };
export const namaSenjata = p => p.sj ? 'cubit' : p.utama;
export const diMarkas = p => Math.abs(p.x) > 26.5;
/** i: {s nomor, mx, mz, yw, pt, b tombol, ay, ap arah laras}. kunci: belum boleh bergerak. kj: penerima kejadian (null saat mengulang ramalan) */
export function langkahPemain(p, i, kunci, kj) {
  const dt = DT, b = i.b, ada = t => (b & t) !== 0, baru = t => (b & t) !== 0 && !(p.bl & t); p.yw = i.yw; p.pt = clamp(i.pt, -1.35, 1.35); p.bahu = ada(T.bahuKi) ? 1 : 0;
  let mx = clamp(i.mx, -1, 1), mz = clamp(i.mz, -1, 1); const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; } if (kunci) mx = mz = 0;
  const w = namaSenjata(p), S = SENJATA[w], A = ISI[w];
  // ---- sikap
  const intip = (ada(T.intipKa) ? 1 : 0) - (ada(T.intipKi) ? 1 : 0), sibuk = ada(T.tembak) || ada(T.bidik) || p.tI > 0 || p.tL > 0;
  p.lari = ada(T.lari) && mz > .35 && !sibuk && !intip && !ada(T.jongkok) && p.jk < .5 ? 1 : 0;
  p.lcJ = Math.max(0, p.lcJ - dt); if (baru(T.jongkok) && p.tanah && Math.hypot(p.vx, p.vz) > 5.6 && p.lcJ <= 0 && !kunci) { p.lc = .7; p.lcJ = 1.6; const l = Math.hypot(p.vx, p.vz); p.vx *= 8.4 / l; p.vz *= 8.4 / l; kj?.('luncur'); }
  if (p.lc > 0) { p.lc -= dt; if (!ada(T.jongkok) || !p.tanah) p.lc = 0; }
  let mauJk = ada(T.jongkok) ? 1 : 0; if (!mauJk && p.jk > .1 && !bebas([p.x, p.y + .9, p.z], [p.x, p.y + 1.72, p.z])) mauJk = 1; p.jk = redam(p.jk, mauJk, 16, dt); if (Math.abs(p.jk - mauJk) < .004) p.jk = mauJk;
  // mengintip: kepala tidak boleh masuk ke tembok
  let tl = p.lari || p.lc > 0 ? 0 : intip; if (tl) { const [c, s] = kanan(p.yw), y = p.y + lerp(1.42, .78, p.jk), q = sinar(p.x, y, p.z, p.x + c * tl * (INTIP + .28), y, p.z + s * tl * (INTIP + .28)); if (q) tl *= clamp((q.t * (INTIP + .28) - .28) / INTIP, 0, 1); } p.ln = redam(p.ln, tl, 19, dt); if (Math.abs(p.ln) < .003) p.ln = 0;
  // ---- gerak mendatar
  const c = Math.cos(p.yw), s = Math.sin(p.yw), ux = mx * c - mz * s, uz = -mx * s - mz * c; let V = p.lari ? 6.8 : lerp(5, 2.7, p.jk); if (ada(T.bidik)) V *= .6; else if (ada(T.tembak)) V *= .88; if (mz < -.1) V *= .9; if (intip) V *= .6; V *= p.cepat ?? 1;
  if (p.lc > 0) { const r = Math.exp(-1.3 * dt); p.vx *= r; p.vz *= r; p.vx += ux * 4 * dt; p.vz += uz * 4 * dt; }
  else { const a = (p.tanah ? 58 : 16) * dt, dx = ux * V - p.vx, dz = uz * V - p.vz, d = Math.hypot(dx, dz), g = !p.tanah && ml < .1 ? a * .15 : a; if (d > 0) { const k = Math.min(1, g / d); p.vx += dx * k; p.vz += dz * k; } }
  // ---- lompat dan panjat, dengan ampunan kecil
  p.coy = p.tanah ? .09 : Math.max(0, p.coy - dt); p.lb = baru(T.lompat) ? .12 : Math.max(0, p.lb - dt);
  if (p.lb > 0 && p.coy > 0 && !kunci) { let vy = 6.2; if (ml > .2) { let top = 0; for (const k of KOTAK) { const px = p.x + ux * .75, pz = p.z + uz * .75; if (px > k.x0 - .1 && px < k.x1 + .1 && pz > k.z0 - .1 && pz < k.z1 + .1 && k.y1 - p.y > LANGKAH_NAIK && k.y1 - p.y <= PANJAT && k.y0 < p.y + .5) top = Math.max(top, k.y1 - p.y); } if (top) vy = Math.max(vy, Math.sqrt(2 * GRAV * (top + .14))); } p.vy = vy; p.tanah = 0; p.coy = p.lb = 0; p.lc = 0; kj?.('lompat'); }
  // ---- pindah dan tabrakan
  const ox = p.x, oz = p.z; p.x += p.vx * dt; if (lantai(p.x, p.z) > p.y + LANGKAH_NAIK) { p.x = ox; p.vx = 0; } p.z += p.vz * dt; if (lantai(p.x, p.z) > p.y + LANGKAH_NAIK) { p.z = oz; p.vz = 0; }
  for (let u = 0; u < 2; u++) for (const k of KOTAK) { if (k.y1 <= p.y + LANGKAH_NAIK || k.y0 >= p.y + 1.55) continue; const qx = clamp(p.x, k.x0, k.x1), qz = clamp(p.z, k.z0, k.z1); let dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz); if (d >= JEJARI) continue; if (d < 1e-6) { const e = [p.x - k.x0, k.x1 - p.x, p.z - k.z0, k.z1 - p.z], m = e.indexOf(Math.min(...e)); if (m === 0) p.x = k.x0 - JEJARI; else if (m === 1) p.x = k.x1 + JEJARI; else if (m === 2) p.z = k.z0 - JEJARI; else p.z = k.z1 + JEJARI; continue; } dx /= d; dz /= d; p.x = qx + dx * JEJARI; p.z = qz + dz * JEJARI; const v = p.vx * dx + p.vz * dz; if (v < 0) { p.vx -= v * dx; p.vz -= v * dz; } }
  if (p.y > KUALI.alas - 1.5 && p.y < KUALI.alas + KUALI.tinggi) { const d = Math.hypot(p.x, p.z), R = KUALI.r + JEJARI; if (d < R && p.y > KUALI.alas - LANGKAH_NAIK) { const q = d || 1; p.x = p.x / q * R; p.z = p.z / q * R; } }
  p.x = clamp(p.x, -LUAS.x + JEJARI, LUAS.x - JEJARI); p.z = clamp(p.z, -LUAS.z + JEJARI, LUAS.z - JEJARI);
  // ---- tegak lurus
  const g = pijakan(p.x, p.z, p.y); if (p.tanah && p.vy <= 0 && p.y - g < LANGKAH_NAIK) { p.y = g; p.vy = 0; } else { p.vy -= GRAV * dt; p.y += p.vy * dt; if (p.y <= g && p.vy <= 0) { if (!p.tanah && p.vy < -4) kj?.('darat', p.vy); p.y = g; p.vy = 0; p.tanah = 1; } else p.tanah = 0; }
  // ---- penanda
  p.tT = Math.max(ada(T.tembak) ? -dt : 0, p.tT - dt); p.tP = Math.max(0, p.tP - dt); p.mk = Math.max(0, p.mk - dt * (ada(T.tembak) ? .012 : .07)); p.kt = Math.max(0, p.kt - dt * (ada(T.tembak) && p.isi[p.sj] > 0 ? 0 : .8));
  if (diMarkas(p)) { p.ud = Math.min(100, p.ud + 60 * dt); if (!p.sj || p.pod < 4) p.pod = Math.max(p.pod, 4); }
  if ((baru(T.satu) && p.sj) || (baru(T.dua) && !p.sj)) { p.sj ^= 1; p.tT = Math.max(p.tT, .32); p.tI = 0; p.mk = 0; p.kt = 0; kj?.('ganti'); }
  if (p.tI > 0) { p.tI -= dt; if (p.tI <= 0) { p.tI = 0; p.isi[p.sj] = S.isi; p.kt = 0; if (!p.sj) p.pod--; kj?.('terisi'); } }
  const perlu = p.isi[p.sj] < S.isi && (p.sj || p.pod > 0); if (!p.tI && perlu && p.tT <= 0 && (baru(T.isi) || p.isi[p.sj] === 0)) { p.tI = A.tIsi; kj?.('isi', A.tIsi); } else if (baru(T.isi) && p.kt > .3) p.kt = Math.min(p.kt, .3);
  if (p.tL > 0) p.tL -= dt; if (!kunci && p.tL <= 0) for (const [t, n] of [[T.balon, 'balon'], [T.asap, 'asap']]) if (baru(t) && p[n] > 0) { p[n]--; p.tL = .5; p.tI = 0; kj?.('lempar', n, arah(i.ay, i.ap)); break; }
  if (baru(T.tepuk) && p.tP <= 0 && !kunci) { p.tP = .75; p.tI = 0; kj?.('tepuk'); }
  if (ada(T.tembak) && !kunci && p.tT <= 0 && !p.tI && p.tL <= 0 && p.tP < .35 && p.isi[p.sj] > 0) {
    p.isi[p.sj]--; p.tT += 1 / S.d; p.ud = Math.max(0, p.ud - A.udara); p.nT = (p.nT + 1) % 60000; p.kt = Math.min(1.25, p.kt + (w === 'serbu' ? .05 : w === 'semprot' ? .036 : 0)); p.kebal = 0;
    const sb = sebaran(p, w, b); p.mk = Math.min(.05, p.mk + A.mekar); if (kj) { const d = arah(i.ay, i.ap); kj('tembak', w, laras(p, d), i.ay, i.ap, sb, p.nT, p.ud < 15 ? .7 : 1); }
  }
  p.bl = b;
}
export const sebaran = (p, w, b) => { const A = ISI[w], bd = (b & T.bidik) !== 0, v = Math.hypot(p.vx, p.vz); let s = A.sebar * (1 - .35 * p.jk) + p.mk + (w === 'gayung' ? 0 : v * .0021) + (p.tanah ? 0 : .03); if (bd) s *= w === 'pipet' ? .04 : w === 'gayung' ? .7 : .35; return s * (p.kt > 1 ? 2.6 : 1); };
/** arah butir ke-k dari satu tembakan; sama di semua perangkat karena memakai nomor tembakan */
export const butir = (ay, ap, sb, n, slot, k = 0) => { const q = (n * 131 + slot * 7919 + k * 977) | 0, r = Math.sqrt(acakDari(q)) * sb, a = acakDari(q + 5) * 6.2832; return arah(ay + Math.cos(a) * r / Math.max(.3, Math.cos(ap)), ap + Math.sin(a) * r); };
