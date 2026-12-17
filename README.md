# SENTRA — Bawaslu Kota Pasuruan

**Sistem Elektronik Pelayanan Pelanggaran dan Penyelesaian Sengketa**

Aplikasi internal Bawaslu Kota Pasuruan untuk pencatatan laporan pelanggaran,
pembuatan dokumen resmi berbasis **pdfme**, pengelolaan arsip dokumen, serta
pengaturan aplikasi.

Dibangun dengan **Next.js 16** dan berjalan di **Cloudflare Workers**, dengan
**D1** sebagai database dan **R2** sebagai penyimpanan berkas.

---

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 |
| Hosting | Cloudflare Workers (`@opennextjs/cloudflare`) |
| Database | Cloudflare D1 (SQLite) |
| Storage | Cloudflare R2 |
| Dokumen | pdfme (`@pdfme/ui`, `@pdfme/generator`, `@pdfme/schemas`) |
| Pratinjau PDF | pdf.js (`pdfjs-dist`) |
| Styling | Tailwind CSS v4 |

---

## Menjalankan di komputer

```bash
npm install

# Siapkan database lokal + data contoh (sekali saja)
npm run db:setup:local

# Jalankan development server
npm run dev
```

Buka http://localhost:3000

```text
username : admin_sentra
password : bawaslu2026
```

Login juga bisa memakai email yang sudah diisi di **Pengaturan → Akun**.

> Saat `npm run dev`, aplikasi otomatis memakai **D1 & R2 lokal**
> (emulasi wrangler di folder `.wrangler/`).

---

## Email: OTP lupa sandi & notifikasi

Email dikirim lewat **Web App Google Apps Script (GAS)**. Aplikasi memanggil
`GAS_EMAIL_URL` dengan body `{ token, to, subject, html, senderName }`.

### Lokal

Isi `GAS_EMAIL_URL` dan `GAS_EMAIL_SECRET` di `.env` atau `.dev.vars`.
Contoh tersedia di `.dev.vars.example`. Setelah mengubah env, jalankan ulang
`npm run dev`.

### Produksi

```bash
# Buat tabel email/OTP di database remote.
npm run db:migrate:remote

# Simpan kredensial email sebagai secret Workers.
npx wrangler secret put GAS_EMAIL_URL
npx wrangler secret put GAS_EMAIL_SECRET
```

- **Lupa sandi** mengirim kode OTP 6 angka ke email akun (berlaku 10 menit,
  sekali pakai, jeda kirim ulang 60 detik).
- **Notifikasi email** untuk arsip baru diatur di **Pengaturan → Notifikasi
  Email** (daftar penerima, aktif/nonaktif, uji kirim).
- Sebaiknya gunakan domain resmi + SPF/DKIM/DMARC atau layanan email
  transaksional agar tidak masuk spam.

---

## Fitur utama

- **Login** — email atau username, OTP lupa sandi, latar bergilir.
- **Dashboard** — rekapitulasi arsip dan pelapor/pemohon terbaru.
- **Input Laporan** — formulir dinamis untuk Model B.1, B.3, B.4 (Pelanggaran)
  serta PSPP 1, PSPP 2, dan PSPP 3 (Sengketa) dengan pratinjau PDF pdfme
  langsung.
- **Template pdfme** — blangko B.1/B.3/B.4 (F4) dan PSPP 1–3 (210×294 mm)
  dibangun ulang dari field pdfme; semua elemen (kop logo, kotak model, label,
  tabel, baris isian, tanda tangan) bisa diedit dan teks panjang bisa mengalir
  ke halaman berikutnya.
- **Arsip** — daftar dokumen, pratinjau PDF, unduh, hapus.
- **Cetak** — pratinjau dan cetak PDF per kategori/pelapor.
- **Pengaturan** — akun & email, identitas login, pegawai, notifikasi email,
  tema, stempel, dan foto latar login.

### Editor template (khusus development)

- `/dev/paper-editor` — editor template pdfme (drag/resize field, simpan ke
  `public/paper-templates/<model>/template.json`, unduh/impor JSON, reset).
- `/dev/paper-lab` — uji render template dengan data contoh.

Halaman ini hanya aktif saat `NODE_ENV !== "production"`. Di produksi, template
memakai bawaan kode atau `template.json` yang ikut build.

---

## Struktur singkat

```text
src/
  app/
    (app)/               dashboard, laporan, arsip, cetak, pengaturan, dev
    (auth)/login/        halaman login
    api/                 route API (auth, documents, email, settings, dll.)
    globals.css          gaya global & halaman login
  components/            shell layout, sidebar, header, komponen UI
  features/
    auth/                LoginForm
    input/               form & skema laporan
    paper/               engine pdfme, preview, cetak, editor dev
    archive/ dashboard/ print/ settings/
  lib/
    api/                 wrapper fetch API
    cloudflare.ts        binding D1/R2
    email.ts             helper kirim email (GAS)
    session.ts password.ts
  server/                repository, service, template email
public/
  brand/                 logo Bawaslu
  fonts/                 Liberation Sans & Serif, URW Bookman (PSPP)
  paper-templates/       template.json hasil editor
  pdf.worker.min.mjs     worker pdf.js
db/
  schema.sql seed.sql
tests/e2e/               uji Playwright
```

---

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Jalankan development server (port 3000) |
| `npm run build` | Build produksi Next.js |
| `npm run test:e2e` | Jalankan uji Playwright |
| `npm run db:setup:local` | Buat tabel + seed database lokal |
| `npm run db:migrate:local` / `db:seed:local` | Migrasi / seed lokal |
| `npm run db:migrate:remote` / `db:seed:remote` | Migrasi / seed produksi |
| `npm run preview` | Build & jalankan preview Cloudflare |
| `npm run deploy` | Build & deploy ke Cloudflare Workers |

Panduan deploy lengkap ada di **[DEPLOY.md](./DEPLOY.md)**.
