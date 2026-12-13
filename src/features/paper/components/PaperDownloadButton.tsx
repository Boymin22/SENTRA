"use client";

import { Button } from "@/components/ui/Button";

function safeFileName(title: string) {
  return (
    String(title || "Dokumen")
      .replace(/[^a-zA-Z0-9-_]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 80) || "Dokumen"
  );
}

export function PaperDownloadButton({
  pdfUrl,
  title,
  disabled,
}: {
  pdfUrl: string;
  title: string;
  disabled?: boolean;
}) {
  function handleDownload() {
    if (!pdfUrl) return;
    const link = document.createElement("a");
    link.href = pdfUrl;
    link.download = `SENTRA_${safeFileName(title)}.pdf`;
    link.click();
  }

  return (
    <Button
      size="sm"
      variant="secondary"
      disabled={disabled || !pdfUrl}
      onClick={handleDownload}
    >
      <i className="fa-solid fa-file-pdf text-[11px]" aria-hidden />
      Unduh PDF
    </Button>
  );
}
