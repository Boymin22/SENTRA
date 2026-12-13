"use client";

import { Card, CardContent } from "@/components/ui/Card";
import { PaperSheet } from "@/features/paper/components/PaperSheet";

export function LaporanPreview({
  html,
  rendering,
  error,
}: {
  html: string;
  rendering: boolean;
  error: string;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Pratinjau Kertas F4</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {rendering ? "Memperbarui pratinjau…" : "Tampilan mengikuti isian di sebelah kiri."}
          </p>
        </div>
        {rendering && (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
        )}
      </div>
      <CardContent className="max-h-[78vh] overflow-auto bg-slate-200 p-0">
        {error ? (
          <div className="flex min-h-[320px] items-center justify-center p-6 text-center text-xs text-red-700">
            {error}
          </div>
        ) : html ? (
          <PaperSheet html={html} zoom={0.7} className="min-h-full" />
        ) : (
          <div className="flex min-h-[320px] items-center justify-center p-6 text-center text-xs text-slate-500">
            Pratinjau akan muncul setelah formulir dimuat.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
