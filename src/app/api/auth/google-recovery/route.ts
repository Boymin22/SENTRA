import { getDB } from "@/lib/cloudflare";
import {
  GoogleAuthError,
  getRecoveryConfig,
  verifyGoogleIdToken,
} from "@/lib/google-auth";
import { hashToken } from "@/lib/session";
import { fail, ok } from "@/server/http/json";

const RECOVERY_MINUTES = 15;

function randomToken(): string {
  let binary = "";
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * POST /api/auth/google-recovery
 *
 * Memverifikasi ID token Google lalu menerbitkan token pemulihan singkat.
 * Hanya email pemilik website (default: bawasluppps04@gmail.com) yang lolos.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      credential?: string;
    } | null;
    const credential = String(body?.credential ?? "").trim();

    if (!credential) {
      return fail("Token akun Google wajib dikirim.", 400);
    }

    const { clientId, allowedEmail } = await getRecoveryConfig();
    if (!clientId) {
      return fail(
        "Login Google belum dikonfigurasi. Isi secret GOOGLE_CLIENT_ID di Cloudflare.",
        503,
      );
    }

    let googleUser: { email: string; name?: string };
    try {
      googleUser = await verifyGoogleIdToken(
        credential,
        clientId,
        allowedEmail,
      );
    } catch (error) {
      if (error instanceof GoogleAuthError) {
        return fail(error.message, error.status);
      }
      throw error;
    }

    const token = randomToken();
    const tokenHash = await hashToken(token);
    const now = new Date();
    const expires = new Date(now.getTime() + RECOVERY_MINUTES * 60_000);
    const db = await getDB();

    // Bersihkan token yang sudah tidak berguna.
    await db
      .prepare(
        `DELETE FROM recovery_tokens
          WHERE used_at IS NOT NULL OR expires_at < ?`,
      )
      .bind(now.toISOString())
      .run();

    await db
      .prepare(
        `INSERT INTO recovery_tokens (token_hash, email, expires_at, created_at)
         VALUES (?, ?, ?, ?)`,
      )
      .bind(tokenHash, googleUser.email, expires.toISOString(), now.toISOString())
      .run();

    return ok({
      token,
      email: googleUser.email,
      expiresAt: expires.toISOString(),
      message: "Akun Google terverifikasi. Silakan masukkan sandi baru.",
    });
  } catch (error) {
    console.error("[google-recovery] gagal:", error);
    return fail("Gagal memverifikasi akun Google.", 500);
  }
}
