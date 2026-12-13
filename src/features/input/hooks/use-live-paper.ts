"use client";

import { useEffect, useState } from "react";
import { renderPaperHTML } from "@/features/paper/lib/render-paper";

export function useLivePaper(model: string, data: Record<string, string>) {
  const [html, setHtml] = useState("");
  const [rendering, setRendering] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setRendering(true);

    const timer = window.setTimeout(() => {
      renderPaperHTML({ model, data })
        .then((next) => {
          if (!active) return;
          setHtml(next);
          setError("");
        })
        .catch((err: unknown) => {
          if (!active) return;
          setError(
            err instanceof Error ? err.message : "Gagal membuat pratinjau.",
          );
        })
        .finally(() => {
          if (active) setRendering(false);
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [model, data]);

  return { html, rendering, error };
}
