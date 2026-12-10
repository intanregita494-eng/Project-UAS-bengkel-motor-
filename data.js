// ===== Data bersama (dipakai semua halaman) =====
// OBJECT & ARRAY: daftar layanan bengkel
const LAYANAN = [
  { id: 'oli',     nama: 'Ganti Oli',          harga: 55000,  durasi: '30 menit', desc: 'Oli mesin pilihan, termasuk cek kebocoran.' },
  { id: 'tuneup',  nama: 'Tune Up',            harga: 120000, durasi: '1,5 jam',  desc: 'Bersihkan karburator/injektor, setel busi dan klep.' },
  { id: 'rem',     nama: 'Servis Rem',         harga: 45000,  durasi: '45 menit', desc: 'Ganti kampas rem dan cek minyak rem.' },
  { id: 'rantai',  nama: 'Ganti Rantai & Gear',harga: 185000, durasi: '1 jam',    desc: 'Satu set rantai dan gir untuk tarikan halus.' },
  { id: 'aki',     nama: 'Ganti Aki',          harga: 150000, durasi: '20 menit', desc: 'Aki baru, termasuk cek sistem pengisian.' },
  { id: 'ban',     nama: 'Ganti Ban',          harga: 95000,  durasi: '40 menit', desc: 'Pasang ban baru dan balancing (belum termasuk ban).' }
];
const STATUS = ['Menunggu', 'Dikerjakan', 'Selesai', 'Diambil'];
const JAM_BUKA = ['08:00','09:00','10:00','11:00','13:00','14:00','15:00','16:00'];
const MAKS_PER_SLOT = 2; // maksimal motor per jam
const KEY = 'bengkel_bookings';

// ===== LocalStorage =====
function getBookings() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch (e) { return []; }
}
function saveBookings(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

// ===== Helper =====
function formatRupiah(n) { return 'Rp ' + Number(n).toLocaleString('id-ID'); }
function esc(s) { // cegah XSS saat menampilkan input pengguna
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}
function hitungTotal(idList) {
  let total = 0;
  for (const id of idList) {            // LOOPING
    const l = LAYANAN.find(x => x.id === id);
    if (l) total += l.harga;
  }
  return total;
}
function namaLayanan(idList) {
  return idList.map(id => (LAYANAN.find(x => x.id === id) || {}).nama).join(', ');
}
function tanggalLokal(d) { // YYYY-MM-DD sesuai zona waktu lokal
  const z = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
}

// ===== Menu mobile (DOM + EventListener) =====
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('menu-toggle');
  const menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
    });
  }
});
