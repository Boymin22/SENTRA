"use client";

import { useEffect, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { SettingsMap } from "@/lib/api/settings";

interface Props {
  settings: SettingsMap;
  saving: boolean;
  onSave: (patch: SettingsMap) => Promise<void>;
}

export function LoginIdentitySettings({ settings, saving, onSave }: Props) {
  const [heading, setHeading] = useState("");
  const [desc, setDesc] = useState("");
  const [instagram, setInstagram] = useState("");
  const [youtube, setYoutube] = useState("");
  const [website, setWebsite] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setHeading(settings.login_heading || "");
    setDesc(settings.login_desc || "");
    setInstagram(settings.login_instagram || "");
    setYoutube(settings.login_youtube || "");
    setWebsite(settings.login_website || "");
  }, [settings]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      await onSave({
        login_heading: heading.trim(),
        login_desc: desc.trim(),
        login_instagram: instagram.trim(),
        login_youtube: youtube.trim(),
        login_website: website.trim(),
      });
      setMessage("Identitas halaman login berhasil disimpan.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan identitas login.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Identitas Halaman Login</CardTitle>
        <CardDescription>
          Teks sambutan dan tautan resmi yang tampil di halaman login.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {message && <Alert tone="success" className="mb-4">{message}</Alert>}
        {error && <Alert tone="error" className="mb-4">{error}</Alert>}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <Field label="Judul Sambutan" htmlFor="loginHeading">
            <Input
              id="loginHeading"
              value={heading}
              onChange={(event) => setHeading(event.target.value)}
              placeholder="Pelayanan Administrasi…"
            />
          </Field>
          <Field label="Deskripsi" htmlFor="loginDesc">
            <Textarea
              id="loginDesc"
              rows={4}
              value={desc}
              onChange={(event) => setDesc(event.target.value)}
              placeholder="Portal internal petugas…"
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Instagram" htmlFor="loginInstagram" hint="Username atau URL.">
              <Input
                id="loginInstagram"
                value={instagram}
                onChange={(event) => setInstagram(event.target.value)}
                placeholder="@bawaslupasuruan"
              />
            </Field>
            <Field label="YouTube" htmlFor="loginYoutube" hint="Nama kanal atau URL.">
              <Input
                id="loginYoutube"
                value={youtube}
                onChange={(event) => setYoutube(event.target.value)}
                placeholder="Bawaslu Kota Pasuruan"
              />
            </Field>
            <Field label="Website" htmlFor="loginWebsite" hint="Alamat situs resmi.">
              <Input
                id="loginWebsite"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                placeholder="bawaslupasuruan.go.id"
              />
            </Field>
          </div>

          <Button type="submit" loading={saving}>
            <i className="fa-solid fa-floppy-disk text-xs" aria-hidden />
            Simpan Identitas
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
