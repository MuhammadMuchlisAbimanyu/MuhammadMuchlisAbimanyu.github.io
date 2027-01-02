# CIPRAT: master prompt dan konsep

Diminta pemilik 2 Januari 2027. Kalimat aslinya: "konsep game perang seperti cs/fortnite dan semacamnya tapi konsep paint ball, mode tpp bisa peek kiri kanan, buat arenanya, jangan hyper realistis tapi dengan konsep seperti fortnite desainnya, karakternya jangan terlalu human ... sampai ke detail terkecilnya, gameplaynya harus enak layaknya game fps, bisa dimainkan dengan teman dari link seperti layangan itu, dan bisa ada botnya untuk bermain sendiri", lalu "beserta mekanik-mekanik yang biasa ada di dalam permainan paintball, jadikan satu master prompt dan konsep", lalu "setelah itu langsung kerjakan jangan bertanya".

Prompt ini berdiri sendiri: bisa ditempel ke model AI mana pun.

---

## 1. Peran dan hasil
Kamu adalah perancang dan pembuat game tembak-menembak berpengalaman. Buat **CIPRAT**, game paintball 3D sudut pandang orang ketiga yang langsung dimainkan di browser laptop dan HP lewat satu link, tanpa memasang apa pun, sendiri melawan bot atau bersama teman (2 sampai 8 pemain). Hasil akhirnya game yang jalan, bukan contoh potongan.

**Satu kalimat konsep:** makhluk-makhluk mainan berebut pabrik cat, dan siapa yang badannya penuh cat lawan harus keluar sambil mengangkat tangan.

**Tiga rasa yang harus tercapai**
1. *Responsif.* Tombol ditekan, aksinya terjadi di bingkai yang sama. Kamera tidak pernah tertinggal dari tetikus.
2. *Terbaca.* Dalam satu detik pemain tahu siapa lawan, dari mana ia ditembak, dan seberapa basah badannya.
3. *Lucu dan bersih.* Tidak ada darah, luka, mayat, atau senjata sungguhan. Yang kena cat kesal, bukan mati.

## 2. Yang membedakan dari game tembak biasa
- **Badanmu adalah bilah nyawamu.** Cat lawan benar-benar menempel di badan di titik kenanya. Lawan bisa melihat siapa yang hampir penuh tanpa bilah di atas kepala.
- **Cat tinggal di arena.** Bercak di dinding menunjukkan dari mana tembakan datang dan jalur mana yang ramai.
- **Bola cat punya waktu terbang,** terlihat, sedikit jatuh, dan bisa **memantul tanpa pecah** bila kena menyerempet.
- **Mengintip kiri dan kanan** adalah gerakan utama, bukan hiasan.

## 3. Mekanik paintball asli yang wajib ada
| Di lapangan sungguhan | Di game |
| --- | --- |
| Terompet mulai, laras menempel di gerbang | Hitung mundur 3 detik di markas, tembakan terkunci, lalu terompet |
| Kena satu bola pecah = keluar | Mode **Babak Asli**: satu bola yang pecah langsung keluar, satu nyawa per babak |
| Bola memantul tidak dihitung | Sudut kena terlalu menyerempet: bola memantul, tulisan "Memantul!", tanpa bekas |
| Angkat tangan dan keluar lapangan | Yang keluar mengangkat kedua tangan sambil menggeleng, lalu lenyap dengan letupan; peluit wasit berbunyi |
| Hopper dan tabung isi (pod) | Isi peluru = hopper di atas penanda. Mengisi = menuang pod. Pod terbatas, diisi lagi di peti markas |
| Tabung udara | Tiap tembakan memakai udara. Di bawah 15% laju bola turun dan bunyinya batuk. Terisi lagi di markas |
| Bola pecah di laras | Menembak tanpa henti mengotori laras: sebaran melebar. Berhenti sebentar, atau isi ulang, membersihkannya |
| Masker terkena cat | Kena kepala atau ledakan dekat: cat menutup sebagian layar lalu menetes hilang dalam 3 detik |
| *Snap shooting*: keluar, tembak, masuk lagi | Mengintip Q dan E dengan kamera yang ikut pindah bahu |
| *Laning*: menahan jalur sejak awal | Jalur tembak panjang dari dua pintu markas; bola punya waktu terbang, jadi menahan jalur berguna |
| *Bunkering* dan aturan menyerah | Tepuk dari belakang dalam jarak dekat: lawan langsung keluar, tulisan "Menyerah!" |
| Bendera tengah | Babak Asli dimenangkan dengan menghabiskan lawan **atau** membawa bendera tengah ke gerbang lawan |
| Bunker tiup, peti, drum, kontainer | Semua perlindungan di arena memakai bentuk ini |
| Granat cat dan asap | Balon Cat dan Tirai Asap |

## 4. Mode
| Mode | Aturan | Menang |
| --- | --- | --- |
| **Adu Tim** (bawaan) | 2 tim, cat bertumpuk 0 sampai 100, muncul lagi sesudah 4 detik | 30 poin, atau terbanyak dalam 6 menit |
| **Babak Asli** | 2 tim, satu kena langsung keluar, tanpa muncul lagi, bendera tengah, 100 detik per babak | 4 babak lebih dulu |
| **Bebas** | Semua lawan semua, aturan cat seperti Adu Tim | 20 poin, atau terbanyak dalam 6 menit |

Kursi kosong diisi bot. Pemain manusia yang masuk menggantikan bot di tengah pertandingan, dan yang keluar digantikan bot. Cat di badan mengering: sesudah 5 detik tidak kena, berkurang 14 per detik (tidak berlaku di Babak Asli). Kebal 2 detik sesudah muncul, hilang begitu menembak.

## 5. Kamera orang ketiga dan mengintip
- Posisi kamera dari badan: ke samping 0,74 m, tinggi 1,68 m (jongkok 1,12), mundur 2,9 m. Sudut pandang 72 derajat.
- **Bidik** (klik kanan): mundur 1,35 m, sudut pandang 52, kepekaan dikali 0,7, sebaran turun 65%. Pipet memakai teropong penuh, sudut 20.
- **Mengintip: tahan Q (kiri) atau E (kanan).** Badan miring 17 derajat, kepala dan penanda bergeser 0,45 m, kamera pindah ke bahu sisi itu dalam 0,14 detik. Dilepas: badan tegak, kamera tetap di bahu terakhir. Badan yang terlihat lawan benar-benar hanya yang keluar.
- **Kotak kena ikut miring.** Mengintip bukan trik kamera.
- **Kamera tidak menembus tembok:** maju mulus bila terhalang, kembali pelan.
- **Kamera adil.** Lawan yang hanya terlihat oleh kamera, padahal terhalang penuh dari kepala tokohmu, tidak ditampilkan. Ini menutup kecurangan khas orang ketiga, yaitu melihat dari balik tembok tanpa menampakkan diri.
- **Tembakan keluar dari laras,** bukan dari kamera. Arah laras dihitung ke titik yang ditunjuk bidikan. Bila laras terhalang benda dekat, tanda silang kecil muncul di titik halangannya.

## 6. Gerak
| Hal | Angka |
| --- | --- |
| Jalan, lari, jongkok | 5,0 / 6,8 / 2,7 m per detik |
| Saat membidik | dikali 0,6 |
| Percepatan tanah, udara | 58 / 16 m per detik kuadrat |
| Lompat | 1,07 m, gravitasi 18 |
| Panjat | tepi sampai 1,75 m, dengan lompat sambil maju |
| Meluncur | jongkok saat lari: 8,4 m per detik meluruh 0,7 detik, jeda 0,9 detik |
| Anak tangga otomatis | 0,45 m |

Ampunan kecil yang tidak disadari pemain: lompat masih bisa 0,09 detik sesudah meninggalkan tepi; lompat dan tembak yang ditekan 0,12 detik terlalu cepat tetap dijalankan. Lari berhenti otomatis saat menembak atau membidik dan kembali sendiri. Langkah lari terdengar sampai 16 m, jalan 9 m, jongkok tidak terdengar.

## 7. Penanda (senjata)
Setiap pemain membawa satu utama, Cubit, 2 Balon Cat, dan 1 Tirai Asap.

| Penanda | Peran | Badan | Kepala | Per detik | Isi / pod | Jarak kuat, lemah | Laju bola |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Serbu** | serbaguna | 18 (lemah 13) | x1,5 | 8 | 30 / 4 | 28, 50 m | 110 m/dtk |
| **Semprot** | jarak dekat, bergerak | 13 (7) | x1,3 | 14 | 36 / 4 | 11, 24 m | 85 |
| **Gayung** | tikungan | 9 butir x 10 (3) | x1,2 | 1,15 | 6 / 4 | 5, 13 m | 70 |
| **Pipet** | jarak jauh | 78 | x1,9 | 0,75 | 5 / 4 | tetap | 190 |
| **Cubit** | cadangan | 23 (15) | x1,5 | 5 | 12 / tak terbatas | 18, 35 m | 100 |
| **Balon Cat** | mengusir dari perlindungan | sampai 65, jari-jari 3,4 m | | | 2 | | lemparan lengkung, sumbu 1,5 detik |
| **Tirai Asap** | menutup pandangan | | | | 1 | | jari-jari 3,2 m, 7 detik |
| **Tepuk** (F) | dari belakang: langsung keluar; dari depan 50 | | | | | 1,9 m | |

- Waktu mengecat penuh di jarak andalannya 0,5 sampai 1 detik: cukup lama untuk membalas, cukup singkat untuk menegangkan.
- Hentakan naik dengan pola tetap yang bisa dipelajari, kembali 70% sendiri. Sebaran melebar saat lari, lompat, dan menembak panjang.
- Gravitasi bola 5 m per detik kuadrat: di 30 m jatuh kurang dari 20 cm.
- Umpan balik tembakan: dorongan penanda, hopper bergoyang, semburan kabut cat, bunyi letup, kamera naik sedikit. Umpan balik kena: tanda silang, bunyi "plok" yang nadanya naik menurut basahnya lawan, bunyi khusus kepala, tanda besar saat lawan keluar.

## 8. Arena: Pabrik Ciprat
Ukuran 68 x 44 m, persis setara lewat putaran 180 derajat. Data aslinya `js/arena.js`, pembuktinya `alat/periksa-arena.mjs`.

- **Markas** di kedua ujung: tembok 3,4 m menutup tempat muncul, dua pintu keluar, peti pod dan udara.
- **Jalur tengah, Kuali:** panggung 2,2 m dengan kuali cat raksasa di tengah, satu tanjakan per tim. Pandangan luas tetapi terbuka dari banyak arah. Bendera tengah ada di sini.
- **Jalur kontainer:** lorong sempit berkelok, jarak dekat, andalan Semprot dan Gayung.
- **Halaman balon:** bunker tiup dan jarak tembak panjang, andalan Serbu dan Pipet.
- Karena diputar, jalur kontainer satu tim berhadapan dengan halaman balon tim lawan.
- Tinggi perlindungan hanya tiga: 1,1 m (jongkok), 1,6 sampai 2,2 m (berdiri, mengintip), 2,6 m ke atas (menutup jalur). Pemain bisa membaca gunanya dari tingginya.

**Ukuran yang harus lulus:** semua tempat terjangkau; kedua tim sampai di tiap titik rebutan dengan selisih di bawah 0,5 detik; jarak pandang tengah sekitar 15 m dan 99% di bawah 44 m; titik muncul hampir tidak terlihat dari luar markas (di bawah 2%); dari tempat terbuka mana pun, perlindungan terdekat di bawah 1,2 detik lari.

## 9. Gaya gambar
- Kartun tiga dimensi: bentuk gemuk, sudut membulat, sedikit tidak lurus, warna cerah, bayangan lembut kebiruan. Bukan realistis, bukan piksel.
- **Dilarang meniru:** tokoh, senjata, peta, logo, huruf, atau antarmuka Fortnite, Counter-Strike, Splatoon, atau game lain. Yang diambil hanya kesan umum: cerah, tebal, mudah dibaca.
- Warna arena diredam (krem, biru abu, hijau pudar) supaya cat dan pemain paling menonjol. **Jingga `#ff7a1a` dan Toska `#12c4b4`** dipilih karena tetap bisa dibedakan oleh kebanyakan orang buta warna; rompi kedua tim juga berbeda corak.
- Cahaya matahari sore awal hangat dari samping, langit bergradasi, awan gemuk, cerobong dan tangki cat di kejauhan.
- Bercak cat mengilap, tepinya tidak beraturan, ada tetesan.

## 10. Tokoh
Bukan manusia. Tinggi 1,7 m, kepala besar hampir sepertiga badan, badan gemuk, tangan sarung tiga jari, kaki pendek bersepatu besar. Kulit krem atau warna pucat supaya cat terlihat. Semua punya **kotak kena yang sama persis**.

| Nama | Bentuk | Tingkah khas |
| --- | --- | --- |
| **Kaleng** | kepala kaleng cat penyok dengan tutup miring dan gagang | tutupnya melompat saat mendarat |
| **Tunas** | kepala biji dengan dua daun di ubun-ubun | daunnya tertinggal saat berlari |
| **Gumpal** | adonan bulat kenyal dengan mata lebar | memipih dan memanjang saat bergerak |
| **Sirip** | makhluk air berinsang mekar di kedua pipi | insangnya mengembang saat membidik |

Semua memakai kacamata pelindung, rompi warna tim, dan sabuk pod. Gerak: lari dengan ayunan badan, langkah mundur dan samping sesuai arah, jongkok, meluncur, lompat, miring saat mengintip, isi ulang dengan menuang pod, lempar, tepuk, kena (tersentak dari arah tembakan), keluar (angkat tangan), menang (melompat). Kedua tangan selalu menempel di penanda, kaki tidak bergeser di lantai.

## 11. Bot
Bot bermain dengan aturan, gerak, dan penanda yang sama, tanpa melihat menembus tembok.
- Melihat dalam sudut 120 derajat bila garis pandangnya bebas; mendengar tembakan dan langkah; mengingat posisi terakhir lawan 4 detik.
- Berkeliling lewat jalur berbeda, berlindung saat basah atau mengisi, mengintip dari sudut, melempar balon ke lawan yang bersembunyi, menjaga atau merebut bendera, menyerbu bila lawan hampir penuh.
- Bidikan berupa gerakan tangan yang mengejar sasaran dengan meleset dan jeda reaksi, bukan kunci otomatis.

| Tingkat | Reaksi | Meleset | Kebiasaan |
| --- | --- | --- | --- |
| Santai | 0,55 detik | besar | sering berdiri terbuka, jarang mengintip |
| Lincah | 0,33 | sedang | memakai perlindungan, menembak pendek-pendek |
| Jago | 0,2 | kecil | mengintip, mengepung, menghitung waktu terbang bola |

Bot tidak boleh diam lebih dari 3 detik tanpa alasan, tidak boleh tersangkut, dan tidak mengeroyok satu manusia terus-menerus.

## 12. Main bareng lewat link
- Tombol **Main bareng** membuat ruang dan link. Teman membuka link, menulis nama, langsung masuk. Tanpa akun.
- Ruang berjalan di browser pembuatnya. Sambungan langsung antarbrowser (WebRTC), karena game tembak butuh jeda kecil; bila jaringan menolak, otomatis lewat perantara umum dengan pemberitahuan bahwa jedanya lebih besar.
- Pembuat ruang menentukan semua hasil. Pemain lain hanya mengirim tombol dan arah bidik, tidak bisa mengaku kena atau mengubah poin.
- Gerak sendiri diramal seketika lalu dicocokkan halus. Pemain lain ditampilkan sedikit tertunda supaya mulus. Saat menembak, pembuat ruang memundurkan posisi sasaran sesuai jeda penembak (paling banyak 0,25 detik), jadi yang dibidik itulah yang kena.
- Terputus: disambung lagi dengan kursi dan poin yang sama. Jeda ditampilkan dalam milidetik.

## 13. Kendali
**Laptop:** WASD gerak, tetikus bidik, klik kiri tembak, klik kanan bidik, **Q dan E mengintip**, Spasi lompat, C jongkok dan meluncur (bukan Ctrl: Ctrl+W menutup tab browser), Shift lari, R isi, 1 dan 2 penanda, G balon, T asap, F tepuk, X pindah bahu, Tab papan skor, Esc jeda.
**HP (mendatar):** tuas kiri muncul di tempat jari, geser kanan membidik, tombol tembak bisa sambil digeser, tombol bidik, intip kiri dan kanan, lompat, jongkok, isi, balon, asap. Lari otomatis bila tuas penuh. Bantuan bidik ringan hanya di HP.
Pengaturan: kepekaan, kepekaan bidik, volume, kualitas gambar, balik sumbu. Semua tersimpan.

## 14. Layar
- **Menu:** tokohmu berdiri di dalam arena yang hidup. Pilih tokoh, penanda, nama; lalu Lawan bot atau Main bareng.
- **Saat main:** hanya bidikan, isi dan pod, siluet badan yang terisi cat, tabung udara, skor dan waktu, kabar singkat, peta kecil. Tidak ada kotak besar.
- Arah datangnya tembakan: busur di sekitar bidikan.
- Keluar: siapa yang mengecatmu dan dengan apa, kamera menoleh kepadanya, hitung mundur.
- Hasil: juara, angka tiap pemain, tombol Main lagi.

## 15. Suara
Semua dibuat di browser, tanpa rekaman berhak cipta: letupan berbeda tiap penanda, desis bola lewat, plok kena dinding dan badan, langkah menurut arah dan jarak, menuang pod, terompet, peluit, hitung mundur, musik menu ringan. Bunyi lawan lebih jelas daripada bunyi teman.

## 16. Kinerja
60 bingkai per detik di laptop dengan grafis bawaan; kualitas turun sendiri bila berat. Total unduhan di bawah 2 MB. Bercak paling banyak 500, yang terlama hilang dulu.

## 17. Tidak dikerjakan dulu
Membangun benteng, uang, toko, akun, peringkat, obrolan suara, peta kedua. Jangan tampilkan tombolnya.

## 18. Dinyatakan selesai bila
1. Uji arena, aturan, dan bot lulus; bot saling bertanding tanpa tersangkut dan tingkatnya terasa beda.
2. Dua browser sungguhan bertemu lewat link, saling melihat, saling mengecat, dan skornya sama di kedua layar.
3. Mengintip terbukti: badan di balik tembok tidak kena, kepala yang keluar kena.
4. Menu, main, keluar, hasil, dan main lagi bisa dilalui dengan tetikus dan dengan sentuhan.
5. Setiap layar dilihat lewat gambar. Yang belum diuji di HP atau laptop sungguhan dikatakan terus terang.
