"use client";

import { useEffect, useMemo, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import { useDocuments } from "@/lib/hooks/use-documents";
import {
  formatModelCode,
  groupDocumentsByPerson,
} from "@/lib/documents/group-documents";
import { usePaperPreview } from "@/features/paper/hooks/use-paper-preview";
import { PrintPersonList } from "./PrintPersonList";
import { PrintPreviewPanel } from "./PrintPreviewPanel";

type Category = "pelanggaran" | "sengketa";

const CATEGORIES: Array<{ value: Category; label: string }> = [
  { value: "pelanggaran", label: "Penanganan Pelanggaran" },
  { value: "sengketa", label: "Penyelesaian Sengketa" },
];

export function PrintView() {
  const { documents, status, error, reload } = useDocuments();
  const [category, setCategory] = useState<Category>("pelanggaran");
  const [modelFilter, setModelFilter] = useState("ALL");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const preview = usePaperPreview();

  const categoryDocs = useMemo(
    () => documents.filter((doc) => doc.category === category),
    [documents, category],
  );

  const models = useMemo(() => {
    const map = new Map<string, string>();
    for (const doc of categoryDocs) {
      if (!map.has(doc.model)) map.set(doc.model, doc.modelLabel || doc.model);
    }
    return Array.from(map.entries());
  }, [categoryDocs]);

  const filtered = useMemo(
    () =>
      categoryDocs.filter(
        (doc) => modelFilter === "ALL" || doc.model === modelFilter,
      ),
    [categoryDocs, modelFilter],
  );

  const groups = useMemo(() => groupDocumentsByPerson(filtered), [filtered]);

  useEffect(() => {
    setSelectedKey(null);
  }, [category, modelFilter]);

  useEffect(() => {
    if (groups.length === 0) {
      setSelectedKey(null);
      return;
    }
    if (!selectedKey || !groups.some((group) => group.key === selectedKey)) {
      setSelectedKey(groups[0].key);
    }
  }, [groups, selectedKey]);

  const selectedGroup =
    groups.find((group) => group.key === selectedKey) || null;
  const selectedDoc = selectedGroup
    ? modelFilter === "ALL"
      ? selectedGroup.latest
      : selectedGroup.items.find((item) => item.model === modelFilter) ||
        selectedGroup.latest
    : null;

  useEffect(() => {
    if (selectedDoc) void preview.openPreview(selectedDoc);
    // preview.openPreview stabil; cukup ikuti id dokumen terpilih.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDoc?.id]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sentra-red">
            Pusat Cetak
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
            Cetak &amp; Pratinjau F4
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Pilih kategori dan orang, lalu cetak lembar F4. Dialog cetak browser
            juga bisa dipakai untuk menyimpan PDF.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={reload} disabled={status === "loading"}>
          <i className="fa-solid fa-rotate text-[11px]" aria-hidden />
          Muat ulang
        </Button>
      </div>

      <Card>
        <CardContent className="flex flex-wrap items-end gap-3">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold text-slate-600">Kategori</p>
            <div className="flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
              {CATEGORIES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => {
                    setCategory(item.value);
                    setModelFilter("ALL");
                  }}
                  className={cn(
                    "rounded px-3 py-1.5 text-[11px] font-semibold transition",
                    category === item.value
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-800",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <label className="min-w-[220px] flex-1">
            <span className="mb-1.5 block text-[11px] font-semibold text-slate-600">
              Formulir
            </span>
            <select
              id="printModelFilter"
              value={modelFilter}
              onChange={(event) => setModelFilter(event.target.value)}
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-sentra-red focus:ring-2 focus:ring-sentra-red/15"
            >
              <option value="ALL">Semua Formulir</option>
              {models.map(([code]) => (
                <option key={code} value={code}>
                  {formatModelCode(code)}
                </option>
              ))}
            </select>
          </label>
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

      <div className="grid gap-4 xl:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.2fr)]">
        <PrintPersonList
          groups={groups}
          selectedKey={selectedKey}
          loading={status === "loading"}
          onSelect={(group) => setSelectedKey(group.key)}
        />
        <PrintPreviewPanel preview={preview} />
      </div>
    </div>
  );
}
