import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import type { PersonGroup } from "@/lib/documents/group-documents";
import { formatModelCode } from "@/lib/documents/group-documents";

export function RecentPersonsTable({ groups }: { groups: PersonGroup[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>Pelapor & Pemohon Terbaru</CardTitle>
          <CardDescription>
            Satu baris per orang, sesuai daftar arsip.
          </CardDescription>
        </div>
        <Link
          href="/arsip"
          className="text-xs font-semibold text-sentra-red hover:underline"
        >
          Lihat arsip
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {groups.length === 0 ? (
          <EmptyState
            title="Belum ada dokumen"
            description="Dokumen yang disimpan dari Input Laporan akan muncul di sini."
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
                  <th className="px-5 py-3 text-right font-semibold">Berkas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {groups.map((group) => (
                  <tr key={group.key} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-semibold text-slate-800">
                      {group.nama}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={
                          group.category === "sengketa"
                            ? "inline-flex rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-sentra-gold"
                            : "inline-flex rounded border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-sentra-red"
                        }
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
                    <td className="px-5 py-3 text-right font-semibold text-slate-700">
                      {group.items.length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
