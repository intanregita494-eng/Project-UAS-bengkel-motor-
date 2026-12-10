const tbody = document.getElementById('tabel-body');
const selectFilter = document.getElementById('filter-status');
STATUS.forEach(s => selectFilter.insertAdjacentHTML('beforeend', `<option>${s}</option>`));

function tampilkanTabel() {
  const data = getBookings();
  tbody.innerHTML = '';
  data.slice().reverse().forEach(b => {
    const aksiBtn = STATUS.indexOf(b.status) < STATUS.length - 1
      ? `<button class="btn small" data-aksi="maju" data-kode="${b.kode}">Lanjut</button>` : '';
    tbody.insertAdjacentHTML('beforeend', `<tr>
      <td>${esc(b.kode)}</td><td>${esc(b.nama)}<br><small>${esc(b.hp)}</small></td>
      <td>${esc(b.merk)}<br><small>${esc(b.plat)}</small></td>
      <td>${esc(namaLayanan(b.layanan))}</td>
      <td>${esc(b.tanggal)}<br><small>${esc(b.jam)}</small></td>
      <td>${formatRupiah(b.total)}</td>
      <td><span class="badge ${b.status}">${b.status}</span></td>
      <td>${aksiBtn} <button class="btn small danger" data-aksi="hapus" data-kode="${b.kode}">Hapus</button></td></tr>`);
  });
  document.getElementById('kosong').classList.toggle('hidden', data.length > 0);
  terapkanFilter();
}

// Fitur: cari & filter (jQuery)
function terapkanFilter() {
  const q = $('#cari').val().toLowerCase();
  const st = $('#filter-status').val();
  $('#tabel-body tr').each(function () {
    const cocokTeks = $(this).text().toLowerCase().includes(q);
    const cocokStatus = st === '' || $(this).find('.badge').text() === st;
    $(this).toggle(cocokTeks && cocokStatus);
  });
}
$('#cari').on('input', terapkanFilter);
$('#filter-status').on('change', terapkanFilter);

// Fitur: ubah status & hapus (event delegation)
tbody.addEventListener('click', e => {
  const btn = e.target.closest('button[data-aksi]');
  if (!btn) return;
  const list = getBookings();
  const i = list.findIndex(b => b.kode === btn.dataset.kode);
  if (i === -1) return;
  if (btn.dataset.aksi === 'maju') {
    list[i].status = STATUS[STATUS.indexOf(list[i].status) + 1];
  } else if (confirm('Hapus booking ' + list[i].kode + '?')) {
    list.splice(i, 1);
  } else return;
  saveBookings(list);
  tampilkanTabel();
});

// Fitur: pantau status berdasarkan kode booking
document.getElementById('form-cek').addEventListener('submit', e => {
  e.preventDefault();
  const kode = document.getElementById('kode').value.trim().toUpperCase();
  const err = document.getElementById('err-kode');
  const hasil = document.getElementById('hasil-cek');
  if (!/^BKG-\d{6}$/.test(kode)) {
    err.textContent = 'Format kode salah, contoh: BKG-123456.';
    hasil.classList.add('hidden');
    return;
  }
  err.textContent = '';
  const b = getBookings().find(x => x.kode === kode);
  if (!b) {
    hasil.innerHTML = `<p>Kode <strong>${esc(kode)}</strong> tidak ditemukan. Periksa kembali kode Anda.</p>`;
  } else {
    const idx = STATUS.indexOf(b.status);
    const tl = STATUS.map((s, n) => `<div class="${n <= idx ? 'done' : ''}">${s}</div>`).join('');
    hasil.innerHTML = `<h3>${esc(b.merk)} &middot; ${esc(b.plat)}</h3>
      <p>${esc(namaLayanan(b.layanan))} &mdash; ${esc(b.tanggal)} pukul ${esc(b.jam)}</p>
      <div class="timeline">${tl}</div><p>Total estimasi: <strong>${formatRupiah(b.total)}</strong></p>`;
  }
  hasil.classList.remove('hidden');
});

tampilkanTabel();
