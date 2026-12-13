"use client";

import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { PaperDownloadButton } from "@/features/paper/components/PaperDownloadButton";
import { PaperPdfPreview } from "@/features/paper/components/PaperPdfPreview";
import { printPdfUrl } from "@/features/paper/lib/print-paper";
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
            {preview.meta || "Pilih orang di sebelah kiri untuk menampilkan PDF."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PaperDownloadButton
            pdfUrl={preview.pdfUrl}
            title={preview.title}
            disabled={preview.loading}
          />
          <Button
            size="sm"
            onClick={() => void printPdfUrl(preview.pdfUrl)}
            disabled={!preview.pdfUrl || preview.loading}
          >
            <i className="fa-solid fa-print text-[11px]" aria-hidden />
            Cetak
          </Button>
        </div>
      </div>
      <CardContent className="max-h-[68vh] overflow-auto bg-slate-200 p-0">
        <PaperPdfPreview
          pdfUrl={preview.pdfUrl}
          rendering={preview.loading}
          error={preview.error}
          heightClass="h-[68vh]"
          emptyText="Pilih pelapor atau pemohon untuk melihat PDF."
        />
      </CardContent>
    </Card>
  );
}
