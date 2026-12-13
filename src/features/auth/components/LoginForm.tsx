"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { ApiError } from "@/lib/api/client";
import {
  login,
  requestPasswordOtp,
  resetPassword,
} from "@/lib/api/auth";

const schema = z.object({
  identifier: z.string().trim().min(1, "Email atau username wajib diisi."),
  password: z.string().min(1, "Password wajib diisi."),
});

type LoginValues = z.infer<typeof schema>;
type Mode = "login" | "reset";
type ResetStep = "email" | "otp";

interface LoginFormProps {
  heading?: string;
  desc?: string;
  instagram?: string;
  youtube?: string;
  website?: string;
  backgroundUrl?: string;
}

const DEFAULT_HEADING =
  "Pelayanan administrasi penanganan pelanggaran dan penyelesaian sengketa.";
const DEFAULT_DESC =
  "Kelola formulir B.1–B.4, blangko PSPP, arsip dokumen, dan kebutuhan cetak F4 dalam satu alur kerja yang tertata.";

function normalizedLink(value: string | undefined, kind: "instagram" | "youtube" | "website") {
  const text = String(value || "").trim();
  if (!text) return "";
  if (/^https?:\/\//i.test(text)) return text;
  const clean = text.replace(/^@/, "").replace(/^\/+|\/+$/g, "");
  if (!clean) return "";
  if (kind === "instagram") return `https://instagram.com/${clean}`;
  if (kind === "youtube") {
    return /\s/.test(clean)
      ? `https://www.youtube.com/results?search_query=${encodeURIComponent(clean)}`
      : `https://www.youtube.com/@${clean}`;
  }
  return `https://${clean}`;
}

export function LoginForm({
  heading = DEFAULT_HEADING,
  desc = DEFAULT_DESC,
  instagram,
  youtube,
  website,
  backgroundUrl,
}: LoginFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<Mode>("login");
  const [resetStep, setResetStep] = useState<ResetStep>("email");
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetPasswordValue, setResetPasswordValue] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetNotice, setResetNotice] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [showResetPassword, setShowResetPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setError(null);
    setNotice(null);
    try {
      await login(values);
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Tidak dapat masuk. Periksa koneksi lalu coba lagi.",
      );
    }
  }

  function openReset() {
    setMode("reset");
    setResetStep("email");
    setResetError("");
    setResetNotice("");
    setResetOtp("");
    setResetPasswordValue("");
    setResetConfirm("");
    setError(null);
    setNotice(null);
  }

  function closeReset() {
    setMode("login");
    setResetError("");
    setResetNotice("");
  }

  async function handleRequestOtp(event: React.FormEvent) {
    event.preventDefault();
    const email = resetEmail.trim();
    if (!email) {
      setResetError("Alamat email wajib diisi.");
      return;
    }

    setResetBusy(true);
    setResetError("");
    setResetNotice("");
    try {
      const result = await requestPasswordOtp(email);
      setResetStep("otp");
      setResetNotice(
        result.message ||
          "Kode OTP sudah dikirim. Periksa kotak masuk dan folder spam.",
      );
    } catch (err) {
      setResetError(
        err instanceof ApiError ? err.message : "Gagal meminta kode OTP.",
      );
    } finally {
      setResetBusy(false);
    }
  }

  async function handleResendOtp() {
    const email = resetEmail.trim();
    if (!email) return;
    setResetBusy(true);
    setResetError("");
    try {
      const result = await requestPasswordOtp(email);
      setResetNotice(
        result.message || "Kode OTP baru sudah dikirim ke email Anda.",
      );
    } catch (err) {
      setResetError(
        err instanceof ApiError ? err.message : "Gagal mengirim ulang OTP.",
      );
    } finally {
      setResetBusy(false);
    }
  }

  async function handleResetPassword(event: React.FormEvent) {
    event.preventDefault();
    const email = resetEmail.trim();
    const otp = resetOtp.trim();

    if (!/^\d{6}$/.test(otp)) {
      setResetError("Kode OTP harus 6 angka.");
      return;
    }

    if (resetPasswordValue.length < 6) {
      setResetError("Sandi baru minimal 6 karakter.");
      return;
    }

    if (resetPasswordValue !== resetConfirm) {
      setResetError("Konfirmasi sandi tidak sama.");
      return;
    }

    setResetBusy(true);
    setResetError("");
    try {
      await resetPassword({ email, otp, password: resetPasswordValue });
      setValue("identifier", email);
      setNotice("Sandi berhasil diperbarui. Silakan masuk dengan sandi baru.");
      setMode("login");
      setResetOtp("");
      setResetPasswordValue("");
      setResetConfirm("");
    } catch (err) {
      setResetError(
        err instanceof ApiError ? err.message : "Gagal mengubah sandi.",
      );
    } finally {
      setResetBusy(false);
    }
  }

  const links = [
    { href: normalizedLink(instagram, "instagram"), label: "Instagram", icon: "fa-brands fa-instagram" },
    { href: normalizedLink(youtube, "youtube"), label: "YouTube", icon: "fa-brands fa-youtube" },
    { href: normalizedLink(website, "website"), label: "Website", icon: "fa-solid fa-globe" },
  ].filter((link) => link.href);

  return (
    <div className="grid min-h-screen bg-slate-950 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden border-r border-white/10 p-10 lg:flex lg:flex-col lg:justify-between">
        {backgroundUrl && (
          <div
            data-testid="login-background"
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url("${backgroundUrl}")` }}
          />
        )}
        <div className="absolute inset-0 bg-slate-950/70" />
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(900px 500px at 10% 0%, rgba(156,28,34,0.45), transparent 60%), radial-gradient(700px 500px at 90% 100%, rgba(138,101,22,0.28), transparent 55%)",
          }}
        />
        <div className="relative flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white p-2 shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/sentra/logo-bawaslu-lambang.png"
              alt="Logo Bawaslu"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <p className="text-2xl font-bold tracking-wide text-white">SENTRA</p>
            <p className="text-xs text-slate-300">Bawaslu Kota Pasuruan</p>
          </div>
        </div>

        <div className="relative max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400">
            Ruang kerja petugas
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-white">
            {heading}
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300">
            {desc}
          </p>
        </div>

        <div className="relative space-y-3">
          <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
              <i className="fa-solid fa-shield-halved mr-1.5 text-amber-400" aria-hidden />
              Sesi petugas terverifikasi
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
              <i className="fa-solid fa-print mr-1.5 text-amber-400" aria-hidden />
              Format kertas F4
            </span>
          </div>
          {links.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300 transition hover:border-white/25 hover:text-white"
                >
                  <i className={link.icon} aria-hidden />
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="flex items-center justify-center bg-slate-50 p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="mb-7 lg:hidden">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-white p-2 shadow-sm ring-1 ring-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/sentra/logo-bawaslu-lambang.png"
                alt="Logo Bawaslu"
                className="h-full w-full object-contain"
              />
            </div>
            <p className="text-lg font-bold text-slate-900">SENTRA</p>
            <p className="text-xs text-slate-500">Bawaslu Kota Pasuruan</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900">
                {mode === "login" ? "Masuk ke SENTRA" : "Atur Ulang Sandi"}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {mode === "login"
                  ? "Gunakan email terdaftar atau username petugas untuk melanjutkan."
                  : resetStep === "email"
                    ? "Masukkan email akun. Kami akan mengirim kode OTP untuk membuat sandi baru."
                    : `Masukkan kode OTP yang dikirim ke ${resetEmail}.`}
              </p>
            </div>

            {notice && (
              <Alert tone="success" className="mb-4">
                {notice}
              </Alert>
            )}
            {error && (
              <Alert tone="error" className="mb-4">
                {error}
              </Alert>
            )}

            {mode === "login" ? (
              <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
                <Field
                  label="Email atau username"
                  htmlFor="username"
                  error={errors.identifier?.message}
                >
                  <Input
                    id="username"
                    autoComplete="username"
                    placeholder="nama@bawaslu.go.id"
                    {...register("identifier")}
                  />
                </Field>

                <Field
                  label="Password"
                  htmlFor="password"
                  error={errors.password?.message}
                >
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      className="pr-10"
                      {...register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-400 transition hover:text-slate-700"
                      aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                    >
                      <i
                        className={`fa-regular ${showPassword ? "fa-eye-slash" : "fa-eye"} text-xs`}
                        aria-hidden
                      />
                    </button>
                  </div>
                </Field>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={openReset}
                    className="text-[11px] font-semibold text-sentra-red hover:underline"
                  >
                    Lupa sandi?
                  </button>
                </div>

                <Button type="submit" className="w-full" loading={isSubmitting}>
                  <i className="fa-solid fa-right-to-bracket text-xs" aria-hidden />
                  Masuk
                </Button>
              </form>
            ) : resetStep === "email" ? (
              <form className="space-y-4" onSubmit={handleRequestOtp} noValidate>
                {resetError && <Alert tone="error">{resetError}</Alert>}
                <Field label="Email akun" htmlFor="resetEmail">
                  <Input
                    id="resetEmail"
                    type="email"
                    autoComplete="email"
                    placeholder="nama@bawaslu.go.id"
                    value={resetEmail}
                    onChange={(event) => setResetEmail(event.target.value)}
                  />
                </Field>
                <Button type="submit" className="w-full" loading={resetBusy}>
                  <i className="fa-solid fa-paper-plane text-xs" aria-hidden />
                  Kirim Kode OTP
                </Button>
                <button
                  type="button"
                  onClick={closeReset}
                  className="w-full text-center text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                >
                  Kembali ke login
                </button>
              </form>
            ) : (
              <form className="space-y-4" onSubmit={handleResetPassword} noValidate>
                {resetNotice && <Alert tone="success">{resetNotice}</Alert>}
                {resetError && <Alert tone="error">{resetError}</Alert>}

                <Field
                  label="Kode OTP"
                  htmlFor="resetOtp"
                  hint="6 angka dari email. Berlaku 10 menit."
                >
                  <Input
                    id="resetOtp"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    placeholder="000000"
                    className="tracking-[0.4em]"
                    value={resetOtp}
                    onChange={(event) =>
                      setResetOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                  />
                </Field>

                <Field label="Sandi baru" htmlFor="resetPassword">
                  <div className="relative">
                    <Input
                      id="resetPassword"
                      type={showResetPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Minimal 6 karakter"
                      className="pr-10"
                      value={resetPasswordValue}
                      onChange={(event) => setResetPasswordValue(event.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPassword((value) => !value)}
                      className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-400 transition hover:text-slate-700"
                      aria-label={
                        showResetPassword ? "Sembunyikan sandi" : "Tampilkan sandi"
                      }
                    >
                      <i
                        className={`fa-regular ${showResetPassword ? "fa-eye-slash" : "fa-eye"} text-xs`}
                        aria-hidden
                      />
                    </button>
                  </div>
                </Field>

                <Field label="Ulangi sandi baru" htmlFor="resetConfirm">
                  <Input
                    id="resetConfirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Ketik ulang sandi baru"
                    value={resetConfirm}
                    onChange={(event) => setResetConfirm(event.target.value)}
                  />
                </Field>

                <Button type="submit" className="w-full" loading={resetBusy}>
                  <i className="fa-solid fa-floppy-disk text-xs" aria-hidden />
                  Simpan Sandi Baru
                </Button>

                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setResetStep("email");
                      setResetError("");
                      setResetNotice("");
                    }}
                    className="text-[11px] font-semibold text-slate-500 hover:text-slate-800"
                  >
                    Ganti email
                  </button>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={resetBusy}
                    className="text-[11px] font-semibold text-sentra-red hover:underline disabled:opacity-50"
                  >
                    Kirim ulang OTP
                  </button>
                </div>
              </form>
            )}
          </div>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-slate-500">
            Aplikasi baru sedang dimigrasi bertahap. Untuk sementara,{" "}
            <a href="/legacy" className="font-semibold text-sentra-red hover:underline">
              aplikasi lama
            </a>{" "}
            tetap tersedia.
          </p>
        </div>
      </section>
    </div>
  );
}
