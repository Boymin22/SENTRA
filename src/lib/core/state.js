/* State & konstanta inti SENTRA. Tidak mengimpor modul core lain. */

        const BUILTIN_MODELS = [
            { code: 'B1', category: 'pelanggaran', label: 'Formulir Model B.1 — Formulir Laporan', builtin: true },
            { code: 'B3', category: 'pelanggaran', label: 'Formulir Model B.3 — Tanda Bukti Penyampaian Laporan', builtin: true },
            { code: 'B3_1', category: 'pelanggaran', label: 'Formulir Model B.3.1 — Tanda Bukti Perbaikan Laporan', builtin: true },
            { code: 'B4', category: 'pelanggaran', label: 'Formulir Model B.4 — Pencabutan Laporan', builtin: true },
            // Blangko resmi PSPP (dari berkas Bawaslu) — markup & CSS asli
            // dipertahankan, lihat src/lib/pspp/pspp-templates.ts
            // Seluruh menu Penyelesaian Sengketa memakai blangko resmi PSPP.
            // PSPP 8, 9 belum tersedia sebagai HTML.
            { code: 'PSPP1', category: 'sengketa', label: 'Formulir PSPP 1 — Permohonan Penyelesaian Sengketa Proses Pemilu', builtin: true },
            { code: 'PSPP2', category: 'sengketa', label: 'Formulir PSPP 2 — Surat Kuasa Khusus', builtin: true },
            { code: 'PSPP3', category: 'sengketa', label: 'Formulir PSPP 3 — Tanda Terima Dokumen', builtin: true },
            { code: 'PSPP4', category: 'sengketa', label: 'Formulir PSPP 4 — Berita Acara Verifikasi Permohonan Penyelesaian Sengketa Proses Pemilu', builtin: true },
            { code: 'PSPP5', category: 'sengketa', label: 'Formulir PSPP 5 — Berita Acara Verifikasi Hasil Perbaikan Permohonan Penyelesaian Sengketa Proses Pemilu', builtin: true },
            { code: 'PSPP6', category: 'sengketa', label: 'Formulir PSPP 6 — Pemberitahuan Registrasi Permohonan Penyelesaian Sengketa Proses Pemilu', builtin: true },
            { code: 'PSPP7', category: 'sengketa', label: 'Formulir PSPP 7 — Pemberitahuan Permohonan Tidak Dapat Diterima', builtin: true },
            { code: 'PSPP10', category: 'sengketa', label: 'Formulir PSPP 10 — Daftar Alat Bukti Pemohon/Termohon/Pihak Terkait', builtin: true },
            { code: 'PSPP11', category: 'sengketa', label: 'Formulir PSPP 11 — Putusan Gugur Permohonan Pihak Terkait', builtin: true },
            { code: 'PSPP12', category: 'sengketa', label: 'Formulir PSPP 12 — Pemberitahuan Status Permohonan Pihak Terkait', builtin: true },
            { code: 'PSPP13', category: 'sengketa', label: 'Formulir PSPP 13 — Panggilan Mediasi/Adjudikasi', builtin: true },
            { code: 'PSPP14', category: 'sengketa', label: 'Formulir PSPP 14 — Jadwal Pelaksanaan Penyelesaian Sengketa Proses Pemilu', builtin: true },
            { code: 'PSPP15', category: 'sengketa', label: 'Formulir PSPP 15 — Berita Acara Keterangan Ahli di Bawah Sumpah/Janji', builtin: true },
            { code: 'PSPP16', category: 'sengketa', label: 'Formulir PSPP 16 — Berita Acara Keterangan Saksi di Bawah Sumpah/Janji', builtin: true },
            { code: 'PSPP17', category: 'sengketa', label: 'Formulir PSPP 17 — Berita Acara Mediasi', builtin: true },
            { code: 'PSPP18', category: 'sengketa', label: 'Formulir PSPP 18 — Berita Acara Adjudikasi', builtin: true },
            { code: 'PSPP19', category: 'sengketa', label: 'Formulir PSPP 19 — Putusan Terjadinya Kesepakatan Penyelesaian Sengketa', builtin: true },
            { code: 'PSPP20', category: 'sengketa', label: 'Formulir PSPP 20 — Putusan Gugur Penyelesaian Sengketa Proses Pemilu', builtin: true },
            { code: 'PSPP21', category: 'sengketa', label: 'Formulir PSPP 21 — Putusan Penyelesaian Sengketa Proses Pemilu', builtin: true },
            { code: 'PSPP22', category: 'sengketa', label: 'Formulir PSPP 22 — Formulir Penyelesaian Sengketa Antarpeserta Pemilu', builtin: true },
            { code: 'PSPP23', category: 'sengketa', label: 'Formulir PSPP 23 — Petikan Putusan', builtin: true },
            { code: 'PSPP24', category: 'sengketa', label: 'Formulir PSPP 24 — Buku Penerimaan Permohonan', builtin: true },
            { code: 'PSPP25', category: 'sengketa', label: 'Formulir PSPP 25 — Buku Register Permohonan Penyelesaian Sengketa', builtin: true },
            { code: 'PSPP26', category: 'sengketa', label: 'Formulir PSPP 26 — Tanda Terima Salinan Putusan', builtin: true },
            { code: 'PSPP27', category: 'sengketa', label: 'Formulir PSPP 27 — Buku Pencatatan Penyelesaian Sengketa Antarpeserta Pemilu', builtin: true }
        ];

        const appState = {
            colorTheme: 'light',
            currentMenu: 'dashboard',
            activeLaporanCategory: 'pelanggaran',
            activeFormModel: 'B1',
            activePrintCategory: 'pelanggaran',
            activePrintModel: 'B1',
            activeArchiveTab: 'pelanggaran',
            archiveSubFilter: 'ALL',
            // Orang (pelapor/pemohon) yang daftar formulirnya sedang dibuka
            expandedArchivePersons: {},
            // Orang yang daftar berkasnya dibuka di menu Cetak Laporan
            // (untuk memilih berkas mana yang diunduh).
            expandedPrintPersons: {},
            // Berkas yang dicentang untuk diunduh. Disimpan di state supaya
            // centang tidak hilang saat tabel digambar ulang (mis. setelah
            // menekan "Muat" atau memakai kotak pencarian).
            checkedPrintRecords: {},
            settingsActiveCategory: 'pelanggaran',
            selectedPrintRecordId: 'rec_b1_default',
            stampMode: 'box',
            customStampDataUrl: null,
            evidenceImages: [],
            evidenceVideoDriveLink: 'https://drive.google.com/drive/folders/1BawasluPasuruanBuktiVideo',
            staffSigners: [],
            deletedStaffNames: [],
            replacedForms: {},
            customTemplates: [],
            credentials: {
                username: '',
                password: ''
            },
            loginContent: {
                heading: 'Pelayanan Administrasi Penanganan Pelanggaran dan Penyelesaian Sengketa Pemilu',
                desc: 'Portal internal petugas Bawaslu Kota Pasuruan untuk pencatatan laporan, pembuatan tanda bukti penyampaian maupun perbaikan laporan (Model B.1, B.3, B.3.1, B.4), registrasi sengketa, serta pengelolaan arsip dokumen secara terstruktur.'
            },
            // Foto pimpinan pada halaman login dan pengaturannya dihapus.
            // Identitas resmi lembaga (Instagram, YouTube, website) yang
            // tampil di bagian bawah halaman login.
            loginIdentity: {
                instagram: '',
                youtube: '',
                website: ''
            },
            archives: [
                {
                    id: 'rec_b1_default',
                    category: 'pelanggaran',
                    model: 'B1',
                    modelLabel: 'Formulir Model B.1 (Laporan)',
                    nomor: '001/LP/PL/Kota-Pasuruan/16.05/XI/2026',
                    pelapor: 'Budi Santoso, S.Sos.',
                    tanggal: 'Senin, 2 November 2026',
                    penerima: '',
                    data: null
                },
                {
                    id: 'rec_b3_default',
                    category: 'pelanggaran',
                    model: 'B3',
                    modelLabel: 'Formulir Model B.3 (Bukti Penyampaian)',
                    nomor: '001/TBPL/PL/Kota-Pasuruan/16.05/XI/2026',
                    pelapor: 'Budi Santoso, S.Sos.',
                    tanggal: 'Senin, 2 November 2026',
                    penerima: '',
                    data: null
                },
                {
                    id: 'rec_b31_default',
                    category: 'pelanggaran',
                    model: 'B3_1',
                    modelLabel: 'Formulir Model B.3.1 (Perbaikan)',
                    nomor: '001/TBPL-P/PL/Kota-Pasuruan/16.05/XI/2026',
                    pelapor: 'Budi Santoso, S.Sos.',
                    tanggal: 'Senin, 2 November 2026',
                    penerima: '',
                    data: null
                },
                {
                    id: 'rec_b4_default',
                    category: 'pelanggaran',
                    model: 'B4',
                    modelLabel: 'Formulir Model B.4 (Pencabutan)',
                    nomor: '001/TBPL/PL/Kota-Pasuruan/16.05/XI/2026',
                    pelapor: 'Budi Santoso, S.Sos.',
                    tanggal: 'Pasuruan, 2 November 2026',
                    penerima: '-',
                    data: null
                }
            ]
        };

        // Ekspos state ke `window` supaya app-bridge.js bisa membacanya.
        // `const` di skrip klasik hanya membuat binding leksikal global,
        // BUKAN properti window — tanpa baris ini `window.appState` undefined.
        window.appState = appState;

        const dstAutoState = new WeakMap(); // baris terisi -> { salinan, ekor }

        const tabelAutoState = new WeakMap(); // <table> -> bentuk pristin baris terakhir

        const KELAS_TOMBOL_HAPUS_BARIS = 'hapus-baris-tabel';

        /* =================================================================
           SATU NAMA, BANYAK TEMPAT (nama pelapor & nama penerima)

           Nama pelapor muncul berkali-kali dalam satu berkas: pada baris
           identitas ("a. Nama"), pada kolom tanda tangan, dan lagi di
           blangko lanjutan (PSPP 3, 19, 21, …). Nama penerima laporan juga
           muncul di kolom tanda tangan B.1/B.3. Bila tidak dikaitkan,
           petugas harus mengetik nama yang sama berulang kali — dan satu
           salah ketik membuat isi dokumen saling bertentangan.

           Setiap kolom nama karena itu didaftarkan pada satu grup:
             - mengetik di bar wadah   -> semua kolom grup ikut terisi;
             - mengetik di SALAH SATU kolom lembar -> kolom lain + bar wadah
               ikut terisi.
           Kolom yang sedang diketik tidak pernah ditulis ulang, supaya
           posisi kursor tidak meloncat.
           ================================================================= */

        /** Kolom `data-field` yang berisi orang yang sama. */
        const GRUP_NAMA = {
            pelapor: [
                // Blangko F4 (penanganan pelanggaran)
                'pelapor_nama', 'pelapor_ttd', 'pelapor',
                // PSPP 1: identitas pemohon (1.a Nama)
                'pspp1_id_1',
                // PSPP 2: pemberi kuasa pertama (pemohon). Pemberi kuasa kedua
                // (pspp2_val_6) sengaja tidak digabung: orangnya bisa berbeda.
                'pspp2_val_1',
                // PSPP 3: atas nama + yang menyerahkan dokumen
                'pspp3_identitas', 'pspp3_penyerah',
                // PSPP 17 & 18: pemohon pada berita acara
                'pemohon_mediasi_a',
                // PSPP 19 & 21: "1. a. Nama" pada putusan
                'pspp19_h1_label0', 'pspp21_h1_label0'
            ],
            penerima: ['penerima']
        };

        /** Peta balik: nama field -> grup. */
        const GRUP_DARI_FIELD = new Map();
        Object.entries(GRUP_NAMA).forEach(([grup, daftar]) => {
            daftar.forEach((field) => GRUP_DARI_FIELD.set(field, grup));
        });

        /**
         * Isian yang disebut ULANG di halaman lain blangko yang sama.
         *
         * PSPP 4 menyebut pejabat yang sama dua kali: "Bawaslu Provinsi … /
         * Kabupaten/Kota …" pada halaman 1 (saat verifikasi) dan lagi pada
         * halaman 2 (saat penyerahan dokumen perbaikan). Keduanya harus
         * berbunyi sama — kalau diketik terpisah, satu salah ketik membuat
         * satu berita acara saling bertentangan.
         */
        const GRUP_KEMBAR = [
            ['pspp4_provinsi', 'pspp4_provinsi_2'],
            ['pspp4_kabupaten', 'pspp4_kabupaten_2']
        ];

        /** Peta balik: nama field -> daftar kembarannya. */
        const KEMBAR_DARI_FIELD = new Map();
        GRUP_KEMBAR.forEach((daftar) => {
            daftar.forEach((field) => {
                KEMBAR_DARI_FIELD.set(field, daftar.filter((f) => f !== field));
            });
        });

        /** Id bar wadah untuk tiap grup nama. */
        const WADAH_DARI_GRUP = { pelapor: 'wadah_pelapor', penerima: 'wadah_penerima' };

        const LABEL_FIELD_WAJIB_LAPORAN = {
            nomor: 'Nomor Formulir / Surat',
            pelapor: 'Nama Pelapor / Pemohon'
        };

        const FORM_FLOW_ORDER = ['B1', 'B3', 'B3_1', 'B4'];

        let unduhanMassalAktif = false;
        export function setUnduhanMassalAktif(nilai) {
            unduhanMassalAktif = Boolean(nilai);
        }

export {
  BUILTIN_MODELS,
  appState,
  dstAutoState,
  tabelAutoState,
  KELAS_TOMBOL_HAPUS_BARIS,
  GRUP_NAMA,
  GRUP_DARI_FIELD,
  GRUP_KEMBAR,
  KEMBAR_DARI_FIELD,
  WADAH_DARI_GRUP,
  LABEL_FIELD_WAJIB_LAPORAN,
  FORM_FLOW_ORDER,
  unduhanMassalAktif,
};
