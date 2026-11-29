import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDB } from "@/lib/cloudflare";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

async function requireUser() {
  const store = await cookies();
  const user = await getSessionUser(store.get(SESSION_COOKIE)?.value);
  return user;
}

/** GET /api/settings — semua pengaturan sebagai objek key/value. */
export async function GET() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const db = await getDB();
    const { results } = await db
      .prepare("SELECT key, value FROM settings ORDER BY key")
      .all<{ key: string; value: string }>();

    const settings: Record<string, string> = {};
    for (const row of results ?? []) settings[row.key] = row.value;

    return NextResponse.json({ ok: true, settings });
  } catch (error) {
    console.error("[settings:GET] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal memuat pengaturan." },
      { status: 500 },
    );
  }
}

/** PUT /api/settings — simpan/perbarui beberapa pengaturan sekaligus. */
export async function PUT(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const entries = Object.entries(body).filter(
      ([key, value]) => typeof key === "string" && key.length > 0 && value !== undefined,
    );

    if (entries.length === 0) {
      return NextResponse.json(
        { ok: false, message: "Tidak ada pengaturan yang dikirim." },
        { status: 400 },
      );
    }

    const db = await getDB();
    const statements = entries.map(([key, value]) =>
      db
        .prepare(
          `INSERT INTO settings (key, value, updated_at)
           VALUES (?, ?, datetime('now'))
           ON CONFLICT (key) DO UPDATE SET
             value = excluded.value,
             updated_at = datetime('now')`,
        )
        .bind(key, String(value)),
    );

    await db.batch(statements);

    return NextResponse.json({ ok: true, saved: entries.length });
  } catch (error) {
    console.error("[settings:PUT] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal menyimpan pengaturan." },
      { status: 500 },
    );
  }
}
