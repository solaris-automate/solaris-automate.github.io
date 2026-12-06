// Every word the site itself says, in both languages. Project text comes from the exports.
export const LANGS = ['id', 'en'] as const;
/** Indonesian is served at the root; English under /en/. */
export const DEFAULT_LANG = 'id';
export type Lang = (typeof LANGS)[number];

export const EMAIL = 'solaris.automate@gmail.com';

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** Site URL for a path like "work/" in the given language. */
export const href = (lang: Lang, p = '') => `${BASE}${lang === 'en' ? 'en/' : ''}${p.replace(/^\//, '')}`;

/** The same page in the other language. */
export function switchLang(pathname: string, to: Lang) {
  const rest = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname.replace(/^\//, '');
  const bare = rest.replace(/^en(\/|$)/, '');
  return href(to, bare);
}

export const ui = {
  en: {
    langName: 'English',
    otherLang: 'Bahasa Indonesia',
    otherLangShort: 'ID',
    skip: 'Skip to content',
    nav: { work: 'Work', about: 'About', contact: 'Contact', home: 'Solaris home' },
    footer: {
      line: 'Custom web apps and automation for Indonesian businesses.',
      privacy: 'No cookies, no tracking.',
    },
    home: {
      title: 'Solaris: software that runs your business',
      description:
        'Solaris builds custom web apps and automation for Indonesian businesses: bookings, staff, payments and reports, on any phone. Try every project as a live demo.',
      h1: 'We build the software that runs your business.',
      lead: 'Bookings, staff, payments and reports, on any phone. Every project here has a live demo you can try as the owner, the staff or the customer.',
      cta: 'See the work',
      email: 'Email us',
      workH: 'Selected work',
      workAll: 'All projects',
      servicesH: 'What we build',
      services: [
        {
          title: 'Custom web apps',
          body: 'Booking, attendance, payments and back-office apps that your team and your customers use on their own phones, shaped around how your business already runs. Installed nowhere, updated for everyone at once.',
          proofLabel: 'Like these',
        },
        {
          title: 'Business automation',
          body: 'The repetitive jobs done for you: attendance copied to the owner’s Google Sheet every hour, reminders written and ready to send, lateness fines and coach pay worked out from real records.',
          proofLabel: 'Seen in',
        },
      ],
      contactH: 'Tell us how your business runs today.',
      contactBody:
        'Which chats, papers and spreadsheets does your team juggle? Describe it in a short email, in Bahasa Indonesia or English.',
    },
    work: {
      title: 'Work',
      description: 'Every Solaris project, with a case study and a live demo: booking, attendance, scheduling and finance apps for Indonesian businesses.',
      h1: 'Work',
      lead: 'Each project is a real app built for a real business. The clients stay anonymous; the demos run on invented data.',
      filterH: 'Filter projects',
      industry: 'Industry',
      stack: 'Built with',
      all: 'All',
      showing: (n: number, total: number) => (n === total ? `Showing all ${total} projects` : `Showing ${n} of ${total} projects`),
      none: 'No project matches both filters.',
      clear: 'Clear filters',
    },
    card: { read: 'Read the case study', demo: 'Try the demo' },
    project: {
      back: 'All work',
      client: 'Client',
      industry: 'Industry',
      year: 'Year',
      role: 'Our role',
      duration: 'Built in',
      weeks: (n: number) => `${n} weeks`,
      tryDemo: 'Try the live demo',
      problemH: 'The problem',
      solutionH: 'What we built',
      outcomesH: 'Results',
      galleryH: 'Screens',
      desktop: 'Desktop',
      phone: 'Phone',
      highlightsH: 'Built to hold up',
      stackH: 'Stack',
      stackRows: { frontend: 'Front end', backend: 'Back end', database: 'Database', hosting: 'Hosting', other: 'Also' },
      storyH: 'The full story',
      storyOpen: (min: number) => `Read the full case study (${min} min)`,
      englishOnly: '',
      next: 'Next project',
      openImage: 'Open full size',
    },
    demo: {
      h: 'Try the live demo',
      note: 'It runs in your browser on invented sample data. Click anything: whatever you change resets when you reload.',
      as: (label: string) => `Try it as ${label}`,
      pickerNote: 'Each button opens the demo on its own start screen. Tap the same role there to begin.',
      device: 'View',
      desktop: 'Desktop',
      phone: 'Phone',
      fullscreen: 'Open full screen',
      close: 'Close demo',
      idle: 'Pick a role above to start the demo here.',
      loading: (label: string) => `Loading the demo as ${label}…`,
      ready: (label: string) => `Demo ready, as ${label}.`,
      closed: 'Demo closed.',
      frameTitle: (name: string, label: string) => `Live demo of ${name}, as ${label}`,
      tryH: (label: string) => `Things to try as ${label}`,
      language: 'Screens inside the demo use the real app’s own language, which is often Bahasa Indonesia.',
    },
    promise: {
      h: 'What you can count on',
      lead: 'These are written into every Solaris agreement, before any work starts.',
      more: 'Read the details',
      groups: [
        {
          h: 'The deal',
          items: [
            { icon: 'receipt', t: 'A fixed price, agreed first', s: 'No surprise bills.', b: 'Scope and price are agreed in writing before any work starts. If something new comes up along the way, we quote it first and you decide. You never get a bill you did not agree to.' },
            { icon: 'key', t: 'You own everything', s: 'Code, data and accounts in your name.', b: 'The source code, the database and every account are in your business’s name. If you ever stop working with us, you keep all of it and can hand it to any developer.' },
            { icon: 'wrench', t: 'Free bug fixes after launch', s: '2 months as standard.', b: 'Anything that does not work as agreed is fixed at no cost for 2 months after launch. Your agreement can set a different period for your project.' },
            { icon: 'life-buoy', t: 'Support when you want it', s: 'An optional monthly plan.', b: 'A monthly plan covers hosting, updates and small changes. It is optional: the app is yours either way.' },
          ],
        },
        {
          h: 'Your data',
          items: [
            { icon: 'lock', t: 'Each person sees only their own data', s: 'Enforced by the database.', b: 'Access rules sit in the database itself, not only on the screen. A customer sees only their own bookings, and staff see only what their role needs.' },
            { icon: 'history', t: 'Backed up automatically', s: 'Records can be restored.', b: 'The database is backed up automatically, so records can be brought back after a mistake or an outage.' },
            { icon: 'circle-check', t: 'Tested before every update', s: 'The rules that matter, checked.', b: 'Automated tests check the rules your business depends on, such as bookings, credits and pay, before each update goes live.' },
            { icon: 'shield-check', t: 'Personal data handled by the law', s: 'In line with UU PDP.', b: 'Every app ships with its own privacy policy and collects only what it needs, in line with Indonesia’s Personal Data Protection Law (UU No. 27 of 2022).' },
          ],
        },
      ],
    },
    about: {
      title: 'About Solaris',
      description: 'Solaris builds custom web apps and business automation for Indonesian businesses, end to end.',
      h1: 'About Solaris',
      lead: 'Solaris builds custom web apps and automation for Indonesian businesses that have outgrown WhatsApp threads, paper registers and spreadsheets.',
      body: [
        'We work end to end: planning with the owner, design, the build, launch and support afterwards. You talk to the people who write the software.',
        'Every project starts from the way your business already runs: the chat where bookings arrive, the paper where attendance is signed, the spreadsheet where the month is added up. The app replaces those, not your habits.',
      ],
      principlesH: 'How we build',
      principles: [
        { t: 'On the phones you already have', b: 'Staff and customers open a web address. Nothing to install, nothing to update.' },
        { t: 'Rules the system keeps', b: 'No double bookings, no clock-ins from outside the shop, no credit spent twice. The software enforces it, so nobody has to remember.' },
        { t: 'Numbers you can trace', b: 'Hours, credits, fines and pay are worked out from the records, and every total can be opened to see where it came from.' },
        { t: 'Private by default', b: 'Clients are never named here, and every demo on this site runs on invented data.' },
      ],
      cta: 'See the work',
    },
    contact: {
      title: 'Contact Solaris',
      description: 'Email Solaris about the app or automation your business needs.',
      h1: 'Contact',
      lead: 'The quickest way to reach us is email.',
      helpsH: 'What helps us reply',
      helps: [
        'What your business does, and roughly how many people work there.',
        'How bookings, attendance, payments or reports work today: chats, paper, spreadsheets.',
        'Who would use the app: you, your staff, your customers.',
      ],
      subject: 'A project for my business',
      either: 'Write in Bahasa Indonesia or English.',
    },
    notFound: { title: 'Page not found', h1: 'This page doesn’t exist.', body: 'The link may be old, or the address mistyped.', home: 'Go to the home page', work: 'See the work' },
  },
  // Bahasa Indonesia, written to EYD Edisi V and KBBI: presensi (not absensi) for attendance,
  // ponsel, peramban, basis data, pengembang, lembar kerja, kode sumber, and the law's own term
  // "Pelindungan Data Pribadi". Brand and product names stay as they are.
  id: {
    langName: 'Bahasa Indonesia',
    otherLang: 'English',
    otherLangShort: 'EN',
    skip: 'Langsung ke isi',
    nav: { work: 'Karya', about: 'Tentang', contact: 'Kontak', home: 'Beranda Solaris' },
    footer: {
      line: 'Aplikasi web dan otomatisasi khusus untuk usaha di Indonesia.',
      privacy: 'Tanpa kuki (cookie) dan tanpa pelacakan.',
    },
    home: {
      title: 'Solaris: aplikasi yang menjalankan usaha Anda',
      description:
        'Solaris membuat aplikasi web dan otomatisasi khusus untuk usaha di Indonesia: pemesanan, staf, pembayaran, dan laporan, di ponsel apa pun. Setiap proyek bisa dicoba langsung lewat demonya.',
      h1: 'Kami membuat aplikasi yang menjalankan usaha Anda.',
      lead: 'Pemesanan, staf, pembayaran, dan laporan, di ponsel apa pun. Setiap proyek di sini punya demo yang bisa Anda coba langsung sebagai pemilik, staf, atau pelanggan.',
      cta: 'Lihat karya kami',
      email: 'Kirim email',
      workH: 'Karya pilihan',
      workAll: 'Semua proyek',
      servicesH: 'Yang kami buat',
      services: [
        {
          title: 'Aplikasi web khusus',
          body: 'Aplikasi pemesanan, presensi, pembayaran, dan administrasi yang dipakai tim dan pelanggan Anda dari ponsel masing-masing, disusun mengikuti cara usaha Anda berjalan. Tidak perlu dipasang, dan setiap pembaruan langsung sampai ke semua pengguna.',
          proofLabel: 'Contohnya',
        },
        {
          title: 'Otomatisasi usaha',
          body: 'Pekerjaan berulang dikerjakan oleh sistem: data presensi disalin ke Google Sheets pemilik setiap jam, pesan pengingat sudah tersusun dan siap dikirim, serta denda keterlambatan dan honor pelatih dihitung dari catatan yang sebenarnya.',
          proofLabel: 'Ada di',
        },
      ],
      contactH: 'Ceritakan cara usaha Anda berjalan saat ini.',
      contactBody:
        'Percakapan WhatsApp, catatan kertas, dan lembar kerja apa saja yang dipakai tim Anda? Ceritakan lewat email singkat, dalam bahasa Indonesia atau bahasa Inggris.',
    },
    work: {
      title: 'Karya',
      description: 'Semua proyek Solaris, lengkap dengan studi kasus dan demo langsung: aplikasi pemesanan, presensi, penjadwalan, dan keuangan untuk usaha di Indonesia.',
      h1: 'Karya',
      lead: 'Setiap proyek adalah aplikasi nyata untuk usaha nyata. Nama klien dirahasiakan, dan semua demo memakai data contoh.',
      filterH: 'Saring proyek',
      industry: 'Bidang usaha',
      stack: 'Dibuat dengan',
      all: 'Semua',
      showing: (n: number, total: number) => (n === total ? `Menampilkan semua ${total} proyek` : `Menampilkan ${n} dari ${total} proyek`),
      none: 'Tidak ada proyek yang cocok dengan kedua saringan.',
      clear: 'Hapus saringan',
    },
    card: { read: 'Baca studi kasus', demo: 'Coba demonya' },
    project: {
      back: 'Semua karya',
      client: 'Klien',
      industry: 'Bidang usaha',
      year: 'Tahun',
      role: 'Peran kami',
      duration: 'Lama pengerjaan',
      weeks: (n: number) => `${n} minggu`,
      tryDemo: 'Coba demo langsung',
      problemH: 'Masalahnya',
      solutionH: 'Yang kami buat',
      outcomesH: 'Hasilnya',
      galleryH: 'Tampilan',
      desktop: 'Komputer',
      phone: 'Ponsel',
      highlightsH: 'Dibuat agar andal',
      stackH: 'Teknologi',
      stackRows: { frontend: 'Antarmuka', backend: 'Server', database: 'Basis data', hosting: 'Hosting', other: 'Lainnya' },
      storyH: 'Cerita lengkapnya',
      storyOpen: (min: number) => `Baca studi kasus lengkap (${min} menit)`,
      englishOnly: 'Studi kasus ini baru tersedia dalam bahasa Inggris.',
      next: 'Proyek berikutnya',
      openImage: 'Buka ukuran penuh',
    },
    demo: {
      h: 'Coba demo langsung',
      note: 'Demo ini berjalan di peramban Anda dengan data contoh. Silakan coba apa saja: semua perubahan kembali seperti semula saat halaman dimuat ulang.',
      as: (label: string) => `Coba sebagai ${label}`,
      pickerNote: 'Setiap tombol membuka layar awal demo. Ketuk peran yang sama di sana untuk memulai.',
      device: 'Tampilan',
      desktop: 'Komputer',
      phone: 'Ponsel',
      fullscreen: 'Buka layar penuh',
      close: 'Tutup demo',
      idle: 'Pilih peran di atas untuk memulai demo di sini.',
      loading: (label: string) => `Memuat demo sebagai ${label}…`,
      ready: (label: string) => `Demo siap, sebagai ${label}.`,
      closed: 'Demo ditutup.',
      frameTitle: (name: string, label: string) => `Demo langsung ${name}, sebagai ${label}`,
      tryH: (label: string) => `Yang bisa dicoba sebagai ${label}`,
      language: 'Layar di dalam demo memakai bahasa aplikasi aslinya.',
    },
    promise: {
      h: 'Yang Anda dapatkan dari kami',
      lead: 'Semua ini tertulis di setiap perjanjian Solaris sebelum pekerjaan dimulai.',
      more: 'Baca rinciannya',
      groups: [
        {
          h: 'Kesepakatan',
          items: [
            { icon: 'receipt', t: 'Harga tetap, disepakati di awal', s: 'Tidak ada tagihan tak terduga.', b: 'Lingkup pekerjaan dan harga disepakati secara tertulis sebelum pekerjaan dimulai. Jika muncul kebutuhan baru di tengah jalan, kami mengajukan penawaran lebih dulu dan Anda yang memutuskan. Anda tidak akan menerima tagihan yang belum Anda setujui.' },
            { icon: 'key', t: 'Semuanya milik Anda', s: 'Kode, data, dan akun atas nama Anda.', b: 'Kode sumber, basis data, dan semua akun terdaftar atas nama usaha Anda. Jika suatu saat kerja sama kita berakhir, semuanya tetap milik Anda dan dapat diserahkan kepada pengembang mana pun.' },
            { icon: 'wrench', t: 'Perbaikan kesalahan tanpa biaya', s: 'Standarnya 2 bulan setelah peluncuran.', b: 'Fitur yang tidak berjalan sesuai kesepakatan diperbaiki tanpa biaya selama 2 bulan setelah aplikasi diluncurkan. Masa ini dapat diatur berbeda dalam perjanjian proyek Anda.' },
            { icon: 'life-buoy', t: 'Dukungan saat Anda membutuhkannya', s: 'Paket bulanan, tidak wajib.', b: 'Paket bulanan mencakup hosting, pembaruan, dan perubahan kecil. Paket ini tidak wajib: aplikasinya tetap milik Anda.' },
          ],
        },
        {
          h: 'Data Anda',
          items: [
            { icon: 'lock', t: 'Setiap orang hanya melihat datanya sendiri', s: 'Dijaga langsung oleh basis data.', b: 'Aturan akses ditanamkan di basis data, bukan hanya di tampilan layar. Pelanggan hanya dapat melihat pesanannya sendiri, dan staf hanya dapat melihat data yang dibutuhkan sesuai perannya.' },
            { icon: 'history', t: 'Dicadangkan secara otomatis', s: 'Data dapat dipulihkan.', b: 'Basis data dicadangkan secara otomatis sehingga data dapat dipulihkan jika terjadi kesalahan atau gangguan.' },
            { icon: 'circle-check', t: 'Diuji sebelum setiap pembaruan', s: 'Aturan penting selalu diperiksa.', b: 'Pengujian otomatis memeriksa aturan yang menjadi pegangan usaha Anda, seperti pemesanan, kredit, dan honor, sebelum setiap pembaruan diterapkan.' },
            { icon: 'shield-check', t: 'Data pribadi dikelola sesuai hukum', s: 'Sesuai UU PDP.', b: 'Setiap aplikasi dilengkapi kebijakan privasi sendiri dan hanya mengumpulkan data yang diperlukan, sesuai dengan Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.' },
          ],
        },
      ],
    },
    about: {
      title: 'Tentang Solaris',
      description: 'Solaris membuat aplikasi web dan otomatisasi khusus untuk usaha di Indonesia, dari perencanaan sampai dukungan setelah peluncuran.',
      h1: 'Tentang Solaris',
      lead: 'Solaris membuat aplikasi web dan otomatisasi khusus untuk usaha di Indonesia yang sudah kewalahan dengan grup WhatsApp, buku catatan, dan lembar kerja.',
      body: [
        'Kami mengerjakan semuanya: perencanaan bersama pemilik usaha, desain, pembuatan, peluncuran, dan dukungan sesudahnya. Anda berbicara langsung dengan orang yang menulis kode aplikasinya.',
        'Setiap proyek berangkat dari cara usaha Anda berjalan sekarang: percakapan tempat pesanan masuk, kertas tempat presensi ditandatangani, dan lembar kerja tempat rekap bulanan dihitung. Aplikasi kami menggantikan semua itu, bukan kebiasaan kerja Anda.',
      ],
      principlesH: 'Cara kami bekerja',
      principles: [
        { t: 'Di ponsel yang sudah Anda miliki', b: 'Staf dan pelanggan cukup membuka alamat web. Tidak perlu memasang atau memperbarui aplikasi.' },
        { t: 'Aturan dijaga oleh sistem', b: 'Tidak ada pemesanan ganda, tidak ada presensi dari luar toko, dan tidak ada kredit yang terpakai dua kali. Sistem yang menjaganya sehingga tidak ada yang perlu mengingat.' },
        { t: 'Angka yang dapat ditelusuri', b: 'Jam kerja, kredit, denda, dan honor dihitung dari catatan, dan setiap total dapat dibuka untuk melihat asal angkanya.' },
        { t: 'Privasi sejak awal', b: 'Nama klien tidak pernah disebutkan di sini, dan setiap demo di situs ini memakai data contoh.' },
      ],
      cta: 'Lihat karya kami',
    },
    contact: {
      title: 'Hubungi Solaris',
      description: 'Kirim email kepada Solaris tentang aplikasi atau otomatisasi yang dibutuhkan usaha Anda.',
      h1: 'Kontak',
      lead: 'Cara tercepat menghubungi kami adalah melalui email.',
      helpsH: 'Yang membantu kami menjawab',
      helps: [
        'Bidang usaha Anda dan kira-kira berapa orang yang bekerja di sana.',
        'Cara pemesanan, presensi, pembayaran, atau laporan berjalan saat ini: lewat percakapan WhatsApp, kertas, atau lembar kerja.',
        'Siapa yang akan memakai aplikasinya: Anda, staf, atau pelanggan.',
      ],
      subject: 'Proyek untuk usaha saya',
      either: 'Silakan menulis dalam bahasa Indonesia atau bahasa Inggris.',
    },
    notFound: { title: 'Halaman tidak ditemukan', h1: 'Halaman ini tidak ada.', body: 'Tautannya mungkin sudah tidak berlaku, atau alamatnya salah ketik.', home: 'Kembali ke beranda', work: 'Lihat karya kami' },
  },
} as const;

export const t = (lang: Lang) => ui[lang];
