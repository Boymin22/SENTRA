import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDB } from "@/lib/cloudflare";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

interface DocumentRow {
  id: string;
  kategori: string;
  model: string;
  model_label: string;
  nomor: string;
  pelapor: string;
  penerima: string;
  tanggal: string;
  status: string;
  data_json: string;
  snapshot_html: string | null;
  created_at: string;
  updated_at: string;
}

/** Ubah baris database menjadi bentuk yang dipakai antarmuka. */
function mapRow(row: DocumentRow) {
  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(row.data_json || "{}");
  } catch {
    data = {};
  }

  return {
    id: row.id,
    category: row.kategori,
    model: row.model,
    modelLabel: row.model_label,
    nomor: row.nomor,
    pelapor: row.pelapor,
    penerima: row.penerima,
    tanggal: row.tanggal,
    status: row.status,
    data,
    snapshotHtml: row.snapshot_html,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function requireUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return getSessionUser(token);
}

/** GET /api/documents — daftar arsip, bisa difilter kategori. */
export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const kategori = searchParams.get("kategori");
    const db = await getDB();

    const statement =
      kategori === "pelanggaran" || kategori === "sengketa"
        ? db
            .prepare(
              "SELECT * FROM documents WHERE kategori = ? ORDER BY created_at DESC, id",
            )
            .bind(kategori)
        : db.prepare("SELECT * FROM documents ORDER BY created_at DESC, id");

    const { results } = await statement.all<DocumentRow>();

    return NextResponse.json({ ok: true, documents: (results ?? []).map(mapRow) });
  } catch (error) {
    console.error("[documents:GET] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal memuat dokumen." },
      { status: 500 },
    );
  }
}

/** POST /api/documents — simpan dokumen baru (id unik dibuat di server). */
export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: string;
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

    // Field bertanda "*" (Nomor Formulir & Nama Pelapor) wajib diisi.
    // Dijaga juga di server agar berkas tanpa identitas tidak bisa masuk
    // lewat panggilan API langsung.
    const bersihkan = (value: unknown) =>
      String(value ?? "").replace(/\s+/g, " ").trim();
    const fieldKosong = [
      !bersihkan(body.nomor) || bersihkan(body.nomor) === "-"
        ? "Nomor Formulir / Surat"
        : null,
      !bersihkan(body.pelapor) || bersihkan(body.pelapor) === "-"
        ? "Nama Pelapor / Pemohon"
        : null,
    ].filter((field): field is string => Boolean(field));
    if (fieldKosong.length > 0) {
      return NextResponse.json(
        { ok: false, message: `${fieldKosong.join(" dan ")} wajib diisi.` },
        { status: 400 },
      );
    }

    const kategori =
      body.category === "sengketa" ? "sengketa" : "pelanggaran";

    const validStatus = ["DRAF", "PROSES", "SELESAI"].includes(body.status ?? "")
      ? (body.status as string)
      : "DRAF";

    const id = body.id?.trim() || `rec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const db = await getDB();
    await db
      .prepare(
        `INSERT INTO documents
           (id, kategori, model, model_label, nomor, pelapor, penerima,
            tanggal, status, data_json, snapshot_html, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (id) DO UPDATE SET
           kategori      = excluded.kategori,
           model         = excluded.model,
           model_label   = excluded.model_label,
           nomor         = excluded.nomor,
           pelapor       = excluded.pelapor,
           penerima      = excluded.penerima,
           tanggal       = excluded.tanggal,
           status        = excluded.status,
           data_json     = excluded.data_json,
           snapshot_html = excluded.snapshot_html,
           updated_at    = datetime('now')`,
      )
      .bind(
        id,
        kategori,
        body.model ?? "",
        body.modelLabel ?? "",
        body.nomor ?? "-",
        body.pelapor ?? "-",
        body.penerima ?? "-",
        body.tanggal ?? "-",
        validStatus,
        JSON.stringify(body.data ?? {}),
        body.snapshotHtml ?? null,
        user.id,
      )
      .run();

    if (body.snapshotHtml) {
      await db
        .prepare(
          "UPDATE documents SET snapshot_html = ? WHERE id = ?",
        )
        .bind(body.snapshotHtml, id)
        .run();
    }

    const saved = await db
      .prepare("SELECT * FROM documents WHERE id = ?")
      .bind(id)
      .first<DocumentRow>();

    return NextResponse.json({ ok: true, document: saved ? mapRow(saved) : null });
  } catch (error) {
    console.error("[documents:POST] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal menyimpan dokumen." },
      { status: 500 },
    );
  }
}
