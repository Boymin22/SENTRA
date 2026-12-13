"use client";

import { useCallback, useRef, useState } from "react";
import { getDocument } from "@/lib/api/documents";
import { formatModelCode } from "@/lib/documents/group-documents";
import { renderPaperHTML } from "../lib/render-paper";
import type { DocumentDto } from "@/types/api";

export interface PaperPreviewState {
  open: boolean;
  title: string;
  meta: string;
  html: string;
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
  html: "",
  loading: false,
  error: "",
};

export function usePaperPreview() {
  const [state, setState] = useState<PaperPreviewState>(EMPTY);
  const requestId = useRef(0);

  const openPreview = useCallback(async (doc: PreviewDocument) => {
    const current = ++requestId.current;
    setState({
      open: true,
      title: doc.pelapor || "Dokumen Arsip",
      meta: `${formatModelCode(doc.model)} • ${doc.nomor || "-"} • ${doc.tanggal || "-"}`,
      html: "",
      loading: true,
      error: "",
    });

    try {
      const detail = await getDocument(doc.id);
      const stored =
        detail.snapshotHtml ||
        (typeof detail.data?.directSheetHTML === "string"
          ? detail.data.directSheetHTML
          : null);
      const html = await renderPaperHTML({
        model: detail.model,
        data: detail.data,
        html: stored,
      });
      if (requestId.current !== current) return;
      setState((prev) => ({ ...prev, html, loading: false }));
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
  }, []);

  const closePreview = useCallback(() => {
    requestId.current += 1;
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  return { ...state, openPreview, closePreview };
}
