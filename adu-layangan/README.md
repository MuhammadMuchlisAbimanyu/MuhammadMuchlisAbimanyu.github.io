# Layangan Kampung 3D

Simulasi bermain layangan dari mata sendiri, di browser. Three.js (WebGL 2), tanpa proses build: buka `index.html` lewat server web apa pun.

- Menjalankan di komputer: `npx http-server .` lalu buka alamat yang muncul.
- Memasang: salin folder ini ke hosting statis (GitHub Pages, Netlify, Vercel). Tidak ada kunci, server, atau basis data.
- Uji: `node uji/fisika.mjs` dan `node uji/main.cjs` (perlu Playwright dan Chrome).

| Berkas | Isi |
| --- | --- |
| `js/fisika.js` | Angin, layangan, benang, dan tabel angka tiap layangan dan gulungan |
| `js/dunia.js`, `kampung.js`, `tumbuhan.js` | Tanah, langit, sawah, rumah, pohon, rumput |
| `js/tangan.js`, `gulungan.js`, `layangan.js` | Tangan bertulang, gulungan, model layangan |
| `js/main.js`, `ui.js`, `suara.js` | Putaran game, menu dan masukan, suara sintesis |
| `alat/tekstur.py` | Pembuat semua tekstur |

Lisensi pihak ketiga ada di `pustaka/`: Three.js (MIT), model tangan WebXR Input Profiles (MIT), huruf Bricolage Grotesque (OFL).
