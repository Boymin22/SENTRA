"use client";

import { useCallback, useEffect, useState } from "react";
import {
  addEmailRecipient,
  listEmailRecipients,
  removeEmailRecipient,
  updateEmailRecipient,
  type EmailRecipient,
} from "@/lib/api/email";

export function useEmailRecipients() {
  const [recipients, setRecipients] = useState<EmailRecipient[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRecipients(await listEmailRecipients());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat penerima email.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const add = useCallback(
    async (nama: string, email: string) => {
      setSaving(true);
      setError("");
      try {
        await addEmailRecipient({ nama, email });
        await load();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Gagal menambah penerima email.",
        );
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [load],
  );

  const setActive = useCallback(
    async (id: number, aktif: boolean) => {
      setSaving(true);
      setError("");
      try {
        await updateEmailRecipient(id, { aktif });
        await load();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Gagal memperbarui penerima.",
        );
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [load],
  );

  const remove = useCallback(
    async (id: number) => {
      setSaving(true);
      setError("");
      try {
        await removeEmailRecipient(id);
        await load();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Gagal menghapus penerima.",
        );
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [load],
  );

  return { recipients, loading, saving, error, load, add, setActive, remove };
}
