import { getDB, getEnv } from "@/lib/cloudflare";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { isValidEmail, normalizeEmail } from "@/lib/email-address";
import { hashPassword } from "@/lib/password";
import { passwordResetEmail } from "@/server/email/templates";
import { fail, ok } from "@/server/http/json";

const OTP_MINUTES = 10;
const RESEND_SECONDS = 60;

function makeOtp() {
  const value = globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
  return String(value % 1_000_000).padStart(6, "0");
}

/**
 * POST /api/auth/forgot-password
 *
 * Selalu memberi jawaban yang sama untuk email terdaftar maupun tidak,
 * supaya endpoint ini tidak bisa dipakai menebak akun.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string };
    const email = normalizeEmail(body?.email);

    if (!isValidEmail(email)) {
      return fail("Alamat email tidak valid.", 400);
    }

    const env = await getEnv();
    if (!isEmailConfigured(env)) {
      return fail(
        "Layanan email belum dikonfigurasi. Isi GAS_EMAIL_URL dan GAS_EMAIL_SECRET.",
        503,
      );
    }

    const db = await getDB();
    const user = await db
      .prepare(
        `SELECT u.id, u.nama, u.username, ue.email
           FROM user_emails ue
           JOIN users u ON u.id = ue.user_id
          WHERE ue.email = ? COLLATE NOCASE AND u.aktif = 1
          LIMIT 1`,
      )
      .bind(email)
      .first<{ id: number; nama: string; username: string; email: string }>();

    const generic = ok({
      message:
        "Jika email terdaftar, kode OTP sudah dikirim. Periksa kotak masuk dan folder spam.",
    });

    if (!user) return generic;

    const latest = await db
      .prepare(
        `SELECT created_at FROM password_reset_otps
          WHERE user_id = ? ORDER BY id DESC LIMIT 1`,
      )
      .bind(user.id)
      .first<{ created_at: string }>();

    if (latest) {
      const elapsed = Date.now() - Date.parse(latest.created_at);
      if (Number.isFinite(elapsed) && elapsed < RESEND_SECONDS * 1000) {
        const wait = Math.max(1, Math.ceil((RESEND_SECONDS * 1000 - elapsed) / 1000));
        return fail(`Tunggu ${wait} detik sebelum meminta kode baru.`, 429, {
          retryAfter: wait,
        });
      }
    }

    const now = new Date();
    const expires = new Date(now.getTime() + OTP_MINUTES * 60_000);
    const otp = makeOtp();
    const otpHash = await hashPassword(otp);

    // Bersihkan OTP lama yang sudah terpakai/kedaluwarsa.
    await db
      .prepare(
        `DELETE FROM password_reset_otps
          WHERE user_id = ? AND (used_at IS NOT NULL OR expires_at < ?)`,
      )
      .bind(user.id, now.toISOString())
      .run();

    await db
      .prepare(
        `INSERT INTO password_reset_otps
           (user_id, otp_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?)`,
      )
      .bind(user.id, otpHash, expires.toISOString(), now.toISOString())
      .run();

    try {
      const sender = await db
        .prepare("SELECT value FROM settings WHERE key = 'email_sender_name'")
        .first<{ value: string }>();

      await sendEmail(env, {
        to: user.email,
        subject: "Kode OTP SENTRA",
        html: passwordResetEmail({
          nama: user.nama,
          otp,
          minutes: OTP_MINUTES,
        }),
        senderName: sender?.value || undefined,
      });
    } catch (error) {
      console.error("[forgot-password] gagal mengirim OTP:", error);
      await db
        .prepare("DELETE FROM password_reset_otps WHERE user_id = ? AND otp_hash = ?")
        .bind(user.id, otpHash)
        .run();
      return fail("Gagal mengirim email OTP. Coba lagi beberapa saat.", 502);
    }

    return generic;
  } catch (error) {
    console.error("[forgot-password] gagal:", error);
    return fail("Gagal memproses permintaan sandi.", 500);
  }
}
