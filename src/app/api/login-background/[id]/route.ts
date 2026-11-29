import { NextResponse } from "next/server";
import { getBucket, getDB } from "@/lib/cloudflare";

type RouteContext = { params: Promise<{ id: string }> };

/** GET /api/login-background/[id] — foto latar login (publik, tanpa sesi). */
export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const db = await getDB();
    const row = await db
      .prepare("SELECT value FROM settings WHERE key = ?")
      .bind("login_backgrounds")
      .first<{ value: string }>();
    if (!row?.value) {
      return NextResponse.json({ ok: false, message: "Foto tidak ditemukan." }, { status: 404 });
    }
    const daftar = JSON.parse(row.value) as Array<{
      id: string;
      r2_key?: string;
      contentType?: string;
      name?: string;
    }>;
    const foto = daftar.find((f) => f.id === decodeURIComponent(id));
    if (!foto?.r2_key) {
      return NextResponse.json({ ok: false, message: "Foto tidak ditemukan." }, { status: 404 });
    }

    const bucket = await getBucket();
    const object = await bucket.get(foto.r2_key);
    if (!object) {
      return NextResponse.json({ ok: false, message: "Berkas hilang dari storage." }, { status: 404 });
    }

    const headers = new Headers();
    headers.set("Content-Type", foto.contentType || "image/jpeg");
    headers.set("Cache-Control", "public, max-age=3600");
    headers.set("Content-Disposition", `inline; filename="${encodeURIComponent(foto.name || "latar")}"`);
    return new Response(object.body, { headers });
  } catch (error) {
    console.error("[login-background:GET] gagal:", error);
    return NextResponse.json({ ok: false, message: "Gagal mengambil foto." }, { status: 500 });
  }
}
