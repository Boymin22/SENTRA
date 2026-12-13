"use client";

import {
  LAPORAN_FORM_SCHEMAS,
  type LaporanSchemas,
} from "../lib/laporan-schema";

export type {
  LaporanField,
  LaporanSection,
  LaporanSchemas,
} from "../lib/laporan-schema";

/** Skema formulir B.1–B.4 tersedia statis, tanpa unduh modul core. */
export function useLaporanSchema(): {
  schemas: LaporanSchemas;
  error: string;
} {
  return { schemas: LAPORAN_FORM_SCHEMAS, error: "" };
}
