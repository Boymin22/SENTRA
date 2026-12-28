"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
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
 * Ganti username dan/atau sandi hanya setelah verifikasi akun Google
 * pemilik website. Tidak ada perubahan kredensial langsung tanpa verifikasi.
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
  const [usernameBaru, setUsernameBaru] = useState(currentUsername);
  const [passwordBaru, setPasswordBaru] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [activeUsername, setActiveUsername] = useState(currentUsername);
  const [saved, setSaved] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => {
      router.replace("/login");
      router.refresh();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [saved, router]);

  async function handleCredential(credential: string) {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const result = await verifyGoogleRecovery(credential);
      setToken(result.token);
      setVerifiedEmail(result.email);
      setUsernameBaru(activeUsername);
      setMessage(
        `Akun Google ${result.email} terverifikasi. Silakan ubah username dan/atau sandi akun ${activeUsername}.`,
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

  function resetForm(nextUsername = activeUsername) {
    setToken("");
    setVerifiedEmail("");
    setUsernameBaru(nextUsername);
    setPasswordBaru("");
    setKonfirmasi("");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!token) {
      setError("Verifikasi akun Google pemilik website terlebih dahulu.");
      return;
    }

    const nextUsername = usernameBaru.trim();
    if (!nextUsername) {
      setError("Username baru wajib diisi.");
      return;
    }

    if (nextUsername.length > 100) {
      setError("Username baru maksimal 100 karakter.");
      return;
    }

    const usernameChanged = nextUsername !== activeUsername;
    const passwordChanged = passwordBaru.length > 0;

    if (!usernameChanged && !passwordChanged) {
      setError("Tidak ada perubahan. Isi username baru atau sandi baru.");
      return;
    }

    if (passwordChanged && passwordBaru.length < 6) {
      setError("Password baru minimal 6 karakter.");
      return;
    }

    if (passwordChanged && passwordBaru !== konfirmasi) {
      setError("Konfirmasi password tidak sama.");
      return;
    }

    setBusy(true);
    try {
      const result = await resetPassword({
        token,
        username: activeUsername,
        newUsername: usernameChanged ? nextUsername : undefined,
        password: passwordChanged ? passwordBaru : undefined,
      });

      const finalUsername = result.username || nextUsername;
      setActiveUsername(finalUsername);
      resetForm(finalUsername);

      const parts: string[] = [];
      if (result.usernameChanged) parts.push("Username");
      if (result.passwordChanged) parts.push("Password");
      setMessage(
        `${parts.length ? parts.join(" dan ") : "Akun"} berhasil diperbarui. Semua sesi lama dicabut, silakan login kembali dengan username ${finalUsername}.`,
      );
      setSaved(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan perubahan akun.",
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
          Penggantian username dan/atau password hanya dapat dilakukan oleh
          pemilik akun Google <strong>{recoveryEmail}</strong> melalui
          verifikasi Google.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {message && <Alert tone="success">{message}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        <div className="rounded-md border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-700">
          Username aktif: <strong>{activeUsername}</strong>
        </div>

        {!token ? (
          <div className="space-y-3">
            <p className="text-xs leading-relaxed text-slate-600">
              Masuk dengan akun Google pemilik website untuk membuka form
              penggantian username dan password.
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
                penggantian akun aktif.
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
                Terverifikasi sebagai <strong>{verifiedEmail}</strong>. Perubahan
                akan diterapkan ke akun <strong>{activeUsername}</strong>. Kosongkan
                salah satu bagian bila hanya ingin mengubah yang lain.
              </Alert>
            </div>
            <Field
              label="Username Baru"
              htmlFor="accountUsernameBaru"
              hint={`Biarkan ${activeUsername} bila tidak ingin mengubah username.`}
              className="sm:col-span-2"
            >
              <Input
                id="accountUsernameBaru"
                autoComplete="username"
                value={usernameBaru}
                onChange={(event) => setUsernameBaru(event.target.value)}
                disabled={busy}
              />
            </Field>
            <Field label="Password Baru (opsional)" htmlFor="accountPasswordBaru">
              <Input
                id="accountPasswordBaru"
                type="password"
                autoComplete="new-password"
                placeholder="Kosongkan bila tidak ganti sandi"
                value={passwordBaru}
                onChange={(event) => setPasswordBaru(event.target.value)}
                disabled={busy}
              />
            </Field>
            <Field
              label="Ulangi Password Baru"
              htmlFor="accountKonfirmasi"
            >
              <Input
                id="accountKonfirmasi"
                type="password"
                autoComplete="new-password"
                placeholder="Ketik ulang password baru"
                value={konfirmasi}
                onChange={(event) => setKonfirmasi(event.target.value)}
                disabled={busy}
              />
            </Field>
            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button type="submit" loading={busy}>
                <i className="fa-solid fa-floppy-disk text-xs" aria-hidden />
                Simpan Perubahan Akun
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={busy}
                onClick={() => {
                  resetForm();
                  setMessage("");
                  setError("");
                  setSaved(false);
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
