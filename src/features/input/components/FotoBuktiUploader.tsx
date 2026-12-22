"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/Button";

export interface FotoBuktiItem {
  id: string;
  file: File;
  previewUrl: string;
  caption: string;
}

/**
 * Unggah foto bukti untuk kategori Pelanggaran.
 *
 * Berkas disimpan di R2 lewat `/api/upload` setelah dokumen dibuat. Sebelum
 * disimpan, pratinjau memakai object URL lokal agar formulir tetap ringan.
 */
export function FotoBuktiUploader({
  items,
  disabled = false,
  error,
  onAdd,
  onRemove,
  onCaptionChange,
}: {
  items: FotoBuktiItem[];
  disabled?: boolean;
  error?: string;
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
  onCaptionChange: (id: string, caption: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="mt-4 rounded-md border border-dashed border-slate-300 bg-slate-50/70 p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold text-slate-800">
            Foto Bukti <span className="font-normal text-slate-500">(opsional)</span>
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
            Unggah foto dokumentasi bukti. Maksimal 8 foto, 10 MB per foto
            (JPG, PNG, WEBP, atau GIF). Foto ikut dicetak pada lembar lampiran
            PDF.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={disabled || items.length >= 8}
          onClick={() => inputRef.current?.click()}
        >
          <i className="fa-solid fa-camera text-[11px]" aria-hidden />
          Tambah Foto Bukti
        </Button>
        <input
          ref={inputRef}
          id="laporan_foto_bukti"
          data-testid="laporan-foto-bukti-input"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="hidden"
          disabled={disabled}
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            if (files.length > 0) onAdd(files);
          }}
        />
      </div>

      {error && (
        <p className="mt-2 text-[11px] font-medium text-red-600">{error}</p>
      )}

      {items.length > 0 && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {items.map((item, index) => (
            <div
              key={item.id}
              data-testid="foto-bukti-item"
              className="overflow-hidden rounded border border-slate-200 bg-white"
            >
              <div className="relative h-32 bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={item.caption || `Foto bukti ${index + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  aria-label={`Hapus foto bukti ${index + 1}`}
                  disabled={disabled}
                  onClick={() => onRemove(item.id)}
                  className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900/75 text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <i className="fa-solid fa-trash-can text-[10px]" aria-hidden />
                </button>
              </div>
              <div className="p-2">
                <input
                  type="text"
                  value={item.caption}
                  disabled={disabled}
                  onChange={(event) =>
                    onCaptionChange(item.id, event.target.value)
                  }
                  placeholder={`Keterangan foto ${index + 1}`}
                  aria-label={`Keterangan foto bukti ${index + 1}`}
                  className="h-8 w-full rounded border border-slate-300 bg-white px-2 text-[11px] text-slate-800 outline-none focus:border-sentra-red focus:ring-2 focus:ring-sentra-red/15 disabled:bg-slate-100"
                />
                <p className="mt-1 truncate text-[10px] text-slate-500">
                  {item.file.name}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
