import { T, clamp, lerp, redam, halus } from './bantu.js';
import { buatGulungan } from './gulungan.js';
const V3 = T.Vector3, Q = T.Quaternion, E = T.Euler, JARI = ['thumb', 'index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'];
// tekukan tiap jari: [pangkal, tengah, ujung, renggang] dalam radian. Urutan: jempol, telunjuk, tengah, manis, kelingking
const POSE = {
  genggam: [[.25, .55, .5, -.32], [1.05, 1.25, .7, 0], [1.12, 1.3, .75, 0], [1.16, 1.3, .75, 0], [1.2, 1.25, .7, 0]],
  cubit: [[.12, .32, .42, -.16], [.62, .95, .42, 0], [.78, 1.05, .5, 0], [.95, 1.15, .6, -.02], [1.05, 1.15, .6, -.05]],
  cubitKuat: [[.2, .42, .55, -.2], [.72, 1.05, .55, 0], [1.02, 1.25, .7, 0], [1.15, 1.3, .75, 0], [1.2, 1.25, .7, 0]],
  longgar: [[-.02, .18, .2, -.02], [.36, .55, .28, .05], [.42, .6, .3, .01], [.5, .66, .34, -.03], [.56, .66, .34, -.09]],
  engkol: [[.2, .42, .4, -.22], [.8, 1.1, .5, 0], [.9, 1.15, .55, 0], [1.05, 1.2, .6, 0], [1.12, 1.15, .6, -.03]],
};
let pr; const pori = tex => { if (!pr) { pr = tex.pori_n.clone(); pr.repeat.set(3.2, 3.2); } return pr; };
function kemejaTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#37516e'; g.fillRect(0, 0, 256, 256); const s = (x, w, a) => { g.fillStyle = a; g.fillRect(x, 0, w, 256); g.fillRect(0, x, 256, w); }; s(0, 44, '#1f3350a0'); s(128, 44, '#1f3350a0'); s(64, 10, '#d8c9a6b0'); s(192, 10, '#d8c9a6b0'); s(100, 5, '#b04a36c0'); s(228, 5, '#b04a36c0'); g.globalAlpha = .12; for (let i = 0; i < 256; i += 2) { g.fillStyle = i % 4 ? '#fff' : '#000'; g.fillRect(i, 0, 1, 256); g.fillRect(0, i, 256, 1); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }

class Tangan {
  constructor(glb, tex, kiri, bajuTex) {
    this.kiri = kiri; this.grup = new T.Group(); const cm = this.cm = new T.Group(); cm.scale.x = kiri ? -1 : 1; this.grup.add(cm);
    const sc = glb.clone(true), b = {}; let mesh; const src = {}; glb.traverse(o => { if (o.isSkinnedMesh) src.m = o; }); sc.traverse(o => { b[o.name] = o; if (o.isSkinnedMesh) mesh = o; });
    mesh.bind(new T.Skeleton(src.m.skeleton.bones.map(q => b[q.name]), src.m.skeleton.boneInverses.map(m => m.clone())), src.m.bindMatrix); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; this.mesh = mesh;
    // kulit: sedikit lebih merah di ujung jari dan buku jari
    const g = mesh.geometry = mesh.geometry.clone(), n = g.attributes.position.count, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, warna = new Float32Array(n * 3), nm = mesh.skeleton.bones.map(q => q.name); for (let i = 0; i < n; i++) { let u = 0; for (let k = 0; k < 4; k++) { const a = nm[si.getComponent(i, k)], w = sw.getComponent(i, k); u += w * (/tip|distal/.test(a) ? 1 : /intermediate/.test(a) ? .45 : /proximal/.test(a) ? .3 : 0); } warna.set([1, 1 - .13 * u, 1 - .16 * u], i * 3); } g.setAttribute('color', new T.BufferAttribute(warna, 3));
    const kulit = this.kulit = new T.MeshPhysicalMaterial({ color: 0xab7356, vertexColors: true, roughness: .58, normalMap: pori(tex), normalScale: new T.Vector2(.2, .2), sheen: .35, sheenRoughness: .5, sheenColor: new T.Color(0xe08060), envMapIntensity: .8 }); mesh.material = kulit;
    // susun rantai tulang supaya jari menekuk seperti sendi sungguhan
    sc.updateMatrixWorld(true); const pg = b['wrist']; this.s = JARI.map(j => { const L = (j === 'thumb' ? ['metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip'] : ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip']).map(q => b[`${j}-${q}`]); let a = pg; for (const q of L) { a.attach(q); a = q; } return L.map(o => ({ o, q: o.quaternion.clone() })); });
    const inv = pg.matrixWorld.clone().invert(), dalam = new T.Group(); dalam.applyMatrix4(inv); dalam.add(sc); cm.add(dalam); this.kini = JSON.parse(JSON.stringify(POSE.longgar)); this.pasang();
    // lengan bawah, gelang, dan lengan kemeja
    const L = this.lengan = new T.Group(); this.grup.add(L); const tabung = (a, z0, z1, rf, m, sisi = 28) => { const N = 30, P = [], U = [], I = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= sisi; j++) { const t = i / N, z = lerp(z0, z1, t), q = j / sisi * 6.2832, [rx, ry] = rf(t, q); P.push(Math.cos(q) * rx, Math.sin(q) * ry, z); U.push(j / sisi * a, z * a * 4.2); if (i < N && j < sisi) { const k = i * (sisi + 1) + j; I.push(k, k + 1, k + sisi + 1, k + 1, k + sisi + 2, k + sisi + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(P.length).fill(1), 3)); g.setIndex(I); g.computeVertexNormals(); const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; L.add(q); return q; };
    tabung(2, -.004, .34, t => [lerp(.0285, .046, t ** .8), lerp(.0215, .042, t ** .8)], kulit);
    const baju = new T.MeshStandardMaterial({ map: bajuTex, normalMap: tex.kain_n, normalScale: new T.Vector2(.5, .5), roughness: .92, side: T.DoubleSide }), lp = kiri ? 1.3 : 4.1;
    tabung(2, .098, .5, (t, q) => { const f = 1 + .05 * Math.sin(t * 38 + Math.sin(q * 2 + lp) * 1.8) * Math.min(1, t * 6) + .03 * Math.sin(q * 5 + t * 17 + lp), r = lerp(.047, .066, t); return [r * f, r * .93 * f]; }, baju, 40);
    tabung(2, .09, .128, (t, q) => { const f = 1 + .014 * Math.sin(q * 3 + lp), r = .0505 + .0022 * Math.sin(t * Math.PI); return [r * f, r * .94 * f]; }, baju, 40); // gulungan manset
    if (kiri) { const k = tabung(2, .012, .034, () => [.0312, .0246], new T.MeshStandardMaterial({ color: 0x2a2320, roughness: .7 })); const jam = new T.Mesh(new T.CylinderGeometry(.0165, .0172, .008, 36), new T.MeshStandardMaterial({ color: 0xb9bec4, metalness: .9, roughness: .25 })); jam.position.set(0, .0262, .023); const muka = new T.Mesh(new T.CylinderGeometry(.0138, .0138, .0085, 36), new T.MeshStandardMaterial({ color: 0x11161c, roughness: .15 })); muka.position.copy(jam.position).y += .0004; for (const [r, l] of [[.6, .009], [-1.4, .0065]]) { const j = new T.Mesh(new T.BoxGeometry(.0009, .0004, l), new T.MeshBasicMaterial({ color: 0xf4f0e6 })); j.position.copy(jam.position).y += .0049; j.rotation.y = r; j.translateZ(-l / 2.2); L.add(j); } jam.castShadow = true; L.add(jam, muka); }
    else for (const [z, w] of [[.014, 0xa8382a], [.0205, 0xe8dcc0]]) { const h = new T.Mesh(new T.TorusGeometry(.0268, .0029, 8, 40), new T.MeshStandardMaterial({ color: w, roughness: .9, normalMap: tex.kain_n })); h.scale.set(1.13, .87, 1); h.position.z = z; h.castShadow = true; L.add(h); }
    this.siku = new V3(kiri ? -.3 : .32, -.46, .06);
  }
  pasang() { const q = new Q(), e = new E(); this.s.forEach((L, j) => { const [a, b, c, r] = this.kini[j]; const sd = j === 0 ? [[a, r], [b, 0], [c, 0]] : [null, [a, r], [b, 0], [c, 0]]; sd.forEach((v, i) => { if (v && L[i]) L[i].o.quaternion.copy(L[i].q).multiply(q.setFromEuler(e.set(-v[0], v[1], 0, 'YXZ'))); }); }); }
  menuju(pose, dt, k = 12, tegang = 0) { const P = POSE[pose]; this.kini.forEach((s, j) => s.forEach((v, i) => s[i] = redam(v, P[j][i] + (i < 3 ? tegang * .05 : 0), k * (1 + j * .06), dt))); this.pasang(); }
  // arahkan lengan dari pergelangan ke siku di luar layar
  arahLengan() { const s = this.siku.clone().sub(this.grup.position); const q = new Q().setFromUnitVectors(new V3(0, 0, 1), s.normalize()); this.lengan.quaternion.copy(this.grup.quaternion).invert().multiply(q); }
}
/** Dua tangan, gulungan, dan semua gerakannya. Semua letak dalam ruang kamera. */
export class SepasangTangan {
  constructor(tex) {
    this.scene = new T.Scene(); this.akar = new T.Group(); this.scene.add(this.akar); const k = kemejaTex(); this.kiri = new Tangan(tex.tangan.scene, tex, true, k); this.kanan = new Tangan(tex.tangan.scene, tex, false, k); this.akar.add(this.kiri.grup, this.kanan.grup); this.tex = tex;
    this.h = new T.Vector2(); this.fase = 0; this.w = { tarik: 0, ulur: 0, gulung: 0, lihat: 0 }; this.putaran = 0; this.engkol = 0; this.t = 0; this.turun = 1; this.pegang = 0; this.lempar = 0; this.getar = 0; this.cubit = new V3(); this.pangkal = new V3(); this.gantiGulungan('kaleng');
    this.benang = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ color: 0xf5efdf, roughness: .7 })); this.benang.frustumCulled = false; this.benang.castShadow = true; this.akar.add(this.benang); this.tempat = new T.Group(); this.akar.add(this.tempat);
    this.posKi = new V3(-.17, -.215, -.33); this.posKa = new V3(.15, -.17, -.33); this.kiri.grup.position.copy(this.posKi); this.kanan.grup.position.copy(this.posKa);
  }
  gantiGulungan(j) { if (this.g) this.akar.remove(this.g.grup); this.g = buatGulungan(j, this.tex); this.akar.add(this.g.grup); this.g.isi(.8); }
  /** k: {hx,hy,tarik,ulur,gulung (0..1), dL, tegang 0..1, beban, hembus, jalan, isi, arahBenang(V3 ruang kamera), adaBenang, pitch} */
  langkah(dt, k) {
    const w = this.w, t = this.t += dt; for (const a of ['tarik', 'ulur', 'gulung']) w[a] = redam(w[a], k[a], 11, dt); this.h.x = redam(this.h.x, k.hx, 14, dt); this.h.y = redam(this.h.y, k.hy, 14, dt);
    this.fase = k.tarik > .05 ? (this.fase + dt * k.lajuTarik) % 1 : redam(this.fase, this.fase > .5 ? 1 : 0, 5, dt) % 1; const f = this.fase;
    // satu ayunan tarik: jangkau ke depan, tarik ke badan, buka jari, kembali
    const maju = f < .6 ? 1 - halus(f, 0, .6) : halus(f, .66, 1), lepas = f > .58 && f < .97 ? 1 : 0; this.menarik = k.tarik > .05 && f < .6 ? Math.sin(f / .6 * Math.PI) : 0;
    this.engkol += (k.gulung > .05 ? k.dL * -1 : 0) / Math.max(.02, this.g.r) * dt * .35; this.putaran += -k.dL / Math.max(.02, this.g.r) * dt * .35;
    this.getar = redam(this.getar, k.tegang * .0011 + k.beban * .004 + k.hembus * .0012, 8, dt); const gt = (a, s) => (Math.sin(t * 31 * s + a) + Math.sin(t * 47 * s + a * 2)) * this.getar, nf = Math.sin(t * 1.5) * .0035, lj = Math.sin(k.langkahKaki * Math.PI) * .008 * k.jalan;
    const hx = this.h.x, hy = this.h.y, tr = k.tegang * .018, bawah = -this.turun * .42 - clamp(k.pitch, -.6, 1) * .02;
    // kiri memegang gagang gulungan
    const ki = this.kiri.grup, pk = new V3(-.205 + hx * .05, -.172 + hy * .035 + nf + lj + bawah, -.36 - tr * .4 + w.gulung * .012); ki.position.lerp(pk, 1 - Math.exp(-18 * dt)); ki.position.x += gt(1, .7) * .5; ki.quaternion.slerp(new Q().setFromEuler(new E(.34 - w.ulur * .1 + hy * .1, -.42 + hx * .12, .2 - hx * .1, 'YXZ')), 1 - Math.exp(-14 * dt));
    this.kiri.menuju('genggam', dt, 12, k.tegang); this.kiri.arahLengan();
    const gag = new V3(.004, -.0415, -.088).applyQuaternion(ki.quaternion).add(ki.position); const G = this.g.grup; G.quaternion.copy(ki.quaternion).multiply(new Q().setFromEuler(new E(0, .06, .0))); G.position.copy(new V3(this.g.jenis === 'modern' ? .125 : .122, 0, 0).applyQuaternion(G.quaternion)).add(gag); this.g.putar.rotation.x = this.putaran; this.g.isi(k.isi); G.updateMatrix();
    // kanan: cubit benang, menarik, mengulur, atau mengengkol
    const dasar = new V3(.135 + hx * .115, -.105 + hy * .085 + nf * 1.2 + lj * .8 + bawah, -.36 - tr); const tarik = new V3(-.012, -.045, .085).multiplyScalar(1 - maju).add(new V3(-.02, .035, -.075).multiplyScalar(maju)); dasar.addScaledVector(tarik, w.tarik); dasar.add(new V3(-.015, .03 + Math.sin(t * 13) * .003, -.055).multiplyScalar(w.ulur));
    const sudut = this.putaran, er = this.g.engkolR, pasak = new V3(this.g.jenis === 'modern' ? .092 : .074, Math.cos(sudut) * er, Math.sin(sudut) * er).applyQuaternion(G.quaternion).add(G.position), qE = new Q().setFromEuler(new E(.18, .75, .15, 'YXZ')), tE = pasak.clone().sub(new V3(-.026, -.04, -.098).applyQuaternion(qE)); dasar.lerp(tE, w.gulung);
    if (this.pegang > .01) dasar.lerp(new V3(.2, -.1 + this.lempar * .12, -.36 - this.lempar * .16), this.pegang * (1 - this.turun)); const ka = this.kanan.grup; ka.position.lerp(dasar, 1 - Math.exp(-(17 + w.gulung * 40) * dt)); ka.position.x += gt(0, 1); ka.position.y += gt(2, 1);
    const qK = new Q().setFromEuler(new E(.42 + hy * .28 - w.tarik * (1 - maju) * .5 - this.lempar * .5, .5 - hx * .3, .62 - hx * .28 + w.tarik * .1, 'YXZ')).slerp(qE, w.gulung); ka.quaternion.slerp(qK, 1 - Math.exp(-15 * dt));
    this.kanan.menuju(w.gulung > .5 ? 'engkol' : k.ulur > .3 || (k.tarik > .3 && lepas) ? 'longgar' : k.tegang > .55 || k.tarik > .3 ? 'cubitKuat' : 'cubit', dt, lepas ? 20 : 13, k.tegang); this.kanan.arahLengan(); this.akar.updateMatrixWorld(true);
    // titik cubit = rata-rata ujung jempol dan telunjuk
    const u = i => { const L = this.kanan.s[i]; return L[L.length - 1].o.getWorldPosition(new V3()); }; const a = u(0), b = u(1); this.cubit.copy(a).lerp(b, .5); const kv = this.akar.worldToLocal(this.cubit.clone());
    // benang dari gulungan ke cubitan, lalu keluar ke arah layangan
    const r = this.g.r, kel = new V3(.0, r, -.004).applyQuaternion(G.quaternion).add(G.position), titik = [kel, kel.clone().lerp(kv, .5).add(new V3(0, -.012 * (1 - k.tegang * .7) - .012 * w.ulur, 0)), kv, kv.clone().addScaledVector(k.arahBenang, .25), kv.clone().addScaledVector(k.arahBenang, 1.2)]; if (w.gulung > .5) { titik.length = 1; for (const q of [.1, .4, 1.2]) titik.push(kel.clone().addScaledVector(k.arahBenang, q)); this.keluar = kel; } else this.keluar = kv;
    this.benang.visible = k.adaBenang; this.benang.geometry.dispose(); this.benang.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(titik, false, 'chordal'), 36, .00075, 5);
    this.tempat.position.copy(kv);
  }
}
