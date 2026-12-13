import { getDB } from "@/lib/cloudflare";
import { verifyPassword } from "@/lib/password";
import {
  SESSION_COOKIE,
  createSession,
  sessionCookieOptions,
} from "@/lib/session";
import { fail, ok } from "@/server/http/json";

interface UserRow {
  id: number;
  username: string;
  email: string | null;
  password_hash: string;
  nama: string;
  jabatan: string;
  role: string;
  aktif: number;
}

/**
 * POST /api/auth/login
 *
 * `identifier` boleh berupa email terdaftar atau username lama. Username
 * tetap didukung supaya akun yang belum mengisi email tidak terkunci.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      identifier?: string;
      username?: string;
      password?: string;
    };

    const identifier = (body.identifier ?? body.username ?? "").trim();
    const password = body.password ?? "";

    if (!identifier || !password) {
      return fail("Email/username dan password wajib diisi.", 400);
    }

    const db = await getDB();
    const columns = `u.id, u.username, u.password_hash, u.nama, u.jabatan,
                     u.role, u.aktif, ue.email`;

    let user: UserRow | null = null;

    if (identifier.includes("@")) {
      user = await db
        .prepare(
          `SELECT ${columns}
             FROM users u
             JOIN user_emails ue ON ue.user_id = u.id
            WHERE ue.email = ? COLLATE NOCASE
            LIMIT 1`,
        )
        .bind(identifier)
        .first<UserRow>();
    }

    if (!user) {
      user = await db
        .prepare(
          `SELECT ${columns}
             FROM users u
             LEFT JOIN user_emails ue ON ue.user_id = u.id
            WHERE u.username = ? COLLATE NOCASE
            LIMIT 1`,
        )
        .bind(identifier)
        .first<UserRow>();
    }

    // Pesan sengaja dibuat sama untuk akun tidak ada vs password salah.
    const invalid = fail("Email/username atau password tidak sesuai.", 401);

    if (!user || !user.aktif) return invalid;

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) return invalid;

    const token = await createSession(user.id);

    const response = ok({
      user: {
        id: user.id,
        username: user.username,
        email: user.email ?? "",
        nama: user.nama,
        jabatan: user.jabatan,
        role: user.role,
      },
    });

    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
    return response;
  } catch (error) {
    console.error("[login] gagal:", error);
    return fail(
      "Gagal memproses login. Pastikan database sudah dimigrasi (npm run db:setup:local).",
      500,
    );
  }
}
