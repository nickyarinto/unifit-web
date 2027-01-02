(() => {
  // Helper: simpan pengaturan profil & buat sesi login
  function simpanProfil(alamat, namaInput = '', instansiInput = '') {
    let s = {};
    try { s = JSON.parse(localStorage.getItem('unifit_settings')) || {}; } catch {}

    const [user = 'mahasiswa', domain = ''] = alamat.split('@');
    const namaTebak =
      user
        .split(/[._\-\d]+/)
        .filter(Boolean)
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(' ') || user;
    const instansiTebak = domain.endsWith('.ac.id')
      ? domain.split('.').slice(-3)[0].toUpperCase()
      : 'Mahasiswa Aktif';

    s = {
      ...s,
      email: alamat,
      nama: namaInput.trim() || (s.email === alamat && s.nama) || namaTebak,
      instansi: instansiInput.trim() || (s.email === alamat && s.instansi) || instansiTebak,
    };

    localStorage.setItem('unifit_settings', JSON.stringify(s));
    return s;
  }

  function buatSesiDanMasuk(alamat, ingat = true, namaInput = '', instansiInput = '') {
    simpanProfil(alamat, namaInput, instansiInput);
    localStorage.removeItem('unifit_session');
    sessionStorage.removeItem('unifit_session');
    (ingat ? localStorage : sessionStorage).setItem(
      'unifit_session',
      JSON.stringify({ email: alamat })
    );
    location.href = 'dashboard.html';
  }

  function buatStatusPesan(form, id) {
    let info = document.getElementById(id);
    if (!info) {
      info = document.createElement('p');
      info.id = id;
      info.setAttribute('role', 'status');
      info.className = 'text-[11px] font-semibold text-red-600 mt-2';
      form.append(info);
    }
    return info;
  }

  // ==========================================
  // 1. HALAMAN LOGIN (login.html)
  // ==========================================
  const formLogin = document.getElementById('formLogin');
  if (formLogin) {
    const email = document.getElementById('email');
    const pass = document.getElementById('password');
    const info = buatStatusPesan(formLogin, 'statusLogin');

    formLogin.addEventListener('submit', (e) => {
      e.preventDefault();
      const alamat = (email?.value || '').trim().toLowerCase();
      if (!alamat) {
        info.textContent = 'Masukkan email kampus terlebih dahulu.';
        return;
      }
      if ((pass?.value || '').length < 8) {
        info.textContent = 'Kata sandi minimal 8 karakter.';
        return;
      }
      const ingat = document.getElementById('ingatSaya')?.checked ?? true;
      buatSesiDanMasuk(alamat, ingat);
    });

    document.getElementById('btnGoogle')?.addEventListener('click', () => {
      let s = {};
      try { s = JSON.parse(localStorage.getItem('unifit_settings')) || {}; } catch {}
      const ingat = document.getElementById('ingatSaya')?.checked ?? true;
      buatSesiDanMasuk(s.email || 'mahasiswa.demo@kampus.ac.id', ingat);
    });

    document.getElementById('linkLupaSandi')?.addEventListener('click', (e) => {
      e.preventDefault();
      info.textContent = 'Reset kata sandi belum tersedia di versi demo.';
    });
    return;
  }

  // ==========================================
  // 2. HALAMAN DAFTAR (daftar.html)
  // ==========================================
  const isDaftar =
    Boolean(document.getElementById('formDaftar')) || /daftar/i.test(location.pathname);

  if (isDaftar) {
    const formDaftar = document.getElementById('formDaftar') || document.querySelector('form');
    if (!formDaftar) return;

    const info = buatStatusPesan(formDaftar, 'statusDaftar');

    formDaftar.addEventListener('submit', (e) => {
      e.preventDefault();

      const inputNama =
        formDaftar.querySelector('#namaLengkap, #nama, input[name="nama"], input[placeholder*="nama" i]') ||
        formDaftar.querySelector('input[type="text"]');
      const inputInstansi = formDaftar.querySelector(
        '#asalInstansi, #instansi, #kampus, input[name="instansi"], input[name="kampus"], input[placeholder*="kampus" i], input[placeholder*="instansi" i], input[placeholder*="universitas" i]'
      );
      const inputEmail = formDaftar.querySelector('#email, input[type="email"]');
      const passInputs = formDaftar.querySelectorAll('input[type="password"]');

      const nama = (inputNama?.value || '').trim();
      const instansi = (inputInstansi?.value || '').trim();
      const alamat = (inputEmail?.value || '').trim().toLowerCase();
      const pass1 = passInputs[0]?.value || '';
      const pass2 = passInputs[1]?.value;

      if (!alamat) {
        info.textContent = 'Email wajib diisi.';
        return;
      }
      if (pass1.length < 8) {
        info.textContent = 'Kata sandi minimal 8 karakter.';
        return;
      }
      if (pass2 !== undefined && pass1 !== pass2) {
        info.textContent = 'Konfirmasi kata sandi tidak sama.';
        return;
      }

      // Simpan data pendaftaran sementara untuk halaman verifikasi OTP
      simpanProfil(alamat, nama, instansi);
      sessionStorage.setItem(
        'unifit_pending_signup',
        JSON.stringify({ email: alamat, nama, instansi })
      );

      location.href = 'verifikasi.html';
    });

    document.getElementById('btnGoogle')?.addEventListener('click', () => {
      buatSesiDanMasuk('mahasiswa.demo@kampus.ac.id', true);
    });
    return;
  }

  // ==========================================
  // 3. HALAMAN VERIFIKASI OTP (verifikasi.html)
  // ==========================================
  const isVerifikasi =
    Boolean(document.getElementById('formVerifikasi')) || /verifikasi/i.test(location.pathname);

  if (isVerifikasi) {
    const formVerif =
      document.getElementById('formVerifikasi') || document.querySelector('form');
    if (!formVerif) return;

    const info = buatStatusPesan(formVerif, 'statusVerifikasi');

    // Ambil data pendaftar sementara
    let pending = {};
    try { pending = JSON.parse(sessionStorage.getItem('unifit_pending_signup')) || {}; } catch {}

    // Tampilkan email tujuan jika ada elemen penampungnya
    const emailDisplay = document.querySelector('#emailTujuan, #tampilEmail, #userEmail');
    if (emailDisplay && pending.email) {
      emailDisplay.textContent = pending.email;
    }

    formVerif.addEventListener('submit', (e) => {
      e.preventDefault();

      const otpInputs = formVerif.querySelectorAll('input[maxlength="1"], .otp-input');
      const kodeOtp = Array.from(otpInputs)
        .map((inp) => inp.value.trim())
        .join('');

      if (otpInputs.length > 0 && kodeOtp.length < otpInputs.length) {
        info.className = 'text-[11px] font-semibold text-red-600 mt-2';
        info.textContent = `Masukkan ${otpInputs.length} digit kode OTP terlebih dahulu (demo: isi angka apa saja, mis. 123456).`;
        return;
      }

      let s = {};
      try { s = JSON.parse(localStorage.getItem('unifit_settings')) || {}; } catch {}
      const emailFinal = pending.email || s.email || 'mahasiswa.demo@kampus.ac.id';

      sessionStorage.removeItem('unifit_pending_signup');
      buatSesiDanMasuk(emailFinal, true, pending.nama || '', pending.instansi || '');
    });

    const btnKirimUlang = document.querySelector('#btnKirimUlang, #kirimUlangOtp');
    btnKirimUlang?.addEventListener('click', (e) => {
      e.preventDefault();
      info.className = 'text-[11px] font-semibold text-pine mt-2';
      info.textContent = 'Kode OTP demo berhasil dikirim ulang. Masukkan 6 angka apa saja untuk lanjut.';
    });
  }
})();
