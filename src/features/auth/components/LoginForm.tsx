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
import { login } from "@/lib/api/auth";

const schema = z.object({
  username: z.string().trim().min(1, "Username wajib diisi."),
  password: z.string().min(1, "Password wajib diisi."),
});

type LoginValues = z.infer<typeof schema>;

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
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { username: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setError(null);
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
              <h2 className="text-lg font-bold text-slate-900">Masuk ke SENTRA</h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Gunakan akun petugas untuk melanjutkan ke ruang kerja.
              </p>
            </div>

            {error && (
              <Alert tone="error" className="mb-4">
                {error}
              </Alert>
            )}

            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
              <Field
                label="Username"
                htmlFor="username"
                error={errors.username?.message}
              >
                <Input
                  id="username"
                  autoComplete="username"
                  placeholder="admin_sentra"
                  {...register("username")}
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

              <Button type="submit" className="w-full" loading={isSubmitting}>
                <i className="fa-solid fa-right-to-bracket text-xs" aria-hidden />
                Masuk
              </Button>
            </form>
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
