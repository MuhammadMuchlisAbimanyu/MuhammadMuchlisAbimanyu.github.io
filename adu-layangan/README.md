# Layangan Kampung 3D

Simulasi bermain layangan dari mata sendiri, di browser. Three.js (WebGL 2), tanpa proses build: buka `index.html` lewat server web apa pun.

- Menjalankan di komputer: `npx http-server .` lalu buka alamat yang muncul.
- **Sebelum memasang, selalu jalankan `python3 alat/versi.py`.** Tanpa itu browser bisa mencampur halaman baru dengan berkas lama.
- Memasang: salin folder ini ke hosting statis (GitHub Pages, Netlify, Vercel). Tidak ada kunci, server, atau basis data.
- Uji: `node uji/fisika.mjs`, `node uji/ruang.mjs`, `node uji/bot.mjs`, `node uji/main.cjs`, `node uji/mabar.cjs`, `node uji/getar.cjs`, `node uji/tangan.cjs`, `node uji/solo.cjs` (lima terakhir perlu Playwright dan Chrome). `uji/sambung.html` menguji perantara internet asli tanpa grafis.

## Server (opsional, dianjurkan bila pemain sudah ramai)

Tanpa server, ruang dijalankan browser pembuat ruang lewat perantara MQTT umum. Aturannya sama, tetapi pembuat ruang yang berniat curang masih bisa, dan jedanya lebih panjang. Dengan server, semua dihitung di server.

1. Buat layanan Node di Render, Railway, Fly, atau VPS dari repo ini, folder dasar `adu-layangan`.
2. Perintah pasang: `cd server && npm install`. Perintah jalan: `node server/server.mjs`. PORT dibaca otomatis.
3. Isi `SERVER` di `js/alamat.js` dengan `wss://alamat-layanan`, lalu unggah.

| Berkas | Isi |
| --- | --- |
| `js/fisika.js` | Angin, layangan, benang, dan tabel angka tiap layangan dan gulungan |
| `js/dunia.js`, `kampung.js`, `tumbuhan.js` | Tanah, langit, sawah, rumah, pohon, rumput |
| `js/tangan.js`, `gulungan.js`, `layangan.js` | Tangan bertulang, gulungan, model layangan |
| `js/kendali.js` | Tangan ke benang ke layangan, langkah tetap; dipakai main sendiri, prediksi, dan ruang |
| `js/ruang.js`, `medan.js` | Ruang bermain: satu-satunya penentu letak layangan, gesekan, dan pemenang (Node dan browser) |
| `js/bot.js` | Lawan komputer: memilih sasaran, memburu, dan menggesek benang |
| `js/jaringan.js`, `alamat.js`, `server/` | Sambungan, penghalusan, sambung ulang, ganti tuan rumah, server Node |
| `js/pemain.js`, `pita.js` | Badan pemain lain, benang |
| `js/main.js`, `ui.js`, `suara.js` | Putaran game, menu dan masukan, suara sintesis |
| `alat/tekstur.py`, `alat/orang.py`, `alat/tangan.py` | Pembuat tekstur, tubuh pemain, dan kulit tangan |

Lisensi pihak ketiga ada di `pustaka/`: Three.js (MIT), MQTT.js (MIT), model tangan WebXR Input Profiles (MIT), huruf Bricolage Grotesque (OFL).
