"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { cn } from "@/lib/utils/cn";

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.1;

/**
 * Render PDF ke canvas supaya pratinjau punya latar putih bersih,
 * ukurannya pas di panel, dan bisa di-zoom tanpa menggeser halaman.
 */
export function PdfCanvasPreview({
  pdfUrl,
  className,
}: {
  pdfUrl: string;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const pdfRef = useRef<PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<RenderTask | null>(null);
  const renderTokenRef = useRef(0);
  const zoomRef = useRef(1);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const setZoomClamped = useCallback((next: number) => {
    const value = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
    setZoom(Number(value.toFixed(2)));
  }, []);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  const renderPage = useCallback(async () => {
    const pdf = pdfRef.current;
    const viewport = viewportRef.current;
    const host = hostRef.current;
    if (!pdf || !viewport || !host) return;

    renderTaskRef.current?.cancel();
    const token = ++renderTokenRef.current;
    const page = await pdf.getPage(pageNumber);
    const baseViewport = page.getViewport({ scale: 1 });
    const rect = viewport.getBoundingClientRect();
    const fitScale = Math.min(
      (rect.width - 24) / baseViewport.width,
      (rect.height - 24) / baseViewport.height,
    );
    if (!Number.isFinite(fitScale) || fitScale <= 0) return;

    const scale = fitScale * zoom;
    const dpr = Math.max(2, window.devicePixelRatio || 1);
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(baseViewport.width * scale * dpr);
    canvas.height = Math.floor(baseViewport.height * scale * dpr);
    canvas.style.width = `${baseViewport.width * scale}px`;
    canvas.style.height = `${baseViewport.height * scale}px`;
    canvas.className =
      "block max-w-none bg-white shadow-[0_2px_16px_rgba(15,23,42,0.18)]";

    const context = canvas.getContext("2d");
    if (!context) return;

    const task = page.render({
      canvas,
      canvasContext: context,
      viewport: page.getViewport({ scale: scale * dpr }),
    });
    renderTaskRef.current = task;
    await task.promise;

    if (token !== renderTokenRef.current || !host.isConnected) return;
    host.replaceChildren(canvas);
  }, [pageNumber, zoom]);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: ReturnType<
      typeof import("pdfjs-dist")["getDocument"]
    > | null = null;
    setLoading(true);
    setError("");
    setPageNumber(1);
    setNumPages(0);
    setZoom(1);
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
      renderTokenRef.current += 1;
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
    const viewport = viewportRef.current;
    const observer = viewport ? new ResizeObserver(run) : null;
    if (viewport && observer) observer.observe(viewport);

    return () => {
      active = false;
      renderTokenRef.current += 1;
      observer?.disconnect();
      renderTaskRef.current?.cancel();
    };
  }, [loading, renderPage]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const factor = event.deltaY > 0 ? 0.9 : 1.1;
      setZoomClamped(zoomRef.current * factor);
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, [setZoomClamped]);

  const zoomPercent = Math.round(zoom * 100);

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label="Pratinjau PDF dokumen"
      className={cn(
        "relative h-full w-full overflow-hidden bg-slate-200",
        className,
      )}
    >
      <div
        ref={viewportRef}
        className="absolute inset-0 overflow-auto overscroll-contain p-3"
      >
        <div className="flex min-h-full min-w-full items-center justify-center">
          <div ref={hostRef} className="flex items-center justify-center" />
        </div>
      </div>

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

      {!loading && !error && (
        <div className="absolute bottom-3 left-1/2 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1 rounded-full border border-slate-300 bg-white/95 px-2 py-1 shadow-lg">
          {numPages > 1 && (
            <>
              <button
                type="button"
                onClick={() => setPageNumber((page) => Math.max(1, page - 1))}
                disabled={pageNumber <= 1}
                aria-label="Halaman sebelumnya"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
              >
                <i className="fa-solid fa-chevron-left text-[11px]" aria-hidden />
              </button>
              <span className="min-w-12 text-center text-[11px] font-semibold text-slate-600">
                {pageNumber}/{numPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPageNumber((page) => Math.min(numPages, page + 1))
                }
                disabled={pageNumber >= numPages}
                aria-label="Halaman berikutnya"
                className="flex h-11 w-11 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
              >
                <i className="fa-solid fa-chevron-right text-[11px]" aria-hidden />
              </button>
              <span className="mx-1 h-6 w-px bg-slate-200" aria-hidden />
            </>
          )}

          <button
            type="button"
            onClick={() => setZoomClamped(zoom - ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Perkecil PDF"
            className="flex h-11 w-11 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
          >
            <i className="fa-solid fa-minus text-[11px]" aria-hidden />
          </button>

          <input
            type="range"
            min={MIN_ZOOM * 100}
            max={MAX_ZOOM * 100}
            step={10}
            value={zoomPercent}
            onChange={(event) => setZoomClamped(Number(event.target.value) / 100)}
            aria-label="Zoom PDF"
            className="h-11 w-24 accent-sentra-red"
          />

          <button
            type="button"
            onClick={() => setZoomClamped(zoom + ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Perbesar PDF"
            className="flex h-11 w-11 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:text-slate-300"
          >
            <i className="fa-solid fa-plus text-[11px]" aria-hidden />
          </button>

          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Kembalikan zoom ke pas"
            className="min-w-14 rounded-full px-2 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            {zoomPercent}%
          </button>
        </div>
      )}
    </div>
  );
}
