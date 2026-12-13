"use client";

import { useCallback, useRef, useState } from "react";
import { getDocument } from "@/lib/api/documents";
import { formatModelCode } from "@/lib/documents/group-documents";
import {
  generatePdfmeBlob,
  hasPdfmeTemplate,
} from "../engines/pdfme/generate";
import type { DocumentDto } from "@/types/api";

export interface PaperPreviewState {
  open: boolean;
  title: string;
  meta: string;
  pdfUrl: string;
  loading: boolean;
  error: string;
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
      });

      try {
        if (!hasPdfmeTemplate(doc.model)) {
          throw new Error(
            `Template pdfme untuk ${formatModelCode(doc.model)} belum tersedia.`,
          );
        }

        const detail = await getDocument(doc.id);
        const blob = await generatePdfmeBlob(detail.model, detail.data ?? {});
        if (requestId.current !== current) return;

        const pdfUrl = URL.createObjectURL(blob);
        pdfUrlRef.current = pdfUrl;
        setState((prev) => ({ ...prev, pdfUrl, loading: false }));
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
    setState((prev) => ({ ...prev, open: false, pdfUrl: "" }));
  }, [releasePdfUrl]);

  return { ...state, openPreview, closePreview };
}
