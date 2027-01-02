// node uji/mabar.cjs : dua browser bertemu lewat link, saling melihat dan mengecat; lewat WebRTC dengan jeda buatan, lalu lewat perantara.
const A = require('./alas.cjs'), assert = require('assert'), http = require('http'), D = process.env.MODUL || '/home/claude/adu-layangan/node_modules/', aedes = require(D + 'aedes'), WS = require(D + 'ws');
const pos = http.createServer(), br = aedes(); new WS.Server({ server: pos }).on('connection', c => br.handle(WS.createWebSocketStream(c))); pos.listen(8192);
(async () => {
  await A.server(8191); const ya = (p, f, a, t = 45000) => p.waitForFunction(f, a, { timeout: t }), kecil = { ctx: { viewport: { width: 480, height: 270 } } };
  for (const q of ['&jeda=45', '&tanpartc=1']) {
    const b = await A.chrome(), b2 = await A.chrome(), u = 'http://localhost:8191/?perantara=ws://localhost:8192' + q, a = await A.halaman(b, u, { ...kecil, S: { nama: 'Tuan' } });
    await a.click('#mBareng'); await a.click('#pMaks [value="4"]'); await a.click('#bMulai'); await ya(a, () => document.querySelector('#link').value.includes('#')); const link = await a.inputValue('#link'); await a.click('#bLanjut');
    const t = await A.halaman(b2, link, { ...kecil, S: { nama: 'Tamu <b>', tokoh: 'sirip' } }); assert.equal(await t.inputValue('#kode'), link.split('#')[1]); await t.click('#bGabung'); await ya(t, () => uji.hidup); const sl = await t.evaluate(() => uji.slot);
    assert.equal(await t.evaluate(() => !!uji.ruang.langsung), !q.includes('tanpa')); console.log('ok bertemu', q, 'jeda', Math.round(await t.evaluate(() => uji.ruang.rtt)));
    await ya(a, () => uji.info.p.length === 4 && uji.info.p.filter(p => !p[4]).length === 2); assert.equal(await a.evaluate(() => uji.info.p.find(p => p[0] !== uji.slot && !p[4])[1]), 'Tamu b'); await ya(t, () => uji.foto.f === 'main'); await a.evaluate(() => uji.ruang.K.o.forEach(k => { k.langkah = () => null; }));
    // tamu bergerak: tempatnya sama di kedua layar, ramalannya tidak melenceng
    await t.keyboard.down('KeyW'); await t.waitForTimeout(1500); await t.keyboard.up('KeyW'); await t.waitForTimeout(1500); const pt = await t.evaluate(() => [uji.aku.x, uji.aku.z, Math.hypot(...uji.err)]), pa = await a.evaluate(s => { const e = uji.sudah.get(s); return [e.x, e.z]; }, sl); assert(Math.hypot(pt[0] - pa[0], pt[1] - pa[1]) < .1, JSON.stringify([pt, pa])); assert(pt[2] < .1); console.log('ok tempat sama');
    // berhadapan, tamu menembak tuan
    await a.evaluate(s => { const L = uji.ruang.L, P = [...L.p.values()], t = P.find(p => p.sl === s), m = P.find(p => p.sl === uji.slot); P.filter(p => p.bot).forEach((p, i) => Object.assign(p, { x: -32, z: 16 + i * 2 })); Object.assign(t, { x: -17, z: -8.5, y: 0, vx: 0, vz: 0, kebal: 0 }); Object.assign(m, { x: -11, z: -7.75, y: 0, vx: 0, vz: 0, kebal: 0 }); if (t.tim === m.tim) m.tim = 1 - t.tim; L.skor = [0, 0]; for (const p of P) p.poin = 0; L.kotor = true; }, sl);
    await ya(t, () => Math.hypot(uji.aku.x + 17, uji.aku.z + 8.5) < .1); await t.waitForTimeout(400); await t.evaluate(() => { uji.cam.yw = -Math.PI / 2; uji.cam.pt = -.09; uji.kd.tb = 1; }); await ya(a, () => !uji.hidup); await t.evaluate(() => { uji.kd.tb = 0; }); await ya(t, s => uji.info.p.find(p => p[0] === s)[5] >= 1, sl); await t.waitForTimeout(700); const s1 = await a.evaluate(() => uji.foto.sk), s2 = await t.evaluate(() => uji.foto.sk); assert.deepEqual(s1, s2); assert.equal(s1[0] + s1[1], 1, JSON.stringify(s1)); console.log('ok saling mengecat, skor sama', s1.join('-'));
    // terputus sebentar lalu kembali dengan kursi dan poin yang sama
    if (!q.includes('tanpa')) { await t.evaluate(() => uji.ruang.pc.close()); await t.waitForTimeout(3000); await ya(t, () => uji.ruang.langsung && !uji.ruang.putus, null, 60000); assert.deepEqual(await t.evaluate(() => [uji.slot, uji.info.p.find(p => p[0] === uji.slot)[5]]), [sl, 1]); console.log('ok sambung ulang'); }
    await t.evaluate(() => document.exitPointerLock()); await ya(t, () => uji.panel === 'lJeda'); await t.click('#bKeluar'); await ya(a, () => uji.info.p.filter(p => !p[4]).length === 1); await ya(a, () => uji.info.p.length === 4); console.log('ok keluar, bot mengganti'); assert.deepEqual([...a.galat, ...t.galat], []); await b.close(); await b2.close();
  }
  console.log('LULUS'); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
