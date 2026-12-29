# Prompt: tangan, gulungan, dan gerak menarik

Diminta pemilik 29 Desember 2026 pukul 21.01 lewat video 19 detik. Kalimat aslinya: "perhatikan tangannya kenapa roll bisa berputar sendiri, lalu kenapa tekstur tangan seperti kurang mulus, bagian pergelangan tangan seperti terpotong, animasi menarik masih kurang realistis".

## Yang terlihat di video dan sebabnya
1. **Gulungan berputar sendiri.** Putarannya dihitung dari panjang benang yang berubah, jadi saat tangan kanan menarik benang pun engkolnya ikut berputar tanpa disentuh.
2. **Kulit kurang mulus.** Model tangan hanya punya 1.159 titik, jadi lekuknya bersudut; tekstur porinya terlalu kasar.
3. **Pergelangan seperti terpotong.** Tangan dan lengan dua benda terpisah yang hanya saling menembus; tutup potongan tangan tampak sebagai celah gelap di dekat gelang.
4. **Gerak menarik kaku.** Tangan hanya maju mundur sekitar 13 cm, pergelangan hampir tidak menekuk, ibu jari dan telunjuk tidak benar-benar menjepit, dan benang tampak bercabang atau melintas di punggung tangan.

## Aturan hasil
**Gulungan**
- Hanya berputar karena dua sebab yang terlihat: tangan kanan memegang dan memutar engkolnya, atau benang sedang keluar dari gulungan lewat jari yang longgar.
- Menarik benang tidak memutarnya. Benang hasil tarikan menjadi sisa yang melengkung di antara gulungan dan tangan. Sisa itu dipakai lebih dulu saat mengulur atau menggulung, baru gulungannya berputar.
- Berhenti begitu sebabnya berhenti. Saat menggulung, jari menempel di pasak engkol sepanjang putaran, dan putaran baru mulai sesudah tangan sampai di engkol.

**Kulit dan pergelangan**
- Tangan dan lengan bawah satu permukaan tersambung: tanpa celah, tanpa tepi, tanpa perbedaan warna, juga saat pergelangan menekuk.
- Permukaan dihaluskan sampai tidak ada sudut di siluet jari. Pori halus saja. Warna beralih lembut: buku jari dan ujung jari sedikit lebih merah, kuku lebih terang.
- Gelang dan jam melingkar pas di lengan, bukan penutup sambungan.

**Gerak menarik**, satu ayunan penuh:
1. Tangan menjangkau ke depan atas mengikuti benang, jari setengah terbuka.
2. Ibu jari dan telunjuk menjepit benang, baru menarik.
3. Tarikan turun ke sisi pinggang dalam lengkungan; siku mundur ke belakang, pergelangan menekuk di akhir. Lajunya sama dengan laju benang.
4. Jari membuka, tangan naik lagi lewat lintasan sedikit di luar lintasan tarik.
- Tarikan berat terasa lebih tertahan. Tangan kiri dan badan mengimbangi sedikit. Tanpa getaran dan tanpa loncatan saat tombol ditekan atau dilepas.

**Benang**
- Tetap satu benang: gulungan, lalu jepitan jari, lalu layangan. Tidak melewati punggung tangan, tidak bercabang di jepitan.

## Yang tidak boleh berubah
Fisika layangan, keseimbangan adu benang, dan data mabar. Semua perubahan ini hanya tampilan.

## Ukuran selesai
- Menarik 5 detik: putaran gulungan 0. Menggulung: jarak jari ke pasak di bawah 1 cm.
- Jarak ujung ibu jari ke telunjuk saat menjepit di bawah 1,2 cm. Tepi terbuka di permukaan kulit hanya di ujung lengan yang tertutup baju.
- Getaran tangan diam tidak bertambah (`uji/getar.cjs`), semua tes lama lulus, dan setiap sikap dilihat lewat gambar.
