/**
 * Pembangkit & pemeriksa hash password.
 *
 * Memakai PBKDF2-SHA256 dari Web Crypto API supaya berjalan identik di:
 *  - Node.js (proses build / seed)
 *  - Cloudflare Workers (runtime produksi)
 *
 * Format hasil: pbkdf2$<iterations>$<salt_base64>$<hash_base64>
 */

const ITERATIONS = 100_000;
const KEY_LENGTH = 32; // byte
const SUBTLE = globalThis.crypto.subtle;

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> {
  const passwordKey = await SUBTLE.importKey(
    'raw',
    new TextEncoder().encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits'],
  );

  const bits = await SUBTLE.deriveBits(
    { name: 'PBKDF2', salt: salt as unknown as BufferSource, iterations, hash: 'SHA-256' },
    passwordKey,
    KEY_LENGTH * 8,
  );

  return new Uint8Array(bits);
}

/** Membuat hash password baru. */
export async function hashPassword(password: string): Promise<string> {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const hash = await deriveKey(password, salt, ITERATIONS);
  return `pbkdf2$${ITERATIONS}$${toBase64(salt)}$${toBase64(hash)}`;
}

/** Membandingkan password dengan hash tersimpan (timing-safe). */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  try {
    const parts = stored.split('$');
    if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;

    const iterations = Number.parseInt(parts[1], 10);
    if (!Number.isFinite(iterations) || iterations <= 0) return false;

    const salt = fromBase64(parts[2]);
    const expected = fromBase64(parts[3]);
    const actual = await deriveKey(password, salt, iterations);

    if (actual.length !== expected.length) return false;

    // Perbandingan constant-time sederhana
    let diff = 0;
    for (let i = 0; i < actual.length; i += 1) {
      diff |= actual[i] ^ expected[i];
    }
    return diff === 0;
  } catch {
    return false;
  }
}
