(() => {
  const form = document.getElementById('formLogin');
  if (!form) return; // daftar & verifikasi belum ditangani di sini
  const email = document.getElementById('email');
  const pass = document.getElementById('password');
  const info = document.createElement('p');
  info.id = 'statusLogin';
  info.setAttribute('role', 'status');
  info.className = 'text-[11px] font-semibold text-red-600';
  form.append(info);

  function masuk(alamat) {
    let s = {};
    try { s = JSON.parse(localStorage.getItem('unifit_settings')) || {}; } catch {}
    if (s.email !== alamat) {
      // akun baru: nama & kampus awal ditebak dari email, bisa diubah di Pengaturan
      const [user, domain] = alamat.split('@');
      const nama = user.split(/[._\-\d]+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(' ') || user;
      s = { email: alamat, nama, instansi: domain.endsWith('.ac.id') ? domain.split('.').slice(-3)[0].toUpperCase() : '' };
      localStorage.setItem('unifit_settings', JSON.stringify(s));
    }
    const ingat = document.getElementById('ingatSaya').checked;
    localStorage.removeItem('unifit_session');
    sessionStorage.removeItem('unifit_session');
    
    (ingat ? localStorage : sessionStorage).setItem('unifit_session', JSON.stringify({ email: alamat }));
    location.href = 'dashboard.html';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (pass.value.length < 8) { info.textContent = 'Kata sandi minimal 8 karakter.'; return; }
    masuk(email.value.trim().toLowerCase());
  });
  document.getElementById('btnGoogle').addEventListener('click', () => {
    let s = {};
    try { s = JSON.parse(localStorage.getItem('unifit_settings')) || {}; } catch {}
    masuk(s.email || 'mahasiswa.demo@kampus.ac.id');
  });
  document.getElementById('linkLupaSandi').addEventListener('click', (e) => {
    e.preventDefault();
    info.textContent = 'Reset kata sandi belum tersedia di versi demo.';
  });
})();