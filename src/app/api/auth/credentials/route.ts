import { getDB } from "@/lib/cloudflare";
import { hashPassword, verifyPassword } from "@/lib/password";
import { hashToken } from "@/lib/session";
import { fail, ok } from "@/server/http/json";
import { withAuth } from "@/server/http/with-auth";

/**
 * Ganti username & password petugas yang sedang login.
 *
 * Endpoint ini:
 *  - wajib sesi aktif (hanya petugas yang sudah login yang boleh mengganti),
 *  - memverifikasi password LAMA sebelum mengizinkan perubahan,
 *  - menyimpan hash PBKDF2 baru ke tabel `users`,
 *  - menghapus semua sesi lain milik user tersebut.
 */
export const POST = withAuth(async (request, _context, auth) => {
  try {
    const body = (await request.json()) as {
      username?: string;
      passwordLama?: string;
      passwordBaru?: string;
    };

    const username = (body.username ?? "").trim();
    const passwordLama = body.passwordLama ?? "";
    const passwordBaru = body.passwordBaru ?? "";

    if (!username || !passwordLama || !passwordBaru) {
      return fail(
        "Username, password lama, dan password baru wajib diisi.",
        400,
      );
    }

    if (passwordBaru.length < 6) {
      return fail("Password baru minimal 6 karakter.", 400);
    }

    const db = await getDB();

    const user = await db
      .prepare("SELECT id, username, password_hash FROM users WHERE id = ?")
      .bind(auth.user.id)
      .first<{ id: number; username: string; password_hash: string }>();

    if (!user) {
      return fail("Akun tidak ditemukan.", 404);
    }

    // Password lama wajib benar — mencegah orang yang menemukan komputer
    // dalam keadaan login mengganti kredensial tanpa tahu password aslinya.
    const valid = await verifyPassword(passwordLama, user.password_hash);
    if (!valid) {
      return fail("Password lama tidak sesuai.", 401);
    }

    // Username baru tidak boleh dipakai akun lain.
    if (username !== user.username) {
      const bentrok = await db
        .prepare("SELECT id FROM users WHERE username = ? AND id <> ?")
        .bind(username, user.id)
        .first<{ id: number }>();

      if (bentrok) {
        return fail("Username itu sudah dipakai akun lain.", 409);
      }
    }

    const hashBaru = await hashPassword(passwordBaru);

    await db
      .prepare(
        `UPDATE users
            SET username = ?, password_hash = ?, updated_at = datetime('now')
          WHERE id = ?`,
      )
      .bind(username, hashBaru, user.id)
      .run();

    // Sesi ini sendiri dipertahankan; sesi lain dicabut.
    if (auth.token) {
      const tokenHash = await hashToken(auth.token);
      await db
        .prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?")
        .bind(user.id, tokenHash)
        .run();
    }

    return ok({
      message: "Username dan password berhasil diperbarui.",
      user: { id: user.id, username },
    });
  } catch (error) {
    console.error("[credentials] gagal:", error);
    return fail("Gagal menyimpan kredensial baru.", 500);
  }
});
