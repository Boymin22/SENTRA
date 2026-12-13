import { getDB } from "@/lib/cloudflare";
import { normalizeEmail } from "@/lib/email-address";
import { hashPassword, verifyPassword } from "@/lib/password";
import { fail, ok } from "@/server/http/json";

const MAX_ATTEMPTS = 5;

/** POST /api/auth/reset-password — tukar OTP dengan sandi baru. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      otp?: string;
      password?: string;
    };

    const email = normalizeEmail(body?.email);
    const otp = String(body?.otp ?? "").trim();
    const password = String(body?.password ?? "");

    if (!email || !otp || !password) {
      return fail("Email, kode OTP, dan sandi baru wajib diisi.", 400);
    }

    if (!/^\d{6}$/.test(otp)) {
      return fail("Kode OTP harus 6 angka.", 400);
    }

    if (password.length < 6) {
      return fail("Sandi baru minimal 6 karakter.", 400);
    }

    const invalid = fail("Kode OTP tidak valid atau sudah kedaluwarsa.", 400);

    const db = await getDB();
    const user = await db
      .prepare(
        `SELECT u.id, ue.email
           FROM user_emails ue
           JOIN users u ON u.id = ue.user_id
          WHERE ue.email = ? COLLATE NOCASE AND u.aktif = 1
          LIMIT 1`,
      )
      .bind(email)
      .first<{ id: number; email: string }>();

    if (!user) return invalid;

    const record = await db
      .prepare(
        `SELECT id, otp_hash, expires_at, attempts
           FROM password_reset_otps
          WHERE user_id = ? AND used_at IS NULL
          ORDER BY id DESC LIMIT 1`,
      )
      .bind(user.id)
      .first<{
        id: number;
        otp_hash: string;
        expires_at: string;
        attempts: number;
      }>();

    if (!record) return invalid;

    if (new Date(record.expires_at).getTime() < Date.now()) {
      return fail("Kode OTP sudah kedaluwarsa. Minta kode baru.", 400);
    }

    if (record.attempts >= MAX_ATTEMPTS) {
      return fail("Terlalu banyak percobaan. Minta kode OTP baru.", 429);
    }

    const valid = await verifyPassword(otp, record.otp_hash);
    if (!valid) {
      await db
        .prepare(
          "UPDATE password_reset_otps SET attempts = attempts + 1 WHERE id = ?",
        )
        .bind(record.id)
        .run();
      return invalid;
    }

    const passwordHash = await hashPassword(password);

    await db
      .prepare(
        `UPDATE users
            SET password_hash = ?, updated_at = datetime('now')
          WHERE id = ?`,
      )
      .bind(passwordHash, user.id)
      .run();

    await db
      .prepare("UPDATE password_reset_otps SET used_at = ? WHERE id = ?")
      .bind(new Date().toISOString(), record.id)
      .run();

    // Email terbukti bisa menerima OTP.
    await db
      .prepare(
        "UPDATE user_emails SET verified = 1, updated_at = datetime('now') WHERE user_id = ?",
      )
      .bind(user.id)
      .run();

    // Semua sesi lama dicabut setelah sandi berubah.
    await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(user.id).run();
    await db
      .prepare("DELETE FROM password_reset_otps WHERE user_id = ?")
      .bind(user.id)
      .run();

    return ok({ message: "Sandi berhasil diperbarui. Silakan masuk kembali." });
  } catch (error) {
    console.error("[reset-password] gagal:", error);
    return fail("Gagal mengubah sandi.", 500);
  }
}
