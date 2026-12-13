"use client";

import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { PaperSheet } from "@/features/paper/components/PaperSheet";
import { PaperDownloadButton } from "@/features/paper/components/PaperDownloadButton";
import { printPaperHTML } from "@/features/paper/lib/print-paper";
import type { PaperPreviewState } from "@/features/paper/hooks/use-paper-preview";

export function PrintPreviewPanel({
  preview,
}: {
  preview: PaperPreviewState;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold text-slate-900">
            {preview.title || "Pratinjau Dokumen"}
          </h2>
          <p className="mt-0.5 truncate text-[11px] text-slate-500">
            {preview.meta || "Pilih orang di sebelah kiri untuk menampilkan lembar."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PaperDownloadButton
            html={preview.html}
            title={preview.title}
            disabled={preview.loading}
          />
          <Button
            size="sm"
            onClick={() => printPaperHTML(preview.html, preview.title)}
            disabled={!preview.html || preview.loading}
          >
            <i className="fa-solid fa-print text-[11px]" aria-hidden />
            Cetak
          </Button>
        </div>
      </div>
      <CardContent className="max-h-[68vh] overflow-auto bg-slate-200 p-0">
        {preview.loading ? (
          <div className="flex min-h-[320px] items-center justify-center gap-3 text-xs text-slate-600">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
            Menyiapkan lembar…
          </div>
        ) : preview.error ? (
          <div className="flex min-h-[320px] items-center justify-center p-6 text-center text-xs text-red-700">
            {preview.error}
          </div>
        ) : preview.html ? (
          <PaperSheet html={preview.html} zoom={0.78} className="min-h-full" />
        ) : (
          <div className="flex min-h-[320px] items-center justify-center p-6 text-center text-xs text-slate-500">
            Pilih pelapor atau pemohon untuk melihat lembar F4.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
