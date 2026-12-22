"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import Link from "next/link";
import type { Template } from "@pdfme/common";
import type { Designer } from "@pdfme/ui";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import {
  PDFME_TEMPLATES,
  getPdfmeTemplateDefinition,
} from "../engines/pdfme/templates";
import {
  PDFME_TEMPLATE_JSON_VERSION,
  normalizePdfmePages,
  parseSavedPdfmeTemplate,
  pdfmeTemplateApiUrl,
  type SavedPdfmeTemplate,
} from "../engines/pdfme/template-json";
import { resolvePdfmeFields, type PdfmeTemplateSource } from "../engines/pdfme/template-source";
import { loadPdfmeFonts } from "../engines/pdfme/fonts";

type TemplateFields = Template["schemas"];
type SaveState =
  | { kind: "idle"; text: string }
  | { kind: "ok"; text: string }
  | { kind: "error"; text: string };

const MODELS = Object.keys(PDFME_TEMPLATES);

const MODEL_LABELS: Record<string, string> = {
  B1: "B.1 — Formulir Laporan",
  B3: "B.3 — Tanda Bukti Penyampaian Laporan",
  B3_1: "B.3.1 — Tanda Bukti Perbaikan Laporan",
  B4: "B.4 — Pencabutan Laporan",
  PSPP1: "PSPP 1 — Permohonan Penyelesaian Sengketa",
  PSPP2: "PSPP 2 — Surat Kuasa Khusus",
  PSPP3: "PSPP 3 — Tanda Terima Dokumen",
  PSPP4: "PSPP 4 — Berita Acara Verifikasi Permohonan",
  PSPP5: "PSPP 5 — Berita Acara Verifikasi Hasil Perbaikan",
  PSPP6: "PSPP 6 — Pemberitahuan Registrasi Permohonan",
  PSPP7: "PSPP 7 — Pemberitahuan Permohonan Tidak Dapat Diterima",
  PSPP10: "PSPP 10 — Daftar Alat Bukti",
  PSPP11: "PSPP 11 — Putusan Gugur Permohonan Pihak Terkait",
  PSPP12: "PSPP 12 — Pemberitahuan Status Permohonan Pihak Terkait",
  PSPP13: "PSPP 13 — Surat Panggilan Mediasi/Adjudikasi",
  PSPP14: "PSPP 14 — Jadwal Pelaksanaan Penyelesaian Sengketa",
  PSPP15: "PSPP 15 — Berita Acara Keterangan Ahli",
  PSPP16: "PSPP 16 — Berita Acara Keterangan Saksi",
  PSPP17: "PSPP 17 — Berita Acara Mediasi",
  PSPP18: "PSPP 18 — Berita Acara Adjudikasi",
  PSPP19:
    "PSPP 19 — Putusan Terjadinya Kesepakatan Penyelesaian Sengketa",
  PSPP20:
    "PSPP 20 — Putusan Gugur Penyelesaian Sengketa Proses Pemilu",
  PSPP21: "PSPP 21 — Putusan Penyelesaian Sengketa Proses Pemilu",
  PSPP22: "PSPP 22 — Formulir Penyelesaian Sengketa Antarpeserta Pemilu",
  PSPP23: "PSPP 23 — Petikan Putusan Penyelesaian Sengketa Proses Pemilu",
  PSPP24: "PSPP 24 — Buku Penerimaan Permohonan",
  PSPP25: "PSPP 25 — Buku Register Permohonan Penyelesaian Sengketa",
  PSPP26:
    "PSPP 26 — Tanda Terima Salinan Putusan Penyelesaian Sengketa Proses Pemilu",
  PSPP27:
    "PSPP 27 — Buku Pencatatan Penyelesaian Sengketa Antarpeserta Pemilu",
};

function fieldCountOf(template: Template) {
  return template.schemas.reduce((total, page) => total + page.length, 0);
}

export function PaperTemplateEditor({
  initialModel,
  models,
  embedded = false,
}: {
  initialModel?: string;
  /** Batasi model yang bisa dipilih (dipakai di Pengaturan > Format Formulir). */
  models?: string[];
  /** Tampilan ringkas tanpa judul halaman untuk ditanam di halaman lain. */
  embedded?: boolean;
}) {
  const availableModels =
    models && models.length > 0
      ? models.filter((item) => PDFME_TEMPLATES[item])
      : MODELS;
  const firstModel = availableModels[0] ?? "B3";
  const [model, setModel] = useState(
    initialModel && PDFME_TEMPLATES[initialModel] && availableModels.includes(initialModel)
      ? initialModel
      : firstModel,
  );
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fieldCount, setFieldCount] = useState(0);
  const [source, setSource] = useState<PdfmeTemplateSource>("builtin");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<SaveState>({ kind: "idle", text: "" });
  const [reloadKey, setReloadKey] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const designerRef = useRef<Designer | null>(null);
  const basePdfRef = useRef<Template["basePdf"] | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let instance: Designer | null = null;
    const definition = getPdfmeTemplateDefinition(model);

    setLoading(true);
    setReady(false);
    setError("");
    setDirty(false);
    setStatus({ kind: "idle", text: "" });

    if (!definition) {
      setLoading(false);
      setError(`Template pdfme untuk ${model} belum terdaftar.`);
      return;
    }

    const container = containerRef.current;
    if (!container) {
      setLoading(false);
      setError("Wadah editor tidak ditemukan.");
      return;
    }
    container.innerHTML = "";

    (async () => {
      try {
        const [ui, engine, fonts, basePdf] = await Promise.all([
          import("@pdfme/ui"),
          import("../engines/pdfme/plugins"),
          loadPdfmeFonts(),
          definition.basePdf
            ? Promise.resolve(definition.basePdf)
            : fetch(definition.basePdfUrl!, { credentials: "include" }).then(
                async (response) => {
                  if (!response.ok) {
                    throw new Error("Gagal memuat PDF blangko.");
                  }
                  return new Uint8Array(await response.arrayBuffer());
                },
              ),
        ]);

        const resolved = await resolvePdfmeFields(model, definition.fields);

        if (cancelled || !containerRef.current) return;

        instance = new ui.Designer({
          domContainer: containerRef.current,
          template: { basePdf, schemas: resolved.fields },
          plugins: engine.PDFME_PLUGINS,
          options: {
            lang: "en",
            zoomLevel: 1,
            maxZoom: 200,
            sidebarOpen: true,
            font: fonts,
          },
        });

        const mountedAt = Date.now();
        instance.onChangeTemplate((template) => {
          if (cancelled) return;
          setFieldCount(fieldCountOf(template));
          if (Date.now() - mountedAt < 750) return;
          setDirty(true);
          setStatus({ kind: "idle", text: "" });
        });

        basePdfRef.current = basePdf as Template["basePdf"];
        designerRef.current = instance;
        setSource(resolved.source);
        setFieldCount(resolved.fields.flat().length);
        setLoading(false);
        setReady(true);
      } catch (err) {
        if (cancelled) return;
        setLoading(false);
        setReady(false);
        setError(
          err instanceof Error
            ? err.message
            : "Gagal membuka editor template.",
        );
      }
    })();

    return () => {
      cancelled = true;
      designerRef.current = null;
      instance?.destroy();
      if (containerRef.current) containerRef.current.innerHTML = "";
    };
  }, [model, reloadKey]);

  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  function handleModelChange(event: ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value;
    if (next === model) return;
    if (
      dirty &&
      !window.confirm(
        "Ganti model? Perubahan yang belum disimpan akan hilang.",
      )
    ) {
      return;
    }
    setModel(next);
  }

  useEffect(() => {
    if (!initialModel || !PDFME_TEMPLATES[initialModel]) return;
    if (!availableModels.includes(initialModel)) return;
    setModel((current) => (current === initialModel ? current : initialModel));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialModel]);

  function handleDownload() {
    const designer = designerRef.current;
    if (!designer) return;

    const fields = normalizePdfmePages(designer.getTemplate().schemas);
    if (!fields) {
      setStatus({ kind: "error", text: "Field template tidak valid." });
      return;
    }

    const payload: SavedPdfmeTemplate = {
      version: PDFME_TEMPLATE_JSON_VERSION,
      model,
      updatedAt: new Date().toISOString(),
      fields,
    };
    const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `SENTRA_${model}_template.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus({ kind: "ok", text: "Template diunduh sebagai JSON." });
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const designer = designerRef.current;
    if (!designer) return;

    try {
      const parsed: unknown = JSON.parse(await file.text());
      const saved = parseSavedPdfmeTemplate(parsed, model);
      const rawFields = (parsed as { fields?: unknown } | null)?.fields;
      const fields: TemplateFields | null =
        saved?.fields ??
        normalizePdfmePages(rawFields) ??
        normalizePdfmePages(parsed);

      if (!fields) {
        throw new Error(
          `Berkas JSON tidak berisi field pdfme yang valid untuk ${model}.`,
        );
      }

      designer.updateTemplate({
        basePdf: (basePdfRef.current ??
          designer.getTemplate().basePdf) as Template["basePdf"],
        schemas: fields,
      });
      setFieldCount(fields.flat().length);
      setDirty(true);
      setStatus({
        kind: "ok",
        text: `Template diimpor: ${fields.flat().length} field. Simpan untuk menerapkan.`,
      });
    } catch (err) {
      setStatus({
        kind: "error",
        text:
          err instanceof Error ? err.message : "Gagal membaca berkas JSON.",
      });
    }
  }

  async function handleSave() {
    const designer = designerRef.current;
    if (!designer) return;

    const fields = normalizePdfmePages(designer.getTemplate().schemas);
    if (!fields) {
      setStatus({ kind: "error", text: "Field template tidak valid." });
      return;
    }

    setSaving(true);
    setStatus({ kind: "idle", text: "" });

    try {
      const response = await fetch(pdfmeTemplateApiUrl(model), {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields }),
      });
      const body = (await response.json().catch(() => null)) as {
        message?: string;
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(
          body?.message || body?.error || "Gagal menyimpan template.",
        );
      }

      setSource("saved");
      setFieldCount(fields.flat().length);
      setDirty(false);
      setStatus({
        kind: "ok",
        text: `Template ${model} tersimpan: ${fields.flat().length} field.`,
      });
    } catch (err) {
      setStatus({
        kind: "error",
        text: err instanceof Error ? err.message : "Gagal menyimpan template.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    const hasSaved = source === "saved";
    const message = hasSaved
      ? "Hapus template tersimpan dan kembali ke template sebelumnya?"
      : "Muat ulang template? Perubahan yang belum disimpan akan hilang.";
    if (!window.confirm(message)) return;

    try {
      if (hasSaved) {
        const response = await fetch(pdfmeTemplateApiUrl(model), {
          method: "DELETE",
          credentials: "include",
        });
        if (!response.ok) {
          throw new Error("Gagal menghapus template tersimpan.");
        }
      }
      setStatus({ kind: "ok", text: "Template dimuat ulang." });
      setReloadKey((key) => key + 1);
    } catch (err) {
      setStatus({
        kind: "error",
        text: err instanceof Error ? err.message : "Gagal memuat ulang.",
      });
    }
  }

  return (
    <div
      data-testid="paper-template-editor"
      data-ready={ready ? "true" : "false"}
      data-model={model}
      className="space-y-3"
    >
      {!embedded && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/dev/paper-lab?model=${model}`}
              className="text-[11px] font-semibold text-slate-500 hover:text-sentra-red"
            >
              ← Lab PDF
            </Link>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              Editor Template pdfme
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
              Semua elemen—termasuk kop logo, kotak model, label, tabel, dan
              isian—adalah field pdfme yang bisa digeser dan diedit. Toolbar kiri
              berisi Teks, Tabel, Gambar, Garis, Kotak, Elips, Tanda Tangan, SVG,
              dan QR. Untuk teks panjang, aktifkan{" "}
              <span className="font-semibold text-slate-700">Overflow: expand</span>{" "}
              di panel kanan. Klik{" "}
              <span className="font-semibold text-slate-700">Simpan ke proyek</span>{" "}
              agar hasilnya dipakai generator PDF. Halaman ini hanya aktif saat
              development.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-2">
        {!embedded && (
          <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-600">
            Model
            <select
              id="paperEditorModel"
              value={model}
              onChange={handleModelChange}
              className="h-8 min-w-[220px] rounded-md border border-slate-300 bg-white px-2.5 text-xs font-normal text-slate-800"
            >
              {availableModels.map((item) => (
                <option key={item} value={item}>
                  {MODEL_LABELS[item] ?? item}
                </option>
              ))}
            </select>
          </label>
        )}

        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={handleDownload}
          disabled={!ready}
        >
          Unduh JSON
        </Button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleImport}
        />
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => fileInputRef.current?.click()}
          disabled={!ready}
        >
          Impor
        </Button>

        <Button
          type="button"
          size="sm"
          onClick={handleSave}
          loading={saving}
          disabled={!ready || loading}
        >
          Simpan ke proyek
        </Button>

        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={handleReset}
          disabled={!ready}
        >
          Reset
        </Button>
      </div>

      <div
        className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-600"
        aria-live="polite"
      >
        <span
          className={cn(
            "rounded-full px-2 py-0.5 font-semibold",
            source === "saved"
              ? "bg-emerald-50 text-emerald-700"
              : source === "project"
                ? "bg-sky-50 text-sky-700"
                : "bg-slate-100 text-slate-600",
          )}
        >
          {source === "saved"
            ? "Template tersimpan"
            : source === "project"
              ? "Template proyek"
              : "Template bawaan"}
        </span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold">
          {fieldCount} field
        </span>
        {dirty && (
          <span className="rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
            Belum disimpan
          </span>
        )}
        {status.kind !== "idle" && (
          <span
            role={status.kind === "error" ? "alert" : "status"}
            className={cn(
              "font-medium",
              status.kind === "error" ? "text-red-600" : "text-emerald-700",
            )}
          >
            {status.text}
          </span>
        )}
        {status.kind === "idle" && (
          <span className="ml-auto text-slate-400">
            Hasil edit disimpan ke pengaturan template aplikasi
          </span>
        )}
      </div>

      <div className="relative overflow-hidden rounded-lg border border-slate-300 bg-slate-200">
        <style>{`
          [data-testid="paper-template-designer"] .pdfme-designer-canvas div[style*="background: rgb(255, 77, 79)"] {
            background: rgba(15, 23, 42, 0.04) !important;
            opacity: 1 !important;
          }
        `}</style>
        <div
          ref={containerRef}
          data-testid="paper-template-designer"
          className="h-[calc(100dvh-15rem)] min-h-[520px] w-full"
        />

        {(loading || error) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-100/95 p-6 text-center">
            {error ? (
              <>
                <p role="alert" className="max-w-lg text-xs text-red-700">
                  {error}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setReloadKey((key) => key + 1)}
                >
                  Coba lagi
                </Button>
              </>
            ) : (
              <>
                <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
                <p className="text-xs text-slate-500">
                  Memuat editor pdfme dan blangko {model}…
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
