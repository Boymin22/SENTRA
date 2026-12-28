"use client";

import { useState, type FormEvent } from "react";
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
import { GoogleSignInButton } from "@/features/auth/components/GoogleSignInButton";
import { resetPassword, verifyGoogleRecovery } from "@/lib/api/auth";

/**
 * Ganti sandi hanya dapat dilakukan setelah verifikasi akun Google
 * pemilik website. Tidak ada lagi perubahan sandi langsung dari form.
 */
export function AccountSettings({
  currentUsername,
  googleClientId = "",
  recoveryEmail = "bawasluppps04@gmail.com",
}: {
  currentUsername: string;
  googleClientId?: string;
  recoveryEmail?: string;
}) {
  const [token, setToken] = useState("");
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [passwordBaru, setPasswordBaru] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleCredential(credential: string) {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const result = await verifyGoogleRecovery(credential);
      setToken(result.token);
      setVerifiedEmail(result.email);
      setMessage(
        `Akun Google ${result.email} terverifikasi. Masukkan sandi baru untuk ${currentUsername}.`,
      );
    } catch (err) {
      setToken("");
      setVerifiedEmail("");
      setError(
        err instanceof Error ? err.message : "Gagal memverifikasi akun Google.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!token) {
      setError("Verifikasi akun Google pemilik website terlebih dahulu.");
      return;
    }

    if (passwordBaru.length < 6) {
      setError("Password baru minimal 6 karakter.");
      return;
    }

    if (passwordBaru !== konfirmasi) {
      setError("Konfirmasi password tidak sama.");
      return;
    }

    setBusy(true);
    try {
      await resetPassword({
        token,
        username: currentUsername,
        password: passwordBaru,
      });
      setToken("");
      setVerifiedEmail("");
      setPasswordBaru("");
      setKonfirmasi("");
      setMessage(
        "Password berhasil diperbarui. Semua sesi lama dicabut, silakan login kembali.",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan password.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Akun Petugas</CardTitle>
        <CardDescription>
          Penggantian password hanya dapat dilakukan oleh pemilik akun Google{" "}
          <strong>{recoveryEmail}</strong> melalui verifikasi Google.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {message && <Alert tone="success">{message}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        <div className="rounded-md border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-700">
          Username aktif: <strong>{currentUsername}</strong>
        </div>

        {!token ? (
          <div className="space-y-3">
            <p className="text-xs leading-relaxed text-slate-600">
              Masuk dengan akun Google pemilik website untuk membuka form
              penggantian password.
            </p>
            {googleClientId ? (
              <GoogleSignInButton
                clientId={googleClientId}
                onCredential={handleCredential}
                onError={(msg) => setError(msg)}
                disabled={busy}
              />
            ) : (
              <Alert tone="warning">
                Login Google belum dikonfigurasi. Isi secret{" "}
                <strong>GOOGLE_CLIENT_ID</strong> di Cloudflare agar form
                penggantian password aktif.
              </Alert>
            )}
            {busy && (
              <p className="text-[11px] text-slate-500">
                Memverifikasi akun Google...
              </p>
            )}
          </div>
        ) : (
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={onSubmit}
            noValidate
          >
            <div className="sm:col-span-2">
              <Alert tone="info">
                Terverifikasi sebagai <strong>{verifiedEmail}</strong>. Sandi
                baru akan diterapkan ke akun <strong>{currentUsername}</strong>.
              </Alert>
            </div>
            <Field label="Password Baru" htmlFor="accountPasswordBaru">
              <Input
                id="accountPasswordBaru"
                type="password"
                autoComplete="new-password"
                value={passwordBaru}
                onChange={(event) => setPasswordBaru(event.target.value)}
                disabled={busy}
              />
            </Field>
            <Field label="Ulangi Password Baru" htmlFor="accountKonfirmasi">
              <Input
                id="accountKonfirmasi"
                type="password"
                autoComplete="new-password"
                value={konfirmasi}
                onChange={(event) => setKonfirmasi(event.target.value)}
                disabled={busy}
              />
            </Field>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button type="submit" loading={busy}>
                <i className="fa-solid fa-floppy-disk text-xs" aria-hidden />
                Simpan Password Baru
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={busy}
                onClick={() => {
                  setToken("");
                  setVerifiedEmail("");
                  setPasswordBaru("");
                  setKonfirmasi("");
                  setMessage("");
                  setError("");
                }}
              >
                Batal
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
