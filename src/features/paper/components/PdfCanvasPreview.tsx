"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { cn } from "@/lib/utils/cn";

/**
 * Render PDF ke canvas supaya pratinjau punya latar putih bersih dan
 * ukurannya pas di panel, bukan viewer PDF bawaan browser yang gelap.
 */
export function PdfCanvasPreview({
  pdfUrl,
  className,
}: {
  pdfUrl: string;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfRef = useRef<PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const renderPage = useCallback(async () => {
    const pdf = pdfRef.current;
    const host = hostRef.current;
    if (!pdf || !host) return;

    renderTaskRef.current?.cancel();
    const page = await pdf.getPage(pageNumber);
    const baseViewport = page.getViewport({ scale: 1 });
    const rect = host.getBoundingClientRect();
    const scale = Math.min(
      (rect.width - 24) / baseViewport.width,
      (rect.height - 24) / baseViewport.height,
    );
    if (!Number.isFinite(scale) || scale <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    const canvas = canvasRef.current ?? document.createElement("canvas");
    canvasRef.current = canvas;
    canvas.width = Math.floor(baseViewport.width * scale * dpr);
    canvas.height = Math.floor(baseViewport.height * scale * dpr);
    canvas.style.width = `${baseViewport.width * scale}px`;
    canvas.style.height = `${baseViewport.height * scale}px`;
    canvas.className =
      "block max-h-full max-w-full bg-white shadow-[0_2px_16px_rgba(15,23,42,0.18)]";

    const context = canvas.getContext("2d");
    if (!context) return;

    const task = page.render({
      canvas,
      canvasContext: context,
      viewport: page.getViewport({ scale: scale * dpr }),
    });
    renderTaskRef.current = task;
    await task.promise;

    if (!host.contains(canvas)) {
      host.replaceChildren(canvas);
    }
  }, [pageNumber]);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: ReturnType<
      typeof import("pdfjs-dist")["getDocument"]
    > | null = null;
    setLoading(true);
    setError("");
    setPageNumber(1);
    setNumPages(0);
    pdfRef.current = null;

    void import("pdfjs-dist")
      .then((pdfjs) => {
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        loadingTask = pdfjs.getDocument({ url: pdfUrl });
        return loadingTask.promise;
      })
      .then((pdf) => {
        if (cancelled) {
          void loadingTask?.destroy();
          return;
        }
        pdfRef.current = pdf;
        setNumPages(pdf.numPages);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoading(false);
        setError(
          err instanceof Error ? err.message : "Gagal memuat pratinjau PDF.",
        );
      });

    return () => {
      cancelled = true;
      renderTaskRef.current?.cancel();
      void loadingTask?.destroy();
      pdfRef.current = null;
    };
  }, [pdfUrl]);

  useEffect(() => {
    if (loading || !pdfRef.current) return;
    let active = true;

    const run = () => {
      if (!active) return;
      void renderPage().catch((err: unknown) => {
        if (
          err instanceof Error &&
          err.name === "RenderingCancelledException"
        ) {
          return;
        }
        if (active) {
          setError(
            err instanceof Error ? err.message : "Gagal menampilkan PDF.",
          );
        }
      });
    };

    run();
    const host = hostRef.current;
    const observer = host ? new ResizeObserver(run) : null;
    if (host && observer) observer.observe(host);

    return () => {
      active = false;
      observer?.disconnect();
      renderTaskRef.current?.cancel();
    };
  }, [loading, renderPage]);

  return (
    <div
      role="region"
      aria-label="Pratinjau PDF dokumen"
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-slate-200 p-3",
        className,
      )}
    >
      <div ref={hostRef} className="flex h-full w-full items-center justify-center" />

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-slate-200 text-xs text-slate-500">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
          Memuat PDF…
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-200 p-6 text-center text-xs text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && numPages > 1 && (
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-md border border-slate-300 bg-white/95 px-2 py-1 text-[11px] shadow-sm">
          <button
            type="button"
            onClick={() => setPageNumber((page) => Math.max(1, page - 1))}
            disabled={pageNumber <= 1}
            aria-label="Halaman sebelumnya"
            className="flex h-7 w-7 items-center justify-center rounded text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
          >
            <i className="fa-solid fa-chevron-left text-[10px]" aria-hidden />
          </button>
          <span className="min-w-12 text-center font-semibold text-slate-600">
            {pageNumber} / {numPages}
          </span>
          <button
            type="button"
            onClick={() =>
              setPageNumber((page) => Math.min(numPages, page + 1))
            }
            disabled={pageNumber >= numPages}
            aria-label="Halaman berikutnya"
            className="flex h-7 w-7 items-center justify-center rounded text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
          >
            <i className="fa-solid fa-chevron-right text-[10px]" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
