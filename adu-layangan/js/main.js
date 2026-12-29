import { T, clamp, redam, halus, lerp } from './bantu.js';
import { muatSemua } from './muat.js';
import { buatDunia, tinggi, MATAHARI } from './dunia.js';
import { Angin, Layangan, Benang, LAYANGAN, GULUNGAN, V } from './fisika.js';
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
const G = window.__layangan = { mode: 'menu', x: 0, z: 0, yaw: 0, pitch: .5, vx: 0, vz: 0, hx: 0, hy: 0, tombol: {}, laju: 1, jenis: S.layangan, gulungan: S.gulungan, zoom: 0, ganti: null, langkahKaki: 0, jalan: 0, tBebas: 0, dL: 0, ukuran: 1, siap: false, fps: 60 };
const angin = G.angin = new Angin(S.angin), k = G.k = new Layangan(G.jenis), tali = G.tali = new Benang(32), suara = G.suara = new Suara(S.volume);
let D, tangan, model, pita, tex, warga = [], tPrev = 0, tGame = 0; const pegangan = [0, 1.4, -.4], vPegang = [0, 0, 0], depan = new V3();

class Pita { // benang utama: pita tipis menghadap kamera, tebalnya cukup untuk tetap terlihat dari jauh
  constructor(n, m = 4) { this.n = n; this.m = m; const N = this.N = (n - 1) * m + 1, I = []; for (let i = 0; i < N - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); this.g = new T.BufferGeometry(); this.g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3)); this.g.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 8), 4)); this.g.setIndex(I); this.mesh = new T.Mesh(this.g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; }
  langkah(x, kam, px, tegang) { const P = this.g.attributes.position.array, C = this.g.attributes.color.array, { n, m } = this, a = new V3(), b = new V3(), d = new V3(), s = new V3(), q = (i, c) => x[clamp(i, 0, n - 1) * 3 + c], cr = (i, t, c) => { const p0 = q(i - 1, c), p1 = q(i, c), p2 = q(i + 1, c), p3 = q(i + 2, c); return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t); };
    for (let j = 0; j < this.N; j++) { const i = Math.min(n - 2, Math.floor(j / m)), t = j / m - i; a.set(cr(i, t, 0), cr(i, t, 1), cr(i, t, 2)); b.set(q(i + 1, 0) - q(i, 0), q(i + 1, 1) - q(i, 1), q(i + 1, 2) - q(i, 2)); d.subVectors(kam.position, a); const l = d.length(); s.crossVectors(b, d).normalize(); const w = Math.max(.0007, l * px * .72), al = clamp(.0016 / w * 1.4 + .42, .42, .95); P.set([a.x - s.x * w, a.y - s.y * w, a.z - s.z * w, a.x + s.x * w, a.y + s.y * w, a.z + s.z * w], j * 6); const r = 1, g = lerp(1, .55, tegang), bb = lerp(.96, .4, tegang); C.set([r, g, bb, al, r, g, bb, al], j * 8); } this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true; }
}
const HD = { cahaya: null };
async function mulaiMuat() {
  const lapor = (t, f) => { document.getElementById('muatTeks').textContent = t; document.getElementById('muatIsi').style.transform = `scaleX(${f})`; };
  tex = await muatSemua(renderer, lapor); D = await buatDunia(scene, renderer, tex, KW, lapor); lapor('Menyiapkan tangan dan layangan', .82); await new Promise(r => setTimeout(r));
  tangan = G.tangan = new SepasangTangan(tex); tangan.scene.environment = D.env; tangan.scene.environmentIntensity = .85; tangan.gantiGulungan(G.gulungan);
  const l = HD.cahaya = new T.DirectionalLight(0xffeed0, 4); l.castShadow = true; Object.assign(l.shadow.camera, { left: -.62, right: .62, top: .62, bottom: -.62, near: .1, far: 4 }); l.shadow.mapSize.setScalar([512, 1024, 2048][KW]); l.shadow.bias = -.0006; l.shadow.normalBias = .0025; l.shadow.radius = 2; tangan.scene.add(l, l.target);
  pita = new Pita(tali.n); scene.add(pita.mesh); pasangLayangan(G.jenis); awal();
  // layangan warga di kejauhan, memakai fisika yang sama
  for (const [j, x, z, L, s] of [['delta', -78, -62, 46, 1], ['wajik', -22, -128, 52, 2], ['bebean', 84, -70, 58, 3]].slice(0, KW ? 3 : 2)) { const f = new Layangan(j), m = buatLayangan(j, tex), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(17 * 3), 3)); const b = new T.Line(g, new T.LineBasicMaterial({ color: 0xf2ecdc, transparent: true, opacity: .4 })); b.frustumCulled = false; f.L = L; f.taruh([x, L * .7, z - L * .6], [0, 0, 0]); scene.add(m.grup, b, ...m.ekor.map(e => e.mesh)); warga.push({ f, m, b, a: [x, 1.4, z], s }); }
  lapor('Merapikan cahaya', .92); await new Promise(r => setTimeout(r)); ukur(); for (let i = 0; i < 240; i++) { angin.langkah(1 / 60); simulasi(1 / 60, true); } tampilkan(1 / 60); await renderer.compileAsync(scene, kam).catch(() => { }); gambar();
  lapor('Siap', 1); G.siap = true; ui.siap(); requestAnimationFrame(t => { tPrev = t; putar(t); });
}
function pasangLayangan(j) { if (model) { scene.remove(model.grup, ...model.ekor.map(e => e.mesh)); model.grup.traverse(o => o.geometry?.dispose()); model.ekor.forEach(e => e.g.dispose()); } model = G.model = buatLayangan(j, tex); scene.add(model.grup, ...model.ekor.map(e => e.mesh)); }
function awal() { k.ganti(G.jenis); k.L = 38; k.taruh([3, 27, -26], [0, 0, 0]); tali.luruskan(pegangan, k.p); }
/** Mengganti atau menerbangkan ulang: tangan turun, layangan baru diangkat, lalu dilepas */
function gantiLayangan(j = G.jenis) { if (G.ganti) return; if (!LAYANGAN[j]) return; G.ganti = { t: 0, j, tukar: false, lepas: false }; ui.tutup(); }
function gantiGulungan(j) { if (!GULUNGAN[j] || j === G.gulungan) return; G.gulungan = S.gulungan = j; S.simpan(); G.tukarG = { t: 0, j, sudah: false }; }

const T0 = [0, 0, 0];
function masukan(dt) { // tetikus, tuts, dan sentuh sudah dikumpulkan ui.js ke G
  const b = G.tombol, gx = ui.ambil(), main = G.mode === 'main', sens = .0011 * S.sensitif * (1 - .55 * G.zoom);
  if (main) {
    const lihat = b.lihat || G.ganti; if (gx.dx || gx.dy) { const f = lihat ? 1.9 : .62; G.yaw -= gx.dx * sens * f; G.pitch -= gx.dy * sens * f * (S.balik ? -1 : 1); if (lihat) G.tBebas = 2.5; else { G.hx += gx.dx * .0034 * S.sensitif; G.hy -= gx.dy * .0034 * S.sensitif; } }
    if (gx.lx || gx.ly) { G.yaw -= gx.lx * sens * 3; G.pitch -= gx.ly * sens * 3; G.tBebas = 2.5; }
    if (gx.jx !== null) { G.hx = redam(G.hx, gx.jx, 12, dt); G.hy = redam(G.hy, gx.jy, 12, dt); } else { const p = lihat ? 5 : .55; G.hx = redam(G.hx, 0, p, dt); G.hy = redam(G.hy, 0, p, dt); }
    const ar = (b.kanan ? 1 : 0) - (b.kiri ? 1 : 0); if (ar) G.hx = redam(G.hx, ar, 5, dt);
  } else { G.hx = redam(G.hx, Math.sin(tGame * .5) * .35, 2, dt); G.hy = redam(G.hy, 0, 2, dt); }
  G.hx = clamp(G.hx, -1, 1); G.hy = clamp(G.hy, -1, 1); G.pitch = clamp(G.pitch, -1.15, 1.42); G.tBebas -= dt;
  // bantuan pandangan: hanya menggeser pelan bila layangan hampir keluar layar, dan berhenti selama pemain melihat bebas
  if ((S.bantu || !main) && G.tBebas <= 0 && !k.putus && !G.ganti && !k.tanah) { const r = V.sub(k.p, [kam.position.x, kam.position.y, kam.position.z]), y = Math.atan2(-r[0], -r[2]), p = Math.atan2(r[1], Math.hypot(r[0], r[2])); let dy = y - G.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const zm = 1 - G.zoom * .95, dp = p - (kam.aspect < 1 ? .14 : .3) * zm - G.pitch, ly = .3 * Math.min(1, kam.aspect) * zm, lp = .12 * zm, e = (v, l) => Math.sign(v) * Math.max(0, Math.abs(v) - l); G.yaw += e(dy, ly) * (1 - Math.exp(-(1.6 + 3 * G.zoom) * dt)) * (p > 1.25 ? .3 : 1); G.pitch += e(dp, lp) * (1 - Math.exp(-(1.6 + 3 * G.zoom) * dt)); }
  // berjalan
  let fx = main ? (b.d ? 1 : 0) - (b.a ? 1 : 0) + gx.wx : 0, fz = main ? (b.w ? 1 : 0) - (b.s ? 1 : 0) + gx.wy : 0; const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; } const s = Math.sin(G.yaw), c = Math.cos(G.yaw), v = 2.3; G.vx = redam(G.vx, (fx * c - fz * s) * v, 7, dt); G.vz = redam(G.vz, (-fx * s - fz * c) * v, 7, dt); let nx = clamp(G.x + G.vx * dt, -31, 43), nz = clamp(G.z + G.vz * dt, -64, 42);
  for (const [hx, hz, r] of D.halang) { const dx = nx - hx, dz = nz - hz, q = Math.hypot(dx, dz), R = r + .35; if (q < R) { nx = hx + dx / (q || 1) * R; nz = hz + dz / (q || 1) * R; } } G.x = nx; G.z = nz; const lj = Math.hypot(G.vx, G.vz); G.jalan = redam(G.jalan, clamp(lj / 2, 0, 1), 8, dt); const lama = Math.floor(G.langkahKaki); G.langkahKaki += lj * dt / .72; if (Math.floor(G.langkahKaki) !== lama && lj > .5) suara.kaki(Math.hypot(G.x, G.z - 1) < 3);
  G.zoom = redam(G.zoom, b.zoom && main ? 1 : 0, 7, dt);
}
function simulasi(dt, sunyi) {
  const g = GULUNGAN[G.gulungan], b = G.tombol, bisa = !G.ganti && !k.putus && !G.tukarG, main = G.mode === 'main', sp = k.spek.putusN, bbn = clamp(k.T / sp, 0, 1); let dL = 0; const tarik = main && bisa && b.tarik, ulur = main && bisa && b.ulur && !b.tarik, gl = main && bisa && b.gulung && !b.tarik && !b.ulur;
  G.lajuTarik = 1.05 * G.laju; if (tarik) dL = -3.1 * (tangan?.menarik ?? 0) * G.laju * (1 - bbn * .75); else if (ulur) dL = (.4 + g.laju * .85 * k.tegang * k.tegang) * G.laju; else if (gl) dL = -g.laju * G.laju * (1 - bbn * .7);
  if (k.L <= 4 && dL < 0) dL = 0; if (k.L >= g.kapasitas) { if (dL > 0) { dL = 0; ui.pesan('Benang habis. Ganti gulungan yang lebih panjang.'); } } G.aksi = { tarik, ulur, gl }; G.dL = redam(G.dL, dL, 16, dt);
  // titik pegangan benang mengikuti badan dan gerak tangan
  const s = Math.sin(G.yaw), c = Math.cos(G.yaw), ox = G.hx * .32, oz = .42 + (tarik ? .1 : 0), a = [G.x + ox * c - oz * s, tinggi(G.x, G.z) + 1.36 + G.hy * .25, G.z - ox * s - oz * c]; for (let i = 0; i < 3; i++) { vPegang[i] = sunyi ? 0 : clamp((a[i] - pegangan[i]) / Math.max(dt, .004), -3.5, 3.5) * .8; pegangan[i] = a[i]; }
  if (!G.ganti || G.ganti.lepas) { k.langkah(dt, angin, pegangan, vPegang, G.hx, G.dL, tinggi); }
  if (k.putus && !G.sudahPutus) { G.sudahPutus = true; if (!sunyi) { suara.putus(); if (main) ui.pesan(sentuh ? 'Benang putus. Ketuk Terbangkan.' : 'Benang putus. Tekan F untuk menerbangkan yang baru.', 6); } } if (!k.putus) G.sudahPutus = false;
  for (const w of warga) { w.f.langkah(dt, angin, w.a, T0, Math.sin(tGame * .23 + w.s * 2) * .45, 0, tinggi); if (w.f.tanah || w.f.putus) w.f.taruh([w.a[0], w.f.L * .75, w.a[2] - w.f.L * .55], [0, 0, 0]); }
}
const keluar = new V3(), arah = new V3(), ek = new T.Euler(0, 0, 0, 'YXZ'), qk = new T.Quaternion(), wv = [0, 0, 0];
function adegan(dt) { // urutan ganti layangan dan ganti gulungan
  const g = G.ganti; if (g) { g.t += dt; const t = g.t; tangan.turun = t < .55 ? halus(t, 0, .5) : 1 - halus(t, .75, 1.25); if (t > .55 && !g.tukar) { g.tukar = true; G.jenis = S.layangan = g.j; S.simpan(); pasangLayangan(g.j); k.ganti(g.j); model.grup.visible = true; ui.layangan(g.j); }
    tangan.pegang = t > .55 && t < 2.75 ? 1 : 0; tangan.lempar = halus(t, 2.05, 2.25) * (1 - halus(t, 2.4, 2.8));
    if (t > 2.15 && !g.lepas) { g.lepas = true; suara.lempar(); const w = angin.di([G.x, 3, G.z]), l = Math.hypot(w[0], w[2]) || 1; g.dari = model.grup.position.clone(); g.q = model.grup.quaternion.clone(); k.taruh([pegangan[0] + w[0] / l * 6.6, pegangan[1] + 1.7, pegangan[2] + w[2] / l * 6.6], [w[0] * .3, 1.6, w[2] * .3]); k.L = 7.1; k.N = V.norm([w[0], .35 * l, w[2]]); tali.luruskan(pegangan, k.p); }
    if (t > 3) { G.ganti = null; tangan.pegang = 0; tangan.lempar = 0; model.grup.scale.setScalar(1); if (angin.dasar * LAYANGAN[G.jenis].luas / LAYANGAN[G.jenis].massa < 17) ui.pesan(`Angin terlalu pelan untuk ${LAYANGAN[G.jenis].nama}. Pilih Wajik atau Delta, atau naikkan angin.`, 6); } }
  const u = G.tukarG; if (u) { u.t += dt; tangan.turun = u.t < .45 ? halus(u.t, 0, .42) : 1 - halus(u.t, .5, .95); if (u.t > .45 && !u.sudah) { u.sudah = true; tangan.gantiGulungan(u.j); const c = GULUNGAN[u.j].kapasitas; if (k.L > c) k.L = c; ui.gulungan(u.j); } if (u.t > 1) G.tukarG = null; }
  if (!g && !u) tangan.turun = redam(tangan.turun, 0, 6, dt);
}
function tampilkan(dt) {
  const t = tGame, h = tinggi(G.x, G.z), ay = kecil ? 0 : 1; kam.position.set(G.x, h + 1.6 + (Math.sin(t * 1.5) * .004 + Math.abs(Math.sin(G.langkahKaki * Math.PI)) * .022 * G.jalan) * ay, G.z); ek.set(G.pitch + Math.sin(t * .8) * .0018 * ay, G.yaw + Math.sin(t * .53) * .0022 * ay - G.hx * .012, -G.hx * .006 * ay); kam.quaternion.setFromEuler(ek); const fv = (kam.aspect < 1 ? 78 : 66) - 40 * G.zoom; if (Math.abs(kam.fov - fv) > .01) { kam.fov = fv; kam.updateProjectionMatrix(); } kam.updateMatrixWorld();
  adegan(dt); const W = angin.di(k.p), g = G.ganti, ada = !k.putus && !(g && !g.lepas), tg = ada ? k.tegang : 0;
  // tangan hidup di ruang kamera, digambar terpisah supaya tidak pernah menembus benda
  tangan.akar.position.copy(kam.position); tangan.akar.quaternion.copy(kam.quaternion); tangan.akar.translateY(-.12 * G.zoom); if (kam.aspect < 1) { tangan.akar.translateZ(-.21); tangan.akar.translateY(-.07); } arah.set(tali.x[6] - keluar.x, tali.x[7] - keluar.y, tali.x[8] - keluar.z).normalize().applyQuaternion(qk.copy(kam.quaternion).invert()); if (!(arah.lengthSq() > .5)) arah.set(0, .4, -.9);
  tangan.langkah(dt, { hx: G.hx, hy: G.hy, tarik: G.aksi?.tarik ? 1 : 0, ulur: G.aksi?.ulur ? 1 : 0, gulung: G.aksi?.gl ? 1 : 0, dL: G.dL, tegang: tg, beban: clamp(k.T / k.spek.putusN, 0, 1) * (ada ? 1 : 0), hembus: angin.hembus, jalan: G.jalan, langkahKaki: G.langkahKaki, isi: 1 - k.L / GULUNGAN[G.gulungan].kapasitas * .92, lajuTarik: G.lajuTarik ?? 1, arahBenang: arah, adaBenang: ada, pitch: G.pitch });
  keluar.copy(tangan.keluar); tangan.akar.localToWorld(keluar); const kl = [keluar.x, keluar.y, keluar.z];
  if (g && g.tukar && !g.lepas) { // dipegang di tangan kanan
    const p = tangan.kanan.grup.position; model.grup.scale.setScalar(.3); model.grup.position.set(p.x + .035, p.y + .17, p.z - .4).applyMatrix4(kam.matrixWorld); model.grup.quaternion.copy(kam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.25 + Math.sin(t * 3) * .04, -.2, Math.sin(t * 2.2) * .05))); model.grup.updateMatrixWorld(); model.siap = false; for (const e of model.ekor) e.langkah(dt, model.grup.matrixWorld, W, t, kam.position, .3); model.grup.visible = tangan.turun < .98;
  } else if (!(g && !g.lepas)) { selaras(model, k, dt, t, W, kam.position, MATAHARI); if (g) { const q = halus(g.t, 2.15, 2.85); model.grup.position.lerpVectors(g.dari, model.grup.position, q); model.grup.scale.setScalar(lerp(.3, 1, q)); } }
  const px = 2 * Math.tan(kam.fov * Math.PI / 360) / (innerHeight * renderer.getPixelRatio()); pita.mesh.visible = ada; if (ada) { const u = g ? model.grup.position.toArray() : k.p; tali.langkah(dt, kl, u, Math.max(V.len(V.sub(u, kl)), k.L * (1 + (1 - k.tegang) * .02) + (g ? .1 : 0)), angin, tinggi); pita.langkah(tali.x, kam, px, halus(k.T / k.spek.putusN, .55, 1)); }
  for (const w of warga) { selaras(w.m, w.f, dt, t + w.s * 3, angin.di(w.f.p), kam.position, MATAHARI); const P = w.b.geometry.attributes.position; for (let i = 0; i <= 16; i++) { const f = i / 16; P.setXYZ(i, lerp(w.a[0], w.f.p[0], f), lerp(w.a[1], w.f.p[1], f) - 4 * w.f.L * .035 * f * (1 - f), lerp(w.a[2], w.f.p[2], f)); } P.needsUpdate = true; }
  D.langkah(dt, t, kam, angin); D.tubuh.position.set(G.x, h, G.z); D.tubuh.rotation.y = G.yaw;
  const l = HD.cahaya; l.target.position.set(0, -.18, -.35).applyMatrix4(kam.matrixWorld); l.position.copy(MATAHARI).multiplyScalar(2).add(l.target.position); l.intensity = D.sun.intensity * .92; kam.getWorldDirection(depan);
  suara.langkah(dt, { angin: angin.laju, hembus: angin.hembus, tegang: tg, dL: G.dL, gulung: G.aksi?.gl || G.aksi?.ulur, va: V.len(V.sub(W, k.v)), adaLayangan: !k.tanah && !(g && !g.lepas), layangan: k.p, kam, depan });
}
function gambar() { renderer.info.reset(); renderer.clear(); renderer.render(scene, kam); renderer.clearDepth(); const n = kam.near; kam.near = .01; kam.updateProjectionMatrix(); renderer.render(tangan.scene, kam); kam.near = n; kam.updateProjectionMatrix(); }
const PR = [1, 1.25, 1.75][KW]; function ukur() { const w = innerWidth, h = innerHeight; kam.aspect = w / h; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, PR) * G.ukuran); renderer.setSize(w, h); kam.fov = w / h < 1 ? 78 : 66; kam.updateProjectionMatrix(); }
let tm = 0, nm = 0; function jagaLaju(ms) { tm += ms; if (++nm < 90) return; const r = tm / nm; G.fps = 1000 / r; tm = nm = 0; if (document.hidden || r > 400) return; const l = G.ukuran; if (r > 24 && l > .55) G.ukuran = Math.max(.55, l * .86); else if (r < 13.5 && l < 1 && (G.naik = (G.naik || 0) + 1) > 6) { G.ukuran = Math.min(1, l * 1.1); G.naik = 0; } if (l !== G.ukuran) ukur(); }
function putar(now) { requestAnimationFrame(putar); const ms = now - tPrev; tPrev = now; const dt = clamp(ms / 1000, .001, .05); if (G.mode === 'jeda') { ui.ambil(); return; } tGame += dt; angin.langkah(dt); masukan(dt); simulasi(dt); tampilkan(dt); gambar(); ui.hud(dt, G, k, angin, kam); jagaLaju(ms); }
addEventListener('resize', () => { if (tangan) { ukur(); if (G.siap && G.mode === 'jeda') gambar(); } });
ui = new UI(G, S, { gantiLayangan, gantiGulungan, suara, angin, sentuh, kanvas: renderer.domElement, gambar }); G.ui = ui; Object.assign(G, { gantiLayangan, gantiGulungan, renderer, kam, awal, scene, tampilkan, simulasi, gambar, masukan });
mulaiMuat().catch(e => { console.error(e); gagal('Gagal memuat game. Periksa internet Anda, lalu muat ulang halaman.'); });
