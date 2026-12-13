"use client";

import { useEffect, useState } from "react";

export interface LaporanField {
  key: string;
  label: string;
  type: "text" | "textarea" | "select";
  options?: string[];
  span?: number;
  placeholder?: string;
  rows?: number;
}

export interface LaporanSection {
  title: string;
  fields: LaporanField[];
}

export type LaporanSchemas = Record<string, LaporanSection[]>;

export function useLaporanSchema() {
  const [schemas, setSchemas] = useState<LaporanSchemas | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    import("@/lib/core/forms-input.js")
      .then((module) => {
        if (!active) return;
        setSchemas(
          (module.LAPORAN_FORM_SCHEMAS ?? {}) as unknown as LaporanSchemas,
        );
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Gagal memuat skema formulir.",
        );
      });
    return () => {
      active = false;
    };
  }, []);

  return { schemas, error };
}
