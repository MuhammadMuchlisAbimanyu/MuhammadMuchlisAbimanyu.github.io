# Ciprat: keadaan pekerjaan (2 Januari 2027)
**Permintaan pemilik:** game tembak paintball orang ketiga, bisa mengintip kiri kanan, gaya kartun, tokoh bukan manusia, main dengan teman lewat link, ada bot. Dikerjakan langsung tanpa bertanya, termasuk memasangnya di link publik.
**Link:** https://muhammadmuchlisabimanyu.github.io/ciprat/

## Selesai
- Aturan, arena, bot: `js/aturan.js`, `laga.js`, `arena.js`, `bot.js`.
- Gambar: `bentuk.js` (bahan), `dunia.js`, `tokoh.js` (4 tokoh, gerak dihitung), `efek.js` (bola, bercak, asap). Suara dibuat kode: `suara.js`.
- Main: `main.js` (kamera, ramalan, alur layar), `kendali.js` (papan ketik, tetikus, sentuhan), `ui.js`, `index.html`, `gaya.css`.
- Main bareng: `jaring.js`. Permainan berjalan di browser pembuat ruang; WebRTC, cadangan lewat perantara MQTT umum.
- Semua tes lulus.

## Keputusan
- Ctrl tidak dipakai untuk jongkok: Ctrl+W menutup tab.
- Tanpa lobi: ruang langsung main dengan bot, teman yang masuk mengambil kursi bot.
- Tanpa server TURN: jaringan yang menolak sambungan langsung memakai perantara, jedanya lebih besar.

## Belum diuji
HP dan laptop sungguhan (kelancaran, rasa kepekaan, suara), dua jaringan internet yang berbeda, lebih dari dua manusia.

## Langkah berikutnya
1. Tanggapan pemilik sesudah mencoba: kepekaan, kesulitan bot, kelancaran.
2. Bila berat di HP: kurangi bayangan atau segitiga tokoh (sekitar 22 ribu per tokoh).
