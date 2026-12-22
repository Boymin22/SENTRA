"use client";

import { useCallback, useRef, useState } from "react";
import { getDocument } from "@/lib/api/documents";
import { formatModelCode } from "@/lib/documents/group-documents";
import {
  generatePdfmeBlob,
  hasPdfmeTemplate,
} from "../engines/pdfme/generate";
import type { DocumentDto, DocumentFileDto } from "@/types/api";

export interface PaperPreviewState {
  open: boolean;
  title: string;
  meta: string;
  pdfUrl: string;
  loading: boolean;
  error: string;
  files: DocumentFileDto[];
}

type PreviewDocument = Pick<
  DocumentDto,
  "id" | "model" | "pelapor" | "nomor" | "tanggal"
>;

const EMPTY: PaperPreviewState = {
  open: false,
  title: "",
  meta: "",
  pdfUrl: "",
  loading: false,
  error: "",
  files: [],
};

export function usePaperPreview() {
  const [state, setState] = useState<PaperPreviewState>(EMPTY);
  const requestId = useRef(0);
  const pdfUrlRef = useRef<string | null>(null);

  const releasePdfUrl = useCallback(() => {
    if (pdfUrlRef.current) {
      URL.revokeObjectURL(pdfUrlRef.current);
      pdfUrlRef.current = null;
    }
  }, []);

  const openPreview = useCallback(
    async (doc: PreviewDocument) => {
      const current = ++requestId.current;
      releasePdfUrl();
      setState({
        open: true,
        title: doc.pelapor || "Dokumen Arsip",
        meta: `${formatModelCode(doc.model)} • ${doc.nomor || "-"} • ${doc.tanggal || "-"}`,
        pdfUrl: "",
        loading: true,
        error: "",
        files: [],
      });

      try {
        if (!hasPdfmeTemplate(doc.model)) {
          throw new Error(
            `Template pdfme untuk ${formatModelCode(doc.model)} belum tersedia.`,
          );
        }

        const detail = await getDocument(doc.id);
        const rawFoto = Array.isArray(detail.data?.bukti_foto)
          ? (detail.data.bukti_foto as Array<{ id?: string; caption?: string }>)
          : [];
        const files = (detail.files ?? []).map((file) => ({
          ...file,
          caption:
            rawFoto.find((meta) => meta.id === file.id)?.caption || undefined,
        }));
        const pdfData = {
          ...(detail.data ?? {}),
          bukti_foto: files
            .filter((file) => file.contentType.startsWith("image/"))
            .map((file) => ({
              id: file.id,
              namaFile: file.namaFile,
              url: file.url,
              caption: file.caption || "",
            })),
        };
        const blob = await generatePdfmeBlob(detail.model, pdfData);
        if (requestId.current !== current) return;

        const pdfUrl = URL.createObjectURL(blob);
        pdfUrlRef.current = pdfUrl;
        setState((prev) => ({ ...prev, pdfUrl, loading: false, files }));
      } catch (err) {
        if (requestId.current !== current) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error:
            err instanceof Error
              ? err.message
              : "Gagal menyiapkan pratinjau dokumen.",
        }));
      }
    },
    [releasePdfUrl],
  );

  const closePreview = useCallback(() => {
    requestId.current += 1;
    releasePdfUrl();
    setState((prev) => ({ ...prev, open: false, pdfUrl: "", files: [] }));
  }, [releasePdfUrl]);

  return { ...state, openPreview, closePreview };
}
