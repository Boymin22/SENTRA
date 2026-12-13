"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { listDocuments } from "@/lib/api/documents";
import { ApiError } from "@/lib/api/client";
import type { DocumentDto } from "@/types/api";

type Status = "loading" | "ready" | "error";

export function useDocuments() {
  const router = useRouter();
  const [documents, setDocuments] = useState<DocumentDto[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setStatus("loading");
    setError("");

    listDocuments()
      .then((data) => {
        if (!active) return;
        setDocuments(data);
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          router.replace("/login");
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Gagal memuat data dashboard.",
        );
        setStatus("error");
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [router, version]);

  return {
    documents,
    status,
    error,
    reload: () => setVersion((value) => value + 1),
  };
}
