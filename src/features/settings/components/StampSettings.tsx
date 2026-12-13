"use client";

import { useRef, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import type { SettingsMap } from "@/lib/api/settings";
import { uploadStamp } from "@/lib/api/stamp";
import { setPaperStamp } from "@/features/paper/lib/paper-settings";

type StampMode = "box" | "none" | "custom";

const MODES: Array<{
  value: StampMode;
  title: string;
  description: string;
  icon: string;
}> = [
  {
    value: "box",
    title: "Kotak kosong",
    description: "Slot stempel dibiarkan kosong untuk stempel manual.",
    icon: "fa-regular fa-square",
  },
  {
    value: "none",
    title: "Tanpa stempel",
    description: "Slot stempel disembunyikan dari lembar.",
    icon: "fa-solid fa-ban",
  },
  {
    value: "custom",
    title: "Stempel digital",
    description: "Gunakan gambar stempel yang diunggah.",
    icon: "fa-solid fa-stamp",
  },
];

export function StampSettings({
  settings,
  saving,
  onSave,
}: {
  settings: SettingsMap;
  saving: boolean;
  onSave: (patch: SettingsMap) => Promise<void>;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const mode = (settings.stamp_mode || "box") as StampMode;
  const customUrl = settings.stamp_custom || "";

  async function pilihMode(next: StampMode) {
    setMessage("");
    setError("");
    if (next === "custom" && !customUrl) {
      setError("Unggah gambar stempel terlebih dahulu.");
      return;
    }
    try {
      await onSave({ stamp_mode: next });
      await setPaperStamp(next, customUrl);
      setMessage("Mode stempel disimpan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan stempel.");
    }
  }

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setMessage("");
    setError("");
    try {
      const url = await uploadStamp(file);
      await onSave({ stamp_mode: "custom", stamp_custom: url });
      await setPaperStamp("custom", url);
      setMessage("Stempel digital berhasil diunggah dan diaktifkan.");
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah stempel.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Stempel Digital</CardTitle>
        <CardDescription>
          Pilih bagaimana slot stempel ditampilkan saat dokumen dicetak.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {message && <Alert tone="success">{message}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        <div className="grid gap-2 sm:grid-cols-3">
          {MODES.map((item) => {
            const active = mode === item.value;
            return (
              <button
                key={item.value}
                type="button"
                disabled={saving || uploading}
                onClick={() => pilihMode(item.value)}
                className={cn(
                  "rounded-lg border p-3 text-left transition disabled:opacity-60",
                  active
                    ? "border-sentra-red/40 bg-red-50/60 ring-1 ring-sentra-red/20"
                    : "border-slate-200 bg-white hover:border-slate-300",
                )}
              >
                <i className={cn("fa-solid mb-2 block text-sm", item.icon)} aria-hidden />
                <p className="text-xs font-bold text-slate-800">{item.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="rounded-md border border-slate-200 p-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-800">Gambar stempel</p>
              <p className="text-[11px] text-slate-500">
                PNG/JPG maksimal 2 MB. Setelah diunggah, mode otomatis menjadi stempel digital.
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={uploading}
              onClick={() => fileRef.current?.click()}
            >
              <i className="fa-solid fa-upload text-[11px]" aria-hidden />
              Unggah Stempel
            </Button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => void handleUpload(event.target.files?.[0])}
          />
          {customUrl && (
            <div className="mt-3 flex items-center gap-3 rounded border border-slate-100 bg-slate-50 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={customUrl}
                alt="Stempel tersimpan"
                className="h-16 w-16 rounded border border-slate-200 bg-white object-contain p-1"
              />
              <div className="text-[11px] text-slate-600">
                <p className="font-semibold text-slate-800">Stempel tersimpan</p>
                <p>Gambar ini dipakai bila mode stempel digital dipilih.</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
