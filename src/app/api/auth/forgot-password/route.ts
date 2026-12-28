import { fail } from "@/server/http/json";

/**
 * Jalur OTP email dinonaktifkan.
 *
 * Penggantian sandi hanya boleh dilakukan setelah verifikasi akun Google
 * pemilik website melalui /api/auth/google-recovery.
 */
export async function POST() {
  return fail(
    "Reset sandi melalui OTP email sudah dinonaktifkan. Gunakan Pemulihan Sandi dengan akun Google pemilik website.",
    403,
  );
}
