"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils/cn";
import { AccountSettings } from "./AccountSettings";
import { EmailNotificationSettings } from "./EmailNotificationSettings";
import { LoginIdentitySettings } from "./LoginIdentitySettings";
import { StaffSettings } from "./StaffSettings";
import { StampSettings } from "./StampSettings";
import { LoginBackgroundSettings } from "./LoginBackgroundSettings";
import { ThemeSettings } from "./ThemeSettings";
import { useSettings } from "../hooks/use-settings";

type TabId =
  | "akun"
  | "identitas"
  | "pegawai"
  | "notifikasi"
  | "tampilan"
  | "stempel";

const TABS: Array<{ id: TabId; label: string; icon: string }> = [
  { id: "akun", label: "Akun", icon: "fa-user-lock" },
  { id: "identitas", label: "Identitas Login", icon: "fa-id-card" },
  { id: "pegawai", label: "Pegawai", icon: "fa-users" },
  { id: "notifikasi", label: "Notifikasi Email", icon: "fa-envelope" },
  { id: "tampilan", label: "Tampilan", icon: "fa-palette" },
  { id: "stempel", label: "Stempel & Foto", icon: "fa-stamp" },
];

export function SettingsView({
  currentUsername,
  currentEmail,
  editorAvailable = false,
}: {
  currentUsername: string;
  currentEmail: string;
  editorAvailable?: boolean;
}) {
  const [tab, setTab] = useState<TabId>("akun");
  const { settings, loading, saving, error, save } = useSettings();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sentra-red">
            Pengaturan Sistem
          </p>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
            Akun, Identitas & Notifikasi
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Kelola akun petugas, email OTP, teks halaman login, identitas resmi,
            daftar pegawai, dan penerima notifikasi email.
          </p>
        </div>

        {editorAvailable && (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/dev/paper-editor"
              className="inline-flex h-9 items-center gap-2 rounded-md bg-slate-900 px-3.5 text-[11px] font-semibold text-white transition hover:bg-slate-800"
            >
              <i className="fa-solid fa-pen-ruler text-[11px]" aria-hidden />
              Editor Template PDF
            </Link>
            <Link
              href="/dev/paper-lab"
              className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <i className="fa-solid fa-flask text-[11px]" aria-hidden />
              Lab PDF
            </Link>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-1 rounded-lg border border-slate-200 bg-white p-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-md px-3 py-2 text-[11px] font-semibold transition",
              tab === item.id
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-100",
            )}
          >
            <i className={cn("fa-solid", item.icon)} aria-hidden />
            {item.label}
          </button>
        ))}
      </div>

      {tab === "akun" && (
        <AccountSettings
          currentUsername={currentUsername}
          currentEmail={currentEmail}
        />
      )}

      {tab === "identitas" &&
        (loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-16 text-xs text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
            Memuat pengaturan…
          </div>
        ) : (
          <LoginIdentitySettings
            settings={settings}
            saving={saving}
            onSave={save}
          />
        ))}

      {tab === "pegawai" && <StaffSettings />}

      {tab === "notifikasi" &&
        (loading ? (
          <div className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-16 text-xs text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
            Memuat pengaturan email…
          </div>
        ) : (
          <EmailNotificationSettings
            settings={settings}
            saving={saving}
            onSave={save}
          />
        ))}

      {tab === "tampilan" && <ThemeSettings />}

      {tab === "stempel" && (
        <div className="space-y-4">
          <StampSettings settings={settings} saving={saving} onSave={save} />
          <LoginBackgroundSettings settings={settings} saving={saving} onSave={save} />
        </div>
      )}

      {error && (
        <p className="text-[11px] font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}
