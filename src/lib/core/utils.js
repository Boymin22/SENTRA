/**
 * Helper kecil yang dipakai lintas modul SENTRA.
 *
 * Modul ini sengaja tidak menyentuh state aplikasi. Fungsinya murni
 * escape string, render nilai bertitik, dan toast singkat.
 */

/** Escape teks untuk disisipkan ke HTML. */
export function esc(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Tampilkan nilai; jika kosong, tampilkan fallback bertitik. */
export function v(val, fallback) {
  const s = (val == null ? "" : String(val)).trim();
  if (!s) return esc(fallback);
  return `<span class="hl">${esc(s)}</span>`;
}

/** Tampilkan toast singkat di pojok aplikasi. */
export function showToast(msg) {
  const toast = document.getElementById("toastNotification");
  document.getElementById("toastMessageText").innerText = msg;
  toast.classList.remove("hidden");
  clearTimeout(window._t);
  window._t = setTimeout(() => toast.classList.add("hidden"), 3500);
}
