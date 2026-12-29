// Server ruang bermain. Aturan dan fisikanya sama persis dengan js/ruang.js; pemain hanya mengirim masukan.
// Menjalankan: npm install && npm start. PORT dibaca dari lingkungan.
import http from 'node:http'; import { WebSocketServer } from 'ws'; import { Ruang } from '../js/ruang.js';
const RUANG = new Map, PORT = process.env.PORT || 9000, MAKS_RUANG = 200;
const web = http.createServer((q, r) => { r.setHeader('access-control-allow-origin', '*'); if (q.url === '/umum') { r.setHeader('content-type', 'application/json'); r.end(JSON.stringify([...RUANG.values()].filter(a => a.r.umum && a.r.fase === 'lobi' && a.r.p.size).slice(0, 12).map(a => ({ k: a.r.kode, n: a.r.p.get(a.r.pemilik)?.nama, p: a.r.p.size, m: a.r.mode })))); } else r.end('Layangan Kampung: server ruang menyala'); });
const wss = new WebSocketServer({ server: web, maxPayload: 2048 }), kirim = (w, t, d) => { if (w.readyState === 1 && w.bufferedAmount < 1e5) w.send(JSON.stringify({ t, d })); };
wss.on('connection', w => {
  let R, id, n = 0, t0 = Date.now(); w.hidup = true; w.on('pong', () => w.hidup = true); w.on('error', () => { });
  w.on('message', b => { if (Date.now() - t0 > 1000) { t0 = Date.now(); n = 0; } if (++n > 60) return n > 300 && w.close(); let m; try { m = JSON.parse(b); } catch { return; } if (!m || typeof m !== 'object') return;
    if (!R) { // identitas terikat pada sambungan ini, jadi tidak bisa menyamar jadi pemain lain
      if (m.t !== 'halo' || !/^[a-z0-9]{4,12}$/.test(m.k) || !/^[a-z0-9]{12}$/.test(m.id)) return w.close(); R = RUANG.get(m.k); if (!R) { if (!m.buat || RUANG.size >= MAKS_RUANG) { kirim(w, 'x', { a: 'tidak ada' }); return w.close(); } RUANG.set(m.k, R = { r: new Ruang({ ...m.buat, kode: m.k }), w: new Map, tI: 0, kosong: 0 }); }
      const lama = R.w.get(m.id); if (lama && lama !== w && lama.readyState === 1 && lama.hidup) { R = null; return w.close(); } if (R.r.masuk(m.id, m) !== 'ok') { kirim(w, 'x', { a: 'penuh' }); R = null; return w.close(); } id = m.id; R.w.set(id, w); return; }
    R.r.pesan(id, m); });
  w.on('close', () => { if (R?.w.get(id) === w) R.w.delete(id); }); });
let lalu = performance.now(), nf = 0; setInterval(() => { const s = performance.now(), dt = (s - lalu) / 1000; lalu = s; const foto = ++nf % 4 === 0; for (const [k, a] of RUANG) { a.r.maju(dt); if (foto && a.w.size) { const f = JSON.stringify({ t: 's', d: a.r.foto() }); for (const w of a.w.values()) if (w.readyState === 1 && w.bufferedAmount < 1e5) w.send(f); } if (a.r.kotor || s - a.tI > 1000) { a.tI = s; const i = a.r.info(); for (const w of a.w.values()) kirim(w, 'm', i); } a.kosong = a.w.size ? 0 : a.kosong + dt; if (a.kosong > 60) RUANG.delete(k); } }, 1000 / 60);
setInterval(() => { for (const w of wss.clients) { if (!w.hidup) { w.terminate(); continue; } w.hidup = false; w.ping(); } }, 15000);
web.listen(PORT, () => console.log('server ruang di port', PORT));
