import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDB } from "@/lib/cloudflare";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

async function requireUser() {
  const store = await cookies();
  const user = await getSessionUser(store.get(SESSION_COOKIE)?.value);
  return user;
}

/** GET /api/staff-signers — daftar nama pegawai penerima laporan (aktif). */
export async function GET() {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const db = await getDB();
    const { results } = await db
      .prepare(
        `SELECT id, nama, jabatan FROM staff_signers
         WHERE aktif = 1 ORDER BY nama COLLATE NOCASE`,
      )
      .all<{ id: number; nama: string; jabatan: string }>();

    return NextResponse.json({ ok: true, signers: results ?? [] });
  } catch (error) {
    console.error("[staff-signers:GET] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal memuat daftar pegawai." },
      { status: 500 },
    );
  }
}

/** POST /api/staff-signers — tambah nama pegawai baru (abaikan bila sudah ada). */
export async function POST(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { nama?: string; jabatan?: string };
    const nama = String(body?.nama ?? "").trim();
    const jabatan = String(body?.jabatan ?? "").trim();

    if (!nama) {
      return NextResponse.json(
        { ok: false, message: "Nama pegawai tidak boleh kosong." },
        { status: 400 },
      );
    }
    if (nama.length > 120) {
      return NextResponse.json(
        { ok: false, message: "Nama pegawai terlalu panjang." },
        { status: 400 },
      );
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

    return NextResponse.json({ ok: true, nama });
  } catch (error) {
    console.error("[staff-signers:POST] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal menambah pegawai." },
      { status: 500 },
    );
  }
}

/** DELETE /api/staff-signers?nama=... — tandai pegawai tidak aktif. */
export async function DELETE(request: Request) {
  const user = await requireUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const nama = new URL(request.url).searchParams.get("nama")?.trim() ?? "";
    if (!nama) {
      return NextResponse.json(
        { ok: false, message: "Nama pegawai tidak diketahui." },
        { status: 400 },
      );
    }

    const db = await getDB();
    await db
      .prepare("UPDATE staff_signers SET aktif = 0 WHERE nama = ?")
      .bind(nama)
      .run();

    return NextResponse.json({ ok: true, nama });
  } catch (error) {
    console.error("[staff-signers:DELETE] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal menghapus pegawai." },
      { status: 500 },
    );
  }
}
