import { apiFetch } from "./client";

export interface EmailRecipient {
  id: number;
  nama: string;
  email: string;
  aktif: boolean;
}

export async function listEmailRecipients() {
  const result = await apiFetch<{ ok: true; recipients: EmailRecipient[] }>(
    "/api/email/recipients",
  );
  return result.recipients;
}

export async function addEmailRecipient(input: {
  nama: string;
  email: string;
}) {
  return apiFetch<{ ok: true; recipient: EmailRecipient }>(
    "/api/email/recipients",
    { method: "POST", body: input },
  );
}

export async function updateEmailRecipient(
  id: number,
  patch: { nama?: string; aktif?: boolean },
) {
  return apiFetch<{ ok: true; recipient: EmailRecipient }>(
    "/api/email/recipients",
    { method: "PATCH", body: { id, ...patch } },
  );
}

export async function removeEmailRecipient(id: number) {
  return apiFetch<{ ok: true }>(`/api/email/recipients?id=${id}`, {
    method: "DELETE",
  });
}

export async function sendTestEmail() {
  return apiFetch<{ ok: true; sent: number; failed?: string[] }>(
    "/api/email/test",
    {
      method: "POST",
      body: {},
    },
  );
}
