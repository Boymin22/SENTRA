"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";

type Theme = "light" | "dark";

const THEMES: Array<{
  value: Theme;
  title: string;
  description: string;
  icon: string;
}> = [
  {
    value: "light",
    title: "Tema Terang",
    description: "Tampilan terang untuk ruang kerja sehari-hari.",
    icon: "fa-regular fa-sun",
  },
  {
    value: "dark",
    title: "Tema Gelap",
    description: "Mengurangi silau saat bekerja di ruangan redup.",
    icon: "fa-regular fa-moon",
  },
];

function applyTheme(theme: Theme) {
  document.body.classList.toggle("theme-dark", theme === "dark");
  try {
    localStorage.setItem("sentra_theme", theme);
  } catch {
    // abaikan bila penyimpanan browser diblokir
  }
}

export function ThemeSettings() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    try {
      setTheme(localStorage.getItem("sentra_theme") === "dark" ? "dark" : "light");
    } catch {
      setTheme(document.body.classList.contains("theme-dark") ? "dark" : "light");
    }
  }, []);

  function pilih(next: Theme) {
    setTheme(next);
    applyTheme(next);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tema Tampilan</CardTitle>
        <CardDescription>
          Preferensi disimpan di browser ini. Lembar kertas F4 tetap putih.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2">
          {THEMES.map((item) => {
            const active = theme === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => pilih(item.value)}
                className={cn(
                  "rounded-lg border p-4 text-left transition",
                  active
                    ? "border-sentra-red/40 bg-red-50/40 ring-1 ring-sentra-red/20"
                    : "border-slate-200 bg-white hover:border-slate-300",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <i className={cn(item.icon, "text-sm text-slate-700")} aria-hidden />
                  {active && (
                    <span className="rounded bg-sentra-red px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                      Aktif
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs font-bold text-slate-800">{item.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
