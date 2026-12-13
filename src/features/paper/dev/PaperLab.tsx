"use client";

import { useState } from "react";
import Link from "next/link";
import { PdfCanvasPreview } from "../components/PdfCanvasPreview";
import { usePdfmePaper } from "../hooks/use-pdfme-paper";
import { PAPER_SAMPLES, getPaperSample } from "./paper-samples";

export function PaperLab({ initialModel }: { initialModel?: string }) {
  const firstModel =
    initialModel && getPaperSample(initialModel) ? initialModel : "B3";
  const [model, setModel] = useState(firstModel);
  const sample = getPaperSample(model) ?? PAPER_SAMPLES[0];
  const paper = usePdfmePaper(model, sample.data);

  return (
    <div className="space-y-5" data-testid="paper-lab">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sentra-red">
          Lab Renderer
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
          PDF pdfme
        </h1>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-500">
          Halaman development untuk melihat hasil PDF pdfme. Hanya dokumen yang
          sudah punya template yang bisa dirender.
        </p>
        <Link
          href={`/dev/paper-editor?model=${model}`}
          className="mt-3 inline-flex h-8 items-center rounded-md border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-50"
        >
          Buka editor template
        </Link>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-600">
            Model
            <select
              id="paperLabModel"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              className="min-w-[280px] rounded border border-slate-300 bg-white px-3 py-2 text-xs font-normal text-slate-800"
            >
              {PAPER_SAMPLES.map((item) => (
                <option key={item.model} value={item.model}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <span
            data-testid="paper-lab-status"
            data-status={paper.rendering ? "loading" : paper.error ? "error" : "ready"}
            data-model={model}
            className="rounded bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600"
          >
            {paper.rendering ? "Menyiapkan…" : paper.error ? "Gagal" : "Siap"}
          </span>

          {paper.pdfUrl && !paper.error && (
            <a
              id="paperLabDownloadPdfme"
              href={paper.pdfUrl}
              download={`SENTRA_${model}_pdfme.pdf`}
              className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-900"
            >
              Unduh PDF pdfme
            </a>
          )}
        </div>

        {paper.error && (
          <p className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {paper.error}
          </p>
        )}
      </div>

      {paper.pdfUrl && !paper.error ? (
        <div
          data-testid="pdfme-preview"
          className="h-[900px] w-full overflow-hidden rounded-lg border border-slate-300 bg-slate-200"
        >
          <PdfCanvasPreview pdfUrl={paper.pdfUrl} />
        </div>
      ) : (
        <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500">
          {paper.rendering ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
              Membuat PDF {sample.label}…
            </span>
          ) : (
            paper.error || "Pilih dokumen yang sudah punya template pdfme."
          )}
        </div>
      )}
    </div>
  );
}
