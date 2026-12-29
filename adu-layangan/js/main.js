import { T, clamp, redam, halus, lerp } from './bantu.js';
import { muatSemua } from './muat.js';
import { buatDunia, tinggi, MATAHARI } from './dunia.js';
import { Angin, Layangan, Benang, LAYANGAN, GULUNGAN, V } from './fisika.js';
import { Kendali, LANGKAH, DIAM, TARIK, ULUR, GULUNG } from './kendali.js';
import { Pita, LILIT, dekat, lilitkan } from './pita.js';
import { Rekan, Batang, WARNA } from './pemain.js';
import { Mabar } from './jaringan.js';
import { buatLayangan, selaras } from './layangan.js';
import { SepasangTangan } from './tangan.js';
import { Suara } from './suara.js';
import { UI, simpanan } from './ui.js';
const V3 = T.Vector3, S = simpanan(), sentuh = matchMedia('(pointer:coarse)').matches, kecil = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KW = { ringan: 0, sedang: 1, tinggi: 2 }[S.grafis ??= sentuh ? 'ringan' : 'sedang'];
let ui, renderer;
const gagal = p => { document.getElementById('muat').classList.add('gagal'); document.getElementById('muatTeks').textContent = p; };
try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); } catch { gagal('Browser ini tidak mendukung grafis 3D (WebGL 2). Coba Chrome, Edge, atau Firefox terbaru.'); throw new Error('webgl'); }
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.autoClear = false; renderer.info.autoReset = false;
document.getElementById('panggung').append(renderer.domElement);
renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); gagal('Grafis terhenti. Muat ulang halaman untuk melanjutkan.'); document.getElementById('muat').hidden = false; });

const kam = new T.PerspectiveCamera(66, 1, .05, 1700), scene = new T.Scene();
const G = window.__layangan = { mode: 'menu', x: 0, z: 0, yaw: 0, pitch: .5, vx: 0, vz: 0, hx: 0, hy: 0, tombol: {}, laju: 1, jenis: S.layangan, gulungan: S.gulungan, zoom: 0, ganti: null, langkahKaki: 0, jalan: 0, tBebas: 0, akum: 0, net: null, ukuran: 1, siap: false, fps: 60 };
const angin = G.angin = new Angin(S.angin), kd = G.kd = new Kendali(G.jenis, G.gulungan), k = G.k = kd.k, tali = G.tali = new Benang(32), suara = G.suara = new Suara(S.volume, S.volAngin);
let D, tangan, model, pita, batang, kilat, tex, warga = [], tPrev = 0, tGame = 0; const depan = new V3(), rekan = G.rekan = new Map, tampak = G.tampak = Object.create(k), lalu = { p: [...k.p], N: [...k.N], h: [...k.hidung] };

const HD = { cahaya: null };
async function mulaiMuat() {
  const lapor = (t, f) => { document.getElementById('muatTeks').textContent = t; document.getElementById('muatIsi').style.transform = `scaleX(${f})`; };
  tex = await muatSemua(renderer, lapor); D = await buatDunia(scene, renderer, tex, KW, lapor); lapor('Menyiapkan tangan dan layangan', .82); await new Promise(r => setTimeout(r));
  tangan = G.tangan = new SepasangTangan(tex); tangan.scene.environment = D.env; tangan.scene.environmentIntensity = .85; tangan.gantiGulungan(G.gulungan);
  const l = HD.cahaya = new T.DirectionalLight(0xffeed0, 4); l.castShadow = true; Object.assign(l.shadow.camera, { left: -.62, right: .62, top: .62, bottom: -.62, near: .1, far: 4 }); l.shadow.mapSize.setScalar([512, 1024, 2048][KW]); l.shadow.bias = -.0006; l.shadow.normalBias = .0025; l.shadow.radius = 2; tangan.scene.add(l, l.target);
  pita = G.pita = new Pita(tali.n + 4 + LILIT, 8); batang = new Batang(scene); scene.add(pita.mesh); kilat = percik(); scene.add(kilat); pasangLayangan(G.jenis); awal();
  // layangan warga di kejauhan, memakai fisika yang sama
  for (const [j, x, z, L, s] of [['delta', -78, -62, 46, 1], ['wajik', -22, -128, 52, 2], ['bebean', 84, -70, 58, 3]].slice(0, KW ? 3 : 2)) { const f = new Layangan(j), m = buatLayangan(j, tex); f.L = L; f.taruh([x, L * .7, z - L * .6], [0, 0, 0]); scene.add(m.grup, ...m.ekor.map(e => e.mesh)); warga.push({ f, m, a: [x, 1.4, z], s }); }
  lapor('Merapikan cahaya', .92); await new Promise(r => setTimeout(r)); ukur(); for (let i = 0; i < 480; i++) { angin.langkah(LANGKAH); simulasi(LANGKAH, true); } catat(); haluskan(1); tampilkan(1 / 60); await renderer.compileAsync(scene, kam).catch(() => { }); gambar();
  lapor('Siap', 1); G.siap = true; ui.siap(); requestAnimationFrame(t => { tPrev = t; putar(t); });
}
function pasangLayangan(j) { if (model) { scene.remove(model.grup, ...model.ekor.map(e => e.mesh)); model.grup.traverse(o => o.geometry?.dispose()); model.ekor.forEach(e => e.g.dispose()); } model = G.model = buatLayangan(j, tex); scene.add(model.grup, ...model.ekor.map(e => e.mesh)); }
const catat = () => { lalu.p = k.p; lalu.N = k.N; lalu.h = k.hidung; }, haluskan = f => { const L = (a, b) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * f); const j = V.len(V.sub(k.p, lalu.p)) > 3; tampak.p = j ? k.p : L(lalu.p, k.p); tampak.N = V.norm(L(lalu.N, k.N)); tampak.hidung = V.norm(L(lalu.h, k.hidung)); };
const lompat = () => { catat(); haluskan(1); tali.luruskan(kd.pegangan, k.p); if (model) model.siap = false; };
function percik() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, '#ffe9a0'); r.addColorStop(1, '#ffb02000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false })); s.visible = false; s.renderOrder = 7; return s; }
function awal() { kd.jenis(G.jenis); kd.gul = G.gulungan; kd.letak(G.x, G.z, G.yaw, tinggi); kd.diLangit(angin, 38); lompat(); }
/** Mengganti atau menerbangkan ulang: tangan turun, layangan baru diangkat, lalu dilepas */
function gantiLayangan(j = G.jenis) { if (G.ganti || !Object.hasOwn(LAYANGAN, j)) return; const n = G.net; if (n) { if (n.tanding) { ui.pesan('Tidak bisa mengganti saat bertanding.'); return; } n.m.perintah({ t: 'ganti', j }); } G.ganti = { t: 0, j, tukar: false, lepas: false }; ui.tutup(); }
function gantiGulungan(j) { if (!Object.hasOwn(GULUNGAN, j) || j === G.gulungan) return; if (G.net?.tanding) { ui.pesan('Tidak bisa mengganti saat bertanding.'); return; } G.gulungan = S.gulungan = j; S.simpan(); G.net?.m.perintah({ t: 'gul', g: j }); G.tukarG = { t: 0, j, sudah: false }; }

const T0 = [0, 0, 0];
function masukan(dt) { // tetikus, tuts, dan sentuh sudah dikumpulkan ui.js ke G
  const b = G.tombol, gx = ui.ambil(), main = G.mode === 'main', sens = .0011 * S.sensitif * (1 - .55 * G.zoom);
  if (main) {
    const lihat = b.lihat || G.ganti; if (Math.abs(gx.dx) + Math.abs(gx.dy) < 1.01) gx.dx = gx.dy = 0; if (gx.jx !== null && Math.hypot(gx.jx, gx.jy) < .08) gx.jx = gx.jy = 0; if (gx.dx || gx.dy) { const f = lihat ? 1.9 : .62; G.yaw -= gx.dx * sens * f; G.pitch -= gx.dy * sens * f * (S.balik ? -1 : 1); if (lihat) G.tBebas = 2.5; else if (gx.dx || gx.dy) { G.hx += gx.dx * .0034 * S.sensitif; G.hy -= gx.dy * .0034 * S.sensitif; } }
    if (gx.lx || gx.ly) { G.yaw -= gx.lx * sens * 3; G.pitch -= gx.ly * sens * 3; G.tBebas = 2.5; }
    if (gx.jx !== null) { G.hx = redam(G.hx, gx.jx, 12, dt); G.hy = redam(G.hy, gx.jy, 12, dt); } else { const p = lihat ? 5 : .55; G.hx = redam(G.hx, 0, p, dt); G.hy = redam(G.hy, 0, p, dt); }
    const ar = (b.kanan ? 1 : 0) - (b.kiri ? 1 : 0); if (ar) G.hx = redam(G.hx, ar, 5, dt);
  } else { G.hx = redam(G.hx, Math.sin(tGame * .5) * .35, 2, dt); G.hy = redam(G.hy, 0, 2, dt); }
  G.hx = clamp(G.hx, -1, 1); G.hy = clamp(G.hy, -1, 1); G.pitch = clamp(G.pitch, -1.15, 1.42); G.tBebas -= dt;
  // bantuan pandangan: hanya menggeser pelan bila layangan hampir keluar layar, dan berhenti selama pemain melihat bebas
  if ((S.bantu || !main) && G.tBebas <= 0 && !k.putus && !G.ganti && !k.tanah) { const r = V.sub(tampak.p, [G.x, tinggi(G.x, G.z) + 1.6, G.z]), y = Math.atan2(-r[0], -r[2]), p = Math.atan2(r[1], Math.hypot(r[0], r[2])); let dy = y - G.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const zm = 1 - G.zoom * .95, dp = p - (kam.aspect < 1 ? .14 : .3) * zm - G.pitch, ly = .3 * Math.min(1, kam.aspect) * zm, lp = .12 * zm, e = (v, l) => Math.sign(v) * Math.max(0, Math.abs(v) - l); G.yaw += e(dy, ly) * (1 - Math.exp(-(1.6 + 3 * G.zoom) * dt)) * (p > 1.25 ? .3 : 1); G.pitch += e(dp, lp) * (1 - Math.exp(-(1.6 + 3 * G.zoom) * dt)); }
  // berjalan
  const diam = G.net?.kunci; if (diam && main && (b.w || b.a || b.s || b.d || gx.wx || gx.wy) && !(G.tDiam > tGame)) { G.tDiam = tGame + 6; ui.pesan('Posisi dikunci selama bertanding supaya adil.', 2); } if (diam) { b.w = b.a = b.s = b.d = false; gx.wx = gx.wy = 0; }
  let fx = main ? (b.d ? 1 : 0) - (b.a ? 1 : 0) + gx.wx : 0, fz = main ? (b.w ? 1 : 0) - (b.s ? 1 : 0) + gx.wy : 0; const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; } const s = Math.sin(G.yaw), c = Math.cos(G.yaw), v = 2.3; G.vx = redam(G.vx, (fx * c - fz * s) * v, 7, dt); G.vz = redam(G.vz, (-fx * s - fz * c) * v, 7, dt); let nx = clamp(G.x + G.vx * dt, -31, 43), nz = clamp(G.z + G.vz * dt, -64, 42);
  for (const [hx, hz, r] of D.halang) { const dx = nx - hx, dz = nz - hz, q = Math.hypot(dx, dz), R = r + .35; if (q < R) { nx = hx + dx / (q || 1) * R; nz = hz + dz / (q || 1) * R; } } G.x = nx; G.z = nz; const lj = Math.hypot(G.vx, G.vz); G.jalan = redam(G.jalan, clamp(lj / 2, 0, 1), 8, dt); const lama = Math.floor(G.langkahKaki); G.langkahKaki += lj * dt / .72; if (Math.floor(G.langkahKaki) !== lama && lj > .5) suara.kaki(Math.hypot(G.x, G.z - 1) < 3);
  G.zoom = redam(G.zoom, b.zoom && main ? 1 : 0, 7, dt);
}
function simulasi(dt, sunyi) { // satu langkah tetap
  const b = G.tombol, main = G.mode === 'main', bisa = main && !G.ganti && !k.putus && !G.tukarG && !ui.buka, aksi = !bisa ? DIAM : b.tarik ? TARIK : b.ulur ? ULUR : b.gulung ? GULUNG : DIAM; G.aksi = { tarik: aksi === TARIK, ulur: aksi === ULUR, gl: aksi === GULUNG }; const i = { x: G.x, z: G.z, yaw: G.yaw, hx: G.hx, hy: G.hy, aksi, laju: G.laju };
  if (!G.ganti || G.ganti.lepas) { kd.langkah(dt, angin, i, tinggi); if (kd.habis && main) ui.pesan('Benang habis. Ganti gulungan yang lebih panjang.'); if (G.net) { k.beban = Math.min(k.beban, .9); if (G.net.F) k.v = V.add(k.v, G.net.F, dt); const u = G.net.utang; if (u) { const f = 1 - Math.exp(-4 * dt); for (let n = 0; n < 3; n++) { k.p[n] += u.p[n] * f; k.v[n] += u.v[n] * f; u.p[n] *= 1 - f; u.v[n] *= 1 - f; } k.L += u.L * f; u.L *= 1 - f; } } } else { kd.x = G.x; kd.z = G.z; kd.yaw = G.yaw; }
  if (k.putus && !G.sudahPutus) { G.sudahPutus = true; if (!sunyi) { suara.putus(); navigator.vibrate?.(180); if (main && !G.net?.tanding) ui.pesan(sentuh ? 'Benang putus. Ketuk Terbangkan.' : 'Benang putus. Tekan F untuk menerbangkan yang baru.', 6); } } if (!k.putus) G.sudahPutus = false;
  if (!G.net) for (const w of warga) { w.f.langkah(dt, angin, w.a, T0, Math.sin(angin.t * .23 + w.s * 2) * .45, 0, tinggi); if (w.f.tanah || w.f.putus) w.f.taruh([w.a[0], w.f.L * .75, w.a[2] - w.f.L * .55], [0, 0, 0]); }
}
/** satu bingkai: masukan sekali, fisika beberapa langkah tetap, lalu gambar di antara dua langkah */
function maju(dt) { tGame += dt; masukan(dt); jaringanMaju(dt); G.akum = Math.min(G.akum + dt, .12); while (G.akum >= LANGKAH) { G.akum -= LANGKAH; catat(); angin.langkah(LANGKAH); simulasi(LANGKAH); } haluskan(G.akum / LANGKAH); tampilkan(dt); }
// ---------- bermain bersama
function mulaiMabar(opsi) { tutupMabar(); const m = new Mabar({ nama: S.nama || 'Anda', kit: () => ({ j: G.jenis, g: G.gulungan }), onInfo: i => infoRuang(i), onKabar: a => ui.kabar(a, G), onTutup: p => { tutupMabar(true); ui.putusRuang(p); } }); G.net = { m, utang: null, sejarah: [], hp: 100, luka: 0, lawan: -1, lahir: null, fotoLalu: null }; for (const w of warga) { w.m.grup.visible = false; w.m.ekor.forEach(e => e.mesh.visible = false); } const p = opsi.kode ? m.gabung(opsi.kode) : m.buat(opsi); p.catch(() => { if (G.net?.m === m) { tutupMabar(true); ui.putusRuang('Tidak bisa tersambung. Periksa internet Anda.'); } }); return m; }
function tutupMabar(diam) { const n = G.net; if (!n) return; if (!diam) n.m.tutup(); G.net = null; kd.kunci = false; tampilan.clear(); kaitan.clear(); for (const r of rekan.values()) r.buang(); rekan.clear(); kilat.visible = false; for (const w of warga) { w.m.grup.visible = true; w.m.ekor.forEach(e => e.mesh.visible = true); } }
function infoRuang(i) { const n = G.net; if (!n) return; for (const a of i.p) { if (a.id === n.m.id) continue; const r = rekan.get(a.sl); r ? r.perbarui(a) : rekan.set(a.sl, new Rekan(scene, tex, a)); } for (const [s, r] of rekan) if (!i.p.some(a => a.sl === s && a.id !== n.m.id)) { r.buang(); rekan.delete(s); } ui.ruang(i, G); }
function jaringanMaju(dt) {
  const n = G.net; if (!n) return; const m = n.m; m.langkah([G.x, G.z, G.yaw, G.pitch, G.hx, G.hy, G.aksi?.tarik ? 1 : G.aksi?.ulur ? 2 : G.aksi?.gl ? 3 : 0, G.laju, G.jalan]); const f = m.baru; if (!f || m.slot === undefined) return; const j = m.jam, a = f.p.find(q => q[0] === m.slot); if (!a) return;
  const at = f.w + (j - f.t), da = at - angin.t; if (Math.abs(da) > .6) { angin.t = at; } else angin.t += da * Math.min(1, dt * 1.5); if (m.info && S.angin && angin.dasar !== undefined) angin.set(m.info.a);
  n.hp = a[21]; n.luka = a[22]; n.lawan = a[23]; n.F = a[23] >= 0 ? a.slice(28, 31) : null; n.adu = !!(a[24] & 128); n.kunci = kd.kunci = !!(a[24] & 256); if (n.kunci) { if (Math.hypot(G.x - a[1], G.z - a[2]) > .01) { G.x = a[1]; G.z = a[2]; } } ui.rusak(n, tampilan, G, kam); n.tanding = !!(a[24] & 64); n.kebal = !!(a[24] & 8); n.fase = m.info?.f; n.sisa = f.s;
  if (f === n.fotoLalu) return; n.fotoLalu = f; const sp = a.slice(10, 13), sv = a.slice(13, 16), putus = !!(a[24] & 1);
  if (n.lahir === null) { n.lahir = a[25]; G.x = a[1]; G.z = a[2]; kd.letak(G.x, G.z, G.yaw, tinggi); k.taruh(sp, sv); k.hidung = a.slice(16, 19); k.L = a[19]; lompat(); return; }
  if (a[25] !== n.lahir) { n.lahir = a[25]; n.utang = null; if (!G.ganti) { k.taruh(sp, sv); k.hidung = a.slice(16, 19); k.L = a[19]; lompat(); } return; } if (G.ganti || a[24] & 4) { n.utang = null; return; }
  if (putus && !k.putus) k.putus = true; const H = n.sejarah; H.push({ j, p: [...k.p], v: [...k.v], L: k.L }); while (H.length > 90) H.shift(); let h = H[0]; for (const q of H) if (Math.abs(q.j - f.t) < Math.abs(h.j - f.t)) h = q; if (Math.abs(h.j - f.t) > .25) return;
  // rekonsiliasi: selisih dengan ruang dilunasi pelan supaya tidak meloncat; bila jauh, langsung disamakan
  const e = V.sub(sp, h.p), l = V.len(e); n.selisih = l; if (l > 14) { k.taruh(sp, sv); k.hidung = a.slice(16, 19); k.L = a[19]; H.length = 0; n.utang = null; lompat(); return; } const c = l > 5 ? .8 : .45; n.utang = { p: V.mul(e, c), v: V.mul(V.sub(sv, h.v), c * .6), L: (a[19] - h.L) * .6 }; for (const q of H) { q.p = V.add(q.p, e, c); q.v = V.add(q.v, V.sub(sv, h.v), c * .6); q.L += (a[19] - h.L) * .6; }
}
const keluar = new V3(), arah = new V3(), ek = new T.Euler(0, 0, 0, 'YXZ'), qk = new T.Quaternion(), wv = [0, 0, 0];
function adegan(dt) { // urutan ganti layangan dan ganti gulungan
  const g = G.ganti; if (g) { g.t += dt; const t = g.t; tangan.turun = t < .55 ? halus(t, 0, .5) : 1 - halus(t, .75, 1.25); if (t > .55 && !g.tukar) { g.tukar = true; G.jenis = S.layangan = g.j; S.simpan(); pasangLayangan(g.j); kd.jenis(g.j); model.grup.visible = true; ui.layangan(g.j); }
    tangan.pegang = t > .55 && t < 2.75 ? 1 : 0; tangan.lempar = halus(t, 2.05, 2.25) * (1 - halus(t, 2.4, 2.8));
    if (t > 2.15 && !g.lepas) { g.lepas = true; suara.lempar(); g.dari = model.grup.position.clone(); kd.letak(G.x, G.z, G.yaw, tinggi); kd.lepas(angin); catat(); haluskan(1); tali.luruskan(kd.pegangan, k.p); }
    if (t > 3) { G.ganti = null; tangan.pegang = 0; tangan.lempar = 0; model.grup.scale.setScalar(1); if (angin.dasar * LAYANGAN[G.jenis].luas / LAYANGAN[G.jenis].massa < 17) ui.pesan(`Angin terlalu pelan untuk ${LAYANGAN[G.jenis].nama}. Pilih Wajik atau Delta, atau naikkan angin.`, 6); } }
  const u = G.tukarG; if (u) { u.t += dt; tangan.turun = u.t < .45 ? halus(u.t, 0, .42) : 1 - halus(u.t, .5, .95); if (u.t > .45 && !u.sudah) { u.sudah = true; kd.gul = u.j; tangan.gantiGulungan(u.j); const c = GULUNGAN[u.j].kapasitas; if (k.L > c) k.L = c; ui.gulungan(u.j); } if (u.t > 1) G.tukarG = null; }
  if (!g && !u) tangan.turun = redam(tangan.turun, 0, 6, dt);
}
function tampilkan(dt) {
  const t = tGame, h = tinggi(G.x, G.z), ay = kecil ? 0 : 1; kam.position.set(G.x, h + 1.6 + (Math.sin(t * 1.5) * .004 + Math.abs(Math.sin(G.langkahKaki * Math.PI)) * .022 * G.jalan) * ay, G.z); ek.set(G.pitch + Math.sin(t * .8) * .0018 * ay, G.yaw + Math.sin(t * .53) * .0022 * ay - G.hx * .012, (-G.hx * .006 - (tangan.condong ?? 0) * .005) * ay); kam.quaternion.setFromEuler(ek); const fv = (kam.aspect < 1 ? 78 : 66) - 40 * G.zoom; if (Math.abs(kam.fov - fv) > .01) { kam.fov = fv; kam.updateProjectionMatrix(); } kam.updateMatrixWorld();
  adegan(dt); const W = angin.di(tampak.p), g = G.ganti, ada = !k.putus && !(g && !g.lepas), tg = ada ? k.tegang : 0;
  // tangan hidup di ruang kamera, digambar terpisah supaya tidak pernah menembus benda
  tangan.akar.position.copy(kam.position); tangan.akar.quaternion.copy(kam.quaternion); tangan.akar.translateY(-.12 * G.zoom); if (kam.aspect < 1) { tangan.akar.translateZ(-.21); tangan.akar.translateY(-.07); } arah.set(tali.r[6] - keluar.x, tali.r[7] - keluar.y, tali.r[8] - keluar.z).normalize().applyQuaternion(qk.copy(kam.quaternion).invert()); if (!(arah.lengthSq() > .5)) arah.set(0, .4, -.9);
  tangan.langkah(dt, { hx: G.hx, hy: G.hy, tarik: G.aksi?.tarik ? 1 : 0, ulur: G.aksi?.ulur ? 1 : 0, gulung: G.aksi?.gl ? 1 : 0, dL: kd.dL, fase: kd.fase, tegang: tg, beban: clamp(k.T / k.spek.putusN, 0, 1) * (ada ? 1 : 0), tarikan: ada ? clamp(k.T / k.spek.nom, 0, 3) : 0, hembus: angin.hembus, jalan: G.jalan, langkahKaki: G.langkahKaki, isi: 1 - k.L / GULUNGAN[G.gulungan].kapasitas * .92, arahBenang: arah, adaBenang: ada, pitch: G.pitch });
  keluar.copy(tangan.keluar); tangan.akar.localToWorld(keluar); const kl = [keluar.x, keluar.y, keluar.z];
  if (g && g.tukar && !g.lepas) { // dipegang di tangan kanan
    const p = tangan.kanan.grup.position; model.grup.scale.setScalar(.3); model.grup.position.set(p.x + .035, p.y + .17, p.z - .4).applyMatrix4(kam.matrixWorld); model.grup.quaternion.copy(kam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.25 + Math.sin(t * 3) * .04, -.2, Math.sin(t * 2.2) * .05))); model.grup.updateMatrixWorld(); model.siap = false; for (const e of model.ekor) e.langkah(dt, model.grup.matrixWorld, W, t, kam.position, .3); model.grup.visible = tangan.turun < .98;
  } else if (!(g && !g.lepas)) { selaras(model, tampak, dt, t, W, kam.position, MATAHARI); if (g) { const q = halus(g.t, 2.15, 2.85); model.grup.position.lerpVectors(g.dari, model.grup.position, q); model.grup.scale.setScalar(lerp(.3, 1, q)); } }
  const px = 2 * Math.tan(kam.fov * Math.PI / 360) / (innerHeight * renderer.getPixelRatio()), n = G.net; pita.mesh.visible = G.adaBenang = ada; if (ada) { const u = g ? model.grup.position.toArray() : tampak.p; tali.langkah(dt, kl, u, panjangTampak(V.len(V.sub(u, kl)), k), angin, tinggi); const v = new V3(); for (let i = 0; i < 3; i++) { v.copy(tangan.jalur[i]); tangan.akar.localToWorld(v); titik.set([v.x, v.y, v.z], i * 3); } titik.set(tali.r.subarray(0, 3), 9); v.set(tali.r[3] - tali.r[0], tali.r[4] - tali.r[1], tali.r[5] - tali.r[2]).setLength(.09); titik.set([tali.r[0] + v.x, tali.r[1] + v.y, tali.r[2] + v.z], 12); titik.set(tali.r.subarray(3), 15); nTitik = tali.n + 4; }
  if (!n) for (const w of warga) selaras(w.m, w.f, dt, t + w.s * 3, angin.di(w.f.p), kam.position, MATAHARI);
  else { const tampil = tampilan; tampil.clear(); for (const [s, r] of rekan) { const q = n.m.lihat(s), ad = !!q; r.sosok.akar.visible = r.lb.visible = ad; if (!ad) { r.pita.mesh.visible = r.m.grup.visible = r.lk.visible = false; continue; } r.tampil(dt, t, q, angin, kam, px, MATAHARI); q.r = r; tampil.set(s, q); } if (ada) tampil.set(n.m.slot, { lawan: n.lawan, hp: n.hp, luka: n.luka, aku: true }); kaitkan(dt, t, px); }
  batang.tampil(!!n?.adu && ada, n?.hp ?? 100, model.grup.position.toArray(), model.S, kam, n?.luka > 0); if (ada && !(n && kaitan.has(n.m.slot))) pita.gambar(titik, nTitik, kam, px, warnaRusak(n), 3);
  D.langkah(dt, t, kam, angin); D.tubuh.position.set(G.x, h, G.z); D.tubuh.rotation.y = G.yaw;
  const l = HD.cahaya; l.target.position.set(0, -.18, -.35).applyMatrix4(kam.matrixWorld); l.position.copy(MATAHARI).multiplyScalar(2).add(l.target.position); l.intensity = D.sun.intensity * .92; kam.getWorldDirection(depan);
  suara.langkah(dt, { angin: angin.laju, hembus: angin.hembus, tegang: tg, gesek: G.net?.lawan >= 0 ? clamp(.3 + G.net.luka / 14, 0, 1) : 0, dL: kd.dL, gulung: G.aksi?.gl || G.aksi?.ulur, va: V.len(V.sub(W, k.v)), adaLayangan: !k.tanah && !(g && !g.lepas), layangan: tampak.p, kam, depan });
}
/** panjang benang yang digambar: lendutan parabola dari angin dan beratnya; benang tegang hampir lurus */
const panjangTampak = (d, k) => clamp(k.L, d * 1.0008, d * (1.0015 + k.lendut + (1 - k.tegang) * .008));
const titik = new Float64Array((tali.n + 4) * 3), sementara = new Float64Array((tali.n + 4 + LILIT) * 3), tampilan = new Map, kaitan = new Map; let nTitik = 0;
const warnaRusak = q => Math.max(halus(k.T / k.spek.putusN, .55, 1), q ? clamp((100 - q.hp) / 80, 0, 1) : 0);
/** menggambar benang pemain lain dan benang sendiri; yang sedang terkait ditekuk ke satu titik temu dan melilit */
function kaitkan(dt, t, px) {
  const seri = q => q.aku ? [titik, nTitik] : [q.r.x, q.r.nx], pasang = new Set; kaitan.clear(); kilat.visible = false;
  for (const [a, q] of tampilan) { const o = tampilan.get(q.lawan); if (!o || q.putus || o.putus || pasang.has(a) || pasang.has(q.lawan) || !seri(q)[0] || !seri(o)[0]) continue; pasang.add(a).add(q.lawan); const [x, nx] = seri(q), [y, ny] = seri(o), c = dekat(x, nx, y, ny); if (c.l > 36) continue; const M = [0, 1, 2].map(i => (c.P[i] + c.Q[i]) / 2), ar = (z, m, i) => { const p = Math.max(0, Math.floor(i) - 1), u = Math.min(m - 1, p + 3); return V.norm([0, 1, 2].map(k => z[u * 3 + k] - z[p * 3 + k])); }, sumbu = V.norm(V.add(ar(x, nx, c.i), ar(y, ny, c.j))), kc = Math.min(a, q.lawan) + '-' + Math.max(a, q.lawan), f = lamaKait.get(kc)?.f ?? 0, f2 = Math.min(1, f + dt * 5); lamaKait.set(kc, { f: f2, t }); const e = f2 * f2 * (3 - 2 * f2); kaitan.set(a, [c.i, c.P, M, sumbu, 1, e]); kaitan.set(q.lawan, [c.j, c.Q, M, sumbu, -1, e]);
    if (q.aku || o.aku) { kilat.visible = true; kilat.position.set(...M); const d = kilat.position.distanceTo(kam.position); kilat.scale.setScalar(d * (.045 + .025 * Math.sin(t * 38) + .015 * Math.sin(t * 61))); } }
  for (const [kc, v] of lamaKait) if (v.t !== t) lamaKait.delete(kc);
  for (const [s, q] of tampilan) { if (!q.aku && !q.r.pita.mesh.visible) continue; const h = kaitan.get(s), [x, nx] = seri(q), P = q.aku ? pita : q.r.pita, w = q.aku ? warnaRusak(q) : clamp((100 - q.hp) / 80, 0, 1); if (h) { const m = lilitkan(x, nx, ...h, sementara); P.gambar(sementara, m, kam, px, w, q.aku ? 3 : -1); } else if (!q.aku) P.gambar(x, nx, kam, px, w); }
}
const lamaKait = new Map;
function gambar() { // benang yang sama digambar dalam dua rentang bersambung: dari lapangan ke atas bersama dunia, bagian di tangan bersama tangan
  renderer.info.reset(); renderer.clear(); pita.rentang(4, 999); renderer.render(scene, kam); renderer.clearDepth(); const n = kam.near; kam.near = .01; kam.updateProjectionMatrix(); if (G.adaBenang) { tangan.scene.add(pita.mesh); pita.rentang(0, 4); } renderer.render(tangan.scene, kam); scene.add(pita.mesh); kam.near = n; kam.updateProjectionMatrix(); }
const PR = [1, 1.25, 1.75][KW]; function ukur() { const w = innerWidth, h = innerHeight; kam.aspect = w / h; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, PR) * G.ukuran); renderer.setSize(w, h); kam.fov = w / h < 1 ? 78 : 66; kam.updateProjectionMatrix(); }
let tm = 0, nm = 0; function jagaLaju(ms) { tm += ms; if (++nm < 90) return; const r = tm / nm; G.fps = 1000 / r; tm = nm = 0; if (document.hidden || r > 400) return; const l = G.ukuran; if (r > 24 && l > .55) G.ukuran = Math.max(.55, l * .86); else if (r < 13.5 && l < 1 && (G.naik = (G.naik || 0) + 1) > 6) { G.ukuran = Math.min(1, l * 1.1); G.naik = 0; } if (l !== G.ukuran) ukur(); }
function putar(now) { requestAnimationFrame(putar); const ms = now - tPrev; tPrev = now; const dt = clamp(ms / 1000, .001, .1); if (G.mode === 'jeda' && (!G.net || G.net.m.solo)) { ui.ambil(); return; } maju(dt); if (!G.tanpaGambar) gambar(); ui.hud(dt, G, k, angin, kam); jagaLaju(ms); }
addEventListener('pagehide', () => G.net?.m.tutup());
addEventListener('resize', () => { if (tangan) { ukur(); if (G.siap && G.mode === 'jeda') gambar(); } });
ui = new UI(G, S, { gantiLayangan, gantiGulungan, suara, angin, mulaiMabar, tutupMabar, WARNA, sentuh, kanvas: renderer.domElement, gambar }); G.ui = ui; Object.assign(G, { gantiLayangan, gantiGulungan, renderer, kam, awal, scene, tampilkan, simulasi, gambar, masukan, maju, mulaiMabar, tutupMabar, tali });
mulaiMuat().catch(e => { console.error(e); gagal('Gagal memuat game. Periksa internet Anda, lalu muat ulang halaman.'); });
