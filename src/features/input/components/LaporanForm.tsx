"use client";

import type { ReactNode } from "react";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import type { LaporanField, LaporanSection } from "../hooks/use-laporan-schema";

function FieldControl({
  field,
  value,
  disabled,
  staffOptions,
  staffLoading,
  onChange,
}: {
  field: LaporanField;
  value: string;
  disabled: boolean;
  staffOptions: string[];
  staffLoading: boolean;
  onChange: (value: string) => void;
}) {
  if (field.type === "select") {
    const fromStaff = field.optionsSource === "staff";
    const baseOptions = fromStaff ? staffOptions : (field.options ?? []);
    // Nilai lama yang tidak ada lagi di daftar pegawai tetap ditampilkan
    // agar tidak hilang diam-diam saat formulir dibuka kembali.
    const options =
      value && !baseOptions.includes(value)
        ? [value, ...baseOptions]
        : baseOptions;

    if (fromStaff && staffLoading) {
      return (
        <select
          id={`laporan_${field.key}`}
          disabled
          className="h-10 w-full rounded-md border border-slate-300 bg-slate-100 px-3 text-sm text-slate-500 outline-none"
        >
          <option value="">Memuat daftar pegawai…</option>
        </select>
      );
    }

    if (fromStaff && staffOptions.length === 0) {
      return (
        <Input
          id={`laporan_${field.key}`}
          value={value}
          disabled={disabled}
          placeholder={field.placeholder ?? "Nama penerima laporan"}
          onChange={(event) => onChange(event.target.value)}
        />
      );
    }

    return (
      <select
        id={`laporan_${field.key}`}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-sentra-red focus:ring-2 focus:ring-sentra-red/15 disabled:bg-slate-100"
      >
        <option value="">— Pilih —</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === "textarea") {
    return (
      <Textarea
        id={`laporan_${field.key}`}
        value={value}
        rows={field.rows ?? 3}
        disabled={disabled}
        placeholder={field.placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  return (
    <Input
      id={`laporan_${field.key}`}
      value={value}
      disabled={disabled}
      placeholder={field.placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export function LaporanForm({
  sections,
  data,
  disabled,
  staffOptions = [],
  staffLoading = false,
  sectionExtras,
  onChange,
}: {
  sections: LaporanSection[];
  data: Record<string, string>;
  disabled: boolean;
  /** Nama pegawai aktif untuk field dengan `optionsSource: "staff"`. */
  staffOptions?: string[];
  staffLoading?: boolean;
  /** Konten tambahan per judul bagian, mis. unggah foto bukti. */
  sectionExtras?: Record<string, ReactNode>;
  onChange: (key: string, value: string) => void;
}) {
  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <Card key={section.title}>
          <CardHeader>
            <CardTitle>{section.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {section.fields.map((field) => (
                <Field
                  key={field.key}
                  label={field.label}
                  htmlFor={`laporan_${field.key}`}
                  hint={field.hint}
                  className={cn(field.span === 2 && "sm:col-span-2")}
                >
                  <FieldControl
                    field={field}
                    value={data[field.key] ?? ""}
                    disabled={disabled}
                    staffOptions={staffOptions}
                    staffLoading={staffLoading}
                    onChange={(value) => onChange(field.key, value)}
                  />
                </Field>
              ))}
            </div>
            {sectionExtras?.[section.title]}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
