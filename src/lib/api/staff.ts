import { apiFetch } from "./client";

export interface StaffSigner {
  id: number;
  nama: string;
  jabatan: string;
}

export async function listStaffSigners() {
  const result = await apiFetch<{ ok: true; signers: StaffSigner[] }>(
    "/api/staff-signers",
  );
  return result.signers;
}

export async function addStaffSigner(input: { nama: string; jabatan?: string }) {
  return apiFetch<{ ok: true; nama: string }>("/api/staff-signers", {
    method: "POST",
    body: input,
  });
}

export async function removeStaffSigner(nama: string) {
  return apiFetch<{ ok: true; nama: string }>(
    `/api/staff-signers?nama=${encodeURIComponent(nama)}`,
    { method: "DELETE" },
  );
}
