import { getDB, getEnv } from "@/lib/cloudflare";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { testEmail } from "@/server/email/templates";
import { fail, ok } from "@/server/http/json";
import { withAuth } from "@/server/http/with-auth";

/** POST /api/email/test — kirim email percobaan ke semua penerima aktif. */
export const POST = withAuth(async (_request, _context, _auth) => {
  try {
    const env = await getEnv();
    if (!isEmailConfigured(env)) {
      return fail(
        "Email belum dikonfigurasi. Isi GAS_EMAIL_URL dan GAS_EMAIL_SECRET.",
        503,
      );
    }

    const db = await getDB();

    const sender = await db
      .prepare("SELECT value FROM settings WHERE key = 'email_sender_name'")
      .first<{ value: string }>();

    const { results } = await db
      .prepare(
        `SELECT nama, email FROM email_recipients
          WHERE aktif = 1 ORDER BY id`,
      )
      .all<{ nama: string; email: string }>();

    const targets = results ?? [];
    if (targets.length === 0) {
      return fail("Belum ada penerima email aktif.", 400);
    }

    let sent = 0;
    const failures: string[] = [];

    for (const target of targets) {
      try {
        await sendEmail(env, {
          to: target.email,
          subject: "Tes notifikasi SENTRA",
          html: testEmail({ nama: target.nama }),
          senderName: sender?.value || undefined,
        });
        sent += 1;
      } catch (error) {
        console.error("[email:test] gagal ke", target.email, error);
        failures.push(target.email);
      }
    }

    if (sent === 0) {
      return fail("Email percobaan gagal dikirim. Periksa konfigurasi GAS.", 502);
    }

    return ok({ sent, failed: failures });
  } catch (error) {
    console.error("[email:test] gagal:", error);
    return fail("Gagal mengirim email percobaan.", 500);
  }
});
