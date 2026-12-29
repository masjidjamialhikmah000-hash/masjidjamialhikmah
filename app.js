/* kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi Nonkomersial Maliki Studio: wajib kredit, dilarang dijual (lihat LICENSE). */
/* Direktori Rumah Ibadah — logika aplikasi (HTML/CSS/JS murni, data di localStorage). Lihat SKILL.md untuk peta kode. */
(function () {
  'use strict';
  // ---------- Utilitas ----------
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  var tglFmt = function (t) { return new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); };
  var jamFmt = function (t) { return new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
  function hashPin(nama, pin) { // penanda sederhana, BUKAN kriptografi
    var s = nama.toLowerCase().trim() + ':' + pin, h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  var toastT;
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('tampil'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('tampil'); }, 2800); }
  function jarakKm(a, b) {
    var R = 6371, r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  var jarakFmt = function (km) { return km < 1 ? Math.round(km * 1000 / 10) * 10 + ' m' : km.toFixed(1).replace('.', ',') + ' km'; };

  // ---------- Jenis & fasilitas ----------
  var JENIS = {
    masjid: { nama: 'Masjid', ikon: 'j-masjid', wudu: true },
    musala: { nama: 'Musala', ikon: 'j-musala', wudu: true },
    gereja: { nama: 'Gereja', ikon: 'j-gereja' },
    pura: { nama: 'Pura', ikon: 'j-pura' },
    vihara: { nama: 'Vihara', ikon: 'j-vihara' },
    klenteng: { nama: 'Klenteng', ikon: 'j-klenteng' }
  };
  var URUT_JENIS = Object.keys(JENIS);
  var FAS = { parkir: ['Parkir', 'f-parkir'], kursiRoda: ['Akses kursi roda', 'f-kursi'], toilet: ['Toilet', 'f-toilet'], wudu: ['Tempat wudu', 'f-wudu'] };
  var warna = function (j) { return 'var(--j-' + j + ')'; };
  var ikonJ = function (j, kelas) { return '<span class="' + (kelas || 'ikon-j') + '" style="--warna:' + warna(j) + '"><svg aria-hidden="true"><use href="#' + JENIS[j].ikon + '"/></svg></span>'; };
  var fasRelevan = function (j) { return Object.keys(FAS).filter(function (k) { return k !== 'wudu' || JENIS[j].wudu; }); };

  // ---------- Data ----------
  var KUNCI = 'direktoriIbadah.v1', VERSI = 2, PUSAT = { lat: -6.757446, lng: 106.789249 }, KOTA = 'Kutajaya, Cicurug - Sukabumi';
  function dataKosong() { return { versi: VERSI, tempat: [], antrean: [], member: [{ id: 'adm', nama: 'Pengurus Kota', pin: hashPin('Pengurus Kota', '1234'), peran: 'admin' }], sesi: null }; }
  function t(nama, jenis, alamat, lat, lng, jam, kegiatan, fas, kontak, hariLalu) {
    var w = Date.now() - hariLalu * 864e5;
    return { id: uid(), nama: nama, jenis: jenis, alamat: alamat, lat: lat, lng: lng, jam: jam, kegiatan: kegiatan, fasilitas: fas, kontak: kontak, foto: '', diperbarui: w,
      riwayat: [{ t: w, oleh: 'Pengurus Kota', aksi: 'Ditambahkan', ket: 'Data awal direktori' }] };
  }
  function dataContoh() {
    return {
      "versi": 2,
      "tempat": [
        {
          "id": "my8j9gh3jfzg0",
          "nama": "Masjid Jami Al Hikmah",
          "jenis": "masjid",
          "alamat": "Kp. Benteng Rt.02/05 Desa. Kutajaya Kec.Cicurug Kab. Sukabumi - Jawa Barat",
          "lat": -6.757446,
          "lng": 106.789249,
          "jam": [
            "Setiap Hari - Ibadah Sholat 5 Waktu"
          ],
          "kegiatan": "Kajian Malam Jum'at dan Kajian Mingonan Malam Senin",
          "fasilitas": {
            "parkir": true,
            "kursiRoda": false,
            "toilet": true,
            "wudu": true
          },
          "kontak": "081514133402",
