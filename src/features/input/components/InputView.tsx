"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import {
  createDocument,
  updateDocument,
  uploadDocumentFile,
} from "@/lib/api/documents";
import { listStaffSigners } from "@/lib/api/staff";
import { hasPdfmeTemplate } from "@/features/paper/engines/pdfme/generate";
import { usePdfmePaper } from "@/features/paper/hooks/use-pdfme-paper";
import { FotoBuktiUploader, type FotoBuktiItem } from "./FotoBuktiUploader";
import { LaporanForm } from "./LaporanForm";
import { LaporanPreview } from "./LaporanPreview";
import { useLaporanSchema } from "../hooks/use-laporan-schema";
import {
  PELANGGARAN_MODELS,
  SENGKETA_MODELS,
  getLaporanModel,
} from "../lib/model-labels";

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
  const [fotoBukti, setFotoBukti] = useState<FotoBuktiItem[]>([]);
  const [fotoError, setFotoError] = useState("");
  const [messageTone, setMessageTone] = useState<"success" | "warning">(
    "success",
  );
  const fotoBuktiRef = useRef<FotoBuktiItem[]>([]);

  const finishSaveOverlay = useCallback(() => setSaveStatus("idle"), []);

  const { schemas, error: schemaError } = useLaporanSchema();
  const sections = schemas?.[model] ?? [];
  const modelOptions =
    category === "pelanggaran" ? PELANGGARAN_MODELS : SENGKETA_MODELS;
  const fotoSectionTitle = useMemo(() => {
    if (category !== "pelanggaran" || sections.length === 0) return null;
    return (
      sections.find((section) => /bukti|dokumen/i.test(section.title))?.title ??
      sections.find((section) => /isi|pencabutan/i.test(section.title))?.title ??
      sections[sections.length - 1]?.title ??
      null
    );
  }, [category, sections]);

  useEffect(() => {
    setTanggal(formatTanggal(new Date()));
  }, []);

  useEffect(() => {
    fotoBuktiRef.current = fotoBukti;
  }, [fotoBukti]);

  useEffect(
    () => () => {
      for (const item of fotoBuktiRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    },
    [],
  );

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

  const paperData = useMemo(() => {
    const merged: Record<string, string> = {
      ...data,
      tanggal: data.tanggal || tanggal,
      dilaporkan_tgl: data.dilaporkan_tgl || tanggal,
      hari_tgl_lapor: data.hari_tgl_lapor || tanggal,
      hari_tgl: data.hari_tgl || tanggal,
      tempat_tgl_ttd: data.tempat_tgl_ttd || tanggal,
    };
    const tanggalSurat = tanggal.replace(/^[^,]+,\s*/, "");
    if (!merged.pspp1_kota_tanggal) merged.pspp1_kota_tanggal = tanggalSurat;
    if (!merged.pspp2_kota_tanggal) merged.pspp2_kota_tanggal = tanggalSurat;
    if (!merged.pspp6_kota_tanggal) merged.pspp6_kota_tanggal = tanggalSurat;
    if (!merged.pspp7_kota_tanggal) merged.pspp7_kota_tanggal = tanggalSurat;
    if (!merged.pspp10_kota_tanggal) merged.pspp10_kota_tanggal = tanggalSurat;
    if (!merged.pspp12_kota_tanggal) merged.pspp12_kota_tanggal = tanggalSurat;
    if (!merged.pspp14_kota_tanggal) merged.pspp14_kota_tanggal = tanggalSurat;
    if (!merged.pspp26_kota_tanggal) merged.pspp26_kota_tanggal = tanggalSurat;
    return merged;
  }, [data, tanggal]);

  const livePaper = usePdfmePaper(model, paperData);

  function clearFotoBukti() {
    for (const item of fotoBuktiRef.current) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setFotoBukti([]);
    setFotoError("");
  }

  function handleAddFotoBukti(files: File[]) {
    setFotoError("");
    const accepted: FotoBuktiItem[] = [];
    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        setFotoError("Hanya berkas gambar yang dapat diunggah sebagai foto bukti.");
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        setFotoError(`Ukuran ${file.name} melebihi batas 10 MB.`);
        continue;
      }
      if (fotoBukti.length + accepted.length >= 8) {
        setFotoError("Maksimal 8 foto bukti untuk satu dokumen.");
        break;
      }
      accepted.push({
        id: `foto-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        caption: "",
      });
    }
    if (accepted.length > 0) {
      setFotoBukti((current) => [...current, ...accepted]);
    }
  }

  function handleRemoveFotoBukti(id: string) {
    setFotoBukti((current) => {
      const target = current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return current.filter((item) => item.id !== id);
    });
  }

  function handleFotoCaptionChange(id: string, caption: string) {
    setFotoBukti((current) =>
      current.map((item) => (item.id === id ? { ...item, caption } : item)),
    );
  }

  function resetDocument() {
    setData({});
    setMessage("");
    setMessageTone("success");
    setSaveError("");
    setSavedId(null);
    clearFotoBukti();
  }

  function handleCategory(next: Category) {
    setCategory(next);
    const options = next === "pelanggaran" ? PELANGGARAN_MODELS : SENGKETA_MODELS;
    if (!options.some((option) => option.code === model && hasPdfmeTemplate(option.code))) {
      const fallback =
        options.find((option) => hasPdfmeTemplate(option.code))?.code ??
        options[0]?.code ??
        model;
      setModel(fallback);
    }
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
    setMessageTone("success");
    setSavedId(null);

    const nomor = String(data.nomor || data.nomor_tbpl || "").trim();
    const pelapor = String(
      data.pelapor_nama ||
        data.pelapor ||
        data.nama ||
        data.pspp1_id_1 ||
        data.pspp2_p1_nama ||
        data.pspp6_id_1 ||
        data.pspp7_id_1 ||
        data.pspp11_id_1 ||
        data.pspp12_id_1 ||
        data.pspp13_nama ||
        data.pspp15_nama ||
        data.pspp16_nama ||
        data.pspp19_pemohon_1 ||
        data.pspp20_id_1 ||
        data.pspp21_pemohon_1 ||
        data.pspp22_pemohon_nama ||
        data.pspp23_pemohon_1 ||
        "",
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

      if (category === "pelanggaran" && fotoBukti.length > 0) {
        try {
          const uploaded = [];
          for (const item of fotoBukti) {
            const file = await uploadDocumentFile(doc.id, item.file, "bukti");
            uploaded.push({
              id: file.id,
              namaFile: file.namaFile,
              url: file.url,
              caption: item.caption.trim(),
            });
          }
          if (uploaded.length > 0) {
            await updateDocument(doc.id, {
              data: { ...paperData, bukti_foto: uploaded },
            });
          }
          clearFotoBukti();
        } catch (uploadError) {
          setSavedId(doc.id);
          setMessageTone("warning");
          setMessage(
            `Dokumen ${nomor} berhasil disimpan ke arsip, tetapi foto bukti gagal diunggah: ${
              uploadError instanceof Error
                ? uploadError.message
                : "kesalahan tidak diketahui"
            }`,
          );
          setSaveStatus("success");
          return;
        }
      }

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

            <Field label="Formulir" htmlFor="inputModel" className="min-w-[220px] flex-1">
              <select
                id="inputModel"
                value={model}
                onChange={(event) => handleModel(event.target.value)}
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-sentra-red focus:ring-2 focus:ring-sentra-red/15"
              >
                {modelOptions.map((option) => {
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
          </CardContent>
        </Card>

        {schemaError && <Alert tone="error">{schemaError}</Alert>}
        {saveError && <Alert tone="error">{saveError}</Alert>}
        {message && (
          <Alert tone={messageTone}>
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
                sectionExtras={
                  fotoSectionTitle
                    ? {
                        [fotoSectionTitle]: (
                          <FotoBuktiUploader
                            items={fotoBukti}
                            disabled={saving}
                            error={fotoError}
                            onAdd={handleAddFotoBukti}
                            onRemove={handleRemoveFotoBukti}
                            onCaptionChange={handleFotoCaptionChange}
                          />
                        ),
                      }
                    : undefined
                }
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
      </div>

      <div
        data-testid="laporan-preview-panel"
        className="min-w-0 xl:h-full xl:min-h-0 xl:flex-1"
      >
        <LaporanPreview
          pdfUrl={livePaper.pdfUrl}
          rendering={livePaper.rendering}
          error={livePaper.error}
        />
      </div>

      <SaveAnimationOverlay
        status={saveStatus}
        onFinish={finishSaveOverlay}
      />
    </div>
  );
}
