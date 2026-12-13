import { getDB } from "@/lib/cloudflare";
import { isValidEmail, normalizeEmail } from "@/lib/email-address";
import { hashPassword, verifyPassword } from "@/lib/password";
import { hashToken } from "@/lib/session";
import { fail, ok } from "@/server/http/json";
import { withAuth } from "@/server/http/with-auth";

/**
 * Ganti username, email, & password petugas yang sedang login.
 *
 * Endpoint ini:
 *  - wajib sesi aktif (hanya petugas yang sudah login yang boleh mengganti),
 *  - memverifikasi password LAMA sebelum mengizinkan perubahan,
 *  - menyimpan hash PBKDF2 baru ke tabel `users`,
 *  - menyimpan email login/OTP ke tabel `user_emails`,
 *  - menghapus semua sesi lain milik user tersebut.
 */
export const POST = withAuth(async (request, _context, auth) => {
  try {
    const body = (await request.json()) as {
      username?: string;
      email?: string;
      passwordLama?: string;
      passwordBaru?: string;
    };

    const username = (body.username ?? "").trim();
    const email = normalizeEmail(body.email);
    const hasEmailField = body.email !== undefined;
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

    if (hasEmailField && email && !isValidEmail(email)) {
      return fail("Alamat email tidak valid.", 400);
    }

    const db = await getDB();

    const user = await db
      .prepare(
        `SELECT u.id, u.username, u.password_hash, ue.email
           FROM users u
           LEFT JOIN user_emails ue ON ue.user_id = u.id
          WHERE u.id = ?`,
      )
      .bind(auth.user.id)
      .first<{
        id: number;
        username: string;
        password_hash: string;
        email: string | null;
      }>();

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

    // Email baru tidak boleh dipakai akun lain.
    if (hasEmailField && email) {
      const bentrokEmail = await db
        .prepare(
          "SELECT user_id FROM user_emails WHERE email = ? COLLATE NOCASE AND user_id <> ?",
        )
        .bind(email, user.id)
        .first<{ user_id: number }>();

      if (bentrokEmail) {
        return fail("Email itu sudah dipakai akun lain.", 409);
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

    if (hasEmailField) {
      if (email) {
        await db
          .prepare(
            `INSERT INTO user_emails (user_id, email, verified, updated_at)
             VALUES (?, ?, 0, datetime('now'))
             ON CONFLICT (user_id) DO UPDATE SET
               email = excluded.email,
               verified = CASE
                 WHEN user_emails.email = excluded.email THEN user_emails.verified
                 ELSE 0
               END,
               updated_at = datetime('now')`,
          )
          .bind(user.id, email)
          .run();
      } else {
        await db
          .prepare("DELETE FROM user_emails WHERE user_id = ?")
          .bind(user.id)
          .run();
      }
    }

    const finalEmail = hasEmailField ? email : user.email ?? "";

    // Sesi ini sendiri dipertahankan; sesi lain dicabut.
    if (auth.token) {
      const tokenHash = await hashToken(auth.token);
      await db
        .prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?")
        .bind(user.id, tokenHash)
        .run();
    }

    return ok({
      message: "Username, email, dan password berhasil diperbarui.",
      user: { id: user.id, username, email: finalEmail },
    });
  } catch (error) {
    console.error("[credentials] gagal:", error);
    return fail("Gagal menyimpan kredensial baru.", 500);
  }
});
