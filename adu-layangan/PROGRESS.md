# Layangan Kampung 3D: catatan lanjutan

**Tujuan:** simulasi layangan 3D orang pertama yang langsung dimainkan lewat link, lalu mabar 2 sampai 8 pemain dengan adu benang. Diminta pemilik 29 Desember 2026 lewat dua prompt panjang.
**Alamat:** https://muhammadmuchlisabimanyu.github.io/adu-layangan/. Menggantikan game 2D lama (ada di riwayat git, commit `72b0c51`).

**Selesai:** dunia, tangan, 5 layangan, 4 gulungan, suara, menu; perbaikan benang ganda dan getaran tangan; mabar (Adu benang, Turnamen, Terbang bebas), ruang privat dan umum, siap, mulai, sambung ulang, ganti tuan rumah, server Node. Peta berkas di `README.md`.

**Lawan bot (29 Desember 21.44):** tombol Lawan bot di menu, 1 sampai 5 bot, tiga tingkat. `Mabar.buat({solo})` memakai `Ruang` yang sama di perangkat sendiri tanpa internet; `js/bot.js` hanya mengirim masukan seperti pemain. Pemilik meminta bot **aktif, tidak pasif**: selalu ada satu bot yang memburu manusia, dan `uji/bot.mjs` menolak bot yang tidak menyerang pemain diam. Benang bersilangan hanya bila arah DAN tingginya sama, jadi keduanya dikejar. Jeda menghentikan pertandingan bot (`Mabar.jeda`).
**Suara angin** terlalu ribut menurut pemilik: diturunkan 13 dB, ada bilah Suara angin di Jeda (`volAngin`, .5 = wajar).

**Fisika diaudit ulang (29 Desember 22.30, branch `fisika-asli`):** permintaan pemilik "semirip mungkin dengan yang asli". Temuan, rumus, dan angka sebelum dan sesudah di `FISIKA.md`; ukur ulang dengan `node uji/audit.mjs`. Setir layangan sekarang berupa gaya putar, jadi bot dan uji memakai `Layangan.setirKe(dx)`, jangan setir sebanding jarak. `tajam` disetel ulang lewat simulasi. Di Lawan bot, manusia berdiri di tengah barisan (`Ruang.tengah`).
**Karakter:** celana ikut terangkat karena titik kain di dekat telapak tangan menempel ke tulang tangan; diperbaiki di `bobot()` `alat/orang.py`, dijaga assert.

**Penyebab bug yang diperbaiki**
- Benang ganda: ada dua objek (tabung 1,2 m di adegan tangan dan pita utama) dengan arah sedikit berbeda. Kini satu geometri `Pita`, digambar dalam dua rentang bersambung. Jangan menambah garis benang lain.
- Tangan bergetar: getaran sinus buatan yang membesar menurut tegangan. Kini pegas teredam kritis. `uji/getar.cjs`: kanan 2,73 mm menjadi 0,02 mm per bingkai.

- Tangan (29 Desember 21.01; aturan lengkap `PROMPT-TANGAN.md`): gulungan dulu berputar dari setiap perubahan panjang benang, jadi ikut berputar saat menarik (36 radian per 5 detik). Kini hanya saat engkol dipegang atau benang keluar; hasil tarikan menjadi `sisa` yang melengkung (tampilan saja). Tangan dan lengan satu kulit, dibuat `alat/tangan.py` dari model asli (`git show 9f095f9:adu-layangan/aset/tangan.glb`); tulang ke-26 `lengan`.

**Keputusan**
- Jalur benang di tangan 4 titik: gulungan, bibir piringan, lengkung sisa, jepitan jari. `Pita.gambar(..., sudut)` membuat benang patah di jepitan; tanpa itu lengkungnya melewati jari dan tampak bercabang.
- Fisika sendiri, langkah tetap 1/120 detik, gambar dihaluskan di antara dua langkah. `Kendali` satu-satunya jalur masukan ke layangan.
- `Ruang` menentukan semuanya; klien hanya mengirim masukan 20 kali per detik. Klien meramal layangannya sendiri lalu melunasi selisih pelan. Angin fungsi murni dari waktu ruang.
- Benang: gerak benang dikali tegangan dan sudut silang memotong; benang yang ikut bergerak lebih tahan. Semua kursi mulai pada z sama, karena selisih 1 m memberi keuntungan 63 banding 37.
- Permintaan pemilik 29 Desember 15.48: benang **terkait**, tidak tembus. Titik temu disatukan di `Ruang` (gaya dikirim di foto, ikut diramal klien) dan digambar menekuk serta melilit (`lilitkan` di `pita.js`). Kerusakan terlihat: bilah di atas layangan, angka melayang, tepi layar merah. Di lobi benang juga terkait dan bisa rusak, tanpa poin; hanya mode bebas yang tanpa kerusakan.
- Permintaan pemilik 15.49: **posisi pemain dikunci** di satu garis berjarak 7 m selama bertanding, arah badan tidak menggeser titik tarik. Berjalan hanya di lobi dan mode bebas.
- `tajam` tiap layangan disetel lewat simulasi bot bergaya manusia (sekitar 40 sampai 60%). Ubah angka gesekan = ukur ulang.
- Tanpa server, ruang berjalan di browser pembuat ruang (perantara MQTT umum). Server siap di `server/`, belum dipasang.
- Ranked belum dibuat: perlu server, akun, dan basis data. Tombolnya sengaja tidak ada.

**Jebakan:** GitHub Pages menyimpan berkas 10 menit; pemilik pernah mendapat `index.html` baru dengan js dan css lama, sehingga tombol Main bareng mati. Selalu jalankan `python3 alat/versi.py` sebelum memasang. `absarc` lebih dari 2 pi menghasilkan busur kosong. `alphaToCoverage` merusak daun jauh. Kunci objek seperti `__proto__` lolos bila memakai `TABEL[x]`, pakai `Object.hasOwn`.

**Belum:** diuji di HP dan GPU sungguhan; layangan tersangkut pohon; ranked.

**Berikutnya:** pemilik menyetujui penggabungan `fisika-asli` ke `main`; bila ramai, pasang server.
