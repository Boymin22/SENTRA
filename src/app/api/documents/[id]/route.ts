import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBucket, getDB } from "@/lib/cloudflare";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

type RouteContext = { params: Promise<{ id: string }> };

async function requireUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return getSessionUser(token);
}

/** PATCH /api/documents/[id] — perbarui isi dokumen. */
export async function PATCH(request: Request, context: RouteContext) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      category?: string;
      model?: string;
      modelLabel?: string;
      nomor?: string;
      pelapor?: string;
      penerima?: string;
      tanggal?: string;
      status?: string;
      data?: unknown;
      snapshotHtml?: string | null;
    };

    const db = await getDB();
    const existing = await db
      .prepare("SELECT id FROM documents WHERE id = ?")
      .bind(id)
      .first<{ id: string }>();

    if (!existing) {
      return NextResponse.json(
        { ok: false, message: "Dokumen tidak ditemukan." },
        { status: 404 },
      );
    }

    const status = ["DRAF", "PROSES", "SELESAI"].includes(body.status ?? "")
      ? body.status
      : undefined;

    await db
      .prepare(
        `UPDATE documents SET
           kategori      = COALESCE(?, kategori),
           model         = COALESCE(?, model),
           model_label   = COALESCE(?, model_label),
           nomor         = COALESCE(?, nomor),
           pelapor       = COALESCE(?, pelapor),
           penerima      = COALESCE(?, penerima),
           tanggal       = COALESCE(?, tanggal),
           status        = COALESCE(?, status),
           data_json     = COALESCE(?, data_json),
           snapshot_html = COALESCE(?, snapshot_html),
           updated_at    = datetime('now')
         WHERE id = ?`,
      )
      .bind(
        body.category ?? null,
        body.model ?? null,
        body.modelLabel ?? null,
        body.nomor ?? null,
        body.pelapor ?? null,
        body.penerima ?? null,
        body.tanggal ?? null,
        status ?? null,
        body.data !== undefined ? JSON.stringify(body.data) : null,
        body.snapshotHtml ?? null,
        id,
      )
      .run();

    const saved = await db
      .prepare("SELECT * FROM documents WHERE id = ?")
      .bind(id)
      .first();

    return NextResponse.json({ ok: true, document: saved });
  } catch (error) {
    console.error("[documents:PATCH] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal memperbarui dokumen." },
      { status: 500 },
    );
  }
}

/** DELETE /api/documents/[id] — hapus dokumen beserta berkas R2-nya. */
export async function DELETE(_request: Request, context: RouteContext) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const db = await getDB();

    // Kumpulkan kunci R2 milik dokumen ini sebelum barisnya dihapus.
    const { results: files } = await db
      .prepare("SELECT r2_key FROM document_files WHERE document_id = ?")
      .bind(id)
      .all<{ r2_key: string }>();

    const keys = (files ?? []).map((f) => f.r2_key);
    if (keys.length > 0) {
      const bucket = await getBucket();
      await bucket.delete(keys);
    }

    await db.prepare("DELETE FROM documents WHERE id = ?").bind(id).run();

    return NextResponse.json({ ok: true, deleted: id, filesDeleted: keys.length });
  } catch (error) {
    console.error("[documents:DELETE] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal menghapus dokumen." },
      { status: 500 },
    );
  }
}
