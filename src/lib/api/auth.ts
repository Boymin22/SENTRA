import { apiFetch } from "./client";
import type { SessionUser } from "@/types/api";

export interface LoginInput {
  identifier: string;
  password: string;
}

export async function login(input: LoginInput) {
  return apiFetch<{ ok: true; user: SessionUser }>("/api/auth/login", {
    method: "POST",
    body: input,
  });
}

export async function logout() {
  return apiFetch<{ ok: true }>("/api/auth/logout", { method: "POST" });
}

/** Verifikasi ID token Google lalu terima token pemulihan singkat. */
export async function verifyGoogleRecovery(credential: string) {
  return apiFetch<{
    ok: true;
    token: string;
    email: string;
    expiresAt: string;
    message?: string;
  }>("/api/auth/google-recovery", {
    method: "POST",
    body: { credential },
  });
}

/** Ganti sandi dan/atau username memakai token pemulihan hasil verifikasi Google. */
export async function resetPassword(input: {
  token: string;
  username: string;
  newUsername?: string;
  password?: string;
}) {
  return apiFetch<{
    ok: true;
    message?: string;
    username?: string;
    usernameChanged?: boolean;
    passwordChanged?: boolean;
  }>("/api/auth/reset-password", {
    method: "POST",
    body: input,
  });
}
