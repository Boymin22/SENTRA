import { getDB } from "@/lib/cloudflare";
import { hashPassword } from "@/lib/password";
import { hashToken } from "@/lib/session";
import { fail, ok } from "@/server/http/json";

/**
 * POST /api/auth/reset-password
 *
 * Memperbarui username dan/atau sandi berdasarkan token pemulihan yang
 * diterbitkan setelah verifikasi akun Google pemilik website.
 * Tidak ada jalur OTP email.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      token?: string;
      username?: string;
      newUsername?: string;
      password?: string;
    } | null;

    const token = String(body?.token ?? "").trim();
    const username = String(body?.username ?? "").trim();
    const hasNewUsernameField =
      body?.newUsername !== undefined && body?.newUsername !== null;
    const newUsername = String(body?.newUsername ?? "").trim();
    const hasPasswordField =
      body?.password !== undefined && body?.password !== null;
    const password = String(body?.password ?? "");

    if (!token || !username) {
      return fail("Token pemulihan dan username wajib diisi.", 400);
    }

    if (hasNewUsernameField && !newUsername) {
      return fail("Username baru wajib diisi.", 400);
    }

    if (newUsername.length > 100) {
      return fail("Username baru maksimal 100 karakter.", 400);
    }

    if (hasPasswordField && password.length > 0 && password.length < 6) {
      return fail("Sandi baru minimal 6 karakter.", 400);
    }

    const tokenHash = await hashToken(token);
    const db = await getDB();

    const recovery = await db
      .prepare(
        `SELECT token_hash, email, expires_at, used_at
           FROM recovery_tokens
          WHERE token_hash = ?
          LIMIT 1`,
      )
      .bind(tokenHash)
      .first<{
        token_hash: string;
        email: string;
        expires_at: string;
        used_at: string | null;
      }>();

    const invalid = fail(
      "Sesi pemulihan tidak valid atau sudah kedaluwarsa. Verifikasi ulang akun Google.",
      400,
    );

    if (!recovery || recovery.used_at) return invalid;

    if (new Date(recovery.expires_at).getTime() < Date.now()) {
      await db
        .prepare("DELETE FROM recovery_tokens WHERE token_hash = ?")
        .bind(tokenHash)
        .run();
      return fail(
        "Sesi pemulihan sudah kedaluwarsa. Verifikasi ulang akun Google.",
        400,
      );
    }

    const user = await db
      .prepare(
        `SELECT id, username
           FROM users
          WHERE username = ? COLLATE NOCASE AND aktif = 1
          LIMIT 1`,
      )
      .bind(username)
      .first<{ id: number; username: string }>();

    if (!user) {
      return fail("Akun petugas yang akan diubah tidak ditemukan.", 404);
    }

    const usernameChanged =
      hasNewUsernameField && newUsername !== user.username;
    const passwordChanged = hasPasswordField && password.length > 0;

    if (!usernameChanged && !passwordChanged) {
      return fail(
        "Tidak ada perubahan. Isi username baru atau sandi baru.",
        400,
      );
    }

    if (usernameChanged) {
      const bentrok = await db
        .prepare(
          "SELECT id FROM users WHERE username = ? COLLATE NOCASE AND id <> ?",
        )
        .bind(newUsername, user.id)
        .first<{ id: number }>();

      if (bentrok) {
        return fail("Username itu sudah dipakai akun lain.", 409);
      }
    }

    const updates: string[] = [];
    const params: unknown[] = [];

    if (usernameChanged) {
      updates.push("username = ?");
      params.push(newUsername);
    }

    if (passwordChanged) {
      const passwordHash = await hashPassword(password);
      updates.push("password_hash = ?");
      params.push(passwordHash);
    }

    updates.push("updated_at = datetime('now')");

    await db
      .prepare(`UPDATE users SET ${updates.join(", ")} WHERE id = ?`)
      .bind(...params, user.id)
      .run();

    await db
      .prepare("UPDATE recovery_tokens SET used_at = ? WHERE token_hash = ?")
      .bind(new Date().toISOString(), tokenHash)
      .run();

    // Semua sesi lama dicabut setelah kredensial berubah.
    await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id).run();

    return ok({
      message: "Akun berhasil diperbarui. Silakan masuk kembali.",
      username: usernameChanged ? newUsername : user.username,
      usernameChanged,
      passwordChanged,
    });
  } catch (error) {
    console.error("[reset-password] gagal:", error);
    return fail("Gagal mengubah akun.", 500);
  }
}
