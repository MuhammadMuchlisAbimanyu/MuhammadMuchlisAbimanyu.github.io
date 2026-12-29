import { T, clamp, lerp, redam, halus } from './bantu.js';
import { buatGulungan } from './gulungan.js';
const V3 = T.Vector3, Q = T.Quaternion, E = T.Euler, JARI = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
// tekukan tiap jari: [pangkal, tengah, ujung, renggang] dalam radian. Urutan: jempol, telunjuk, tengah, manis, kelingking
const POSE = {
  genggam: [[.25, .55, .5, -.32], [1.05, 1.25, .7, 0], [1.12, 1.3, .75, 0], [1.16, 1.3, .75, 0], [1.2, 1.25, .7, 0]],
  // jempol dan telunjuk hasil pencarian: ujungnya bertemu, jarak 1 cm = tebal dua ujung jari
  cubit: [[.14, .72, .36, .31], [.87, 1.17, .26, 0], [.92, 1.12, .5, 0], [1.02, 1.16, .55, -.02], [1.08, 1.12, .55, -.05]],
  cubitKuat: [[.14, .72, .36, .31], [.87, 1.17, .26, 0], [1.1, 1.28, .7, 0], [1.18, 1.3, .75, 0], [1.22, 1.25, .7, 0]],
  longgar: [[.04, .52, .26, .16], [.62, .86, .2, .02], [.6, .74, .3, .01], [.66, .8, .34, -.03], [.72, .8, .36, -.09]],
  engkol: [[.12, .6, .34, .16], [.8, 1.02, .3, 0], [.86, 1.04, .4, 0], [1.02, 1.14, .55, 0], [1.12, 1.15, .6, -.03]],
};
let pr; const pori = tex => { if (!pr) { pr = tex.pori_n.clone(); pr.repeat.set(3, 3); } return pr; };
function kemejaTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#37516e'; g.fillRect(0, 0, 256, 256); const s = (x, w, a) => { g.fillStyle = a; g.fillRect(x, 0, w, 256); g.fillRect(0, x, 256, w); }; s(0, 44, '#1f3350a0'); s(128, 44, '#1f3350a0'); s(64, 10, '#d8c9a6b0'); s(192, 10, '#d8c9a6b0'); s(100, 5, '#b04a36c0'); s(228, 5, '#b04a36c0'); g.globalAlpha = .12; for (let i = 0; i < 256; i += 2) { g.fillStyle = i % 4 ? '#fff' : '#000'; g.fillRect(i, 0, 1, 256); g.fillRect(0, i, 256, 1); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }

class Tangan {
  constructor(glb, tex, kiri, bajuTex) {
    this.kiri = kiri; this.grup = new T.Group(); const cm = this.cm = new T.Group(); cm.scale.x = kiri ? -1 : 1; this.grup.add(cm);
    const sc = glb.clone(true), b = {}; let mesh; const src = {}; glb.traverse(o => { if (o.isSkinnedMesh) src.m = o; }); sc.traverse(o => { b[o.name] = o; if (o.isSkinnedMesh) mesh = o; });
    mesh.bind(new T.Skeleton(src.m.skeleton.bones.map(q => b[q.name]), src.m.skeleton.boneInverses.map(m => m.clone())), src.m.bindMatrix); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; this.mesh = mesh;
    // kulit: sedikit lebih merah di ujung jari dan buku jari
    const g = mesh.geometry = mesh.geometry.clone(), n = g.attributes.position.count, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, warna = new Float32Array(n * 3), nm = mesh.skeleton.bones.map(q => q.name); for (let i = 0; i < n; i++) { let u = 0; for (let k = 0; k < 4; k++) { const a = nm[si.getComponent(i, k)], w = sw.getComponent(i, k); u += w * (/tip|distal/.test(a) ? 1 : /intermediate/.test(a) ? .45 : /proximal/.test(a) ? .3 : /metacarpal/.test(a) ? .1 : 0); } warna.set([1, 1 - .13 * u, 1 - .16 * u], i * 3); } g.setAttribute('color', new T.BufferAttribute(warna, 3));
    const kulit = this.kulit = new T.MeshPhysicalMaterial({ color: 0xab7356, vertexColors: true, roughness: .56, normalMap: pori(tex), normalScale: new T.Vector2(.11, .11), sheen: .35, sheenRoughness: .5, sheenColor: new T.Color(0xe08060), envMapIntensity: .8 }); mesh.material = kulit;
    // susun rantai tulang supaya jari menekuk seperti sendi sungguhan
    sc.updateMatrixWorld(true); const pg = b['wrist']; this.s = JARI.map(j => { const L = (j === 'thumb' ? ['metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip'] : ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip']).map(q => b[`${j}-${q}`]); let a = pg; for (const q of L) { a.attach(q); a = q; } return L.map(o => ({ o, q: o.quaternion.clone() })); });
    const inv = pg.matrixWorld.clone().invert(), dalam = new T.Group(); dalam.applyMatrix4(inv); dalam.add(sc); cm.add(dalam); this.tl = b['lengan']; this.tl0 = dalam.quaternion.clone().multiply(this.tl.quaternion); this.dq = dalam.quaternion.clone().invert(); this.kini = JSON.parse(JSON.stringify(POSE.longgar)); this.pasang();
    // kuku: keping tipis mengilap di punggung ruas ujung, setinggi permukaan kulitnya
    const sk = mesh.skeleton, ps = g.attributes.position, v = new V3(), mk = new T.MeshPhysicalMaterial({ color: 0xd9a08c, roughness: .32, clearcoat: .35, clearcoatRoughness: .4, envMapIntensity: .8 }), rangka = (nama) => sk.boneInverses[sk.bones.indexOf(b[nama])];
    for (const jr of JARI) { const R = rangka(`${jr}-phalanx-distal`), ujung = new V3().setFromMatrixPosition(rangka(`${jr}-tip`).clone().invert()).applyMatrix4(R), l = ujung.length(), d = ujung.clone().divideScalar(l), naik = new V3(0, 1, 0).addScaledVector(d, -d.y).normalize(), sisi = new V3().crossVectors(naik, d), jb = jr === 'thumb', di = l - .0035; let t = 0, lb = 0; const no = nm.indexOf(`${jr}-phalanx-distal`); for (let i = 0; i < n; i++) { let w = 0; for (let k = 0; k < 4; k++) if ([no, no + 1].includes(si.getComponent(i, k))) w += sw.getComponent(i, k); if (w < .5) continue; v.fromBufferAttribute(ps, i).applyMatrix4(R); const a = v.dot(d); if (Math.abs(a - di) < .004) { const s = Math.abs(v.dot(sisi)), h = v.dot(naik); if (s < .003) t = Math.max(t, h); if (h > 0) lb = Math.max(lb, s); } }
      const q = new T.Mesh(new T.SphereGeometry(1, 20, 14), mk); q.scale.set(lb * .72, .0021, jb ? .0078 : .0064); q.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(sisi, naik, d)); q.position.copy(d).multiplyScalar(di).addScaledVector(naik, t - .0011); q.quaternion.multiply(new Q().setFromAxisAngle(new V3(1, 0, 0), .16)); q.receiveShadow = true; q.frustumCulled = false; b[`${jr}-phalanx-distal`].add(q); }
    // ukuran lengan di jarak z dari pergelangan, supaya gelang dan jam melingkar pas
    const RW = rangka('wrist'), pas = z => { const a = [9, -9, 9, -9]; for (let i = 0; i < n; i++) { v.fromBufferAttribute(ps, i).applyMatrix4(RW); if (Math.abs(v.z - z) < .006) { a[0] = Math.min(a[0], v.x); a[1] = Math.max(a[1], v.x); a[2] = Math.min(a[2], v.y); a[3] = Math.max(a[3], v.y); } } return { x: (a[0] + a[1]) / 2 * (kiri ? -1 : 1), y: (a[2] + a[3]) / 2, rx: (a[1] - a[0]) / 2, ry: (a[3] - a[2]) / 2 }; };
    // gelang, jam, dan lengan kemeja
    const L = this.lengan = new T.Group(); this.grup.add(L); const tabung = (a, z0, z1, rf, m, sisi = 28) => { const N = 30, P = [], U = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= sisi; j++) { const t = i / N, z = lerp(z0, z1, t), q = j / sisi * 6.2832, [rx, ry] = rf(t, q); P.push(Math.cos(q) * rx, Math.sin(q) * ry, z); U.push(j / sisi * a, z * a * 4.2); if (i < N && j < sisi) { const k = i * (sisi + 1) + j; I.push(k, k + 1, k + sisi + 1, k + 1, k + sisi + 2, k + sisi + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(P.length).fill(1), 3)); g.setIndex(I); g.computeVertexNormals(); const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; L.add(q); return q; };
    const baju = new T.MeshStandardMaterial({ map: bajuTex, normalMap: tex.kain_n, normalScale: new T.Vector2(.5, .5), roughness: .92, side: T.DoubleSide }), lp = kiri ? 1.3 : 4.1;
    tabung(2, .098, .5, (t, q) => { const f = 1 + .05 * Math.sin(t * 38 + Math.sin(q * 2 + lp) * 1.8) * Math.min(1, t * 6) + .03 * Math.sin(q * 5 + t * 17 + lp), r = lerp(.047, .066, t); return [r * f, r * .93 * f]; }, baju, 40);
    tabung(2, .09, .128, (t, q) => { const f = 1 + .014 * Math.sin(q * 3 + lp), r = .0505 + .0022 * Math.sin(t * Math.PI); return [r * f, r * .94 * f]; }, baju, 40); // gulungan manset
    if (kiri) { const u = pas(.045), k = tabung(2, .034, .056, () => [u.rx + .0012, u.ry + .0012], new T.MeshStandardMaterial({ color: 0x2a2320, roughness: .7, side: T.DoubleSide })); k.position.set(u.x, u.y, 0); const y = u.y + u.ry + .0042, jam = new T.Mesh(new T.CylinderGeometry(.0165, .0172, .008, 36), new T.MeshStandardMaterial({ color: 0xb9bec4, metalness: .9, roughness: .25 })); jam.position.set(u.x, y, .045); const muka = new T.Mesh(new T.CylinderGeometry(.0138, .0138, .0085, 36), new T.MeshStandardMaterial({ color: 0x11161c, roughness: .15 })); muka.position.copy(jam.position).y += .0004; for (const [r, l] of [[.6, .009], [-1.4, .0065]]) { const j = new T.Mesh(new T.BoxGeometry(.0009, .0004, l), new T.MeshBasicMaterial({ color: 0xf4f0e6 })); j.position.copy(jam.position).y += .0049; j.rotation.y = r; j.translateZ(-l / 2.2); L.add(j); } jam.castShadow = true; L.add(jam, muka); }
    else for (const [z, w, m] of [[.036, 0xa8382a, .05], [.0432, 0xe8dcc0, -.04]]) { const u = pas(z), h = new T.Mesh(new T.TorusGeometry(1, .075, 10, 48), new T.MeshStandardMaterial({ color: w, roughness: .9, normalMap: tex.kain_n })); h.scale.set(u.rx + .0008, u.ry + .0008, .035); h.position.set(u.x, u.y, z); h.rotation.x = m; h.castShadow = h.receiveShadow = true; L.add(h); }
    this.siku0 = new V3(kiri ? -.3 : .32, -.46, .06); this.siku = this.siku0.clone();
  }
  pasang() { const q = new Q(), e = new E(); this.s.forEach((L, j) => { const [a, b, c, r] = this.kini[j]; const sd = j === 0 ? [[a, r], [b, 0], [c, 0]] : [null, [a, r], [b, 0], [c, 0]]; sd.forEach((v, i) => { if (v && L[i]) L[i].o.quaternion.copy(L[i].q).multiply(q.setFromEuler(e.set(-v[0], v[1], 0, 'YXZ'))); }); }); }
  menuju(pose, dt, k = 12, tegang = 0) { const P = POSE[pose]; this.kini.forEach((s, j) => s.forEach((v, i) => s[i] = redam(v, P[j][i] + (j > 1 && i < 3 ? tegang * .05 : 0), k * (1 + j * .06), dt))); this.pasang(); }
  // arahkan lengan dari pergelangan ke siku di luar layar
  arahLengan() {
    // lengan mengikuti putaran tangan dan hanya menekuk ke arah siku, jadi kulit pergelangan tidak terpuntir
    const s = this.siku.clone().sub(this.grup.position).applyQuaternion(this.grup.quaternion.clone().invert()).normalize(), q = this.lengan.quaternion.setFromUnitVectors(new V3(0, 0, 1), s), m = this.kiri ? new Q(q.x, -q.y, -q.z, q.w) : q; this.tekuk = Math.acos(clamp(s.z, -1, 1));
    this.tl.quaternion.copy(this.dq).multiply(m).multiply(this.tl0);
  }
}
/** Dua tangan, gulungan, dan semua gerakannya. Semua letak dalam ruang kamera. */
export class SepasangTangan {
  constructor(tex) {
    this.scene = new T.Scene(); this.akar = new T.Group(); this.scene.add(this.akar); const k = kemejaTex(); this.kiri = new Tangan(tex.tangan.scene, tex, true, k); this.kanan = new Tangan(tex.tangan.scene, tex, false, k); this.akar.add(this.kiri.grup, this.kanan.grup); this.tex = tex;
    this.h = new T.Vector2(); this.fase = 0; this.w = { tarik: 0, ulur: 0, gulung: 0, lihat: 0 }; this.putaran = 0; this.sisa = 0; this.ofs = new V3(-.03, -.03, -.1); this.t = 0; this.turun = 1; this.pegang = 0; this.lempar = 0; this.pegas = new V3(); this.vPegas = new V3(); this.keadaan = 'memegang'; this.tKeadaan = 0; this.kencang = false; this.cubit = new V3(); this.pangkal = new V3(); this.gantiGulungan('kaleng');
    this.posKi = new V3(-.17, -.215, -.33); this.posKa = new V3(.15, -.17, -.33); this.kiri.grup.position.copy(this.posKi); this.kanan.grup.position.copy(this.posKa);
  }
  gantiGulungan(j) { if (this.g) this.akar.remove(this.g.grup); this.g = buatGulungan(j, this.tex); this.akar.add(this.g.grup); this.g.isi(.8); }
  /** k: {hx,hy,tarik,ulur,gulung (0..1), dL, tegang 0..1, beban, hembus, jalan, isi, arahBenang(V3 ruang kamera), adaBenang, pitch} */
  langkah(dt, k) {
    const w = this.w, t = this.t += dt; for (const a of ['tarik', 'ulur', 'gulung']) w[a] = redam(w[a], k[a], 11, dt); this.h.x = redam(this.h.x, k.hx, 14, dt); this.h.y = redam(this.h.y, k.hy, 14, dt);
    const f = this.fase = k.fase; // ayunan tarik datang dari fisika, bukan dihitung sendiri
    // satu ayunan tarik. p: 0 = terjangkau di depan atas, 1 = tertarik ke pinggang. Lajunya sama dengan laju benang di Kendali (setengah gelombang sinus)
    const p = f < .6 ? (1 - Math.cos(Math.PI * f / .6)) / 2 : 1 - halus(f, .63, .97), balik = f > .6 ? Math.sin(Math.PI * clamp((f - .6) / .4, 0, 1)) : 0, lepas = f > .61 && f < .92;
    // gulungan hanya berputar karena engkolnya dipegang atau benangnya sedang keluar. Benang hasil tarikan menjadi sisa di antara gulungan dan tangan
    const gr = .16 / Math.max(.02, this.g.r), gerak = k.dL * dt, diEngkol = this.jarakPasak < .012 && k.gulung; if (!k.adaBenang) this.sisa = 0; else if (k.gulung) { if (diEngkol) { const a = Math.min(this.sisa, 2 * dt); this.sisa -= a; this.putaran += (Math.max(0, -gerak) + a) * gr; } else this.sisa += Math.max(0, -gerak); } else if (gerak > 0) { const a = Math.min(this.sisa, gerak); this.sisa -= a; if (k.ulur) this.putaran -= (gerak - a) * gr; } else this.sisa = Math.min(6, this.sisa - gerak);
    // satu keadaan yang jelas, dengan jeda minimum supaya tidak bolak-balik
    this.tKeadaan += dt; const mau = this.pegang > .5 ? 'mengganti' : k.gulung ? 'menggulung' : k.ulur ? 'mengulur' : k.tarik ? 'menarik' : Math.abs(k.hx) > .3 ? 'mengatur' : k.hembus > .35 && k.tegang > .5 ? 'menahan' : k.tegang > .2 ? 'memegang' : 'santai'; if (mau !== this.keadaan && this.tKeadaan > .12) { this.keadaan = mau; this.tKeadaan = 0; }
    this.kencang = this.kencang ? k.tegang > .4 : k.tegang > .7;
    // tarikan benang diteruskan ke tangan lewat pegas teredam kritis: ikut ditarik saat beban naik, lalu diam
    const gaya = k.beban * .055 + k.tegang * .006, w0 = 9, l0 = dt; for (const c of ['x', 'y', 'z']) { const t0 = k.arahBenang[c] * gaya, e = this.pegas[c] - t0, tmp = (this.vPegas[c] + w0 * e) * l0, ex = Math.exp(-w0 * l0); this.vPegas[c] = (this.vPegas[c] - w0 * tmp) * ex; this.pegas[c] = t0 + (e + tmp) * ex; }
    const nf = Math.sin(t * 1.5) * .0025, lj = Math.sin(k.langkahKaki * Math.PI) * .008 * k.jalan;
    const hx = this.h.x, hy = this.h.y, bawah = -this.turun * .42 - clamp(k.pitch, -.6, 1) * .02;
    // kiri memegang gagang gulungan
    const ki = this.kiri.grup, pk = new V3(-.205 + hx * .05, -.172 + hy * .035 + nf + lj + bawah, -.36 + w.gulung * .012 - p * w.tarik * .014).addScaledVector(this.pegas, .4); ki.position.lerp(pk, 1 - Math.exp(-18 * dt)); ki.quaternion.slerp(new Q().setFromEuler(new E(.34 - w.ulur * .1 + hy * .1, -.42 + hx * .12, .2 - hx * .1, 'YXZ')), 1 - Math.exp(-14 * dt));
    this.kiri.menuju('genggam', dt, 12, k.tegang); this.kiri.arahLengan();
    const gag = new V3(.004, -.0415, -.088).applyQuaternion(ki.quaternion).add(ki.position); const G = this.g.grup; G.quaternion.copy(ki.quaternion).multiply(new Q().setFromEuler(new E(0, .06, .0))); G.position.copy(new V3(this.g.jenis === 'modern' ? .125 : .122, 0, 0).applyQuaternion(G.quaternion)).add(gag); this.g.putar.rotation.x = this.putaran; this.g.isi(k.isi);
    // kanan: cubit benang, menarik, mengulur, atau mengengkol
    const berat = 1 - k.beban * .2, dasar = new V3(.172 + hx * .115, -.082 + hy * .085 + nf * 1.2 + lj * .8 + bawah, -.36).add(this.pegas);
    dasar.addScaledVector(new V3(-.05, .05, -.085).lerp(new V3(.03, -.075, .07), p).add(new V3(.016, 0, 0).multiplyScalar(Math.sin(Math.PI * p) * (1 - balik))).add(new V3(.034, .012, .012).multiplyScalar(balik)), w.tarik * berat); dasar.add(new V3(-.03, .035, -.05).multiplyScalar(w.ulur)); this.condong = p * w.tarik;
    const sudut = this.putaran, er = this.g.engkolR, pasak = new V3(this.g.jenis === 'modern' ? .092 : .074, Math.cos(sudut) * er, Math.sin(sudut) * er).applyQuaternion(G.quaternion).add(G.position);
    // pergelangan: mendongak saat menjangkau, menekuk ke bawah di akhir tarikan, mengikuti sedikit putaran engkol
    const ka = this.kanan.grup, qE = new Q().setFromEuler(new E(.1 + Math.cos(sudut) * .1, .62, -.25 + Math.sin(sudut) * .08, 'YXZ')), qK = new Q().setFromEuler(new E(.28 + hy * .28 + w.tarik * lerp(.2, -.5, p) + balik * w.tarik * .12 - this.lempar * .5, .42 - hx * .3 + w.tarik * lerp(.05, -.12, p), -.28 - hx * .28 - w.tarik * lerp(0, .22, p), 'YXZ')).slerp(qE, w.gulung); ka.quaternion.slerp(qK, 1 - Math.exp(-(15 + w.gulung * 20) * dt));
    const tE = pasak.clone().sub(this.ofs.clone().applyQuaternion(ka.quaternion)); dasar.lerp(tE, w.gulung);
    if (this.pegang > .01) dasar.lerp(new V3(.2, -.1 + this.lempar * .12, -.36 - this.lempar * .16), this.pegang * (1 - this.turun)); ka.position.lerp(dasar, 1 - Math.exp(-17 * dt)); this.rekat = redam(this.rekat ?? 0, k.gulung ? 1 : 0, 9, dt); ka.position.lerp(dasar, halus(this.rekat, .3, .92)); // di engkol: menempel tanpa tertinggal
    this.kanan.siku.copy(this.kanan.siku0).addScaledVector(new V3(.05, -.01, .13), p * w.tarik).addScaledVector(new V3(.04, .05, 0), w.gulung);
    this.kanan.menuju(w.gulung > .4 ? 'engkol' : k.ulur > .3 || (k.tarik > .3 && lepas) ? 'longgar' : this.kencang || k.tarik > .3 ? 'cubitKuat' : 'cubit', dt, lepas ? 18 : 22, k.tegang); this.kanan.arahLengan(); this.akar.updateMatrixWorld(true);
    // titik cubit = rata-rata ujung jempol dan telunjuk
    const u = i => { const L = this.kanan.s[i]; return L[L.length - 1].o.getWorldPosition(new V3()); }; const a = u(0), b = u(1); this.jarakJepit = a.distanceTo(b); this.cubit.copy(a).lerp(b, .5); this.ofs.copy(ka.worldToLocal(this.cubit.clone())); this.jarakPasak = this.akar.localToWorld(pasak.clone()).distanceTo(this.cubit); const kv = this.akar.worldToLocal(this.cubit.clone());
    // jalur benang di tangan: gulungan -> jari. Dipakai main.js sebagai pangkal SATU benang yang sama sampai layangan
    const kn = kv.clone().sub(G.position).applyQuaternion(G.quaternion.clone().invert()), sk = Math.atan2(kn.z * .5, Math.max(kn.y, .02)), di = (x, r) => new V3(x, Math.cos(sk) * r, Math.sin(sk) * r).applyQuaternion(G.quaternion).add(G.position), kel = di(.03 * Math.sin(this.putaran * .11), this.g.r); this.gg = redam(this.gg ?? 0, k.gulung ? 1 : 0, 11, dt); const jari = kv.clone().lerp(kel, this.gg), sag = (.008 + .07 * (1 - Math.exp(-this.sisa / 1.6))) * (1 - this.gg);
    const bibir = di(...this.g.bibir).lerp(kel, this.gg); // lewat bibir piringan, tidak menembusnya
    this.jalur = [kel, bibir, bibir.clone().lerp(jari, .5).add(new V3(0, -Math.cos(k.pitch), Math.sin(k.pitch)).multiplyScalar(sag)), jari]; this.keluar = jari;
  }
}
