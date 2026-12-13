"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import { useUiStore } from "@/lib/store/use-ui-store";
import { NAV_ITEMS } from "./nav-items";

export function Sidebar() {
  const pathname = usePathname();
  const sidebarOpen = useUiStore((state) => state.sidebarOpen);
  const setSidebarOpen = useUiStore((state) => state.setSidebarOpen);
  const sidebarPinned = useUiStore((state) => state.sidebarPinned);
  const toggleSidebarPinned = useUiStore((state) => state.toggleSidebarPinned);
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);

  const expanded = sidebarPinned || hovered || focusWithin;

  function handlePinToggle(event: MouseEvent<HTMLButtonElement>) {
    const willPin = !sidebarPinned;
    toggleSidebarPinned();
    if (!willPin) {
      setHovered(false);
      setFocusWithin(false);
      event.currentTarget.blur();
    }
  }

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
        data-testid="app-sidebar"
        aria-label="Navigasi utama"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocusWithin(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setFocusWithin(false);
          }
        }}
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-hidden bg-slate-950 text-slate-200 transition-[width,transform] duration-200 ease-out",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
          expanded ? "lg:w-64 lg:shadow-2xl lg:shadow-black/30" : "lg:w-16",
        )}
      >
        <div
          className={cn(
            "flex h-16 shrink-0 items-center gap-3 border-b border-white/10 px-5",
            expanded
              ? "lg:justify-start lg:gap-3 lg:px-5"
              : "lg:justify-center lg:gap-0 lg:px-0",
          )}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sentra/logo-bawaslu-lambang.png"
              alt="Logo Bawaslu"
              className="h-full w-full object-contain"
            />
          </div>
          <div
            className={cn(
              "min-w-0 overflow-hidden transition-all duration-150",
              expanded ? "lg:w-44 lg:opacity-100" : "lg:w-0 lg:opacity-0",
            )}
          >
            <p className="text-sm font-bold tracking-wide text-white">SENTRA</p>
            <p className="truncate text-[10px] text-slate-400">
              Bawaslu Kota Pasuruan
            </p>
          </div>
        </div>

        <nav
          aria-label="Menu aplikasi"
          className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-2 py-3"
        >
          <button
            type="button"
            onClick={handlePinToggle}
            aria-pressed={sidebarPinned}
            aria-label={sidebarPinned ? "Ciutkan sidebar" : "Buka sidebar"}
            className={cn(
              "mb-2 hidden w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[11px] font-medium text-slate-400 transition hover:bg-white/10 hover:text-white lg:flex",
              expanded
                ? "lg:h-auto lg:w-full lg:justify-start lg:px-3 lg:py-2.5"
                : "lg:h-12 lg:w-12 lg:justify-center lg:gap-0 lg:p-0",
            )}
          >
            <i
              className={cn(
                "fa-solid w-6 shrink-0 text-center text-[18px]",
                sidebarPinned ? "fa-angles-left" : "fa-angles-right",
              )}
              aria-hidden
            />
            <span
              className={cn(
                "overflow-hidden whitespace-nowrap transition-all duration-150",
                expanded ? "lg:w-44 lg:opacity-100" : "lg:w-0 lg:opacity-0",
              )}
            >
              {sidebarPinned ? "Ciutkan sidebar" : "Buka sidebar"}
            </span>
          </button>

          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                aria-current={active ? "page" : undefined}
                title={expanded ? undefined : item.label}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition",
                  expanded
                    ? "lg:h-auto lg:w-full lg:justify-start lg:px-3 lg:py-2.5"
                    : "lg:h-12 lg:w-12 lg:justify-center lg:gap-0 lg:p-0",
                  active
                    ? "bg-sentra-red text-white"
                    : "text-slate-300 hover:bg-white/10 hover:text-white",
                )}
              >
                <i
                  className={cn(
                    "fa-solid w-6 shrink-0 text-center text-[20px]",
                    item.icon,
                  )}
                  aria-hidden
                />
                <span
                  className={cn(
                    "min-w-0 overflow-hidden transition-all duration-150",
                    expanded ? "lg:w-44 lg:opacity-100" : "lg:w-0 lg:opacity-0",
                  )}
                >
                  <span className="block whitespace-nowrap font-semibold">
                    {item.label}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block whitespace-nowrap text-[10px] leading-snug",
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

        <div className="shrink-0 border-t border-white/10 p-2">
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[11px] font-medium text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <i className="fa-solid fa-xmark w-5 shrink-0 text-center text-[18px]" aria-hidden />
            <span className="whitespace-nowrap">Tutup menu</span>
          </button>

          <Link
            href="/legacy"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-[11px] font-medium text-slate-400 transition hover:bg-white/10 hover:text-white",
              expanded
                ? "lg:h-auto lg:w-full lg:justify-start lg:px-3 lg:py-2"
                : "lg:h-12 lg:w-12 lg:justify-center lg:gap-0 lg:p-0",
            )}
          >
            <i
              className="fa-solid fa-arrow-up-right-from-square w-5 shrink-0 text-center text-[18px]"
              aria-hidden
            />
            <span
              className={cn(
                "overflow-hidden whitespace-nowrap transition-all duration-150",
                expanded ? "lg:w-44 lg:opacity-100" : "lg:w-0 lg:opacity-0",
              )}
            >
              Buka aplikasi lama
            </span>
          </Link>
        </div>
      </aside>
    </>
  );
}

