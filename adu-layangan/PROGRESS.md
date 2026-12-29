# Layangan Kampung 3D: catatan lanjutan

**Tujuan:** simulasi layangan 3D orang pertama yang langsung dimainkan lewat link. Diminta pemilik 29 Desember 2026 lewat prompt panjang (dunia kampung Indonesia, dua tangan bertulang, benang dan angin berfisika, 5 layangan, 4 gulungan, suara, menu, HP dan laptop).
**Alamat:** https://muhammadmuchlisabimanyu.github.io/adu-layangan/. Atas permintaan pemilik (29 Desember 2026), game ini menggantikan game 2D multipemain "Adu Layangan" di alamat yang sama. Game lama ada di riwayat git, commit `72b0c51`, folder `adu-layangan`.

**Selesai:** semua fase prompt. Peta berkas di `README.md`.

**Keputusan**
- Fisika sendiri (bukan mesin umum): layangan bidang datar bertali kama, benang hanya bisa menarik. Ulur terus-menerus membuatnya turun, seperti aslinya.
- Tetikus menggerakkan tangan dan sedikit kamera; Spasi untuk melihat bebas. "Bantu mata" menggeser pandangan pelan, bisa dimatikan.
- Tangan digambar di adegan terpisah dengan bayangan sendiri supaya tidak menembus benda.
- Hanya tangan yang GLB. Dunia, layangan, dan gulungan dibuat kode, tekstur dari `alat/tekstur.py`, supaya unduhan kecil dan bebas lisensi.
- Tanpa ambient occlusion layar penuh, karena berat. Resolusi turun sendiri bila di bawah sekitar 42 FPS.

**Jebakan:** `absarc` dengan sudut lebih dari 2 pi menghasilkan busur kosong. `alphaToCoverage` merusak daun jauh.

**Mengetes:** `node uji/fisika.mjs`, `node uji/main.cjs` (sekitar 7 menit tanpa GPU).

**Belum:** diuji di HP dan GPU sungguhan, jadi FPS sebenarnya belum diketahui. Layangan belum tersangkut di pohon atau kabel. Belum ada pemain lain (multipemain).

**Berikutnya:** menunggu masukan pemilik sesudah dimainkan.
