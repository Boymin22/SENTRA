"use client";

import { useMemo, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";
import { useDocuments } from "@/lib/hooks/use-documents";
import { groupDocumentsByPerson, formatModelCode } from "@/lib/documents/group-documents";
import { PaperPreviewModal } from "@/features/paper/components/PaperPreviewModal";
import { usePaperPreview } from "@/features/paper/hooks/use-paper-preview";

type CategoryFilter = "all" | "pelanggaran" | "sengketa";

const FILTERS: Array<{ value: CategoryFilter; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "pelanggaran", label: "Pelanggaran" },
  { value: "sengketa", label: "Sengketa" },
];

export function ArchiveView() {
  const { documents, status, error, reload } = useDocuments();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const preview = usePaperPreview();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return documents.filter((doc) => {
      if (category !== "all" && doc.category !== category) return false;
      if (!q) return true;
      return [doc.pelapor, doc.nomor, doc.modelLabel, doc.model]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [documents, query, category]);

  const groups = useMemo(() => groupDocumentsByPerson(filtered), [filtered]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sentra-red">
            Arsip Dokumen
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
            Daftar Pelapor & Pemohon
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Satu baris per orang. Pratinjau memakai snapshot arsip lama bila
            tersedia, atau dirender dari data formulir.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={reload} disabled={status === "loading"}>
          <i className="fa-solid fa-rotate text-[11px]" aria-hidden />
          Muat ulang
        </Button>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <i className="fa-solid fa-magnifying-glass pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400" aria-hidden />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama, nomor, atau formulir…"
              className="pl-8"
              aria-label="Cari arsip"
            />
          </div>
          <div className="flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setCategory(filter.value)}
                className={cn(
                  "rounded px-3 py-1.5 text-[11px] font-semibold transition",
                  category === filter.value
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800",
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {status === "error" && (
        <Alert tone="error">
          {error || "Gagal memuat arsip."}{" "}
          <button type="button" onClick={reload} className="font-semibold underline underline-offset-2">
            Coba lagi
          </button>
        </Alert>
      )}

      <Card>
        <CardContent className="p-0">
          {status === "loading" ? (
            <div className="flex items-center justify-center gap-3 py-16 text-xs text-slate-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
              Memuat arsip…
            </div>
          ) : groups.length === 0 ? (
            <EmptyState
              title="Tidak ada arsip yang cocok"
              description="Coba ubah kata kunci atau filter kategori."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Nama</th>
                    <th className="px-5 py-3 font-semibold">Kategori</th>
                    <th className="px-5 py-3 font-semibold">Formulir</th>
                    <th className="px-5 py-3 font-semibold">Tanggal</th>
                    <th className="px-5 py-3 text-right font-semibold">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {groups.map((group) => (
                    <tr key={group.key} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <div className="font-semibold text-slate-800">{group.nama}</div>
                        <div className="text-[10px] text-slate-500">
                          {group.items.length} formulir tersimpan
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={cn(
                            "inline-flex rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase",
                            group.category === "sengketa"
                              ? "border-amber-200 bg-amber-50 text-sentra-gold"
                              : "border-red-200 bg-red-50 text-sentra-red",
                          )}
                        >
                          {group.category}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-wrap gap-1">
                          {group.modelCodes.map((code) => (
                            <span
                              key={code}
                              className="inline-flex rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700"
                            >
                              {formatModelCode(code)}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {group.latest.tanggal || "-"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button size="sm" variant="secondary" onClick={() => preview.openPreview(group.latest)}>
                          <i className="fa-solid fa-eye text-[10px]" aria-hidden />
                          Lihat
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <PaperPreviewModal
        open={preview.open}
        title={preview.title}
        meta={preview.meta}
        pdfUrl={preview.pdfUrl}
        loading={preview.loading}
        error={preview.error}
        files={preview.files}
        onClose={preview.closePreview}
      />
    </div>
  );
}
