"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { showToast } from "@/lib/core/utils.js";
import { downloadPaperPDF } from "../lib/pdf-paper";

export function PaperDownloadButton({
  html,
  title,
  disabled,
}: {
  html: string;
  title: string;
  disabled?: boolean;
}) {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    setLoading(true);
    try {
      await downloadPaperPDF(html, title);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal membuat PDF.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      size="sm"
      variant="secondary"
      loading={loading}
      disabled={disabled || !html}
      onClick={() => void handleDownload()}
    >
      <i className="fa-solid fa-file-pdf text-[11px]" aria-hidden />
      Unduh PDF
    </Button>
  );
}
