// Sinkronisasi angka badge Notifikasi di topbar semua halaman
document.addEventListener('DOMContentLoaded', () => {
  const savedUnread = localStorage.getItem('unifit_unread_count');
  if (savedUnread !== null) {
    document
      .querySelectorAll('header a[href="notifikasi.html"] span:last-child, #notifBadgeCount')
      .forEach((badge) => {
        badge.textContent = savedUnread;
      });
  }
});
