import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDB } from "@/lib/cloudflare";
import { hashPassword, verifyPassword } from "@/lib/password";
import { SESSION_COOKIE, getSessionUser } from "@/lib/session";

/**
 * Ganti username & password petugas yang sedang login.
 *
 * Sebelumnya menu Pengaturan hanya mengubah variabel di memori browser dan
 * menampilkan "berhasil disimpan", padahal tabel `users` di database tidak
 * berubah sama sekali. Akibatnya petugas mengira password sudah diganti,
 * tetapi login berikutnya masih memakai password lama.
 *
 * Endpoint ini:
 *  - wajib sesi aktif (hanya petugas yang sudah login yang boleh mengganti),
 *  - memverifikasi password LAMA sebelum mengizinkan perubahan,
 *  - menyimpan hash PBKDF2 baru ke tabel `users`,
 *  - menghapus semua sesi lain milik user tersebut supaya perangkat lain
 *    yang masih login dengan kredensial lama tidak bisa lanjut.
 */
export async function POST(request: Request) {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    const currentUser = await getSessionUser(token);

    if (!currentUser) {
      return NextResponse.json(
        { ok: false, message: "Sesi berakhir. Silakan login ulang." },
        { status: 401 },
      );
    }

    const body = (await request.json()) as {
      username?: string;
      passwordLama?: string;
      passwordBaru?: string;
    };

    const username = (body.username ?? "").trim();
    const passwordLama = body.passwordLama ?? "";
    const passwordBaru = body.passwordBaru ?? "";

    if (!username || !passwordLama || !passwordBaru) {
      return NextResponse.json(
        {
          ok: false,
          message: "Username, password lama, dan password baru wajib diisi.",
        },
        { status: 400 },
      );
    }

    if (passwordBaru.length < 6) {
      return NextResponse.json(
        { ok: false, message: "Password baru minimal 6 karakter." },
        { status: 400 },
      );
    }

    const db = await getDB();

    const user = await db
      .prepare("SELECT id, username, password_hash FROM users WHERE id = ?")
      .bind(currentUser.id)
      .first<{ id: number; username: string; password_hash: string }>();

    if (!user) {
      return NextResponse.json(
        { ok: false, message: "Akun tidak ditemukan." },
        { status: 404 },
      );
    }

    // Password lama wajib benar — mencegah orang yang menemukan komputer
    // dalam keadaan login mengganti kredensial tanpa tahu password aslinya.
    const valid = await verifyPassword(passwordLama, user.password_hash);
    if (!valid) {
      return NextResponse.json(
        { ok: false, message: "Password lama tidak sesuai." },
        { status: 401 },
      );
    }

    // Username baru tidak boleh dipakai akun lain.
    if (username !== user.username) {
      const bentrok = await db
        .prepare("SELECT id FROM users WHERE username = ? AND id <> ?")
        .bind(username, user.id)
        .first<{ id: number }>();

      if (bentrok) {
        return NextResponse.json(
          { ok: false, message: "Username itu sudah dipakai akun lain." },
          { status: 409 },
        );
      }
    }

    const hashBaru = await hashPassword(passwordBaru);

    await db
      .prepare(
        `UPDATE users
            SET username = ?, password_hash = ?, updated_at = datetime('now')
          WHERE id = ?`,
      )
      .bind(username, hashBaru, user.id)
      .run();

    // Sesi ini sendiri dipertahankan; sesi lain dicabut.
    if (token) {
      const { hashToken } = await import("@/lib/session");
      const tokenHash = await hashToken(token);
      await db
        .prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?")
        .bind(user.id, tokenHash)
        .run();
    }

    return NextResponse.json({
      ok: true,
      message: "Username dan password berhasil diperbarui.",
      user: { id: user.id, username },
    });
  } catch (error) {
    console.error("[credentials] gagal:", error);
    return NextResponse.json(
      { ok: false, message: "Gagal menyimpan kredensial baru." },
      { status: 500 },
    );
  }
}
