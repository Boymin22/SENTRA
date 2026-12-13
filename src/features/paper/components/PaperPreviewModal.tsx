"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { PaperSheet } from "./PaperSheet";
import { PaperDownloadButton } from "./PaperDownloadButton";
import { printPaperHTML } from "../lib/print-paper";

interface PaperPreviewModalProps {
  open: boolean;
  title: string;
  meta?: string;
  html: string;
  loading?: boolean;
  error?: string;
  onClose: () => void;
}

export function PaperPreviewModal({
  open,
  title,
  meta,
  html,
  loading = false,
  error,
  onClose,
}: PaperPreviewModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-2 sm:p-5">
      <div className="flex h-full max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-lg border border-slate-300 bg-white shadow-2xl">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 bg-slate-900 px-4 py-3 text-white sm:px-5">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold">{title}</h2>
            {meta && (
              <p className="mt-0.5 truncate text-[11px] text-slate-300">{meta}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <PaperDownloadButton html={html} title={title} disabled={loading} />
            <Button
              size="sm"
              variant="secondary"
              onClick={() => printPaperHTML(html, title)}
              disabled={!html || loading}
            >
              <i className="fa-solid fa-print text-[11px]" aria-hidden />
              Cetak
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose} className="text-white hover:bg-white/10">
              <i className="fa-solid fa-xmark text-xs" aria-hidden />
              Tutup
            </Button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto bg-slate-200">
          {loading ? (
            <div className="flex h-full items-center justify-center gap-3 text-xs text-slate-600">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
              Menyiapkan lembar…
            </div>
          ) : error ? (
            <div className="flex h-full items-center justify-center p-6 text-center text-xs text-red-700">
              {error}
            </div>
          ) : (
            <PaperSheet html={html} className="min-h-full bg-slate-200" />
          )}
        </div>
      </div>
    </div>
  );
}
