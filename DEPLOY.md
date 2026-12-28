# Panduan Deploy SENTRA ke Cloudflare

Aplikasi SENTRA memakai tiga layanan Cloudflare:

| Layanan | Kegunaan |
| --- | --- |
| **Cloudflare Workers** | Menjalankan aplikasi Next.js (hosting) |
| **D1** | Database (users, sessions, documents, settings, dst.) |
| **R2** | Penyimpanan berkas (gambar bukti, dokumen, stempel) |

> Catatan penting: Next.js full-stack **tidak lagi didukung di Cloudflare Pages**
> (plugin `@cloudflare/next-on-pages` berhenti di Next.js 14). Cloudflare
> sekarang merekomendasikan **Cloudflare Workers** lewat `@opennextjs/cloudflare`.
> Tetap 100% Cloudflare, dan auto-deploy dari GitHub bisa dilakukan lewat
> Workers Builds.

---

## 1. Prasyarat

```bash
npm install
npx wrangler login
```

---

## 2. Buat database D1

```bash
npx wrangler d1 create sentra-db
```

Perintah ini menampilkan `database_id`. Salin nilainya ke
`wrangler.jsonc` pada bagian `d1_databases[0].database_id`
(ganti teks `GANTI_DENGAN_DATABASE_ID_DARI_WRANGLER`).

Lalu terapkan skema & data awal ke database **produksi**:

```bash
npm run db:setup:remote
```

Perintah tersebut menjalankan:
- `db/schema.sql` — membuat semua tabel
- `db/seed.sql` — user admin + 5 arsip contoh + pengaturan awal

---

## 3. Buat bucket R2

```bash
npx wrangler r2 bucket create sentra-dokumen
npx wrangler r2 bucket create sentra-dokumen-preview
```

Keduanya sudah tertulis di `wrangler.jsonc` (`r2_buckets`).

> R2 butuh aktivasi sekali di dashboard Cloudflare (menu **R2**).
> Plan gratis sudah mencukupi untuk kebutuhan aplikasi ini.

---

## 4. Uji lokal sebelum deploy

```bash
# Siapkan D1 lokal (emulasi) + data contoh
npm run db:setup:local

# Jalankan aplikasi
npm run dev
```

Buka http://localhost:3000 — login dengan:

```
username : admin_sentra
password : bawaslu2026
```

Data yang Anda input saat `npm run dev` masuk ke **D1 lokal**
(folder `.wrangler/`), terpisah dari database produksi.

---

## 5. Deploy

```bash
npm run deploy
```

Perintah ini menjalankan `opennextjs-cloudflare build` lalu
`opennextjs-cloudflare deploy`.

Untuk mencoba hasil build di lingkungan Workerd (mirip produksi) tanpa deploy:

```bash
npm run preview
```

### Pemulihan & penggantian sandi (akun Google pemilik website)

Penggantian sandi tidak memakai OTP email. Halaman **Lupa sandi?** dan menu
**Akun Petugas** meminta verifikasi akun Google pemilik website terlebih
dahulu. Hanya email `bawasluppps04@gmail.com` yang diizinkan.

1. Buat **OAuth 2.0 Client ID** jenis *Web application* di Google Cloud
   Console dengan akun `bawasluppps04@gmail.com`.
2. Tambahkan *Authorized JavaScript origins*:
   - `https://sentra.sentra-bawaslu-pasuruan.workers.dev`
   - `http://localhost:3000` (untuk pengembangan lokal)
3. Simpan Client ID sebagai secret Cloudflare:

```bash
npx wrangler secret put GOOGLE_CLIENT_ID
```

Opsional, ubah email yang diizinkan (default `bawasluppps04@gmail.com`):

```bash
npx wrangler secret put RECOVERY_ALLOWED_EMAIL
```

4. Terapkan skema database terbaru (menambah tabel `recovery_tokens`):

```bash
npm run db:migrate:remote
```

Catatan: `GAS_EMAIL_URL` dan `GAS_EMAIL_SECRET` hanya dipakai untuk fitur
notifikasi email, bukan untuk reset sandi.

---

## 6. Auto-deploy dari GitHub (opsional)

1. Push project ini ke GitHub.
2. Buka dashboard Cloudflare → **Workers & Pages** → **Create** →
   **Connect to Git**.
3. Pilih repository, lalu atur:
   - **Build command**: `npx @opennextjs/cloudflare build`
   - **Deploy command**: `npx @opennextjs/cloudflare deploy`

   Jangan isi Build command dengan `npm run deploy` atau `npm run build` saja.
   `npm run deploy` menjalankan build + deploy sekaligus sehingga gagal di
   lingkungan Workers Builds, sedangkan `npm run build` (Next.js saja) tidak
   menghasilkan `.open-next/worker.js` yang dibutuhkan Wrangler.

   File `cloudflare-env.d.ts` wajib ikut di-commit ke Git karena dipakai
   `tsconfig.json` saat `next build` di Cloudflare. Jika binding di
   `wrangler.jsonc` berubah, jalankan `npm run cf-typegen` lalu commit ulang
   file tersebut.

4. Pastikan binding **D1** dan **R2** terbaca. Binding diambil dari
   `wrangler.jsonc`, jadi tidak perlu diisi manual.

---

## 7. Perintah yang sering dipakai

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Jalankan aplikasi (D1 & R2 lokal) |
| `npm run build` | Build Next.js saja |
| `npm run deploy` | Build + deploy ke Cloudflare Workers |
| `npm run preview` | Build + jalankan di runtime Workerd lokal |
| `npm run db:setup:local` | Buat tabel + seed di D1 lokal |
| `npm run db:setup:remote` | Buat tabel + seed di D1 produksi |
| `npm run cf-typegen` | Perbarui tipe binding setelah ubah `wrangler.jsonc` |

---

## 8. Struktur database

| Tabel | Isi |
| --- | --- |
| `users` | Akun petugas (password di-hash PBKDF2) |
| `sessions` | Sesi login (hanya hash token yang disimpan) |
| `documents` | Arsip dokumen pelanggaran & sengketa |
| `document_files` | Metadata berkas; file fisiknya di R2 |
| `settings` | Pengaturan aplikasi (key/value) |
| `staff_signers` | Daftar nama penanda tangan |
| `recovery_tokens` | Token sementara hasil verifikasi akun Google untuk ganti sandi |

---

## 9. Keamanan yang sudah diterapkan

- Password di-hash **PBKDF2-SHA256, 100.000 iterasi** + salt acak.
- Token sesi disimpan sebagai **SHA-256** di database (bukan token mentah).
- Cookie sesi `HttpOnly`, `SameSite=Lax`, dan `Secure` di produksi.
- Semua route API dokumen/berkas mewajibkan sesi aktif (401 bila tidak).
- Upload dibatasi 10 MB dan tipe berkas di-whitelist.
- Hapus dokumen otomatis menghapus berkas R2 terkait.

---

## 10. Mengganti password admin

Cara normal: buka halaman login → **Lupa sandi?** (atau menu **Akun Petugas**
di Pengaturan) → verifikasi akun Google `bawasluppps04@gmail.com` → isi sandi
baru.

Jika login Google belum dikonfigurasi, pemilik akun Cloudflare masih dapat
mengganti hash password langsung lewat D1:

Jalankan hash baru lalu simpan ke D1:

```bash
node -e "import('./src/lib/password.ts').then(async m => console.log(await m.hashPassword('PASSWORD_BARU')))"
```

Salin hasilnya, lalu:

```bash
npx wrangler d1 execute sentra-db --remote \
  --command "UPDATE users SET password_hash='HASIL_HASH' WHERE username='admin_sentra'"
```
