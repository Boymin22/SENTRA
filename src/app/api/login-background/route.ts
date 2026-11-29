import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getBucket, getDB } from "@/lib/cloudflare";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

/**
 * Foto latar halaman login.
 *
 * GET  (publik)  -> daftar foto, dipakai halaman login sebelum ada sesi.
 * POST (login)   -> tambah foto (maksimal 10) ke R2 + metadata di settings.
 * DELETE (login) -> hapus satu foto berdasarkan id.
 */

const KEY = "login_backgrounds";
const MAX_FOTO = 10;
const MAX_SIZE = 10 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

type Foto = {
  id: string;
  name: string;
  contentType: string;
  size: number;
  r2_key?: string;
};

async function bacaFoto(): Promise<Foto[]> {
  try {
    const db = await getDB();
    const row = await db
      .prepare("SELECT value FROM settings WHERE key = ?")
      .bind(KEY)
      .first<{ value: string }>();
    if (!row?.value) return [];
    const parsed = JSON.parse(row.value);
    return Array.isArray(parsed) ? (parsed as Foto[]).slice(0, MAX_FOTO) : [];
  } catch {
    return [];
  }
}

async function tulisFoto(daftar: Foto[]) {
  const db = await getDB();
  await db
    .prepare(
      `INSERT INTO settings (key, value, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT (key) DO UPDATE SET
         value = excluded.value,
         updated_at = datetime('now')`,
    )
    .bind(KEY, JSON.stringify(daftar.slice(0, MAX_FOTO)))
    .run();
}

export async function GET() {
  const daftar = await bacaFoto();
  return NextResponse.json(
    {
      ok: true,
      photos: daftar.map((f) => ({
        id: f.id,
        name: f.name,
        url: `/api/login-background/${encodeURIComponent(f.id)}`,
      })),
      max: MAX_FOTO,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const store = await cookies();
  const user = await getSessionUser(store.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const files = form
      .getAll("files")
      .filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length === 0) {
      return NextResponse.json({ ok: false, message: "Pilih foto terlebih dahulu." }, { status: 400 });
    }

    const daftar = await bacaFoto();
    if (daftar.length + files.length > MAX_FOTO) {
      return NextResponse.json(
        { ok: false, message: `Maksimal ${MAX_FOTO} foto. Hapus sebagian dulu.` },
        { status: 400 },
      );
    }

    const bucket = await getBucket();
    const baru: Foto[] = [];
    for (const file of files) {
      if (file.size > MAX_SIZE) {
        return NextResponse.json({ ok: false, message: `Ukuran ${file.name} melebihi 10 MB.` }, { status: 413 });
      }
      if (file.type && !ALLOWED.has(file.type)) {
        return NextResponse.json({ ok: false, message: `Format ${file.name} tidak didukung.` }, { status: 415 });
      }
      const id = `bg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const safe = file.name.replace(/[^\w.\-]+/g, "_").slice(-60);
      const r2Key = `login-background/${id}-${safe}`;
      await bucket.put(r2Key, await file.arrayBuffer(), {
        httpMetadata: { contentType: file.type || "image/jpeg" },
        customMetadata: { originalName: file.name, uploadedBy: String(user.id) },
      });
      baru.push({ id, name: file.name, contentType: file.type || "image/jpeg", size: file.size, r2_key: r2Key });
    }

    await tulisFoto([...daftar, ...baru]);

    return NextResponse.json({
      ok: true,
      count: baru.length,
      photos: [...daftar, ...baru].map((f) => ({
        id: f.id,
        name: f.name,
        url: `/api/login-background/${encodeURIComponent(f.id)}`,
      })),
    });
  } catch (error) {
    console.error("[login-background] unggah gagal:", error);
    return NextResponse.json({ ok: false, message: "Gagal mengunggah foto." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const store = await cookies();
  const user = await getSessionUser(store.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json({ ok: false, message: "Belum login." }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { id?: string };
    const id = String(body.id || "").trim();
    if (!id) {
      return NextResponse.json({ ok: false, message: "ID foto wajib diisi." }, { status: 400 });
    }
    const daftar = (await bacaFoto()) as Array<Foto & { r2_key?: string }>;
    const foto = daftar.find((f) => f.id === id);
    if (!foto) {
      return NextResponse.json({ ok: false, message: "Foto tidak ditemukan." }, { status: 404 });
    }
    if (foto.r2_key) {
      try {
        const bucket = await getBucket();
        await bucket.delete(foto.r2_key);
      } catch (error) {
        console.warn("[login-background] hapus R2 gagal:", error);
      }
    }
    await tulisFoto(daftar.filter((f) => f.id !== id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[login-background] hapus gagal:", error);
    return NextResponse.json({ ok: false, message: "Gagal menghapus foto." }, { status: 500 });
  }
}
