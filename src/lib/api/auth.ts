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

export async function requestPasswordOtp(email: string) {
  return apiFetch<{ ok: true; message?: string }>(
    "/api/auth/forgot-password",
    {
      method: "POST",
      body: { email },
    },
  );
}

export async function resetPassword(input: {
  email: string;
  otp: string;
  password: string;
}) {
  return apiFetch<{ ok: true; message?: string }>("/api/auth/reset-password", {
    method: "POST",
    body: input,
  });
}
