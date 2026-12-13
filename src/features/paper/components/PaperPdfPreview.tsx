"use client";

import { cn } from "@/lib/utils/cn";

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
        Menyiapkan PDF…
      </div>
    );
  }

  return (
    <iframe
      title="Pratinjau PDF F4"
      src={`${pdfUrl}#toolbar=0&navpanes=0&view=FitH`}
      className={cn("w-full bg-white", heightClass, className)}
    />
  );
}
