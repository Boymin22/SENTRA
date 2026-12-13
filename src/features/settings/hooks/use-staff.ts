"use client";

import { useCallback, useEffect, useState } from "react";
import {
  addStaffSigner,
  listStaffSigners,
  removeStaffSigner,
  type StaffSigner,
} from "@/lib/api/staff";

export function useStaff() {
  const [signers, setSigners] = useState<StaffSigner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setSigners(await listStaffSigners());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat pegawai.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const add = useCallback(async (nama: string, jabatan = "") => {
    setSaving(true);
    setError("");
    try {
      await addStaffSigner({ nama, jabatan });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menambah pegawai.");
      throw err;
    } finally {
      setSaving(false);
    }
  }, [load]);

  const remove = useCallback(async (nama: string) => {
    setSaving(true);
    setError("");
    try {
      await removeStaffSigner(nama);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus pegawai.");
      throw err;
    } finally {
      setSaving(false);
    }
  }, [load]);

  return { signers, loading, saving, error, load, add, remove };
}
