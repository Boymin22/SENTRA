"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { sendTestEmail, type EmailRecipient } from "@/lib/api/email";
import type { SettingsMap } from "@/lib/api/settings";
import { useEmailRecipients } from "../hooks/use-email-recipients";

interface Props {
  settings: SettingsMap;
  saving: boolean;
  onSave: (patch: SettingsMap) => Promise<void>;
}

export function EmailNotificationSettings({ settings, saving, onSave }: Props) {
  const {
    recipients,
    loading,
    saving: savingRecipients,
    error: recipientError,
    add,
    setActive,
    remove,
  } = useEmailRecipients();

  const [senderName, setSenderName] = useState("");
  const [notifyDocuments, setNotifyDocuments] = useState(true);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [testing, setTesting] = useState(false);
  const [testMessage, setTestMessage] = useState("");
  const [testError, setTestError] = useState("");

  useEffect(() => {
    setSenderName(settings.email_sender_name || "SENTRA Bawaslu Kota Pasuruan");
    setNotifyDocuments(settings.email_notify_documents !== "0");
  }, [settings]);

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      await onSave({
        email_sender_name: senderName.trim(),
        email_notify_documents: notifyDocuments ? "1" : "0",
      });
      setMessage("Pengaturan email berhasil disimpan.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan email.",
      );
    }
  }

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    const value = email.trim();
    if (!value) return;
    setMessage("");
    setTestMessage("");
    try {
      await add(nama.trim(), value);
      setNama("");
      setEmail("");
      setMessage("Penerima email berhasil ditambahkan.");
    } catch {
      // error ditangani hook
    }
  }

  async function handleRemove(recipient: EmailRecipient) {
    if (!window.confirm(`Hapus ${recipient.email} dari daftar penerima?`)) return;
    setMessage("");
    try {
      await remove(recipient.id);
      setMessage(`Penerima ${recipient.email} dihapus.`);
    } catch {
      // error ditangani hook
    }
  }

  async function handleTest() {
    setTestMessage("");
    setTestError("");
    setTesting(true);
    try {
      const result = await sendTestEmail();
      setTestMessage(
        `Email percobaan terkirim ke ${result.sent} penerima aktif.`,
      );
    } catch (err) {
      setTestError(
        err instanceof Error ? err.message : "Gagal mengirim email percobaan.",
      );
    } finally {
      setTesting(false);
    }
  }

  const activeCount = recipients.filter((recipient) => recipient.aktif).length;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Pengirim &amp; Pemicu Notifikasi</CardTitle>
          <CardDescription>
            Atur nama pengirim dan kapan notifikasi email dikirim otomatis.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {message && <Alert tone="success">{message}</Alert>}
          {error && <Alert tone="error">{error}</Alert>}

          <form className="space-y-4" onSubmit={handleSave}>
            <Field
              label="Nama Pengirim"
              htmlFor="emailSenderName"
              hint="Tampil sebagai nama pengirim di kotak masuk."
            >
              <Input
                id="emailSenderName"
                value={senderName}
                onChange={(event) => setSenderName(event.target.value)}
                placeholder="SENTRA Bawaslu Kota Pasuruan"
              />
            </Field>

            <label className="flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50/70 px-3.5 py-3">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 accent-sentra-red"
                checked={notifyDocuments}
                onChange={(event) => setNotifyDocuments(event.target.checked)}
              />
              <span>
                <span className="block text-xs font-semibold text-slate-800">
                  Kirim email saat arsip/laporan baru disimpan
                </span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-slate-500">
                  Notifikasi dikirim ke semua penerima aktif di bawah. Edit arsip
                  lama tidak memicu email.
                </span>
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" loading={saving}>
                <i className="fa-solid fa-floppy-disk text-xs" aria-hidden />
                Simpan Pengaturan
              </Button>
              <Button
                type="button"
                variant="secondary"
                loading={testing}
                onClick={handleTest}
                disabled={activeCount === 0}
              >
                <i className="fa-solid fa-paper-plane text-xs" aria-hidden />
                Kirim Tes ke Penerima Aktif
              </Button>
            </div>

            {testMessage && <Alert tone="success">{testMessage}</Alert>}
            {testError && <Alert tone="error">{testError}</Alert>}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Penerima Notifikasi</CardTitle>
          <CardDescription>
            {activeCount} alamat aktif dari {recipients.length} penerima. Notifikasi
            dikirim satu per satu agar alamat lain tidak terekspos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {recipientError && <Alert tone="error">{recipientError}</Alert>}

          <form className="flex flex-wrap items-end gap-3" onSubmit={handleAdd}>
            <Field
              label="Nama (opsional)"
              htmlFor="recipientNama"
              className="min-w-[200px] flex-1"
            >
              <Input
                id="recipientNama"
                value={nama}
                onChange={(event) => setNama(event.target.value)}
                placeholder="Koordinator Sekretariat"
              />
            </Field>
            <Field
              label="Alamat Email"
              htmlFor="recipientEmail"
              className="min-w-[240px] flex-1"
            >
              <Input
                id="recipientEmail"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nama@bawaslu.go.id"
              />
            </Field>
            <Button
              type="submit"
              loading={savingRecipients}
              disabled={!email.trim()}
            >
              <i className="fa-solid fa-plus text-xs" aria-hidden />
              Tambah
            </Button>
          </form>

          <div className="rounded-md border border-slate-200">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-sentra-red" />
                Memuat penerima…
              </div>
            ) : recipients.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500">
                Belum ada penerima email. Tambahkan alamat di atas.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recipients.map((recipient) => (
                  <li
                    key={recipient.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <label className="flex min-w-0 flex-1 items-center gap-3">
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-sentra-red"
                        checked={recipient.aktif}
                        disabled={savingRecipients}
                        onChange={(event) =>
                          void setActive(recipient.id, event.target.checked)
                        }
                        aria-label={`Aktifkan ${recipient.email}`}
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-slate-800">
                          {recipient.nama || recipient.email}
                        </span>
                        <span className="block truncate text-[11px] text-slate-500">
                          {recipient.email}
                        </span>
                      </span>
                    </label>
                    <span
                      className={
                        recipient.aktif
                          ? "rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700"
                          : "rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500"
                      }
                    >
                      {recipient.aktif ? "Aktif" : "Nonaktif"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemove(recipient)}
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
    </div>
  );
}
