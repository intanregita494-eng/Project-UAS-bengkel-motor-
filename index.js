// Fitur 1: katalog layanan dibuat dari array object (looping + DOM)
const wadah = document.getElementById('daftar-layanan');
LAYANAN.forEach(l => {
  const art = document.createElement('article');
  art.className = 'card';
  art.innerHTML = `<h3>${l.nama}</h3><p>${l.desc}</p><small>Estimasi ${l.durasi}</small>
                   <p class="price">${formatRupiah(l.harga)}</p>`;
  wadah.appendChild(art);
});

// Statistik dari LocalStorage + animasi angka dengan jQuery
const data = getBookings();
$('#stat-total').attr('data-target', data.length);
$('#stat-proses').attr('data-target', data.filter(b => b.status === 'Dikerjakan').length);
$('#stat-selesai').attr('data-target', data.filter(b => b.status === 'Selesai' || b.status === 'Diambil').length);

$('.stat b').each(function () {
  const $el = $(this);
  $({ n: 0 }).animate({ n: Number($el.attr('data-target')) }, {
    duration: 900,
    step: function (now) { $el.text(Math.floor(now)); },
    complete: function () { $el.text($el.attr('data-target')); }
  });
});
