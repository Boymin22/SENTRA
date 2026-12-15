import { NextResponse } from "next/server";
import { PDFME_TEMPLATES } from "@/features/paper/engines/pdfme/templates";
import {
  normalizePdfmePages,
  parseSavedPdfmeTemplate,
} from "@/features/paper/engines/pdfme/template-json";

const MAX_BODY_BYTES = 1_500_000;

function notFound() {
  return new NextResponse("Not found", { status: 404 });
}

/**
 * Simpan template hasil editor pdfme ke `public/paper-templates`.
 *
 * Hanya tersedia saat development. Di produksi template ikut build dan
 * tidak boleh diubah dari browser. Modul filesystem diimpor dinamis agar
 * worker produksi tidak memuat `node:fs` saat route ini dibuka.
 */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ model: string }> },
) {
  if (process.env.NODE_ENV === "production") return notFound();

  const { model } = await params;
  if (!PDFME_TEMPLATES[model]) return notFound();

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Ukuran template terlalu besar." },
      { status: 413 },
    );
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { error: "Isi template bukan JSON yang valid." },
      { status: 400 },
    );
  }

  const saved = parseSavedPdfmeTemplate(body, model);
  const rawFields =
    saved?.fields ?? (body as { fields?: unknown } | null)?.fields ?? body;
  const fields = normalizePdfmePages(rawFields);
  if (!fields) {
    return NextResponse.json(
      { error: "Daftar field template tidak valid." },
      { status: 400 },
    );
  }

  const { saveDevTemplate } = await import(
    "@/features/paper/dev/template-file.server"
  );
  const result = await saveDevTemplate(model, fields);

  return NextResponse.json({
    ok: true,
    model,
    fields: result.fields,
    updatedAt: result.updatedAt,
  });
}

/** Hapus template hasil editor dan kembalikan ke template bawaan kode. */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ model: string }> },
) {
  if (process.env.NODE_ENV === "production") return notFound();

  const { model } = await params;
  if (!PDFME_TEMPLATES[model]) return notFound();

  const { deleteDevTemplate } = await import(
    "@/features/paper/dev/template-file.server"
  );
  await deleteDevTemplate(model);

  return NextResponse.json({ ok: true, model });
}
