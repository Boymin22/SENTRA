"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { createDocument } from "@/lib/api/documents";
import { renderPaperHTML } from "@/features/paper/lib/render-paper";
import { LaporanPreview } from "./LaporanPreview";
import { PsppForm } from "./PsppForm";
import { useLivePaper } from "../hooks/use-live-paper";
import { usePsppSchema } from "../hooks/use-pspp-schema";

function formatTanggal(date: Date) {
  return date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function namaPemohon(data: Record<string, string>, namaKeys: string[]) {
  return (
    namaKeys
      .map((key) => data[key])
      .find((value) => String(value || "").trim()) || ""
  );
}

export function PsppInputView() {
  const [model, setModel] = useState("PSPP1");
  const [data, setData] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [message, setMessage] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);
  const [paperEditing, setPaperEditing] = useState(false);
  const [paperEditHtml, setPaperEditHtml] = useState("");

  const { templates, sections, loading, error } = usePsppSchema(model);

  useEffect(() => {
    setTanggal(formatTanggal(new Date()));
  }, []);

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections
      .map((section) => ({
        ...section,
        fields: section.fields.filter((field) =>
          `${field.label} ${field.key}`.toLowerCase().includes(q),
        ),
      }))
      .filter((section) => section.fields.length > 0);
  }, [sections, query]);

  const selectedTemplate = templates.find((template) => template.code === model);
  const namaKeys = sections
    .flatMap((section) => section.fields)
    .filter((field) => /nama|pemohon|pelapor/i.test(field.label))
    .map((field) => field.key);
  const nama = namaPemohon(data, namaKeys);

  const paperData = useMemo(
    () => ({
      ...data,
      nomor: data.nomor || data.reg_1 || model,
      pemohon: data.pemohon || nama,
      pelapor_nama: data.pelapor_nama || nama,
      tanggal: data.tanggal || tanggal,
    }),
    [data, model, nama, tanggal],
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

  function handleModel(next: string) {
    setModel(next);
    setQuery("");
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

    if (!nama.trim()) {
      setSaveError("Isi minimal satu kolom nama pemohon/pelapor.");
      return;
    }

    const nomor = String(data.nomor || data.reg_1 || model).trim();
    setSaving(true);
    try {
      const snapshotHtml = await renderPaperHTML({ model, data: paperData });
      const doc = await createDocument({
        category: "sengketa",
        model,
        modelLabel: selectedTemplate?.label || model,
        nomor,
        pelapor: nama,
        tanggal,
        data: paperData,
        snapshotHtml,
      });
      setSavedId(doc.id);
      setMessage(`Blangko ${model} berhasil disimpan ke arsip.`);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Gagal menyimpan blangko PSPP.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sentra-gold">
          Penyelesaian Sengketa
        </p>
        <h2 className="mt-1 text-lg font-bold tracking-tight text-slate-900">
          Blangko PSPP
        </h2>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
          Pilih blangko, isi kolom yang tersedia, lalu simpan. Pratinjau F4
          mengikuti isian.
        </p>
      </div>

      <Card>
        <CardContent className="grid gap-4 lg:grid-cols-[1fr_1fr_1.2fr]">
          <Field label="Blangko PSPP" htmlFor="psppModel">
            <select
              id="psppModel"
              value={model}
              onChange={(event) => handleModel(event.target.value)}
              disabled={loading || saving}
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sentra-gold focus:ring-2 focus:ring-sentra-gold/15 disabled:bg-slate-100"
            >
              {templates.map((template) => (
                <option key={template.code} value={template.code}>
                  {template.code} — {template.short || template.label || template.code}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Tanggal Laporan" htmlFor="psppTanggal">
            <Input
              id="psppTanggal"
              value={tanggal}
              onChange={(event) => setTanggal(event.target.value)}
              placeholder="Senin, 2 November 2026"
            />
          </Field>

          <Field label="Cari Isian" htmlFor="psppSearch">
            <div className="relative">
              <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400" aria-hidden />
              <Input
                id="psppSearch"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari label atau nama kolom…"
                className="pl-8"
              />
            </div>
          </Field>
        </CardContent>
      </Card>

      {error && <Alert tone="error">{error}</Alert>}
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
          {loading ? (
            <Card>
              <CardContent className="flex items-center justify-center gap-2 py-16 text-xs text-slate-500">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-gold" />
                Memuat blangko PSPP…
              </CardContent>
            </Card>
          ) : filteredSections.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-xs text-slate-500">
                {sections.length === 0
                  ? "Blangko ini belum memiliki kolom isian."
                  : "Tidak ada kolom yang cocok dengan pencarian."}
              </CardContent>
            </Card>
          ) : (
            <PsppForm
              sections={filteredSections}
              data={data}
              disabled={saving || paperEditing}
              onChange={(key, value) =>
                setData((current) => ({ ...current, [key]: value }))
              }
            />
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={handleSave} loading={saving} disabled={loading || sections.length === 0}>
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
    </div>
  );
}
