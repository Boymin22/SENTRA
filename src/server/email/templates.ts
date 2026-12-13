import { escapeEmailHtml } from "@/lib/email";

interface EmailShellOptions {
  title: string;
  preheader: string;
  body: string;
}

function shell({ title, preheader, body }: EmailShellOptions) {
  return `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeEmailHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeEmailHtml(preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
            <tr>
              <td style="background:#9c1c22;padding:18px 24px;">
                <p style="margin:0;font-size:18px;font-weight:700;letter-spacing:0.08em;color:#ffffff;">SENTRA</p>
                <p style="margin:4px 0 0;font-size:12px;color:#fecdd3;">Bawaslu Kota Pasuruan</p>
              </td>
            </tr>
            <tr>
              <td style="padding:24px;">
                ${body}
              </td>
            </tr>
            <tr>
              <td style="padding:16px 24px;border-top:1px solid #e2e8f0;background:#f8fafc;">
                <p style="margin:0;font-size:11px;line-height:1.6;color:#64748b;">
                  Email ini dikirim otomatis oleh SENTRA. Jangan membalas pesan ini.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/** Email berisi kode OTP untuk mengatur ulang sandi. */
export function passwordResetEmail({
  nama,
  otp,
  minutes,
}: {
  nama: string;
  otp: string;
  minutes: number;
}) {
  return shell({
    title: "Kode OTP SENTRA",
    preheader: `Kode OTP Anda ${otp}. Berlaku ${minutes} menit.`,
    body: `
      <p style="margin:0 0 12px;font-size:14px;line-height:1.6;">Halo, <strong>${escapeEmailHtml(nama)}</strong>.</p>
      <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">
        Kami menerima permintaan untuk mengatur ulang sandi akun SENTRA Anda.
        Gunakan kode berikut:
      </p>
      <div style="margin:0 0 16px;padding:16px;border-radius:10px;background:#fef2f2;border:1px solid #fecaca;text-align:center;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#9c1c22;">Kode OTP</p>
        <p style="margin:0;font-size:32px;font-weight:700;letter-spacing:0.35em;color:#0f172a;">${escapeEmailHtml(otp)}</p>
      </div>
      <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#334155;">
        Kode berlaku <strong>${minutes} menit</strong> dan hanya bisa dipakai satu kali.
      </p>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">
        Jika Anda tidak meminta perubahan sandi, abaikan email ini. Sandi lama tetap aman.
      </p>
    `,
  });
}

/** Email pemberitahuan arsip/laporan baru. */
export function documentSavedEmail({
  nomor,
  modelLabel,
  pelapor,
  kategori,
  status,
  tanggal,
}: {
  nomor: string;
  modelLabel: string;
  pelapor: string;
  kategori: string;
  status: string;
  tanggal: string;
}) {
  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:7px 0;font-size:12px;color:#64748b;width:38%;">${escapeEmailHtml(label)}</td>
      <td style="padding:7px 0;font-size:12px;color:#0f172a;font-weight:600;">${escapeEmailHtml(value || "-")}</td>
    </tr>`;

  return shell({
    title: "Arsip baru tersimpan",
    preheader: `Laporan ${nomor} telah disimpan ke SENTRA.`,
    body: `
      <p style="margin:0 0 12px;font-size:14px;line-height:1.6;">Ada arsip baru yang tersimpan di SENTRA.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;">
        ${row("Nomor", nomor)}
        ${row("Jenis formulir", modelLabel)}
        ${row("Pelapor / Pemohon", pelapor)}
        ${row("Kategori", kategori)}
        ${row("Status", status)}
        ${row("Tanggal", tanggal)}
      </table>
      <p style="margin:0;font-size:12px;line-height:1.6;color:#64748b;">
        Buka aplikasi SENTRA untuk melihat detail dan mencetak dokumen.
      </p>
    `,
  });
}

/** Email percobaan dari halaman Pengaturan. */
export function testEmail({ nama }: { nama?: string }) {
  return shell({
    title: "Tes notifikasi SENTRA",
    preheader: "Konfigurasi email SENTRA berhasil.",
    body: `
      <p style="margin:0 0 12px;font-size:14px;line-height:1.6;">
        ${nama ? `Halo, <strong>${escapeEmailHtml(nama)}</strong>.` : "Halo."}
      </p>
      <p style="margin:0;font-size:14px;line-height:1.6;color:#334155;">
        Ini adalah email percobaan. Jika Anda menerimanya, berarti pengiriman
        email SENTRA sudah berfungsi.
      </p>
    `,
  });
}
