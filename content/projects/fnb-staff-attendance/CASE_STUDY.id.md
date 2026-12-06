# Presensi yang adil dan dapat dibuktikan untuk toko roti yang sibuk

*Sebuah toko roti dan dapur kopi di Surabaya. Nama dan data klien dirahasiakan; demo berjalan
dengan data contoh dengan nama "Surya Bakery".*

## Masalahnya

Toko roti ini menjalankan dua tim, barista dan staf dapur, dengan shift pagi dan siang. Sebagian
adalah karyawan paruh waktu yang bekerja 8 jam sehari dengan satu kali istirahat. Sebagian lagi
mahasiswa yang bekerja 5 jam, sering kali terpisah di sela jadwal kuliah.

Presensi berjalan berdasarkan kepercayaan dan ingatan. Tidak ada yang bisa menunjukkan siapa
sebenarnya datang jam berapa. Waktu istirahat melewati setengah jam tanpa ada yang
menyadari. Setiap akhir bulan, pemilik menyusun ulang jam kerja dan keterlambatan setiap orang
dari pesan WhatsApp dan sobekan kertas, lalu menghitung denda keterlambatan secara manual.
Pekerjaan itu memakan waktu berjam-jam, mudah keliru, dan karyawan tidak punya cara untuk
memeriksa angkanya sendiri.

Pemilik menginginkan sesuatu yang bisa dipakai karyawan di ponselnya sendiri tanpa pelatihan,
tidak bisa dicurangi dengan teman yang menitip presensi, dan langsung menyerahkan angka bulanan
yang sudah dihitung.

## Yang kami buat

Satu aplikasi web yang terbuka di peramban ponsel apa pun, dengan dua tampilan: satu untuk
karyawan dan satu untuk pemilik.

**Untuk karyawan**, masuk cukup dengan memilih nama dan mengetik PIN 4 digit di papan angka
besar. Tanpa email, tanpa kata sandi yang bisa terlupa. Presensi masuk mengambil foto dengan
kamera ponsel di dalam aplikasi, sehingga foto lama dari galeri tidak bisa dipakai. Pada saat
yang sama, aplikasi memeriksa lokasi ponsel dan hanya mengizinkan presensi di dalam radius
tertentu di sekitar toko.

Karyawan paruh waktu memulai dan mengakhiri istirahat dengan cara yang sama. Mahasiswa bisa
pulang untuk kuliah lalu masuk lagi di hari yang sama, dan kedua sesi itu tetap terhitung.
Karyawan yang sakit atau cuti cukup mencatatnya dengan keterangan singkat. Jadwal mingguan
bisa dibuka dengan satu ketukan dari layar masuk.

**Untuk pemilik**, aplikasi langsung menjawab pertanyaan sehari-hari:

- **Siapa yang bekerja hari ini?** Karyawan ditampilkan per tim, dengan tanda bagi yang
  terlambat datang atau terlambat kembali dari istirahat. Tanggal sebelumnya juga bisa dipilih.
- **Bagaimana kinerja setiap orang bulan ini?** Rekap menampilkan hari hadir, cuti, sakit, atau
  tidak hadir, total jam kerja, menit keterlambatan, dan denda yang harus dibayar. Membuka sebuah
  nama menampilkan setiap hari: jam datang dan pulang, jam istirahat, serta foto dan lokasi di
  balik setiap catatan.
- **Siapa bertugas kapan?** Pemilik mengatur jam kerja wajib untuk setiap jenis karyawan, lama
  istirahat, jam mulai setiap shift, dan siapa bertugas di shift mana setiap harinya.

Setiap jam, sistem juga menyalin data ke Google Sheets milik pemilik, dengan halaman bulanan
terpisah untuk setiap karyawan, sehingga lembar kerja yang sudah biasa dipakai tetap terbaru
tanpa perlu diketik ulang.

## Cara aturannya bekerja

Aturan diterapkan dengan cara yang sama setiap kali, sehingga tidak ada yang perlu
memperdebatkannya:

- **Keterlambatan** diukur terhadap shift yang dijadwalkan untuk orang itu. Sampai 5 menit
  dimaafkan, 6 sampai 15 menit dikenai denda tetap, dan lebih dari itu dendanya bertambah per
  menit.
- **Istirahat** punya jatah (30 menit secara bawaan). Menit yang melewati jatah dipotong dari
  jam kerja dan dikenai denda satu kali.
- **Jam kerja yang dibayar** adalah waktu antara presensi masuk dan pulang, dikurangi kelebihan
  istirahat.
- **Sesi yang sangat singkat** terdeteksi. Presensi pulang dalam satu jam pertama akan
  menanyakan apakah presensi masuknya keliru dan menawarkan untuk membatalkannya.

## Dibuat agar dapat dipercaya

Karena gaji bergantung pada angka-angka ini, kami membuatnya sulit diutak-atik:

- Aturannya ada di server, bukan di ponsel. Aplikasi hanya menampilkan keputusan server,
  sehingga mengubah aplikasi tidak bisa mengubah denda.
- Lokasi ponsel diperiksa di ponsel untuk tanggapan instan, lalu sekali lagi di server, sehingga
  permintaan palsu dari tempat lain ditolak.
- Ketukan ganda pada tombol "Masuk" tidak pernah membuat dua shift terbuka. Basis data itu
  sendiri yang menolak yang kedua.
- PIN disimpan dalam bentuk teracak, sehingga orang yang punya akses ke basis data pun tidak bisa
  membacanya. Salah tebak berulang kali mengunci nama itu selama 15, lalu 30, lalu 60 menit.
- Foto presensi bersifat privat. Pemilik melihatnya lewat tautan yang kedaluwarsa setelah 60
  detik, dan foto yang berumur lebih dari enam bulan dihapus otomatis, sedangkan catatan
  presensinya tetap disimpan.

## Hasilnya

- Setiap presensi masuk, pulang, dan istirahat kini disertai foto dan lokasi yang bisa diperiksa
  pemilik.
- Keterlambatan, kelebihan istirahat, jam kerja yang dibayar, dan denda dihitung oleh sistem,
  sehingga rekap bulanan tidak perlu lagi disusun secara manual.
- Google Sheets milik pemilik selalu terbaru dengan sendirinya, setiap jam.
- TODO confirm: how many staff use it daily, and since when.
- TODO confirm: time saved on the monthly recap and payroll.
- TODO confirm: any change in late arrivals since lateness and fines became visible to everyone.

## Coba demonya

Demo dibuka dengan pilihan peran. Jelajahi rekap bulanan, shift, dan jadwal milik pemilik, atau
lakukan presensi sebagai karyawan dengan kamera simulasi, ambil istirahat, atau mulai sesi
kedua. Perubahan bertahan sampai halaman dimuat ulang, dan setiap nama, waktu, foto, dan tempat
adalah karangan.
