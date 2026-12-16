"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import SaveAnimationOverlay, {
  type SaveOverlayStatus,
} from "@/components/SaveAnimationOverlay";
import { cn } from "@/lib/utils/cn";
import { playSaveSound } from "@/lib/utils/save-sound";
import { createDocument } from "@/lib/api/documents";
import { listStaffSigners } from "@/lib/api/staff";
import { hasPdfmeTemplate } from "@/features/paper/engines/pdfme/generate";
import { usePdfmePaper } from "@/features/paper/hooks/use-pdfme-paper";
import { LaporanForm } from "./LaporanForm";
import { LaporanPreview } from "./LaporanPreview";
import { useLaporanSchema } from "../hooks/use-laporan-schema";
import { PELANGGARAN_MODELS, getLaporanModel } from "../lib/model-labels";

type Category = "pelanggaran" | "sengketa";

function formatTanggal(date: Date) {
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function InputView() {
  const [category, setCategory] = useState<Category>("pelanggaran");
  const [model, setModel] = useState("B3");
  const [data, setData] = useState<Record<string, string>>({});
  const [tanggal, setTanggal] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveOverlayStatus>("idle");
  const [saveError, setSaveError] = useState("");
  const [message, setMessage] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);
  const [staffOptions, setStaffOptions] = useState<string[] | null>(null);

  const finishSaveOverlay = useCallback(() => setSaveStatus("idle"), []);

  const { schemas, error: schemaError } = useLaporanSchema();
  const sections = schemas?.[model] ?? [];

  useEffect(() => {
    setTanggal(formatTanggal(new Date()));
  }, []);

  useEffect(() => {
    let active = true;
    void listStaffSigners()
      .then((signers) => {
        if (!active) return;
        setStaffOptions(signers.map((signer) => signer.nama));
      })
      .catch(() => {
        // Daftar pegawai opsional: bila gagal dimuat, field penerima
        // tetap bisa diisi sebagai teks biasa.
        if (active) setStaffOptions([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const paperData = useMemo(
    () => ({
      ...data,
      tanggal: data.tanggal || tanggal,
      dilaporkan_tgl: data.dilaporkan_tgl || tanggal,
      hari_tgl_lapor: data.hari_tgl_lapor || tanggal,
      hari_tgl: data.hari_tgl || tanggal,
      tempat_tgl_ttd: data.tempat_tgl_ttd || tanggal,
    }),
    [data, tanggal],
  );

  const livePaper = usePdfmePaper(model, paperData);

  function resetDocument() {
    setData({});
    setMessage("");
    setSaveError("");
    setSavedId(null);
  }

  function handleCategory(next: Category) {
    setCategory(next);
    if (next === "pelanggaran" && !hasPdfmeTemplate(model)) setModel("B3");
    resetDocument();
  }

  function handleModel(next: string) {
    if (!hasPdfmeTemplate(next)) return;
    setModel(next);
    resetDocument();
  }

  async function handleSave() {
    setSaveError("");
    setMessage("");
    setSavedId(null);

    const nomor = String(data.nomor || data.nomor_tbpl || "").trim();
    const pelapor = String(
      data.pelapor_nama || data.pelapor || data.nama || "",
    ).trim();
    const penerima = String(data.penerima || data.ttd_penerima || "").trim();

    if (!nomor) {
      setSaveError("Nomor Formulir / Surat wajib diisi.");
      return;
    }
    if (!pelapor) {
      setSaveError("Nama Pelapor / Pemohon wajib diisi.");
      return;
    }
    if (!livePaper.supported) {
      setSaveError("Dokumen ini belum memiliki template pdfme.");
      return;
    }

    setSaveStatus("saving");
    playSaveSound("saving");
    setSaving(true);
    try {
      const doc = await createDocument({
        category,
        model,
        modelLabel: getLaporanModel(model)?.label || model,
        nomor,
        pelapor,
        penerima: penerima || undefined,
        tanggal,
        data: paperData,
        snapshotHtml: null,
      });
      setSavedId(doc.id);
      setMessage(`Dokumen ${nomor} berhasil disimpan ke arsip.`);
      setSaveStatus("success");
    } catch (err) {
      setSaveStatus("idle");
      playSaveSound("error");
      setSaveError(
        err instanceof Error ? err.message : "Gagal menyimpan dokumen.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 xl:h-full xl:min-h-0 xl:flex-row xl:overflow-hidden">
      <div className="flex min-w-0 flex-col gap-4 xl:h-full xl:min-h-0 xl:w-[42%] xl:shrink-0">
        <Card>
          <CardContent className="flex flex-wrap items-end gap-4">
            <div>
              <p className="mb-1.5 text-[11px] font-semibold text-slate-600">Kategori</p>
              <div className="flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
                {(
                  [
                    ["pelanggaran", "Pelanggaran"],
                    ["sengketa", "Sengketa"],
                  ] as Array<[Category, string]>
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => handleCategory(value)}
                    className={cn(
                      "rounded px-3 py-1.5 text-[11px] font-semibold transition",
                      category === value
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500 hover:text-slate-800",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {category === "pelanggaran" && (
              <>
                <Field label="Formulir" htmlFor="inputModel" className="min-w-[220px] flex-1">
                  <select
                    id="inputModel"
                    value={model}
                    onChange={(event) => handleModel(event.target.value)}
                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sentra-red focus:ring-2 focus:ring-sentra-red/15"
                  >
                    {PELANGGARAN_MODELS.map((option) => {
                      const supported = hasPdfmeTemplate(option.code);
                      return (
                        <option key={option.code} value={option.code} disabled={!supported}>
                          {option.label}
                          {supported ? "" : " (template pdfme belum tersedia)"}
                        </option>
                      );
                    })}
                  </select>
                </Field>

                <Field label="Tanggal Laporan" htmlFor="inputTanggal" className="min-w-[220px] flex-1">
                  <Input
                    id="inputTanggal"
                    value={tanggal}
                    onChange={(event) => setTanggal(event.target.value)}
                    placeholder="Senin, 2 November 2026"
                  />
                </Field>
              </>
            )}
          </CardContent>
        </Card>

        {category === "sengketa" ? (
          <Card>
            <CardContent className="space-y-2 py-10 text-center text-xs text-slate-600">
              <p className="font-semibold text-slate-800">
                Blangko PSPP belum tersedia dalam pdfme.
              </p>
              <p>
                Template pdfme PSPP 1–27 belum dibuat. Setelah template tersedia,
                form dan pratinjau PDF akan muncul di sini.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {schemaError && <Alert tone="error">{schemaError}</Alert>}
            {saveError && <Alert tone="error">{saveError}</Alert>}
            {message && (
              <Alert tone="success">
                {message}{" "}
                {savedId && (
                  <Link href="/arsip" className="font-semibold underline underline-offset-2">
                    Buka Arsip
                  </Link>
                )}
              </Alert>
            )}

            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <div
                data-testid="laporan-form-scroll"
                className="min-h-0 xl:flex-1 xl:overflow-y-auto xl:pr-2"
              >
                {sections.length === 0 ? (
                  <Card>
                    <CardContent className="flex items-center justify-center gap-2 py-16 text-xs text-slate-500">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
                      Memuat formulir…
                    </CardContent>
                  </Card>
                ) : (
                  <LaporanForm
                    sections={sections}
                    data={data}
                    disabled={saving}
                    staffOptions={staffOptions ?? []}
                    staffLoading={staffOptions === null}
                    onChange={(key, value) =>
                      setData((current) => ({ ...current, [key]: value }))
                    }
                  />
                )}
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Button
                  onClick={handleSave}
                  loading={saving}
                  disabled={sections.length === 0 || !livePaper.supported}
                >
                  <i className="fa-solid fa-floppy-disk text-xs" aria-hidden />
                  Simpan ke Arsip
                </Button>
                <Button variant="secondary" onClick={resetDocument} disabled={saving}>
                  Kosongkan
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      <div
        data-testid="laporan-preview-panel"
        className="min-w-0 xl:h-full xl:min-h-0 xl:flex-1"
      >
        {category === "sengketa" ? (
          <div className="flex h-[70vh] items-center justify-center rounded-lg border border-slate-200 bg-slate-200 p-6 text-center text-xs text-slate-500 xl:h-full">
            Pratinjau PDF PSPP belum tersedia.
          </div>
        ) : (
          <LaporanPreview
            pdfUrl={livePaper.pdfUrl}
            rendering={livePaper.rendering}
            error={livePaper.error}
          />
        )}
      </div>

      <SaveAnimationOverlay
        status={saveStatus}
        onFinish={finishSaveOverlay}
      />
    </div>
  );
}
