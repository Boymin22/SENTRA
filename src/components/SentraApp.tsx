"use client";

import { useEffect, useRef } from "react";
import sentraMarkup from "./sentra-markup";

/**
 * <SentraApp />
 *
 * Merender markup SENTRA asli lalu menjalankan skrip aplikasinya.
 *
 * Kenapa memakai dangerouslySetInnerHTML?
 * Aplikasi ini adalah aplikasi DOM imperatif yang sudah teruji: lembar kerja
 * F4, preview dokumen resmi, cetak PDF, unggah bukti, dsb. Semuanya bekerja
 * langsung pada elemen DOM lewat `id` dan atribut `onclick`. Merender ulang
 * 94 KB markup itu menjadi komponen React akan berisiko mengubah perilaku
 * cetak dan tata letak dokumen resmi.
 *
 * Jadi strategi migrasinya:
 *   - Markup & logika tampilan: dipertahankan (tampilan identik)
 *   - Data (dokumen, users, pengaturan) & berkas: pindah ke D1 + R2
 *     lewat src/lib/sentra-bridge.ts
 */
/**
 * Versi aset statis SENTRA.
 *
 * `app-core.js` dan `app-bridge.js` disajikan dengan nama file tetap, jadi
 * browser bisa terus memakai salinan lama setelah deploy. Parameter versi
 * ini memaksa browser mengambil logika terbaru — termasuk panel isian PSPP
 * yang sebelumnya masih berupa blok kalimat.
 *
 * Naikkan nilai ini setiap kali app-core.js / app-bridge.js berubah.
 */
const ASSET_VERSION = "2026-11-30-revisi-zip1-foto-bukti";

export default function SentraApp() {
  const containerRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    // Muat aset CDN satu per satu. Beberapa library (html2pdf, docx-preview,
    // mammoth) butuh yang lain selesai dulu sebelum bisa dipakai.
    const loadScript = (src: string) =>
      new Promise<void>((resolve, reject) => {
        const existing = document.querySelector<HTMLScriptElement>(
          `script[src="${src}"]`,
        );
        if (existing) {
          if (existing.dataset.loaded === "true") return resolve();
          existing.addEventListener("load", () => resolve(), { once: true });
          existing.addEventListener("error", () => reject(new Error(src)), {
            once: true,
          });
          return;
        }
        const script = document.createElement("script");
        script.src = src;
        script.onload = () => {
          script.dataset.loaded = "true";
          resolve();
        };
        script.onerror = () => reject(new Error(`Gagal memuat ${src}`));
        document.head.appendChild(script);
      });

    const CDN = {
      html2pdf:
        "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js",
      jszip: "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js",
      docx: "https://cdn.jsdelivr.net/npm/docx-preview@0.1.20/dist/docx-preview.min.js",
      mammoth:
        "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js",
    };

    async function boot() {
      try {
        // Tailwind CSS sudah dipakai lokal melalui globals.css (@import "tailwindcss").
        // Skrip CDN cdn.tailwindcss.com DICABUT karena paksa eval() yang diblokir
        // oleh Content Security Policy (CSP). Jika dipaksa memuat, akan muncul
        // error "Content Security Policy - Eval" di console browser.

        // 2. Library pembantu (urutan mengikuti HTML aslinya, non-fatal)
        for (const src of [CDN.html2pdf, CDN.jszip, CDN.docx, CDN.mammoth]) {
          try {
            await loadScript(src);
          } catch (e) {
            console.warn("[SENTRA] Gagal memuat library (non-fatal):", src, e);
          }
        }

        if (cancelled) return;

        // 2b. Blangko PSPP (Penyelesaian Sengketa).
        //     app-core.js membaca `window.__SENTRA_PSPP__` sekali saat skrip
        //     dimuat. Bila langkah ini terlewat, semua formulir sengketa
        //     tampil kosong karena daftar blangko tidak pernah terisi.
        try {
          const respons = await fetch("/api/pspp", { cache: "no-cache" });
          if (respons.ok) {
            const data = (await respons.json()) as {
              templates?: unknown;
              sharedCss?: unknown;
            };
            (window as unknown as Record<string, unknown>).__SENTRA_PSPP__ = {
              PSPP_TEMPLATES: Array.isArray(data.templates) ? data.templates : [],
              PSPP_SHARED_CSS:
                typeof data.sharedCss === "string" ? data.sharedCss : "",
            };
          } else {
            console.error(
              `[SENTRA] blangko PSPP gagal dimuat (HTTP ${respons.status}).`,
            );
          }
        } catch (error) {
          console.error("[SENTRA] blangko PSPP gagal dimuat:", error);
        }

        if (cancelled) return;

        // 3. Skrip aplikasi inti + jembatan database.
        //    Parameter versi mencegah browser memakai app-core.js lama dari
        //    cache setelah deploy (penyebab panel PSPP lama tanpa isian).
        await loadScript(`/sentra/app-core.js?v=${ASSET_VERSION}`);
        await loadScript(`/sentra/app-bridge.js?v=${ASSET_VERSION}`);

        if (cancelled) return;

        // 4. Mulai aplikasi (cek sesi, muat data dari D1)
        if (typeof (window as any).__sentraInit === "function") {
          await (window as any).__sentraInit();
        }
      } catch (error) {
        console.error("[SENTRA] Gagal menginisialisasi aplikasi:", error);
      }
    }

    boot();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="sentra-root"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: sentraMarkup }}
    />
  );
}
