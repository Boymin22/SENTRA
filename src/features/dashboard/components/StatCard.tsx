import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Card, CardContent } from "@/components/ui/Card";

const TONES = {
  red: "bg-red-50 text-sentra-red",
  amber: "bg-amber-50 text-sentra-gold",
  slate: "bg-slate-100 text-slate-700",
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "slate",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: string;
  tone?: keyof typeof TONES;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {label}
          </p>
          <p className="mt-1 text-2xl font-bold leading-none text-slate-900">
            {value}
          </p>
          {hint && <p className="mt-1.5 text-[11px] text-slate-500">{hint}</p>}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-md",
            TONES[tone],
          )}
        >
          <i className={cn("fa-solid text-sm", icon)} aria-hidden />
        </div>
      </CardContent>
    </Card>
  );
}
