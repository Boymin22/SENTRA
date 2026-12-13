"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { useStaff } from "../hooks/use-staff";

export function StaffSettings() {
  const { signers, loading, saving, error, add, remove } = useStaff();
  const [nama, setNama] = useState("");
  const [jabatan, setJabatan] = useState("");
  const [message, setMessage] = useState("");

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    const value = nama.trim();
    if (!value) return;
    setMessage("");
    try {
      await add(value, jabatan.trim());
      setNama("");
      setJabatan("");
      setMessage(`Pegawai "${value}" berhasil ditambahkan.`);
    } catch {
      // pesan error sudah ditangani hook
    }
  }

  async function handleRemove(namaPegawai: string) {
    if (!window.confirm(`Hapus "${namaPegawai}" dari daftar pegawai?`)) return;
    setMessage("");
    try {
      await remove(namaPegawai);
      setMessage(`Pegawai "${namaPegawai}" dihapus.`);
    } catch {
      // pesan error sudah ditangani hook
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pegawai Penerima Laporan</CardTitle>
        <CardDescription>
          Nama-nama ini muncul sebagai pilihan penerima/tanda tangan pada lembar laporan.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {message && <Alert tone="success">{message}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        <form className="flex flex-wrap items-end gap-3" onSubmit={handleAdd}>
          <Field label="Nama Pegawai" htmlFor="staffNama" className="min-w-[220px] flex-1">
            <Input
              id="staffNama"
              value={nama}
              onChange={(event) => setNama(event.target.value)}
              placeholder="Nama lengkap"
            />
          </Field>
          <Field label="Jabatan (opsional)" htmlFor="staffJabatan" className="min-w-[200px] flex-1">
            <Input
              id="staffJabatan"
              value={jabatan}
              onChange={(event) => setJabatan(event.target.value)}
              placeholder="Koordinator Sekretariat"
            />
          </Field>
          <Button type="submit" loading={saving} disabled={!nama.trim()}>
            <i className="fa-solid fa-plus text-xs" aria-hidden />
            Tambah
          </Button>
        </form>

        <div className="rounded-md border border-slate-200">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
              Memuat pegawai…
            </div>
          ) : signers.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-slate-500">
              Belum ada pegawai terdaftar.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {signers.map((signer, index) => (
                <li key={signer.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-800">
                      {index + 1}. {signer.nama}
                    </p>
                    {signer.jabatan && (
                      <p className="truncate text-[11px] text-slate-500">{signer.jabatan}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(signer.nama)}
                    className="text-[11px] font-semibold text-red-600 hover:underline"
                  >
                    Hapus
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
