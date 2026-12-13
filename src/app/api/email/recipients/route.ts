import { getDB } from "@/lib/cloudflare";
import { isValidEmail, normalizeEmail } from "@/lib/email-address";
import { fail, ok } from "@/server/http/json";
import { withAuth } from "@/server/http/with-auth";

interface RecipientRow {
  id: number;
  nama: string;
  email: string;
  aktif: number;
}

const MAX_RECIPIENTS = 100;

function mapRecipient(row: RecipientRow) {
  return {
    id: row.id,
    nama: row.nama,
    email: row.email,
    aktif: Boolean(row.aktif),
  };
}

/** GET /api/email/recipients — daftar penerima notifikasi. */
export const GET = withAuth(async (_request, _context, _auth) => {
  try {
    const db = await getDB();
    const { results } = await db
      .prepare(
        `SELECT id, nama, email, aktif FROM email_recipients
          ORDER BY aktif DESC, nama COLLATE NOCASE, email`,
      )
      .all<RecipientRow>();

    return ok({ recipients: (results ?? []).map(mapRecipient) });
  } catch (error) {
    console.error("[email-recipients:GET] gagal:", error);
    return fail("Gagal memuat daftar penerima email.", 500);
  }
});

/** POST /api/email/recipients — tambah atau aktifkan kembali penerima. */
export const POST = withAuth(async (request, _context, _auth) => {
  try {
    const body = (await request.json()) as { nama?: string; email?: string };
    const nama = String(body?.nama ?? "").trim();
    const email = normalizeEmail(body?.email);

    if (!isValidEmail(email)) {
      return fail("Alamat email tidak valid.", 400);
    }

    if (nama.length > 120) {
      return fail("Nama penerima terlalu panjang.", 400);
    }

    const db = await getDB();
    const existing = await db
      .prepare(
        "SELECT id FROM email_recipients WHERE email = ? COLLATE NOCASE",
      )
      .bind(email)
      .first<{ id: number }>();

    if (!existing) {
      const count = await db
        .prepare("SELECT COUNT(*) AS total FROM email_recipients")
        .first<{ total: number }>();

      if (Number(count?.total ?? 0) >= MAX_RECIPIENTS) {
        return fail(`Daftar penerima dibatasi ${MAX_RECIPIENTS} alamat.`, 400);
      }
    }

    await db
      .prepare(
        `INSERT INTO email_recipients (nama, email, aktif)
         VALUES (?, ?, 1)
         ON CONFLICT (email) DO UPDATE SET
           nama = excluded.nama,
           aktif = 1`,
      )
      .bind(nama, email)
      .run();

    const row = await db
      .prepare(
        "SELECT id, nama, email, aktif FROM email_recipients WHERE email = ? COLLATE NOCASE",
      )
      .bind(email)
      .first<RecipientRow>();

    return ok({ recipient: row ? mapRecipient(row) : null });
  } catch (error) {
    console.error("[email-recipients:POST] gagal:", error);
    return fail("Gagal menambah penerima email.", 500);
  }
});

/** PATCH /api/email/recipients — ubah nama atau status aktif. */
export const PATCH = withAuth(async (request, _context, _auth) => {
  try {
    const body = (await request.json()) as {
      id?: number;
      nama?: string;
      aktif?: boolean;
    };

    const id = Number(body?.id);
    if (!Number.isInteger(id) || id <= 0) {
      return fail("ID penerima tidak valid.", 400);
    }

    const db = await getDB();
    const current = await db
      .prepare("SELECT id, nama, email, aktif FROM email_recipients WHERE id = ?")
      .bind(id)
      .first<RecipientRow>();

    if (!current) return fail("Penerima tidak ditemukan.", 404);

    const nama =
      body.nama === undefined ? current.nama : String(body.nama).trim();
    const aktif =
      body.aktif === undefined ? Boolean(current.aktif) : Boolean(body.aktif);

    if (nama.length > 120) {
      return fail("Nama penerima terlalu panjang.", 400);
    }

    await db
      .prepare("UPDATE email_recipients SET nama = ?, aktif = ? WHERE id = ?")
      .bind(nama, aktif ? 1 : 0, id)
      .run();

    return ok({
      recipient: mapRecipient({
        id,
        nama,
        email: current.email,
        aktif: aktif ? 1 : 0,
      }),
    });
  } catch (error) {
    console.error("[email-recipients:PATCH] gagal:", error);
    return fail("Gagal memperbarui penerima email.", 500);
  }
});

/** DELETE /api/email/recipients?id= — hapus penerima dari daftar. */
export const DELETE = withAuth(async (request, _context, _auth) => {
  try {
    const id = Number(new URL(request.url).searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return fail("ID penerima tidak valid.", 400);
    }

    const db = await getDB();
    await db.prepare("DELETE FROM email_recipients WHERE id = ?").bind(id).run();

    return ok({ id });
  } catch (error) {
    console.error("[email-recipients:DELETE] gagal:", error);
    return fail("Gagal menghapus penerima email.", 500);
  }
});
