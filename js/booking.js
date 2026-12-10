const form = document.getElementById('form-booking');
const boxLayanan = document.getElementById('pilihan-layanan');
const inputTanggal = document.getElementById('tanggal');
const selectJam = document.getElementById('jam');

// Render pilihan layanan (looping)
LAYANAN.forEach(l => {
  const lb = document.createElement('label');
  lb.innerHTML = `<input type="checkbox" name="layanan" value="${l.id}"> ${l.nama} <small>(${formatRupiah(l.harga)})</small>`;
  boxLayanan.appendChild(lb);
});

// Tanggal minimal = hari ini
inputTanggal.min = tanggalLokal(new Date());

// Fitur: jadwal servis dengan pengecekan slot penuh
function isiJam() {
  const tgl = inputTanggal.value;
  const terpakai = {};
  getBookings().forEach(b => {
    if (b.tanggal === tgl) terpakai[b.jam] = (terpakai[b.jam] || 0) + 1;
  });
  selectJam.innerHTML = '<option value="">-- pilih jam --</option>';
  JAM_BUKA.forEach(j => {
    const pakai = terpakai[j] || 0;
    const opt = document.createElement('option');
    opt.value = j;
    if (pakai >= MAKS_PER_SLOT) { opt.textContent = j + ' (penuh)'; opt.disabled = true; }
    else { opt.textContent = j + ` (sisa ${MAKS_PER_SLOT - pakai})`; }
    selectJam.appendChild(opt);
  });
}
inputTanggal.addEventListener('change', isiJam);
isiJam();

// Fitur: ringkasan & estimasi biaya (jQuery)
$('#pilihan-layanan').on('change', 'input', function () {
  const ids = $('input[name="layanan"]:checked').map(function () { return this.value; }).get();
  const $ul = $('#ringkasan').empty();
  if (ids.length === 0) $ul.append('<li>Belum ada layanan dipilih</li>');
  ids.forEach(id => {
    const l = LAYANAN.find(x => x.id === id);
    $ul.append(`<li><span>${l.nama}</span><span>${formatRupiah(l.harga)}</span></li>`);
  });
  $('#total').text(formatRupiah(hitungTotal(ids)));
});

// ===== Validasi =====
function setError(id, pesan) {
  document.getElementById('err-' + id).textContent = pesan;
  const el = document.getElementById(id);
  if (el) el.classList.toggle('invalid', pesan !== '');
  return pesan === '';
}
function validasi(v) {
  let ok = true;
  const cek = (id, kondisi, pesan) => { if (!setError(id, kondisi ? '' : pesan)) ok = false; };
  cek('nama', v.nama.length >= 3, 'Nama minimal 3 karakter.');
  cek('hp', /^08\d{8,11}$/.test(v.hp), 'No. HP harus diawali 08 dan 10-13 digit.');
  cek('plat', /^[A-Z]{1,2}\s?\d{1,4}\s?[A-Z]{0,3}$/.test(v.plat), 'Format plat tidak valid, contoh: A 1234 BC.');
  cek('merk', v.merk.length >= 3, 'Isi merk dan tipe motor.');
  cek('layanan', v.layanan.length > 0, 'Pilih minimal satu layanan.');
  cek('tanggal', v.tanggal !== '' && v.tanggal >= tanggalLokal(new Date()), 'Pilih tanggal hari ini atau setelahnya.');
  if (v.tanggal && new Date(v.tanggal + 'T00:00').getDay() === 0) { setError('tanggal', 'Bengkel tutup hari Minggu.'); ok = false; }
  cek('jam', v.jam !== '', 'Pilih jam servis.');
  return ok;
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const v = {
    nama: form.nama.value.trim(),
    hp: form.hp.value.trim(),
    plat: form.plat.value.trim().toUpperCase(),
    merk: form.merk.value.trim(),
    layanan: [...form.querySelectorAll('input[name="layanan"]:checked')].map(c => c.value),
    tanggal: inputTanggal.value,
    jam: selectJam.value,
    keluhan: form.keluhan.value.trim()
  };
  if (!validasi(v)) return;

  // Cek ulang slot (kemungkinan penuh)
  const penuh = getBookings().filter(b => b.tanggal === v.tanggal && b.jam === v.jam).length >= MAKS_PER_SLOT;
  if (penuh) { setError('jam', 'Slot ini baru saja penuh, pilih jam lain.'); isiJam(); return; }

  const booking = { kode: 'BKG-' + Date.now().toString().slice(-6), ...v, total: hitungTotal(v.layanan), status: 'Menunggu', dibuat: new Date().toISOString() };
  const list = getBookings();
  list.push(booking);
  saveBookings(list);

  const box = document.getElementById('sukses');
  box.innerHTML = `Booking berhasil! Kode Anda: <strong>${booking.kode}</strong>. Simpan kode ini, lalu cek progres di halaman <a href="status.html">Status Servis</a>.`;
  box.classList.remove('hidden');
  box.scrollIntoView({ behavior: 'smooth' });
  form.reset();
  $('#pilihan-layanan input').first().trigger('change');
  isiJam();
});

// Hapus pesan error saat pengguna mengetik
form.addEventListener('input', e => {
  const err = document.getElementById('err-' + e.target.id);
  if (err) { err.textContent = ''; e.target.classList.remove('invalid'); }
});
