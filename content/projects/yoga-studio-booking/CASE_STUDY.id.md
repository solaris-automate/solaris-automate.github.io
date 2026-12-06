# Sanggar Yoga Surabaya: pemesanan, meja depan, dan keuangan dalam satu tempat

*Sebuah studio yoga kecil mengganti percakapan WhatsApp, daftar kertas, dan lembar kerja dengan satu aplikasi web yang dipakai pelanggan, meja depan, dan pemiliknya setiap hari.*

## Masalahnya

Sanggar Yoga Surabaya adalah studio satu ruangan dengan selusin matras, jadwal mingguan, dan sekelompok peserta tetap yang setia. Sebelum proyek ini, seluruh kegiatan studio berjalan lewat WhatsApp.

Pelanggan mengirim pesan untuk bertanya apakah masih ada tempat di kelas Kamis malam. Meja depan menggulir kembali percakapan untuk menghitung siapa saja yang sudah menyatakan ikut, lalu menunggu foto bukti transfer. Paket kelas dicatat dengan tangan, sehingga pertanyaan "sisa kelas saya berapa?" berarti harus membuka buku catatan. Ada yang memesan tetapi tidak membayar, ada pula yang sudah membayar tetapi terlupa.

Pemilik menghadapi gambaran yang paling sulit. Untuk mengetahui apakah sebulan berjalan baik, ia harus menjumlahkan transfer, uang tunai, sewa, dan honor pelatih dari tiga tempat berbeda. Honor pelatih sendiri dihitung dari daftar hadir di akhir setiap bulan, pekerjaan lambat yang mudah keliru.

Studio menginginkan sesuatu yang sederhana bagi peserta tetap, cepat bagi meja depan yang sibuk, dan cukup jujur soal uang sehingga pemilik bisa memercayai angkanya.

## Yang kami buat

Kami merancang dan membuat satu aplikasi web dengan tiga pintu: satu untuk pelanggan, satu untuk meja depan, dan satu untuk pemilik. Aplikasi ini terbuka di peramban ponsel apa pun, tanpa perlu dipasang, dan tersedia dalam bahasa Indonesia atau bahasa Inggris.

Aturan yang paling penting berada di basis data, bukan di layar. Sebuah kelas tidak pernah bisa menampung lebih banyak orang daripada jumlah matrasnya, sekalipun dua orang mengetuk "pesan" untuk matras terakhir pada detik yang sama. Kredit paket tidak pernah bisa terpakai dua kali. Setiap perubahan kredit seseorang dicatat beserta alasannya. Jaminan-jaminan ini dilindungi oleh 39 rangkaian pengujian otomatis.

Pembayaran mengikuti cara studio yang sudah berjalan: transfer bank lokal. Saat pelanggan memesan, tempatnya ditahan untuk waktu tertentu. Mereka mentransfer, mengetuk "Saya sudah bayar", lalu meja depan mengonfirmasinya. Jika tidak ada yang membayar, masa tahannya habis dengan sendirinya dan tempat itu terbuka kembali.

Pesan tetap dikirim lewat WhatsApp, karena di sanalah para pelanggan berada. Alih-alih mengetik, meja depan cukup mengetuk tombol, dan pengingat, konfirmasi, atau permintaan pembayaran yang sudah tertulis langsung terbuka di WhatsApp.

## Cara setiap orang memakainya

### Pelanggan

Pelanggan membuka situs studio dan melihat jadwal minggu ini: setiap kelas, pelatih dan tingkatannya, serta sisa matras yang tersedia. Mereka memilih kelas, lalu membayar kelas itu saja atau memakai kredit dari paketnya.

Halaman mereka sendiri menampilkan yang penting secara sekilas: kelas mendatang, sisa kredit, dan tanggal paketnya berakhir. Mereka bisa membatalkan, membeli paket, memakai voucer, atau meminta kelas privat empat mata dengan pelatih yang mereka sukai. Masuk cukup dengan nomor WhatsApp dan PIN pendek, tanpa email atau kata sandi yang perlu diingat.

### Meja depan

Meja depan memulai hari dari satu halaman, "Perlu perhatian". Isinya transfer yang menunggu diperiksa, permintaan kelas privat yang baru, anggota yang paketnya akan habis dalam beberapa hari, dan kelas besok yang masih perlu dikirimi pengingat.

Memeriksa pembayaran cukup dengan satu ketukan: setujui dan pemesanan atau paketnya langsung aktif, atau tolak dengan alasan. Jadwal untuk minggu-minggu berikutnya dibuat dari templat mingguan, sehingga tidak ada yang perlu mengetik kelas satu per satu. Selama kelas berlangsung, meja depan mencatat siapa yang datang, dan jika sebuah kelas harus dibatalkan, aplikasi menampilkan semua orang yang terdampak agar bisa dipindahkan atau dikembalikan dananya.

### Pemilik

Pemilik mendapat semua yang dimiliki meja depan, ditambah area keuangan privat yang ditulis dengan bahasa sederhana.

Ringkasannya menampilkan pemasukan, biaya, dan laba setiap bulan. Ringkasan ini menjawab dua pertanyaan yang terdengar mirip tetapi berbeda: berapa uang yang masuk bulan ini, dan berapa pendapatan dari kelas-kelas bulan ini.

Buku kas mencatat setiap pembayaran, pengembalian dana, dan pengeluaran, lengkap dengan saringan dan ekspor ke Excel untuk akuntan. Honor pelatih dihitung dari kehadiran sebenarnya: pemilik mengatur tingkatan honor (makin banyak peserta, makin besar honornya), menambahkan bonus atau koreksi bila perlu, dan penggajian bulan itu siap dalam hitungan menit. Harga, paket, voucer, dan aturan pemesanan bisa diubah tanpa bantuan pengembang.

## Hasilnya

Platform ini berjalan dari baris kode pertama sampai peluncuran dalam sekitar empat minggu dan dibuka untuk pelanggan dengan voucer pembukaan *(TODO confirm launch date and promo)*. Pemesanan, pemeriksaan pembayaran, dan presensi pindah dari percakapan WhatsApp dan kertas ke satu tempat *(TODO confirm)*. Karena batas tempat dijaga oleh basis data, kelebihan peserta tidak mungkin lagi terjadi *(TODO confirm: no overbooked classes since launch)*. Pemilik kini mendapat laporan laba bulanan dan honor pelatih dari sistem, bukan menyusunnya secara manual *(TODO confirm)*.

Studio tidak perlu mengubah cara kerjanya: pelanggan tetap membayar lewat transfer bank dan berkomunikasi dengan studio lewat WhatsApp. Aplikasi ini mengambil alih pekerjaan menghitung, memeriksa, dan menagih dari meja depan, sehingga orang-orang di meja depan punya lebih banyak waktu untuk orang-orang di atas matras.

*Nama, angka, dan catatan dalam demo dan tangkapan layar adalah karangan. Nama asli dan rincian studio telah diubah.*
