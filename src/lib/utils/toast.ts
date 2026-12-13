/** Tampilkan toast singkat di pojok aplikasi (elemen disediakan AppShell). */
export function showToast(message: string) {
  const toast = document.getElementById("toastNotification");
  const text = document.getElementById("toastMessageText");
  if (!toast || !text) return;

  text.innerText = message;
  toast.classList.remove("hidden");
  const timer = Number(
    (window as Window & { _sentraToastTimer?: number })._sentraToastTimer || 0,
  );
  if (timer) window.clearTimeout(timer);
  (window as Window & { _sentraToastTimer?: number })._sentraToastTimer =
    window.setTimeout(() => toast.classList.add("hidden"), 3500);
}
