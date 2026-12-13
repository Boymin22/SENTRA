"use client";

import { cn } from "@/lib/utils/cn";
import { PdfCanvasPreview } from "./PdfCanvasPreview";

export function PaperPdfPreview({
  pdfUrl,
  rendering,
  error,
  heightClass = "h-[78vh]",
  emptyText = "Pratinjau PDF akan muncul setelah formulir dimuat.",
  className,
}: {
  pdfUrl: string;
  rendering: boolean;
  error: string;
  heightClass?: string;
  emptyText?: string;
  className?: string;
}) {
  if (error) {
    return (
      <div
        className={cn(
          "flex min-h-[320px] items-center justify-center p-6 text-center text-xs text-red-700",
          heightClass,
          className,
        )}
      >
        {error}
      </div>
    );
  }

  if (rendering || !pdfUrl) {
    return (
      <div
        className={cn(
          "flex min-h-[320px] items-center justify-center gap-2 p-6 text-center text-xs text-slate-500",
          heightClass,
          className,
        )}
      >
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
        {emptyText}
      </div>
    );
  }

  return (
    <div
      data-testid="paper-pdf-canvas"
      className={cn("bg-slate-200", heightClass, className)}
    >
      <PdfCanvasPreview pdfUrl={pdfUrl} />
    </div>
  );
}
