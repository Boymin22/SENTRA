import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";

export function SettingsComingSoon({
  title,
  description,
  features,
}: {
  title: string;
  description: string;
  features: string[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul className="grid gap-2 sm:grid-cols-2">
          {features.map((feature) => (
            <li
              key={feature}
              className="flex items-center gap-2 rounded-md border border-slate-100 bg-slate-50/60 px-3 py-2 text-xs text-slate-700"
            >
              <i className="fa-regular fa-clock text-[10px] text-slate-400" aria-hidden />
              {feature}
            </li>
          ))}
        </ul>
        <p className="rounded-md border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
          Sementara ini gunakan{" "}
          <Link href="/legacy" className="font-semibold underline underline-offset-2">
            aplikasi lama
          </Link>{" "}
          untuk pengaturan ini. Data yang sudah ada tetap aman.
        </p>
      </CardContent>
    </Card>
  );
}
