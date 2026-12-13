"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";
import { createDocument } from "@/lib/api/documents";
import { renderPaperHTML } from "@/features/paper/lib/render-paper";
import { LaporanForm } from "./LaporanForm";
import { LaporanPreview } from "./LaporanPreview";
import { PsppInputView } from "./PsppInputView";
import { useLaporanSchema } from "../hooks/use-laporan-schema";
import { useLivePaper } from "../hooks/use-live-paper";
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
  const [model, setModel] = useState("B1");
  const [data, setData] = useState<Record<string, string>>({});
  const [tanggal, setTanggal] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [message, setMessage] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);
  const [paperEditing, setPaperEditing] = useState(false);
  const [paperEditHtml, setPaperEditHtml] = useState("");

  const { schemas, error: schemaError } = useLaporanSchema();
  const sections = schemas?.[model] ?? [];

  useEffect(() => {
    setTanggal(formatTanggal(new Date()));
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

  const livePaper = useLivePaper(model, paperData);

  function resetDocument() {
    setData({});
    setMessage("");
    setSaveError("");
    setSavedId(null);
    setPaperEditing(false);
    setPaperEditHtml("");
  }

  function handleCategory(next: Category) {
    setCategory(next);
    if (next === "pelanggaran") setModel("B1");
    resetDocument();
  }

  function handleModel(next: string) {
    setModel(next);
    resetDocument();
  }

  function togglePaperEditing() {
    if (paperEditing) {
      setPaperEditing(false);
      return;
    }
    if (!livePaper.html) return;
    setPaperEditHtml(livePaper.html);
    setPaperEditing(true);
  }

  async function handleSave() {
    setSaveError("");
    setMessage("");
    setSavedId(null);

    const nomor = String(data.nomor || data.nomor_tbpl || "").trim();
    const pelapor = String(
      data.pelapor_nama || data.pelapor || data.nama || "",
    ).trim();

    if (!nomor) {
      setSaveError("Nomor Formulir / Surat wajib diisi.");
      return;
    }
    if (!pelapor) {
      setSaveError("Nama Pelapor / Pemohon wajib diisi.");
      return;
    }

    setSaving(true);
    try {
      const snapshotHtml = await renderPaperHTML({
        model,
        data: paperData,
      });
      const doc = await createDocument({
        category,
        model,
        modelLabel: getLaporanModel(model)?.label || model,
        nomor,
        pelapor,
        tanggal,
        data: paperData,
        snapshotHtml,
      });
      setSavedId(doc.id);
      setMessage(`Dokumen ${nomor} berhasil disimpan ke arsip.`);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Gagal menyimpan dokumen.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sentra-red">
          Input Laporan
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
          {category === "pelanggaran" ? "Formulir Pelanggaran" : "Formulir Sengketa"}
        </h1>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
          {category === "pelanggaran"
            ? "Isi formulir di panel kiri; pratinjau F4 diperbarui otomatis. Simpan untuk menambahkan dokumen ke arsip."
            : "Pilih blangko PSPP, isi kolom yang tersedia, lalu simpan ke arsip sengketa."}
        </p>
      </div>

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
              <Field label="Formulir" htmlFor="inputModel" className="min-w-[240px] flex-1">
                <select
                  id="inputModel"
                  value={model}
                  onChange={(event) => handleModel(event.target.value)}
                  className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sentra-red focus:ring-2 focus:ring-sentra-red/15"
                >
                  {PELANGGARAN_MODELS.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Tanggal Laporan" htmlFor="inputTanggal" className="min-w-[240px] flex-1">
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
        <PsppInputView />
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

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
            <div className="space-y-4">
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
                  disabled={saving || paperEditing}
                  onChange={(key, value) =>
                    setData((current) => ({ ...current, [key]: value }))
                  }
                />
              )}

              <div className="flex flex-wrap items-center gap-2">
                <Button onClick={handleSave} loading={saving} disabled={sections.length === 0}>
                  <i className="fa-solid fa-floppy-disk text-xs" aria-hidden />
                  Simpan ke Arsip
                </Button>
                <Button
                  variant="secondary"
                  onClick={togglePaperEditing}
                  disabled={saving || (!paperEditing && !livePaper.html)}
                >
                  <i
                    className={`fa-solid ${paperEditing ? "fa-list" : "fa-pen"} text-xs`}
                    aria-hidden
                  />
                  {paperEditing ? "Selesai Edit Kertas" : "Edit di Kertas"}
                </Button>
                <Button variant="secondary" onClick={resetDocument} disabled={saving}>
                  Kosongkan
                </Button>
              </div>
            </div>

            <div className="self-start xl:sticky xl:top-20">
              <LaporanPreview
                html={paperEditing ? paperEditHtml : livePaper.html}
                rendering={livePaper.rendering}
                error={livePaper.error}
                editable={paperEditing}
                onFieldChange={(key, value) =>
                  setData((current) => ({ ...current, [key]: value }))
                }
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
