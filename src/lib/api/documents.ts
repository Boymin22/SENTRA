import { apiFetch } from "./client";
import type { DocumentDto } from "@/types/api";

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
