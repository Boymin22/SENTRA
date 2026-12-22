import { apiFetch } from "./client";
import type { DocumentDto, DocumentFileDto } from "@/types/api";

interface DocumentListResponse {
  ok: true;
  documents: DocumentDto[];
}

export async function listDocuments(kategori?: "pelanggaran" | "sengketa") {
  const query = kategori ? `?kategori=${kategori}` : "";
  const result = await apiFetch<DocumentListResponse>(`/api/documents${query}`);
  return result.documents;
}

export async function getDocument(id: string) {
  const result = await apiFetch<{ ok: true; document: DocumentDto }>(
    `/api/documents/${encodeURIComponent(id)}`,
  );
  return result.document;
}

export interface CreateDocumentInput {
  category: string;
  model: string;
  modelLabel: string;
  nomor: string;
  pelapor: string;
  penerima?: string;
  tanggal?: string;
  status?: string;
  data: Record<string, unknown>;
  snapshotHtml?: string | null;
}

export async function createDocument(input: CreateDocumentInput) {
  const result = await apiFetch<{ ok: true; document: DocumentDto }>(
    "/api/documents",
    { method: "POST", body: input },
  );
  return result.document;
}

export interface UpdateDocumentInput {
  data?: Record<string, unknown>;
}

export async function updateDocument(id: string, input: UpdateDocumentInput) {
  const result = await apiFetch<{ ok: true; document: DocumentDto }>(
    `/api/documents/${encodeURIComponent(id)}`,
    { method: "PATCH", body: input },
  );
  return result.document;
}

/** Unggah satu foto/berkas bukti ke R2 dan kaitkan dengan dokumen. */
export async function uploadDocumentFile(
  documentId: string,
  file: File,
  jenis = "bukti",
) {
  const form = new FormData();
  form.append("file", file);
  form.append("documentId", documentId);
  form.append("jenis", jenis);

  const response = await fetch("/api/upload", {
    method: "POST",
    credentials: "include",
    body: form,
  });
  const payload = (await response.json().catch(() => null)) as
    | { ok?: boolean; file?: DocumentFileDto; message?: string }
    | null;

  if (!response.ok || payload?.ok === false || !payload?.file) {
    throw new Error(payload?.message || "Gagal mengunggah foto bukti.");
  }
  return payload.file;
}
