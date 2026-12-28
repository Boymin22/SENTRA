import { fail } from "@/server/http/json";
import { withAuth } from "@/server/http/with-auth";

/**
 * Perubahan kredensial langsung dinonaktifkan.
 *
 * Sesuai kebijakan keamanan, penggantian sandi hanya boleh dilakukan setelah
 * verifikasi akun Google pemilik website melalui /api/auth/google-recovery.
 */
export const POST = withAuth(async (_request, _context, _auth) => {
  return fail(
    "Perubahan sandi langsung dinonaktifkan. Gunakan verifikasi akun Google pemilik website.",
    403,
  );
});
