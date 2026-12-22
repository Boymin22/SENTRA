export interface SessionUser {
  id: number;
  username: string;
  email: string;
  nama: string;
  jabatan: string;
  role: string;
}

export interface DocumentFileDto {
  id: string;
  documentId: string;
  jenis: string;
  namaFile: string;
  contentType: string;
  ukuran: number;
  url: string;
  createdAt?: string;
  caption?: string;
}

export interface DocumentDto {
  id: string;
  category: string;
  model: string;
  modelLabel: string;
  nomor: string;
  pelapor: string;
  penerima: string;
  tanggal: string;
  status: string;
  data: Record<string, unknown>;
  snapshotHtml?: string | null;
  files?: DocumentFileDto[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiSuccess<T> {
  ok: true;
  [key: string]: unknown;
}

export interface ApiFailure {
  ok: false;
  message: string;
}
