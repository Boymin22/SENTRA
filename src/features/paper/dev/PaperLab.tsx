"use client";

import { useEffect, useRef, useState } from "react";
import { PaperSheet } from "../components/PaperSheet";
import { hasPdfmeTemplate, generatePdfmeBlob } from "../engines/pdfme/generate";
import { renderPaperHTML } from "../lib/render-paper";
import { PAPER_SAMPLES, getPaperSample } from "./paper-samples";

type Engine = "html" | "pdfme";
type Status = "loading" | "ready" | "error";

interface LabMetrics {
  sheets: number;
  fields: number;
  width: number;
  height: number;
  paperWidth: string;
  paperHeight: string;
  fieldsOutside: string[];
}

export function PaperLab({ initialModel }: { initialModel?: string }) {
  const firstModel =
    initialModel && getPaperSample(initialModel) ? initialModel : "B4";
  const [model, setModel] = useState(firstModel);
  const [engine, setEngine] = useState<Engine>("html");
  const [html, setHtml] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState("");
  const [metrics, setMetrics] = useState<LabMetrics | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const sample = getPaperSample(model) ?? PAPER_SAMPLES[0];

  useEffect(() => {
    if (engine !== "html") return;
    let active = true;
    setStatus("loading");
    setError("");
    setHtml("");
    setMetrics(null);

    renderPaperHTML({ model, data: sample.data })
      .then((next) => {
        if (!active) return;
        setHtml(next);
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setStatus("error");
        setError(err instanceof Error ? err.message : "Gagal merender dokumen.");
      });

    return () => {
      active = false;
    };
  }, [engine, model, sample.data]);

  useEffect(() => {
    if (engine !== "pdfme") return;
    let active = true;
    let objectUrl = "";
    setStatus("loading");
    setError("");
    setPdfUrl("");

    if (!hasPdfmeTemplate(model)) {
      setStatus("error");
      setError(`Template pdfme untuk ${model} belum tersedia.`);
      return;
    }

    generatePdfmeBlob(model, sample.data)
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setStatus("error");
        setError(err instanceof Error ? err.message : "Gagal membuat PDF pdfme.");
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [engine, model, sample.data]);

  useEffect(() => {
    if (engine !== "html" || !html || !sheetRef.current) return;
    const root = sheetRef.current;
    const f4Sheet = root.querySelector<HTMLElement>(".f4-sheet");
    const psppDoc = root.querySelector<HTMLElement>(".pspp-doc");

    if (f4Sheet) {
      const rect = f4Sheet.getBoundingClientRect();
      const fields = Array.from(f4Sheet.querySelectorAll<HTMLElement>("[data-field]"));
      setMetrics({
        sheets: root.querySelectorAll(".f4-sheet").length,
        fields: fields.length,
        width: rect.width,
        height: rect.height,
        paperWidth: "215mm",
        paperHeight: "330mm",
        fieldsOutside: fieldsOutside(fields, f4Sheet),
      });
      return;
    }

    if (psppDoc) {
      const page = psppDoc.querySelector<HTMLElement>(".page") || psppDoc;
      const rect = page.getBoundingClientRect();
      const fields = Array.from(psppDoc.querySelectorAll<HTMLElement>("[data-field]"));
      setMetrics({
        sheets: psppDoc.querySelectorAll(".page").length,
        fields: fields.length,
        width: rect.width,
        height: rect.height,
        paperWidth: `${psppDoc.dataset.kertasLebarMm || "?"}mm`,
        paperHeight: `${psppDoc.dataset.kertasTinggiMm || "?"}mm`,
        fieldsOutside: fieldsOutside(fields, page),
      });
    }
  }, [engine, html]);

  function pilihModel(next: string) {
    setModel(next);
    if (!hasPdfmeTemplate(next)) setEngine("html");
  }

  return (
    <div className="space-y-5" data-testid="paper-lab">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sentra-red">
          Lab Renderer
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
          Perbandingan Kertas
        </h1>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-500">
          Halaman development untuk membandingkan renderer HTML dengan engine
          pdfme. Tidak dipakai di produksi.
        </p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-600">
            Model
            <select
              id="paperLabModel"
              value={model}
              onChange={(event) => pilihModel(event.target.value)}
              className="min-w-[280px] rounded border border-slate-300 bg-white px-3 py-2 text-xs font-normal text-slate-800"
            >
              {PAPER_SAMPLES.map((item) => (
                <option key={item.model} value={item.model}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-600">
            Engine
            <select
              id="paperLabEngine"
              value={engine}
              onChange={(event) => setEngine(event.target.value as Engine)}
              className="min-w-[180px] rounded border border-slate-300 bg-white px-3 py-2 text-xs font-normal text-slate-800"
            >
              <option value="html">HTML (sekarang)</option>
              <option value="pdfme" disabled={!hasPdfmeTemplate(model)}>
                pdfme (percobaan)
              </option>
            </select>
          </label>

          <span
            data-testid="paper-lab-status"
            data-status={status}
            data-engine={engine}
            data-model={model}
            className="rounded bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600"
          >
            {status === "loading" ? "Menyiapkan…" : status === "ready" ? "Siap" : "Gagal"}
          </span>
        </div>

        {error && (
          <p className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        {metrics && engine === "html" && (
          <dl className="mt-4 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-3 lg:grid-cols-6">
            <Metric label="Lembar" value={String(metrics.sheets)} />
            <Metric label="Field" value={String(metrics.fields)} />
            <Metric label="Lebar" value={`${metrics.width.toFixed(1)} px`} />
            <Metric label="Tinggi" value={`${metrics.height.toFixed(1)} px`} />
            <Metric label="Kertas" value={`${metrics.paperWidth} × ${metrics.paperHeight}`} />
            <Metric
              label="Di luar kertas"
              value={metrics.fieldsOutside.length ? metrics.fieldsOutside.join(", ") : "Tidak ada"}
              danger={metrics.fieldsOutside.length > 0}
            />
          </dl>
        )}
      </div>

      <div ref={sheetRef}>
        {engine === "html" && (
          status === "loading" && !html ? (
            <div className="flex min-h-[280px] items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white text-xs text-slate-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
              Merender {sample.label}…
            </div>
          ) : (
            <PaperSheet html={html} />
          )
        )}

        {engine === "pdfme" && (
          status === "loading" ? (
            <div className="flex min-h-[280px] items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white text-xs text-slate-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
              Membuat PDF vektor {sample.label}…
            </div>
          ) : pdfUrl ? (
            <div className="space-y-2">
              <div className="flex justify-end">
                <a
                  id="paperLabDownloadPdfme"
                  href={pdfUrl}
                  download={`SENTRA_${model}_pdfme.pdf`}
                  className="rounded bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-900"
                >
                  Unduh PDF pdfme
                </a>
              </div>
              <iframe
                title="PDF pdfme"
                src={pdfUrl}
                className="h-[900px] w-full rounded-lg border border-slate-300 bg-white"
              />
            </div>
          ) : null
        )}
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  danger = false,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5">
      <dt className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </dt>
      <dd className={danger ? "font-semibold text-red-600" : "font-semibold text-slate-700"}>
        {value}
      </dd>
    </div>
  );
}

function fieldsOutside(fields: HTMLElement[], container: HTMLElement) {
  const bounds = container.getBoundingClientRect();
  const tolerance = 2;
  return fields
    .filter((field) => {
      const rect = field.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return false;
      return (
        rect.left < bounds.left - tolerance ||
        rect.right > bounds.right + tolerance ||
        rect.top < bounds.top - tolerance ||
        rect.bottom > bounds.bottom + tolerance
      );
    })
    .map((field) => field.getAttribute("data-field") || "?");
}
