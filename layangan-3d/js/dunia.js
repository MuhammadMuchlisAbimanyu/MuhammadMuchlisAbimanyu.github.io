import { T, clamp, lerp, halus, derau2, acak, matriks, ANGIN_U } from './bantu.js';
import { tanam, rumput, padi } from './tumbuhan.js';
import { Bangunan, kabel } from './kampung.js';
const UK = 640, JALAN = z => -58 + Math.sin(z * .018) * 9, SETAPAK = x => -6 + Math.sin(x * .07) * 5 + 4, D2R = Math.PI / 180;
export const MATAHARI = new T.Vector3(-.42, .72, .5).normalize();
const sawahDi = (x, z) => halus(x, 46, 50) * (1 - halus(x, 176, 182)) * halus(z, -152, -146) * (1 - halus(z, 60, 66));
export function tinggi(x, z) { // tanah bergelombang halus; rata di jalan dan sawah
  const d = Math.hypot(x, z + 20), g = (derau2(x * .045, z * .045) - .5) * .9 + (derau2(x * .13 + 9, z * .13) - .5) * .22, bukit = Math.pow(halus(d, 170, 320), 1.4) * (6 + derau2(x * .012, z * .012) * 22);
  const rt = Math.max(1 - halus(Math.abs(x - JALAN(z)), 3, 8), sawahDi(x, z)); return lerp(g, -.05, rt) + bukit * (1 - rt * .9);
}
const VS = 'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }';
const FS = `varying vec3 vD; uniform vec3 uM; uniform float uT,uBeku;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); float s=max(dot(d,uM),0.);
 vec3 c=mix(vec3(.60,.76,.88),vec3(.20,.46,.78),pow(smoothstep(0.,.42,y),.72)); c=mix(c,vec3(.085,.27,.60),smoothstep(.3,1.,y)); c=mix(c,vec3(.80,.86,.90),exp(-y*13.)*.8);
 c+=vec3(1.,.86,.62)*(pow(s,6.)*.09+pow(s,60.)*.22);
 if(uBeku<.5){ if(d.y>.02){ vec2 q=d.xz/(d.y+.16)*vec2(1.1,2.1)+vec2(uT*.004,uT*.0016); float ci=smoothstep(.5,.92,fb(q+fb(q*1.7)*1.1)); c=mix(c,vec3(.96,.97,1.),ci*.42*smoothstep(.04,.3,d.y)); } c+=vec3(1.,.95,.82)*(smoothstep(.99965,.9999,s)*5.+pow(s,900.)*.9); }
 if(d.y<0.) c=mix(c,vec3(.13,.15,.06)*1.1,smoothstep(0.,-.12,d.y)); gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export async function buatDunia(scene, renderer, tex, kualitas, lapor = () => { }) {
  const D = { tinggi }, r = acak(12);
  // langit dan cahaya langit
  const uL = { uM: { value: MATAHARI }, uT: { value: 0 }, uBeku: { value: 0 } }, langit = new T.Mesh(new T.SphereGeometry(1, 40, 24), new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: uL, side: T.BackSide, depthWrite: false })); langit.scale.setScalar(900); langit.frustumCulled = false; langit.renderOrder = -10;
  const sl = new T.Scene(), l2 = langit.clone(); l2.material = langit.material.clone(); l2.material.uniforms = { ...uL, uBeku: { value: 1 } }; l2.material.toneMapped = false; l2.scale.setScalar(50); sl.add(l2); const pm = new T.PMREMGenerator(renderer); D.env = scene.environment = pm.fromScene(sl, 0, .1, 100).texture; pm.dispose(); scene.environmentIntensity = .95;
  scene.add(langit); scene.fog = new T.FogExp2(0xb4cbdc, .0029);
  const sun = D.sun = new T.DirectionalLight(0xffeed0, 4.3); const B = [38, 52, 62][kualitas]; Object.assign(sun.shadow.camera, { left: -B, right: B, top: B, bottom: -B, near: 1, far: 190 }); sun.shadow.mapSize.setScalar([1024, 2048, 4096][kualitas]); sun.shadow.bias = -.0004; sun.shadow.normalBias = .06; sun.shadow.radius = 2.5; sun.castShadow = true; scene.add(sun, sun.target);
  lapor('Meratakan lapangan', .35); await 0;
  // peta tinggi dan peta jenis tanah: r = tanah, g = rumput panjang, b = sawah
  const n = 512, hd = new Float32Array(n * n * 4), sd = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ((i + .5) / n - .5) * UK, z = ((j + .5) / n - .5) * UK, k = (j * n + i) * 4, ds = derau2(x * .35, z * .35); hd[k] = tinggi(x, z); hd[k + 3] = 1;
    let t = 1 - halus(Math.abs(x - JALAN(z)), 2.2, 4 + ds * 1.4); if (x > JALAN(z) && x < 48) t = Math.max(t, (1 - halus(Math.abs(z - SETAPAK(x)), .5, 1.9 + ds)) * .95);
    t = Math.max(t, halus(derau2(x * .09 + 4, z * .09 + 7), .8, .9) * .75 * (1 - halus(Math.hypot(x, z + 20), 40, 70)), (1 - halus(Math.hypot(x, z - 1), 1.2, 3.4)) * .8);
    if (x < JALAN(z) + 26 && x > JALAN(z) - 26 && Math.abs(z + 30) < 110) t = Math.max(t, halus(ds + derau2(x * .1, z * .1), 1, 1.35) * .85);
    const pj = Math.max(halus(derau2(x * .06 + 30, z * .06), .56, .76) * .9 * halus(Math.hypot(x, z + 2), 9, 22), halus(Math.hypot(x, z + 25), 52, 78)); sd.set([t * 255, pj * 255, sawahDi(x, z) * 255, 255], k);
  }
  const th = new T.DataTexture(hd, n, n, T.RGBAFormat, T.FloatType); th.needsUpdate = true; const halusF = renderer.extensions.has('OES_texture_float_linear'); th.minFilter = th.magFilter = halusF ? T.LinearFilter : T.NearestFilter;
  const ts = new T.DataTexture(sd, n, n); ts.minFilter = ts.magFilter = T.LinearFilter; ts.needsUpdate = true;
  const gt = new T.PlaneGeometry(UK, UK, 256, 256); gt.rotateX(-Math.PI / 2); const p = gt.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, tinggi(p.getX(i), p.getZ(i))); gt.computeVertexNormals();
  const mt = new T.MeshStandardMaterial({ roughness: .95, envMapIntensity: .75 }); mt.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uS: { value: ts }, tR: { value: tex.rumput }, tRn: { value: tex.rumput_n }, tT: { value: tex.tanah }, tTn: { value: tex.tanah_n } });
    s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader = 'varying vec3 vP; uniform sampler2D uS,tR,tRn,tT,tTn; float mT;\n' + s.fragmentShader.replace('#include <map_fragment>', `
      vec4 sp=texture2D(uS,vP.xz/${UK.toFixed(1)}+.5); vec2 u=vP.xz; vec3 r1=texture2D(tR,u*.42).rgb,r2=texture2D(tR,u*.071+.3).rgb,r3=texture2D(tR,u*.013).rgb; vec3 t1=texture2D(tT,u*.36).rgb,t2=texture2D(tT,u*.05).rgb;
      vec3 rr=r1*(r2/vec3(.16,.21,.035)*.5+.5)*mix(vec3(.82,.88,.8),vec3(1.32,1.16,.95),smoothstep(.1,.32,r3.g)); vec3 tt=t1*(t2/vec3(.33,.21,.11)*.5+.5); float lr=dot(r1,vec3(1.6)); mT=smoothstep(.34,.62,sp.r+(lr-.32)*-.5); 
      rr=mix(rr,rr*vec3(.72,.8,.62),sp.g*.6); diffuseColor.rgb*=mix(rr*1.5,tt*1.02,mT); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.055,.03),sp.b*.9);`)
      .replace('#include <normal_fragment_maps>', 'vec3 nn=mix(texture2D(tRn,vP.xz*.42).xyz,texture2D(tTn,vP.xz*.36).xyz,mT)*2.-1.; float jk=1.-smoothstep(10.,60.,length(vViewPosition)); normal=normalize(normal+(viewMatrix*vec4(nn.x,0.,-nn.y,0.)).xyz*.8*jk);'); };
  const tanah = new T.Mesh(gt, mt); tanah.receiveShadow = true; scene.add(tanah);
  D.rumput = rumput(scene, th, ts, UK, kualitas);
  lapor('Membangun kampung', .5); await new Promise(q => setTimeout(q));
  // --- kampung di sepanjang jalan sebelah kiri
  const b = new Bangunan(), cat = [0xf0dfba, 0x9fc4bd, 0xe6b48c, 0xf2ead8, 0xa9c08c, 0xe8cf7e, 0xc9d6dd, 0xe0a898], ku = [0x3f6b55, 0x6a4632, 0x2f5d73, 0x7a3b2c, 0xe8e2d2];
  const rumah = []; let i = 0; for (const z of [34, 15, -16, -34, -53, -73, -93, -114]) for (const sisi of [1, -1]) { if (sisi > 0 && (z === 15 || z === -114)) continue; const w = 7 + r() * 2.6, d = 6 + r() * 1.6, x = JALAN(z) + sisi * (9 + r() * 2.5); rumah.push([x, z]); b.rumah(x, tinggi(x, z), z + (r() - .5) * 3, -sisi * Math.PI / 2 + (r() - .5) * .14, { w, d, h: 2.8 + r() * .5, cat: cat[i % 8], kusen: ku[(i * 3) % 5], atap: [0xffffff, 0xe0d0c4, 0xf0c8b4][i % 3] }); i++; }
  for (const [x, z, p] of [[-26, -122, .1], [-6, -128, -.1], [16, -124, .2], [36, -134, -.2], [-20, 58, 3.1], [6, 64, 3.2], [30, 56, 2.9]]) { rumah.push([x, z]); b.rumah(x, tinggi(x, z), z, p, { w: 7.5 + r() * 2, cat: cat[i % 8], kusen: ku[i % 5], atap: [0xffffff, 0xe8d8cc][i % 2] }); i++; }
  b.warung(-37, tinggi(-37, 7), 7, Math.PI / 2 - .1); b.gubuk(63.2, .1, -34, .3); b.gubuk(110, .1, -78, -.4); b.gawang(-6, tinggi(-6, -46), -46); b.jemuran(-37, tinggi(-37, -25), -25); b.jemuran(-38, tinggi(-38, -62), -62);
  for (const [a, c] of [[[-34, 24], [-34, 11]], [[-34, -11], [-33, -44]], [[-33, -48], [-31, -104]], [[-28, 46], [40, 46]]]) b.pagar(a, c, tinggi);
  const tk = []; for (let z = 70; z > -170; z -= 30) { const x = JALAN(z) + 4.6, y = tinggi(x, z), q = 0; b.tiang(x, y, z, q); tk.push([-.8, 0, .8].map(a => [x + a, y + 7.94, z])); } b.selesai(scene, tex); kabel(scene, tk);
  // --- sawah: petak air, pematang, padi
  const petak = []; for (let a = 0; a < 6; a++) for (let c = 0; c < 9; c++) { const x0 = 50.5 + a * 21, z0 = -145 + c * 23; petak.push({ x0, x1: x0 + 19.6, z0, z1: z0 + 21.6, y: .02, tua: derau2(a * 1.7, c * 2.3) }); }
  const air = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x2c3018, roughness: .12, metalness: .1, envMapIntensity: .7 }), petak.length), pmt = new T.InstancedMesh(new T.CylinderGeometry(.5, .8, 1, 7, 1).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ map: tex.rumput, normalMap: tex.rumput_n, roughness: 1 }), petak.length * 2);
  petak.forEach((q, k) => { const mx = (q.x0 + q.x1) / 2, mz = (q.z0 + q.z1) / 2; air.setMatrixAt(k, matriks(mx, .02, mz, 0, 0, 0, [19.8, 1, 21.8])); pmt.setMatrixAt(k * 2, matriks(q.x0 - .7, -.05, mz, 0, 0, 0, [.8, .5, 23])); pmt.setMatrixAt(k * 2 + 1, matriks(mx, -.05, q.z0 - .7, 0, Math.PI / 2, 0, [.8, .5, 21])); }); air.receiveShadow = pmt.receiveShadow = true; scene.add(air, pmt); padi(scene, petak, kualitas);
  lapor('Menanam pohon', .65); await new Promise(q => setTimeout(q));
  // --- pohon: disusun menurut tempat, bukan disebar acak
  const L = [], bebas = (x, z, j) => rumah.every(([a, c]) => Math.hypot(a - x, c - z) > j) && Math.abs(x - JALAN(z)) > 4.5 && !(x > 47 && x < 180 && z > -150 && z < 64) && Math.hypot(x, z + 25) > 34, coba = (j, x, z, s, jr = 6.2) => { if (bebas(x, z, jr)) L.push([j, x, z, s]); };
  for (const [x, z, s, j] of [[-31, 10, 1.15, 'rindang'], [-30, -48, 1.05, 'rindang2'], [-27, 38, 1.1, 'rindang3'], [22, 41, 1.05, 'rindang'], [38, 30, 1, 'rindang2'], [42, -70, 1.1, 'rindang3'], [-24, -82, 1, 'rindang']]) L.push([j, x, z, s]);
  for (const [x, z] of [[-33, -8], [-36, -30], [-31, -66], [44, -20], [45, -44], [44, 8], [30, -96], [18, -104], [-12, -106], [5, -110], [40, -108], [-29, 26], [14, 48]]) L.push([r() > .5 ? 'kelapa' : 'kelapa2', x + r() * 2, z + r() * 2, .85 + r() * .25]);
  for (let k = 0; k < 110; k++) { const z = 95 - r() * 260, s = r() > .5 ? 1 : -1, x = JALAN(z) + s * (13 + r() * 26); if (x < -30) coba(['kelapa', 'rindang2', 'pisang', 'rindang', 'kelapa2', 'pisang'][k % 6], x, z, .75 + r() * .45, 7); }
  for (let k = 0; k < 70; k++) coba(['rindang', 'kelapa', 'rindang3', 'kelapa2', 'pisang'][k % 5], -30 + r() * 78, -112 - r() * 60, .8 + r() * .5, 7);
  for (let k = 0; k < 50; k++) coba(['rindang2', 'rindang', 'kelapa', 'pisang'][k % 4], -40 + r() * 90, 50 + r() * 60, .8 + r() * .5, 7);
  for (let k = 0; k < [126, 216, 324][kualitas]; k++) { const a = Math.floor(k / 9) * 2.4 + (r() - .5) * .34, d = 178 + (Math.floor(k / 9) % 4) * 26 + r() * 16; L.push([['rindang', 'rindang3', 'kelapa2', 'rindang2'][k % 4], Math.cos(a) * d + 30, Math.sin(a) * d - 30, 1 + r() * .8]); }
  for (let k = 0; k < 190; k++) { const a = r() * 6.283, d = 30 + r() * 40, x = Math.cos(a) * d * (x => 1)(), z = Math.sin(a) * d * 1.3 - 28; if (x > -34 && x < 46 && Math.abs(z - SETAPAK(x)) > 3 && derau2(x * .1, z * .1) > .45) L.push([k % 2 ? 'semak' : 'semak2', x, z, .5 + r() * .7]); else if (x < -40 && Math.abs(x - JALAN(z)) > 9) coba('semak', x, z, .7 + r() * .6, 5.5); }
  D.pohon = tanam(scene, tex, L, tinggi, kualitas);
  D.halang = L.filter(([j, x, z]) => x > -36 && x < 46 && z > -70 && z < 46).map(([j, x, z, s]) => [x, z, j.startsWith('semak') ? .55 * s : .7]); D.halang.push([-7.6, -46, .4], [-4.4, -46, .4]);
  // batu kecil
  const gb = new T.IcosahedronGeometry(1, 1), bp = gb.attributes.position; for (let k = 0; k < bp.count; k++) { const f = .75 + derau2(bp.getX(k) * 2 + 5, bp.getY(k) * 2 + bp.getZ(k) * 3) * .5; bp.setXYZ(k, bp.getX(k) * f, bp.getY(k) * f * .65, bp.getZ(k) * f); } gb.computeVertexNormals();
  const batu = new T.InstancedMesh(gb, new T.MeshStandardMaterial({ map: tex.dinding, normalMap: tex.dinding_n, color: 0x9a9488, roughness: .95 }), 170); for (let k = 0; k < 170; k++) { const a = r() * 6.28, d = 2.5 + r() * r() * 48, x = Math.cos(a) * d, z = Math.sin(a) * d - 6, s = .025 + r() * r() * .15; batu.setMatrixAt(k, matriks(x, tinggi(x, z) + s * .1, z, 0, r() * 6, 0, [s * 1.2, s, s])); } batu.castShadow = batu.receiveShadow = true; scene.add(batu);
  // --- gunung bertingkat, makin jauh makin memudar
  for (const [R, h, c, s] of [[620, 150, 0x7795ab, 1.7], [540, 78, 0x6b8d96, 3.3], [430, 38, 0x5f8372, 7]]) { const P = [], I = [], N = 180; for (let k = 0; k <= N; k++) { const a = k / N * 6.2832, u = k === N ? 0 : k, t = Math.pow(derau2(Math.cos(a) * s + 9, Math.sin(a) * s + 5), 1.6) * h + (derau2(Math.cos(a) * s * 7, Math.sin(a) * s * 7)) * h * .16 + (R === 620 ? 150 * Math.exp(-Math.pow((a - 4.95) / .2, 2) * 1.0) + 85 * Math.exp(-Math.pow((a - 4.4) / .13, 2)) : 0); P.push(Math.cos(a) * R, -12, Math.sin(a) * R, Math.cos(a) * R, 6 + t, Math.sin(a) * R); if (k < N) I.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
    const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { c: { value: new T.Color(c) } }, vertexShader: 'varying float y; void main(){y=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform vec3 c; varying float y; void main(){ gl_FragColor=vec4(mix(vec3(.62,.75,.84),c,smoothstep(-5.,${(h * 1.1).toFixed(1)},y)*.85),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }); const q = new T.Mesh(g, m); q.renderOrder = -9 + (620 - R) / 100; scene.add(q); }
  // --- awan kumulus
  const awan = []; for (let k = 0; k < 17; k++) { const g = new T.PlaneGeometry(1, .5), uv = g.attributes.uv, q = k % 6; for (let j = 0; j < 4; j++) uv.setXY(j, ((q % 2) + uv.getX(j) * .98 + .01) / 2, 1 - (Math.floor(q / 2) + 1 - uv.getY(j) * .98 - .01) / 3); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: tex.awan, transparent: true, depthWrite: false, fog: false, opacity: .96, toneMapped: false })), a = k / 17 * 6.283 + r() * .3, R = 520 + r() * 220; m.position.set(Math.cos(a) * R, 130 + r() * 190, Math.sin(a) * R); const s = 170 + r() * 190; m.scale.set(s * (r() > .5 ? 1 : -1), s, 1); m.material.side = T.DoubleSide; m.renderOrder = -5; scene.add(m); awan.push(m); }
  // --- burung
  const burung = [], gbr = new T.BufferGeometry(); gbr.setAttribute('position', new T.Float32BufferAttribute([0, 0, .16, 0, 0, -.2, .5, 0, -.05, 0, 0, .16, -.5, 0, -.05, 0, 0, -.2, 0, .02, .28, .05, 0, 0, -.05, 0, 0, 0, 0, -.38, .06, 0, -.15, -.06, 0, -.15], 3)); const mb = new T.MeshBasicMaterial({ color: 0x2c3036, side: T.DoubleSide }); for (let k = 0; k < 9; k++) { const m = new T.Mesh(gbr.clone(), mb); m.f = k; scene.add(m); burung.push(m); }
  D.burung = burung; let tb = 0;
  // siluet pemain: hanya untuk menjatuhkan bayangan
  const tubuh = new T.Group(), ms = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); for (const [g, x, y, z, rx] of [[new T.CapsuleGeometry(.17, .5, 4, 8), 0, 1.12, .1, 0], [new T.SphereGeometry(.12, 10, 8), 0, 1.62, .08, 0], [new T.CapsuleGeometry(.075, .75, 3, 6), -.11, .42, .1, 0], [new T.CapsuleGeometry(.075, .75, 3, 6), .11, .42, .1, 0], [new T.CapsuleGeometry(.05, .5, 3, 6), -.2, 1.22, -.14, 1.25], [new T.CapsuleGeometry(.05, .5, 3, 6), .2, 1.24, -.14, 1.3]]) { const m = new T.Mesh(g, ms); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; tubuh.add(m); } scene.add(tubuh); D.tubuh = tubuh;
  D.langkah = (dt, t, kam, angin) => {
    ANGIN_U.uT.value = uL.uT.value = t; ANGIN_U.uW.value.set(Math.sin(angin.arah) * angin.laju, -Math.cos(angin.arah) * angin.laju); langit.position.copy(kam.position); D.rumput.ikut(kam.position);
    const g = B * 2 / sun.shadow.mapSize.x * 4, sx = Math.round(kam.position.x / g) * g, sz = Math.round((kam.position.z - B * .45) / g) * g; sun.target.position.set(sx, 0, sz); sun.position.copy(MATAHARI).multiplyScalar(100).add(sun.target.position); sun.intensity = 4.3 * (1 - .1 * derau2(t * .03, 2));
    for (const a of awan) { a.position.x += ANGIN_U.uW.value.x * dt * .35; a.position.z += ANGIN_U.uW.value.y * dt * .35; const d = Math.hypot(a.position.x, a.position.z); if (d > 760) { a.position.x *= -.98; a.position.z *= -.98; } a.material.opacity = .96 * (1 - halus(d, 690, 758)); a.rotation.y = Math.atan2(kam.position.x - a.position.x, kam.position.z - a.position.z); }
    tb += dt; const fase = (tb % 55) / 26; for (const m of burung) { m.visible = fase < 1; if (!m.visible) continue; const o = m.f, sb = Math.ceil(o / 2) * (o % 2 ? 1 : -1); m.position.set(-190 + fase * 380 - Math.abs(sb) * 2.4, 33 + Math.sin(fase * 5 + o) * 1.4, -78 + sb * 1.9 + Math.sin(fase * 4) * 12); m.rotation.y = Math.PI / 2; const f = Math.sin(t * 9 + o * 1.7) * .3, q = m.geometry.attributes.position; q.setY(2, f); q.setY(4, f); q.needsUpdate = true; m.scale.setScalar(1.5); }
  };
  return D;
}
