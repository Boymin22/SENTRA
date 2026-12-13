import { apiFetch } from "./client";
import type { SessionUser } from "@/types/api";

export interface LoginInput {
  username: string;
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
