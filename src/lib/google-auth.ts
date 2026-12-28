import { getEnv, type CloudflareEnv as AppCloudflareEnv } from "./cloudflare";

export const DEFAULT_RECOVERY_EMAIL = "bawasluppps04@gmail.com";

export interface RecoveryConfig {
  clientId: string;
  allowedEmail: string;
}

export class GoogleAuthError extends Error {
  status: number;

  constructor(message: string, status = 401) {
    super(message);
    this.name = "GoogleAuthError";
    this.status = status;
  }
}

interface GoogleJwk extends JsonWebKey {
  kid?: string;
}

interface GoogleTokenHeader {
  alg?: string;
  kid?: string;
}

interface GoogleTokenPayload {
  iss?: string;
  aud?: string | string[];
  exp?: number;
  email?: string;
  email_verified?: boolean | string;
  name?: string;
  picture?: string;
}

const MAX_AGE_MS = 3600 * 1000;

let googleCertsCache: { keys: GoogleJwk[]; expiresAt: number } | null = null;

function decodeBase64Url(input: string): Uint8Array {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function parseJsonPart<T>(part: string, label: string): T {
  try {
    return JSON.parse(new TextDecoder().decode(decodeBase64Url(part))) as T;
  } catch {
    throw new GoogleAuthError(`Token akun Google tidak valid (${label}).`);
  }
}

async function getGoogleCerts(): Promise<GoogleJwk[]> {
  if (googleCertsCache && googleCertsCache.expiresAt > Date.now()) {
    return googleCertsCache.keys;
  }

  let response: Response;
  try {
    response = await fetch("https://www.googleapis.com/oauth2/v3/certs", {
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new GoogleAuthError(
      "Tidak dapat menghubungi layanan verifikasi Google.",
      502,
    );
  }

  if (!response.ok) {
    throw new GoogleAuthError(
      "Gagal mengambil kunci verifikasi Google.",
      502,
    );
  }

  const data = (await response.json()) as { keys?: GoogleJwk[] };
  if (!Array.isArray(data.keys) || data.keys.length === 0) {
    throw new GoogleAuthError(
      "Kunci verifikasi Google tidak tersedia.",
      502,
    );
  }

  const cacheControl = response.headers.get("cache-control") ?? "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSeconds = maxAgeMatch
    ? Math.min(Number(maxAgeMatch[1]), MAX_AGE_MS / 1000)
    : MAX_AGE_MS / 1000;

  googleCertsCache = {
    keys: data.keys,
    expiresAt: Date.now() + maxAgeSeconds * 1000,
  };

  return data.keys;
}

/**
 * Memeriksa ID token Google (Google Identity Services) secara lokal di server:
 * tanda tangan RS256, issuer, audience, masa berlaku, dan email terverifikasi.
 */
export async function verifyGoogleIdToken(
  credential: string,
  clientId: string,
  allowedEmail: string,
): Promise<{ email: string; name?: string; picture?: string }> {
  const parts = credential.split(".");
  if (parts.length !== 3) {
    throw new GoogleAuthError("Token akun Google tidak valid.");
  }

  const header = parseJsonPart<GoogleTokenHeader>(parts[0], "header");
  const payload = parseJsonPart<GoogleTokenPayload>(parts[1], "payload");

  if (header.alg !== "RS256" || !header.kid) {
    throw new GoogleAuthError("Algoritma token akun Google tidak didukung.");
  }

  const keys = await getGoogleCerts();
  const jwk = keys.find((key) => key.kid === header.kid);
  if (!jwk) {
    throw new GoogleAuthError("Kunci tanda tangan token Google tidak ditemukan.");
  }

  let cryptoKey: CryptoKey;
  try {
    cryptoKey = await crypto.subtle.importKey(
      "jwk",
      jwk,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );
  } catch {
    throw new GoogleAuthError("Kunci verifikasi Google tidak dapat dibaca.");
  }

  const signedData = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  const signature = decodeBase64Url(parts[2]);
  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    signature as unknown as BufferSource,
    signedData as unknown as BufferSource,
  );

  if (!valid) {
    throw new GoogleAuthError("Tanda tangan token akun Google tidak valid.");
  }

  const now = Math.floor(Date.now() / 1000);
  const issuerValid =
    payload.iss === "accounts.google.com" ||
    payload.iss === "https://accounts.google.com";
  const audienceValid = Array.isArray(payload.aud)
    ? payload.aud.includes(clientId)
    : payload.aud === clientId;

  if (!issuerValid || !audienceValid || !payload.exp || payload.exp <= now) {
    throw new GoogleAuthError(
      "Token akun Google tidak valid atau sudah kedaluwarsa.",
    );
  }

  const email = String(payload.email ?? "").trim().toLowerCase();
  const emailVerified =
    payload.email_verified === true || payload.email_verified === "true";

  if (!email || !emailVerified) {
    throw new GoogleAuthError("Email akun Google belum terverifikasi.");
  }

  const allowed = allowedEmail.trim().toLowerCase();
  if (email !== allowed) {
    throw new GoogleAuthError(
      `Akun Google ${email} tidak berhak mengganti sandi. Gunakan ${allowed}.`,
      403,
    );
  }

  return { email, name: payload.name, picture: payload.picture };
}

/**
 * Konfigurasi login Google untuk pemulihan sandi.
 * `GOOGLE_CLIENT_ID` wajib diisi agar tombol login Google muncul.
 */
export async function getRecoveryConfig(): Promise<RecoveryConfig> {
  let env: AppCloudflareEnv | null = null;
  try {
    env = await getEnv();
  } catch {
    env = null;
  }

  const processEnv: Record<string, string | undefined> =
    typeof process !== "undefined" ? process.env : {};
  const clientId = String(
    env?.GOOGLE_CLIENT_ID || processEnv.GOOGLE_CLIENT_ID || "",
  ).trim();
  const allowedEmail = String(
    env?.RECOVERY_ALLOWED_EMAIL ||
      processEnv.RECOVERY_ALLOWED_EMAIL ||
      DEFAULT_RECOVERY_EMAIL,
  )
    .trim()
    .toLowerCase();

  return { clientId, allowedEmail };
}
