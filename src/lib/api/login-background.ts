import { apiFetch } from "./client";

export interface LoginBackgroundPhoto {
  id: string;
  name: string;
  url: string;
}

interface PhotoResponse {
  ok: true;
  photos: LoginBackgroundPhoto[];
}

export async function listLoginBackgrounds() {
  const result = await apiFetch<PhotoResponse>("/api/login-background");
  return result.photos;
}

export async function uploadLoginBackgrounds(files: File[]) {
  const form = new FormData();
  for (const file of files) form.append("files", file);

  const response = await fetch("/api/login-background", {
    method: "POST",
    credentials: "include",
    body: form,
  });
  const payload = (await response.json().catch(() => null)) as
    | { ok?: boolean; photos?: LoginBackgroundPhoto[]; message?: string }
    | null;

  if (!response.ok || payload?.ok === false) {
    throw new Error(payload?.message || "Gagal mengunggah foto latar.");
  }
  return payload?.photos ?? [];
}

export async function deleteLoginBackground(id: string) {
  return apiFetch<{ ok: true }>("/api/login-background", {
    method: "DELETE",
    body: { id },
  });
}
