"use client";

import { cn } from "@/lib/utils/cn";
import { formatModelCode, type PersonGroup } from "@/lib/documents/group-documents";
import { Card, CardContent } from "@/components/ui/Card";

export function PrintPersonList({
  groups,
  selectedKey,
  loading,
  onSelect,
}: {
  groups: PersonGroup[];
  selectedKey: string | null;
  loading: boolean;
  onSelect: (group: PersonGroup) => void;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-100 px-4 py-3">
        <h2 className="text-sm font-bold text-slate-900">Pilih Pelapor / Pemohon</h2>
        <p className="mt-0.5 text-[11px] text-slate-500">
          {loading ? "Memuat…" : `${groups.length} orang pada filter ini`}
        </p>
      </div>
      <CardContent className="max-h-[68vh] overflow-y-auto p-2">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs text-slate-500">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
            Memuat arsip…
          </div>
        ) : groups.length === 0 ? (
          <div className="px-3 py-10 text-center text-xs text-slate-500">
            Belum ada berkas pada filter ini.
          </div>
        ) : (
          <div className="space-y-1">
            {groups.map((group) => {
              const active = group.key === selectedKey;
              return (
                <button
                  key={group.key}
                  type="button"
                  onClick={() => onSelect(group)}
                  className={cn(
                    "w-full rounded-md border px-3 py-2.5 text-left transition",
                    active
                      ? "border-sentra-red/30 bg-red-50/60"
                      : "border-transparent hover:border-slate-200 hover:bg-slate-50",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-800">
                        {group.nama}
                      </p>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        {group.items.length} berkas • {group.latest.tanggal || "-"}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase",
                        group.category === "sengketa"
                          ? "border-amber-200 bg-amber-50 text-sentra-gold"
                          : "border-red-200 bg-red-50 text-sentra-red",
                      )}
                    >
                      {group.category === "sengketa" ? "Sengketa" : "Pelanggaran"}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {group.modelCodes.map((code) => (
                      <span
                        key={code}
                        className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600"
                      >
                        {formatModelCode(code)}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
