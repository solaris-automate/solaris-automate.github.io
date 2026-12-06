// The demo's stand-in for the backend. It answers the same RPC names as the real
// Postgres functions, with the same checks, error messages and arithmetic (lateness,
// fines, net hours, monthly recap). Everything lives in memory and resets on reload.
// Nothing here talks to a network except loading ./fixtures/*.json.
import { minOfDay, fotoContoh, fmtJam } from './lib.js';

const db = {};
let meta;
const fotoCache = new Map(); // path -> data URI (photos "taken" in this session)

export async function load() {
  const names = ['pengaturan', 'lokasi_toko', 'karyawan', 'shift', 'jadwal_mingguan', 'log_absensi', 'meta'];
  const got = await Promise.all(names.map((n) => fetch(`fixtures/${n}.json`).then((r) => {
    if (!r.ok) throw new Error(`fixtures/${n}.json: ${r.status}`);
    return r.json();
  })));
  names.forEach((n, i) => { db[n] = got[i]; });
  meta = db.meta;
  // Keep the rota as plain rows; names and shift labels are joined on read, like the SQL.
  db.jadwal = db.jadwal_mingguan.map(({ id, hari, shift_id, karyawan_id }) => ({ id, hari, shift_id, karyawan_id }));
  db.karyawan = db.karyawan.map((k) => ({ ...k }));
  startClock();
}
export const getMeta = () => meta;

// ── Demo clock: the date is frozen at meta.today and the time starts at meta.clock (WIB). ──
let clockBase = 0, loadedAt = 0;
function startClock() {
  // Every visit starts at meta.clock (WIB) on meta.today and runs in real time from there,
  // so today's seeded records (in since 07:00, on break since 11:02) always read naturally.
  clockBase = Date.parse(`${meta.today}T${meta.clock}:00+07:00`);
  loadedAt = Date.now();
}
const nowMs = () => clockBase + (Date.now() - loadedAt);
const nowISO = () => new Date(nowMs()).toISOString().replace(/\.\d{3}Z$/, '+00:00');
export const today = () => meta.today;

// ── Errors shaped like the API layer's: message + machine code. ──
const fail = (message, code) => { const e = new Error(message); e.code = code; throw e; };
const clone = (v) => JSON.parse(JSON.stringify(v));
const uuid = () => crypto.randomUUID?.() ?? 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));

// ── Rules, ported from the SQL helpers ──
const setting = (k, d) => Number(db.pengaturan[k] ?? d);
const maksIstirahat = () => setting('maks_istirahat', 30);
const durasiTarget = (jenis) => (jenis === 'Part Time' ? setting('durasi_part_time', 0) : jenis === 'Student Employee' ? setting('durasi_student_employee', 0) : 0);
const durasiMenit = (a, b) => { if (!a || !b) return 0; const d = Date.parse(b) - Date.parse(a); return d < 0 ? 0 : Math.round(d / 60e3); };
function jadwalTerpilih(role, jenis, masukMin) {
  if (jenis !== 'Part Time' || masukMin == null) return null;
  const key = role.includes('Barista') ? 'Barista' : role.includes('Kitchen') ? 'Kitchen' : role;
  const s = db.shift.filter((x) => x.role === key).sort((a, b) => Math.abs(masukMin - a.jam_mulai) - Math.abs(masukMin - b.jam_mulai))[0];
  return s ? s.jam_mulai : null;
}
const telatMenit = (role, jenis, masuk) => {
  const m = minOfDay(masuk); const j = jadwalTerpilih(role, jenis, m);
  return j == null || m == null ? 0 : Math.max(0, m - j);
};
const dendaTelat = (t) => (t <= 5 ? 0 : t <= 15 ? 5000 : 5000 + (t - 15) * 1000);
const dendaBreak = (l) => ((l ?? 0) > 0 ? 10000 : 0);
function selisihMenit(role, jenis, masuk, keluar) {
  if (!masuk || !keluar) return 0;
  const j = jadwalTerpilih(role, jenis, minOfDay(masuk));
  return j != null ? minOfDay(keluar) - (j + durasiTarget(jenis)) : durasiMenit(masuk, keluar) - durasiTarget(jenis);
}
const jamKerjaMenit = (masuk, keluar, brk) => Math.max(durasiMenit(masuk, keluar) - Math.max((brk ?? 0) - maksIstirahat(), 0), 0);
const haversine = (la1, lo1, la2, lo2) => {
  const r = (d) => (d * Math.PI) / 180;
  const a = Math.sin(r(la2 - la1) / 2) ** 2 + Math.cos(r(la1)) * Math.cos(r(la2)) * Math.sin(r(lo2 - lo1) / 2) ** 2;
  return Math.round(2 * 6371000 * Math.asin(Math.sqrt(a)));
};

// ── Sessions: the demo signs a persona in without any PIN. ──
let session = null; // { karyawan_id } for the employee persona
export const signIn = (id) => { session = { karyawan_id: id }; };
export const signOut = () => { session = null; };
const me = () => {
  const k = session && db.karyawan.find((x) => x.id === session.karyawan_id && x.status === 'aktif');
  if (!k) fail('Karyawan tidak ditemukan.', 'NOT_FOUND');
  return k;
};
export const currentUser = () => {
  const k = session && db.karyawan.find((x) => x.id === session.karyawan_id);
  return k ? { id: k.id, nama: k.nama, role: k.role, jenis_employment: k.jenis_employment } : null;
};

// The phone's position. The demo stands the visitor a few metres inside the shop's radius.
export function posisi() {
  const t = db.lokasi_toko;
  return { lat: t.lat + 0.00021, lng: t.lng - 0.00017, accuracy: 12 };
}
function cekGeofence(lat, lng) {
  if (lat == null || lng == null) fail('Lokasi tidak terdeteksi.', 'BAD_INPUT');
  const t = db.lokasi_toko;
  const j = haversine(t.lat, t.lng, lat, lng);
  if (j > t.radius_meter) fail(`Anda di luar area toko (${j} m).`, 'OUTSIDE_RADIUS');
  return j;
}
export const jarakKeToko = (lat, lng) => haversine(db.lokasi_toko.lat, db.lokasi_toko.lng, lat, lng);

// ── Read RPCs ───────────────────────────────────────────────────────────────
export const api = {
  get_pengaturan: () => clone(db.pengaturan),
  get_lokasi_toko: () => clone(db.lokasi_toko),

  get_karyawan: (semua = false) => {
    const list = db.karyawan.filter((k) => (semua ? k.status !== 'dihapus' : k.status === 'aktif'))
      .sort((a, b) => a.nama.localeCompare(b.nama));
    return clone(semua ? list : list.map(({ no_hp, ...k }) => k));
  },

  get_shift: () => clone([...db.shift].sort((a, b) => a.role.localeCompare(b.role) || a.jam_mulai - b.jam_mulai)),

  get_jadwal_mingguan: () => clone(db.jadwal.map((j) => {
    const s = db.shift.find((x) => x.id === j.shift_id);
    const k = db.karyawan.find((x) => x.id === j.karyawan_id);
    if (!s || !k) return null;
    return { id: j.id, hari: j.hari, shift_id: j.shift_id, karyawan_id: j.karyawan_id, nama: k.nama, role_karyawan: k.role,
      shift_label: s.label, shift_jam_mulai: s.jam_mulai, shift_role: s.role };
  }).filter(Boolean).sort((a, b) => a.hari - b.hari || a.shift_jam_mulai - b.shift_jam_mulai || a.nama.localeCompare(b.nama))),

  get_absensi_hari_ini: () => clone(db.log_absensi.filter((l) => l.tanggal === today()).map((l) => ({
    id: l.id, karyawan_id: l.karyawan_id, nama_karyawan: l.nama_karyawan, tanggal: l.tanggal,
    jam_masuk: l.jam_masuk, jam_keluar: l.jam_keluar, status: l.status, keterangan: l.keterangan,
    jam_break_mulai: l.jam_break_mulai, jam_break_selesai: l.jam_break_selesai, jam_kerja_menit: l.jam_kerja_menit,
  }))),

  get_absensi_tanggal: (tanggal) => {
    const g = new Map();
    for (const l of db.log_absensi) {
      if (l.tanggal !== tanggal || l.status !== 'hadir') continue;
      const k = db.karyawan.find((x) => x.id === l.karyawan_id);
      if (!k) continue;
      const m = String(l.keterangan ?? '').match(/Terlambat (\d+) menit/);
      const e = g.get(l.karyawan_id) ?? { karyawan_id: l.karyawan_id, nama_karyawan: l.nama_karyawan, role: k.role, status: 'hadir', telat_menit: 0, terlambat_break_menit: 0 };
      e.telat_menit += m ? Number(m[1]) : 0;
      e.terlambat_break_menit += l.terlambat_break_menit ?? 0;
      g.set(l.karyawan_id, e);
    }
    return [...g.values()].sort((a, b) => a.role.localeCompare(b.role) || a.nama_karyawan.localeCompare(b.nama_karyawan));
  },

  get_rekap: (bulan, tahun) => {
    if (bulan < 1 || bulan > 12) fail('Bulan tidak valid.', 'BAD_INPUT');
    const prefix = `${tahun}-${String(bulan).padStart(2, '0')}-`;
    const logs = db.log_absensi.filter((l) => l.tanggal.startsWith(prefix)).map((l) => {
      const k = db.karyawan.find((x) => x.id === l.karyawan_id);
      const role = k?.role ?? '-', jenis = k?.jenis_employment ?? '-';
      const hadir = l.status === 'hadir';
      const telat = hadir ? telatMenit(role, jenis, l.jam_masuk) : 0;
      return { ...l, telat_menit: telat, durasi_menit: l.jam_kerja_menit ?? 0,
        denda: hadir ? dendaTelat(telat) + dendaBreak(l.terlambat_break_menit) : 0,
        selisih_menit: hadir ? selisihMenit(role, jenis, l.jam_masuk, l.jam_keluar) : 0 };
    });
    const orang = db.karyawan.map((k) => ({ id: k.id, nama: k.nama, role: k.role, jenis_employment: k.jenis_employment, status_karyawan: k.status }));
    for (const l of logs) {
      if (!orang.some((o) => o.id === l.karyawan_id)) orang.push({ id: l.karyawan_id, nama: l.nama_karyawan, role: '-', jenis_employment: '-', status_karyawan: 'nonaktif' });
    }
    const keys = ['tanggal', 'jam_masuk', 'jam_keluar', 'jam_break_mulai', 'jam_break_selesai', 'durasi_break_menit', 'terlambat_break_menit',
      'jam_kerja_menit', 'foto_break_mulai', 'foto_break_selesai', 'lat_break_mulai', 'lng_break_mulai', 'lat_break_selesai', 'lng_break_selesai',
      'jarak_break_mulai_m', 'jarak_break_selesai_m', 'status', 'keterangan', 'telat_menit', 'durasi_menit', 'selisih_menit', 'denda',
      'foto_masuk', 'foto_keluar', 'lat_masuk', 'lng_masuk', 'lat_keluar', 'lng_keluar'];
    const rows = orang.map((o) => {
      const mine = logs.filter((l) => l.karyawan_id === o.id).sort((a, b) => a.tanggal.localeCompare(b.tanggal) || String(a.jam_masuk).localeCompare(String(b.jam_masuk)));
      const sum = (f) => mine.reduce((t, l) => t + f(l), 0);
      return {
        karyawan_id: o.id, nama: o.nama, role: o.role, jenis_employment: o.jenis_employment, status_karyawan: o.status_karyawan,
        durasi_kerja_menit: durasiTarget(o.jenis_employment),
        hadir: mine.filter((l) => l.status === 'hadir').length,
        izin: mine.filter((l) => l.status === 'izin').length,
        sakit: mine.filter((l) => l.status === 'sakit').length,
        alpha: mine.filter((l) => l.status === 'alpha').length,
        total_telat_menit: sum((l) => l.telat_menit),
        total_durasi_menit: sum((l) => l.durasi_menit),
        hari_terlambat: mine.filter((l) => l.telat_menit > 0).length,
        total_kurang_menit: sum((l) => (l.selisih_menit < 0 ? -l.selisih_menit : 0)),
        total_denda: sum((l) => l.denda),
        detail: mine.map((l) => Object.fromEntries(keys.map((k) => [k, l[k] ?? null]))),
      };
    });
    return clone(rows.filter((r) => r.status_karyawan === 'aktif' || r.detail.length > 0).sort((a, b) => a.nama.localeCompare(b.nama)));
  },

  // ── Attendance writes (identity from the signed-in persona, never from the screen) ──
  clock_in: ({ lat, lng, foto_path }) => {
    if (!foto_path) fail('Foto wajib.', 'BAD_INPUT');
    const jarak = cekGeofence(lat, lng);
    const k = me();
    const mine = db.log_absensi.filter((l) => l.karyawan_id === k.id && l.tanggal === today());
    if (mine.some((l) => ['izin', 'sakit', 'alpha'].includes(l.status))) fail('Sudah tercatat izin/sakit hari ini.', 'ALREADY_IZIN');
    if (mine.some((l) => l.jam_masuk && !l.jam_keluar)) fail('Masih ada sesi aktif. Clock out dulu sebelum memulai sesi baru.', 'ALREADY_CLOCKED_IN');
    const now = nowISO();
    const t = telatMenit(k.role, k.jenis_employment, now);
    const id = uuid();
    db.log_absensi.push({ id, karyawan_id: k.id, nama_karyawan: k.nama, tanggal: today(), status: 'hadir',
      keterangan: t > 0 ? `Terlambat ${t} menit` : '', jam_masuk: now, jam_keluar: null, jam_break_mulai: null, jam_break_selesai: null,
      durasi_break_menit: 0, terlambat_break_menit: 0, jam_kerja_menit: 0, foto_masuk: foto_path, foto_keluar: null,
      foto_break_mulai: null, foto_break_selesai: null, lat_masuk: lat, lng_masuk: lng, lat_keluar: null, lng_keluar: null,
      jarak_masuk_m: jarak, jarak_keluar_m: null, lat_break_mulai: null, lng_break_mulai: null, lat_break_selesai: null,
      lng_break_selesai: null, jarak_break_mulai_m: null, jarak_break_selesai_m: null });
    return { id, status: 'hadir' };
  },

  clock_out: ({ lat, lng, foto_path, force_cancel = false }) => {
    if (!foto_path) fail('Foto wajib.', 'BAD_INPUT');
    const jarak = cekGeofence(lat, lng);
    const k = me();
    const ex = openSession(k.id);
    if (!ex || !ex.jam_masuk) fail('Tidak ada sesi aktif. Clock in terlebih dahulu.', 'NOT_CLOCKED_IN');
    if (ex.jam_break_mulai && !ex.jam_break_selesai) fail('Selesaikan istirahat terlebih dahulu.', 'BREAK_NOT_FINISHED');
    const now = nowISO();
    const durasi = durasiMenit(ex.jam_masuk, now);
    const min = setting('min_durasi_kerja', 60);
    if (durasi < min) {
      if (!force_cancel) fail(`Durasi kerja hanya ${durasi} menit (minimum ${min} menit). Absensi akan dibatalkan jika dilanjutkan.`, 'DURASI_TERLALU_SINGKAT');
      db.log_absensi.splice(db.log_absensi.indexOf(ex), 1);
      return { status: 'dibatalkan', durasi_menit: durasi };
    }
    Object.assign(ex, { jam_keluar: now, foto_keluar: foto_path, lat_keluar: lat, lng_keluar: lng, jarak_keluar_m: jarak,
      jam_kerja_menit: jamKerjaMenit(ex.jam_masuk, now, ex.durasi_break_menit) });
    return { id: ex.id, jam_keluar: now, jam_kerja_menit: ex.jam_kerja_menit };
  },

  break_out: ({ lat, lng, foto_path }) => {
    if (!foto_path) fail('Foto wajib.', 'BAD_INPUT');
    const jarak = cekGeofence(lat, lng);
    const k = me();
    if (k.jenis_employment !== 'Part Time') fail('Istirahat hanya berlaku untuk Part Time.', 'BREAK_NOT_ALLOWED');
    const ex = openSession(k.id);
    if (!ex) fail('Tidak ada sesi aktif. Clock in terlebih dahulu.', 'NOT_CLOCKED_IN');
    if (ex.status !== 'hadir') fail('Absensi hari ini bukan status hadir.', 'INVALID_STATUS');
    if (ex.jam_break_mulai) fail('Istirahat sudah dimulai.', 'BREAK_ALREADY_STARTED');
    const now = nowISO();
    Object.assign(ex, { jam_break_mulai: now, foto_break_mulai: foto_path, lat_break_mulai: lat, lng_break_mulai: lng, jarak_break_mulai_m: jarak });
    return { status: 'break_started', jam_break_mulai: now };
  },

  break_in: ({ lat, lng, foto_path }) => {
    if (!foto_path) fail('Foto wajib.', 'BAD_INPUT');
    const jarak = cekGeofence(lat, lng);
    const k = me();
    const ex = openSession(k.id);
    if (!ex) fail('Tidak ada sesi aktif. Clock in terlebih dahulu.', 'NOT_CLOCKED_IN');
    if (ex.status !== 'hadir') fail('Absensi hari ini bukan status hadir.', 'INVALID_STATUS');
    if (!ex.jam_break_mulai) fail('Anda belum memulai istirahat.', 'BREAK_NOT_STARTED');
    if (ex.jam_break_selesai) fail('Istirahat sudah selesai.', 'BREAK_ALREADY_FINISHED');
    const now = nowISO();
    const durasi = durasiMenit(ex.jam_break_mulai, now);
    const lebih = Math.max(durasi - maksIstirahat(), 0);
    Object.assign(ex, { jam_break_selesai: now, foto_break_selesai: foto_path, lat_break_selesai: lat, lng_break_selesai: lng,
      jarak_break_selesai_m: jarak, durasi_break_menit: durasi, terlambat_break_menit: lebih });
    return { status: 'break_finished', durasi_break_menit: durasi, terlambat_break_menit: lebih };
  },

  input_izin: (status, keterangan = '') => {
    if (!['izin', 'sakit', 'alpha'].includes(status)) fail('Status tidak valid.', 'BAD_STATUS');
    if (String(keterangan).length > 500) fail('Keterangan terlalu panjang.', 'BAD_INPUT');
    const k = me();
    if (db.log_absensi.some((l) => l.karyawan_id === k.id && l.tanggal === today())) fail('Sudah ada catatan absensi hari ini.', 'ALREADY_RECORDED');
    const id = uuid();
    db.log_absensi.push({ id, karyawan_id: k.id, nama_karyawan: k.nama, tanggal: today(), status, keterangan,
      jam_masuk: null, jam_keluar: null, jam_break_mulai: null, jam_break_selesai: null, durasi_break_menit: 0,
      terlambat_break_menit: 0, jam_kerja_menit: 0, foto_masuk: null, foto_keluar: null, foto_break_mulai: null,
      foto_break_selesai: null, lat_masuk: null, lng_masuk: null, lat_keluar: null, lng_keluar: null, jarak_masuk_m: null,
      jarak_keluar_m: null, lat_break_mulai: null, lng_break_mulai: null, lat_break_selesai: null, lng_break_selesai: null,
      jarak_break_mulai_m: null, jarak_break_selesai_m: null });
    return { id, status };
  },

  // ── Admin writes ──
  tambah_karyawan: ({ nama, role, jenis_employment, no_hp, pin }) => {
    if (!/^\d{4}$/.test(pin ?? '')) fail('PIN harus 4 digit angka.', 'BAD_PIN');
    if (!ROLES.includes(role)) fail('Role tidak valid.', 'BAD_ENUM');
    if (!JENIS.includes(jenis_employment)) fail('Jenis employment tidak valid.', 'BAD_ENUM');
    if (!nama || nama.length > 100) fail('Nama tidak valid.', 'BAD_INPUT');
    const id = uuid();
    db.karyawan.push({ id, nama, role, jenis_employment, no_hp: String(no_hp ?? '').slice(0, 30), tanggal_masuk: today(), status: 'aktif' });
    return { id };
  },
  edit_karyawan: ({ id, nama, role, jenis_employment, no_hp, status, pin }) => {
    const k = db.karyawan.find((x) => x.id === id);
    if (!k) fail('Karyawan tidak ditemukan.', 'NOT_FOUND');
    if (role != null && !ROLES.includes(role)) fail('Role tidak valid.', 'BAD_ENUM');
    if (jenis_employment != null && !JENIS.includes(jenis_employment)) fail('Jenis employment tidak valid.', 'BAD_ENUM');
    if (status != null && !['aktif', 'nonaktif'].includes(status)) fail('Status tidak valid.', 'BAD_ENUM');
    if (pin && !/^\d{4}$/.test(pin)) fail('PIN harus 4 digit angka.', 'BAD_PIN');
    const lama = k.nama;
    if (nama) k.nama = nama;
    if (role != null) k.role = role;
    if (jenis_employment != null) k.jenis_employment = jenis_employment;
    if (no_hp != null) k.no_hp = String(no_hp).slice(0, 30);
    if (status != null) k.status = status;
    if (nama && nama !== lama) db.log_absensi.forEach((l) => { if (l.karyawan_id === id) l.nama_karyawan = nama; });
    return { id };
  },
  hapus_karyawan: (id) => {
    const k = db.karyawan.find((x) => x.id === id && x.status !== 'dihapus');
    if (!k) fail('Karyawan tidak ditemukan.', 'NOT_FOUND');
    db.jadwal = db.jadwal.filter((j) => j.karyawan_id !== id);
    k.status = 'dihapus';
    return { id };
  },
  update_pengaturan: (key, value) => {
    if (key === 'nama_usaha') { db.pengaturan.nama_usaha = String(value ?? '').slice(0, 100); return { key, value: db.pengaturan.nama_usaha }; }
    if (['durasi_part_time', 'durasi_student_employee', 'min_durasi_kerja', 'maks_istirahat'].includes(key)) {
      if (!/^\d+$/.test(String(value)) || Number(value) < 1) fail('Nilai harus angka positif.', 'BAD_INPUT');
      db.pengaturan[key] = Number(value);
      return { key, value: Number(value) };
    }
    fail('Key tidak dikenal.', 'BAD_KEY');
  },
  tambah_shift: ({ role, jam_mulai, label }) => {
    if (!['Barista', 'Kitchen'].includes(role)) fail('Role shift harus Barista atau Kitchen.', 'BAD_ENUM');
    if (!(jam_mulai >= 0 && jam_mulai < 1440)) fail('Jam mulai tidak valid.', 'BAD_INPUT');
    if (!label || label.length > 50) fail('Label wajib diisi (maks 50 karakter).', 'BAD_INPUT');
    const id = Math.max(0, ...db.shift.map((s) => s.id)) + 1;
    db.shift.push({ id, role, jam_mulai, label });
    return { id };
  },
  edit_shift: ({ id, jam_mulai, label }) => {
    const s = db.shift.find((x) => x.id === id);
    if (!s) fail('Shift tidak ditemukan.', 'NOT_FOUND');
    if (!(jam_mulai >= 0 && jam_mulai < 1440)) fail('Jam mulai tidak valid.', 'BAD_INPUT');
    s.jam_mulai = jam_mulai;
    if (label && label.slice(0, 50)) s.label = label.slice(0, 50);
    return { id };
  },
  hapus_shift: (id) => {
    if (!db.shift.some((x) => x.id === id)) fail('Shift tidak ditemukan.', 'NOT_FOUND');
    if (db.jadwal.some((j) => j.shift_id === id)) fail('Shift masih dipakai di jadwal mingguan. Hapus dari jadwal dulu.', 'SHIFT_IN_USE');
    db.shift = db.shift.filter((x) => x.id !== id);
    return { id };
  },
  simpan_jadwal_mingguan: (data) => {
    if (data.length > 200) fail('Data jadwal terlalu banyak.', 'BAD_INPUT');
    const next = [];
    let nid = 1;
    for (const it of data) {
      if (!(it.hari >= 1 && it.hari <= 5)) fail('Hari harus 1-5.', 'BAD_INPUT');
      if (!db.shift.some((s) => s.id === it.shift_id)) fail('Shift tidak ditemukan.', 'NOT_FOUND');
      if (!db.karyawan.some((k) => k.id === it.karyawan_id && k.status === 'aktif')) fail('Karyawan tidak ditemukan atau nonaktif.', 'NOT_FOUND');
      const dup = next.find((j) => j.hari === it.hari && j.karyawan_id === it.karyawan_id);
      if (dup) dup.shift_id = it.shift_id; else next.push({ id: nid++, hari: it.hari, shift_id: it.shift_id, karyawan_id: it.karyawan_id });
    }
    db.jadwal = next;
    return { count: data.length };
  },
};
const ROLES = ['Head Barista', 'Head Kitchen', 'Barista', 'Kitchen'];
const JENIS = ['Part Time', 'Student Employee'];
export { ROLES, JENIS };

function openSession(kid) {
  return db.log_absensi.filter((l) => l.karyawan_id === kid && l.tanggal === today() && l.jam_keluar == null && l.jam_masuk)
    .sort((a, b) => b.jam_masuk.localeCompare(a.jam_masuk))[0] ?? null;
}

// ── Photos (stand-in for the upload and signed-URL edge functions) ──
export function uploadFoto(dataUri, tipe) {
  const k = me();
  const path = `absensi/${k.id}/${today()}/${tipe}-${uuid()}.webp`;
  fotoCache.set(path, dataUri);
  return path;
}
export function fotoUrl(path, nama, tipe) {
  if (fotoCache.has(path)) return fotoCache.get(path);
  const log = db.log_absensi.find((l) => [l.foto_masuk, l.foto_keluar, l.foto_break_mulai, l.foto_break_selesai].includes(path));
  const jam = log ? fmtJam({ [log.foto_masuk]: log.jam_masuk, [log.foto_keluar]: log.jam_keluar, [log.foto_break_mulai]: log.jam_break_mulai, [log.foto_break_selesai]: log.jam_break_selesai }[path]) : '';
  return fotoContoh(path, nama, tipe, jam);
}
export const tahunData = () => [...new Set(db.log_absensi.map((l) => Number(l.tanggal.slice(0, 4))))];
export const nowForPhoto = () => fmtJam(nowISO());
