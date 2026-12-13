import { ApiError } from "./client";

export async function uploadStamp(file: File) {
  const form = new FormData();
  form.append("file", file);

  const response = await fetch("/api/stamp", {
    method: "POST",
    credentials: "include",
    body: form,
  });

  const payload = (await response.json().catch(() => null)) as
    | { ok?: boolean; url?: string; message?: string }
    | null;

  if (!response.ok || payload?.ok === false || !payload?.url) {
    throw new ApiError(
      payload?.message || "Gagal mengunggah stempel.",
      response.status,
    );
  }

  return payload.url;
}
