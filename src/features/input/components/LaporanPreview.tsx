"use client";

import { Card, CardContent } from "@/components/ui/Card";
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
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Pratinjau PDF F4</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {rendering
              ? "Memperbarui PDF…"
              : "PDF vektor diperbarui otomatis dari isian di sebelah kiri."}
          </p>
        </div>
        {rendering && (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
        )}
      </div>
      <CardContent className="max-h-[78vh] overflow-auto bg-slate-200 p-0">
        <PaperPdfPreview pdfUrl={pdfUrl} rendering={rendering} error={error} />
      </CardContent>
    </Card>
  );
}
