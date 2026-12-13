"use client";

import { useEffect, useState } from "react";
import {
  generatePdfmeBlob,
  hasPdfmeTemplate,
} from "../engines/pdfme/generate";

/**
 * Hasilkan PDF pdfme dari data formulir dan kembalikan object URL.
 *
 * Debounce 250 ms supaya setiap ketikan tidak langsung memicu generate PDF.
 */
export function usePdfmePaper(
  model: string,
  data: Record<string, unknown>,
) {
  const supported = hasPdfmeTemplate(model);
  const [pdfUrl, setPdfUrl] = useState("");
  const [rendering, setRendering] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let objectUrl = "";

    if (!supported) {
      setPdfUrl("");
      setRendering(false);
      setError(`Template pdfme untuk ${model} belum tersedia.`);
      return;
    }

    setRendering(true);
    setError("");
    setPdfUrl("");

    const timer = window.setTimeout(() => {
      generatePdfmeBlob(model, data)
        .then((blob) => {
          if (!active) return;
          objectUrl = URL.createObjectURL(blob);
          setPdfUrl(objectUrl);
          setRendering(false);
        })
        .catch((err: unknown) => {
          if (!active) return;
          setRendering(false);
          setError(
            err instanceof Error ? err.message : "Gagal membuat PDF.",
          );
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [model, data, supported]);

  return { pdfUrl, rendering, error, supported };
}
