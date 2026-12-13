import { apiFetch } from "./client";

export interface ChangeCredentialsInput {
  username: string;
  email?: string;
  passwordLama: string;
  passwordBaru: string;
}

export async function changeCredentials(input: ChangeCredentialsInput) {
  return apiFetch<{
    ok: true;
    user?: { username?: string; email?: string };
  }>("/api/auth/credentials", {
    method: "POST",
    body: input,
  });
}
