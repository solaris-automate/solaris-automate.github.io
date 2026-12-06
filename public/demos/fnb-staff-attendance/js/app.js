// Screens for the Surya Bakery demo: a static recreation of the attendance app.
import { icon, esc, fmtJam, fmtTanggal, fmtTanggalPanjang, fmtRupiah, fmtMenitKeJam, parseJam, fmtDurasi, fmtNoHp, NAMA_BULAN, fotoContoh } from './lib.js';
import * as D from './data.js';

const { api } = D;
const $app = document.getElementById('app');
const $ov = document.getElementById('overlay');
const $toasts = document.getElementById('toasts');
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const S = {
  as: null, who: null, tab: 'hari-ini', q: '', tanggal: null, bulan: 11, tahun: 2026, open: null,
  edit: { durasi: false, shift: false, jadwal: false }, dur: null, grid: null,
};
const TABS = [
  { key: 'hari-ini', label: 'Bekerja Hari Ini', ic: 'clipboard' },
  { key: 'karyawan', label: 'Kelola Karyawan', ic: 'users' },
  { key: 'rekap', label: 'Rekap Absensi', ic: 'calRange' },
  { key: 'shift', label: 'Pengaturan Shift', ic: 'settings' },
];
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];

// ── URL: ?as=admin|employee&who=<id>  #tab&open=<id>&modal=<name> ──
function readURL() {
  const q = new URLSearchParams(location.search);
  S.as = ['admin', 'employee'].includes(q.get('as')) ? q.get('as') : null;
  S.who = q.get('who');
  const [first, ...rest] = location.hash.slice(1).split('&');
  const h = Object.fromEntries(rest.map((p) => p.split('=').map(decodeURIComponent)));
  if (first && TABS.some((t) => t.key === first)) S.tab = first;
  if (h.open) S.open = h.open;
  if (h.bulan) S.bulan = Number(h.bulan);
  if (h.tahun) S.tahun = Number(h.tahun);
  if (h.tanggal) S.tanggal = h.tanggal;
  if (h.edit && h.edit in S.edit) S.edit[h.edit] = true;
  return h;
}
function writeURL() {
  const q = new URLSearchParams();
  if (S.as) q.set('as', S.as);
  if (S.as === 'employee' && S.who) q.set('who', S.who);
  const hash = S.as === 'admin' ? `#${S.tab}` : '';
  history.replaceState(null, '', `${location.pathname}${q.toString() ? '?' + q : ''}${hash}`);
}
function go(patch) {
  Object.assign(S, patch);
  if (S.as !== 'employee' || !S.who) D.signOut();
  writeURL();
  render();
  window.scrollTo(0, 0);
}

// ── Toast, modal, confirm ──
function toast(msg, type = 'success', ms = 3500) {
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' error' : '');
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.textContent = msg;
  $toasts.append(el);
  setTimeout(() => el.remove(), ms);
}
let modalState = null;
function openModal({ title = '', body, size = '', onMount }) {
  const lastFocus = document.activeElement;
  $ov.innerHTML = `<div class="scrim"><div class="bg" data-x></div>
    <div class="dialog ${size}" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(title || 'Dialog')}">
      <div class="grab"><i></i></div>
      ${title ? `<div class="dh"><h3>${esc(title)}</h3><button class="iconbtn" data-x aria-label="Tutup">${icon('x')}</button></div>` : ''}
      <div class="db">${body}</div>
    </div></div>`;
  document.body.style.overflow = 'hidden';
  modalState = { locked: false, lastFocus };
  const dlg = $ov.querySelector('.dialog');
  onMount?.(dlg);
  (dlg.querySelector('input:not([disabled]),select,button[data-ok],button:not([data-x])') ?? dlg).focus?.();
  return dlg;
}
function closeModal() {
  if (!modalState) return;
  const { lastFocus } = modalState;
  $ov.innerHTML = '';
  document.body.style.overflow = '';
  modalState = null;
  lastFocus?.focus?.();
}
$ov.addEventListener('click', (e) => { if (e.target.closest('[data-x]') && !modalState?.locked) closeModal(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (document.querySelector('.cam')) { document.querySelector('.cam [data-cam-x]')?.click(); return; }
  if (modalState && !modalState.locked) closeModal();
});
function confirmDlg({ title, message, confirmLabel = 'Ya, Lanjutkan', danger = false, onConfirm }) {
  const dlg = openModal({
    title: '',
    body: `<div class="confirm"><div class="ic ${danger ? 'danger' : ''}">${icon(danger ? 'alert' : 'info', 'lg')}</div>
      <h3>${esc(title)}</h3><p>${esc(message)}</p></div>
      <div class="dfoot"><button class="btn btn-tonal" data-x>Batal</button>
      <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-ok>${esc(confirmLabel)}</button></div>`,
  });
  dlg.querySelector('[data-ok]').addEventListener('click', async () => {
    try { await onConfirm(); closeModal(); render(); } catch (e) { closeModal(); toast(e.message || 'Terjadi kesalahan', 'error'); }
  });
}
const emptyState = (ic, title, desc) => `<div class="es"><div class="ic">${icon(ic, 'lg')}</div><p class="t">${esc(title)}</p><p class="d">${esc(desc)}</p></div>`;

// ══ Start: persona picker (replaces the login form; no PIN anywhere) ══
function viewStart() {
  const p = D.getMeta().personas;
  const list = api.get_karyawan(true);
  const k = (id) => list.find((x) => x.id === id);
  const quick = [
    [p.working, 'Sedang bekerja', 'b-hadir'],
    [p.onBreak, 'Sedang istirahat', 'b-sakit'],
    [p.secondSession, 'Sesi kedua hari ini', 'b-hadir'],
    [p.notYet, 'Belum absen', 'b-neutral'],
    [p.onLeave, 'Izin hari ini', 'b-izin'],
  ].filter(([id]) => k(id));
  const nama = esc(api.get_pengaturan().nama_usaha);
  return `<div class="start"><div class="start-box">
    <div class="start-head"><div class="start-mark">${icon('coffee', 'lg')}</div><div><h1>${nama}</h1></div></div>
    <p class="lede">Aplikasi absensi dan shift karyawan. Pilih peran untuk mencoba demo.
      <small>Interactive demo with sample data. Pick a role to start.</small></p>
    <h2>Pilih peran</h2>
    <div class="persona-grid">
      <button class="persona p-admin" data-act="as-admin"><span class="av">${icon('shield')}</span>
        <span><b>Lanjut sebagai Admin</b><span class="s">Rekap, denda, karyawan, shift dan jadwal</span></span></button>
      <button class="persona" data-act="as-employee"><span class="av">${icon('users')}</span>
        <span><b>Lanjut sebagai Karyawan</b><span class="s">Mulai dari layar pilih nama</span></span></button>
    </div>
    <h2>Langsung masuk sebagai karyawan</h2>
    <div class="persona-grid">
      ${quick.map(([id, st, cls]) => `<button class="persona" data-act="as-who" data-id="${esc(id)}"><span class="av">${icon('user')}</span>
        <span><b>${esc(k(id).nama)}</b><span class="s">${esc(k(id).role)} · ${esc(k(id).jenis_employment)}</span></span>
        <span class="badge ${cls} st">${st}</span></button>`).join('')}
    </div>
    <p class="start-foot">Semua nama, jam, foto, lokasi dan angka di demo ini adalah data contoh. Perubahan hanya tersimpan sampai halaman dimuat ulang. Tanggal demo: ${fmtTanggalPanjang(D.today())}.</p>
  </div></div>`;
}

// ══ Employee: login list ══
function empListHTML() {
  const data = api.get_karyawan();
  const q = S.q.trim().toLowerCase();
  const hasil = q ? data.filter((k) => k.nama.toLowerCase().includes(q)) : data;
  if (!hasil.length) return `<p class="empty">${data.length ? 'Nama tidak ditemukan.' : 'Belum ada karyawan aktif. Hubungi admin.'}</p>`;
  return hasil.map((k) => `<li><button class="emp" data-act="pick-emp" data-id="${esc(k.id)}">
    <span class="av">${icon('user')}</span>
    <span style="min-width:0;flex:1"><span class="nm">${esc(k.nama)}</span><span class="sub">${esc(k.role)}${k.jenis_employment ? ' · ' + esc(k.jenis_employment) : ''}</span></span>
    <span class="chev">${icon('chevR')}</span></button></li>`).join('');
}
function viewLogin() {
  const nama = esc(api.get_pengaturan().nama_usaha);
  return `<div class="login">
    <header class="brand"><div class="mk">${icon('coffee')}</div><h1>${nama}</h1>
      <p>Sistem Absensi &amp; Operasional Karyawan</p><p class="s">Silakan pilih nama Anda di samping untuk Melakukan Absensi.</p></header>
    <main class="login-main"><div class="login-panel">
      <h2>Pilih Karyawan</h2><p class="hint">Cari nama Anda atau pilih dari daftar di bawah.</p>
      <div class="search">${icon('search')}<input class="input" data-in="q" value="${esc(S.q)}" placeholder="Cari nama karyawan..." aria-label="Cari nama"></div>
      <ul class="emplist" id="emplist">${empListHTML()}</ul>
      <div class="login-foot">
        <p class="demo-hint">Demo: ketuk nama untuk langsung masuk, tanpa PIN.</p>
        <button class="btn btn-ghost btn-sm" data-act="jadwal">${icon('calendar', 'sm')} Lihat Jadwal</button>
        <button class="btn btn-ghost btn-sm" data-act="as-admin">${icon('shield', 'sm')} Masuk sebagai Admin</button>
      </div>
    </div></main></div>`;
}
function jadwalViewHTML(data) {
  if (!data.length) return `<p class="empty">Belum ada jadwal.</p>`;
  const roles = new Map();
  for (const j of data) {
    if (!roles.has(j.shift_role)) roles.set(j.shift_role, new Map());
    const sm = roles.get(j.shift_role);
    if (!sm.has(j.shift_id)) sm.set(j.shift_id, { label: j.shift_label, jam: j.shift_jam_mulai, byHari: {} });
    (sm.get(j.shift_id).byHari[j.hari] ??= []).push(j.nama);
  }
  return `<div class="jv">${[...roles].map(([role, sm]) => `<div><p class="role">${esc(role)}</p><div class="wrap"><table>
    <thead><tr><th>Shift</th>${HARI.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
    <tbody>${[...sm.values()].map((s) => `<tr><td><span class="lb">${esc(s.label)}</span><span class="tm">${fmtMenitKeJam(s.jam)}</span></td>
      ${HARI.map((_, i) => { const n = s.byHari[i + 1] ?? []; return `<td>${n.length ? n.map((x) => `<p>${esc(x)}</p>`).join('') : '<span class="nil">–</span>'}</td>`; }).join('')}</tr>`).join('')}</tbody>
  </table></div></div>`).join('')}</div>`;
}
const openJadwal = () => openModal({ title: 'Jadwal Mingguan', size: 'xl', body: jadwalViewHTML(api.get_jadwal_mingguan()) });

// ══ Employee: attendance ══
function myToday() {
  const user = D.currentUser();
  const milik = api.get_absensi_hari_ini().filter((l) => l.karyawan_id === user.id);
  const aktif = milik.find((l) => l.jam_masuk && !l.jam_keluar) ?? null;
  const terakhir = milik.at(-1) ?? null;
  const izin = milik.find((l) => ['izin', 'sakit', 'alpha'].includes(l.status)) ?? null;
  return { user, milik, aktif, izin, log: aktif ?? izin ?? terakhir };
}
function viewAbsen() {
  const { user, milik, aktif, izin, log } = myToday();
  const sudahMasuk = !!log?.jam_masuk, sudahKeluar = !!log?.jam_keluar, izinSakit = !!izin;
  const selesaiTapiMasihBisa = sudahKeluar && !aktif && !izinSakit;
  const sedangBreak = !!(log?.jam_break_mulai && !log.jam_break_selesai);
  const sudahBreak = !!log?.jam_break_selesai;
  const pos = D.posisi();
  const jarak = D.jarakKeToko(pos.lat, pos.lng);

  let status;
  if (izinSakit) status = `<div class="status"><span class="badge b-neutral">Tercatat ${esc(log.status)}</span>${log.keterangan ? `<p class="s" style="margin-top:8px">${esc(log.keterangan)}</p>` : ''}</div>`;
  else if (selesaiTapiMasihBisa) {
    const total = milik.reduce((t, s) => t + (s.jam_kerja_menit || 0), 0);
    status = `<div class="status"><span class="big">${icon('check', 'xl')}</span><p class="t">Sesi sebelumnya selesai</p>
      <div class="sessions">${milik.map((s, i) => `<p>Sesi ${i + 1}: ${fmtJam(s.jam_masuk)} – ${fmtJam(s.jam_keluar)}${s.jam_kerja_menit ? ` (${fmtDurasi(s.jam_kerja_menit)})` : ''}</p>`).join('')}</div>
      ${total > 0 ? `<p class="total">Total: ${fmtDurasi(total)}</p>` : ''}<p class="x">Tekan Clock In untuk memulai sesi baru.</p></div>`;
  } else if (sedangBreak) status = `<div class="status"><p class="t">${icon('clock', 'sm')} Sedang Istirahat</p><p class="s">Mulai istirahat jam ${fmtJam(log.jam_break_mulai)}</p></div>`;
  else if (sudahMasuk) status = `<div class="status"><p class="t">Sedang bekerja</p><p class="s">Masuk jam ${fmtJam(log.jam_masuk)}</p>
      ${sudahBreak ? `<p class="x">Selesai istirahat: ${fmtJam(log.jam_break_selesai)}</p>` : ''}${log.keterangan ? `<p class="x"><i>${esc(log.keterangan)}</i></p>` : ''}</div>`;
  else status = `<div class="status"><p class="t">Belum absen hari ini</p><p class="s">Tekan Clock In saat mulai bekerja.</p></div>`;

  const lokasi = !izinSakit && (!sudahKeluar || selesaiTapiMasihBisa) ? `<p class="lokasi-ok">${icon('pin', 'sm')} Anda di area toko (${jarak} m)</p>` : '';
  let actions = '';
  if (!izinSakit) {
    if (selesaiTapiMasihBisa) actions = `<button class="btn btn-primary btn-block btn-lg" data-act="cam" data-tipe="in">${icon('logIn')} Clock In (Sesi Baru)</button>`;
    else if (!sudahMasuk) actions = `<button class="btn btn-primary btn-block btn-lg" data-act="cam" data-tipe="in">${icon('logIn')} Clock In</button>
      <button class="btn btn-tonal btn-block" style="padding:12px" data-act="izin">${icon('calOff')} Izin / Sakit</button>`;
    else actions = `${user.jenis_employment === 'Part Time' && !sudahBreak && !sedangBreak ? `<button class="btn btn-sec btn-block" style="padding:12px;font-size:16px" data-act="cam" data-tipe="break_out">${icon('clock')} Mulai Istirahat</button>` : ''}
      ${sedangBreak ? `<button class="btn btn-tonal btn-block" style="padding:12px;font-size:16px" data-act="cam" data-tipe="break_in">${icon('clock')} Selesai Istirahat</button>` : ''}
      <button class="btn btn-danger btn-block btn-lg" data-act="cam" data-tipe="out" ${sedangBreak ? 'disabled' : ''}>${icon('logOut')} Clock Out</button>`;
  }
  return `<div class="topbar"><div class="nm">${icon('coffee')}<span>${esc(api.get_pengaturan().nama_usaha)}</span></div>
      <button class="pill" data-act="emp-logout">${icon('power', 'sm')} Keluar</button></div>
    <main class="absen">
      <section class="card who"><p class="d">${fmtTanggalPanjang(D.today())}</p><h1>${esc(user.nama)}</h1>
        <div class="bs"><span class="badge b-neutral">${esc(user.role)}</span>${user.jenis_employment ? `<span class="badge b-neutral">${esc(user.jenis_employment)}</span>` : ''}</div></section>
      <section class="card">${status}${lokasi}<div class="actions">${actions}</div></section>
    </main>`;
}

// Camera stand-in: no getUserMedia. The "photo" is an illustrated placeholder.
function kamera(tipe, onUse) {
  const user = D.currentUser();
  const label = { in: 'Masuk', out: 'Keluar', break_out: 'Mulai istirahat', break_in: 'Selesai istirahat' }[tipe];
  let preview = null, busy = false;
  const el = document.createElement('div');
  el.className = 'cam';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Ambil Foto Absen');
  const sil = `<svg class="sil" viewBox="0 0 200 220" fill="currentColor" aria-hidden="true"><circle cx="100" cy="70" r="46"/><path d="M10 220c0-62 40-96 90-96s90 34 90 96z"/></svg>`;
  const close = () => { el.remove(); document.body.style.overflow = ''; };
  const draw = () => {
    el.innerHTML = `<div class="ch"><b>Ambil Foto Absen</b><button data-cam-x aria-label="Tutup" ${busy ? 'disabled' : ''}>${icon('x', 'lg')}</button></div>
      <div class="view">${preview ? `<img src="${preview}" alt="Pratinjau foto ${esc(label)}">` : `<div class="live"><span class="rec"><i></i>Kamera simulasi</span>${sil}</div>`}
        ${busy ? `<div class="busy">Menyimpan absen...</div>` : ''}</div>
      <div class="cf">${preview
        ? `<button class="btn btn-w" data-cam-redo ${busy ? 'disabled' : ''}>${icon('undo')} Ulangi</button><button class="btn btn-primary" style="padding:10px 24px" data-cam-use ${busy ? 'disabled' : ''}>${busy ? 'Menyimpan absen...' : 'Gunakan Foto'}</button>`
        : `<button class="btn btn-primary btn-lg" style="padding:16px 32px" data-cam-shot>${icon('camera', 'lg')} Ambil Foto</button>`}</div>
      <p class="note">Kamera disimulasikan di demo. Tidak ada foto asli yang diambil.</p>`;
  };
  el.addEventListener('click', async (e) => {
    if (e.target.closest('[data-cam-x]') && !busy) close();
    else if (e.target.closest('[data-cam-shot]')) { preview = fotoContoh(`${user.id}-${Date.now()}`, user.nama, label, D.nowForPhoto()); draw(); }
    else if (e.target.closest('[data-cam-redo]')) { preview = null; draw(); }
    else if (e.target.closest('[data-cam-use]') && preview && !busy) { busy = true; draw(); await onUse(preview, close); }
  });
  draw();
  document.body.style.overflow = 'hidden';
  document.body.append(el);
  el.querySelector('[data-cam-shot]')?.focus();
}
function absen(tipe) {
  kamera(tipe, async (dataUri, close) => {
    const tipeFoto = { in: 'masuk', out: 'keluar', break_out: 'break_mulai', break_in: 'break_selesai' }[tipe];
    const pos = D.posisi();
    try {
      await delay(450);
      const payload = { lat: pos.lat, lng: pos.lng, foto_path: D.uploadFoto(dataUri, tipeFoto) };
      if (tipe === 'in') { api.clock_in(payload); toast('Berhasil clock in'); }
      else if (tipe === 'out') {
        try { api.clock_out(payload); toast('Berhasil clock out'); }
        catch (e) {
          if (e.code !== 'DURASI_TERLALU_SINGKAT') throw e;
          close();
          confirmDlg({ title: 'Durasi Terlalu Singkat', danger: true, confirmLabel: 'Ya, Batalkan',
            message: `Anda bekerja kurang dari ${fmtDurasi(api.get_pengaturan().min_durasi_kerja)}. Batalkan absensi hari ini?`,
            onConfirm: () => { api.clock_out({ ...payload, force_cancel: true }); toast('Absensi dibatalkan'); } });
          return;
        }
      } else if (tipe === 'break_out') { api.break_out(payload); toast('Berhasil mulai istirahat'); }
      else { api.break_in(payload); toast('Berhasil selesai istirahat'); }
      close(); render();
    } catch (e) { close(); toast(e.message || 'Gagal mencatat absensi', 'error'); render(); }
  });
}
function openIzin() {
  const dlg = openModal({ title: 'Izin / Sakit', body: `<div class="err-slot"></div>
    <div class="field"><label class="label" for="izin-status">Status</label><select id="izin-status" class="input"><option value="izin">Izin</option><option value="sakit">Sakit</option></select></div>
    <div><label class="label" for="izin-ket">Keterangan</label><input id="izin-ket" class="input" maxlength="500" placeholder="Contoh: Acara keluarga"></div>
    <div class="dfoot"><button class="btn btn-tonal" data-x>Batal</button><button class="btn btn-primary" data-ok>Simpan</button></div>` });
  dlg.querySelector('[data-ok]').addEventListener('click', () => {
    const status = dlg.querySelector('#izin-status').value;
    try { api.input_izin(status, dlg.querySelector('#izin-ket').value); toast(`Tercatat ${status}`); closeModal(); render(); }
    catch (e) { dlg.querySelector('.err-slot').innerHTML = `<p class="note-err">${esc(e.message)}</p>`; }
  });
}

// ══ Admin ══
function viewAdmin() {
  const panel = { 'hari-ini': viewHariIni, karyawan: viewKaryawan, rekap: viewRekap, shift: viewShift }[S.tab]();
  return `<div class="admin">
    <header class="ahead"><div class="l"><div class="mk">${icon('shield', 'lg')}</div><div><h1>Admin Dashboard</h1><p>Kelola data karyawan dan rekapitulasi kehadiran</p></div></div>
      <button class="out" data-act="admin-out">${icon('power', 'sm')}<span>Keluar Sesi</span></button></header>
    <main class="amain">
      <aside class="aside"><div class="card"><p class="cap">Menu Utama</p><nav class="nav" aria-label="Menu admin">
        ${TABS.map((t) => `<button class="navitem ${S.tab === t.key ? 'on' : ''}" data-act="tab" data-tab="${t.key}" ${S.tab === t.key ? 'aria-current="page"' : ''}>${icon(t.ic, 'sm')}<span>${t.label}</span></button>`).join('')}
      </nav></div></aside>
      <section class="apanel"><div class="card">${panel}</div></section>
    </main></div>`;
}

function viewHariIni() {
  const tanggal = S.tanggal ?? D.today();
  const data = api.get_absensi_tanggal(tanggal);
  const barista = data.filter((d) => d.role === 'Barista' || d.role === 'Head Barista');
  const kitchen = data.filter((d) => d.role === 'Kitchen' || d.role === 'Head Kitchen');
  const langgar = data.filter((d) => d.telat_menit > 5 || d.terlambat_break_menit > 0);
  const kolom = (title, list) => `<div class="colrole"><div class="h"><h3>${title}</h3><p>${list.length} orang</p></div>
    ${list.length ? `<ul>${list.map((d) => `<li><span>${esc(d.nama_karyawan)}${d.role.startsWith('Head') ? '<span class="head-tag">Head</span>' : ''}</span></li>`).join('')}</ul>` : '<p class="none">Tidak ada</p>'}</div>`;
  return `<div class="phead"><div><h2>Bekerja Hari Ini</h2><p>Lihat siapa saja yang bekerja pada tanggal tertentu.</p></div>
      <input type="date" class="input date-in" data-in="tanggal" value="${tanggal}" min="${D.getMeta().dataFrom}" max="${D.today()}" aria-label="Tanggal"></div>
    ${!data.length ? emptyState('calDays', 'Tidak ada yang bekerja', `Tidak ada karyawan yang absen pada ${fmtTanggal(tanggal)}.`) : `
    <div class="cols2">${kolom('Barista', barista)}${kolom('Kitchen', kitchen)}</div>
    ${langgar.length ? `<div class="latebox"><h4>${icon('alert', 'sm')} Catatan Keterlambatan</h4>${langgar.map((d) => `<div><strong>${esc(d.nama_karyawan)}</strong>${d.telat_menit > 5 ? `<span>: telat masuk ${d.telat_menit} menit</span>` : ''}${d.telat_menit > 5 && d.terlambat_break_menit > 0 ? ',' : ''}${d.terlambat_break_menit > 0 ? `<span> lebih istirahat ${d.terlambat_break_menit} menit</span>` : ''}</div>`).join('')}</div>` : ''}`}`;
}

function viewKaryawan() {
  const data = api.get_karyawan(true);
  return `<div class="ktop"><h2>Kelola Karyawan</h2><button class="btn btn-primary btn-sm" data-act="k-add">${icon('plus', 'sm')} Tambah</button></div>
    ${!data.length ? emptyState('users', 'Belum ada karyawan', 'Tambahkan karyawan pertama Anda.') : `<div class="klist">${data.map((k) => `
      <div class="card kcard ${k.status !== 'aktif' ? 'off' : ''}"><div class="r1"><div style="min-width:0">
        <p class="nm">${esc(k.nama)}</p><p class="ro">${esc(k.role)} · ${esc(k.jenis_employment)}</p>
        <p class="hp">${k.no_hp ? esc(fmtNoHp(k.no_hp)) : 'No. HP belum diisi'} · Masuk ${fmtTanggal(k.tanggal_masuk)}</p></div>
        <span class="badge ${k.status === 'aktif' ? 'b-primary' : 'b-neutral'}">${esc(k.status)}</span></div>
        <div class="r2"><button class="btn btn-tonal" data-act="k-edit" data-id="${esc(k.id)}">${icon('pencil', 'sm')} Edit</button>
          <button class="btn btn-ghost" data-act="k-toggle" data-id="${esc(k.id)}">${icon('userCog', 'sm')} ${k.status === 'aktif' ? 'Nonaktifkan' : 'Aktifkan'}</button>
          <button class="btn btn-ghost only" data-act="k-del" data-id="${esc(k.id)}" aria-label="Hapus ${esc(k.nama)}">${icon('trash', 'sm')}</button></div>
      </div>`).join('')}</div>`}`;
}
function karyawanForm(k = null) {
  const opt = (list, v) => list.map((x) => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('');
  const dlg = openModal({ title: k ? 'Edit Karyawan' : 'Tambah Karyawan', body: `<div class="err-slot"></div>
    <div class="field"><label class="label" for="k-nama">Nama Lengkap</label><input id="k-nama" class="input" maxlength="100" value="${esc(k?.nama ?? '')}"></div>
    <div class="field"><label class="label" for="k-role">Role</label><select id="k-role" class="input">${opt(D.ROLES, k?.role ?? D.ROLES[0])}</select></div>
    <div class="field"><label class="label" for="k-jenis">Jenis Employment</label><select id="k-jenis" class="input">${opt(D.JENIS, k?.jenis_employment ?? D.JENIS[0])}</select></div>
    <div class="field"><label class="label" for="k-hp">No. WhatsApp</label><input id="k-hp" class="input" inputmode="tel" placeholder="08xxxxxxxxxx" value="${esc(k?.no_hp ?? '')}"></div>
    <div class="field"><label class="label" for="k-pin">PIN Absensi (4 digit)</label><input id="k-pin" class="input" disabled placeholder="Dinonaktifkan di demo"></div>
    ${k ? `<div><label class="label" for="k-status">Status</label><select id="k-status" class="input"><option value="aktif" ${k.status === 'aktif' ? 'selected' : ''}>Aktif</option><option value="nonaktif" ${k.status !== 'aktif' ? 'selected' : ''}>Nonaktif</option></select></div>` : ''}
    <div class="dfoot"><button class="btn btn-tonal" data-x>Batal</button><button class="btn btn-primary" data-ok>Simpan</button></div>` });
  dlg.querySelector('[data-ok]').addEventListener('click', () => {
    const v = (id) => dlg.querySelector(id)?.value;
    const nama = v('#k-nama').trim();
    const err = (m) => { dlg.querySelector('.err-slot').innerHTML = `<p class="note-err">${esc(m)}</p>`; };
    if (!nama) return err('Nama wajib diisi.');
    try {
      if (k) { api.edit_karyawan({ id: k.id, nama, role: v('#k-role'), jenis_employment: v('#k-jenis'), no_hp: v('#k-hp'), status: v('#k-status') }); toast('Data karyawan diperbarui'); }
      else { api.tambah_karyawan({ nama, role: v('#k-role'), jenis_employment: v('#k-jenis'), no_hp: v('#k-hp'), pin: '0000' }); toast('Karyawan berhasil ditambahkan'); }
      closeModal(); render();
    } catch (e) { err(e.message || 'Gagal menyimpan.'); }
  });
}

function viewRekap() {
  const data = api.get_rekap(S.bulan, S.tahun);
  const tahunIni = Number(D.today().slice(0, 4));
  const periode = `<div class="periode"><select class="input" data-in="bulan" aria-label="Bulan">${NAMA_BULAN.map((n, i) => `<option value="${i + 1}" ${S.bulan === i + 1 ? 'selected' : ''}>${n}</option>`).join('')}</select>
    <select class="input" data-in="tahun" aria-label="Tahun">${[0, 1, 2, 3].map((i) => tahunIni - i).map((t) => `<option ${S.tahun === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`;
  const head = `<div class="phead"><div><h2>Laporan Rekapitulasi Absensi</h2><p>Monitor jam kerja, keterlambatan, dan catatan kehadiran karyawan.</p></div>${periode}</div>`;
  if (!data.length) return head + emptyState('calDays', 'Belum ada data absensi', 'Tidak ada catatan absensi pada periode ini.');
  const ang = (v, tone, l) => `<span class="n ${v > 0 ? tone : 'z'}"><small>${l}</small>${v}</span>`;
  const STATUS = { hadir: 'b-hadir', izin: 'b-izin', sakit: 'b-sakit', alpha: 'b-alpha' };
  const chip = (p, l, nama) => p ? `<button class="chip" data-act="foto" data-path="${esc(p)}" data-label="${esc(l)}" data-nama="${esc(nama)}">${icon('camera', 'xs')} ${l}</button>` : '';
  const rows = data.map((r) => {
    const open = S.open === r.karyawan_id;
    const days = r.detail.filter((d) => d.tanggal);
    return `<div class="rrow"><div class="rmain" data-act="r-open" data-id="${esc(r.karyawan_id)}">
      <div class="c4"><span class="nm">${esc(r.nama)}</span><span class="ro">${esc(r.role)}${r.jenis_employment ? ' · ' + esc(r.jenis_employment) : ''}</span></div>
      <div class="c4 kin"><div><span class="k">Total Jam Kerja:</span><strong>${fmtDurasi(r.total_durasi_menit)}</strong></div>
        ${r.total_telat_menit > 0 ? `<div class="late">Keterlambatan: ${fmtDurasi(r.total_telat_menit)} (${r.hari_terlambat}x dari ${r.hadir} hari hadir)</div>` : ''}
        ${r.total_denda > 0 ? `<div class="fine">Total Denda: ${fmtRupiah(r.total_denda)}</div>` : ''}</div>
      <div class="c3"><div class="hisa">${ang(r.hadir, 'h', 'H')}<span class="sl">/</span>${ang(r.izin, 'i', 'I')}<span class="sl">/</span>${ang(r.sakit, 's', 'S')}<span class="sl">/</span>${ang(r.alpha, 'a', 'A')}</div></div>
      <div class="c1"><button class="detail-btn ${open ? 'on' : ''}" aria-expanded="${open}"><span>${open ? 'Tutup' : 'Detail'}</span>${icon('chevD', 'sm')}</button></div>
    </div>
    ${open ? `<div class="rdetail"><h4>Rincian Kehadiran Harian</h4>${!days.length ? '<p class="empty">Tidak ada catatan harian pada periode ini.</p>' : `<div class="days">${days.map((d) => `
      <div class="day"><div class="top"><b>${fmtTanggal(d.tanggal)}</b><span class="badge ${STATUS[d.status] ?? 'b-neutral'}">${esc(d.status.toUpperCase())}</span></div>
      ${d.status === 'hadir' ? `<div class="kv"><div><span>Jam Masuk - Keluar:</span><strong>${d.jam_masuk ? fmtJam(d.jam_masuk) : '--:--'} s/d ${d.jam_keluar ? fmtJam(d.jam_keluar) : 'Belum Out'}</strong></div>
        <div><span>Jam Kerja Bersih:</span><strong>${fmtDurasi(d.jam_kerja_menit || d.durasi_menit)}</strong></div>
        ${d.jam_break_mulai || d.jam_break_selesai ? `<div><span>Waktu Istirahat:</span><strong>${fmtJam(d.jam_break_mulai)} – ${fmtJam(d.jam_break_selesai)} (${d.durasi_break_menit}m)</strong></div>` : ''}
        ${d.telat_menit > 0 || d.terlambat_break_menit > 0 || d.denda > 0 ? `<div class="warn">
          ${d.telat_menit > 5 ? `<p>${icon('alert', 'xs')}Terlambat masuk: ${d.telat_menit} menit</p>` : ''}
          ${d.terlambat_break_menit > 0 ? `<p>${icon('alert', 'xs')}Lebih istirahat: ${d.terlambat_break_menit} menit</p>` : ''}
          ${d.denda > 0 ? `<p>${icon('coins', 'xs')}Total Denda: ${fmtRupiah(d.denda)}</p>` : ''}</div>` : ''}</div>` : ''}
      ${d.foto_masuk || d.foto_keluar || d.foto_break_mulai || d.foto_break_selesai || d.lat_masuk != null ? `<div class="att">
        ${chip(d.foto_masuk, 'Masuk', r.nama)}${chip(d.foto_break_mulai, 'Break Out', r.nama)}${chip(d.foto_break_selesai, 'Break In', r.nama)}${chip(d.foto_keluar, 'Keluar', r.nama)}
        ${(d.lat_masuk ?? d.lat_keluar) != null ? `<button class="chip" data-act="maps">${icon('pin', 'xs')} Lokasi GPS</button>` : ''}</div>` : ''}
      </div>`).join('')}</div>`}</div>` : ''}</div>`;
  }).join('');
  return `${head}<div class="rtable"><div class="rhead"><span class="c4">Karyawan &amp; Posisi</span><span class="c4">Akumulasi Jam Kerja &amp; Kinerja</span><span class="c3">Kehadiran (H / I / S / A)</span><span class="c1">Aksi</span></div>${rows}</div>`;
}

function viewShift() {
  const p = api.get_pengaturan();
  const shifts = api.get_shift();
  S.dur ??= { durasi_part_time: p.durasi_part_time, durasi_student_employee: p.durasi_student_employee, maks_istirahat: p.maks_istirahat };
  const durField = (key, label) => `<label class="block"><span class="label">${label}</span>
    ${S.edit.durasi ? `<input type="number" min="1" class="input" data-dur="${key}" value="${esc(S.dur[key])}">` : `<p class="v">${p[key]}</p>`}
    <span class="hint">${fmtDurasi(S.edit.durasi ? S.dur[key] : p[key])}</span></label>`;
  const editBtns = (sec, saveAct, extra = '') => S.edit[sec]
    ? `<button class="btn btn-tonal btn-sm" data-act="sec-cancel" data-sec="${sec}">Batal</button>${extra}${saveAct ? `<button class="btn btn-primary btn-sm" data-act="${saveAct}">${icon('save', 'sm')} Simpan</button>` : ''}`
    : `<button class="btn btn-tonal btn-sm" data-act="sec-edit" data-sec="${sec}">${icon('pencil', 'sm')} Edit ${{ durasi: 'Durasi', shift: 'Shift', jadwal: 'Jadwal' }[sec]}</button>`;

  // Weekly rota grid: grid[shift_id][hari] = [karyawan_id]
  const jadwal = api.get_jadwal_mingguan();
  if (!S.grid || !S.edit.jadwal) {
    S.grid = {};
    for (const j of jadwal) ((S.grid[j.shift_id] ??= {})[j.hari] ??= []).push(j.karyawan_id);
  }
  const aktif = api.get_karyawan();
  const namaMap = Object.fromEntries(api.get_karyawan(true).map((k) => [k.id, k.nama]));
  const cell = (s, h) => {
    const ids = S.grid[s.id]?.[h] ?? [];
    if (S.edit.jadwal) {
      return `${ids.map((kid, i) => `<div class="slot-edit"><select class="input" data-slot="${s.id}:${h}:${i}" aria-label="Karyawan ${esc(s.label)} ${HARI[h - 1]}">
        <option value="">Pilih karyawan…</option>${aktif.filter((k) => k.role.includes(s.role)).map((k) => `<option value="${esc(k.id)}" ${k.id === kid ? 'selected' : ''}>${esc(k.nama)}</option>`).join('')}</select>
        <button class="iconbtn danger" data-act="slot-del" data-slot="${s.id}:${h}:${i}" aria-label="Hapus">${icon('trash', 'xs')}</button></div>`).join('')}
        <button class="addslot" data-act="slot-add" data-slot="${s.id}:${h}">${icon('plus', 'xs')} Tambah</button>`;
    }
    return ids.length ? ids.filter(Boolean).map((kid) => `<span class="slot">${esc(namaMap[kid] ?? '–')}</span>`).join('') : '<span class="nil">–</span>';
  };

  return `<div class="sections">
    <div><div class="sec-h"><h3>${icon('clock')} Durasi Kerja (menit)</h3><div class="acts">${editBtns('durasi', 'dur-save')}</div></div>
      <div class="durgrid">${durField('durasi_part_time', 'Part Time')}${durField('durasi_student_employee', 'Student Employee')}${durField('maks_istirahat', 'Maksimal Istirahat')}</div></div>

    <div><div class="sec-h"><h3>${icon('calendar')} Daftar Shift</h3><div class="acts">${editBtns('shift', null, `<button class="btn btn-primary btn-sm" data-act="shift-add">${icon('plus', 'sm')} Tambah</button>`)}</div></div>
      <div class="tbl-wrap"><table class="st"><thead><tr><th>Role</th><th>Label</th><th>Jam Mulai</th>${S.edit.shift ? '<th></th>' : ''}</tr></thead>
      <tbody>${shifts.map((s) => `<tr><td class="r">${esc(s.role)}</td><td>${esc(s.label)}</td><td>${fmtMenitKeJam(s.jam_mulai)}</td>
        ${S.edit.shift ? `<td class="acts"><button class="iconbtn" data-act="shift-edit" data-id="${s.id}" aria-label="Edit ${esc(s.label)}">${icon('pencil', 'sm')}</button><button class="iconbtn danger" data-act="shift-del" data-id="${s.id}" aria-label="Hapus ${esc(s.label)}">${icon('trash', 'sm')}</button></td>` : ''}</tr>`).join('')}</tbody></table></div></div>

    <div><div class="sec-h"><h3>${icon('calendar')} Jadwal Mingguan</h3><div class="acts">${editBtns('jadwal', 'jadwal-save')}</div></div>
      <div class="tbl-wrap"><table class="jw" style="min-width:${S.edit.jadwal ? 680 : 520}px"><thead><tr><th>Shift</th>${HARI.map((h) => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${shifts.map((s) => `<tr><td><span class="r">${esc(s.role)}</span><span class="l">${esc(s.label)} · ${fmtMenitKeJam(s.jam_mulai)}</span></td>
        ${[1, 2, 3, 4, 5].map((h) => `<td>${cell(s, h)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
  </div>`;
}
function shiftForm(s = null) {
  const dlg = openModal({ title: s ? 'Edit Shift' : 'Tambah Shift', body: `<div class="err-slot"></div>
    ${s ? '' : `<div class="field"><label class="label" for="s-role">Role</label><select id="s-role" class="input"><option>Barista</option><option>Kitchen</option></select></div>`}
    <div class="field"><label class="label" for="s-label">Label</label><input id="s-label" class="input" maxlength="50" placeholder="Shift Pagi" value="${esc(s?.label ?? '')}"></div>
    <div><label class="label" for="s-jam">Jam Mulai</label><input id="s-jam" type="time" class="input" value="${s ? fmtMenitKeJam(s.jam_mulai) : '07:00'}"></div>
    <div class="dfoot"><button class="btn btn-tonal" data-x>Batal</button><button class="btn btn-primary" data-ok>Simpan</button></div>` });
  dlg.querySelector('[data-ok]').addEventListener('click', () => {
    const label = dlg.querySelector('#s-label').value.trim();
    const jam = dlg.querySelector('#s-jam').value;
    try {
      if (!jam) throw new Error('Jam mulai wajib diisi.');
      if (s) api.edit_shift({ id: s.id, jam_mulai: parseJam(jam), label });
      else api.tambah_shift({ role: dlg.querySelector('#s-role').value, jam_mulai: parseJam(jam), label });
      toast(s ? 'Shift diperbarui' : 'Shift ditambahkan'); closeModal(); render();
    } catch (e) { dlg.querySelector('.err-slot').innerHTML = `<p class="note-err">${esc(e.message)}</p>`; }
  });
}

// ══ Render & events ══
function render() {
  let html;
  if (!S.as) html = viewStart();
  else if (S.as === 'admin') html = viewAdmin();
  else if (S.who && D.currentUser()) html = viewAbsen();
  else html = viewLogin();
  $app.innerHTML = html;
  document.title = `${api.get_pengaturan().nama_usaha} · Demo`;
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.closest('#overlay') && !el.closest('.dialog')) return;
  const { act, id, tab, tipe, sec, slot } = el.dataset;
  switch (act) {
    case 'as-admin': go({ as: 'admin', who: null, tab: S.tab || 'hari-ini' }); break;
    case 'as-employee': go({ as: 'employee', who: null }); break;
    case 'as-who': case 'pick-emp': D.signIn(id); go({ as: 'employee', who: id }); break;
    case 'start': go({ as: null, who: null }); break;
    case 'emp-logout': go({ who: null }); break;
    case 'admin-out': go({ as: null, who: null }); break;
    case 'jadwal': openJadwal(); break;
    case 'cam': absen(tipe); break;
    case 'izin': openIzin(); break;
    case 'tab': S.edit = { durasi: false, shift: false, jadwal: false }; S.dur = null; go({ tab }); break;
    case 'k-add': karyawanForm(); break;
    case 'k-edit': karyawanForm(api.get_karyawan(true).find((k) => k.id === id)); break;
    case 'k-toggle': {
      const k = api.get_karyawan(true).find((x) => x.id === id);
      const off = k.status === 'aktif';
      confirmDlg({ title: off ? 'Nonaktifkan karyawan?' : 'Aktifkan karyawan?', danger: off,
        message: off ? `${k.nama} tidak akan muncul di daftar absensi. Riwayat absensi tetap tersimpan.` : `${k.nama} akan muncul kembali di daftar absensi.`,
        onConfirm: () => { api.edit_karyawan({ id, status: off ? 'nonaktif' : 'aktif' }); toast(`${k.nama} kini ${off ? 'nonaktif' : 'aktif'}`); } });
      break;
    }
    case 'k-del': {
      const k = api.get_karyawan(true).find((x) => x.id === id);
      confirmDlg({ title: 'Hapus karyawan permanen?', danger: true, confirmLabel: 'Ya, Hapus Permanen',
        message: `${k.nama} akan dihapus dari daftar dan tidak bisa login lagi. Tindakan ini tidak bisa dibatalkan. Riwayat absensi lama tetap tersimpan. Jika hanya ingin menonaktifkan sementara, gunakan tombol Nonaktifkan.`,
        onConfirm: () => { api.hapus_karyawan(id); toast(`${k.nama} dihapus permanen`); } });
      break;
    }
    case 'r-open': S.open = S.open === id ? null : id; render(); break;
    case 'foto': {
      const { path, label, nama } = el.dataset;
      openModal({ title: `Foto ${label}`, body: `<div class="photo-frame"><img src="${D.fotoUrl(path, nama, label)}" alt="Foto ${esc(label)} ${esc(nama)}"></div><p class="photo-cap">Foto contoh. Di aplikasi asli ini foto kamera, dibuka lewat tautan sementara 60 detik.</p>` });
      break;
    }
    case 'maps': toast('Peta dinonaktifkan di demo. Titik GPS-nya adalah data contoh.', 'info'); break;
    case 'sec-edit': S.edit[sec] = true; if (sec === 'durasi') S.dur = null; render(); break;
    case 'sec-cancel': S.edit[sec] = false; if (sec === 'durasi') S.dur = null; if (sec === 'jadwal') S.grid = null; render(); break;
    case 'dur-save':
      try {
        for (const [k, v] of Object.entries(S.dur)) api.update_pengaturan(k, String(v));
        S.edit.durasi = false; S.dur = null; toast('Durasi kerja disimpan'); render();
      } catch (err) { toast(err.message, 'error'); }
      break;
    case 'shift-add': shiftForm(); break;
    case 'shift-edit': shiftForm(api.get_shift().find((s) => s.id === Number(id))); break;
    case 'shift-del': confirmDlg({ title: 'Hapus Shift?', danger: true, confirmLabel: 'Ya, Hapus', message: 'Shift ini akan dihapus. Lanjutkan?',
      onConfirm: () => { api.hapus_shift(Number(id)); toast('Shift dihapus'); } }); break;
    case 'slot-add': { const [sid, h] = slot.split(':').map(Number); ((S.grid[sid] ??= {})[h] ??= []).push(''); render(); break; }
    case 'slot-del': { const [sid, h, i] = slot.split(':').map(Number); S.grid[sid][h].splice(i, 1); render(); break; }
    case 'jadwal-save': {
      const data = [];
      for (const [sid, days] of Object.entries(S.grid)) for (const [h, ids] of Object.entries(days)) for (const kid of ids) if (kid) data.push({ hari: Number(h), shift_id: Number(sid), karyawan_id: kid });
      try { api.simpan_jadwal_mingguan(data); S.edit.jadwal = false; S.grid = null; toast('Jadwal mingguan disimpan'); render(); }
      catch (err) { toast(err.message, 'error'); }
      break;
    }
    default: break;
  }
});
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.in === 'q') { S.q = t.value; document.getElementById('emplist').innerHTML = empListHTML(); }
  if (t.dataset.dur) S.dur[t.dataset.dur] = t.value;
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.in === 'tanggal' && t.value) { S.tanggal = t.value; render(); }
  if (t.dataset.in === 'bulan') { S.bulan = Number(t.value); S.open = null; render(); }
  if (t.dataset.in === 'tahun') { S.tahun = Number(t.value); S.open = null; render(); }
  if (t.dataset.slot) { const [sid, h, i] = t.dataset.slot.split(':').map(Number); S.grid[sid][h][i] = t.value; }
  if (t.dataset.dur) render();
});

// ── Boot ──
(async () => {
  try {
    await D.load();
  } catch (e) {
    $app.innerHTML = `<div class="start"><div class="start-box"><h1>Demo tidak bisa dimuat</h1><p class="lede">${esc(e.message)}. Buka demo lewat server statis, bukan file langsung.</p></div></div>`;
    return;
  }
  [S.bulan, S.tahun] = [Number(D.today().slice(5, 7)), Number(D.today().slice(0, 4))];
  const h = readURL();
  if (S.as === 'employee' && S.who) {
    D.signIn(S.who);
    if (!D.currentUser()) S.who = null;
  }
  writeURL();
  render();
  // Deep links used by the portfolio page and the screenshots.
  if (h.modal === 'jadwal') openJadwal();
  if (h.modal === 'izin' && D.currentUser()) openIzin();
  if (h.modal === 'tambah' && S.as === 'admin') karyawanForm();
  if (h.modal === 'kamera' && D.currentUser()) absen(h.tipe || 'in');
  if (h.modal === 'foto' && S.open) document.querySelector('.chip[data-act="foto"]')?.click();
  document.getElementById('ribbon-start').addEventListener('click', () => { closeModal(); document.querySelector('.cam')?.remove(); go({ as: null, who: null }); });
})();
