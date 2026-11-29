import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBucket, getDB } from "@/lib/cloudflare";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

async function requireUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  return getSessionUser(token);
}

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

/** POST /api/stamp — unggah scan stempel ke R2, simpan URL-nya di settings. */
export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, message: "File stempel wajib diunggah." },
        { status: 400 },
      );
    }
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { ok: false, message: "Berkas harus berupa gambar." },
        { status: 400 },
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, message: "Ukuran stempel maksimal 2 MB." },
        { status: 400 },
      );
    }

    const bucket = await getBucket();
    const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
    const key = `stamps/custom.${ext}`;
    await bucket.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type || "image/png" },
    });

    const url = `/api/stamp?key=${encodeURIComponent(key)}`;

    const db = await getDB();
    const statements = [
      db
        .prepare(
          `INSERT INTO settings (key, value, updated_at)
           VALUES (?, ?, datetime('now'))
           ON CONFLICT (key) DO UPDATE SET
             value = excluded.value,
             updated_at = datetime('now')`,
        )
        .bind("stamp_custom", url),
      db
        .prepare(
          `INSERT INTO settings (key, value, updated_at)
           VALUES (?, ?, datetime('now'))
           ON CONFLICT (key) DO UPDATE SET
             value = excluded.value,
             updated_at = datetime('now')`,
        )
        .bind("stamp_mode", "custom"),
    ];
    await db.batch(statements);

    return NextResponse.json({ ok: true, url });
  } catch (error) {
    console.error("[stamp:POST] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal mengunggah stempel." },
      { status: 500 },
    );
  }
}

/** GET /api/stamp?key=... — sajikan gambar stempel dari R2. */
export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key");
  if (!key || !key.startsWith("stamps/")) {
    return NextResponse.json({ ok: false, message: "Kunci stempel tidak valid." }, { status: 400 });
  }

  try {
    const bucket = await getBucket();
    const obj = await bucket.get(key);
    if (!obj) {
      return NextResponse.json({ ok: false, message: "Stempel tidak ditemukan." }, { status: 404 });
    }
    return new Response(obj.body, {
      headers: {
        "Content-Type": obj.httpMetadata?.contentType || "image/png",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("[stamp:GET] gagal:", error);
    return NextResponse.json({ ok: false, message: "Gagal memuat stempel." }, { status: 500 });
  }
}