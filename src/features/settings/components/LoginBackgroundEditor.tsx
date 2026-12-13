"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { uploadLoginBackgrounds, type LoginBackgroundPhoto } from "@/lib/api/login-background";

interface EditorState {
  image: HTMLImageElement | null;
  name: string;
  zoom: number;
  offsetX: number;
  offsetY: number;
  brightness: number;
  contrast: number;
  rotation: number;
}

const INITIAL: EditorState = {
  image: null,
  name: "foto-latar.jpg",
  zoom: 100,
  offsetX: 0,
  offsetY: 0,
  brightness: 100,
  contrast: 100,
  rotation: 0,
};

function Slider({
  label,
  value,
  suffix,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  suffix: string;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-700">
        {label}
        <span className="font-normal text-slate-500">
          {value}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-sentra-red"
      />
    </label>
  );
}

export function LoginBackgroundEditor({
  open,
  onClose,
  onUploaded,
}: {
  open: boolean;
  onClose: () => void;
  onUploaded: (photos: LoginBackgroundPhoto[]) => Promise<void> | void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<EditorState>(INITIAL);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const update = useCallback((patch: Partial<EditorState>) => {
    setState((current) => ({ ...current, ...patch }));
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = state.image;
    if (!canvas || !img) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cw = canvas.width;
    const ch = canvas.height;
    ctx.save();
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, cw, ch);
    ctx.filter = `brightness(${state.brightness}%) contrast(${state.contrast}%)`;

    const rad = (state.rotation * Math.PI) / 180;
    const swapped = state.rotation % 180 !== 0;
    const iw = swapped ? img.height : img.width;
    const ih = swapped ? img.width : img.height;
    const baseScale = Math.max(cw / iw, ch / ih);
    const scale = baseScale * (state.zoom / 100);
    const dx = (state.offsetX / 100) * cw;
    const dy = (state.offsetY / 100) * ch;

    ctx.translate(cw / 2 + dx, ch / 2 + dy);
    ctx.rotate(rad);
    ctx.drawImage(
      img,
      -(img.width * scale) / 2,
      -(img.height * scale) / 2,
      img.width * scale,
      img.height * scale,
    );
    ctx.restore();
  }, [state]);

  useEffect(() => {
    if (open) draw();
  }, [open, draw]);

  useEffect(() => {
    if (!open) {
      setState(INITIAL);
      setError("");
    }
  }, [open]);

  function pilihFile(file: File | undefined) {
    if (!file) return;
    setError("");
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setState({ ...INITIAL, name: file.name || "foto-latar.jpg", image: img });
      };
      img.src = String(event.target?.result || "");
    };
    reader.readAsDataURL(file);
  }

  async function simpan() {
    const canvas = canvasRef.current;
    if (!canvas || !state.image) return;
    setUploading(true);
    setError("");
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.88),
      );
      if (!blob) throw new Error("Gagal menyiapkan gambar.");
      const name = state.name.replace(/\.[^.]+$/, "") + ".jpg";
      const file = new File([blob], name, { type: "image/jpeg" });
      const photos = await uploadLoginBackgrounds([file]);
      await onUploaded(photos);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah foto.");
    } finally {
      setUploading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-2 sm:p-5">
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-slate-300 bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-900 px-4 py-3 text-white">
          <div>
            <h2 className="text-sm font-bold">Edit Foto Latar Login</h2>
            <p className="mt-0.5 text-[11px] text-slate-300">
              Atur posisi, zoom, rotasi, dan pencahayaan sebelum menyimpan.
            </p>
          </div>
          <Button size="sm" variant="ghost" onClick={onClose} className="text-white hover:bg-white/10">
            <i className="fa-solid fa-xmark text-xs" aria-hidden />
            Tutup
          </Button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto p-4">
          {error && <Alert tone="error" className="mb-3">{error}</Alert>}

          {!state.image ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <i className="fa-regular fa-image text-2xl text-slate-400" aria-hidden />
              <p className="text-xs text-slate-600">
                Pilih foto terlebih dahulu untuk mulai mengedit.
              </p>
              <Button size="sm" onClick={() => fileRef.current?.click()}>
                <i className="fa-solid fa-folder-open text-[11px]" aria-hidden />
                Pilih Foto
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
              <div>
                <div className="relative overflow-hidden rounded border border-slate-300 bg-slate-900">
                  <canvas ref={canvasRef} width={1280} height={720} className="block h-auto w-full" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[44%] items-end justify-between border-t border-dashed border-white/50 bg-slate-950/35 px-4 pb-2 text-[10px] font-semibold text-white/80">
                    <span>Area Panel Sambutan</span>
                    <span>Area Kartu Login</span>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={() => fileRef.current?.click()}>
                    <i className="fa-solid fa-rotate-left text-[11px]" aria-hidden />
                    Ganti Foto
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => update({ rotation: (state.rotation + 90) % 360 })}
                  >
                    <i className="fa-solid fa-rotate text-[11px]" aria-hidden />
                    Putar 90°
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      update({
                        zoom: 100,
                        offsetX: 0,
                        offsetY: 0,
                        brightness: 100,
                        contrast: 100,
                        rotation: 0,
                      })
                    }
                  >
                    Reset
                  </Button>
                </div>
              </div>

              <div className="space-y-3 rounded border border-slate-200 bg-slate-50 p-3">
                <Slider label="Zoom / Perbesaran" value={state.zoom} suffix="%" min={100} max={220} onChange={(zoom) => update({ zoom })} />
                <Slider label="Geser Kiri – Kanan" value={state.offsetX} suffix="%" min={-50} max={50} onChange={(offsetX) => update({ offsetX })} />
                <Slider label="Geser Atas – Bawah" value={state.offsetY} suffix="%" min={-50} max={50} onChange={(offsetY) => update({ offsetY })} />
                <Slider label="Kecerahan" value={state.brightness} suffix="%" min={60} max={140} onChange={(brightness) => update({ brightness })} />
                <Slider label="Kontras" value={state.contrast} suffix="%" min={70} max={140} onChange={(contrast) => update({ contrast })} />

                <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
                  <Button size="sm" onClick={() => void simpan()} loading={uploading}>
                    <i className="fa-solid fa-upload text-[11px]" aria-hidden />
                    Terapkan &amp; Tambahkan
                  </Button>
                  <Button size="sm" variant="secondary" onClick={onClose} disabled={uploading}>
                    Batal
                  </Button>
                </div>
              </div>
            </div>
          )}

          <input
            ref={fileRef}
            id="loginBackgroundEditorFile"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => pilihFile(event.target.files?.[0])}
          />
        </div>
      </div>
    </div>
  );
}
