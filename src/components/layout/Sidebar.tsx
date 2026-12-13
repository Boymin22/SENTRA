"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { useUiStore } from "@/lib/store/use-ui-store";
import { NAV_ITEMS } from "./nav-items";

export function Sidebar() {
  const pathname = usePathname();
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);
  const setSidebarOpen = useUiStore((state) => state.setSidebarOpen);

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-30 bg-slate-950/50 transition-opacity lg:hidden",
          sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setSidebarOpen(false)}
        aria-hidden
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-slate-950 text-slate-200 transition-transform lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-white p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sentra/logo-bawaslu-lambang.png"
              alt="Logo Bawaslu"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-wide text-white">SENTRA</p>
            <p className="truncate text-[10px] text-slate-400">
              Bawaslu Kota Pasuruan
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-start gap-3 rounded-md px-3 py-2.5 text-xs font-medium transition",
                  active
                    ? "bg-sentra-red text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white",
                )}
              >
                <i className={cn("fa-solid mt-0.5 w-4 text-center", item.icon)} aria-hidden />
                <span className="min-w-0">
                  <span className="block font-semibold">{item.label}</span>
                  <span
                    className={cn(
                      "mt-0.5 block text-[10px] leading-snug",
                      active ? "text-white/70" : "text-slate-500",
                    )}
                  >
                    {item.description}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 px-4 py-3">
          <Link
            href="/legacy"
            className="flex items-center gap-2 text-[11px] font-medium text-slate-400 transition hover:text-white"
          >
            <i className="fa-solid fa-arrow-up-right-from-square text-[10px]" aria-hidden />
            Buka aplikasi lama
          </Link>
        </div>
      </aside>
    </>
  );
}
