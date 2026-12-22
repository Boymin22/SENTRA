"use client";

import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import {
  PELANGGARAN_MODELS,
  SENGKETA_MODELS,
} from "@/features/input/lib/model-labels";
import { PaperTemplateEditor } from "@/features/paper/dev/PaperTemplateEditor";

type Kategori = "pelanggaran" | "sengketa";

const KATEGORI: Array<{
  value: Kategori;
  label: string;
  description: string;
  icon: string;
}> = [
  {
    value: "pelanggaran",
    label: "Penanganan Pelanggaran",
    description: "Formulir B.1, B.3, B.3.1, dan B.4.",
    icon: "fa-scale-balanced",
  },
  {
    value: "sengketa",
    label: "Penyelesaian Sengketa",
    description: "Formulir PSPP 1 sampai PSPP 27.",
    icon: "fa-gavel",
  },
];

/**
 * Pengaturan format template PDF di halaman /pengaturan.
 *
 * Pengguna memilih kategori dan model formulir, lalu mengatur posisi/isi
 * field lewat editor pdfme. Hasilnya disimpan ke database lewat
 * `/api/paper-templates/[model]` sehingga berlaku juga di produksi.
 */
export function PaperFormatSettings() {
  const [kategori, setKategori] = useState<Kategori>("pelanggaran");
  const [model, setModel] = useState("B1");

  const opsi = useMemo(
    () => (kategori === "pelanggaran" ? PELANGGARAN_MODELS : SENGKETA_MODELS),
    [kategori],
  );
  const kodeModel = useMemo(() => opsi.map((item) => item.code), [opsi]);

  function pilihKategori(next: Kategori) {
    if (next === kategori) return;
    setKategori(next);
    const daftar = next === "pelanggaran" ? PELANGGARAN_MODELS : SENGKETA_MODELS;
    setModel(daftar[0]?.code ?? "");
  }

  const labelAktif =
    opsi.find((item) => item.code === model)?.label ?? "Pilih model formulir";

  return (
    <div data-testid="paper-format-settings" className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Format Formulir</CardTitle>
          <CardDescription>
            Atur tampilan dan tata letak template PDF formulir pelanggaran dan
            penyelesaian sengketa. Perubahan yang disimpan langsung dipakai
            saat dokumen dibuat atau dicetak.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-2">
            {KATEGORI.map((item) => {
              const aktif = kategori === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => pilihKategori(item.value)}
                  className={cn(
                    "rounded-lg border p-3 text-left transition",
                    aktif
                      ? "border-sentra-red/40 bg-red-50/60 ring-1 ring-sentra-red/20"
                      : "border-slate-200 bg-white hover:border-slate-300",
                  )}
                >
                  <i
                    className={cn(
                      "fa-solid mb-2 block text-sm",
                      item.icon,
                      aktif ? "text-sentra-red" : "text-slate-400",
                    )}
                    aria-hidden
                  />
                  <p className="text-xs font-bold text-slate-800">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {item.description}
                  </p>
                </button>
              );
            })}
          </div>

          <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-600">
            Model formulir
            <select
              id="paperFormatModel"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              className="h-9 max-w-md rounded-md border border-slate-300 bg-white px-2.5 text-xs font-normal text-slate-800"
            >
              {opsi.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-800">{labelAktif}</span>
            {" — "}geser dan ubah field pada kanvas, lalu klik{" "}
            <span className="font-semibold text-slate-800">Simpan ke proyek</span>.
            Gunakan <span className="font-semibold text-slate-800">Reset</span>{" "}
            untuk kembali ke template bawaan.
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Editor Tata Letak</CardTitle>
          <CardDescription>
            Field teks, tabel, gambar, garis, kotak, dan isian dapat diatur
            posisinya di sini.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PaperTemplateEditor
            key={model}
            initialModel={model}
            models={kodeModel}
            embedded
          />
        </CardContent>
      </Card>
    </div>
  );
}
