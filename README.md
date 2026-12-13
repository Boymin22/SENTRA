# SENTRA — Bawaslu Kota Pasuruan

**Sistem Elektronik Pelayanan Pelanggaran dan Penyelesaian Sengketa**

Aplikasi internal Bawaslu Kota Pasuruan untuk pencatatan laporan pelanggaran,
registrasi sengketa, pembuatan dokumen resmi (Model B.1, B.3, B.3.1, B.4),
serta pengelolaan arsip dokumen.

Dibangun dengan **Next.js 16** dan berjalan di **Cloudflare Workers**,
dengan **D1** sebagai database dan **R2** sebagai penyimpanan berkas.

---

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router) + React 19 |
| Hosting | Cloudflare Workers (`@opennextjs/cloudflare`) |
| Database | Cloudflare D1 (SQLite) |
| Storage | Cloudflare R2 (S3-compatible) |
| Styling | Tailwind CSS (CDN) + CSS asli SENTRA |
| Dokumen | html2pdf.js, docx-preview, Mammoth.js, JSZip |

---

## Menjalankan di komputer

```bash
npm install

# Siapkan database lokal + data contoh (sekali saja)
npm run db:setup:local

# Jalankan
npm run dev
```

Buka http://localhost:3000

```
username : admin_sentra
password : bawaslu2026
```

> Saat `npm run dev`, aplikasi otomatis memakai **D1 & R2 lokal**
> (emulasi wrangler di folder `.wrangler/`). Tidak perlu akun Cloudflare
> untuk pengembangan.

---

## Email: OTP lupa sandi & notifikasi

Email dikirim lewat **Web App Google Apps Script (GAS)**. Aplikasi memanggil
`GAS_EMAIL_URL` dengan body `{ token, to, subject, html, senderName }`.

### Lokal

Isi `GAS_EMAIL_URL` dan `GAS_EMAIL_SECRET` di `.env` (dibaca Next.js) atau
`.dev.vars` (dibaca wrangler). Contoh tersedia di `.dev.vars.example`.
Setelah mengubah env, jalankan ulang `npm run dev`.

### Produksi

```bash
# Buat tabel email/OTP di database remote.
npm run db:migrate:remote

# Simpan kredensial email sebagai secret Workers.
npx wrangler secret put GAS_EMAIL_URL
npx wrangler secret put GAS_EMAIL_SECRET
```

Setelah itu, login bisa memakai **email terdaftar atau username lama**. Isi
email lewat **Pengaturan → Akun → Email Login** agar tombol **Lupa sandi?**
bisa mengirim kode OTP. Penerima notifikasi arsip baru dikelola di
**Pengaturan → Notifikasi Email**.

---

## Memindahkan project ke komputer lain

Seluruh kode, aset, dan **data aplikasi** (arsip dokumen, berkas bukti,
pengaturan, foto pimpinan) sudah ada di dalam folder project ini. Tidak ada
yang disimpan di luar folder — jadi cukup menyalin foldernya.

### Yang perlu dibawa

| Dibawa | Keterangan |
| --- | --- |
| `src/`, `public/`, `db/`, `scripts/` | kode, aset, skema database, skrip build |
| `package.json`, `package-lock.json` | daftar dependensi (versi terkunci) |
| `next.config.ts`, `tsconfig.json`, `postcss.config.mjs` | konfigurasi build |
| `wrangler.jsonc`, `open-next.config.ts` | konfigurasi Cloudflare |
| **`.wrangler/`** | **database lokal + berkas arsip** (arsip dokumen, bukti, pengaturan) |

`.wrangler/` adalah bagian yang paling mudah terlupa padahal paling penting:
di dalamnya ada seluruh data yang selama ini diisi lewat aplikasi. Tanpa folder
itu, aplikasi di komputer baru akan mulai dari database kosong.

### Yang TIDAK perlu dibawa (dibuat ulang otomatis)

| Tidak dibawa | Cara dibuat lagi |
| --- | --- |
| `node_modules/` (626 MB) | `npm install` |
| `.next/` (102 MB) | `npm run dev` / `npm run build` |
| `tsconfig.tsbuildinfo` | otomatis |
| `cloudflare-env.d.ts` | `npm run cf-typegen` (opsional) |

Membawa `node_modules/` justru sering bermasalah: modul native (seperti
`esbuild`, `sharp`) terikat pada sistem operasi tempat ia dipasang, sehingga
folder itu bisa tidak terpakai di komputer lain.

### Langkah di komputer baru

```bash
# 1. Salin seluruh folder project, lalu buka terminal di dalamnya
npm install

# 2. Hanya jika .wrangler/ TIDAK ikut tersalin (database mulai kosong):
npm run db:setup:local

# 3. Jalankan
npm run dev
```

Login tetap `admin_sentra` / `bawaslu2026`.

> **Jika ingin arsipnya tetap ada**, pastikan `.wrangler/` ikut tersalin.
> Kalau `.wrangler/` ikut, **jangan** jalankan `npm run db:setup:local` —
> skrip itu hanya menambah data contoh, bukan menghapus, tetapi tidak
> diperlukan bila database sudah ada.

### Ukuran folder

| Isi | Ukuran |
| --- | --- |
| Kode + aset + database (tanpa `node_modules` & `.next`) | ± 24 MB |
| `node_modules` | ± 626 MB |
| `.next` (hasil build) | ± 102 MB |

Untuk mengirim lewat email/cloud, cukup paketkan project **tanpa**
`node_modules` dan `.next` (± 24 MB), lalu jalankan `npm install` di tempat
tujuan.

### Catatan skrip uji

`scripts/test-pspp.mjs`, `scripts/test-dst.mjs`, dan
`scripts/konversi-pspp-pdf.mjs` memanggil Chrome dengan path Windows
(`C:\Program Files\Google\Chrome\Application\chrome.exe`). Skrip ini hanya
alat uji — aplikasi tetap berjalan normal tanpanya. Di macOS/Linux, sesuaikan
path Chrome di bagian atas skrip bila ingin menjalankan uji.

---

## Deploy ke Cloudflare

Ikuti panduan lengkap di **[DEPLOY.md](./DEPLOY.md)**.

Ringkasnya:

```bash
npx wrangler login
npx wrangler d1 create sentra-db      # salin database_id ke wrangler.jsonc
npx wrangler r2 bucket create sentra-dokumen
npx wrangler r2 bucket create sentra-dokumen-preview
npm run db:setup:remote
npm run deploy
```

---

## Struktur project

```
src/
  app/
    layout.tsx            Layout root (font, metadata)
    page.tsx              Halaman utama -> <SentraApp />
    globals.css           CSS asli SENTRA (lembar F4, tema, aturan cetak)
    api/
      auth/login          POST  login (verifikasi ke tabel users D1)
      auth/logout         POST  logout (hapus sesi)
      auth/session        GET   cek sesi aktif
      documents           GET   daftar arsip
                          POST  simpan dokumen
      documents/[id]      PATCH perbarui / DELETE hapus (+ bersihkan R2)
      documents/files     GET   daftar berkas R2
      upload              POST  unggah berkas ke R2
      files/[id]          GET   sajikan berkas dari R2
      pspp                GET   markup & CSS blangko PSPP (sengketa)
      settings            GET   baca / PUT simpan pengaturan
  components/
    SentraApp.tsx         Merender markup & memuat aset aplikasi
    sentra-markup.ts      Markup antarmuka asli (login, dashboard, lembar F4, dst.)
  lib/
    cloudflare.ts         Akses binding D1 & R2
    session.ts            Sesi login berbasis cookie
    password.ts           Hash & verifikasi password (PBKDF2)
    sentra-bridge.ts      Penghubung kode aplikasi lama -> API D1/R2
    pspp/
      pspp-1.source.html  Blangko PSPP 1 asli (Permohonan Sengketa)
      pspp-2.source.html  Blangko PSPP 2 asli (Surat Kuasa Khusus)
      pspp-3.source.html  Blangko PSPP 3 asli (Tanda Terima Dokumen)
      pspp-N.source.html  Blangko PSPP 6, 7, 10-27 (HASIL KONVERSI PDF)
      pspp-templates.ts   HASIL BUILD — jangan diedit manual
  types/
    sentra-globals.d.ts   Tipe global untuk fungsi app-core.js

public/
  sentra/
    app-core.js           Logika aplikasi asli (lembar F4, cetak PDF, arsip)
    app-bridge.js         Hasil build dari src/lib/sentra-bridge.ts

db/
  schema.sql              Skema database D1
  seed.sql                Data awal (user admin, 5 arsip contoh)

docs/                     Dokumentasi & aset desain (tidak ikut runtime)
  desain/                 Screenshot tampilan tiap menu
  figma-wireframes/       Wireframe vektor (SVG) + gambar referensi
  debug/                  Alat bantu sekali pakai (pdfview.html)

arsip/                    Versi lama aplikasi (tidak dipakai, aman dihapus)
  react-lama/             Versi React sebelum jadi HTML statis
  statis-lama/            Versi HTML statis terakhir sebelum Next.js

scripts/
  build-assets.mjs        Bundle sentra-bridge.ts -> public/sentra/app-bridge.js
  build-pspp.mjs          Blangko PSPP .source.html -> pspp-templates.ts
  konversi-pspp-pdf.mjs   Blangko PSPP hasil ekspor PDF -> .source.html
  check-pspp.mjs          Periksa hasil build PSPP (CSS bocor, sisa titik)
  test-pspp.mjs           Uji blangko PSPP di browser (butuh dev server)

wrangler.jsonc            Konfigurasi Workers + D1 + R2
open-next.config.ts       Konfigurasi adapter Cloudflare
```

### Aturan penataan

Agar root tetap rapi, ikuti pembagian ini:

| Jenis berkas | Tempat |
| --- | --- |
| Kode yang dijalankan aplikasi | `src/`, `public/sentra/` |
| Aset yang disajikan ke browser | `public/` |
| Skema & data awal database | `db/` |
| Dokumentasi, screenshot, wireframe | `docs/` |
| Versi lama yang disimpan untuk rujukan | `arsip/` |
| Konfigurasi (hanya file wajib di root) | root |

Screenshot dan gambar tidak disimpan di root — `.gitignore` sudah menolak
`/*.png` dan `/*.jpg` supaya kebiasaan lama tidak terulang. Logo Bawaslu pada
dokumen resmi adalah **SVG inline** di `public/sentra/app-core.js`
(`getBawasluHeaderLogoHTML`), jadi tidak memerlukan berkas gambar.

---

## Catatan arsitektur

Aplikasi ini sebelumnya berupa **satu file HTML statis**. Saat migrasi ke
Next.js, markup dan logika tampilan sengaja **dipertahankan apa adanya**
karena sudah teruji untuk menghasilkan dokumen resmi (lembar F4 215mm × 330mm,
tata letak cetak, kop surat, dan komposisi tanda tangan).

Yang **dipindahkan** ke Cloudflare hanya lapisan datanya:

- Kredensial login hardcoded → tabel `users` di D1 (password di-hash)
- Data arsip di localStorage → tabel `documents` di D1
- Gambar bukti base64 di memori → objek di R2 + metadata di `document_files`
- Pengaturan tampilan → tabel `settings`
- Sesi login baru: cookie HttpOnly + tabel `sessions`

Penghubung antara keduanya ada di `src/lib/sentra-bridge.ts`, yang menimpa
fungsi-fungsi lama (`handleLogin`, `saveDirectWorkspaceSheetToArchive`, dll.)
agar membaca/menulis ke API alih-alih data lokal.

### Alur masuk aplikasi (selalu mulai dari login)

Urutan yang berlaku sekarang, dari halaman dibuka sampai keluar:

| Tahap | Yang terjadi |
| --- | --- |
| 1. Halaman dibuka | Yang tampil **langsung halaman login**. Dashboard disembunyikan sejak HTML pertama (`#mainAppLayout` ber-class `hidden` di markup), jadi tidak ada kebocoran data walau JavaScript belum/gagal dimuat |
| 2. Sesi lama | Bila cookie sesi masih ada, sesi itu **diakhiri di server** saat halaman dibuka. Petugas tetap harus mengetik kredensial — mencegah orang lain memakai komputer yang ditinggal dalam keadaan login |
| 3. Isi kredensial | Kolom username otomatis fokus. Username/password kosong ditolak di browser tanpa mengirim permintaan ke server |
| 4. Verifikasi | Tombol berubah menjadi "Memeriksa…" dan tidak bisa diklik dua kali. Verifikasi dilakukan ke tabel `users` lewat `POST /api/auth/login` |
| 5. Berhasil | Halaman login disembunyikan, dashboard dibuka, arsip + pengaturan stempel dimuat dari database |
| 6. Gagal | Tetap di halaman login, pesan kesalahan tampil, kursor kembali ke kolom password |
| 7. Sesi habis saat dipakai | Setiap jawaban `401` dari API otomatis mengembalikan aplikasi ke halaman login dengan pesan "Sesi Anda berakhir…" dan mengosongkan arsip di memori |
| 8. Logout | Sesi dihapus di server, dashboard ditutup, form login dikosongkan dan difokuskan |

Login cadangan di `app-core.js` (yang dulu mencocokkan password hardcoded)
sekarang **menolak** login dan meminta halaman dimuat ulang. Verifikasi yang
sah hanya lewat API, sehingga bila `app-bridge.js` gagal dimuat tidak ada
jalan masuk tanpa database.

Mengganti username/password dilakukan di **Pengaturan → Pengaturan Username &
Password**. Form itu meminta **password lama** sebagai konfirmasi, menyimpan
hash baru ke tabel `users`, dan mencabut sesi lain milik akun tersebut
(`POST /api/auth/credentials`).

### Daftar arsip dikelompokkan per orang

Satu pelapor/pemohon biasanya punya beberapa formulir sekaligus
(B.1 → B.3 → B.3.1 → B.4). Karena itu daftar arsip **tidak** lagi menampilkan
satu baris per berkas, melainkan **satu baris per orang**:

| Tampilan | Isi |
| --- | --- |
| Menu Arsip Dokumen | Nama pelapor/pemohon + kode formulir yang tersimpan. Tombol **Lihat** membuka **pratinjau dokumen asli** (lembar F4); orang yang punya beberapa formulir mendapat tab berpindah formulir di dalam pratinjau |
| Dashboard | Lima pelapor/pemohon terbaru, tombol "Lihat Berkas" membuka pratinjau dokumen terbarunya |
| Input Laporan | Kolom nama punya **saran otomatis**: saat nama diketik, nama yang pernah tercatat ditawarkan (lengkap dengan jumlah berkas + formulir lanjutan). Memilih saran mengisi nama & tanggal dan langsung membuka formulir yang belum dimiliki |
| Menu Cetak Dokumen | Tabel "Daftar Pelapor / Pemohon" — sama persis susunannya dengan menu Arsip. Klik kode formulir (B.1, B.3, …) untuk memuat berkas ke lembar cetak |
| Modal "Pilih File dari Arsip" | Nama orang + tombol formulir (B.1, B.3, …) untuk memilih berkas |

Aturan pengelompokan:

- Kunci = **kategori + nama pelapor** (`pelapor` di tabel `documents`), jadi
  arsip pelanggaran dan sengketa tetap terpisah karena keduanya buku register
  berbeda.
- Nama dibandingkan tanpa membedakan huruf besar/kecil dan spasi berlebih.
- Pelapor kosong atau `-` ditampilkan sebagai "Tanpa Nama Pelapor".
- Badge kategori, badge sidebar, dan kartu statistik menghitung **orang**;
  kartu "Total Berkas Tersimpan" tetap menghitung **berkas formulir**.
- Pratinjau dokumen menampilkan lembar F4 hasil generate resmi (bukan
  ringkasan tabel), dari data tersimpan (`directSheetHTML`) sehingga sama
  persis dengan yang akan dicetak.

### Melanjutkan berkas orang yang sama

Menu **Input Laporan** punya kolom nama dengan saran otomatis. Saat petugas
mengetik, nama yang sudah pernah tercatat ditawarkan lengkap dengan jumlah
berkasnya. Karena itu:

1. Salah ketik terhindar — cukup pilih dari daftar saran, lalu `wadah_pelapor`
   dan `wadah_tanggal` terisi otomatis.
2. Sistem menghitung formulir yang **belum** dimiliki orang tersebut
   (`getNextModelForPerson`) dan langsung membuka formulir itu.
3. Bila semua formulir pada kategori tersebut sudah lengkap, sistem memberi tahu
   dan tidak memaksa membuka formulir baru.

Pratinjau dokumen di menu **Arsip** juga punya tombol **Isi Formulir Lanjutan**
untuk melanjutkan berkas orang yang sedang dilihat.

Menu **Cetak Laporan** menampilkan tabel per orang seperti menu Arsip: satu
baris satu pelapor/pemohon, setiap formulirnya berupa tombol. Yang aktif
disorot dan ditampilkan pada kolom "Berkas Aktif". Saat format formulir
diganti, orang yang sedang dipilih dipertahankan bila ia juga punya berkas
pada format baru tersebut.

Logikanya ada di `public/sentra/app-core.js`
(`groupArchivesByPerson`, `renderArchiveTables`, `openArchivePreview`,
`renderSelectedPrintDocument`, `showPelaporSuggestions`, `openLaporanForPerson`,
`renderPrintPersonTable`).

### Blangko PSPP (Penyelesaian Sengketa)

Menu **Penyelesaian Sengketa** sepenuhnya memakai blangko resmi PSPP. Formulir
ringkas `SENGKETA` (Permohonan & Register) sudah **dihapus** karena tidak
termasuk dalam daftar blangko resmi Bawaslu — jangan dihidupkan kembali:

| Kode | Blangko | Halaman | Isian |
| --- | --- | --- | --- |
| `PSPP1` | Permohonan Penyelesaian Sengketa Proses Pemilu | 2 (A4) | 30 |
| `PSPP2` | Surat Kuasa Khusus | 2 (A4) | 18 |
| `PSPP3` | Tanda Terima Dokumen | 2 (A4) | 40 |
| `PSPP6` | Berita Acara Pemeriksaan | 2 | 12 |
| `PSPP7` | Berita Acara (Lainnya) | 2 | 5 |
| `PSPP10` | Formulir Permohonan Sengketa | 1 | 20 |
| `PSPP11` | Putusan Sengketa Proses Pemilu | 4 | 58 |
| `PSPP12` | Pemberitahuan Status Permohonan Pihak Terkait | 2 | 9 |
| `PSPP13` | Surat Panggilan Mediasi | 1 | 11 |
| `PSPP14` | Berita Acara Mediasi (Tabel) | 1 | 17 |
| `PSPP15` | Berita Acara Keterangan Ahli di Bawah Sumpah | 1 | 8 |
| `PSPP16` | Berita Acara Keterangan Saksi di Bawah Sumpah | 1 | 8 |
| `PSPP17` | Berita Acara Mediasi | 2 | 17 |
| `PSPP18` | Berita Acara Adjudikasi | 2 | 11 |
| `PSPP19` | Putusan Terjadinya Kesepakatan | 4 | 83 |
| `PSPP20` | Putusan Gugur | 3 | 19 |
| `PSPP21` | Putusan Sengketa (Panjang) | 9 | 147 |
| `PSPP22` | Formulir Penyelesaian Sengketa Antarpeserta | 2 (Letter) | 7 |
| `PSPP23` | Putusan Pengawas Pemilu | 4 | 59 |
| `PSPP24` | Buku Register (Mendatar) | 1 (A4-L) | 45 |
| `PSPP25` | Buku Register Permohonan (Mendatar) | 1 (A4-L) | 35 |
| `PSPP26` | Tanda Terima Salinan Putusan | 1 | 7 |
| `PSPP27` | Buku Register (Potret) | 1 | 24 |

Jumlah halaman/isian di atas adalah hasil build saat ini; angka pastinya selalu
dilaporkan `npm run pspp` dan `npm run test:pspp`.

Blangko PSPP 6, 7, dan 10–27 **tidak** disimpan sebagai HTML asli. Sumbernya
adalah ekspor PDF→HTML yang memecah setiap kata menjadi `<span>` berposisi
absolut, jadi tidak bisa mengalir (reflow) saat isiannya diketik. Karena itu
`scripts/konversi-pspp-pdf.mjs` merekonstruksinya menjadi HTML semantik
(`.baris`, `.tabel`, `.gambar`) dengan mengukur geometri aslinya di browser:

- Kata dikelompokkan menjadi baris menurut koordinat `top`; baris yang mencapai
  margin kanan digabung menjadi satu paragraf.
- Tabel dideteksi dari garis mendatar (`.hl`) sejajar + garis tegak (`.vl`);
  lebar kolom ditulis sebagai `<colgroup>`, bukan `grid-template-columns`
  (properti grid tidak berlaku untuk `<table>`).
- Latar judul kolom diambil dari kotak berwarna (`.fl`) di sekitar pita judul.
- Ukuran huruf dicatat **per baris**: judul kolom 11 pt sedangkan isi 12 pt pada
  PSPP 14 — kalau diseragamkan, "HARI/TANGGAL" terpotong dua baris.
- Ukuran kertas asli dibaca dari MediaBox PDF dan disimpan di `data-ukuran`
  (pt). `hitungUkuranKertas()` mengubahnya ke mm dan hanya mengecilkan bila
  melebihi A4 pada orientasi tersebut. Hasilnya PSPP 1–3 = 210×297,
  PSPP 6–21/23/26/27 = 210×294, PSPP 22 = 271,8×210 (Letter mendatar),
  PSPP 24/25 = 294×210.

Kop surat pada blangko hasil konversi diseragamkan memakai logo Bawaslu Kota
Pasuruan dari PSPP 3 (gambar selebar halaman). Pengecualian: halaman yang
memuat **lambang Garuda** (PSPP 11, 19, 20, 21, 23) tetap memakai gambar
aslinya, karena lambang negara bukan kop surat. Aturannya: gambar diganti hanya
bila rasio `lebar/tinggi > 2,5` (banner kop), gambar bersegi (Garuda, blok QR
legalisasi PSPP 27) dipertahankan.

Blangko PSPP menunjukkan tempat menulis dengan **dua cara**, dan keduanya harus
bisa diketik:

1. **Deretan titik** (`.....`) — ditandai `markFields` lewat daftar `MARKERS`,
   atau otomatis oleh konverter. Menjadi `<span class="pspp-field">`.
   Deret titik muncul dalam dua bentuk dan sering **bercampur** dalam satu deret
   (`…..` = ellipsis + dua titik, `…...`), jadi polanya `/[.…]+/` dengan syarat
   total tampilan minimal tiga titik. Pola lama (`\.{3,}|…+`) memotong deret
   campuran sehingga isian jadi jauh lebih pendek daripada blangko aslinya.
2. **Ruang kosong tanpa titik** — kolom setelah `:` pada blok identitas, kolom
   nilai pemberi kuasa, dan sel tabel "Jumlah Dokumen". Ditandai `markBlankAreas`
   menjadi `.pspp-blank`.

Cara (2) mudah terlewat karena tidak berisi teks apa pun, sehingga petugas tidak
tahu kolom itu bisa diisi. Karena itu area kosong diberi penanda sendiri
(`.pspp-blank` beserta `data-placeholder`) — bukan karena lembarnya dikunci.
Seluruh lembar tetap `contenteditable`, jadi area bertitik maupun tanpa titik
sama-sama bisa diketik; penanda hanya membantu penemuan (hover menampilkan
sorotan tipis).

Prinsipnya: **markup & CSS blangko dipertahankan apa adanya** supaya hasil
cetak sama persis dengan dokumen asli Bawaslu. Yang ditambahkan hanya penanda
isian. Karena itu ada tiga hal yang dijaga:

1. **CSS di-scope ke `.pspp-doc`.** Blangko asli memakai `* { margin:0 }` dan
   `body { ... }` yang akan merusak seluruh antarmuka bila dimuat apa adanya.
2. **Ukuran kertas mengikuti blangko aslinya, bukan diasumsikan A4.** Sebagian
   besar PSPP memang 210 × 297 mm, tetapi PSPP 22 adalah Letter mendatar
   (271,8 × 210 mm) dan PSPP 24/25 A4 mendatar (294 × 210 mm). Ukuran itu
   disimpan sebagai metadata template (`orientasi`, `ukuran`) lalu dipasang
   inline sebagai `--pspp-w`/`--pspp-h` serta `data-lebar-mm`/`data-tinggi-mm`.
   Cetak memakai *named page* `@page pspp-a4` / `@page pspp-a4-l`, dan ekspor
   PDF meneruskan ukuran itu ke jsPDF sehingga hasilnya benar-benar seukuran
   kertas aslinya. Blangko F4 (Model B) tetap 215 × 330 mm dan tidak terganggu.
3. **Di layar semua blangko tampil seukuran.** `.pspp-doc` memakai
   `width: min(var(--pspp-w), 794px)`, jadi blangko mendatar tidak melebar
   keluar jendela. Lebar layar karena itu **bukan** ukuran kertas — ukuran
   kertas selalu dibaca dari `data-lebar-mm`.
4. **Halaman tumbuh seperti Word, bukan dipotong.** Tinggi `.page` memakai
   `min-height`, bukan tinggi tetap. Isian yang panjang menambah tinggi lembar
   (dan saat dicetak menumpah ke halaman fisik berikutnya) alih-alih menimpa
   isi di bawahnya.
5. **Hanya deretan titik yang diganti**, bukan seluruh baris. Mengganti satu
   baris penuh akan merusak `text-align-last: justify` — kalimat jadi melebar.
   Jumlah titik asli disimpan di `data-placeholder` dan ditampilkan lagi selama
   isian kosong, sehingga lebar baris sama dengan blangko aslinya.

#### Supaya mengetik tidak merusak format

Seluruh lembar — F4 maupun PSPP — kini **bisa diketik seperti Word**: klik di mana
saja, kursor jatuh di situ, dan teks bisa diubah. Blangko PSPP tetap punya
`<span class="pspp-field">` sendiri, tetapi wadahnya **tidak lagi dikunci**.

Isian PSPP berada **di tengah kalimat**, jadi ada beberapa hal yang harus dijaga.
Semuanya sudah ditangani di `SHARED_CSS` (`scripts/build-pspp.mjs`) dan
`attachPsppFieldBehavior` (`public/sentra/app-core.js`):

1. **Isian kosong tidak bisa menampung kursor — ini akar banyak masalah.**
   Titik-titik blangko hanyalah bayangan CSS (`::before`), bukan teks. Elemen
   tanpa simpul teks tidak bisa ditempati kursor, sehingga Chrome menjatuhkan
   kursor ke paragraf **induk** dan ketikan menyisip ke tengah kalimat
   (`PolitikPartai...`). Solusinya: sebelum dipakai mengetik, isian kosong diberi
   satu **penanda kursor** (zero-width space `U+200B`) supaya punya tempat kursor.
   Penanda ini tidak terlihat, tidak menambah lebar, dan **dibuang sebelum
   disimpan/dicetak** (`getCurrentDirectWorkspaceSnapshotHTML`). Selama berisi
   penanda, isian ditandai `data-kosong="1"` agar titik-titiknya tetap tampil.

2. **Klik harus menaruh kursor DI DALAM isian.** `attachPsppFieldBehavior`
   menangani `mousedown`: klik yang mengenai isian (atau meleset ≤4 px tetapi
   masih di dalam kotaknya) dipasang kursornya secara eksplisit lewat
   `pasangKursorDiIsian`. Klik di tempat lain **tidak** dibelokkan — itulah yang
   membuat badan lembar bisa diketik bebas.

3. **Fokus ada di wadah, bukan di isian.** `<span>` di dalam wadah
   `contenteditable` tidak pernah menerima fokus sendiri; Chrome menaikkannya ke
   elemen terluar (`cariEditingHost`). Karena itu event `input`/`keydown`/`paste`
   ditangani lewat **delegasi di wadah**, dan isian aktif dicari dari posisi
   kursor (`Selection`), bukan dari `event.target`.

4. **Enter membuat baris baru di dalam isian, bukan memecahnya.** Bila dibiarkan,
   browser memecah `<span>` jadi dua dan hanya yang pertama memegang `data-field`
   — isi otomatis dari arsip pun cuma masuk separuh. `sisipkanBarisBaruDiIsian`
   menyisipkan `<br>` sendiri lalu menaruh kursor di simpul penanda tepat
   setelahnya (`setStartAfter(br)` saja diabaikan Chrome, ketikan berikutnya
   hilang).

5. **Backspace pada karakter terakhir juga menjatuhkan kursor keluar isian.**
   Kasus ini ditangani khusus: isi dikosongkan dan kursor dipasang kembali di
   dalam isian, sehingga titik-titik blangko kembali dan ketikan berikutnya tidak
   tumpah ke kalimat.

6. **Baris terakhir jangan dipaksa penuh.** Blangko asli memakai
   `text-align-last: justify` supaya deretan titik mengisi baris. Begitu isian
   diganti teks, baris memecah dan baris terakhir yang pendek diregangkan
   ("Pemilu/      Calon"). Aturan `:has()` mengembalikan `text-align-last: auto`
   **hanya** untuk baris yang sudah terisi (dan bukan sekadar berisi penanda
   kursor), jadi blangko kosong tetap identik dengan aslinya.

7. **Perlu titik putus baris.** `Nomor<span>12/SUK/XI/2026</span>tanggal` tidak
   punya spasi, sehingga browser menganggapnya satu kata raksasa: kata itu
   pindah utuh ke baris berikutnya dan menyisakan baris pendek yang diregangkan.
   Isian terisi diberi `content: "\200B"` (zero-width space) di kiri-kanannya —
   tidak terlihat, tetapi memberi browser tempat memutus baris.

8. **Jarak hanya saat terisi.** Blangko asli memisahkan bagian ini dengan titik,
   jadi tanpa jarak teks terbaca menyatu (`Nomor12/SUK`). Padding
   `0 0.3em` dipasang **hanya** pada `.pspp-field:not(:empty)`; saat kosong
   padding nol supaya lebar blangko tidak bergeser sedikit pun.

9. **Kolom kosong diberi penanda saat kursor melintas.** Kolom setelah `:` dan
   sel tabel kosong tidak punya titik, jadi di layar tampak seperti bagian
   kosong biasa. `.pspp-blank:hover` / `.pspp-field:hover` memberi latar kuning
   tipis dan kursor berbentuk teks. Penanda memakai `background`, bukan padding
   atau border, sehingga tata letak **tidak bergeser** dan tidak ikut tercetak
   (dimatikan di `@media print`).

10. **Paste dibersihkan.** Menempel dari Word/WhatsApp membawa font, warna, dan
    tabel asing yang merusak blangko. `attachSheetPasteCleanup` hanya
    mengizinkan teks biasa; baris baru menjadi `<br>`. Di dalam isian, paste
    ditangani per-isian dengan cara yang sama.

11. **`/api/pspp` tidak boleh di-cache lama.** Isi respons itu adalah markup
    blangko. Kalau browser memakai salinan lama, petugas melihat blangko versi
    lama — mis. kolom yang seharusnya bisa diisi tidak ada sama sekali — dan
    perbaikan di server tidak pernah terlihat. Karena itu route memakai
    `Cache-Control: no-cache` + `ETag` dari hash isi (304 saat tidak berubah),
    `fetch` memakai `cache: "no-store"`, dan `SentraApp.tsx` memeriksa
    `version` + keberadaan `.pspp-field`/`.pspp-blank`; bila tidak cocok,
    blangko diambil ulang sambil menembus cache. Uji `1b`/`1c` di
    `scripts/test-pspp.mjs` menjaga aturan ini.

Alur pengisian:

- Nilai dari wadah indeks arsip (`nomor`, `pelapor`, `tanggal`) otomatis masuk
  ke isian yang bersesuaian lewat `buildPsppFieldValues` +
  `syncWadahMetadataToSheet`.
- Isian lain bisa diketik langsung, dan titik-titik muncul kembali bila
  dikosongkan.
- Seluruh badan lembar juga bisa diedit: klik di kalimat mana pun untuk
  memperbaiki atau menambah teks, seperti di Word. Tekan Enter untuk baris baru.
- Arahkan kursor ke kolom mana pun: latarnya menguning tipis dan kursor berubah
  menjadi teks, menandakan kolom itu bisa diisi.
- Hasil ketikan disimpan sebagai `directSheetHTML`, jadi saat dibuka lagi dari
  Arsip isinya tidak hilang.

#### Menambah blangko PSPP berikutnya

Blangko PSPP 1–3 disimpan sebagai HTML asli. Blangko PSPP 6, 7, dan 10–27
dihasilkan otomatis dari ekspor PDF. Ada dua jalur:

**A. Dari ekspor PDF→HTML (dipakai untuk PSPP 6–27).**

1. Letakkan ekspor di `Berkas Bawaslu/html ps/PSPP <n>.html`.
2. Jalankan `node scripts/konversi-pspp-pdf.mjs <n>` (atau tanpa argumen untuk
   semua). Skrip menulis `src/lib/pspp/pspp-<n>.source.html`.
   **Jangan merapikan hasilnya dengan tangan** — perbaiki konverternya lalu
   jalankan ulang, supaya perbaikan berlaku untuk semua blangko.
3. Periksa tampilannya terhadap PDF asli, lalu jalankan `npm run pspp`.

**B. Dari HTML asli.**

1. Simpan blangko sebagai `src/lib/pspp/pspp-<n>.source.html` (utuh, termasuk
   `<style>`-nya — jangan dirapikan manual).
2. Daftarkan pada `FORMS` di `scripts/build-pspp.mjs`, lalu tambahkan penanda
   isiannya pada `MARKERS` dengan nama kode yang sama. Penanda harus ditulis
   **berurutan** sesuai kemunculan titik di blangko.

**Selanjutnya (kedua jalur).**

4. **Periksa kolom yang tidak bertitik.** Buka blangko, klik tiap kolom yang
   seharusnya bisa diisi. Bila ada yang tidak bisa diketik, tambahkan polanya
   pada `markBlankAreas` (seperti blok identitas PSPP1, kolom nilai PSPP2, dan
   sel tabel PSPP3).
5. Tambahkan pemetaan nilainya di `buildPsppFieldValues` (`app-core.js`) bila
   kolom itu seharusnya terisi otomatis dari arsip.
6. Jalankan `npm run test:pspp` — grup **2b** akan menguji klik + ketik di
   setiap area isian, jadi kolom yang terlewat langsung ketahuan.

#### Perintah terkait

| Perintah | Kegunaan |
| --- | --- |
| `npm run pspp` | Bangun ulang `pspp-templates.ts` lalu periksa hasilnya |
| `node scripts/konversi-pspp-pdf.mjs [n]` | PDF→HTML: hasilkan `.source.html` |
| `npm run test:pspp` | Uji blangko PSPP di browser (butuh `npm run dev` aktif) |

`npm run test:pspp` membutuhkan `puppeteer-core` (`npm i -D puppeteer-core`).
Bila belum terpasang, skrip berhenti dengan pesan jelas dan tidak menggagalkan
build.

---

## Folder arsip & dokumentasi

Folder berikut **tidak dipakai** oleh aplikasi saat berjalan:

| Folder | Isi |
| --- | --- |
| `arsip/react-lama/` | Versi React lama (sebelum jadi HTML statis) |
| `arsip/statis-lama/` | Versi HTML statis terakhir (sebelum Next.js) |
| `docs/desain/` | Screenshot tampilan tiap menu (referensi desain) |
| `docs/figma-wireframes/` | Wireframe SVG + gambar referensi untuk Figma |
| `docs/debug/` | `pdfview.html`, alat bantu render PDF sekali pakai |

Semuanya aman dihapus bila tidak diperlukan lagi. Yang perlu diingat:
`arsip/statis-lama/index.html.statis-lama` adalah salinan terakhir aplikasi
HTML statis — sumber asli `public/sentra.html` sudah dihapus karena sudah
sepenuhnya digantikan versi Next.js.
