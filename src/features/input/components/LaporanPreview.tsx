"use client";

import { PaperPdfPreview } from "@/features/paper/components/PaperPdfPreview";

export function LaporanPreview({
  pdfUrl,
  rendering,
  error,
}: {
  pdfUrl: string;
  rendering: boolean;
  error: string;
}) {
  return (
    <div className="h-[70vh] overflow-hidden rounded-lg border border-slate-200 bg-slate-200 xl:h-full">
      <PaperPdfPreview
        pdfUrl={pdfUrl}
        rendering={rendering}
        error={error}
        heightClass="h-full"
      />
    </div>
  );
}
