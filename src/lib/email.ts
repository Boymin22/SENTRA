import type { CloudflareEnv } from "./cloudflare";

/** Bagian environment yang dibutuhkan helper email. */
export type EmailEnv = Pick<
  CloudflareEnv,
  "GAS_EMAIL_URL" | "GAS_EMAIL_SECRET"
>;

export interface SendEmailInput {
  /** Satu alamat email, atau beberapa alamat dipisahkan koma. */
  to: string;
  subject: string;
  html: string;
  senderName?: string;
}

export interface SendEmailResult {
  ok?: boolean;
  message?: string;
  [key: string]: unknown;
}

export const DEFAULT_EMAIL_SENDER = "SENTRA Bawaslu Kota Pasuruan";

function readEmailEnv(env: EmailEnv) {
  return {
    url: String(env.GAS_EMAIL_URL || process.env.GAS_EMAIL_URL || "").trim(),
    secret: String(
      env.GAS_EMAIL_SECRET || process.env.GAS_EMAIL_SECRET || "",
    ).trim(),
  };
}

/** True bila URL & token Google Apps Script sudah tersedia. */
export function isEmailConfigured(env: EmailEnv): boolean {
  const { url, secret } = readEmailEnv(env);
  return Boolean(url && secret);
}

/**
 * Kirim email lewat Web App Google Apps Script (GAS).
 *
 * `env` berisi `GAS_EMAIL_URL` dan `GAS_EMAIL_SECRET`. Di Cloudflare
 * keduanya diisi lewat secret/vars; saat `next dev` bisa lewat `.env`
 * atau `.dev.vars`.
 */
export async function sendEmail(
  env: EmailEnv,
  { to, subject, html, senderName }: SendEmailInput,
): Promise<SendEmailResult> {
  const { url, secret } = readEmailEnv(env);

  if (!url || !secret) {
    throw new Error(
      "Email belum dikonfigurasi. Isi GAS_EMAIL_URL dan GAS_EMAIL_SECRET.",
    );
  }

  if (!to.trim() || !subject.trim()) {
    throw new Error("Alamat tujuan dan subjek email wajib diisi.");
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      token: secret,
      to,
      subject,
      html,
      senderName: senderName || DEFAULT_EMAIL_SENDER,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  const data = (await response.json().catch(() => null)) as
    | SendEmailResult
    | null;

  if (!response.ok) {
    throw new Error(
      data?.message || `Layanan email menolak permintaan (${response.status}).`,
    );
  }

  if (data && data.ok === false) {
    throw new Error(data.message || "Layanan email menolak permintaan.");
  }

  return data ?? { ok: true };
}

/** Escape nilai dinamis sebelum dimasukkan ke badan HTML email. */
export function escapeEmailHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
