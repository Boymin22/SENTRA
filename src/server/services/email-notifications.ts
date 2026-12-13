import { getDB, getEnv } from "@/lib/cloudflare";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { documentSavedEmail } from "@/server/email/templates";

export interface DocumentNotificationInput {
  nomor: string;
  modelLabel: string;
  pelapor: string;
  kategori: string;
  status: string;
  tanggal: string;
}

async function readSetting(key: string, fallback = "") {
  const db = await getDB();
  const row = await db
    .prepare("SELECT value FROM settings WHERE key = ?")
    .bind(key)
    .first<{ value: string }>();
  return row?.value || fallback;
}

/**
 * Kirim notifikasi email saat arsip baru disimpan.
 *
 * - Bila email belum dikonfigurasi, fungsi langsung berhenti tanpa error.
 * - Bila `email_notify_documents` bernilai "0", notifikasi dilewati.
 * - Setiap penerima dikirimi email terpisah agar alamat lain tidak terekspos.
 */
export async function notifyDocumentSaved(
  document: DocumentNotificationInput,
): Promise<{ sent: number; skipped: string | null }> {
  try {
    const env = await getEnv();
    if (!isEmailConfigured(env)) {
      return { sent: 0, skipped: "unconfigured" };
    }

    const enabled = await readSetting("email_notify_documents", "1");
    if (enabled === "0") {
      return { sent: 0, skipped: "disabled" };
    }

    const db = await getDB();
    const { results } = await db
      .prepare(
        `SELECT nama, email FROM email_recipients
          WHERE aktif = 1 ORDER BY id`,
      )
      .all<{ nama: string; email: string }>();

    const recipients = results ?? [];
    if (recipients.length === 0) {
      return { sent: 0, skipped: "no-recipients" };
    }

    const senderName = await readSetting(
      "email_sender_name",
      "SENTRA Bawaslu Kota Pasuruan",
    );

    const html = documentSavedEmail(document);
    const subject = `Arsip baru: ${document.nomor} — ${document.modelLabel}`.replace(
      /[\r\n]+/g,
      " ",
    );

    let sent = 0;
    for (const recipient of recipients) {
      try {
        await sendEmail(env, {
          to: recipient.email,
          subject,
          html,
          senderName,
        });
        sent += 1;
      } catch (error) {
        console.error(
          "[email-notify] gagal mengirim ke",
          recipient.email,
          error,
        );
      }
    }

    return { sent, skipped: null };
  } catch (error) {
    console.error("[email-notify] gagal:", error);
    return { sent: 0, skipped: "error" };
  }
}
