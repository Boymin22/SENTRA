"use client";

import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import type { SessionUser } from "@/types/api";
import { logout } from "@/lib/api/auth";
import { useUiStore } from "@/lib/store/use-ui-store";
import { findNavItem } from "./nav-items";

export function Header({ user }: { user: SessionUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);
  const item = findNavItem(pathname);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-600 lg:hidden"
          aria-label="Buka menu"
        >
          <i className="fa-solid fa-bars text-sm" aria-hidden />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold text-slate-900">
            {item?.label ?? "SENTRA"}
          </h1>
          <p className="truncate text-[11px] text-slate-500">
            {item?.description ?? "Sistem Elektronik Pelayanan dan Penyelesaian Sengketa"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-xs font-semibold text-slate-800">{user.nama}</p>
          <p className="text-[10px] text-slate-500">
            {user.jabatan || user.role}
          </p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
          {user.nama?.charAt(0)?.toUpperCase() || "S"}
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex h-9 items-center gap-2 rounded-md border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <i className="fa-solid fa-right-from-bracket text-[11px]" aria-hidden />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </header>
  );
}
