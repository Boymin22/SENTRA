const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Rapikan alamat email: trim + huruf kecil. */
export function normalizeEmail(value: unknown): string {
  return String(value ?? "").trim().toLowerCase();
}

/** Validasi sederhana yang cukup untuk alamat surel biasa. */
export function isValidEmail(value: string): boolean {
  return value.length > 0 && value.length <= 254 && EMAIL_RE.test(value);
}
