"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { changeCredentials } from "@/lib/api/credentials";

const schema = z
  .object({
    username: z.string().trim().min(1, "Username wajib diisi."),
    email: z
      .string()
      .trim()
      .max(254, "Email terlalu panjang.")
      .refine(
        (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        "Alamat email tidak valid.",
      ),
    passwordLama: z.string().min(1, "Password lama wajib diisi."),
    passwordBaru: z.string().min(6, "Password baru minimal 6 karakter."),
    konfirmasi: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((value) => value.passwordBaru === value.konfirmasi, {
    path: ["konfirmasi"],
    message: "Konfirmasi password tidak sama.",
  });

type Values = z.infer<typeof schema>;

export function AccountSettings({
  currentUsername,
  currentEmail,
}: {
  currentUsername: string;
  currentEmail: string;
}) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: currentUsername,
      email: currentEmail,
      passwordLama: "",
      passwordBaru: "",
      konfirmasi: "",
    },
  });

  async function onSubmit(values: Values) {
    setMessage("");
    setError("");
    try {
      await changeCredentials({
        username: values.username,
        email: values.email,
        passwordLama: values.passwordLama,
        passwordBaru: values.passwordBaru,
      });
      setMessage(
        "Username, email, dan password berhasil diperbarui. Gunakan saat login berikutnya.",
      );
      reset({
        username: values.username,
        email: values.email,
        passwordLama: "",
        passwordBaru: "",
        konfirmasi: "",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan kredensial.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Akun Petugas</CardTitle>
        <CardDescription>
          Ubah username, email login, dan password. Email dipakai untuk menerima
          kode OTP saat lupa sandi. Password lama tetap diperlukan untuk verifikasi.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {message && <Alert tone="success">{message}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        {!currentEmail && (
          <Alert tone="warning">
            Email login belum diisi. Tanpa email, fitur lupa sandi berbasis OTP
            belum bisa dipakai untuk akun ini.
          </Alert>
        )}

        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Field label="Username" htmlFor="accountUsername" error={errors.username?.message}>
            <Input id="accountUsername" autoComplete="username" {...register("username")} />
          </Field>
          <Field
            label="Email Login"
            htmlFor="accountEmail"
            error={errors.email?.message}
            hint="Dipakai untuk login dan menerima OTP lupa sandi."
          >
            <Input
              id="accountEmail"
              type="email"
              autoComplete="email"
              placeholder="nama@bawaslu.go.id"
              {...register("email")}
            />
          </Field>
          <Field label="Password Lama" htmlFor="accountPasswordLama" error={errors.passwordLama?.message}>
            <Input
              id="accountPasswordLama"
              type="password"
              autoComplete="current-password"
              {...register("passwordLama")}
            />
          </Field>
          <Field label="Password Baru" htmlFor="accountPasswordBaru" error={errors.passwordBaru?.message}>
            <Input
              id="accountPasswordBaru"
              type="password"
              autoComplete="new-password"
              {...register("passwordBaru")}
            />
          </Field>
          <Field label="Ulangi Password Baru" htmlFor="accountKonfirmasi" error={errors.konfirmasi?.message}>
            <Input
              id="accountKonfirmasi"
              type="password"
              autoComplete="new-password"
              {...register("konfirmasi")}
            />
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit" loading={isSubmitting}>
              <i className="fa-solid fa-floppy-disk text-xs" aria-hidden />
              Simpan Akun
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
