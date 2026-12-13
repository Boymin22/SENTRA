"use client";

import { useMemo } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { useDocuments } from "@/lib/hooks/use-documents";
import { groupDocumentsByPerson } from "@/lib/documents/group-documents";
import { RecentPersonsTable } from "./RecentPersonsTable";
import { StatCard } from "./StatCard";

export function DashboardView() {
  const { documents, status, error, reload } = useDocuments();

  const groups = useMemo(() => groupDocumentsByPerson(documents), [documents]);

  const pelanggaran = groups.filter(
    (group) => group.category === "pelanggaran",
  ).length;
  const sengketa = groups.filter((group) => group.category === "sengketa").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sentra-red">
            Dashboard Pelayanan
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
            Rekapitulasi SENTRA
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Ringkasan pelapor, pemohon, dan berkas yang tersimpan. Halaman ini
            adalah bagian awal migrasi antarmuka React.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={reload}
          disabled={status === "loading"}
        >
          <i className="fa-solid fa-rotate text-[11px]" aria-hidden />
          Muat ulang
        </Button>
      </div>

      {status === "error" && (
        <Alert tone="error">
          {error || "Gagal memuat data dashboard."}{" "}
          <button
            type="button"
            onClick={reload}
            className="font-semibold underline underline-offset-2"
          >
            Coba lagi
          </button>
        </Alert>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Pelapor"
          value={status === "loading" ? "…" : pelanggaran}
          hint="Orang pada register penanganan pelanggaran"
          icon="fa-user-shield"
          tone="red"
        />
        <StatCard
          label="Pemohon"
          value={status === "loading" ? "…" : sengketa}
          hint="Orang pada register penyelesaian sengketa"
          icon="fa-scale-balanced"
          tone="amber"
        />
        <StatCard
          label="Total Berkas"
          value={status === "loading" ? "…" : documents.length}
          hint="Seluruh formulir yang tersimpan di arsip"
          icon="fa-folder-open"
          tone="slate"
        />
      </div>

      {status === "loading" ? (
        <Card>
          <CardContent className="flex items-center justify-center gap-3 py-16 text-xs text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
            Memuat data arsip…
          </CardContent>
        </Card>
      ) : (
        <RecentPersonsTable groups={groups.slice(0, 5)} />
      )}

      <Card>
        <CardContent className="flex flex-wrap items-start gap-3 text-xs leading-relaxed text-slate-600">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-50 text-sentra-gold">
            <i className="fa-solid fa-code-branch text-[11px]" aria-hidden />
          </span>
          <p className="min-w-0 flex-1">
            <span className="font-semibold text-slate-800">
              Migrasi bertahap.
            </span>{" "}
            Dashboard, login, dan kerangka aplikasi sudah memakai React +
            Tailwind. Halaman Input Laporan, Cetak, Arsip, dan Pengaturan masih
            dialihkan ke aplikasi lama sampai modulnya selesai dimigrasi.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
