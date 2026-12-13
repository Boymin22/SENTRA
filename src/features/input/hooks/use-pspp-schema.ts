"use client";

import { useEffect, useState } from "react";
import type { PaperTemplate } from "@/features/paper/types";
import {
  findPsppTemplate,
  loadPsppPayload,
} from "@/features/paper/lib/pspp-data-client";
import {
  cariJudulBagianPspp,
  cariLabelFieldPspp,
  labelDariKunciFieldPspp,
} from "../lib/pspp-labels";

export interface PsppField {
  key: string;
  label: string;
  placeholder: string;
  long: boolean;
}

export interface PsppSection {
  title: string;
  fields: PsppField[];
}

const LONG_FIELD = /uraian|alasan|keterangan|isi|pokok|petitum|kronologi|dalil|objek|tujuan|catatan/i;

function rapikanLabel(value: string, key: string) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  return text || key;
}

export function usePsppSchema(model: string) {
  const [templates, setTemplates] = useState<PaperTemplate[]>([]);
  const [sections, setSections] = useState<PsppSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    loadPsppPayload()
      .then((payload) => {
        if (!active) return;

        const list = payload.templates.filter(
          (template) => template.code !== "PSPP8" && template.code !== "PSPP9",
        );
        setTemplates(list);

        const template = findPsppTemplate(payload, model);
        if (!template) {
          setSections([]);
          return;
        }

        const doc = new DOMParser().parseFromString(
          `<div>${template.html}</div>`,
          "text/html",
        );
        const seen = new Set<string>();
        const grouped = new Map<string, PsppField[]>();

        doc.querySelectorAll<HTMLElement>("[data-field]").forEach((element) => {
          const key = element.getAttribute("data-field") || "";
          if (!key || seen.has(key)) return;
          seen.add(key);

          const rawLabel =
            cariLabelFieldPspp(element) ||
            labelDariKunciFieldPspp(key) ||
            key;
          const label = rapikanLabel(rawLabel, key);
          const sectionTitle =
            cariJudulBagianPspp(element) || "Isian";
          const placeholder = element.getAttribute("data-placeholder") || "";

          const field: PsppField = {
            key,
            label,
            placeholder,
            long: LONG_FIELD.test(`${label} ${key}`),
          };

          const bucket = grouped.get(sectionTitle) || [];
          bucket.push(field);
          grouped.set(sectionTitle, bucket);
        });

        setSections(
          Array.from(grouped.entries()).map(([title, fields]) => ({
            title,
            fields,
          })),
        );
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Gagal memuat blangko PSPP.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [model]);

  return { templates, sections, loading, error };
}
