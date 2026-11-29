import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDB } from "@/lib/cloudflare";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

/**
 * GET /api/documents/files — daftar semua berkas yang tersimpan di R2,
 * dikelompokkan per dokumen. Dipakai halaman arsip & lampiran.
 */
export async function GET() {
  const store = await cookies();
  const user = await getSessionUser(store.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const db = await getDB();
    const { results } = await db
      .prepare(
        `SELECT id, document_id, jenis, nama_file, content_type, ukuran, created_at
           FROM document_files
          ORDER BY created_at DESC`,
      )
      .all<{
        id: string;
        document_id: string;
        jenis: string;
        nama_file: string;
        content_type: string;
        ukuran: number;
        created_at: string;
      }>();

    const files = (results ?? []).map((row) => ({
      id: row.id,
      documentId: row.document_id,
      jenis: row.jenis,
      namaFile: row.nama_file,
      contentType: row.content_type,
      ukuran: row.ukuran,
      url: `/api/files/${row.id}`,
      createdAt: row.created_at,
    }));

    return NextResponse.json({ ok: true, files });
  } catch (error) {
    console.error("[documents:files] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal memuat daftar berkas." },
      { status: 500 },
    );
  }
}
