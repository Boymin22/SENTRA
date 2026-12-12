import { getDB } from "@/lib/cloudflare";
import { fail, ok } from "@/server/http/json";
import { withAuth } from "@/server/http/with-auth";

/** GET /api/staff-signers — daftar nama pegawai penerima laporan (aktif). */
export const GET = withAuth(async (_request, _context, _auth) => {
  try {
    const db = await getDB();
    const { results } = await db
      .prepare(
        `SELECT id, nama, jabatan FROM staff_signers
         WHERE aktif = 1 ORDER BY nama COLLATE NOCASE`,
      )
      .all<{ id: number; nama: string; jabatan: string }>();

    return ok({ signers: results ?? [] });
  } catch (error) {
    console.error("[staff-signers:GET] gagal:", error);
    return fail("Gagal memuat daftar pegawai.", 500);
  }
});

/** POST /api/staff-signers — tambah nama pegawai baru (abaikan bila sudah ada). */
export const POST = withAuth(async (request, _context, _auth) => {
  try {
    const body = (await request.json()) as { nama?: string; jabatan?: string };
    const nama = String(body?.nama ?? "").trim();
    const jabatan = String(body?.jabatan ?? "").trim();

    if (!nama) {
      return fail("Nama pegawai tidak boleh kosong.", 400);
    }
    if (nama.length > 120) {
      return fail("Nama pegawai terlalu panjang.", 400);
    }

    const db = await getDB();
    await db
      .prepare(
        `INSERT INTO staff_signers (nama, jabatan, aktif)
         VALUES (?, ?, 1)
         ON CONFLICT (nama) DO UPDATE SET aktif = 1, jabatan = excluded.jabatan`,
      )
      .bind(nama, jabatan)
      .run();

    return ok({ nama });
  } catch (error) {
    console.error("[staff-signers:POST] gagal:", error);
    return fail("Gagal menambah pegawai.", 500);
  }
});

/** DELETE /api/staff-signers?nama=... — tandai pegawai tidak aktif. */
export const DELETE = withAuth(async (request, _context, _auth) => {
  try {
    const nama = new URL(request.url).searchParams.get("nama")?.trim() ?? "";
    if (!nama) {
      return fail("Nama pegawai tidak diketahui.", 400);
    }

    const db = await getDB();
    await db
      .prepare("UPDATE staff_signers SET aktif = 0 WHERE nama = ?")
      .bind(nama)
      .run();

    return ok({ nama });
  } catch (error) {
    console.error("[staff-signers:DELETE] gagal:", error);
    return fail("Gagal menghapus pegawai.", 500);
  }
});
