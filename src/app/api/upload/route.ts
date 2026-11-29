import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBucket, getDB } from "@/lib/cloudflare";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

/** POST /api/upload — unggah berkas bukti ke R2, metadata ke D1. */
export async function POST(request: Request) {
  const store = await cookies();
  const user = await getSessionUser(store.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    const documentId = (form.get("documentId") as string | null)?.trim();
    const jenisRaw = (form.get("jenis") as string | null) ?? "bukti";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, message: "Berkas tidak ditemukan." },
        { status: 400 },
      );
    }
    if (!documentId) {
      return NextResponse.json(
        { ok: false, message: "documentId wajib diisi." },
        { status: 400 },
      );
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { ok: false, message: "Ukuran berkas maksimal 10 MB." },
        { status: 413 },
      );
    }
    if (file.type && !ALLOWED.has(file.type)) {
      return NextResponse.json(
        { ok: false, message: `Tipe berkas tidak didukung: ${file.type}` },
        { status: 415 },
      );
    }

    const jenis = ["bukti", "video", "dokumen", "stempel"].includes(jenisRaw)
      ? jenisRaw
      : "bukti";

    const db = await getDB();
    const doc = await db
      .prepare("SELECT id FROM documents WHERE id = ?")
      .bind(documentId)
      .first<{ id: string }>();

    if (!doc) {
      return NextResponse.json(
        { ok: false, message: "Dokumen tidak ditemukan. Simpan dokumen dulu." },
        { status: 404 },
      );
    }

    const bucket = await getBucket();
    const safeName = file.name.replace(/[^\w.\-]+/g, "_").slice(-80);
    const id = `file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const r2Key = `${documentId}/${id}-${safeName}`;

    const buffer = await file.arrayBuffer();
    await bucket.put(r2Key, buffer, {
      httpMetadata: {
        contentType: file.type || "application/octet-stream",
      },
      customMetadata: {
        originalName: file.name,
        uploadedBy: String(user.id),
      },
    });

    await db
      .prepare(
        `INSERT INTO document_files
           (id, document_id, jenis, nama_file, content_type, ukuran, r2_key)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .bind(
        id,
        documentId,
        jenis,
        file.name,
        file.type || "application/octet-stream",
        file.size,
        r2Key,
      )
      .run();

    return NextResponse.json({
      ok: true,
      file: {
        id,
        documentId,
        jenis,
        namaFile: file.name,
        contentType: file.type,
        ukuran: file.size,
        // URL untuk diakses kembali lewat route /api/files/[id]
        url: `/api/files/${id}`,
      },
    });
  } catch (error) {
    console.error("[upload] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal mengunggah berkas." },
      { status: 500 },
    );
  }
}
