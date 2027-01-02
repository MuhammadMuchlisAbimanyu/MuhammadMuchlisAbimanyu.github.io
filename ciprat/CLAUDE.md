# Ciprat: aturan tetap
Game paintball TPP di browser, tanpa langkah build. Rancangan dan semua angka: `MASTER-PROMPT.md`. Keadaan terakhir: `PROGRESS.md`.

- Bahasa: Indonesia sederhana di layar, kode, dan catatan.
- Aturan main hanya di `js/aturan.js` (gerak, sinar, sebaran) dan `js/laga.js` (pertandingan). Keduanya tanpa Three.js karena dipakai juga oleh Node. `langkahPemain` dipakai ruang dan ramalan: hasilnya harus sama persis, jadi jangan memakai acak atau jam di dalamnya.
- Ukuran arena hanya di `js/arena.js`; ubah = jalankan `node alat/periksa-arena.mjs`.
- Pemain hanya mengirim tombol dan arah. Jangan pernah percaya posisi, kena, atau poin dari pemain lain. Nama ditampilkan lewat `aman()`.
- Jangan meniru tokoh, senjata, peta, logo, huruf, atau antarmuka game lain.
- Tes: `node uji/aturan.mjs`, `node uji/bot.mjs 3`, `node uji/main.cjs [folder gambar]`, `node uji/mabar.cjs` (butuh modul aedes dan ws, folder lewat `MODUL=`).
- WAJIB sebelum memasang: `python3 alat/versi.py`.
- Jangan mengaku sudah diuji di HP atau laptop sungguhan.
- Jangan mengubah folder lain di repo ini; `main` langsung tampil di internet.
