import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";

export function MigrationNotice({
  title,
  description,
  features,
}: {
  title: string;
  description: string;
  features: string[];
}) {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sentra-red">
          Modul dalam migrasi
        </p>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Yang sedang disiapkan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ul className="grid gap-2 sm:grid-cols-2">
            {features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2 rounded-md border border-slate-100 bg-slate-50/60 px-3 py-2 text-xs text-slate-700"
              >
                <i className="fa-solid fa-circle-check mt-0.5 text-[10px] text-emerald-600" aria-hidden />
                {feature}
              </li>
            ))}
          </ul>

          <div className="rounded-md border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
            Halaman ini belum aktif di antarmuka baru. Sementara ini, gunakan{" "}
            <Link href="/legacy" className="font-semibold underline underline-offset-2">
              aplikasi lama
            </Link>{" "}
            untuk modul tersebut. Aplikasi lama tetap berjalan normal.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
