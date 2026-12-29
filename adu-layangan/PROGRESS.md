# Adu Layangan: catatan lanjutan

**Tujuan:** game adu layangan realtime 2 sampai 8 pemain, dibuka lewat link tanpa login. Diminta pemilik 29 Desember 2026.

**Alamat:** https://muhammadmuchlisabimanyu.github.io/adu-layangan/ (link ruang: tambah `#kode`)

**Selesai**
- `index.html`: seluruh game (aturan, jaringan, gambar, suara, menu).
- `mqtt.min.js`: pustaka MQTT.js 5.10.1 (lisensi MIT), jangan diubah.
- `uji.cjs`: uji otomatis dengan beberapa browser lewat perantara MQTT lokal. Semua lulus.

**Keputusan**
- Tiap pemain menghitung layangannya sendiri dan mengirim keadaan utuh 15 kali per detik; pesan hilang tidak merusak permainan.
- Putusnya benang diputuskan pemilik benang itu.
- Pemegang waktu ronde = pemain tersinkron dengan id terkecil; bot hanya milik dia.
- Perantara pesan: EMQX, HiveMQ, dan demo TBMQ (port 443, untuk WiFi yang memblokir port lain) sekaligus, tanpa akun dan kunci. Tidak ada jaminan layanan dan tidak ada anti-curang. Bila ramai, pindah ke Supabase Realtime. mqtt.eclipseprojects.io dicoba 29 Desember 2026: tidak menjawab.
- `openArt` di `index.html` adalah jalur untuk versi artifact claude.ai.

**Mengetes:** `npm i --no-save aedes@0.51.3 ws`, buat `/tmp/k.pem` dan `/tmp/c.pem` (openssl, sertifikat sendiri), lalu `node uji.cjs`. Letak Playwright dan Chrome tertulis di berkas itu.

**Belum diuji:** HP sungguhan.

**Berikutnya:** menunggu masukan pemilik sesudah dimainkan.
