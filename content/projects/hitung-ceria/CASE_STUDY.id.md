# Hitung Ceria: aplikasi penjadwalan untuk bimbingan belajar yang sibuk

*Sebuah bimbingan belajar matematika anak di Surabaya. Nama dan data klien dirahasiakan; demo
berjalan dengan data contoh dengan nama "Hitung Ceria".*

## Masalahnya

Lembaga ini mengajarkan matematika kepada anak dari kelompok bermain sampai kelas 6, dalam bahasa
Indonesia dan bahasa Inggris. Keluarga membayar di muka untuk satu bulan les (8 jam) dan memilih
sendiri waktu datangnya. Sebelum proyek ini, semua itu berjalan lewat WhatsApp dan buku presensi
kertas.

Setiap pemesanan atau perubahan jadwal datang sebagai pesan yang harus dibaca petugas
administrasi, dicocokkan dengan buku presensi, lalu dibalas. Sisa jam setiap keluarga dicatat di
lembar kerja yang lama-lama tidak sesuai dengan kenyataan. Dua orang bisa memesan jam yang sama
padahal kursinya sudah penuh. Di akhir bulan, tidak ada yang benar-benar yakin siapa yang sudah
membayar, siapa yang masih punya sisa jam, dan les mana yang benar-benar berlangsung. Orang tua
baru tahu perkembangan anaknya jika bertanya langsung kepada guru.

Pemilik menginginkan sesuatu yang benar-benar dipakai keluarga di ponsel mereka, bisa dijalankan
guru di sela-sela les, dan dapat dipercaya oleh petugas administrasi.

## Yang kami buat

Satu aplikasi web yang dapat dipasang di ponsel seperti aplikasi biasa, dengan tampilan berbeda
untuk setiap pengguna.

**Orang tua** melihat sisa jam anaknya dalam bentuk bilah sederhana: berapa jam yang sudah
terjadwal dan berapa yang masih bisa dipesan. Mereka bisa menetapkan jadwal tetap mingguan atau
memilih les satuan, dan melihat sisa kursi di setiap jam. Mereka bisa membatalkan sampai sehari
sebelumnya dan memindahkan jadwal sendiri. Saat guru menulis catatan setelah les, orang tua
menerima notifikasi di ponselnya. Anak mendapat poin untuk setiap buku yang diselesaikan, dan
orang tua bisa melihat poinnya bertambah.

**Guru** membuka daftar siswa hari itu yang dikelompokkan menurut jam mulai. Untuk setiap anak,
mereka mengetuk hadir, tidak datang, atau izin, lalu menulis catatan singkat, yang wajib diisi jika
anak hadir. Jika dua guru mencatat anak yang sama pada saat bersamaan, guru kedua melihat apa yang
sudah disimpan guru pertama, bukan menimpanya diam-diam. Guru juga bisa melihat buku yang sedang
dipakai setiap siswa dan buku yang sudah diselesaikannya.

**Petugas administrasi** memulai dari dasbor: jumlah les hari ini, jam tersibuk, dan daftar
pekerjaan yang perlu diselesaikan, masing-masing satu ketukan dari layar tempat pekerjaan itu
dikerjakan. Isinya mencakup les yang belum dicatat, siswa yang jamnya hampir habis, keluarga yang
belum membayar, dan keluarga yang mematikan notifikasi. Dari sana mereka mencatat pembayaran,
memberi cuti sebulan (yang membatalkan les bulan itu dan mengembalikan jamnya), menjadwalkan les
pengganti, mempersingkat atau memindahkan les, menambahkan hari libur, serta mengatur jadwal guru
dan jam buka.

Dua alat kecil menghemat waktu petugas administrasi setiap hari. Yang pertama menyalin jadwal hari
itu sebagai teks, persis dalam format yang sudah dipakai di grup staf. Yang kedua membuat formulir
pembayaran keluarga sebagai gambar, siap ditempel di percakapan mereka.

Lembaga ini juga membagikan buku latihan cetak. Aplikasi mencatat jumlah buku di rak, anak mana
memakai buku apa, dan memperkirakan berapa yang perlu dipesan ulang sebelum ada yang kehabisan.

## Seberapa andal

Aplikasi pemesanan yang menyangkut uang dan waktu anak-anak harus benar, bukan sekadar bagus
dilihat. Beberapa keputusan membuat perbedaan:

- **Jam dicatat sebagai buku besar, bukan sekadar angka.** Setiap jam yang ditambahkan, dipakai,
  dikembalikan, atau dikoreksi menjadi entri tersendiri yang tidak pernah diubah. Setiap saldo
  dapat dijelaskan baris demi baris.
- **Aturannya ada di server.** Pemesanan paling lambat 24 jam sebelumnya, kapasitas per jam, jam
  istirahat siang, dan aturan cuti sebulan dijaga dalam satu lapisan yang teruji. Layar
  mencerminkan aturan itu, tetapi tidak dapat melewatinya.
- **Tidak ada yang terjadi dua kali.** Pemesanan atau pembayaran yang dikirim ulang karena sinyal
  lemah membawa sebuah kunci, sehingga ketukan kedua tidak membuat jadwal kedua.
- **Setiap keluarga hanya melihat anak-anaknya sendiri.** Basis data itu sendiri yang menjaganya,
  bukan hanya kode di depannya.
- **Dua bahasa dan mengutamakan ponsel.** Setiap layar tersedia dalam bahasa Indonesia dan bahasa
  Inggris, dan dirancang untuk ponsel orang tua terlebih dahulu.

Di baliknya ada satu server dengan pemasangan otomatis setiap kali seluruh pengujian lolos (lebih
dari 300 pengujian otomatis). Pencadangan berjalan setiap malam dan dienkripsi sebelum salinannya
disimpan di luar server.

## Hasilnya

Petugas administrasi tidak lagi mengetik ulang jadwal, menyusun ulang buku presensi, atau mengejar
sisa jam di lembar kerja. Keluarga memesan dan mengubah jadwal les kapan saja sesuai aturan
lembaga, dan mereka mengetahui perkembangan anaknya setelah setiap pertemuan, bukan di akhir
semester.

*TODO confirm with the client: number of active families and students, time saved per week at
the front desk, and any change in missed payments or double bookings since launch.*

## Peran kami

Dari awal sampai akhir, selama sekitar tiga bulan: perencanaan produk bersama pemilik, UX dan
desain visual, antarmuka, API, basis data, hosting, pencadangan, serta dukungan berkelanjutan
seiring aturan lembaga berkembang.

**Teknologi:** React dan TypeScript, Node.js dan Express, PostgreSQL dengan row-level security,
Docker di satu VPS, GitHub Actions, Web Push.
