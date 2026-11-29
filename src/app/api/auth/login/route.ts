import { NextResponse } from "next/server";
import { getDB } from "@/lib/cloudflare";
import { verifyPassword } from "@/lib/password";
import {
  SESSION_COOKIE,
  createSession,
  sessionCookieOptions,
} from "@/lib/session";

interface UserRow {
  id: number;
  username: string;
  password_hash: string;
  nama: string;
  jabatan: string;
  role: string;
  aktif: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };

    const username = (body.username ?? "").trim();
    const password = body.password ?? "";

    if (!username || !password) {
      return NextResponse.json(
        { ok: false, message: "Username dan password wajib diisi." },
        { status: 400 },
      );
    }

    const db = await getDB();
    const user = await db
      .prepare(
        `SELECT id, username, password_hash, nama, jabatan, role, aktif
           FROM users WHERE username = ?`,
      )
      .bind(username)
      .first<UserRow>();

    // Pesan sengaja dibuat sama untuk user tidak ada vs password salah.
    const invalid = NextResponse.json(
      { ok: false, message: "Username atau password tidak sesuai." },
      { status: 401 },
    );

    if (!user || !user.aktif) return invalid;

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) return invalid;

    const token = await createSession(user.id);

    const response = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        username: user.username,
        nama: user.nama,
        jabatan: user.jabatan,
        role: user.role,
      },
    });

    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return response;
  } catch (error) {
    console.error("[login] gagal:", error);
    return NextResponse.json(
      {
        ok: false,
        message:
          "Gagal memproses login. Pastikan database sudah dimigrasi (npm run db:setup:local).",
      },
      { status: 500 },
    );
  }
}
