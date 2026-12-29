import { T, acak, matriks, pipa, ANGIN_U, clamp } from './bantu.js';
import { mergeGeometries } from '../pustaka/three.min.js';
const V3 = T.Vector3;
// kartu daun: sudut atlas 0 rimbun, 1 semak, 2 kelapa, 3 pisang
function kartu(w, h, sudut, ruas = 1, lengkung = 0, lipat = 0) {
  const g = new T.PlaneGeometry(w, h, lipat ? 2 : 1, ruas); g.translate(0, h / 2, 0); const p = g.attributes.position, uv = g.attributes.uv, u0 = (sudut % 2) * .5, v0 = sudut < 2 ? .5 : 0;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / h, a = lengkung * t; const r = lengkung ? h / lengkung : 0;
    if (lengkung) { p.setY(i, Math.sin(a) * r); p.setZ(i, (1 - Math.cos(a)) * r); }
    if (lipat) { const x = Math.abs(p.getX(i)); p.setY(i, p.getY(i) - x * lipat * Math.sin(a)); p.setZ(i, p.getZ(i) + x * lipat * Math.cos(a)); }
    uv.setXY(i, u0 + .004 + uv.getX(i) * .492, v0 + .004 + uv.getY(i) * .492);
  }
  return g;
}
function normalPusat(g, c, atas = .35) { const p = g.attributes.position, n = g.attributes.normal, v = new V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).sub(c).normalize(); v.y += atas; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } }
function pohonRindang(seed, tinggi = 9, kartuN = 190, jauh = false) {
  const r = acak(seed), batang = [], ujung = [];
  const cabang = (a, arah, pj, j, d) => {
    const m = a.clone().addScaledVector(arah, pj * .5).add(new V3((r() - .5) * pj * .18, 0, (r() - .5) * pj * .18)), b = a.clone().addScaledVector(arah, pj); batang.push(pipa([a.toArray(), m.toArray(), b.toArray()], j, j * .62, jauh ? 4 : d ? 5 : 9, jauh ? 1 : d ? 4 : 7));
    if (d >= 2) { ujung.push(b); return; } const n = d ? 3 : 5; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + r(), s = .55 + r() * .5; cabang(b.clone().lerp(m, r() * .35), new V3(Math.cos(t) * s, .55 + r() * .5, Math.sin(t) * s).normalize(), pj * (.62 + r() * .2), j * .55, d + 1); }
  };
  cabang(new V3(0, -.2, 0), new V3((r() - .5) * .12, 1, (r() - .5) * .12).normalize(), tinggi * .34, tinggi * .034, 0);
  const c = ujung.reduce((a, b) => a.add(b), new V3()).divideScalar(ujung.length); c.y -= tinggi * .06; const daun = [];
  for (let i = 0; i < kartuN; i++) { const u = ujung[Math.floor(r() * ujung.length)], s = tinggi * (.24 + r() * .15) * (jauh ? 1.35 : 1), g = kartu(s, s, 0); g.translate(0, -s / 2, 0); g.applyMatrix4(matriks(u.x + (r() - .5) * tinggi * .36, u.y + (r() - .45) * tinggi * .26, u.z + (r() - .5) * tinggi * .36, (r() - .5) * 1.6, r() * 6.28, r() * 6.28)); daun.push(g); }
  const d = mergeGeometries(daun); normalPusat(d, c); return { batang: mergeGeometries(batang), daun: d };
}
function kelapa(seed, tinggi = 11, jauh = false) {
  const r = acak(seed), l = 1 + r() * 1.6, P = [[0, -.3, 0], [l * .15, tinggi * .3, 0], [l * .55, tinggi * .7, 0], [l, tinggi, 0]], b = jauh ? pipa(P, .2, .11, 4, 5) : pipa(P, .2, .11, 8, 16), daun = [], np = jauh ? 17 : 28;
  const p = b.attributes.position; if (!jauh) for (let i = 0; i <= 16; i++) if (i % 2) for (let j = 0; j <= 8; j++) { const q = i * 9 + j; p.setX(q, p.getX(q) + (j / 8 - .5) * .02); }
  for (let i = 0; i < np; i++) { const lap = i / np, g = kartu(jauh ? 2.1 : 1.75, 4 + r() * .8, 2, jauh ? 3 : 7, 1.35 + lap * .9, .5); g.applyMatrix4(matriks(l, tinggi - .05, 0, .12 + lap * 1.3, i * 2.4 + r() * .3, 0)); daun.push(g); }
  const d = mergeGeometries(daun); normalPusat(d, new V3(l, tinggi - 1.6, 0), .5); if (jauh) return { batang: b, daun: d }; const bh = [];
  for (let i = 0; i < 7; i++) { const g = new T.IcosahedronGeometry(.15, 0); g.scale(1, 1.25, 1); g.translate(l + Math.cos(i * .9) * .27, tinggi - .3 - (i % 3) * .12, Math.sin(i * .9) * .27); bh.push(g); }
  return { batang: b, daun: d, buah: mergeGeometries(bh) };
}
function pisang(seed) {
  const r = acak(seed), daun = [], b = []; for (let k = 0; k < 3; k++) { const x = (r() - .5) * 1.7, z = (r() - .5) * 1.7, h = 1.7 + r() * 1.1; b.push(pipa([[x, -.2, z], [x + .05, h * .5, z], [x + .1, h, z]], .15, .09, 7, 4)); for (let i = 0; i < 7; i++) { const g = kartu(.72, 2 + r() * .6, 3, 6, .9 + r() * .8, .22); g.applyMatrix4(matriks(x + .1, h - .1, z, .22 + (i / 7) * .75, i * 2.4 + r(), 0)); daun.push(g); } }
  const d = mergeGeometries(daun); normalPusat(d, new V3(0, 1.4, 0), .6); return { batang: mergeGeometries(b), daun: d };
}
function semak(seed) { const r = acak(seed), L = []; for (let i = 0; i < 22; i++) { const s = .7 + r() * .5, g = kartu(s, s, 1); g.translate(0, -s / 2, 0); g.applyMatrix4(matriks((r() - .5) * 1.1, .3 + r() * .55, (r() - .5) * 1.1, (r() - .5) * 1.3, r() * 6.28, r() * 6.28)); L.push(g); } const d = mergeGeometries(L); normalPusat(d, new V3(0, -.1, 0), .5); return { daun: d }; }

export function bahanDaun(tex, k = 1) {
  const m = new T.MeshStandardMaterial({ map: tex.daun, alphaTest: .36, side: T.DoubleSide, roughness: .72, envMapIntensity: .8 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ANGIN_U); s.vertexShader = 'uniform float uT; uniform vec2 uW;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float fs=0.; vec3 pd=vec3(0.);
      #ifdef USE_INSTANCING
        pd=instanceMatrix[3].xyz; fs=pd.x*.3+pd.z*.21;
      #endif
      float kw=min(length(uW),12.)/6.; float hg=max(0.,position.y); float q=uT*(1.1+kw*.5)+fs;
      float ay=${(.012 * k).toFixed(4)}*hg*kw*(1.+.8*sin(q)+.4*sin(q*2.3+hg*.4));
      float ge=.035*kw*sin(uT*5.+position.x*3.1+position.z*2.7+fs*3.);
      vec3 wd=vec3(uW.x,0.,uW.y)/max(.1,length(uW));
      #ifdef USE_INSTANCING
        wd=normalize(wd*mat3(instanceMatrix));
      #endif
      transformed+=wd*ay+vec3(ge,ge*.5,-ge)*min(1.,hg);`);
    // daun tembus cahaya: sisi yang membelakangi matahari tetap hijau terang
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\n float tb=pow(max(0.,dot(-normal,directionalLights[0].direction))*.55+.08,1.2); reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.9,1.05,.35)*tb*directionalLights[0].color*.13;\n#endif');
  };
  return m;
}
/** daftar: [jenis, x, z, skala] */
export function tanam(scene, tex, daftar, tinggi, kualitas) {
  const buat = q => { const N = q ? [34, 55, 90][kualitas] : [90, 150, 210][kualitas]; return { rindang: pohonRindang(3, 9, N, q), rindang2: pohonRindang(11, 7.5, N, q), rindang3: pohonRindang(29, 11, N, q), kelapa: kelapa(5, 11, q), kelapa2: kelapa(8, 13.5, q), pisang: pisang(4), semak: semak(6), semak2: semak(9) }; };
  const kulit = new T.MeshStandardMaterial({ map: tex.kulit, normalMap: tex.kulit_n, roughness: .95 }), hijau = new T.MeshStandardMaterial({ map: tex.kulit, color: 0xa9c06a, roughness: .7 }), buah = new T.MeshStandardMaterial({ color: 0x8a9a38, roughness: .5 }), daun = bahanDaun(tex);
  const r = acak(77), c = new T.Color(), grup = new T.Group();
  for (const jauh of [false, true]) { const jenis = buat(jauh); for (const j in jenis) {
    const L = daftar.filter(d => d[0] === j && Math.hypot(d[1], d[2] + 15) > 78 === jauh); if (!L.length) continue; const M = L.map(([, x, z, s = 1]) => matriks(x, tinggi(x, z) - .08, z, 0, r() * 6.28, 0, [s, s * (.92 + r() * .16), s]));
    for (const [bg, geo] of Object.entries(jenis[j])) {
      const m = new T.InstancedMesh(geo, bg === 'daun' ? daun : bg === 'buah' ? buah : j === 'pisang' ? hijau : kulit, L.length); M.forEach((q, i) => m.setMatrixAt(i, q));
      if (bg === 'daun') L.forEach((_, i) => { const k = .8 + r() * .36; m.setColorAt(i, c.setRGB(k * (.92 + r() * .2), k, k * .86)); });
      m.castShadow = !jauh; m.receiveShadow = !jauh && (bg !== 'daun' || kualitas > 1); m.computeBoundingSphere(); grup.add(m);
    }
  } }
  scene.add(grup); return grup;
}
/** Rumpun rumput mengikuti pemain: letaknya dibungkus di shader, jadi tidak ada tepi yang terlihat. */
export function rumput(scene, petaTinggi, petaTanah, ukuran, kualitas) {
  const jml = [5000, 20000, 42000][kualitas], P = [30, 46, 58][kualitas], r = acak(5), pos = [], tip = [], bl = kualitas ? 6 : 5;
  for (let b = 0; b < bl; b++) { const a = b / bl * 6.28 + r(), d = .02 + r() * .1, x = Math.cos(a) * d, z = Math.sin(a) * d, h = .6 + r() * .5, w = .013 + r() * .008, l = .12 + r() * .3, ca = Math.cos(a), sa = Math.sin(a), q = (s, t) => { const k = w * (1 - t * .6) * s; pos.push(x - sa * k + ca * l * t * t * h, h * t, z + ca * k + sa * l * t * t * h); tip.push(t); };
    q(-1, 0); q(1, 0); q(1, .55); q(-1, 0); q(1, .55); q(-1, .55); q(-1, .55); q(1, .55); q(0, 1); }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('tip', new T.Float32BufferAttribute(tip, 1));
  const o = new Float32Array(jml * 4); for (let i = 0; i < jml; i++) o.set([r() * P, r() * P, r() * 6.28, r()], i * 4); g.setAttribute('ofs', new T.InstancedBufferAttribute(o, 4)); g.instanceCount = jml;
  const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .85, envMapIntensity: .7 }), U = { uK: { value: new T.Vector3() }, uH: { value: petaTinggi }, uS: { value: petaTanah }, ...ANGIN_U };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = `uniform vec3 uK; uniform sampler2D uH,uS; uniform float uT; uniform vec2 uW; attribute vec4 ofs; attribute float tip; varying vec3 vC;\n` + s.vertexShader.replace('#include <begin_vertex>', `
      const float P=${P.toFixed(1)}; vec2 b=mod(ofs.xy-uK.xz,P)-P*.5; vec2 w=b+uK.xz; vec2 uv2=w/${ukuran.toFixed(1)}+.5; vec4 sp=texture2D(uS,uv2); float hh=texture2D(uH,uv2).r;
      float d=length(b); float k=(1.-smoothstep(P*.32,P*.5,d))*(1.-smoothstep(.12,.42,sp.r+(ofs.w-.5)*.25))*(1.-step(.3,sp.b));
      float tg=mix(.17,.62,smoothstep(.2,.8,sp.g+(ofs.w-.5)*.4))*(.65+ofs.w*.7); k*=step(.02,k);
      float ca=cos(ofs.z),sa=sin(ofs.z); vec3 q=position; q.xz=mat2(ca,-sa,sa,ca)*q.xz; float lb=mix(1.,.62,smoothstep(.2,.8,sp.g)); 
      float kw=min(length(uW),12.)/6.; float gl=sin(dot(w,uW)*.16-uT*2.6)*.5+.5; float ln=(.12+.5*gl)*kw*tip*tip*tg*1.1+sin(uT*6.+ofs.w*40.)*.03*tip*tg;
      vec2 wd=uW/max(.1,length(uW)); vec3 transformed=vec3(w.x,hh-.015,w.y)+vec3(q.x*lb,q.y*tg,q.z*lb)*k; transformed.xz+=wd*ln*k; transformed.y-=ln*ln*k;
      float vr=ofs.w; vC=mix(vec3(.085,.115,.022),mix(vec3(.165,.27,.045),vec3(.33,.32,.10),smoothstep(.8,1.,vr)),tip)*(.8+.4*fract(vr*7.)); vC*=1.+gl*tip*.22*kw;`);
    s.fragmentShader = 'varying vec3 vC;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vC;').replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); };
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; scene.add(mesh); mesh.ikut = p => U.uK.value.copy(p); return mesh;
}
/** Padi berbaris di petak sawah */
export function padi(scene, petak, kualitas) {
  const r = acak(8), pos = [], tip = []; for (let b = 0; b < 5; b++) { const a = b * 1.26, h = .75 + r() * .3, w = .024, l = .16 + r() * .2, ca = Math.cos(a), sa = Math.sin(a), q = (s, t) => { pos.push(-sa * w * s * (1 - t) + ca * (.03 + l * t * t), h * t, ca * w * s * (1 - t) + sa * (.03 + l * t * t)); tip.push(t); }; q(-1, 0); q(1, 0); q(1, .6); q(-1, 0); q(1, .6); q(-1, .6); q(-1, .6); q(1, .6); q(0, 1); }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('tip', new T.Float32BufferAttribute(tip, 1)); const o = [], js = [1.05, .78, .6][kualitas];
  for (const p of petak) if (p.x0 < 95 || kualitas) for (let x = p.x0 + .5; x < p.x1 - .3; x += js) for (let z = p.z0 + .5; z < p.z1 - .3; z += js) o.push(x + (r() - .5) * .12, z + (r() - .5) * .12, p.y, p.tua * .7 + r() * .3);
  g.setAttribute('ofs', new T.InstancedBufferAttribute(new Float32Array(o), 4)); g.instanceCount = o.length / 4;
  const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .8, envMapIntensity: .7 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, ANGIN_U); s.vertexShader = 'uniform float uT; uniform vec2 uW; attribute vec4 ofs; attribute float tip; varying vec3 vC;\n' + s.vertexShader.replace('#include <begin_vertex>', `float a=fract(sin(dot(ofs.xy,vec2(12.9,78.2)))*43758.5)*6.28; vec3 q=position*${(js * 1.55).toFixed(2)}*1.25; q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz; q.y=position.y*.95; float kw=min(length(uW),12.)/6.; float gl=sin(dot(ofs.xy,uW)*.09-uT*2.)*.5+.5; vec3 transformed=q+vec3(ofs.x,ofs.z,ofs.y); transformed.xz+=uW/max(.1,length(uW))*(.05+.24*gl)*kw*tip*tip; vC=mix(vec3(.07,.12,.02),mix(vec3(.20,.38,.05),vec3(.52,.44,.10),ofs.w),tip)*(1.+.25*gl*tip);`); s.fragmentShader = 'varying vec3 vC;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb=vC;').replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); };
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
