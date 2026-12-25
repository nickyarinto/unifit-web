(() => {
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const $ = (id) => document.getElementById(id);
  const page = location.pathname.split('/').pop().replace('.html', '');

  let sesi = read('unifit_session');
  try { sesi = JSON.parse(sessionStorage.getItem('unifit_session')) || sesi; } catch {}
  if (!sesi.email) { location.replace('login.html'); return; }

  function apply() {
    const s = read('unifit_settings');
    if ($('userName')) $('userName').textContent = s.nama || 'Nama Pengguna';
    if ($('userCampus')) $('userCampus').textContent = `${s.instansi || 'Asal Instansi'} \u2713`;
    if ($('sapaNama')) $('sapaNama').textContent = (s.nama || 'User').split(' ')[0];
  }
  apply();
  $('formProfil')?.addEventListener('submit', () => setTimeout(apply));

  const s = read('unifit_settings');
  const air = Number(s.targetAir) || 2.5;
  const airTeks = air.toLocaleString('id-ID');

  if (page === 'pengaturan') {
    const hint = $('prefHidrasi')?.closest('label')?.querySelectorAll('p')[1];
    const setHint = (v) => { if (hint) hint.textContent = `Notifikasi berkala sampai target ${v.toLocaleString('id-ID')} L tercapai.`; };
    setHint(air);
    $('formTarget')?.addEventListener('submit', () => setHint(Number($('inputTargetAir').value) || 2.5));
  }

  if (page === 'notifikasi') {
    document.querySelectorAll('#daftarNotifikasi article').forEach((a) => {
      const hidrasi = /gelas air/i.test(a.textContent);
      if (hidrasi) a.innerHTML = a.innerHTML.replace('dari 2,5 liter', `dari ${airTeks} liter`);
      if ((s.prefHidrasi === false && hidrasi) ||
          (s.prefKelas === false && a.dataset.category === 'kelas') ||
          (s.prefPromo === false && a.dataset.category === 'membership')) a.remove();
    });
    const n = document.querySelectorAll('#daftarNotifikasi article[data-read="false"]').length;
    if ($('unreadTabCount')) $('unreadTabCount').textContent = n;
  }

  if (page === 'dashboard') dashboard();

  function dashboard() {
    const now = new Date();
    const hari = now.toLocaleDateString('en-CA');
    const jam = (t) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    // satu data aktivitas per email, supaya akun lain tidak ikut terhitung
    const key = `unifit_activity:${sesi.email}`;
    const log = read(key);
    $('tanggalHariIni').textContent = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

    function render() {
      const d = log[hari] || {};
      const target = Number(s.frekuensi) || 3;
      // angka dasar (3 sesi minggu ini, 12 bulan ini, 540 menit) = data contoh dari desain
      const hadir = d.checkin || d.selesai ? 1 : 0;
      const bulan = Object.entries(log).filter(([k, v]) => k.startsWith(hari.slice(0, 7)) && (v.checkin || v.selesai)).length;
      $('streakTeks').textContent = `Weekly streak: ${Math.min(3 + hadir, target)} of ${target} sessions`;
      $('sesiBulan').textContent = 12 + bulan;
      $('menitAktif').textContent = 540 + (d.menit || 0);
      const c = $('btnCheckIn');
      c.disabled = !!d.checkin;
      c.textContent = d.checkin ? `Sudah check-in ${jam(d.checkin)} \u2713` : 'Check-in gym \u2197';
      const m = $('btnMulaiLatihan');
      m.disabled = !!d.selesai;
      m.textContent = d.selesai ? 'Latihan hari ini selesai \u2713'
        : d.mulai ? `Selesai latihan (mulai ${jam(d.mulai)})` : 'Mulai latihan \u2192';
    }
    const ubah = (fn) => { const d = (log[hari] = log[hari] || {}); fn(d); write(key, log); render(); };
    $('btnCheckIn').addEventListener('click', () => ubah((d) => { d.checkin = Date.now(); }));
    $('btnMulaiLatihan').addEventListener('click', () => ubah((d) => {
      if (!d.mulai) d.mulai = Date.now();
      else { d.selesai = Date.now(); d.menit = 45; } // durasi program: 45 menit
    }));
    render();
  }
})();