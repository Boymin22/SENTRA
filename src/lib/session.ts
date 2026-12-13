/**
 * Sesi login berbasis cookie.
 *
 * Token acak 32 byte dikirim ke browser sebagai cookie httpOnly.
 * Yang disimpan di database hanya SHA-256 dari token tersebut,
 * sehingga bocornya isi tabel `sessions` tidak bisa dipakai untuk membajak sesi.
 */

import { getDB } from "./cloudflare";

export const SESSION_COOKIE = "sentra_session";
const SESSION_DAYS = 7;

export interface SessionUser {
  id: number;
  username: string;
  email: string;
  nama: string;
  jabatan: string;
  role: string;
}

export interface SessionRow {
  user_id: number;
  username: string;
  email: string | null;
  nama: string;
  jabatan: string;
  role: string;
  expires_at: string;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function randomToken(): string {
  return toBase64Url(globalThis.crypto.getRandomValues(new Uint8Array(32)));
}

export async function hashToken(token: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token),
  );
  return toBase64Url(new Uint8Array(digest));
}

/** Membuat sesi baru dan mengembalikan token mentah untuk cookie. */
export async function createSession(userId: number): Promise<string> {
  const db = await getDB();
  const token = randomToken();
  const tokenHash = await hashToken(token);
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);

  await db
    .prepare(
      "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
    )
    .bind(tokenHash, userId, expires.toISOString())
    .run();

  return token;
}

/** Membaca sesi dari cookie request. Null jika tidak ada / kedaluwarsa. */
export async function getSessionUser(
  token: string | undefined,
): Promise<SessionUser | null> {
  if (!token) return null;

  const db = await getDB();
  const tokenHash = await hashToken(token);

  const row = await db
    .prepare(
      `SELECT s.user_id, s.expires_at,
              u.username, u.nama, u.jabatan, u.role,
              ue.email
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         LEFT JOIN user_emails ue ON ue.user_id = u.id
        WHERE s.token_hash = ? AND u.aktif = 1`,
    )
    .bind(tokenHash)
    .first<SessionRow>();

  if (!row) return null;

  if (new Date(row.expires_at).getTime() < Date.now()) {
    await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }

  return {
    id: row.user_id,
    username: row.username,
    email: row.email ?? "",
    nama: row.nama,
    jabatan: row.jabatan,
    role: row.role,
  };
}

export async function destroySession(token: string | undefined): Promise<void> {
  if (!token) return;
  const db = await getDB();
  const tokenHash = await hashToken(token);
  await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
}

/** Opsi cookie untuk menyimpan sesi. */
export function sessionCookieOptions(maxAgeSeconds = SESSION_DAYS * 86400) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export { SESSION_DAYS };
