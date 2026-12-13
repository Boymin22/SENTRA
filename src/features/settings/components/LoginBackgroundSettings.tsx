"use client";

import { useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import type { SettingsMap } from "@/lib/api/settings";
import {
  deleteLoginBackground,
  listLoginBackgrounds,
  uploadLoginBackgrounds,
  type LoginBackgroundPhoto,
} from "@/lib/api/login-background";

export function LoginBackgroundSettings({
  settings,
  saving,
  onSave,
}: {
  settings: SettingsMap;
  saving: boolean;
  onSave: (patch: SettingsMap) => Promise<void>;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<LoginBackgroundPhoto[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    listLoginBackgrounds()
      .then((list) => {
        if (!active) return;
        setPhotos(list);
        const saved = settings.login_background_active || null;
        setActiveId(
          saved && list.some((photo) => photo.id === saved)
            ? saved
            : list[0]?.id || null,
        );
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Gagal memuat foto latar.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // Cukup saat pertama dibuka; perubahan settings ditangani aksi di bawah.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    setMessage("");
    try {
      const next = await uploadLoginBackgrounds(Array.from(files));
      setPhotos(next);
      if (!activeId && next[0]) {
        setActiveId(next[0].id);
        await onSave({ login_background_active: next[0].id });
      }
      setMessage(`${files.length} foto berhasil diunggah.`);
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah foto.");
    } finally {
      setUploading(false);
    }
  }

  async function pilihAktif(id: string) {
    setError("");
    setMessage("");
    try {
      await onSave({ login_background_active: id });
      setActiveId(id);
      setMessage("Foto latar aktif diperbarui.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan foto aktif.");
    }
  }

  async function hapus(id: string) {
    if (!window.confirm("Hapus foto latar ini?")) return;
    setError("");
    setMessage("");
    try {
      await deleteLoginBackground(id);
      const next = photos.filter((photo) => photo.id !== id);
      setPhotos(next);
      if (activeId === id) {
        const fallback = next[0]?.id || null;
        setActiveId(fallback);
        await onSave({ login_background_active: fallback || "" });
      }
      setMessage("Foto latar dihapus.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus foto.");
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle>Foto Latar Halaman Login</CardTitle>
          <CardDescription>
            Maksimal 10 foto. Foto aktif dipakai sebagai latar panel login.
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          loading={uploading}
          disabled={saving || photos.length >= 10}
          onClick={() => fileRef.current?.click()}
        >
          <i className="fa-solid fa-upload text-[11px]" aria-hidden />
          Unggah Foto
        </Button>
        <input
          ref={fileRef}
          id="loginBackgroundFiles"
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => void handleUpload(event.target.files)}
        />
      </CardHeader>
      <CardContent className="space-y-4">
        {error && <Alert tone="error">{error}</Alert>}
        {message && <Alert tone="success">{message}</Alert>}
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
            Memuat foto…
          </div>
        ) : photos.length === 0 ? (
          <div className="rounded-md border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-xs text-slate-500">
            Belum ada foto latar. Unggah foto untuk mulai.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {photos.map((photo) => {
              const active = photo.id === activeId;
              return (
                <div
                  key={photo.id}
                  className={cn(
                    "overflow-hidden rounded-lg border bg-white",
                    active
                      ? "border-sentra-red/50 ring-1 ring-sentra-red/20"
                      : "border-slate-200",
                  )}
                >
                  <div className="relative aspect-video bg-slate-900">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={photo.name}
                      className="h-full w-full object-cover"
                    />
                    {active && (
                      <span className="absolute left-2 top-2 rounded bg-sentra-red px-1.5 py-0.5 text-[10px] font-bold text-white">
                        Aktif
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 p-2">
                    <p className="min-w-0 flex-1 truncate text-[11px] font-semibold text-slate-700">
                      {photo.name}
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={active || saving}
                        onClick={() => void pilihAktif(photo.id)}
                        className={cn(
                          "rounded px-2 py-1 text-[10px] font-semibold transition",
                          active
                            ? "bg-slate-100 text-slate-400"
                            : "bg-slate-800 text-white hover:bg-slate-900",
                        )}
                      >
                        {active ? "Dipakai" : "Jadikan Latar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void hapus(photo.id)}
                        className="rounded border border-red-200 px-2 py-1 text-[10px] font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
