/* =====================================================================
   SENTRA — Logika aplikasi (kode asli, tanpa perubahan perilaku)
   Dimuat dari /sentra/app-core.js setelah React memasang markup.
   Integrasi D1/R2 ada di src/lib/sentra-bridge.ts
   ===================================================================== */

// Blangko PSPP disuntikkan sebagai data murni (lihat
// src/lib/pspp/pspp-templates.ts) supaya markup & CSS aslinya tidak perlu
// di-escape di dalam berkas ini. Data ini diisi SentraApp.tsx dari
// /api/pspp SEBELUM skrip ini dieksekusi.
const __PSPP__ = window.__SENTRA_PSPP__ || { PSPP_TEMPLATES: [], PSPP_SHARED_CSS: '' };
const PSPP_TEMPLATES = __PSPP__.PSPP_TEMPLATES;
const PSPP_SHARED_CSS = __PSPP__.PSPP_SHARED_CSS;

const getPsppTemplate = (code) => PSPP_TEMPLATES.find(t => t.code === code);
const isPsppModel = (code) => PSPP_TEMPLATES.some(t => t.code === code);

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
                username: 'bawaslukotapasuruan@gmail.com',
                password: 'peci_ppps@2026'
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

        // JAM & TANGGAL REAL-TIME DI HEADER
        function updateLiveClock() {
            const now = new Date();
            const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
            const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
            const dateStr = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
            const pad = n => String(n).padStart(2, '0');
            const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} WIB`;

            const dateEl = document.getElementById('headerLiveDate');
            const clockEl = document.getElementById('headerLiveClock');
            if (dateEl) dateEl.innerText = dateStr;
            if (clockEl) clockEl.innerText = timeStr;
        }
        setInterval(updateLiveClock, 1000);

        /* KOP BAWASLU — SATU GAMBAR UNTUK SEMUA LEMBAR
           ------------------------------------------------
           Dulu kop lembar B.1/B.3 digambar ulang dengan SVG sederhana,
           sehingga bentuknya berbeda dari kop blangko PSPP yang memakai
           berkas logo resmi. Sekarang semuanya memakai satu berkas yang
           sama (`/sentra/logo-bawaslu.png`, 628x147 px) supaya kop di
           seluruh formulir seragam — di layar maupun di hasil PDF.

           Ukuran 41 mm dipilih agar sama dengan lebar kop blangko PSPP
           (32 % x 0.8 dari lebar isi halaman 210 mm ≈ 41 mm). Pada 41 mm
           kerapatannya ± 390 dpi, jadi tetap tajam saat dicetak. */
        const KOP_LOGO_SRC = '/sentra/logo-bawaslu.png';
        const KOP_LOGO_LEBAR = '41mm';

        function getBawasluHeaderLogoHTML() {
            return `<img src="${KOP_LOGO_SRC}" alt="Bawaslu Kota Pasuruan" ` +
                `style="width:${KOP_LOGO_LEBAR};height:auto;display:block;">`;
        }

        /**
         * Isian bertitik pada Formulir B.1.
         * Titik-titik ditampilkan oleh CSS ::before selama elemen kosong.
         * Saat pengguna mengetik, titik otomatis tertimpa; jika isi dihapus
         * (termasuk sisa <br> / &nbsp; dari contenteditable), elemen
         * dinormalisasi menjadi benar-benar kosong agar titik muncul lagi.
         */

        /* Penanda kursor: zero-width space.
           Chrome TIDAK bisa menaruh kursor di dalam elemen yang benar-benar
           kosong (tidak punya simpul teks), sehingga klik pada isian kosong
           menjatuhkan kursor ke paragraf induk dan ketikan tumpah ke luar
           isian. Menyisipkan satu karakter tak terlihat membuat isian punya
           tempat kursor, tanpa mengubah lebar maupun tampilan blangko. */
        const PENANDA_KURSOR = '\u200B';

        /** Isian tidak berisi teks nyata (hanya penanda kursor / sisa spasi). */
        function isianKosong(el) {
            if (!el) return true;
            const teks = (el.textContent || '').replace(/[\u200B\u00a0\s]+/g, '');
            return teks === '';
        }

        /** Beri penanda kursor pada isian yang kosong supaya bisa diketik.
         *
         *  Berlaku untuk semua bentuk isian — <span> bertitik, kolom identitas
         *  (<div>), dan sel tabel (<td>). Semuanya punya masalah yang sama:
         *  elemen kosong tidak punya simpul teks, sehingga Chrome tidak bisa
         *  menaruh kursor di dalamnya. */
        function siapkanIsianUntukKursor(el) {
            if (!el) return;
            if (!isianKosong(el)) return;
            if (el.textContent !== PENANDA_KURSOR) el.textContent = PENANDA_KURSOR;
            el.setAttribute('data-kosong', '1');
        }

        /**
         * Elemen yang benar-benar menjadi "editing host" (pemegang fokus).
         *
         * Isian bertitik adalah <span contenteditable="true"> yang berada DI
         * DALAM wadah contenteditable lain. Chrome hanya memberi fokus kepada
         * elemen terluar; memanggil focus() pada span-nya tidak berpengaruh
         * (fokus tetap pindah ke wadah) sehingga kursor tidak pernah masuk ke
         * isian. Karena itu kursor harus dipasang lewat wadah ini.
         */
        function cariEditingHost(el) {
            let simpul = el;
            while (simpul && simpul.parentElement && simpul.parentElement.isContentEditable) {
                simpul = simpul.parentElement;
            }
            return simpul;
        }

        /** Letakkan kursor di ujung isi isian. */
        function letakkanKursorDiAkhir(el) {
            const sel = window.getSelection();
            if (!sel) return;
            const rentang = document.createRange();
            rentang.selectNodeContents(el);
            rentang.collapse(false);
            sel.removeAllRanges();
            sel.addRange(rentang);
        }

        /**
         * Sisipkan baris baru (<br>) di dalam isian, di posisi kursor.
         *
         * `document.execCommand('insertLineBreak')` tidak bisa diandalkan:
         * hasilnya bergantung pada editing host dan bisa menyisipkan karakter
         * baris biasa, bukan <br>. Penyisipan manual membuat perilakunya pasti.
         *
         * Catatan penting: setelah <br>, kursor TIDAK bisa diletakkan langsung
         * dengan setStartAfter(br) — Chrome mengabaikannya dan ketikan
         * berikutnya hilang. Yang bekerja adalah menyediakan simpul teks
         * penanda kursor tepat setelah <br> lalu menaruh kursor di awal simpul
         * itu. Penanda tidak terlihat dan dibuang saat disimpan/dicetak.
         */
        function sisipkanBarisBaruDiIsian(isian) {
            if (!isian) return;
            const sel = window.getSelection();
            if (!sel || !sel.rangeCount) {
                letakkanKursorDiAkhir(isian);
                return;
            }

            let rentang = sel.getRangeAt(0);
            if (!isian.contains(rentang.startContainer)) {
                letakkanKursorDiAkhir(isian);
                rentang = sel.getRangeAt(0);
            }

            // Buang teks yang sedang terpilih, seperti Enter di Word.
            if (!rentang.collapsed) rentang.deleteContents();

            const br = document.createElement('br');
            rentang.insertNode(br);

            // Simpul teks penanda kursor sebagai tempat kursor di baris baru.
            const penanda = document.createTextNode(PENANDA_KURSOR);
            if (br.nextSibling) {
                br.parentNode.insertBefore(penanda, br.nextSibling);
            } else {
                br.parentNode.appendChild(penanda);
            }

            const baru = document.createRange();
            baru.setStart(penanda, 0);
            baru.collapse(true);
            sel.removeAllRanges();
            sel.addRange(baru);
        }

        /**
         * Pasang kursor di dalam isian dengan benar.
         *
         * Isian adalah <span> di dalam wadah contenteditable. Chrome TIDAK
         * memberikan fokus kepada span seperti itu — fokus selalu naik ke
         * wadah, dan isian tanpa isi tidak punya simpul teks untuk ditempati
         * kursor. Akibatnya klik pada isian kosong menjatuhkan kursor ke
         * paragraf induk dan ketikan tumpah ke tengah kalimat.
         *
         * Dua hal yang dilakukan di sini:
         *   1. fokuskan wadah (editing host) lebih dulu,
         *   2. beri isian penanda kursor bila kosong, lalu pasang Range di
         *      dalamnya — sehingga ketikan pasti masuk ke isian.
         */
        function pasangKursorDiIsian(el, opsi) {
            if (!el) return;
            const diAkhir = !opsi || opsi.diAkhir !== false;
            const posisiX = opsi && typeof opsi.x === 'number' ? opsi.x : null;

            const host = cariEditingHost(el);
            if (host && document.activeElement !== host) {
                if (!host.hasAttribute('tabindex')) host.setAttribute('tabindex', '-1');
                host.focus({ preventScroll: true });
            }

            if (isianKosong(el)) siapkanIsianUntukKursor(el);

            const sel = window.getSelection();
            if (!sel) return;

            const rentang = document.createRange();
            rentang.selectNodeContents(el);
            rentang.collapse(!diAkhir);

            // Isian berisi + klik di tengah teks: hormati posisi klik.
            if (!diAkhir && posisiX != null && !isianKosong(el)) {
                const simpulTeks = el.firstChild;
                if (simpulTeks && simpulTeks.nodeType === 3) {
                    try {
                        const r = el.getBoundingClientRect();
                        const klik = document.caretRangeFromPoint(posisiX, r.top + r.height / 2);
                        if (klik && el.contains(klik.startContainer)) {
                            rentang.setStart(klik.startContainer, klik.startOffset);
                            rentang.collapse(true);
                        }
                    } catch (_e) {
                        /* tetap di ujung isi */
                    }
                }
            }

            sel.removeAllRanges();
            sel.addRange(rentang);
        }

        /**
         * Buang penanda kursor begitu isian benar-benar berisi teks.
         *
         * Penanda hanya diperlukan saat isian kosong (supaya kursor punya
         * tempat). Kalau dibiarkan, penanda ikut terbaca sebagai isi isian —
         * misalnya saat menyimpan arsip atau memeriksa nilai isian. Karena
         * penanda selalu disisipkan sebagai karakter PERTAMA, pembersihannya
         * cukup memotong satu karakter di depan dan menggeser posisi kursor.
         */
        function rapikanPenandaKursor(el) {
            const anak = el.firstChild;
            if (!anak || anak.nodeType !== 3) return;
            if (anak.nodeValue.charAt(0) !== PENANDA_KURSOR) return;
            if (anak.nodeValue.length <= 1) return; // masih kosong

            const sel = window.getSelection();
            const kena = sel && sel.rangeCount > 0 && sel.anchorNode === anak;
            const offset = kena ? sel.anchorOffset : 0;

            anak.nodeValue = anak.nodeValue.slice(1);

            if (kena) {
                try {
                    const rentang = document.createRange();
                    rentang.setStart(anak, Math.max(0, offset - 1));
                    rentang.collapse(true);
                    sel.removeAllRanges();
                    sel.addRange(rentang);
                } catch (_e) {
                    /* biarkan posisi kursor apa adanya */
                }
            }
        }

        /** Jaga isian tetap punya tempat kursor selama dipakai mengetik. */
        function jagaPenandaKursor(el) {
            if (!el) return;
            rapikanPenandaKursor(el);
            if (isianKosong(el)) {
                // Semua isi dihapus: pasang lagi penanda agar ketikan
                // berikutnya tidak tumpah ke luar isian.
                siapkanIsianUntukKursor(el);
                pasangKursorDiIsian(el);
            } else {
                el.removeAttribute('data-kosong');
            }
        }

        function normalizeDotField(el) {
            if (!el) return;
            if (isianKosong(el)) {
                if (el.innerHTML !== '') el.innerHTML = '';
                el.removeAttribute('data-kosong');
            } else {
                el.removeAttribute('data-kosong');
            }
        }

        function attachDotFieldBehavior(root) {
            const scope = root || document;
            // Satu-satunya penanganan isian untuk SEMUA formulir — baik
            // penanganan pelanggaran (.b1-dot-field) maupun penyelesaian
            // sengketa (.pspp-field / .pspp-blank). Tidak ada lagi jalur
            // khusus yang berbeda perilakunya saat diketik.
            const FIELD_SEL = '.b1-dot-field, .pspp-doc .pspp-field, .pspp-doc .pspp-blank';
            scope.querySelectorAll(FIELD_SEL).forEach(el => {
                el.setAttribute('contenteditable', 'true');
            });

            // Event dari contenteditable sampai ke editing host (wadah), bukan
            // ke <span> isiannya. Jadi semuanya ditangani lewat delegasi.
            // Event input/klik dari isian sampai ke EDITING HOST (elemen
            // terluar yang memegang contenteditable), yaitu container lembar.
            // Memasang delegasi di `.f4-sheet` (anaknya) salah: ketikan
            // tidak pernah sampai ke sana karena event naik ke host.
            const wadah = cariEditingHost(scope) || scope;
            if (!wadah || !wadah.dataset || wadah.dataset.dotDelegasi === '1') return;
            wadah.dataset.dotDelegasi = '1';

            const isianDari = (event) => {
                const langsung =
                    event.target && event.target.closest
                        ? event.target.closest(FIELD_SEL)
                        : null;
                if (langsung) return langsung;

                // Event keyboard bisa dikirim ke editing host, bukan ke isian.
                const sel = window.getSelection();
                if (!sel || !sel.anchorNode) return null;
                let simpul = sel.anchorNode;
                if (simpul.nodeType === 3) simpul = simpul.parentElement;
                if (!simpul || !simpul.closest) return null;
                const isian = simpul.closest(FIELD_SEL);
                return isian && wadah.contains(isian) ? isian : null;
            };

            wadah.addEventListener('input', (event) => {
                const isian = isianDari(event);
                if (isian) jagaPenandaKursor(isian);

                // Event input dari contenteditable kadang sampai ke wadah
                // (editing host) tanpa isian yang bisa dikenali, sehingga
                // atribut data-kosong bisa tertinggal walau isian sudah
                // berisi — akibatnya titik tetap tampil dan teks terdorong
                // ke bawah. Sapu semua isian: yang sudah ada teks aslinya
                // pasti kehilangan atribut kosong, titik pun langsung hilang.
                wadah.querySelectorAll(FIELD_SEL).forEach(field => {
                    if (!isianKosong(field)) field.removeAttribute('data-kosong');
                });
            });

            wadah.addEventListener('paste', (event) => {
                const isian = isianDari(event);
                if (!isian) return;
                // Tempel sebagai teks biasa agar tidak membawa markup asing.
                event.preventDefault();
                const text = (event.clipboardData || window.clipboardData)?.getData('text') || '';
                document.execCommand('insertText', false, text);
            });

            wadah.addEventListener('keydown', (event) => {
                const isian = isianDari(event);
                if (!isian) return;

                // Enter menyisipkan <br> di dalam isian, bukan memecah
                // elemennya — sama seperti blok PSPP. Lihat catatan pada
                // attachPsppFieldBehavior.
                if (event.key === 'Enter') {
                    event.preventDefault();
                    sisipkanBarisBaruDiIsian(isian);
                    return;
                }

                // Backspace/Delete pada karakter terakhir: jaga kursor tetap di
                // dalam isian (lihat catatan pada attachPsppFieldBehavior).
                if (event.key !== 'Backspace' && event.key !== 'Delete') return;

                const sel = window.getSelection();
                if (!sel || !sel.rangeCount) return;
                const rentang = sel.getRangeAt(0);
                if (!isian.contains(rentang.startContainer)) return;
                if (!rentang.collapsed) return;

                const terlihat = (isian.textContent || '').replace(/\u200B/g, '');
                if (terlihat.length > 1) return;

                event.preventDefault();
                isian.innerHTML = '';
                siapkanIsianUntukKursor(isian);
                pasangKursorDiIsian(isian);
                isian.dispatchEvent(new Event('input', { bubbles: true }));
            });

            wadah.addEventListener('focusout', (event) => {
                const isian = isianDari(event);
                if (!isian) return;
                if (isianKosong(isian)) isian.innerHTML = '';
                isian.removeAttribute('data-kosong');
            });

            // Klik pada isian kosong harus menaruh kursor DI DALAM isian.
            // Alasannya sama dengan blangko PSPP: elemen kosong tidak punya
            // simpul teks, sehingga Chrome menjatuhkan kursor ke paragraf
            // induk dan ketikan tumpah ke kalimat.
            wadah.addEventListener('mousedown', (event) => {
                if (event.button !== 0) return;
                let isian =
                    event.target && event.target.closest
                        ? event.target.closest(FIELD_SEL)
                        : null;
                // Toleransi beberapa piksel juga berlaku untuk semua isian,
                // termasuk blangko sengketa, supaya klik yang meleset tetap
                // masuk ke kolom yang dimaksud.
                if (!isian) {
                    wadah.querySelectorAll(FIELD_SEL).forEach((k) => {
                        if (isian) return;
                        const r = k.getBoundingClientRect();
                        if (
                            event.clientX >= r.left - 4 &&
                            event.clientX <= r.right + 4 &&
                            event.clientY >= r.top - 4 &&
                            event.clientY <= r.bottom + 4
                        ) isian = k;
                    });
                }
                if (!isian) return;
                if (!isianKosong(isian)) return;
                event.preventDefault();
                pasangKursorDiIsian(isian, { x: event.clientX });
            });
        }

        function escapeHtmlText(value) {
            return String(value ?? '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        function getAllModelsByCategory(category) {
            const builtins = BUILTIN_MODELS.filter(m => m.category === category);
            const customs = appState.customTemplates
                .filter(t => t.category === category)
                .map(t => ({
                    code: t.code,
                    category: t.category,
                    label: t.label,
                    builtin: false
                }));
            return [...builtins, ...customs];
        }

        function getModelLabelByCode(code) {
            const b = BUILTIN_MODELS.find(m => m.code === code);
            if (b) return b.label;
            const c = appState.customTemplates.find(t => t.code === code);
            if (c) return c.label;
            return code;
        }

        /**
         * Kategori (pelanggaran / sengketa) untuk sebuah kode formulir.
         *
         * Satu sumber kebenaran: dipakai saat menyimpan arsip, membuka cetak,
         * dan menentukan tab. Sebelumnya penentuan ini tersebar dan memakai
         * perbandingan `=== 'SENGKETA'` sehingga blangko PSPP bisa salah
         * kategori begitu formulir ringkas itu dihapus.
         */
        function getCategoryForModel(code) {
            const builtin = BUILTIN_MODELS.find(m => m.code === code);
            if (builtin) return builtin.category;
            const custom = appState.customTemplates.find(t => t.code === code);
            if (custom) return custom.category;
            // Blangko PSPP selalu bagian dari Penyelesaian Sengketa.
            return isPsppModel(code) ? 'sengketa' : 'pelanggaran';
        }

        function switchSettingsFormCategory(category) {
            appState.settingsActiveCategory = category;
            const btnPel = document.getElementById('btnSetCatPelanggaran');
            const btnSgk = document.getElementById('btnSetCatSengketa');
            const iconPel = document.getElementById('iconSetCatPelanggaran');
            const iconSgk = document.getElementById('iconSetCatSengketa');
            const label = document.getElementById('settingsFormSelectLabel');

            // Panel pengaturan file formulir sudah dipatenkan (dihapus dari UI),
            // jadi elemen-elemen ini bisa tidak ada.
            if (!btnPel || !btnSgk || !iconPel || !iconSgk || !label) {
                populateSettingsFormDropdown();
                return;
            }

            if (category === 'pelanggaran') {
                btnPel.className = 'p-3.5 rounded border-2 border-sentra-red bg-red-50/40 text-left transition flex items-center justify-between';
                btnSgk.className = 'p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between';
                iconPel.className = 'fa-solid fa-circle-check text-sentra-red text-base';
                iconSgk.className = 'fa-regular fa-circle text-slate-400 text-base';
                label.innerText = 'Pilih Opsi Formulir (Penanganan Pelanggaran):';
            } else {
                btnSgk.className = 'p-3.5 rounded border-2 border-sentra-gold bg-amber-50/40 text-left transition flex items-center justify-between';
                btnPel.className = 'p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between';
                iconSgk.className = 'fa-solid fa-circle-check text-sentra-gold text-base';
                iconPel.className = 'fa-regular fa-circle text-slate-400 text-base';
                label.innerText = 'Pilih Opsi Formulir (Penyelesaian Sengketa):';
            }

            populateSettingsFormDropdown();
        }

        function populateSettingsFormDropdown() {
            const select = document.getElementById('settingsFormSelectDropdown');
            if (!select) return;
            select.innerHTML = '';
            const models = getAllModelsByCategory(appState.settingsActiveCategory);
            models.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.code;
                const isReplaced = Boolean(appState.replacedForms[m.code]);
                opt.textContent = isReplaced ? `${m.label} (File Diperbarui)` : m.label;
                select.appendChild(opt);
            });
            handleSettingsFormSelectionChange();
        }

        function handleSettingsFormSelectionChange() {
            const code = document.getElementById('settingsFormSelectDropdown')?.value;
            const statusText = document.getElementById('selectedFormStatusText');
            const btnRestore = document.getElementById('btnRestoreDefaultForm');

            if (!code || !statusText) return;

            if (appState.replacedForms[code]) {
                const m = appState.replacedForms[code].margins;
                const marginInfo = m ? ` [Margin Otomatis Template: Atas ${m.top}, Kanan ${m.right}, Bawah ${m.bottom}, Kiri ${m.left}]` : '';
                statusText.innerText = `Menggunakan File Template: ${appState.replacedForms[code].fileName}${marginInfo}`;
                btnRestore.classList.remove('hidden');
            } else if (code.startsWith('UPLOAD_')) {
                const custom = appState.customTemplates.find(t => t.code === code);
                const m = custom?.margins;
                const marginInfo = m ? ` [Margin Otomatis Template: Atas ${m.top}, Kanan ${m.right}, Bawah ${m.bottom}, Kiri ${m.left}]` : '';
                statusText.innerText = custom ? `File Template: ${custom.fileName}${marginInfo}` : 'File Formulir Tambahan';
                btnRestore.classList.add('hidden');
            } else {
                statusText.innerText = 'Format Resmi Template Bawaslu Kota Pasuruan (F4 - Margin Otomatis Sesuai Template)';
                btnRestore.classList.add('hidden');
            }
        }

        async function extractDocxMarginsFromBuffer(arrayBuffer) {
            const defaultMargins = { top: '18mm', right: '20mm', bottom: '18mm', left: '22mm' };
            if (typeof JSZip === 'undefined') return defaultMargins;
            try {
                const zip = await JSZip.loadAsync(arrayBuffer);
                const docXmlFile = zip.file('word/document.xml');
                if (!docXmlFile) return defaultMargins;
                const xmlText = await docXmlFile.async('string');
                const pgMarMatch = xmlText.match(/<w:pgMar[^>]*>/i);
                if (!pgMarMatch) return defaultMargins;
                const tag = pgMarMatch[0];
                const twipsToMm = (twips) => {
                    const val = parseInt(twips, 10);
                    if (isNaN(val) || val <= 0) return null;
                    return (val * 25.4 / 1440).toFixed(1) + 'mm';
                };
                const topMatch = tag.match(/w:top="(\d+)"/i);
                const rightMatch = tag.match(/w:right="(\d+)"/i);
                const bottomMatch = tag.match(/w:bottom="(\d+)"/i);
                const leftMatch = tag.match(/w:left="(\d+)"/i);
                return {
                    top: (topMatch && twipsToMm(topMatch[1])) || defaultMargins.top,
                    right: (rightMatch && twipsToMm(rightMatch[1])) || defaultMargins.right,
                    bottom: (bottomMatch && twipsToMm(bottomMatch[1])) || defaultMargins.bottom,
                    left: (leftMatch && twipsToMm(leftMatch[1])) || defaultMargins.left
                };
            } catch (e) {
                return defaultMargins;
            }
        }

        async function parseUploadedFormFile(file, callback) {
            const ext = file.name.split('.').pop().toLowerCase();
            if (ext === 'docx') {
                const reader = new FileReader();
                reader.onload = async function(e) {
                    const arrayBuffer = e.target.result;
                    const extractedMargins = await extractDocxMarginsFromBuffer(arrayBuffer);

                    if (typeof docx !== 'undefined' && docx.renderAsync) {
                        const tempContainer = document.createElement('div');
                        try {
                            await docx.renderAsync(arrayBuffer, tempContainer, null, {
                                className: 'docx',
                                inWrapper: false,
                                ignoreWidth: false,
                                ignoreHeight: false,
                                ignoreFonts: false,
                                breakPages: true,
                                useBase64URL: true
                            });
                            callback(tempContainer.innerHTML, extractedMargins, true);
                            return;
                        } catch (err) {
                            console.warn('Fallback ke mammoth:', err);
                        }
                    }

                    if (typeof mammoth !== 'undefined') {
                        mammoth.convertToHtml({ arrayBuffer: arrayBuffer })
                            .then(function(result) {
                                callback(result.value || `<p>${file.name}</p>`, extractedMargins, false);
                            })
                            .catch(function() {
                                callback(`<p><strong>${file.name}</strong></p>`, extractedMargins, false);
                            });
                    }
                };
                reader.readAsArrayBuffer(file);
            } else {
                const defaultMargins = { top: '18mm', right: '20mm', bottom: '18mm', left: '22mm' };
                const reader = new FileReader();
                reader.onload = function(e) {
                    callback(`<div style="white-space:pre-wrap;">${e.target.result}</div>`, defaultMargins, false);
                };
                reader.readAsText(file);
            }
        }

        function handleReplaceSelectedFormFile(event) {
            const file = event.target.files[0];
            const selectedCode = document.getElementById('settingsFormSelectDropdown')?.value;
            if (!file || !selectedCode) return;

            parseUploadedFormFile(file, function(extractedHtml, extractedMargins, isExactDocx) {
                if (selectedCode.startsWith('UPLOAD_')) {
                    const custom = appState.customTemplates.find(t => t.code === selectedCode);
                    if (custom) {
                        custom.fileName = file.name;
                        custom.htmlContent = extractedHtml;
                        custom.margins = extractedMargins;
                        custom.isExactDocx = isExactDocx;
                    }
                } else {
                    appState.replacedForms[selectedCode] = {
                        fileName: file.name,
                        htmlContent: extractedHtml,
                        margins: extractedMargins,
                        isExactDocx: isExactDocx
                    };
                }
                event.target.value = '';
                populateSettingsFormDropdown();
                populateDashboardQuickSelects();
                if (appState.activeFormModel === selectedCode) {
                    loadSheetIntoDirectWorkspace(selectedCode);
                }
                showToast(`File "${file.name}" berhasil dipasang 100% sesuai template asli!`);
            });
        }

        function handleDirectDocxLoadInWorkspace(event) {
            const file = event.target.files[0];
            if (!file) return;
            const currentModel = appState.activeFormModel;

            parseUploadedFormFile(file, function(extractedHtml, extractedMargins, isExactDocx) {
                appState.replacedForms[currentModel] = {
                    fileName: file.name,
                    htmlContent: extractedHtml,
                    margins: extractedMargins,
                    isExactDocx: isExactDocx
                };
                event.target.value = '';
                loadSheetIntoDirectWorkspace(currentModel);
                populateSettingsFormDropdown();
                showToast(`File "${file.name}" dimuat langsung ke wadah F4 (100% sesuai file asli)!`);
            });
        }

        function restoreDefaultFormTemplate() {
            const selectedCode = document.getElementById('settingsFormSelectDropdown')?.value;
            if (!selectedCode) return;
            delete appState.replacedForms[selectedCode];
            populateSettingsFormDropdown();
            if (appState.activeFormModel === selectedCode) {
                loadSheetIntoDirectWorkspace(selectedCode);
            }
            showToast('Formulir dikembalikan ke format bawaan Bawaslu.');
        }

        function toggleAddFormBox() {
            const box = document.getElementById('addFormInlineBox');
            if (box) box.classList.toggle('hidden');
        }

        function submitNewUploadedFormFile() {
            const nameInput = document.getElementById('newUploadedFormName');
            const fileInput = document.getElementById('newUploadedFormFile');
            if (!nameInput || !fileInput) return;
            const label = nameInput.value.trim();
            const file = fileInput.files[0];

            if (!label || !file) {
                showToast('Masukkan nama formulir dan pilih file terlebih dahulu.');
                return;
            }

            parseUploadedFormFile(file, function(extractedHtml, extractedMargins, isExactDocx) {
                const newCode = 'UPLOAD_' + Date.now();
                appState.customTemplates.push({
                    code: newCode,
                    category: appState.settingsActiveCategory,
                    label: label,
                    fileName: file.name,
                    htmlContent: extractedHtml,
                    margins: extractedMargins,
                    isExactDocx: isExactDocx
                });

                nameInput.value = '';
                fileInput.value = '';
                { const kotakTambah = document.getElementById('addFormInlineBox'); if (kotakTambah) kotakTambah.classList.add('hidden'); }
                populateSettingsFormDropdown();
                { const selBaru = document.getElementById('settingsFormSelectDropdown'); if (selBaru) selBaru.value = newCode; }
                handleSettingsFormSelectionChange();
                populateDashboardQuickSelects();
                showToast(`Formulir baru "${label}" berhasil ditambahkan ke wadah!`);
            });
        }

        function openSelectedFormFromSettings() {
            const code = document.getElementById('settingsFormSelectDropdown')?.value;
            if (!code) return;
            openLaporanCategory(appState.settingsActiveCategory);
            openSpecificForm(code);
        }

        // DAFTAR PEGAWAI PENERIMA LAPORAN (KOSONG DEFAULT)
        function populateAllStaffSignerDropdowns() {
            const dropdowns = document.querySelectorAll('.signer-dropdown');
            dropdowns.forEach(select => {
                const prevVal = select.value;
                select.innerHTML = '';

                if (appState.staffSigners.length === 0) {
                    const emptyOpt = document.createElement('option');
                    emptyOpt.value = '';
                    // Teks dipendekkan supaya tidak terpotong di kolom sempit;
                    // petunjuk lengkapnya ada pada tombol "+ Pegawai" di
                    // sebelah label.
                    emptyOpt.textContent = '-- Belum ada pegawai --';
                    select.appendChild(emptyOpt);
                } else {
                    appState.staffSigners.forEach(name => {
                        const opt = document.createElement('option');
                        opt.value = name;
                        opt.textContent = name;
                        if (name === prevVal) opt.selected = true;
                        select.appendChild(opt);
                    });
                }

                // Nama penerima bisa juga diketik langsung di lembar (lihat
                // setNilaiWadahNama). Jangan sampai hilang hanya karena daftar
                // pegawai disegarkan: pertahankan sebagai pilihan sementara.
                if (prevVal && !appState.staffSigners.includes(prevVal) &&
                    !(appState.deletedStaffNames || []).includes(prevVal)) {
                    const sementara = document.createElement('option');
                    sementara.value = prevVal;
                    sementara.textContent = prevVal;
                    sementara.dataset.sementara = '1';
                    sementara.selected = true;
                    select.appendChild(sementara);
                }
            });

            const statSigner = document.getElementById('statDefaultSigner');
            if (statSigner) {
                statSigner.innerText = appState.staffSigners.length > 0
                    ? `${appState.staffSigners.length} Pegawai Terdaftar`
                    : 'Belum ada nama pegawai';
            }
            renderStaffSignersSettingsList();
        }

        function handleAddStaffSigner(event) {
            event.preventDefault();
            const input = document.getElementById('newStaffSignerName');
            const name = input.value.trim();
            if (!name) return;
            if (!appState.staffSigners.includes(name)) {
                appState.staffSigners.push(name);
            }
            // Nama yang pernah dihapus lalu ditambahkan kembali tidak lagi
            // dianggap "terhapus".
            if (appState.deletedStaffNames) {
                appState.deletedStaffNames = appState.deletedStaffNames.filter(n => n !== name);
            }
            input.value = '';
            populateAllStaffSignerDropdowns();
            showToast(`Pegawai "${name}" berhasil ditambahkan ke opsi Penerima Laporan.`);

            // Simpan ke database supaya daftar tetap ada pada sesi berikutnya.
            const api = window.sentraApi;
            if (api && typeof api.addStaffSigner === 'function') {
                api.addStaffSigner(name).then(() => {
                    if (typeof muatDaftarPegawai === 'function') muatDaftarPegawai();
                }).catch(err => {
                    showToast(`Gagal menyimpan pegawai: ${err.message}`);
                });
            }
        }

        function removeStaffSigner(index) {
            const nama = appState.staffSigners[index];
            if (!appState.deletedStaffNames) appState.deletedStaffNames = [];
            if (nama && !appState.deletedStaffNames.includes(nama)) {
                appState.deletedStaffNames.push(nama);
            }
            appState.staffSigners.splice(index, 1);
            // Buang juga opsi "sementara" yang memuat nama yang dihapus.
            document.querySelectorAll('select.signer-dropdown').forEach(select => {
                Array.from(select.options).forEach(opt => {
                    if (opt.dataset && opt.dataset.sementara === '1' && opt.value === nama) {
                        opt.remove();
                    }
                });
                if (select.value === nama) select.value = '';
            });
            populateAllStaffSignerDropdowns();
            showToast('Nama pegawai dihapus.');

            // Nonaktifkan juga di database (daftar bisa dipasang kembali
            // dengan menambah nama yang sama).
            const api = window.sentraApi;
            if (api && typeof api.removeStaffSigner === 'function' && nama) {
                api.removeStaffSigner(nama).then(() => {
                    if (typeof muatDaftarPegawai === 'function') muatDaftarPegawai();
                }).catch(err => {
                    showToast(`Gagal menghapus pegawai: ${err.message}`);
                });
            }
        }

        function renderStaffSignersSettingsList() {
            const container = document.getElementById('staffSignersListContainer');
            if (!container) return;
            container.innerHTML = '';

            if (appState.staffSigners.length === 0) {
                container.innerHTML = `<div class="p-4 text-center text-xs text-slate-400">Belum ada nama pegawai. Silakan tambahkan melalui kolom di samping kiri.</div>`;
                return;
            }

            appState.staffSigners.forEach((name, idx) => {
                const row = document.createElement('div');
                row.className = 'px-3.5 py-2 flex items-center justify-between text-xs bg-white';
                row.innerHTML = `
                    <span class="font-semibold text-slate-800">${idx + 1}. ${name}</span>
                    <button type="button" onclick="removeStaffSigner(${idx})" class="text-red-600 hover:underline text-[11px] font-medium">Hapus</button>
                `;
                container.appendChild(row);
            });
        }

        function populateDashboardQuickSelects() {
            const pelSelect = document.getElementById('dashQuickPelanggaranSelect');
            const sgkSelect = document.getElementById('dashQuickSengketaSelect');

            if (pelSelect) {
                pelSelect.innerHTML = '';
                getAllModelsByCategory('pelanggaran').forEach(m => {
                    const opt = document.createElement('option');
                    opt.value = m.code;
                    opt.textContent = m.label;
                    pelSelect.appendChild(opt);
                });
            }
            if (sgkSelect) {
                sgkSelect.innerHTML = '';
                getAllModelsByCategory('sengketa').forEach(m => {
                    const opt = document.createElement('option');
                    opt.value = m.code;
                    opt.textContent = m.label;
                    sgkSelect.appendChild(opt);
                });
            }
        }

        function openFormFromDashboard(category) {
            const selectId = category === 'pelanggaran' ? 'dashQuickPelanggaranSelect' : 'dashQuickSengketaSelect';
            const modelCode = document.getElementById(selectId)?.value;
            openLaporanCategory(category);
            if (modelCode) openSpecificForm(modelCode);
        }

        /* =================================================================
           STEMPEL / CAP PADA LEMBAR CETAK

           Tulisan "CAP" pada blangko DIHAPUS: lembar dicetak apa adanya,
           lalu stempel ditempel manual. Karena itu tiap tempat stempel
           hanya berupa slot kosong bertanda `data-stamp-slot`.

           Bila petugas memilih stempel digital (Bawaslu / hasil pindaian),
           gambar stempel diisikan ke slot itu SAAT MENCETAK — bukan saat
           lembar disimpan. Alasannya: arsip menyimpan snapshot HTML
           (`directSheetHTML`) yang dibuat jauh sebelum petugas memilih
           stempel, sehingga tanpa langkah ini pilihan stempel tidak akan
           pernah terlihat di menu Cetak Laporan.
           ================================================================= */

        /** Stempel Bawaslu (mode "official"). */
        const STEMPEL_SVG_HTML = `
            <svg width="86" height="86" viewBox="0 0 120 120" style="opacity:0.88;" xmlns="http://www.w3.org/2000/svg">
                <circle cx="60" cy="60" r="57" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>
                <circle cx="60" cy="60" r="52" fill="none" stroke="#1d4ed8" stroke-width="1"/>
                <text x="60" y="34" font-family="Arial, sans-serif" font-size="6.2" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="0.3">BADAN PENGAWAS PEMILU</text>
                <line x1="14" y1="45" x2="106" y2="45" stroke="#1d4ed8" stroke-width="1.2"/>
                <text x="60" y="66" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="1">BAWASLU</text>
                <line x1="14" y1="75" x2="106" y2="75" stroke="#1d4ed8" stroke-width="1.2"/>
                <text x="60" y="97" font-family="Arial, sans-serif" font-size="6.2" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="0.3">KOTA PASURUAN</text>
            </svg>
        `;

        /** Gambar stempel sesuai pilihan petugas; string kosong bila tidak ada. */
        function getGambarStempelHTML() {
            const mode = appState.stampMode || 'box';
            if (mode === 'official') return STEMPEL_SVG_HTML;
            if (mode === 'custom' && appState.customStampDataUrl) {
                // Ukuran diatur CSS (.stamp-terisi > img) supaya seragam
                // dengan stempel bawaan; jangan ditulis inline agar tidak
                // menimpa aturan itu.
                return `<img src="${appState.customStampDataUrl}" alt="Stempel" style="opacity:0.9;" />`;
            }
            return '';
        }

        /**
         * Isikan stempel pilihan petugas ke semua slot lembar.
         *
         * Mode "box"  : slot dibiarkan kosong (stempel ditempel manual).
         * Mode "none" : slot disembunyikan sama sekali.
         * Selain itu  : gambar stempel menggantikan slot.
         *
         * @param {string} html  HTML lembar (boleh snapshot arsip lama)
         * @returns {string} HTML baru dengan stempel terpasang
         */
        function terapkanStempelPadaHTML(html) {
            if (!html) return html;
            // Lembar tanpa tempat stempel (blangko PSPP) tidak perlu diurai
            // ulang — mengurai HTML besar hanya membuang waktu.
            if (!/data-stamp-slot|b1-cap-circle|>CAP<|height:48px/.test(html)) return html;

            const wadah = document.createElement('div');
            wadah.innerHTML = html;

            const slot = cariSlotStempel(wadah);
            if (slot.length === 0) return html;

            const mode = appState.stampMode || 'box';
            const gambar = getGambarStempelHTML();

            slot.forEach(el => {
                el.classList.remove('stamp-terisi', 'stamp-disembunyikan');
                el.innerHTML = '';
                if (mode === 'none') {
                    el.classList.add('stamp-disembunyikan');
                } else if (gambar) {
                    el.innerHTML = gambar;
                    el.classList.add('stamp-terisi');
                }
            });

            return wadah.innerHTML;
        }

        /**
         * Kumpulkan semua tempat stempel pada satu lembar.
         *
         * Lembar baru menandainya dengan `data-stamp-slot`. Arsip lama
         * (snapshot yang tersimpan sebelum penanda ini ada) memakai tiga
         * bentuk lain yang tetap harus dikenali supaya stempel juga bisa
         * diterapkan pada berkas lama:
         *   - `.b1-cap-circle` berisi tulisan "CAP"        (B.1)
         *   - kotak bergaris berisi tulisan "CAP"          (B.3 pratinjau)
         *   - `<div style="height:48px;">` kosong tepat di atas nama
         *     penerima                                      (B.3 / B.3.1)
         *
         * @param {HTMLElement} wadah elemen hasil urai HTML lembar
         * @returns {HTMLElement[]}
         */
        function cariSlotStempel(wadah) {
            const slot = Array.from(wadah.querySelectorAll('[data-stamp-slot], .b1-cap-circle'));

            // Kotak/lingkaran "CAP" versi lama: kosongkan jadi slot.
            wadah.querySelectorAll('div').forEach(el => {
                if (el.children.length === 0 && el.textContent.trim() === 'CAP') {
                    el.classList.add('stamp-slot');
                    slot.push(el);
                }
            });

            // Spacer kosong setinggi 48px tepat sebelum nama penerima.
            wadah.querySelectorAll('[data-field="penerima"]').forEach(nama => {
                const kakak = nama.previousElementSibling;
                if (!kakak || slot.includes(kakak)) return;
                const gaya = kakak.getAttribute('style') || '';
                if (kakak.tagName === 'DIV' && !kakak.textContent.trim() && /height:\s*48px/.test(gaya)) {
                    kakak.classList.add('stamp-slot');
                    slot.push(kakak);
                }
            });

            return slot;
        }

        /** Buang stempel & sisa gaya lama agar snapshot arsip tetap bersih. */
        function lepaskanStempelDariHTML(html) {
            if (!html) return html;
            const bersih = bersihkanGayaLama(html);
            if (!/stamp-terisi|stamp-disembunyikan|Stempel|>CAP<|height:48px/.test(bersih)) return bersih;
            const wadah = document.createElement('div');
            wadah.innerHTML = bersih;
            cariSlotStempel(wadah).forEach(el => {
                el.classList.remove('stamp-terisi', 'stamp-disembunyikan');
                el.innerHTML = '';
            });
            return wadah.innerHTML;
        }

        /** Samakan pilihan pada dropdown Cetak Laporan dengan state aplikasi. */
        function sinkronkanPilihanStempel() {
            const mode = appState.stampMode || 'box';
            const sel = document.getElementById('printStampModeSelector');
            if (sel && sel.value !== mode) sel.value = mode;
            const uploadBtn = document.getElementById('customStampUploadBtn');
            if (uploadBtn) {
                if (mode === 'custom') uploadBtn.classList.remove('hidden');
                else uploadBtn.classList.add('hidden');
            }
        }

        function handleStampModeChange(modeValue) {
            appState.stampMode = modeValue;
            sinkronkanPilihanStempel();
            renderSelectedPrintDocument();

            // Simpan pilihan supaya tetap terpakai pada cetakan berikutnya.
            const api = window.sentraApi;
            if (api && typeof api.saveSettings === 'function') {
                api.saveSettings({ stamp_mode: modeValue }).catch(err => {
                    console.error('[SENTRA] gagal menyimpan pilihan stempel:', err);
                });
            }
        }

        function handleCustomStampUpload(event) {
            const input = event.target;
            const file = input && input.files ? input.files[0] : null;
            if (!file) return;

            const api = window.sentraApi;
            if (!api || typeof api.uploadStamp !== 'function') {
                // Fallback lama: simpan sebagai data URL.
                const reader = new FileReader();
                reader.onload = function(e) {
                    appState.customStampDataUrl = e.target.result;
                    appState.stampMode = 'custom';
                    sinkronkanPilihanStempel();
                    renderSelectedPrintDocument();
                    showToast('Gambar stempel berhasil dipasang pada dokumen.');
                    if (api && typeof api.saveSettings === 'function') {
                        api.saveSettings({ stamp_mode: 'custom', stamp_custom: appState.customStampDataUrl })
                            .catch(err => showToast('Gagal menyimpan stempel: ' + err.message));
                    }
                    if (input) input.value = '';
                };
                reader.onerror = function() {
                    showToast('Gagal membaca berkas stempel.');
                    if (input) input.value = '';
                };
                reader.readAsDataURL(file);
                return;
            }

            showToast('Mengunggah stempel...');
            api.uploadStamp(file).then(function(res) {
                if (!res || !res.ok || !res.url) {
                    throw new Error((res && res.message) || 'Upload gagal.');
                }
                appState.customStampDataUrl = res.url;
                appState.stampMode = 'custom';
                sinkronkanPilihanStempel();
                renderSelectedPrintDocument();
                showToast('Gambar stempel berhasil dipasang pada dokumen.');
            }).catch(function(err) {
                showToast('Gagal mengunggah stempel: ' + (err && err.message ? err.message : err));
            }).finally(function() {
                if (input) input.value = '';
            });
        }

        /**
         * Muat pilihan stempel dari database.
         *
         * Dipanggil setelah petugas berhasil login (endpoint /api/settings
         * butuh sesi). Tanpa ini pilihan stempel kembali ke "kosong" setiap
         * kali aplikasi dibuka, padahal petugas sudah memilih stempel kantor.
         */
        async function muatPengaturanStempel() {
            const api = window.sentraApi;
            if (!api || typeof api.getSettings !== 'function') return;
            try {
                const hasil = await api.getSettings();
                const nilai = (hasil && hasil.settings) || {};
                if (nilai.stamp_mode) appState.stampMode = String(nilai.stamp_mode);
                if (nilai.stamp_custom) appState.customStampDataUrl = String(nilai.stamp_custom);
                sinkronkanPilihanStempel();
            } catch (err) {
                console.warn('[SENTRA] pengaturan stempel tidak terbaca:', err);
            }
        }

        /**
         * Muat daftar pegawai penerima laporan dari database (tabel
         * staff_signers).
         *
         * Dipanggil setelah petugas berhasil login. Tanpa ini daftar pegawai
         * mulai kosong setiap sesi padahal nama-namanya sudah pernah
         * didaftarkan lewat tombol "+ Pegawai".
         */
        async function muatDaftarPegawai() {
            const api = window.sentraApi;
            if (!api || typeof api.listStaffSigners !== 'function') return;
            try {
                const daftar = await api.listStaffSigners();
                appState.staffSigners = (daftar || [])
                    .map(p => String(p.nama || '').trim())
                    .filter(Boolean);
                populateAllStaffSignerDropdowns();
            } catch (err) {
                console.warn('[SENTRA] daftar pegawai tidak terbaca:', err);
            }
        }

        function getTemplateMarginStyle(model, d) {
            if (d && d.margins) {
                return `--tpl-margin-top:${d.margins.top}; --tpl-margin-right:${d.margins.right}; --tpl-margin-bottom:${d.margins.bottom}; --tpl-margin-left:${d.margins.left};`;
            }
            const tplObj = appState.replacedForms[model] || appState.customTemplates.find(t => t.code === model);
            if (tplObj && tplObj.margins) {
                return `--tpl-margin-top:${tplObj.margins.top}; --tpl-margin-right:${tplObj.margins.right}; --tpl-margin-bottom:${tplObj.margins.bottom}; --tpl-margin-left:${tplObj.margins.left};`;
            }
            const nativeDocxMargins = {
                // Margin atas 18 mm untuk semua lembar B: kop tidak lagi
                // menempel tepi kertas (dulu B.1 hanya 15 mm) sehingga jarak
                // kop ke tepi atas sama dengan kop surat pada umumnya.
                B1: '--tpl-margin-top:18mm; --tpl-margin-right:18mm; --tpl-margin-bottom:15mm; --tpl-margin-left:20mm;',
                B3: '--tpl-margin-top:18mm; --tpl-margin-right:20mm; --tpl-margin-bottom:18mm; --tpl-margin-left:22mm;',
                B3_1: '--tpl-margin-top:18mm; --tpl-margin-right:20mm; --tpl-margin-bottom:18mm; --tpl-margin-left:22mm;',
                B4: '--tpl-margin-top:18mm; --tpl-margin-right:22mm; --tpl-margin-bottom:20mm; --tpl-margin-left:25mm;',
                // Blangko PSPP memakai margin internalnya sendiri (padding .page-inner).
                PSPP1: '', PSPP2: '', PSPP3: '', PSPP4: '', PSPP5: '', PSPP6: '', PSPP7: '',
                PSPP10: '', PSPP11: '', PSPP12: '', PSPP13: '', PSPP14: '',
                PSPP15: '', PSPP16: '', PSPP17: '', PSPP18: '', PSPP19: '',
                PSPP20: '', PSPP21: '', PSPP22: '', PSPP23: '', PSPP24: '',
                PSPP25: '', PSPP26: '', PSPP27: ''
            };
            return nativeDocxMargins[model] || '--tpl-margin-top:18mm; --tpl-margin-right:20mm; --tpl-margin-bottom:18mm; --tpl-margin-left:22mm;';
        }

        // =====================================================================
        // BLANGKO PSPP (PENYELESAIAN SENGKETA PROSES PEMILU)
        //
        // Markup & CSS blangko berasal dari berkas resmi Bawaslu dan
        // dipertahankan apa adanya (hanya di-scope ke .pspp-doc). Tugas di
        // sini: menyuntikkan nilai dari wadah/arsip ke span[data-field] dan
        // menempelkan perilaku isian langsung.
        // =====================================================================

        /** Peta field PSPP -> nilai dari data arsip/wadah. */
        function buildPsppFieldValues(model, d) {
            const data = d || {};
            const nomor = document.getElementById('wadah_nomor')?.value || data.nomor || '';
            const pemohon = document.getElementById('wadah_pelapor')?.value || data.pemohon || data.pelapor_nama || '';
            const tanggal = document.getElementById('wadah_tanggal')?.value || data.tanggal || '';
            const penerima = document.getElementById('wadah_penerima')?.value || data.ttd_penerima || '';
            const termohon = data.termohon || 'KPU Kota Pasuruan';
            const objek = data.objek || '';

            return {
                // ---- PSPP 1: Permohonan Penyelesaian Sengketa ----
                nomor: nomor,
                lampiran: data.lampiran || '',
                // Identitas pemohon (1.a Nama) diisi dari nama pelapor, sama
                // seperti kolom tanda tangannya — lihat GRUP_NAMA.
                pspp1_id_1: pemohon,
                pspp2_val_1: pemohon,
                pemohon_mediasi_a: pemohon,
                pspp19_h1_label0: pemohon,
                pspp21_h1_label0: pemohon,
                pspp1_partai: data.partai || '',
                pspp1_surat_kuasa_nomor: data.surat_kuasa_nomor || '',
                pspp1_surat_kuasa_tanggal: data.surat_kuasa_tanggal || '',
                pspp1_kuasa_1: data.kuasa_1 || '',
                pspp1_kuasa_2: data.kuasa_2 || '',
                pspp1_advokat_kedudukan: data.advokat_kedudukan || '',
                pspp1_advokat_alamat: data.advokat_alamat || '',
                pspp1_advokat_telp: data.advokat_telp || '',
                pspp1_advokat_nomor: data.advokat_nomor || '',
                pspp1_advokat_email: data.advokat_email || '',
                pspp1_objek_nomor: data.objek_nomor || '',
                pspp1_objek_tahun: data.objek_tahun || '',
                pspp1_objek_tentang: objek,
                pspp1_objek_tanggal: data.objek_tanggal || '',
                pspp1_termohon_kedudukan: data.termohon_kedudukan || 'Kota Pasuruan',
                pspp1_termohon_alamat: data.termohon_alamat || '',
                pspp1_termohon_telp: data.termohon_telp || '',
                pspp1_kota_tanggal: data.kota_tanggal || tanggal,

                // ---- PSPP 2: Surat Kuasa Khusus ----
                pspp2_nomor: data.nomor_pspp2 || nomor,
                pspp2_jabatan: data.jabatan || '',
                pspp2_jabatan_2: data.jabatan_2 || data.jabatan || '',
                pspp2_penerima_kuasa: data.penerima_kuasa || '',
                pspp2_penerima_kuasa_2: data.penerima_kuasa_2 || '',
                pspp2_penerima_kuasa_3: data.penerima_kuasa_3 || '',
                pspp2_alamat_kantor: data.alamat_kantor || '',
                pspp2_kota_tanggal: data.kota_tanggal || tanggal,

                // ---- PSPP 17: Berita Acara Mediasi ----
                pspp17_auto_1: data.nomor_reg || data.nomor_pspp17 || nomor,
                pspp17_kolom_1: data.nomor_reg || data.nomor_pspp17 || nomor,
                pspp17_auto_2: data.hari || '',
                pspp17_auto_3: data.tanggal || data.tanggal_angka || '',
                pspp17_auto_4: data.bulan || '',
                pspp17_auto_5: data.tahun || '',
                pspp17_kolom_2: data.pimpinan1 || '',
                pspp17_kolom_3: data.pimpinan2 || '',
                pspp17_kolom_4: data.pimpinan3 || '',
                pemohon_mediasi_a: (data.pemohon_hadir&&data.pemohon_hadir[0]) || pemohon || '',
                pemohon_mediasi_b: (data.pemohon_hadir&&data.pemohon_hadir[1]) || '',
                pspp17_auto_6: (data.pemohon_hadir&&data.pemohon_hadir.slice(2).filter(Boolean).join('; ')) || '',
                termohon_mediasi_a: (data.termohon_hadir&&data.termohon_hadir[0]) || termohon || '',
                termohon_mediasi_b: (data.termohon_hadir&&data.termohon_hadir[1]) || '',
                pspp17_auto_7: (data.termohon_hadir&&data.termohon_hadir.slice(2).filter(Boolean).join('; ')) || '',
                catatan_proses_mediasi: Array.isArray(data.catatan_tidak) ? data.catatan_tidak.filter(Boolean).join('; ') : (data.catatan_tidak || ''),
                pspp17_auto_8: '',
                hasil_kesepakatan: Array.isArray(data.hasil_sepakat) ? data.hasil_sepakat.filter(Boolean).join('; ') : (data.hasil_sepakat || ''),
                pspp17_auto_9: '',

                // ---- PSPP 3: Tanda Terima Dokumen ----
                pspp3_nomor: data.nomor_pspp3 || nomor,
                pspp3_hari: data.hari || '',
                pspp3_tanggal: data.tanggal_angka || '',
                pspp3_bulan: data.bulan || '',
                pspp3_tahun: data.tahun || '',
                pspp3_pukul: data.pukul || '',
                pspp3_identitas: pemohon,
                pspp3_penyerah: pemohon,

                // ---- PSPP 4: Berita Acara Verifikasi Permohonan ----
                pspp4_hari: data.hari || '',
                pspp4_tanggal: data.tanggal_angka || '',
                pspp4_bulan: data.bulan || '',
                pspp4_tahun: data.tahun || '',
                pspp4_pukul: data.pukul || '',
                pspp4_provinsi: data.provinsi || '',
                pspp4_kabupaten: data.kabupaten || '',
                pspp4_nomor_terima: data.nomor_tanda_terima || data.nomor_pspp3 || nomor,
                pspp4_perbaikan: data.perbaikan_dokumen || '',
                pspp4_provinsi_2: data.provinsi || '',
                pspp4_kabupaten_2: data.kabupaten || '',
                pspp4_tanggal_penyerahan: data.tanggal_penyerahan || '',

                // ---- PSPP 5: Berita Acara Verifikasi Hasil Perbaikan ----
                pspp5_hari: data.hari || '',
                pspp5_tanggal: data.tanggal_angka || '',
                pspp5_bulan: data.bulan || '',
                pspp5_tahun: data.tahun || '',
                pspp5_pukul: data.pukul || '',
                pspp5_provinsi: data.provinsi || '',
                pspp5_kabupaten: data.kabupaten || '',
                pspp5_nomor_terima: data.nomor_tanda_terima || data.nomor_pspp3 || nomor,
                pspp5_catatan: data.catatan_verifikasi || ''
            };
        }

        /**
         * Ukuran kertas cetak blangko PSPP, dalam milimeter.
         *
         * Seluruh dokumen SENTRA dicetak di kertas F4 / Folio 215 x 330 mm —
         * termasuk blangko PSPP. Blangko mendatar (PSPP 22, 24, 25) memakai
         * F4 dengan sisi panjang mendatar (330 x 215 mm).
         */
        const KERTAS_CETAK = { w: 215, h: 330 };

        function kertasCetakPspp(orientasi) {
            return orientasi === 'landscape'
                ? { w: KERTAS_CETAK.h, h: KERTAS_CETAK.w }
                : { w: KERTAS_CETAK.w, h: KERTAS_CETAK.h };
        }

        /** Render satu blangko PSPP menjadi HTML siap tampil/cetak. */
        function renderPsppDocument(model, d) {
            const tpl = getPsppTemplate(model);
            if (!tpl) return '';

            const values = buildPsppFieldValues(model, d);

            // Isi tiap span[data-field]. Titik-titik asli TIDAK ditulis ke
            // dalam elemen — dibiarkan sebagai data-placeholder agar CSS bisa
            // menampilkannya hanya saat isian kosong. Dengan begitu lebar
            // baris saat kosong sama persis dengan blangko aslinya.
            let html = tpl.html;
            html = html.replace(
                /<span class="pspp-field" data-field="([^"]+)" data-placeholder="([^"]*)" contenteditable="true"><\/span>/g,
                (_m, field, placeholder) => {
                    const value = escapeHtmlText(values[field] || '');
                    return `<span class="pspp-field" data-field="${field}" data-placeholder="${placeholder}" contenteditable="true">${value}</span>`;
                }
            );

            // Blangko PSPP berasal dari dokumen A4, tetapi SENTRA mencetaknya
            // di kertas F4 (215 x 330 mm) seperti seluruh dokumen lain.
            //
            // Susunan isi TIDAK diubah: seluruh halaman diperbesar seragam
            // (skala = sisi pendek F4 / sisi pendek blangko) lalu diletakkan
            // di atas kertas F4. Karena semua blangko bersisi pendek 210 mm,
            // skalanya selalu 215/210 = 1,0238x — cukup untuk memenuhi lebar
            // F4, dan tingginya (maks 304 mm) tetap di bawah 330 mm. Sisa
            // kertas menjadi margin putih, bukan isi yang terpotong.
            //
            // Pembesaran memakai `zoom` (bukan menaikkan ukuran huruf):
            // sebagian ukuran huruf di CSS blangko memakai `clamp()` dengan
            // batas atas px, sehingga melebarkan halaman saja tidak ikut
            // membesarkan teks. `zoom` membesarkan semuanya seragam.
            //
            // Blangko mendatar (PSPP 22, 24, 25) memakai kertas F4 mendatar
            // (330 x 215 mm); isinya diskalakan dengan aturan yang sama.
            const ukuran = tpl.ukuran || { w: 210, h: 297 };
            const orientasi = tpl.orientasi === 'landscape' ? 'landscape' : 'portrait';
            const kelas = orientasi === 'landscape' ? ' pspp-landscape' : '';
            const kertas = kertasCetakPspp(orientasi);
            const skala = Math.min(kertas.w / ukuran.w, kertas.h / ukuran.h);
            // --pspp-w / --pspp-h : ukuran halaman isi APA ADANYA (mm).
            // --pspp-zoom         : faktor pembesar agar memenuhi lebar F4.
            // --pspp-kertas-*     : ukuran kertas cetak (F4).
            // --pspp-lbh          : tinggi/lebar halaman isi, untuk min-height
            //                       di layar supaya bentuknya tetap seperti
            //                       kertas.
            const gaya =
                `--pspp-w:${ukuran.w}mm;--pspp-h:${ukuran.h}mm;` +
                `--pspp-zoom:${skala.toFixed(5)};` +
                `--pspp-kertas-w:${kertas.w}mm;--pspp-kertas-h:${kertas.h}mm;` +
                `--pspp-lbh:${(ukuran.h / ukuran.w).toFixed(4)};`;

            return `
                <style>${tpl.css}${PSPP_SHARED_CSS}</style>
                <div class="pspp-doc${kelas}" data-pspp-model="${model}"
                     data-orientasi="${orientasi}"
                     data-lebar-mm="${ukuran.w}" data-tinggi-mm="${ukuran.h}"
                     data-kertas-lebar-mm="${kertas.w}" data-kertas-tinggi-mm="${kertas.h}"
                     data-zoom="${skala.toFixed(5)}"
                     style="${gaya}">
                    ${html}                </div>
            `;
        }

        /** Isi satu field PSPP di lembar aktif (dipakai saat mengetik di wadah). */
        function syncPsppFieldValue(field, value) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;
            container.querySelectorAll(`.pspp-doc [data-field="${field}"]`).forEach(el => {
                el.innerHTML = escapeHtmlText(value || '');
            });
        }

        /**
         * Kunci lebar isian sengketa mengikuti panjang titik blangko aslinya.
         *
         * Ini penyebab utama "teks lompat/ke bawah": pada blangko sengketa,
         * deretan titik hanya bayangan CSS. Begitu diketik, bayangan itu
         * hilang sehingga isian menyusut dan seluruh kalimat ikut bergeser.
         * Formulir pelanggaran tidak mengalami ini karena isiannya flex:1
         * (lebarnya tetap). Di sini lebar diukur sekali dari data-placeholder
         * lalu dipasang sebagai min-width — hasilnya identik: tidak ada
         * pergeseran sedikit pun saat mengetik.
         */
         function kunciLebarFieldPspp(root) {
            const scope = root || document;
            if (!scope.querySelectorAll) return;
            scope.querySelectorAll('.pspp-doc .pspp-field').forEach((el) => {
                const placeholder = el.getAttribute('data-placeholder') || '';
                if (!placeholder) return;
                const penggaris = document.createElement('span');
                penggaris.setAttribute('aria-hidden','true');
                penggaris.style.cssText='position:absolute;left:-99999px;top:0;visibility:hidden;white-space:pre;pointer-events:none;';
                const hitung = window.getComputedStyle ? window.getComputedStyle(el) : null;
                if (hitung) {
                    penggaris.style.fontFamily=hitung.fontFamily;
                    penggaris.style.fontSize=hitung.fontSize;
                    penggaris.style.fontWeight=hitung.fontWeight;
                    penggaris.style.fontStyle=hitung.fontStyle;
                    penggaris.style.letterSpacing=hitung.letterSpacing;
                    penggaris.style.wordSpacing=hitung.wordSpacing;
                }
                penggaris.textContent=placeholder;
                document.body.appendChild(penggaris);
                const lebar=penggaris.getBoundingClientRect().width;
                penggaris.remove();
                if (lebar>0) {
                    el.style.minWidth=Math.ceil(lebar)+'px';
                    el.style.verticalAlign='top';
                    el.dataset.lebarTerkunci='1';
                }
            });
        }

        function attachPsppFieldBehavior(root) {
            const scope = root || document;
            // 1. Kunci lebar isian dari panjang titik blangko
            //    (data-placeholder) — dilakukan sebelum penanganan ketikan.
            kunciLebarFieldPspp(scope);
            // 2. Seluruh perilaku mengetik (Enter, Backspace, paste, input,
            //    focusout, klik) memakai attachDotFieldBehavior — fungsi
            //    yang SAMA PERSIS dengan penanganan pelanggaran
            //    (.b1-dot-field, .pspp-field, .pspp-blank). Callers
            //    (loadSheetIntoDirectWorkspace, aktifkanLembarEditable)
            //    selalu panggil attachDotFieldBehavior lebih dulu; di sini
            //    juga dipanggil agar jalan satu pemanggil tetap sama.
            return attachDotFieldBehavior(scope);
        }

        /**
         * Bersihkan paste di luar isian (di badan lembar) agar lembar tetap
         * bisa diedit bebas tanpa merusak tata letak.
         *
         * Saat lembar bisa diketik seperti Word, pengguna bisa menempel teks
         * dari Word/WhatsApp. Tanpa pembersihan, markup asing (font, warna,
         * tabel, style) ikut masuk dan mengacaukan blangko. Yang diizinkan
         * hanya teks biasa + baris baru.
         */
        function attachSheetPasteCleanup(container) {
            if (!container || container.dataset.pasteBersih === '1') return;
            container.dataset.pasteBersih = '1';

            container.addEventListener('paste', (event) => {
                // Isian punya penanganannya sendiri (lihat
                // attachPsppFieldBehavior / attachDotFieldBehavior).
                if (event.target.closest && event.target.closest('.pspp-field, .pspp-blank, .b1-dot-field')) {
                    return;
                }

                const teks = (event.clipboardData || window.clipboardData)?.getData('text/plain');
                if (teks == null) return;

                event.preventDefault();
                // Sisipkan sebagai teks biasa; baris baru jadi <br> supaya
                // tidak memecah elemen di sekitarnya.
                const bagian = teks.split(/\r?\n/);
                bagian.forEach((baris, i) => {
                    if (i > 0) document.execCommand('insertLineBreak');
                    if (baris) document.execCommand('insertText', false, baris);
                });
            });
        }

        /**
         * Ambil HTML bersih dari sebuah lembar (dipakai pratinjau Cetak &
         * Arsip). Sama seperti getCurrentDirectWorkspaceSnapshotHTML:
         * tombol bantu, penanda kursor, dan atribut bantu dibuang supaya
         * hasil cetak/simpan tetap bersih.
         */
        function snapshotHTMLDariLembar(container) {
            if (!container) return '';
            const salinan = container.cloneNode(true);
            salinan.querySelectorAll('.' + KELAS_TOMBOL_HAPUS_BARIS).forEach(el => el.remove());
            return salinan.innerHTML
                .replace(/\u200B/g, '')
                .replace(/\s+data-kosong="1"/g, '')
                .replace(/\s+tabindex="-1"/g, '');
        }

        /**
         * Aktifkan lembar pratinjau (Cetak Laporan & Arsip Dokumen) supaya
         * bisa langsung diketik.
         *
         * Penanganannya SAMA PERSIS dengan menu Input Laporan — memakai
         * attachDotFieldBehavior + attachPsppFieldBehavior yang juga dipakai
         * penanganan pelanggaran. Jadi tidak ada lagi lembar yang tampak
         * seperti formulir tetapi tidak bisa diketik.
         */
        function aktifkanLembarEditable(container) {
            if (!container) return;
            container.contentEditable = 'true';
            container.setAttribute('spellcheck', 'false');

            attachDotFieldBehavior(container);
            attachPsppFieldBehavior(container);
            attachSheetPasteCleanup(container);

            if (container.dataset.simpanKetikPratinjau === '1') return;
            container.dataset.simpanKetikPratinjau = '1';

            let timer = null;
            container.addEventListener('input', () => {
                clearTimeout(timer);
                timer = setTimeout(() => {
                    const rec = container.id === 'archivePreviewSheet'
                        ? appState.archives.find(r => r.id === appState.previewRecordId)
                        : (appState.archives.find(r => r.id === appState.selectedPrintRecordId)
                            || appState.archives.filter(r => r.model === appState.activePrintModel)[0]);
                    if (!rec) return;
                    if (!rec.data) rec.data = {};
                    // Simpan hasil ketikan ke record (di memori) supaya ikut
                    // tercetak/terunduh dan tidak hilang saat pratinjau
                    // digambar ulang. Stempel tidak ikut dibekukan.
                    rec.data.directSheetHTML = lepaskanStempelDariHTML(
                        snapshotHTMLDariLembar(container)
                    );
                }, 250);
            });
        }

        /**
         * Simpan ketikan pada lembar pratinjau yang sedang terbuka SEBELUM
         * dicetak/diunduh. Dipanggil langsung oleh tombol Cetak/Unduh supaya
         * tidak ada ketikan terakhir yang tertinggal karena jeda debounce.
         */
        function simpanKetikkanPratinjauSekarang() {
            const pasangan = [
                {
                    id: 'a4DocumentCanvas',
                    ambil: () => appState.archives.find(r => r.id === appState.selectedPrintRecordId)
                        || appState.archives.filter(r => r.model === appState.activePrintModel)[0]
                },
                {
                    id: 'archivePreviewSheet',
                    ambil: () => appState.archives.find(r => r.id === appState.previewRecordId)
                }
            ];

            pasangan.forEach(({ id, ambil }) => {
                const el = document.getElementById(id);
                if (!el || !el.innerHTML.trim()) return;
                const rec = ambil();
                if (!rec) return;
                if (!rec.data) rec.data = {};
                rec.data.directSheetHTML = lepaskanStempelDariHTML(
                    snapshotHTMLDariLembar(el)
                );
            });
        }

        /* =================================================================
           BARIS "dst" YANG TURUN SENDIRI (DAFTAR BERURUT)

           Blangko resmi menutup daftar berurut dengan baris "dst", mis.:

               3. ……………… dst

           Begitu baris itu diisi petugas, "dst" pindah ke baris berikutnya
           menjadi "4. dst" — tanpa menyalin format manual dan tanpa merusak
           tata letak blangko.

           Cara kerjanya:
             1. Saat lembar dimuat, bentuk ASLI setiap baris "… dst" disimpan
                (`dstPristin`). Ini bentuk pristin, bukan hasil ketikan.
             2. Saat petugas mengetik pada baris "… dst", baris baru dibuat
                dari bentuk pristin itu — bukan dari baris yang sedang
                diketik — sehingga kelas, margin, penanda nomor, dan
                titik-titik isian sama persis dengan aslinya, dan ketikan
                baris sebelumnya tidak ikut terbawa.
             3. Nomor penanda dinaikkan (3. -> 4., 9. -> 10., c. -> d.) dan
                kata "dst" dilepas dari baris yang sudah terisi.
             4. Baris baru ikut terdaftar sebagai baris "dst", jadi bila
                petugas mengisinya, "dst" turun lagi (4. -> 5. -> 6. …).
             5. Bila isi baris induknya dihapus sampai kosong, baris baru
                ditarik kembali dan "dst" dipulihkan seperti semula.

           Dua penjagaan penting:
             - Pembungkus daftar (mis. `<div class="kuasa-list">` berisi
               "1. … 2. … 3. … dst") teksnya juga berpola baris "dst".
               `membungkusBarisDst` menolaknya supaya seluruh daftar tidak
               tersalin sebagai satu baris baru.
             - Kursor yang jatuh di dalam penanda nomor ("3|. dst") atau di
               dalam kata "dst" dipindahkan lebih dulu, supaya nomornya tidak
               ikut berubah dan "dst" tetap utuh.
           ================================================================= */
        const dstPristin = new WeakMap();   // baris "… dst" -> outerHTML aslinya
        const dstAutoState = new WeakMap(); // baris terisi -> { salinan, ekor }
        let dstAutoSeq = 0;

        // Kelompok: 1 penanda nomor, 2 spasi, 3 isi, 4 "dst", 5 catatan kaki
        // (mis. "***"), 6 sisa ketikan yang jatuh SETELAH kata "dst".
        const POLA_BARIS_DST = /^(\d{1,3}|[A-Za-z])\.(\s*)([\s\S]*?)(dst)([\s*]*)([\s\S]*)$/i;
        const BATAS_TEKS_BARIS_DST = 300;

        /** Penanda nomor berikutnya: 3 -> 4, 9 -> 10, c -> d, C -> D. */
        function nomorBarisBerikutnya(tanda) {
            if (/^\d+$/.test(tanda)) return String(parseInt(tanda, 10) + 1);
            return String.fromCharCode(tanda.charCodeAt(0) + 1);
        }

        /**
         * Elemen ini MEMBUNGKUS baris "… dst" lain?
         *
         * Penting: daftar seperti
         *
         *      <div class="kuasa-list">
         *          <div>1. …</div>
         *          <div>2. …</div>
         *          <div>3. … dst</div>
         *      </div>
         *
         * teksnya juga berbentuk "1. 2. 3. … dst" sehingga lolos pola baris
         * "dst". Tanpa penjagaan ini pembungkusnya ikut dianggap baris, lalu
         * SELURUH daftar tersalin sebagai baris baru.
         */
        function membungkusBarisDst(el) {
            // Penjagaan murah: baris tunggal hampir selalu hanya punya 0–1
            // anak elemen, sedangkan pembungkus daftar punya beberapa. Baris
            // yang benar sudah ditemukan lebih dulu saat penelusuran naik dari
            // simpul kursor, jadi syarat ini tidak menghalangi kasus normal.
            if (el.children.length < 2) return false;

            const anak = el.querySelectorAll('div, p, li, tr, td');
            for (let i = 0; i < anak.length; i++) {
                const t = (anak[i].textContent || '').replace(/[\u200B\u00A0]/g, ' ').trim();
                if (!t || t.length > BATAS_TEKS_BARIS_DST) continue;
                const c = POLA_BARIS_DST.exec(t);
                if (c && !/dst/i.test(c[3]) && !/dst/i.test(c[6])) return true;
            }
            return false;
        }

        /**
         * Baca satu baris daftar: penanda nomor + isi + kata "dst"
         * (+ catatan kaki seperti "***"). Null bila bukan baris "dst".
         */
        function bacaBarisDst(el) {
            if (!el || el.nodeType !== 1 || !el.textContent) return null;

            const teks = el.textContent.replace(/[\u200B\u00A0]/g, ' ').trim();
            if (!teks || teks.length > BATAS_TEKS_BARIS_DST) return null;

            const cocok = POLA_BARIS_DST.exec(teks);
            if (!cocok) return null;

            // "dst" lain di dalam kalimat: bukan penutup daftar.
            if (/dst/i.test(cocok[3]) || /dst/i.test(cocok[6])) return null;

            // Pembungkus daftar (bukan baris tunggal): jangan dianggap baris.
            if (membungkusBarisDst(el)) return null;

            const sisaKetik = (cocok[6] || '').trim();

            return {
                tanda: cocok[1],
                ekor: cocok[5] || '',
                // Isi baris = bagian antara nomor dan "dst", ditambah ketikan
                // yang jatuh setelah "dst" (bila petugas mengklik ujung baris).
                isi: (cocok[3] + ' ' + sisaKetik).replace(/[.\s]/g, '')
            };
        }

        /** Simpan bentuk asli semua baris "… dst" pada lembar yang baru dimuat. */
        function simpanPristinBarisDst(container) {
            if (!container) return;
            container.querySelectorAll('div, p, li, tr').forEach(el => {
                if (dstPristin.has(el)) return;
                if (!bacaBarisDst(el)) return;
                dstPristin.set(el, el.outerHTML);
            });
        }

        /** Baris "dst" tempat kursor berada sekarang (null bila tidak ada). */
        function barisDstDiKursor(container) {
            const sel = window.getSelection();
            const simpul = sel && sel.anchorNode ? sel.anchorNode : null;
            if (!simpul || !container.contains(simpul)) return null;

            let el = simpul.nodeType === 3 ? simpul.parentElement : simpul;
            let naik = 0;
            while (el && el !== container && container.contains(el) && naik < 8) {
                const info = bacaBarisDst(el);
                if (info) return { baris: el, info: info };
                el = el.parentElement;
                naik++;
            }
            return null;
        }

        /** Baris hanya berisi penanda nomor + titik-titik kosong? */
        function barisDstKosong(el) {
            const teks = (el.textContent || '').replace(/[\u200B\u00A0]/g, ' ').trim();
            return teks.replace(/^(\d{1,3}|[A-Za-z])\./, '').replace(/[.\s*]/g, '') === '';
        }

        /**
         * Kosongkan semua isian pada salinan baris.
         *
         * `data-field` sengaja dilepas: baris baru adalah isian bebas, bukan
         * duplikat field arsip — supaya nilai formulir tidak tertulis ganda.
         */
        function bersihkanIsianBaris(el) {
            el.querySelectorAll('[contenteditable], .pspp-field, .pspp-blank, .b1-dot-field').forEach(k => {
                k.innerHTML = '';
                k.removeAttribute('data-kosong');
                k.removeAttribute('data-pspp-bound');
                k.removeAttribute('data-field');
                k.removeAttribute('tabindex');
            });
        }

        /** Ganti penanda nomor pada baris baru: "3." -> "4.", "c." -> "d.". */
        function naikkanNomorBaris(el, tanda) {
            const berikut = nomorBarisBerikutnya(tanda);
            const penelusur = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
            let n;
            while ((n = penelusur.nextNode())) {
                if (!/^\s*(\d{1,3}|[A-Za-z])\./.test(n.nodeValue)) continue;
                n.nodeValue = n.nodeValue.replace(/^(\s*)(\d{1,3}|[A-Za-z])\./, `$1${berikut}.`);
                return true;
            }
            return false;
        }

        /**
         * Lepas kata "dst" dari baris asli.
         *
         * Simpul teksnya TIDAK dibuang, hanya diubah isinya (mis. "dst***"
         * menjadi "***"), sehingga posisinya tetap ada dan "dst" bisa
         * dipulihkan persis seperti semula bila isian dikosongkan lagi.
         */
        function lepasKataDst(el) {
            const simpulTeks = [];
            const penelusur = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
            let n;
            while ((n = penelusur.nextNode())) simpulTeks.push(n);

            for (let i = simpulTeks.length - 1; i >= 0; i--) {
                const simpul = simpulTeks[i];
                const asli = simpul.nodeValue;

                // Kemunculan "dst" TERAKHIR di simpul ini.
                let terakhir = null;
                const pencari = /dst/gi;
                let m;
                while ((m = pencari.exec(asli))) terakhir = m;
                if (!terakhir) continue;

                // Tidak boleh ada "dst" lain sesudah simpul ini.
                const teksSesudah = simpulTeks.slice(i + 1).map(t => t.nodeValue).join('');
                if (/dst/i.test(teksSesudah)) continue;

                const sebelum = asli.slice(0, terakhir.index);
                const sesudah = asli.slice(terakhir.index + 3);

                // Deretan titik/spasi pengisi dibuang. Bila simpul ini juga
                // memuat penanda nomor ("3. ..dst"), penanda itu dipertahankan
                // utuh beserta satu spasi — supaya jarak ke isian tidak berubah.
                const adaTeksSebelumnya = simpulTeks.slice(0, i).some(t => t.nodeValue.trim());
                let bersih;

                if (/^[.\s]*$/.test(sebelum)) {
                    bersih = '';
                } else {
                    bersih = sebelum.replace(/[.\s]+$/, ' ');
                    if (!adaTeksSebelumnya) {
                        const penanda = /^\s*(\d{1,3}|[A-Za-z])\.\s*$/.exec(bersih);
                        if (penanda) bersih = penanda[1] + '. ';
                    }
                }

                const baru = bersih + sesudah;
                simpul.nodeValue = baru;

                // Mengubah nodeValue milik simpul tempat kursor berada membuat
                // Chrome melempar kursor ke awal simpul. Kursor dikembalikan ke
                // ujung isi supaya ketikan berikutnya menyambung, bukan
                // menumpuk terbalik ("uratS").
                const sel = window.getSelection();
                if (sel && sel.anchorNode === simpul) {
                    try {
                        const rentang = document.createRange();
                        rentang.setStart(simpul, baru.length);
                        rentang.collapse(true);
                        sel.removeAllRanges();
                        sel.addRange(rentang);
                    } catch (_e) {
                        /* posisi kursor dibiarkan apa adanya */
                    }
                }

                return {
                    simpul: simpul,
                    // Posisi kata "dst" di dalam simpul ini sesudah dilepas.
                    // Dipakai saat pembatalan untuk menaruh "dst" kembali di
                    // tempat semula.
                    posisi: bersih.length
                };
            }
            return null;
        }

        /**
         * Turunkan "dst" ke baris berikutnya saat baris ini mulai diisi.
         * Baris baru disalin dari bentuk pristin, jadi tata letak blangko
         * tidak berubah sedikit pun.
         */
        function pindahkanDstKeBarisBerikut(baris, info) {
            if (!baris || !baris.parentNode) return null;
            if (dstAutoState.has(baris)) return null;

            // 1. Baris baru dari bentuk asli (tanpa ketikan petugas).
            const pristin = dstPristin.get(baris);
            let salinan = null;

            if (pristin) {
                const tampung = document.createElement('div');
                tampung.innerHTML = pristin;
                salinan = tampung.firstElementChild;
            }

            if (!salinan) {
                salinan = baris.cloneNode(true);
                bersihkanIsianBaris(salinan);
            } else {
                // Isian pada baris baru adalah isian bebas: lepaskan kaitan
                // field arsipnya supaya nilai formulir tidak tertulis ganda.
                salinan.querySelectorAll('[data-field]').forEach(k => k.removeAttribute('data-field'));
                salinan.querySelectorAll('[data-kosong]').forEach(k => k.removeAttribute('data-kosong'));
            }

            naikkanNomorBaris(salinan, info.tanda);

            // 2. Lepas "dst" dari baris yang sedang diisi.
            const ekor = lepasKataDst(baris);
            if (!ekor) return null;

            // 3. Sisipkan baris baru tepat di bawahnya (format asli).
            baris.parentNode.insertBefore(salinan, baris.nextSibling);
            salinan.setAttribute('data-dst-auto-id', 'dst-' + (++dstAutoSeq));

            // 4. Baris baru juga baris "dst": bila diisi, "dst" turun lagi.
            if (!dstPristin.has(salinan)) dstPristin.set(salinan, salinan.outerHTML);

            dstAutoState.set(baris, { salinan: salinan, ekor: ekor });
            return ekor;
        }

        /**
         * Pastikan kursor masih berada di baris yang sedang diisi.
         *
         * Saat "dst" dilepas dari sel/simpulnya sendiri (mis. baris tabel
         * "c. | dst" pada Model B.1), simpul tempat kursor bisa ikut kosong
         * sehingga kursor hilang dan huruf berikutnya tumpah ke tempat lain.
         * Di sini kursor dikembalikan ke tempat isian baris itu.
         */
        function jagaKursorDiBaris(baris, ekor) {
            const sel = window.getSelection();
            if (!sel) return;

            const simpulKursor = sel.anchorNode;
            const masihDiBaris =
                simpulKursor &&
                (baris.contains(simpulKursor) || simpulKursor === baris);

            if (masihDiBaris && simpulKursor.nodeType === 3) return;

            const sasaran =
                (baris.querySelector && baris.querySelector('.pspp-field, .pspp-blank, .b1-dot-field')) ||
                (ekor && ekor.simpul && ekor.simpul.isConnected ? ekor.simpul : null) ||
                baris;

            const rentang = document.createRange();
            if (sasaran.nodeType === 3) {
                rentang.setStart(sasaran, Math.min(1, sasaran.nodeValue.length));
            } else {
                rentang.selectNodeContents(sasaran);
                rentang.collapse(false);
            }
            rentang.collapse(true);
            sel.removeAllRanges();
            sel.addRange(rentang);
        }

        /**
         * Batalkan baris otomatis: dipakai bila isian baris induknya
         * dikosongkan lagi, supaya blangko kembali seperti semula.
         */
        function batalkanDstOtomatis(baris) {
            const state = dstAutoState.get(baris);
            if (!state) return false;
            if (!barisDstKosong(baris)) return false;

            // Baris baru hanya ditarik bila masih utuh ("4. dst" kosong).
            const info = bacaBarisDst(state.salinan);
            if (!info || info.isi) return false;

            if (state.salinan.parentNode) state.salinan.parentNode.removeChild(state.salinan);

            // Pulihkan "dst" pada simpul teks yang sama seperti semula.
            //
            // Kata "dst" disisipkan kembali pada posisi asalnya di dalam isi
            // simpul SEKARANG — bukan dengan menulis ulang teks asli, karena
            // teks asli masih memuat huruf pertama ketikan petugas
            // ("3.  Bdst" -> "3.  B"). Dengan cara ini isi yang sudah
            // dikosongkan kembali menjadi "3.  dst" persis seperti blangko.
            if (state.ekor && state.ekor.simpul && state.ekor.simpul.isConnected) {
                try {
                    const simpul = state.ekor.simpul;
                    const isi = simpul.nodeValue || '';
                    if (!/dst/i.test(isi)) {
                        const posisi = Math.max(0, Math.min(state.ekor.posisi, isi.length));
                        simpul.nodeValue = isi.slice(0, posisi) + 'dst' + isi.slice(posisi);

                        // Mengubah nodeValue melempar kursor ke awal baris.
                        // Kursor dikembalikan ke tempat isian baris ini —
                        // bukan ke depan penanda nomor — supaya ketikan (atau
                        // Backspace) berikutnya tetap di dalam isian.
                        const sel = window.getSelection();
                        if (sel) {
                            const isian = baris.querySelector &&
                                baris.querySelector('.pspp-field, .pspp-blank, .b1-dot-field');
                            const rentang = document.createRange();
                            if (isian) {
                                rentang.selectNodeContents(isian);
                                rentang.collapse(false);
                            } else {
                                rentang.setStart(simpul, posisi);
                                rentang.collapse(true);
                            }
                            sel.removeAllRanges();
                            sel.addRange(rentang);
                        }
                    }
                } catch (_e) {
                    /* simpul sudah tidak terpakai — biarkan apa adanya */
                }
            }

            dstAutoState.delete(baris);
            return true;
        }

        function attachDstAutoBehavior(container) {
            if (!container || container.dataset.dstAutoBound === '1') return;
            container.dataset.dstAutoBound = '1';

            /**
             * Kursor yang jatuh DI DALAM atau SESUDAH kata "dst" dipindahkan
             * ke tepat sebelum kata itu. Tanpa ini, klik pada baris "3. dst"
             * lalu mengetik akan menyisip di tengah kata ("dKTPst") sehingga
             * "dst" tidak lagi dikenali dan baris baru tak pernah turun.
             *
             * Ketikan TIDAK dicegat: huruf masuk seperti biasa, lalu
             * penanganan `input` di bawah yang menurunkan "dst" ke baris
             * berikutnya. Dengan begitu perilaku mengetik tetap wajar
             * (termasuk IME, undo, dan penghapusan).
             */
            container.addEventListener('keydown', (event) => {
                if (event.ctrlKey || event.metaKey || event.altKey) return;
                const kunci = event.key;
                if (typeof kunci !== 'string' || kunci.length !== 1) return;

                const sel = window.getSelection();
                if (!sel || !sel.rangeCount || !sel.isCollapsed) return;

                const simpul = sel.anchorNode;
                if (!simpul || simpul.nodeType !== 3) return;

                if (!barisDstDiKursor(container)) return;

                const teks = simpul.nodeValue;
                const cocok = /dst/i.exec(teks);
                if (!cocok) return;

                // Awal daerah isian = tepat sesudah penanda nomor ("3. " /
                // "c. ") bila penanda itu berada di simpul yang sama, seperti
                // pada baris "3. &nbsp;dst" (PSPP 1/19/21) yang tidak punya
                // isian bertitik.
                const penanda = /^\s*(\d{1,3}|[A-Za-z])\.\s*/.exec(teks);
                const awalIsian = penanda ? penanda[0].length : 0;

                let tujuan = null;
                if (sel.anchorOffset > cocok.index) {
                    // Kursor di dalam/sesudah "dst": majukan ke sebelum kata itu.
                    tujuan = cocok.index;
                } else if (sel.anchorOffset < awalIsian) {
                    // Kursor jatuh di dalam penanda nomor ("3|. dst"): pindahkan
                    // ke awal isian supaya nomornya tidak ikut berubah ("3B. dst").
                    tujuan = Math.min(awalIsian, cocok.index);
                }
                if (tujuan === null) return;

                const rentang = document.createRange();
                rentang.setStart(simpul, tujuan);
                rentang.collapse(true);
                sel.removeAllRanges();
                sel.addRange(rentang);
            });

            container.addEventListener('input', () => {
                const kena = barisDstDiKursor(container);

                // Baris "… dst" yang sudah terisi: turunkan "dst" ke bawah.
                if (kena) {
                    if (kena.info.isi) {
                        const ekor = pindahkanDstKeBarisBerikut(kena.baris, kena.info);
                        if (ekor) jagaKursorDiBaris(kena.baris, ekor);
                    }
                    return;
                }

                // Baris yang "dst"-nya sudah turun lalu dikosongkan lagi.
                const sel = window.getSelection();
                let el = sel && sel.anchorNode
                    ? (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode)
                    : null;
                let naik = 0;
                while (el && el !== container && container.contains(el) && naik < 8) {
                    if (dstAutoState.has(el)) {
                        batalkanDstOtomatis(el);
                        return;
                    }
                    el = el.parentElement;
                    naik++;
                }
            });
        }

        /* =================================================================
           TABEL YANG MENAMBAH BARISNYA SENDIRI

           Banyak blangko PSPP memuat tabel DAFTAR (daftar alat bukti, buku
           register, agenda mediasi, …) yang barisnya sudah tercetak lengkap
           dengan penutup "dst". Begitu baris terakhir terisi, petugas harus
           menyalin barisnya sendiri — dan salinan manual hampir selalu
           merusak lebar kolom serta garis tabelnya.

           Di sini baris baru dibuat sendiri, disalin dari bentuk PRISTIN
           baris terakhir (bukan dari baris yang sedang diketik), sehingga
           lebar kolom, garis, dan ukuran hurufnya sama persis dengan
           blangko aslinya.

           Cara kerjanya:
             1. Saat lembar dimuat, `simpanPristinBarisTabel` menyimpan
                bentuk asli baris terakhir setiap tabel daftar.
             2. Saat petugas mengetik pada sel baris terakhir, baris itu
                "dimaterialkan" — penutup "dst" diganti nomor urut
                berikutnya — lalu satu baris kosong disalin di bawahnya.
             3. Bila isian baris induk dikosongkan lagi, baris tambahan
                ditarik dan penutup "dst" dipulihkan, sehingga blangko
                kembali seperti semula.

           Penjagaan: hanya tabel DAFTAR yang dilayani. Tabel tata letak
           (PSPP 22 — kolom "Perihal/Kepada" dan blok tanda tangan) hanya
           punya dua kolom dan selnya berisi kalimat panjang, jadi tidak
           pernah ikut ditambahi baris. Baris baru juga TIDAK memakai
           `data-field`, supaya nilai formulir tidak tertulis ganda.
           ================================================================= */
        // Isian di dalam tabel. `[data-field]` ikut dihitung karena blangko
        // non-PSPP (B.3 / B.3.1) memakai `<span data-field>` biasa tanpa
        // kelas pspp — tanpa ini tabel daftar "Bentuk Dokumen" tidak dikenali
        // sebagai tabel yang bisa ditambah baris.
        const SEL_ISIAN_TABEL = '.pspp-field, .pspp-blank, .b1-dot-field, [data-field]';

        // Penanda baris yang boleh muncul di sel BUKAN-isian: nomor urut,
        // penutup "dst", atau label berhuruf seperti "P-3" / "T-2".
        const POLA_PENANDA_SEL = /^(dst|\d{1,3}|\d{1,3}\.|[A-Za-z]{1,3}[-.]?\d{1,3})$/i;

        // Teks blangko yang menandai "baris terakhir" sebuah daftar
        // ("dan seterusnya....."). Baris baru tidak boleh menyalinnya.
        // Penutup "dst" TIDAK termasuk di sini — penutup itu dikelola
        // lewat `dstDi` (lihat materikanBarisTabel / salinBarisTabel).
        const POLA_SEL_FILLER = /^dan seterusnya/i;
        const tabelAutoState = new WeakMap(); // <table> -> bentuk pristin baris terakhir
        let tabelAutoSeq = 0;

        /** Teks sebuah sel tanpa penanda kursor & spasi tak-terlihat. */
        function teksSelTabel(td) {
            if (!td) return '';
            return (td.textContent || '').replace(/[\u200B\u00A0]/g, ' ').trim();
        }

        /** Label urut berikutnya: "3" -> "4", "11" -> "12", "P-3" -> "P-4", "3." -> "4.". */
        function naikkanLabel(teks) {
            const cocok = /^(\s*[^\d]{0,6}?)(\d{1,4})(\D{0,3})$/.exec(teks || '');
            if (!cocok) return null;
            const basis = parseInt(cocok[2], 10);
            if (isNaN(basis)) return null;
            const angka = String(basis + 1).padStart(cocok[2].length, '0');
            return cocok[1] + angka + cocok[3];
        }

        /**
         * Tabel ini tabel DAFTAR (boleh ditambah baris)?
         *
         * Syaratnya sengaja ketat supaya tabel tata letak tidak ikut:
         *   - punya <thead> berisi <th> (tabel daftar selalu berjudul kolom);
         *   - <tbody> berisi sedikitnya dua baris;
         *   - baris terakhirnya sedikitnya tiga kolom (tabel tata letak
         *     PSPP 22 hanya dua);
         *   - baris terakhir memuat isian, dan sel lainnya hanya penanda
         *     pendek ("1", "dst", "P-3") — bukan kalimat penjelas.
         *
         * Pengecualian: kolom yang isinya SAMA di semua baris (mis. kolom
         * "Keterangan" PSPP 5 yang selalu berbunyi "Lengkap/Tidak Lengkap*)")
         * adalah teks tetap blangko, bukan kalimat tata letak. Kolom seperti
         * itu tetap boleh, asal baris baru menyalin teks yang sama.
         */
        function bacaTabelDaftar(table) {
            if (!table || table.tagName !== 'TABLE') return null;
            if (!table.tHead || !table.tHead.querySelector('th')) return null;

            const tbody = table.tBodies && table.tBodies[0];
            if (!tbody || tbody.rows.length < 2) return null;

            const baris = tbody.rows[tbody.rows.length - 1];
            const sel = Array.prototype.slice.call(baris.cells);
            if (sel.length < 3) return null;

            /** Teks tetap per kolom: hanya terisi bila semua baris sama. */
            const tetap = [];
            for (let i = 0; i < sel.length; i++) {
                let sama = null;
                let konsisten = true;
                for (let r = 0; r < tbody.rows.length; r++) {
                    const td = tbody.rows[r].cells[i];
                    if (!td || td.matches(SEL_ISIAN_TABEL) || td.querySelector(SEL_ISIAN_TABEL)) {
                        konsisten = false;
                        break;
                    }
                    const teks = teksSelTabel(td);
                    if (!teks) {
                        konsisten = false;
                        break;
                    }
                    if (sama === null) sama = teks;
                    else if (sama !== teks) {
                        konsisten = false;
                        break;
                    }
                }
                tetap[i] = konsisten && sama ? sama : null;
            }

            let adaIsian = false;
            for (let i = 0; i < sel.length; i++) {
                const td = sel[i];
                if (td.matches(SEL_ISIAN_TABEL) || td.querySelector(SEL_ISIAN_TABEL)) {
                    adaIsian = true;
                    continue;
                }
                // Sel bukan isian: hanya boleh kosong, berisi penanda pendek,
                // teks tetap yang sama di seluruh baris, atau teks penutup
                // daftar ("dan seterusnya.....").
                const teks = teksSelTabel(td);
                if (teks && !POLA_PENANDA_SEL.test(teks) && !POLA_SEL_FILLER.test(teks) && tetap[i] !== teks) {
                    return null;
                }
            }
            if (!adaIsian) return null;

            // Sel mana yang memuat penutup "dst" (bila ada)?
            let dstDi = -1;
            for (let i = 0; i < sel.length; i++) {
                if (/^dst$/i.test(teksSelTabel(sel[i]))) {
                    dstDi = i;
                    break;
                }
            }

            return { baris: baris, dstDi: dstDi, pristin: baris.outerHTML, tetap: tetap };
        }

        /** Simpan bentuk asli baris terakhir setiap tabel daftar pada lembar. */
        function simpanPristinBarisTabel(container) {
            if (!container) return;
            container.querySelectorAll('table').forEach(table => {
                if (tabelAutoState.has(table)) return;
                const info = bacaTabelDaftar(table);
                if (!info) return;
                tabelAutoState.set(table, {
                    pristin: info.pristin,
                    dstDi: info.dstDi,
                    tetap: info.tetap || [],
                    induk: new Map() // baris terisi -> { salinan, dstAsli, filler }
                });
            });
        }

        /**
         * Teks di dalam sebuah sel yang berada DI LUAR area isian.
         *
         * Blangko non-PSPP (B.3 / B.3.1) memakai `<span data-field>` di dalam
         * `<td>`; bila petugas mengklik selnya (bukan isiannya), ketikan jatuh
         * ke `<td>` sebagai simpul teks biasa. Teks itulah yang dibaca di sini.
         */
        function teksLuarIsian(td) {
            if (!td) return '';
            let hasil = '';
            const penelusur = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
            let n;
            while ((n = penelusur.nextNode())) {
                const induk = n.parentElement;
                if (induk && induk.closest && induk.closest(SEL_ISIAN_TABEL)) continue;
                hasil += n.nodeValue || '';
            }
            return hasil.replace(/[\u200B\u00A0]/g, ' ').replace(/\s+/g, ' ').trim();
        }

        /**
         * Baris tabel ini masih kosong seluruhnya?
         *
         * Dianggap kosong bila semua isiannya kosong DAN sel-sel lainnya hanya
         * berisi penanda baris ("3", "3.", "dst", "P-3") atau teks tetap
         * blangko (kolom "Keterangan" PSPP 5). Ketikan yang jatuh di luar
         * isian (mis. di sel nomor) dihitung sebagai isi — tanpa ini baris
         * yang sudah diketik tampak kosong dan baris baru tidak pernah muncul.
         */
        function barisTabelKosong(baris, state) {
            if (!baris || !baris.querySelectorAll) return true;

            const isian = baris.querySelectorAll(SEL_ISIAN_TABEL);
            for (let i = 0; i < isian.length; i++) {
                if (teksSelTabel(isian[i])) return false;
            }

            const tetap = (state && state.tetap) || [];
            if (baris.cells) {
                for (let i = 0; i < baris.cells.length; i++) {
                    const teks = teksLuarIsian(baris.cells[i]);
                    if (!teks) continue;
                    if (POLA_PENANDA_SEL.test(teks)) continue;
                    if (POLA_SEL_FILLER.test(teks)) continue;
                    if (tetap[i] && tetap[i] === teksSelTabel(baris.cells[i])) continue;
                    return false;
                }
            }
            return true;
        }

        /**
         * Buang kata "dst" dari sebuah sel (mis. PSPP 21: "dst ………").
         * Simpul teksnya dipertahankan, hanya isinya yang diubah, supaya
         * isian di sebelahnya tidak berpindah tempat.
         */
        function lepasDstDiSel(td) {
            if (!td) return;
            const penelusur = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
            let n;
            while ((n = penelusur.nextNode())) {
                if (!/dst/i.test(n.nodeValue)) continue;
                // Ketikan petugas tidak boleh diusik: hanya simpul teks di
                // LUAR area isian yang memuat penutup "dst".
                const induk = n.parentElement;
                if (induk && induk.closest && induk.closest(SEL_ISIAN_TABEL)) continue;

                const sel = window.getSelection();
                const diSimpulIni = sel && sel.anchorNode === n;
                n.nodeValue = n.nodeValue.replace(/\s*dst\s*/i, '');

                if (diSimpulIni) {
                    // Kursor tadi berada di simpul "dst": pindahkan ke isian
                    // sel ini supaya ketikan berikutnya tidak tumpah lagi.
                    const isian = td.querySelector(SEL_ISIAN_TABEL);
                    try {
                        const rentang = document.createRange();
                        if (isian) {
                            rentang.selectNodeContents(isian);
                            rentang.collapse(false);
                        } else {
                            rentang.setStart(n, 0);
                            rentang.collapse(true);
                        }
                        sel.removeAllRanges();
                        sel.addRange(rentang);
                    } catch (_e) {
                        /* posisi kursor dibiarkan apa adanya */
                    }
                }
                return;
            }
        }

        /**
         * Sisa ketikan setelah penanda (mis. "dst") dikeluarkan dari sebuah
         * teks: "dstBUKTI" / "BUKTIdst" -> "BUKTI", dan ketikan yang menempel
         * di tengah kata penanda ("dTempelst") -> "Tempel". Teks lain yang
         * tidak memuat penanda mengembalikan string kosong, supaya nomor
         * urut biasa ("12") tidak pernah dianggap ketikan liar.
         */
        function sisaKetikanPenanda(teks, penanda) {
            const asli = (teks || '').trim();
            if (!asli) return '';

            const langsung = new RegExp('\\s*' + penanda + '\\s*', 'gi');
            if (langsung.test(asli)) {
                return asli.replace(langsung, ' ').replace(/\s+/g, ' ').trim();
            }

            // Ketikan menempel di tengah kata penanda: huruf pertama dan
            // sisanya terpisah ("d" + "Tempel" + "st").
            const tengah = new RegExp('^' + penanda[0] + '([\\s\\S]*)' + penanda.slice(1) + '$', 'i');
            const cocok = tengah.exec(asli);
            if (!cocok) return '';
            return cocok[1].replace(/\s+/g, ' ').trim();
        }

        /**
         * Ketikan yang menyelinap ke sel PENANDA dipindahkan ke isian baris.
         *
         * Sel penanda hanya boleh berisi "dst" (atau nomor urut). Bila
         * petugas mengklik tepat di dalam kata "dst" lalu mengetik (atau
         * menempel), hasilnya "dstBUKTI" (PSPP 21) atau "BUKTIdst" (kolom
         * nomor PSPP 14/24/25) — barisnya jadi tampak kosong karena isian
         * resminya belum tersentuh, sehingga baris baru tidak pernah muncul.
         * Di sini sisanya dipindah ke isian, lalu sel penanda dipulihkan
         * menjadi "dst".
         */
        function rapikanKetikanDiPenanda(baris, state) {
            if (!baris || !state || !(state.dstDi >= 0) || !baris.cells) return false;
            const td = baris.cells[state.dstDi];
            if (!td) return false;

            const penelusur = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
            let n;
            let simpul = null;
            let sisa = '';
            while ((n = penelusur.nextNode())) {
                const induk = n.parentElement;
                // Teks di dalam area isian adalah ketikan yang sah.
                if (induk && induk.closest && induk.closest(SEL_ISIAN_TABEL)) continue;
                const isi = (n.nodeValue || '').trim();
                if (!isi || /^dst$/i.test(isi)) continue;
                const buangan = sisaKetikanPenanda(isi, 'dst');
                if (!buangan) continue;
                simpul = n;
                sisa = buangan;
                break;
            }
            if (!simpul) return false;

            // "dst" di kolom nomor tidak punya isian sendiri: pakai isian
            // pertama baris itu. "dst" di sel isian (PSPP 21) memakai isian
            // di sel yang sama.
            const isian =
                state.dstDi > 0
                    ? td.querySelector(SEL_ISIAN_TABEL)
                    : baris.querySelector(SEL_ISIAN_TABEL);
            if (!isian) return false;

            const sel = window.getSelection();
            const kursorDiSel = !!(sel && sel.anchorNode && td.contains(sel.anchorNode));

            const isiLama = (isian.textContent || '').replace(/\s+/g, ' ').trim();
            isian.textContent = isiLama ? isiLama + ' ' + sisa : sisa;
            simpul.nodeValue = 'dst';

            if (kursorDiSel) {
                try {
                    const rentang = document.createRange();
                    rentang.selectNodeContents(isian);
                    rentang.collapse(false);
                    sel.removeAllRanges();
                    sel.addRange(rentang);
                } catch (_e) {
                    /* posisi kursor dibiarkan apa adanya */
                }
            }
            return true;
        }

        /**
         * "Materialkan" baris penutup: penutup "dst" diganti nomor urut
         * berikutnya, supaya baris yang diisi petugas menjadi baris bernomor
         * seperti baris-baris di atasnya.
         *
         * Mengembalikan daftar sel yang teks penutupnya ("dan seterusnya.....")
         * dikosongkan, supaya bisa dipulihkan saat baris dikosongkan lagi.
         */
        function materikanBarisTabel(baris, state) {
            if (!baris || !baris.cells || !baris.cells.length) return [];

            if (state.dstDi === 0) {
                // "dst" di kolom nomor (PSPP 14/24/25): ganti nomor urut.
                let nomor = 1;
                const rows = baris.parentNode.rows;
                for (let i = 0; i < rows.length; i++) {
                    if (rows[i] === baris) break;
                    if (/^\d+$/.test(teksSelTabel(rows[i].cells[0]))) nomor++;
                }
                baris.cells[0].textContent = String(nomor);
                return [];
            }

            if (state.dstDi > 0) lepasDstDiSel(baris.cells[state.dstDi]);

            // Teks penutup daftar ("dan seterusnya.....") dilepas: baris ini
            // sudah terisi, jadi bukan lagi baris penutup.
            const dilepas = [];
            const tetap = state.tetap || [];
            for (let i = 0; i < baris.cells.length; i++) {
                const td = baris.cells[i];
                if (td.matches(SEL_ISIAN_TABEL) || td.querySelector(SEL_ISIAN_TABEL)) continue;
                const teks = teksSelTabel(td);
                if (!teks || !POLA_SEL_FILLER.test(teks)) continue;
                if (tetap[i] === teks) continue;
                dilepas.push({ index: i, teks: teks });
                td.textContent = '';
            }
            return dilepas;
        }

        /**
         * Buat satu baris baru dari bentuk pristin dan sisipkan paling bawah.
         * Nomor urut dilanjutkan dari baris terakhir yang sedang diisi.
         */
        function salinBarisTabel(table, state, barisTerakhir) {
            const tampung = document.createElement('tbody');
            tampung.innerHTML = state.pristin;
            const salinan = tampung.firstElementChild;
            if (!salinan || !salinan.cells) return null;

            // Isian baris baru adalah isian bebas, bukan duplikat field arsip.
            salinan.querySelectorAll(SEL_ISIAN_TABEL).forEach(k => {
                k.innerHTML = '';
                k.removeAttribute('data-field');
                k.removeAttribute('data-kosong');
                k.removeAttribute('data-pspp-bound');
                k.removeAttribute('tabindex');
            });

            // Nomor urut baris baru (kecuali penutup "dst" yang memang tetap).
            if (state.dstDi !== 0) {
                const berikut = naikkanLabel(teksSelTabel(barisTerakhir.cells[0]));
                if (berikut !== null) salinan.cells[0].textContent = berikut;
            }

            // Sel berisi teks penutup ("dan seterusnya.....") dikosongkan pada
            // baris baru: penutup hanya berlaku untuk baris terakhir blangko.
            // Kolom berteks tetap (mis. "Lengkap/Tidak Lengkap*)") dibiarkan.
            const tetap = state.tetap || [];
            if (salinan.cells) {
                for (let i = 0; i < salinan.cells.length; i++) {
                    const td = salinan.cells[i];
                    if (td.matches(SEL_ISIAN_TABEL) || td.querySelector(SEL_ISIAN_TABEL)) continue;
                    const teks = teksSelTabel(td);
                    if (!teks || !POLA_SEL_FILLER.test(teks)) continue;
                    if (tetap[i] === teks) continue;
                    td.textContent = '';
                }
            }

            const tbody = table.tBodies[0];
            if (!tbody) return null;
            tbody.appendChild(salinan);
            salinan.setAttribute('data-tabel-auto', 'tabel-' + (++tabelAutoSeq));
            tambahTombolHapusBaris(salinan);
            return salinan;
        }

        /**
         * Tarik kembali baris tambahan bila isian baris induknya dikosongkan,
         * dan pulihkan penutup "dst" — blangko kembali seperti semula.
         */
        function batalkanBarisTabel(table, state, baris) {
            const entri = state.induk.get(baris);
            if (!entri) return false;
            if (!barisTabelKosong(baris, state)) return false;

            const tbody = table.tBodies[0];
            const salinan = entri.salinan;
            // Hanya ditarik bila baris tambahannya masih yang paling bawah.
            if (!tbody || !salinan || !salinan.parentNode) return false;
            if (tbody.rows[tbody.rows.length - 1] !== salinan) return false;
            if (!barisTabelKosong(salinan, state)) return false;

            tbody.removeChild(salinan);

            // Pulihkan penutup "dst" persis seperti blangko aslinya.
            if (state.dstDi === 0 && entri.dstAsli) {
                baris.cells[0].textContent = entri.dstAsli;
            } else if (state.dstDi > 0) {
                const td = baris.cells[state.dstDi];
                if (td && !/dst/i.test(td.textContent || '')) {
                    td.insertBefore(document.createTextNode('dst'), td.firstChild);
                }
            }

            // Pulihkan teks penutup daftar ("dan seterusnya.....").
            (entri.fillerAsli || []).forEach(({ index, teks }) => {
                const td = baris.cells[index];
                if (td && !teksSelTabel(td)) td.textContent = teks;
            });

            state.induk.delete(baris);
            return true;
        }

        function attachTabelAutoBehavior(container) {
            if (!container || container.dataset.tabelAutoBound === '1') return;
            container.dataset.tabelAutoBound = '1';

            /**
             * Klik pada sel NOMOR baris terakhir (mis. "3." pada B.3/B.3.1)
             * atau pada sel ber-penanda "dst" dipindahkan ke isian baris itu.
             *
             * Tanpa ini ketikan jatuh ke dalam `<td>` sebagai teks liar: isian
             * resmi tetap kosong sehingga baris baru tidak pernah muncul, dan
             * nomor baris ikut berubah ("3.Ketikan").
             *
             * Kolom isi biasa (mis. "Jumlah" pada B.3) TIDAK dialihkan —
             * petugas memang boleh mengetik di sana.
             */
            container.addEventListener('mousedown', (event) => {
                if (event.button !== 0) return;
                if (event.target.closest && event.target.closest(SEL_ISIAN_TABEL)) return;

                const td = event.target.closest ? event.target.closest('td, th') : null;
                if (!td) return;

                const table = td.closest('table');
                if (!table || !container.contains(table)) return;
                if (!tabelAutoState.has(table)) return;

                const baris = td.parentElement;
                if (!baris || baris.tagName !== 'TR') return;
                // Hanya baris TERAKHIR yang perlu dibantu: baris di atasnya
                // memang sudah berisi dan tidak menambah baris baru.
                const tbody = table.tBodies[0];
                if (!tbody || tbody.rows[tbody.rows.length - 1] !== baris) return;

                const kolomNomor = td.cellIndex === 0;
                const adaDst = /dst/i.test(td.textContent || '');
                if (!kolomNomor && !adaDst) return;

                const isian = td.querySelector(SEL_ISIAN_TABEL) ||
                    baris.querySelector(SEL_ISIAN_TABEL);
                if (!isian) return;

                event.preventDefault();
                pasangKursorDiIsian(isian, { x: event.clientX, diAkhir: false });
            });

            /**
             * Kursor yang jatuh DI DALAM kata penutup "dst" (mis. sel
             * "dst ………" pada PSPP 21) dipindahkan ke isian sel itu lebih
             * dulu. Tanpa ini ketikan menyisip ke tengah kata ("dBUKTIst")
             * sehingga penutup "dst" tidak lagi dikenali.
             *
             * Ketikan tidak dicegat: hanya posisi kursor yang dibetulkan,
             * lalu `input` di bawah yang menangani baris barunya.
             */
            container.addEventListener('keydown', (event) => {
                if (event.ctrlKey || event.metaKey || event.altKey) return;
                const kunci = event.key;
                if (typeof kunci !== 'string' || kunci.length !== 1) return;

                const sel = window.getSelection();
                if (!sel || !sel.rangeCount || !sel.isCollapsed) return;

                const simpul = sel.anchorNode;
                if (!simpul || simpul.nodeType !== 3) return;
                if (!/dst/i.test(simpul.nodeValue)) return;

                const td = simpul.parentElement && simpul.parentElement.closest
                    ? simpul.parentElement.closest('td, th')
                    : null;
                if (!td) return;

                const table = td.closest('table');
                if (!table || !container.contains(table)) return;
                if (!tabelAutoState.has(table)) return;

                const cocok = /dst/i.exec(simpul.nodeValue);
                // Hanya kursor yang benar-benar berada DI DALAM kata "dst"
                // (mis. "d|st") yang dipindahkan. Kursor sebelum/sesudah kata
                // dibiarkan: ketikan masuk biasa, lalu "dst" dilepas saat
                // barisnya dimaterialkan.
                if (!cocok) return;
                if (sel.anchorOffset <= cocok.index) return;
                if (sel.anchorOffset >= cocok.index + 3) return;

                const isian = td.querySelector(SEL_ISIAN_TABEL);
                const rentang = document.createRange();
                if (isian) {
                    rentang.selectNodeContents(isian);
                    rentang.collapse(true);
                } else {
                    rentang.setStart(simpul, cocok.index);
                    rentang.collapse(true);
                }
                sel.removeAllRanges();
                sel.addRange(rentang);
            });

            container.addEventListener('input', () => {
                const sel = window.getSelection();
                if (!sel || !sel.anchorNode) return;

                let simpul = sel.anchorNode;
                if (simpul.nodeType === 3) simpul = simpul.parentElement;
                if (!simpul || !simpul.closest) return;

                const td = simpul.closest('td, th');
                if (!td) return;

                const table = td.closest('table');
                if (!table || !container.contains(table)) return;

                const state = tabelAutoState.get(table);
                if (!state) return;

                const tbody = table.tBodies[0];
                if (!tbody || !tbody.rows.length) return;

                const baris = td.parentElement;
                if (!baris || baris.tagName !== 'TR') return;

                // 0. Ketikan yang menyelinap ke sel penanda ("dst") dipindah
                //    ke isian baris lebih dulu, supaya barisnya dikenali
                //    sebagai terisi dan baris baru tetap muncul.
                if (state.dstDi >= 0 && baris.cells && baris.cells[state.dstDi] === td) {
                    rapikanKetikanDiPenanda(baris, state);
                }

                // 1. Baris induk dikosongkan lagi: tarik baris tambahannya.
                if (state.induk.has(baris)) {
                    batalkanBarisTabel(table, state, baris);
                    return;
                }

                // 2. Hanya baris TERAKHIR yang menambah baris baru.
                if (baris !== tbody.rows[tbody.rows.length - 1]) return;
                if (barisTabelKosong(baris, state)) return;

                // 3. Baris terakhir terisi: materialkan lalu tambah baris.
                const dstAsli = state.dstDi === 0 ? teksSelTabel(baris.cells[0]) : '';
                const fillerAsli = materikanBarisTabel(baris, state);

                const salinan = salinBarisTabel(table, state, baris);
                if (!salinan) return;
                state.induk.set(baris, {
                    salinan: salinan,
                    dstAsli: dstAsli,
                    fillerAsli: fillerAsli
                });
            });
        }

        /* =================================================================
           HAPUS BARIS PADA TABEL ISIAN FORMULIR
           -----------------------------------------------------------------
           Tombol "×" muncul di pojok kanan atas setiap baris tabel yang
           memakai judul kolom (thead), misalnya tabel "Bentuk Dokumen" pada
           B.3/B.3.1 dan tabel daftar pada blangko PSPP. Tabel tata letak
           (blok tanda tangan, identitas) sengaja tidak diberi tombol.

           Tombol ini HANYA alat bantu saat mengisi: tidak ikut tersimpan ke
           snapshot arsip maupun tercetak di PDF (lihat
           `getCurrentDirectWorkspaceSnapshotHTML` dan
           `generateOfficialPrintHTML`). Teks tombol memakai ::before supaya
           tidak ikut terhitung sebagai isian sel oleh logika baris otomatis.
           ================================================================= */
        const KELAS_TOMBOL_HAPUS_BARIS = 'hapus-baris-tabel';

        function tambahTombolHapusBaris(baris) {
            if (!baris || baris.tagName !== 'TR' || !baris.cells || !baris.cells.length) return;
            const td = baris.cells[baris.cells.length - 1];
            if (!td || td.querySelector('.' + KELAS_TOMBOL_HAPUS_BARIS)) return;
            const tombol = document.createElement('button');
            tombol.type = 'button';
            tombol.className = KELAS_TOMBOL_HAPUS_BARIS + ' no-print';
            tombol.contentEditable = 'false';
            tombol.setAttribute('title', 'Hapus baris ini');
            tombol.setAttribute('aria-label', 'Hapus baris ini');
            tombol.dataset.hapusBaris = '1';
            // Handler langsung: hapus pada mousedown (dengan preventDefault)
            // supaya editor contenteditable tidak merebut fokus/kursor.
            let sedangHapus = false;
            tombol.addEventListener('mousedown', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                if (sedangHapus) return;
                sedangHapus = true;
                setTimeout(function () { sedangHapus = false; }, 0);
                const b = tombol.closest('tr');
                const t = tombol.closest('table');
                if (b && t) hapusBarisTabel(t, b);
            });
            tombol.addEventListener('click', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                if (sedangHapus) return;
                const b = tombol.closest('tr');
                const t = tombol.closest('table');
                if (b && t) hapusBarisTabel(t, b);
            });
            td.appendChild(tombol);
            td.style.position = 'relative';
        }

        function adalahBarisPenutup(baris, state) {
            if (!baris) return false;
            if (state && state.dstDi >= 0) {
                const td = baris.cells[state.dstDi];
                return !!td && /dst/i.test(td.textContent || '');
            }
            return /dan seterusnya/i.test(baris.textContent || '');
        }

        /** Kembalikan baris penutup "dst" agar baris otomatis tetap bekerja. */
        function kembalikanBarisPenutup(table, state) {
            const tbody = table.tBodies && table.tBodies[0];
            if (!tbody || !state || !state.pristin) return;
            const tampung = document.createElement('tbody');
            tampung.innerHTML = state.pristin;
            const penutup = tampung.firstElementChild;
            if (!penutup) return;
            penutup.querySelectorAll(SEL_ISIAN_TABEL).forEach(k => {
                k.innerHTML = '';
                k.removeAttribute('data-field');
                k.removeAttribute('data-kosong');
                k.removeAttribute('data-pspp-bound');
                k.removeAttribute('tabindex');
            });
            tbody.appendChild(penutup);
            tambahTombolHapusBaris(penutup);
        }

        function hapusBarisTabel(table, baris) {
            const tbody = table.tBodies && table.tBodies[0];
            if (!tbody || !baris || baris.parentNode !== tbody) return;
            if (tbody.rows.length <= 1) {
                showToast('Minimal satu baris harus tetap ada.');
                return;
            }
            const state = tabelAutoState.get(table);
            const autoDihapus = baris.hasAttribute('data-tabel-auto');
            tbody.removeChild(baris);

            if (state) {
                Array.from(state.induk.keys()).forEach(induk => {
                    const entri = state.induk.get(induk);
                    if (!induk.isConnected || !entri || !entri.salinan || !entri.salinan.isConnected) {
                        state.induk.delete(induk);
                    }
                });
                if (autoDihapus && !adalahBarisPenutup(tbody.rows[tbody.rows.length - 1], state)) {
                    kembalikanBarisPenutup(table, state);
                }
            }
            showToast('Baris tabel dihapus.');
        }

        function pasangTombolHapusBaris(container) {
            if (!container) return;
            container.querySelectorAll('table').forEach(table => {
                if (!table.tHead || !table.tHead.querySelector('th')) return;
                const tbody = table.tBodies && table.tBodies[0];
                if (!tbody || !tbody.rows.length) return;
                Array.from(tbody.rows).forEach(tambahTombolHapusBaris);
            });
        }

        function attachHapusBarisBehavior(container) {
            if (!container || container.dataset.hapusBarisBound === '1') return;
            container.dataset.hapusBarisBound = '1';
            container.addEventListener('click', (event) => {
                const tombol = event.target.closest
                    ? event.target.closest('.' + KELAS_TOMBOL_HAPUS_BARIS)
                    : null;
                if (!tombol || !container.contains(tombol)) return;
                event.preventDefault();
                event.stopPropagation();
                const baris = tombol.closest('tr');
                const table = tombol.closest('table');
                if (baris && table) hapusBarisTabel(table, baris);
            });
        }

        /** Buang tombol bantu sebelum HTML disimpan atau dicetak. */
        function hapusTombolHapusDariHTML(html) {
            if (!html || html.indexOf(KELAS_TOMBOL_HAPUS_BARIS) === -1) return html;
            const wadah = document.createElement('div');
            wadah.innerHTML = html;
            wadah.querySelectorAll('.' + KELAS_TOMBOL_HAPUS_BARIS).forEach(el => el.remove());
            return wadah.innerHTML;
        }

        /* Sembunyikan tombol hapus juga pada saat mencetak halaman langsung
           (window.print()), sebagai cadangan bila CSS @media print tidak
           sempat diterapkan. */
        if (!window.__hapusBarisPrintBound) {
            window.__hapusBarisPrintBound = true;
            window.addEventListener('beforeprint', function () {
                document.querySelectorAll('.' + KELAS_TOMBOL_HAPUS_BARIS).forEach(function (el) {
                    el.dataset.hapusSembunyi = '1';
                    el.style.display = 'none';
                });
            });
            window.addEventListener('afterprint', function () {
                document.querySelectorAll('.' + KELAS_TOMBOL_HAPUS_BARIS).forEach(function (el) {
                    if (el.dataset.hapusSembunyi === '1') {
                        el.style.display = '';
                        delete el.dataset.hapusSembunyi;
                    }
                });
            });
        }

        /**
         * Hapus kata "SIMULASI" dari lembar yang SUDAH tersimpan.
         *
         * Blangko resmi Bawaslu tidak memakai kata itu. Snapshot lama bisa
         * masih memuatnya, jadi kata itu dibuang saat lembar ditampilkan
         * atau dicetak — data arsip di database tidak diubah.
         */
        function bersihkanKataSimulasi(html) {
            if (typeof html !== 'string' || html.indexOf('SIMULASI') === -1) return html;
            return html
                .replace(/<div[^>]*>\s*SIMULASI\s*<\/div>/gi, '')
                .replace(/\s*SIMULASI\s*/g, ' ');
        }

        // GENERATOR DOKUMEN RESMI F4 (100% SAMA PERSIS DENGAN FILE ASLI & TANPA AWALAN TITIK-TITIK PADA ISIAN)
        function generateOfficialDocumentHTML(model, d) {
            const marginStyle = getTemplateMarginStyle(model, d);

            // 0a. Sudah pernah disimpan: pakai snapshot apa adanya supaya
            //     ketikan manual petugas tidak hilang.
            if (d && d.directSheetHTML) {
                return bersihkanKataSimulasi(d.directSheetHTML);
            }

            // 0b. Blangko PSPP (sengketa): markup & CSS asli dari berkas Bawaslu.
            //     Dicetak di kertas F4 seperti dokumen lain — isinya diperbesar
            //     seragam, lihat renderPsppDocument.
            if (isPsppModel(model)) {
                return renderPsppDocument(model, d);
            }

            // 1. Jika sudah ada hasil ketikan langsung di wadah F4

            // 2. Jika menggunakan file .docx yang diunggah/ditempelkan (mempertahankan gambar & tabel asli 100%)
            const uploadedTpl = appState.replacedForms[model] || appState.customTemplates.find(t => t.code === model);
            if (uploadedTpl && uploadedTpl.htmlContent) {
                return `
                    <div class="f4-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 — Sesuai Template File (${uploadedTpl.fileName || model})</span>
                        <div style="font-family: Arial, Helvetica, sans-serif; font-size: 12pt; line-height: 1.45; color:#000;">
                            ${uploadedTpl.htmlContent}
                        </div>
                    </div>
                `;
            }

            if (model === 'B1') {
                // Isian bertitik: titik-titik hanya tampil selama kosong (lihat CSS
                // .b1-dot-field), sehingga mengetik langsung menimpanya dan
                // menghapus isi akan memunculkan titik kembali.
                const dot = (key, extraClass = '', fallback = '') => {
                    const value = d?.[key] ?? fallback;
                    return `<span data-field="${key}" class="b1-dot-field ${extraClass}">${escapeHtmlText(value)}</span>`;
                };
                const subRow = (letter, label, key) => `
                    <div class="b1-sub">
                        <div class="b1-letter">${letter}</div>
                        <div class="b1-label">${label}</div>
                        <div class="b1-colon">:</div>
                        ${dot(key)}
                    </div>`;
                const saksiGroup = (num, prefix) => `
                    <div class="b1-saksi-group">
                        <div class="b1-saksi-row">
                            <div class="b1-saksi-num">${num}.</div>
                            <div class="b1-saksi-label">Nama</div>
                            <div class="b1-colon">:</div>
                            ${dot(`${prefix}_nama`, 'b1-saksi-dots')}
                        </div>
                        <div class="b1-saksi-row">
                            <div class="b1-saksi-num"></div>
                            <div class="b1-saksi-label">Alamat</div>
                            <div class="b1-colon">:</div>
                            ${dot(`${prefix}_alamat`, 'b1-saksi-dots')}
                        </div>
                        <div class="b1-saksi-row">
                            <div class="b1-saksi-num"></div>
                            <div class="b1-saksi-label">No.Telp/Hp</div>
                            <div class="b1-colon">:</div>
                            ${dot(`${prefix}_hp`, 'b1-saksi-dots')}
                        </div>
                    </div>`;

                return `
                    <!-- KERTAS F4 HALAMAN 1 -->
                    <div class="f4-sheet b1-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 — Halaman 1</span>

                        <div class="b1-header">
                            <div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>
                            <div class="b1-model-box">FORMULIR MODEL B.1</div>
                        </div>

                        <div class="b1-title">
                            <div>FORMULIR LAPORAN</div>
                            <div style="margin-top:3px;">Nomor :${dot('nomor')}*</div>
                        </div>

                        <div class="b1-section">
                            <div class="b1-row">
                                <div class="b1-num">1.</div>
                                <div>Identitas Pelapor</div>
                            </div>
                            ${subRow('a.', 'Nama', 'pelapor_nama')}
                            ${subRow('b.', 'Tempat/Tgl Lahir', 'pelapor_ttl')}
                            ${subRow('c.', 'Jenis Kelamin', 'pelapor_jk')}
                            ${subRow('d.', 'Pekerjaan', 'pelapor_pekerjaan')}
                            ${subRow('e.', 'Kewarganegaraan', 'pelapor_wni')}
                            ${subRow('f.', 'Alamat', 'pelapor_alamat')}
                            ${subRow('g.', 'No.Telp/HP', 'pelapor_hp')}
                            ${subRow('h.', 'E-Mail**', 'pelapor_email')}
                        </div>

                        <div class="b1-section">
                            <div class="b1-row">
                                <div class="b1-num">2.</div>
                                <div>Identitas Terlapor</div>
                            </div>
                            ${subRow('a.', 'Nama', 'terlapor_nama')}
                            ${subRow('b.', 'Alamat', 'terlapor_alamat')}
                            ${subRow('c.', 'No. Telp/HP***', 'terlapor_hp')}
                        </div>

                        <div class="b1-section">
                            <div class="b1-row" style="margin-bottom:3px;">
                                <div class="b1-num">3.</div>
                                <div>Peristiwa yang dilaporkan:</div>
                            </div>
                            ${subRow('a.', 'Peristiwa', 'peristiwa_nama')}
                            ${subRow('b.', 'Tempat Kejadian', 'peristiwa_tempat')}
                            ${subRow('c.', 'Hari dan Tanggal Kejadian', 'peristiwa_tgl_kejadian')}
                            ${subRow('g.', 'Hari dan Tanggal diketahui', 'peristiwa_tgl_diketahui')}
                        </div>

                        <div class="b1-section">
                            <div class="b1-row" style="margin-bottom:5px;">
                                <div class="b1-num">4.</div>
                                <div>Saksi-saksi.***</div>
                            </div>
                            ${saksiGroup(1, 'saksi1')}
                            ${saksiGroup(2, 'saksi2')}
                            ${saksiGroup(3, 'saksi3')}
                        </div>

                        <div class="b1-section" style="margin-bottom:0;">
                            <div class="b1-row" style="margin-bottom:4px;">
                                <div class="b1-num">5.</div>
                                <div style="width:150px; flex-shrink:0;">Bukti-Bukti</div>
                                <div>:</div>
                            </div>
                            <div class="b1-sub" style="margin-right:0;">
                                <div class="b1-letter">a.</div>
                                ${dot('bukti_a', 'b1-bukti-dots')}
                            </div>
                            <div class="b1-sub" style="margin-right:0;">
                                <div class="b1-letter">b.</div>
                                ${dot('bukti_b', 'b1-bukti-dots')}
                            </div>
                        </div>
                    </div>

                    <!-- KERTAS F4 HALAMAN 2 -->
                    <div class="f4-sheet b1-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 — Halaman 2</span>

                        <div class="b1-sub" style="margin-left:0; margin-bottom:10px;">
                            <div class="b1-letter">c.</div>
                            <div>dst</div>
                        </div>

                        <div class="b1-section">
                            <div class="b1-row" style="margin-bottom:3px;">
                                <div class="b1-num">6.</div>
                                <div>Uraian singkat kejadian:</div>
                            </div>
                            <div class="b1-uraian">
                                <div>(diuraikan secara kronologis peristiwa apa yang dianggap sebagai dugaan</div>
                                <div>pelanggaran pemilu, di mana, kapan, dan bagaimana peristiwa tersebut</div>
                                <div>terjadi)</div>
                            </div>
                            <div class="b1-uraian" data-field="uraian" style="min-height:130px; text-align:justify;">${escapeHtmlText(d?.uraian || '')}</div>
                        </div>

                        <div class="b1-dilaporkan">
                            <div class="b1-row">
                                <div style="width:170px; flex-shrink:0;">Dilaporkan di</div>
                                <div class="b1-colon">:</div>
                                ${dot('dilaporkan_di', '', 'Kota Pasuruan')}
                            </div>
                            <div class="b1-row">
                                <div style="width:170px; flex-shrink:0;">Hari dan Tanggal</div>
                                <div class="b1-colon">:</div>
                                <span data-field="tanggal" class="b1-dot-field">${escapeHtmlText(d?.dilaporkan_tgl || '')}</span>
                            </div>
                            <div class="b1-row">
                                <div style="width:170px; flex-shrink:0;">Pukul</div>
                                <div class="b1-colon">:</div>
                                ${dot('dilaporkan_pukul', '', '')}
                            </div>
                        </div>

                        <div class="b1-pernyataan">
                            <div>Saya menyatakan bahwa isi laporan ini adalah yang sebenar-benarnya dan saya bersedia</div>
                            <div>mempertanggungjawabkannya di hadapan hukum.</div>
                        </div>

                        <div class="b1-signature">
                            <div class="b1-sig-left">
                                <div class="b1-sig-title-left">Penerima Laporan</div>
                                <div class="b1-dot-field" data-field="penerima" style="margin-left:2px; text-align:center;">${escapeHtmlText(d?.ttd_penerima || '')}</div>
                            </div>
                            <div class="b1-sig-right">
                                <div class="b1-sig-title-right">Pelapor</div>
                                <div class="b1-dot-field" data-field="pelapor_ttd" style="text-align:center;">${escapeHtmlText(d?.ttd_pelapor || d?.pelapor_nama || '')}</div>
                            </div>
                        </div>

                        <div class="b1-keterangan">
                            <div>Keterangan:</div>
                            <div class="b1-ket-row">
                                <div class="b1-ket-star">*</div>
                                <div>diberi nomor penyampaian laporan</div>
                            </div>
                            <div class="b1-ket-row">
                                <div class="b1-ket-star">**</div>
                                <div>
                                    <div>jika alamat tempat tinggal Terlapor tidak lengkap/tidak diketahui, cukup</div>
                                    <div>disebutkan dusun/desa/kelurahan</div>
                                </div>
                            </div>
                            <div class="b1-ket-row">
                                <div class="b1-ket-star">***</div>
                                <div>tidak wajib diisi</div>
                            </div>
                        </div>
                    </div>
                `;
            } else if (model === 'B3' || model === 'B3_1') {
                const docTitle = model === 'B3' ? 'TANDA BUKTI PENYAMPAIAN LAPORAN' : 'TANDA BUKTI PERBAIKAN LAPORAN';
                const pemiluText = model === 'B3'
                    ? 'Terkait dengan Laporan dugaan pelanggaran Pemilu DPR/DPD/DPRD Provinsi/DPRD Kabupaten/Kota atau Pemilu Presiden dan Wakil Presiden.**'
                    : 'Terkait dengan Laporan dugaan pelanggaran Pemilu DPR/ DPD/ DPRD Provinsi/ DPRD Kabupaten/ Kota atau Pemilu Presiden dan Wakil Presiden.**';
                return `
                    <div class="f4-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 — Halaman 1</span>
                        <div class="b1-header">
                            <div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>
                            <div style="font-weight:bold; font-size:10.5pt; border:1px solid #000; padding:2px 10px;">FORMULIR MODEL B.3</div>
                        </div>
                        <div style="text-align:center; margin-bottom:14px;">
                            <div style="font-weight:bold; font-size:12pt;">${docTitle}</div>
                            <div style="font-weight:bold; font-size:12pt; margin-top:2px;">
                                NOMOR: <span data-field="nomor" class="doc-clean-field">${d?.nomor || ''}</span>*
                            </div>
                        </div>
                        <table style="width:100%; border:none; margin-bottom:14px; line-height:1.55; font-size:12pt;">
                            <tr><td colspan="3" style="padding-bottom:2px;">Telah diterima dari</td></tr>
                            <tr><td style="width:195px;">Nama</td><td style="width:14px; text-align:center;">:</td><td><span data-field="pelapor" class="doc-clean-row-field">${d?.nama || d?.pelapor_nama || ''}</span></td></tr>
                            <tr><td>Tempat Tanggal Lahir</td><td style="text-align:center;">:</td><td><span data-field="ttl" class="doc-clean-row-field">${d?.ttl || ''}</span></td></tr>
                            <tr><td>Alamat</td><td style="text-align:center;">:</td><td><span data-field="alamat" class="doc-clean-row-field">${d?.alamat || ''}</span></td></tr>
                            <tr><td>No.Telp/HP</td><td style="text-align:center;">:</td><td><span data-field="hp" class="doc-clean-row-field">${d?.hp || ''}</span></td></tr>
                            <tr><td>Hari dan Tanggal</td><td style="text-align:center;">:</td><td><span data-field="tanggal" class="doc-clean-row-field">${d?.haritgl || d?.tanggal || ''}</span></td></tr>
                            <tr><td>Waktu</td><td style="text-align:center;">:</td><td><span data-field="waktu" class="doc-clean-row-field">${d?.waktu || ''}</span></td></tr>
                        </table>
                        <div style="margin-bottom:6px;">Dokumen:</div>
                        <table class="doc-table" style="margin-bottom:14px; font-size:12pt;">
                            <thead><tr style="text-align:center; font-weight:normal;"><th style="width:45px;">No.</th><th>Bentuk Dokumen</th><th style="width:140px;">Jumlah</th></tr></thead>
                            <tbody>
                                <tr><td style="text-align:center; height:24px;">1.</td><td><span data-field="dok1">${d?.dok1_bentuk || 'Formulir Laporan Model B.1'}</span></td><td style="text-align:center;"><span data-field="dok1_jml">${d?.dok1_jml || '1 Rangkap'}</span></td></tr>
                                <tr><td style="text-align:center; height:24px;">2.</td><td><span data-field="bukti_a">${d?.dok2_bentuk || ''}</span></td><td style="text-align:center;"><span data-field="dok2_jml">${d?.dok2_jml || ''}</span></td></tr>
                                <tr><td style="text-align:center; height:24px;">3.</td><td><span data-field="bukti_b">${d?.dok3_bentuk || ''}</span></td><td style="text-align:center;"><span data-field="dok3_jml">${d?.dok3_jml || ''}</span></td></tr>
                            </tbody>
                        </table>
                        <p style="margin-bottom:18px; text-align:justify;">${pemiluText}</p>
                        <div style="text-align:right; margin-bottom:8px;"><span data-field="tempat_tgl_ttd" class="doc-clean-field">${d?.tempat_tgl_ttd || ''}</span>***</div>
                        <div style="margin-bottom:4px;">Diterima oleh,</div>
                        <table style="width:100%; border:none; text-align:center; margin-top:4px; font-size:12pt;">
                            <tr>
                                <td style="width:50%; vertical-align:bottom;">
                                    <div class="stamp-slot" data-stamp-slot="penerima" style="height:48px; display:flex; align-items:center; justify-content:center;"></div>
                                    <div data-field="penerima" style="font-weight:bold;">${escapeHtmlText(d?.ttd_penerima || '')}</div>
                                    <div>Penerima Laporan</div>
                                </td>
                                <td style="width:50%; vertical-align:bottom;">
                                    <div style="height:48px;"></div>
                                    <div data-field="pelapor_ttd" style="font-weight:bold;">${d?.ttd_pelapor || d?.pelapor_nama || 'Nama'}</div>
                                    <div>Pelapor</div>
                                </td>
                            </tr>
                        </table>
                        <div style="margin-top:20px; font-size:11pt; line-height:1.45;">
                            <div>Keterangan:</div>
                            <div>* &nbsp;diberi nomor penyampaian laporan</div>
                            <div>** &nbsp;&nbsp;diisi sesuai dengan jenis pemilunya</div>
                            <div>** &nbsp;diisi tempat, tanggal, bulan dan tahun</div>
                        </div>
                    </div>
                `;
            } else if (model === 'B4') {
                return `
                    <div class="f4-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 — Halaman 1</span>
                        <div class="b1-header">
                            <div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>
                            <div class="b1-model-box">FORMULIR MODEL B.4</div>
                        </div>
                        <div style="margin-bottom:16px;"><span>Hal: Pencabutan Laporan</span></div>
                        <div style="margin-bottom:20px; line-height:1.5;">
                            <div>Kepada Yth.</div>
                            <div>Ketua Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Bawaslu</div>
                            <div>Kabupaten/Kota/Panwaslu Kecamatan/Panwaslu LN*</div>
                            <div>di -</div>
                            <div style="padding-left:16px;"><span data-field="di_tempat" class="doc-clean-field">${d?.di_tempat || ''}</span></div>
                        </div>
                        <p style="text-align:justify; line-height:1.75; margin-bottom:16px;">
                            Sehubungan dengan laporan yang telah saya sampaikan pada hari <span data-field="hari_lapor" class="doc-clean-field" style="min-width:70px;">${d?.hari_lapor || ''}</span> tanggal <span data-field="tanggal" class="doc-clean-field" style="min-width:120px;">${d?.tgl_lapor || d?.tanggal || ''}</span> sebagaimana dimaksud Tanda Bukti Penyampaian Laporan Nomor: <span data-field="nomor" class="doc-clean-field">${d?.nomor_tbpl || d?.nomor || ''}</span>** dengan ini saya sebagai Pelapor menyatakan mencabut laporan dimaksud dengan alasan <span data-field="alasan" class="doc-clean-field">${d?.alasan || ''}</span>
                        </p>
                        <p style="margin-bottom:26px;">Demikian pencabutan ini disampaikan.</p>
                        <div style="width:280px; margin-left:auto; text-align:center;">
                            <div style="margin-bottom:8px;"><span data-field="tempat_tgl_ttd" class="doc-clean-field" style="min-width:190px;">${d?.tempat_tgl_ttd || ''}</span>***</div>
                            <div style="margin-bottom:10px;">Pelapor</div>
                            <div style="border:1px solid #000; width:105px; height:50px; margin:0 auto 10px auto; display:flex; align-items:center; justify-content:center; font-size:10pt;">Materai 10.000</div>
                            <div>(<span data-field="pelapor">${d?.ttd_pelapor || d?.pelapor_nama || ''}</span>)</div>
                        </div>
                        <div style="margin-top:28px; font-size:11pt; line-height:1.45;">
                            <div>Keterangan:</div>
                            <div>* &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;diisi sesuai dengan nama lembaganya.</div>
                            <div>** &nbsp;&nbsp;&nbsp;&nbsp;diisi dengan nomor yang ada pada Tanda Bukti Penyampaian Laporan</div>
                            <div>*** &nbsp;&nbsp;&nbsp;diisi tempat, tanggal, bulan, dan tahun</div>
                        </div>
                    </div>
                `;
            }
            return '';
        }

        /**
         * Bersihkan sisa gaya lama pada snapshot arsip.
         *
         * Arsip yang disimpan sebelum perbaikan tampilan masih membawa
         * `text-decoration: underline` inline pada nama penanda tangan dan
         * judul. Gaya inline tidak bisa dikalahkan CSS, jadi dibuang di sini
         * supaya lembar lama ikut tercetak rapi seperti lembar baru.
         *
         * @param {string} html
         * @returns {string}
         */
        function bersihkanGayaLama(html) {
            if (!html || html.indexOf('underline') === -1) return html;
            return html.replace(/\s*text-decoration\s*:\s*underline\s*;?/gi, '');
        }

        /**
         * Rapikan kop pada snapshot arsip LAMA.
         *
         * Snapshot disimpan apa adanya saat petugas menekan Simpan, jadi arsip
         * yang dibuat sebelum kop diseragamkan masih membawa kop SVG lama dan
         * jarak kop ke judul hanya 8 px (terlihat menempel). Saat dicetak,
         * snapshot itu dipakai apa adanya — karena itu kopnya dirapikan di
         * sini, tanpa menyentuh ketikan manual petugas.
         *
         * Yang diubah hanya bagian kop:
         *  1. Kop SVG lama (B.1 & B.4) diganti kop resmi satu gambar.
         *  2. Kop B.3/B.3.1 lama (flex inline, margin 8 px) diubah memakai
         *     kelas `.b1-header` sehingga jaraknya 9 mm seperti kop surat.
         *  3. Margin atas bawaan lembar B.1 (15 mm) dan B.4 (22 mm)
         *     diseragamkan menjadi 18 mm.
         *
         * @param {string} html
         * @returns {string}
         */
        function rapikanKopSnapshot(html) {
            if (!html || html.indexOf('f4-sheet') === -1) return html;
            let out = html;

            // (1) Kop SVG lama -> kop resmi. Dibatasi sampai kotak model supaya
            //     isi formulir di bawahnya tidak ikut tersentuh.
            if (out.indexOf('<svg') !== -1 && out.indexOf('b1-logo') !== -1) {
                out = out.replace(
                    /<div class="b1-logo">[\s\S]*?(?=<div class="b1-model-box">)/g,
                    `<div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>\n                            `
                );
            }

            // (2) Kop B.3/B.3.1 lama: flex inline + margin 8 px.
            out = out.replace(
                /<div style="display:flex;\s*justify-content:space-between;\s*align-items:flex-start;\s*margin-bottom:8px;">[\s\S]*?(<div style="font-weight:bold;\s*font-size:10\.5pt;\s*border:1px solid #000;\s*padding:2px 10px;">[\s\S]*?<\/div>)\s*<\/div>/g,
                (_utuh, kotak) =>
                    `<div class="b1-header"><div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>${kotak}</div>`
            );

            // (3) Margin atas bawaan lembar B.1 / B.4.
            out = out.replace(
                /--tpl-margin-top:15mm;\s*--tpl-margin-right:18mm;/g,
                '--tpl-margin-top:18mm; --tpl-margin-right:18mm;'
            );
            out = out.replace(
                /--tpl-margin-top:22mm;\s*--tpl-margin-right:22mm;/g,
                '--tpl-margin-top:18mm; --tpl-margin-right:22mm;'
            );

            return out;
        }

        /**
         * HTML lembar untuk DICETAK/DIPRINTAU: dokumen resmi + stempel pilihan
         * petugas.
         *
         * Semua jalur cetak (pratinjau Cetak Laporan, tombol Cetak, unduh PDF
         * satu berkas, dan unduh PDF gabungan) harus lewat fungsi ini supaya
         * pilihan stempel benar-benar terpakai — termasuk untuk arsip lama
         * yang snapshot HTML-nya dibuat sebelum stempel dipilih.
         */
        function generateOfficialPrintHTML(model, d) {
            return terapkanStempelPadaHTML(
                hapusTombolHapusDariHTML(
                    bersihkanGayaLama(rapikanKopSnapshot(generateOfficialDocumentHTML(model, d)))
                )
            );
        }

        function loadSheetIntoDirectWorkspace(modelCode) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;

            // Pratinjau F4 bersifat BACA-SAJA untuk formulir bawaan dan
            // blangko PSPP: seluruh pengisian dilakukan lewat panel formulir
            // terstruktur di kiri. Ini mencegah kesalahan ketik saat petugas
            // mengklik meleset di atas kertas. Template kustom/unggahan tetap
            // bisa diketik langsung karena tidak punya skema isian.
            const templateKustom = !!appState.replacedForms[modelCode]
                || appState.customTemplates.some((t) => t.code === modelCode);
            const pakaiFormTerstruktur = !templateKustom
                && (!!LAPORAN_FORM_SCHEMAS[modelCode] || isPsppModel(modelCode));
            container.contentEditable = pakaiFormTerstruktur ? 'false' : 'true';

            // Formulir baru harus KOSONG (isian bertitik muncul) supaya
            // petugas mengetik datanya sendiri dari awal. Dulu di sini ada
            // data contoh ("Budi Santoso", nomor 001/LP/PL/…) yang membuat
            // lembar terbuka sudah terisi — petugas mengira tidak bisa
            // mengetik karena ketikannya menyisip di tengah teks contoh.
            // Isian hanya diambil dari bar wadah bila memang sudah diketik.
            const wadah = (id) => document.getElementById(id)?.value || '';
            const defaultData = {
                nomor: wadah('wadah_nomor'),
                nomor_tbpl: wadah('wadah_nomor'),
                pelapor_nama: wadah('wadah_pelapor'),
                nama: wadah('wadah_pelapor'),
                pemohon: wadah('wadah_pelapor'),
                ttd_pelapor: wadah('wadah_pelapor'),
                ttd_pemohon: wadah('wadah_pelapor'),
                dilaporkan_tgl: wadah('wadah_tanggal'),
                haritgl: wadah('wadah_tanggal'),
                tgl_lapor: wadah('wadah_tanggal'),
                tanggal: wadah('wadah_tanggal'),
                ttd_penerima: wadah('wadah_penerima')
            };

            // PSPP langsung tampil di panel kanan: pastikan template dirender.
            // Jika generateOfficialDocumentHTML mengembalikan kosong (mis. template
            // tidak ditemukan), fallback ke renderPsppDocument agar pratinjau
            // langsung tampil tanpa perlu mengisi panel kiri.
            const htmlPspp = isPsppModel(modelCode) ? renderPsppDocument(modelCode, defaultData) : '';
            const html = generateOfficialDocumentHTML(modelCode, defaultData);
            container.innerHTML = (html && html.trim()) ? html : htmlPspp;
            // Pastikan PSPP tampil langsung di panel kanan.
            if (isPsppModel(modelCode)) container.classList.add('pspp-active');
            else container.classList.remove('pspp-active');

            if (pakaiFormTerstruktur) {
                // Blangko PSPP membawa atribut contenteditable pada tiap isian.
                // Lepas atribut itu agar pratinjau benar-benar baca-saja.
                container.querySelectorAll('[contenteditable]').forEach((el) => {
                    el.removeAttribute('contenteditable');
                });
                // CATATAN: tidak memanggil kunciLebarFieldPspp agar pratinjau
                // tidak membuat spasi kosong panjang; isian normal dan spasi
                // mengikuti isi saat diisi.
            }

            if (!pakaiFormTerstruktur) {
                attachDotFieldBehavior(container);
                attachPsppFieldBehavior(container);
                attachSheetPasteCleanup(container);
                // Nama pelapor & penerima di lembar dikaitkan dengan bar wadah
                // (dua arah), supaya cukup diketik sekali.
                attachNamaTerkonek(container);
                // Bentuk ASLI setiap baris "… dst" disimpan dulu, supaya baris
                // baru yang diturunkan nanti identik dengan blangko aslinya.
                simpanPristinBarisDst(container);
                attachDstAutoBehavior(container);
                // Tabel daftar (alat bukti, buku register, agenda) menambah
                // barisnya sendiri begitu baris terakhir terisi.
                simpanPristinBarisTabel(container);
                attachTabelAutoBehavior(container);
                pasangTombolHapusBaris(container);
                attachHapusBarisBehavior(container);
            }
            toggleAttachedImagesOnSheet();

            // Terapkan nilai wadah indeks arsip (termasuk pelapor) ke lembar
            // yang baru dimuat, supaya nama yang sudah diketik di wadah_pelapor
            // langsung muncul di semua kolom pelapor di lembar F4 dan tidak
            // perlu ditulis dua kali.
            applyWadahMetadataToCurrentSheet();

            // Bangun panel isian terstruktur yang terhubung ke lembar ini.
            renderLaporanStructuredForm(modelCode);

            // Pulihkan data auto-save dari localStorage (jika ada) agar isian
            // yang sudah diketik sebelumnya tidak hilang saat refresh.
            if (typeof window.restoreAutoSaveForm === 'function') {
                window.restoreAutoSaveForm(modelCode);
            }
        }

        function resetCurrentSheetToTemplate() {
            if (typeof window.__sentraResetActiveEditor === 'function') window.__sentraResetActiveEditor();
            // Reset harus benar-benar "langsung dihapus semua": keluar dulu dari
            // autosave lokal, isian panel, foto bukti, editor PSPP, bar wadah dan
            // status kelengkapan, lalu render ulang lembar dari template kosong.
            // Tanpa urutan ini, nilai lama bisa "muncul kembali" lewat
            // restoreAutoSaveForm atau tetap melek di foto bukti.
            try {
                localStorage.removeItem('sentra_autosave_' + (appState && appState.activeFormModel ? appState.activeFormModel : ''));
            } catch (e) { /* abaikan */ }

            const hostReset = document.getElementById('laporanStructuredForm');
            if (hostReset) {
                hostReset.querySelectorAll('[data-form-field]').forEach(function (el) {
                    if (el.type === 'checkbox' || el.type === 'radio') { el.checked = false; }
                    else if (el.tagName === 'SELECT') { el.value = ''; if (el.selectedIndex < 0) el.selectedIndex = 0; }
                    else { el.value = ''; }
                });
            }

            const containerReset = document.getElementById('directDocumentWorkspaceContainer');
            if (containerReset) {
                containerReset.querySelectorAll('[data-field]').forEach(function (el) {
                    el.innerHTML = '';
                    el.removeAttribute('data-kosong');
                    el.classList.remove('data-kosong');
                });
            }

            document.querySelectorAll('input[type="file"]').forEach(function (el) { el.value = ''; });

            if (appState) {
                appState.evidenceImages = [];
                appState.evidenceVideoDriveLink = '';
            }
            const evidencePreviewReset = document.getElementById('evidenceImagesPreviewList');
            if (evidencePreviewReset) evidencePreviewReset.innerHTML = '';
            const evidenceVideoReset = document.getElementById('evidence_video_drive_link');
            if (evidenceVideoReset) evidenceVideoReset.value = '';

            const editorFrameReset = document.getElementById('psppEditorFrame');
            if (editorFrameReset && editorFrameReset.contentWindow) {
                editorFrameReset.contentWindow.postMessage({ type: 'SENTRA_PSPP_EDITOR_CLEAR' }, '*');
            }

            ['wadah_nomor', 'wadah_pelapor', 'wadah_tanggal', 'wadah_penerima'].forEach(function (id) {
                const el = document.getElementById(id);
                if (!el) return;
                el.value = '';
            });

            document.querySelectorAll('[data-sentra-status]').forEach(function (el) { el.removeAttribute('data-sentra-status'); });
            const hostReset2 = document.getElementById('laporanStructuredForm');
            if (hostReset2) hostReset2.querySelectorAll('.sentra-status-btn').forEach(function (el) {
                el.classList.remove('aktif');
                el.setAttribute('aria-pressed', 'false');
            });

            if (typeof window.renderEvidenceImageThumbnails === 'function') { window.renderEvidenceImageThumbnails(); }
            if (typeof window.refreshPelaporStatus === 'function') { window.refreshPelaporStatus(); }
            if (typeof window.renderFormStepFlow === 'function') { window.renderFormStepFlow(); }

            loadSheetIntoDirectWorkspace(appState.activeFormModel);
            showToast('Lembar formulir direset ke tampilan awal template.');
        }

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

        /** Tulis satu isian; kosong dibuat benar-benar kosong agar titik kembali. */
        function tulisIsian(el, teks) {
            if (!el) return;
            el.innerText = teks ?? '';
            normalizeDotField(el);
        }

        /**
         * Tulis satu nama ke semua kolom grupnya di lembar aktif.
         *
         * @param {"pelapor"|"penerima"} grup
         * @param {string} nilai
         * @param {Element} [kecuali]  kolom yang sedang diketik (tidak ditimpa)
         */
        function tulisNamaKeGrup(grup, nilai, kecuali) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;
            (GRUP_NAMA[grup] || []).forEach((field) => {
                container.querySelectorAll(`[data-field="${field}"]`).forEach((el) => {
                    if (kecuali && el === kecuali) return;
                    if ((el.innerText || '').trim() === String(nilai ?? '').trim()) return;
                    tulisIsian(el, nilai);
                });
            });
        }

        function syncWadahMetadataToSheet(fieldType, value) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;

            // Isian kosong harus benar-benar kosong agar titik-titik B.1 muncul kembali.
            const write = (selector, text) => {
                container.querySelectorAll(selector).forEach(el => tulisIsian(el, text));
            };

            if (fieldType === 'nomor') {
                write('[data-field="nomor"]', value);
                // Blangko PSPP memakai nama field sendiri.
                write('[data-field="pspp3_nomor"]', value);
            } else if (fieldType === 'pelapor' || fieldType === 'penerima') {
                // Satu nama -> semua kolom nama orang itu (lihat GRUP_NAMA).
                tulisNamaKeGrup(fieldType, value);
            } else if (fieldType === 'tanggal') {
                write('[data-field="tanggal"]', value);
                write('[data-field="pspp1_kota_tanggal"], [data-field="pspp2_kota_tanggal"]', value);
            }

            // Segarkan panel isian terstruktur supaya dua arah tetap sinkron.
            if (typeof refreshStructuredFormValues === 'function') refreshStructuredFormValues();

            // Auto-save ke localStorage (debounced).
            if (typeof window.autoSaveForm === 'function' && appState.activeFormModel) {
                window.autoSaveForm(appState.activeFormModel);
            }
            if (typeof window.scheduleSentraArchiveAutosave === 'function') {
                window.scheduleSentraArchiveAutosave();
            }
        }

        /**
         * Kaitkan kolom nama di lembar dengan bar wadah (arah balik).
         *
         * Dipasang sekali per lembar. Setiap ketikan pada kolom nama ikut
         * mengisi kolom nama lain milik orang yang sama DAN bar wadah, jadi
         * petugas cukup menulis sekali — di tempat mana pun.
         */
        function attachNamaTerkonek(container) {
            if (!container || container.dataset.namaTerkonek === '1') return;
            container.dataset.namaTerkonek = '1';
            /**
             * Kolom ber-`data-field` tempat kursor berada.
             *
             * `event.target` pada contenteditable menunjuk editing host
             * (wadah), bukan isiannya — jadi posisi kursor dipakai sebagai
             * sumber utama (sama seperti attachPsppFieldBehavior).
             */
            const kolomDiKursor = (event) => {
                const langsung =
                    event.target && event.target.closest
                        ? event.target.closest('[data-field]')
                        : null;
                if (langsung && container.contains(langsung)) return langsung;

                const sel = window.getSelection();
                if (!sel || !sel.anchorNode) return null;
                let simpul = sel.anchorNode;
                if (simpul.nodeType === 3) simpul = simpul.parentElement;
                if (!simpul || !simpul.closest) return null;
                const el = simpul.closest('[data-field]');
                return el && container.contains(el) ? el : null;
            };

            container.addEventListener('input', (event) => {
                const kolom = kolomDiKursor(event);
                if (!kolom) return;
                const field = kolom.getAttribute('data-field');

                // Penanda kursor (zero-width space) bukan bagian dari nama.
                const nilai = (kolom.innerText || '').replace(/\u200B/g, '').trim();

                // Isian yang disebut ulang di halaman lain (PSPP 4) disalin
                // apa adanya — nilainya bukan nama orang, jadi tidak masuk
                // grup pelapor/penerima.
                const kembar = KEMBAR_DARI_FIELD.get(field);
                if (kembar) {
                    kembar.forEach((lain) => {
                        container.querySelectorAll(`[data-field="${lain}"]`).forEach((el) => {
                            if ((el.innerText || '').trim() === nilai) return;
                            tulisIsian(el, nilai);
                        });
                    });
                    return;
                }

                const grup = GRUP_DARI_FIELD.get(field);
                if (!grup) return;

                tulisNamaKeGrup(grup, nilai, kolom);
                setNilaiWadahNama(grup, nilai);
            });
        }

        /**
         * Tulis nama hasil ketikan di lembar ke bar wadah.
         *
         * `wadah_penerima` adalah <select> berisi daftar pegawai. Bila nama
         * yang diketik belum terdaftar, pilihan sementara ditambahkan supaya
         * namanya tidak hilang saat disimpan ke arsip (dan tidak diam-diam
         * berubah menjadi kosong).
         */
        function setNilaiWadahNama(grup, nilai) {
            const bar = document.getElementById(WADAH_DARI_GRUP[grup]);
            if (!bar || bar.value === nilai) return;

            if (bar.tagName === 'SELECT') {
                if (!nilai) {
                    bar.value = '';
                    return;
                }
                const ada = Array.from(bar.options).some((o) => o.value === nilai);
                if (!ada) {
                    const opt = document.createElement('option');
                    opt.value = nilai;
                    opt.textContent = nilai;
                    opt.dataset.sementara = '1';
                    bar.appendChild(opt);
                }
                bar.value = nilai;
                return;
            }

            bar.value = nilai;
            if (grup === 'pelapor') updatePelaporStatus(nilai);
        }

        /** Terapkan semua nilai wadah indeks arsip (pelapor, nomor, dll.)
         *  ke lembar F4 yang sedang aktif. Dipakai setelah lembar dibangun
         *  ulang (ganti model/formulir) supaya nama pelapor yang sudah
         *  diketik di wadah tidak hilang dan tidak perlu ditulis dua kali. */
        function applyWadahMetadataToCurrentSheet() {
            const nomor = document.getElementById('wadah_nomor')?.value || '';
            const pelapor = document.getElementById('wadah_pelapor')?.value || '';
            const tanggal = document.getElementById('wadah_tanggal')?.value || '';
            const penerima = document.getElementById('wadah_penerima')?.value || '';
            syncWadahMetadataToSheet('nomor', nomor);
            syncWadahMetadataToSheet('pelapor', pelapor);
            syncWadahMetadataToSheet('tanggal', tanggal);
            if (penerima) syncWadahMetadataToSheet('penerima', penerima);
        }

        function toggleAttachedImagesOnSheet() {
            let photoBox = document.getElementById('directWorkspaceAttachedPhotos');

            // Elemen kontainer lampiran mungkin belum ada di markup; buat sekarang
            // supaya tanda bukti bisa ditampilkan di pratinjau. Tidak ada di
            // halaman login — hanya di lembar kerja F4.
            if (!photoBox) {
                const container = document.getElementById('directDocumentWorkspaceContainer');
                photoBox = document.createElement('div');
                photoBox.id = 'directWorkspaceAttachedPhotos';
                photoBox.className = 'hidden';
                if (container && container.parentNode) container.parentNode.insertBefore(photoBox, container.nextSibling);
                else if (container) container.appendChild(photoBox);
                else document.body.appendChild(photoBox);
            }

            // Tanda bukti LANGSUNG ditampilkan di pratinjau begitu ada gambar;
            // tidak perlu mencentang kotak manual.
            const tampilkan = appState.evidenceImages.length > 0;

            if (tampilkan) {
                // Tiap lembar folio memuat 2 foto, disusun ATAS BAWAH (1 kolom).
                // Setiap foto dibesarkan sekitar separuh tinggi folio (130mm).
                const chunks = [];
                for (let i = 0; i < appState.evidenceImages.length; i += 2) {
                    chunks.push(appState.evidenceImages.slice(i, i + 2));
                }
                photoBox.classList.remove('hidden');
                photoBox.innerHTML = chunks.map((pasangan, sheetIdx) => `
                    <div class="f4-sheet mx-auto">
                        <span class="f4-sheet-badge no-print">Lampiran Foto Bukti (F4)</span>
                        <div style="font-weight:bold; font-size:12pt; margin-bottom:12px;">LAMPIRAN DOKUMENTASI GAMBAR BUKTI:</div>
                        <div style="display:grid; grid-template-columns:1fr; gap:8px;">
                            ${pasangan.map((img, i) => {
                                const nomor = sheetIdx * 2 + i + 1;
                                return `
                                <div style="border:1px solid #000; padding:6px; text-align:center; break-inside:avoid;">
                                    <img src="${img.dataUrl}" style="width:100%; height:130mm; max-height:130mm; object-fit:contain; margin:0 auto;" />
                                    <div style="font-size:10.5pt; margin-top:4px;">Bukti Gambar ${nomor}: ${img.name}</div>
                                </div>`;
                            }).join('')}
                        </div>
                    </div>
                `).join('');
            } else {
                photoBox.classList.add('hidden');
                photoBox.innerHTML = '';
            }

            // Panel Simpan & Lanjut di bawah lembar (semua formulir).
            renderLanjutSimpanPanel();
        }

        /**
         * Panel "Simpan & Lanjut" di bawah lembar kerja F4.
         *
         * Setelah mengisi formulir (penanganan pelanggaran & penyelesaian
         * sengketa), petugas bisa:
         *   - Simpan formulir ini langsung, ATAU
         *   - Lanjut ke file/formulir berikutnya dengan MEMILIH SENDIRI formulir
         *     dari daftar (semua formulir tetap ada, tidak ada yang dihilangkan).
         */
        function renderLanjutSimpanPanel() {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;
            let panel = document.getElementById('sentraLanjutSimpanPanel');
            if (!panel) {
                panel = document.createElement('div');
                panel.id = 'sentraLanjutSimpanPanel';
                panel.className = 'no-print';
                panel.style.cssText = 'margin:16px auto;max-width:215mm;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;padding:12px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-family:Arial,Helvetica,sans-serif;';
                if (container.parentNode) container.parentNode.insertBefore(panel, container.nextSibling);
                else container.appendChild(panel);
            }

            const kategori = appState.activeLaporanCategory || 'pelanggaran';
            const daftar = getAllModelsByCategory(kategori);
            const aktif = appState.activeFormModel || '';
            const options = daftar.map(m =>
                `<option value="${m.code}"${m.code === aktif ? ' selected' : ''}>${m.label}${m.builtin ? '' : ' (kustom)'}</option>`
            ).join('');

            panel.innerHTML = `
                <span style="font-size:11px;font-weight:600;color:#334155;">Setelah mengisi formulir:</span>
                <button type="button"
                    onclick="window.saveDirectWorkspaceSheetToArchive({silent:false})"
                    style="padding:7px 12px;border-radius:5px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:11px;font-weight:600;cursor:pointer;">
                    Simpan formulir ini
                </button>
                <span style="font-size:11px;color:#64748b;">atau</span>
                <label style="font-size:11px;color:#334155;">Lanjut ke formulir berikutnya (pilih sendiri):</label>
                <select id="sentraLanjutFormSelect"
                    style="padding:6px 8px;border-radius:5px;border:1px solid #cbd5e1;background:#fff;font-size:11px;max-width:260px;">
                    ${options}
                </select>
                <button type="button"
                    onclick="var s=document.getElementById('sentraLanjutFormSelect'); if(s && typeof window.openSpecificForm==='function') window.openSpecificForm(s.value);"
                    style="padding:7px 12px;border-radius:5px;border:1px solid #b91c1c;background:#b91c1c;color:#fff;font-size:11px;font-weight:600;cursor:pointer;">
                    Lanjut
                </button>
                <button type="button"
                    onclick="window.saveDirectWorkspaceSheetToArchive({silent:false}); var s=document.getElementById('sentraLanjutFormSelect'); if(s && typeof window.openSpecificForm==='function') window.openSpecificForm(s.value);"
                    style="padding:7px 12px;border-radius:5px;border:1px solid #0f766e;background:#0f766e;color:#fff;font-size:11px;font-weight:600;cursor:pointer;">
                    Simpan &amp; Lanjut
                </button>
            `;
        }

        function insertDriveLinkIntoActiveSheet() {
            const link = document.getElementById('evidence_video_drive_link')?.value.trim();
            if (!link) {
                showToast('Masukkan link Google Drive terlebih dahulu.');
                return;
            }
            appState.evidenceVideoDriveLink = link;
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (container) {
                const targetB = container.querySelector('[data-field="bukti_b"]');
                if (targetB) {
                    targetB.innerText = `Video Dokumentasi (Link Google Drive: ${link})`;
                } else {
                    const p = document.createElement('p');
                    p.style.fontSize = '12pt';
                    p.style.marginTop = '8px';
                    p.innerHTML = `<strong>Bukti Video (Google Drive):</strong> ${link}`;
                    const lastSheet = container.querySelector('.f4-sheet:last-child') || container;
                    lastSheet.appendChild(p);
                }
            }
            showToast('Link Google Drive Video berhasil ditempelkan ke lembar formulir!');
        }

        function getCurrentDirectWorkspaceSnapshotHTML() {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            const photoBox = document.getElementById('directWorkspaceAttachedPhotos');
            // Salin dulu supaya tombol bantu "×" tidak ikut tersimpan.
            const salinan = container ? container.cloneNode(true) : null;
            if (salinan) salinan.querySelectorAll('.' + KELAS_TOMBOL_HAPUS_BARIS).forEach(el => el.remove());
            let mainHTML = salinan ? salinan.innerHTML : '';
            const photoHTML = (photoBox && !photoBox.classList.contains('hidden')) ? photoBox.innerHTML : '';

            // Penanda kursor (zero-width space) hanya alat bantu layar: harus
            // dibuang sebelum disimpan/dicetak, kalau tidak ikut masuk arsip
            // dan PDF. Atribut bantu (data-kosong, tabindex) juga dibersihkan
            // supaya berkas tersimpan sama bersihnya dengan blangko asli.
            mainHTML = mainHTML
                .replace(/\u200B/g, '')
                .replace(/\s+data-kosong="1"/g, '')
                .replace(/\s+tabindex="-1"/g, '');

            return mainHTML + photoHTML;
        }

        /* =================================================================
           VALIDASI FIELD WAJIB LAPORAN
           -----------------------------------------------------------------
           Dua kolom pada bar indeks arsip bertanda "*": Nomor Formulir/
           Surat dan Nama Pelapor/Pemohon. Keduanya harus terisi sebelum
           berkas boleh DISIMPAN maupun DICETAK. Nilai lama "-" dianggap
           kosong. Pakai sumber = null untuk membaca formulir yang sedang
           diisi, atau sumber = record arsip untuk berkas yang sudah ada.
           ================================================================= */
        const LABEL_FIELD_WAJIB_LAPORAN = {
            nomor: 'Nomor Formulir / Surat',
            pelapor: 'Nama Pelapor / Pemohon'
        };

        function getNilaiFieldWajibLaporan(sumber) {
            if (!sumber) {
                return {
                    nomor: document.getElementById('wadah_nomor')?.value ?? '',
                    pelapor: document.getElementById('wadah_pelapor')?.value ?? ''
                };
            }
            return {
                nomor: sumber.data?.nomor || sumber.nomor || '',
                pelapor: sumber.data?.pelapor_nama || sumber.pelapor || ''
            };
        }

        function daftarFieldWajibLaporanKosong(sumber) {
            const nilai = getNilaiFieldWajibLaporan(sumber);
            const bersihkan = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
            const kosong = [];
            if (!bersihkan(nilai.nomor) || bersihkan(nilai.nomor) === '-') {
                kosong.push(LABEL_FIELD_WAJIB_LAPORAN.nomor);
            }
            if (!bersihkan(nilai.pelapor) || bersihkan(nilai.pelapor) === '-') {
                kosong.push(LABEL_FIELD_WAJIB_LAPORAN.pelapor);
            }
            return kosong;
        }

        function validasiLaporanWajib(sumber, konteks, senyap) {
            const kosong = daftarFieldWajibLaporanKosong(sumber);
            if (kosong.length === 0) return true;
            if (!senyap && typeof showToast === 'function') {
                const kata = konteks === 'cetak' ? 'dicetak' : 'disimpan';
                showToast(`${kosong.join(' dan ')} wajib diisi sebelum dokumen ${kata}.`);
            }
            if (!sumber) {
                const id = kosong.includes(LABEL_FIELD_WAJIB_LAPORAN.pelapor)
                    ? 'wadah_pelapor'
                    : 'wadah_nomor';
                document.getElementById(id)?.focus();
            }
            return false;
        }

        function downloadCurrentWorkspaceSheetAsPDF() {
            const edFrame = document.getElementById('psppEditorFrame');
            const wsGrid = document.getElementById('laporanWorkspaceGrid');
            if (edFrame && wsGrid && wsGrid.classList.contains('pspp-full-mode')) {
                try { edFrame.contentWindow.postMessage({ type: 'SENTRA_EDITOR_PRINT' }, '*'); } catch (e) {}
                return;
            }
            if (!validasiLaporanWajib(null, 'cetak')) return;
            const model = appState.activeFormModel;
            const nomorRaw = (document.getElementById('wadah_nomor')?.value || '').trim();
            const nomor = (nomorRaw && nomorRaw !== '-') ? nomorRaw : model;
            const safeNomor = String(nomor).replace(/[^a-zA-Z0-9-_]/g, '_');
            const html = getCurrentDirectWorkspaceSnapshotHTML();
            triggerHtml2PdfDownload(html, `SENTRA_${model}_${safeNomor}.pdf`);
        }

        function saveDirectWorkspaceSheetToArchive(options) {
            // Delegasikan ke bridge (simpan D1 + bersihkan formulir setelah simpan).
            // Bridge menimpa window.saveDirectWorkspaceSheetToArchive saat dimuat.
            const bridgeSave = window.saveDirectWorkspaceSheetToArchive;
            if (typeof bridgeSave === 'function' && bridgeSave !== saveDirectWorkspaceSheetToArchive) {
                return bridgeSave(options);
            }
            // Fallback bila bridge belum siap; jangan simpan ke memori lokal.
            if (!validasiLaporanWajib(null, 'simpan', options?.silent)) return;
            showToast('Fungsi simpan belum siap. Muat ulang halaman lalu coba lagi.');
            return undefined;
        }

        /**
         * Unduh blangko PSPP sebagai PDF di kertas F4.
         *
         * Berbeda dari lembar F4: blangko PSPP sudah berbentuk halaman penuh
         * (.page) dengan CSS-nya sendiri. Jadi tiap .page dirender terpisah
         * lalu ditempatkan pas pada halaman PDF.
         *
         * Kertas selalu F4 (215 x 330 mm); blangko mendatar (PSPP 22, 24, 25)
         * memakai F4 mendatar (330 x 215 mm). Isi blangko yang aslinya A4
         * dirender pada ukuran aslinya, lalu diperbesar SERAGAM saat
         * ditempatkan di halaman PDF (skala = sisi F4 / sisi isi) dan
         * diletakkan di tengah. Tidak ada peregangan, jadi isi tidak
         * terpotong; sisa kertas menjadi margin putih.
         *
         * Ukuran kertas dibaca dari data-kertas-lebar-mm / data-kertas-tinggi-mm,
         * ukuran isi dari data-lebar-mm / data-tinggi-mm — semuanya ditulis
         * renderPsppDocument.
         */
        function downloadPsppDocumentAsPDF(psppDoc, filename) {
            const namaKertas = (() => {
                const mendatar = psppDoc.dataset.orientasi === 'landscape'
                    || psppDoc.classList.contains('pspp-landscape');
                const w = parseFloat(psppDoc.dataset.kertasLebarMm) || (mendatar ? 330 : 215);
                const h = parseFloat(psppDoc.dataset.kertasTinggiMm) || (mendatar ? 215 : 330);
                return `F4 ${w.toFixed(0)}x${h.toFixed(0)}mm${mendatar ? ' mendatar' : ''}`;
            })();

            showToast(`Membuat PDF ${namaKertas}: ${filename}...`);

            return (async () => {
                try {
                    const halaman = await susunHalamanPdfPspp(psppDoc);
                    if (halaman.length === 0) {
                        showToast('Blangko PSPP tidak memiliki halaman untuk dicetak.');
                        return;
                    }
                    await simpanHalamanSebagaiPdf(halaman, filename);
                    showToast(`File ${filename} berhasil diunduh!`);
                } catch (error) {
                    console.error('[SENTRA] Gagal membuat PDF PSPP:', error);
                    showToast('Gagal membuat PDF. Silakan gunakan tombol Cetak.');
                }
            })();
        }

        /**
         * Susun daftar halaman PDF dari satu dokumen PSPP.
         *
         * Tidak menyimpan berkas — halaman dikembalikan sebagai deskriptor
         * agar beberapa blangko bisa digabung menjadi SATU PDF.
         */
        async function susunHalamanPdfPspp(psppDoc) {
            // Blangko mendatar (PSPP 22, 24, 25) memakai kertas dengan sisi
            // panjang di atas. Ukurannya ditukar, bukan isinya yang diputar.
            const mendatar = psppDoc.dataset.orientasi === 'landscape'
                || psppDoc.classList.contains('pspp-landscape');

            const MM_W = parseFloat(psppDoc.dataset.kertasLebarMm) || (mendatar ? 330 : 215);
            const MM_H = parseFloat(psppDoc.dataset.kertasTinggiMm) || (mendatar ? 215 : 330);

            // Ukuran halaman isi apa adanya (sebelum diperbesar).
            const isiW = parseFloat(psppDoc.dataset.lebarMm) || (mendatar ? 297 : 210);
            const isiH = parseFloat(psppDoc.dataset.tinggiMm) || (mendatar ? 210 : 297);

            const pages = Array.from(psppDoc.querySelectorAll('.page'));
            if (pages.length === 0) return [];

            // CSS blangko di-scope ke `.pspp-doc`, jadi tiap halaman yang
            // dirender harus tetap berada di dalam induk berkelas itu —
            // kalau clone .page ditaruh langsung di <body>, seluruh gaya
            // (garis tabel, huruf Bookman, ukuran) hilang dan PDF keluar
            // sebagai teks polos.
            //
            // Elemen <style> blangko berada DI LUAR .pspp-doc (dikembalikan
            // renderPsppDocument sebagai saudara kandungnya). Saat blangko
            // diekspor tanpa membuka lembarnya di layar, tidak ada satu pun
            // aturan gaya di dokumen — jadi <style> itu harus ikut disalin
            // ke wadah render.
            const stage = document.createElement('div');
            stage.style.cssText =
                `position:fixed;left:-100000px;top:0;width:${MM_W}mm;background:#ffffff;z-index:-1;`;
            document.body.appendChild(stage);

            // Salin hanya stylesheet blangko (yang menyebut `.pspp-doc`);
            // stylesheet aplikasi tidak perlu dan bisa merusak tata letak.
            const sumberGaya = psppDoc.parentElement || document;
            Array.from(sumberGaya.querySelectorAll('style'))
                .filter(el => /\.pspp-doc/.test(el.textContent || ''))
                .forEach(el => stage.appendChild(el.cloneNode(true)));

            const renderPage = (pageEl) => {
                // Hanya isi wadah yang dibersihkan; <style> hasil salinan
                // di atas harus tetap tinggal.
                stage.querySelectorAll(':scope > div.pspp-render').forEach(el => el.remove());

                const induk = document.createElement('div');
                induk.className = 'pspp-render pspp-doc' +
                    (mendatar ? ' pspp-landscape' : '');
                // Halaman dirender pada UKURAN ASLINYA (210mm dsb), bukan
                // diperbesar lebih dulu. Pembesaran ke F4 dilakukan saat
                // menempatkan hasil render ke halaman PDF (lihat di bawah).
                // Dengan begitu tidak bergantung pada dukungan `zoom` di
                // html2canvas, dan isi tidak pernah terpotong.
                //
                // Variabel --pspp-* WAJIB ikut disalin: CSS blangko memakai
                // --pspp-lbh untuk min-height .page-inner. Tanpa itu nilainya
                // jatuh ke rasio A4 potret (1,4143) dan halaman mendatar
                // menjadi dua kali lipat lebih tinggi dari seharusnya.
                induk.style.cssText =
                    `--pspp-w:${isiW}mm;--pspp-h:${isiH}mm;` +
                    `--pspp-lbh:${(isiH / isiW).toFixed(4)};` +
                    `width:${isiW}mm;max-width:none;margin:0;padding:0;` +
                    `background:#ffffff;box-sizing:border-box;`;

                const clone = pageEl.cloneNode(true);
                clone.style.width = `${isiW}mm`;
                clone.style.maxWidth = `${isiW}mm`;
                clone.style.height = 'auto';
                clone.style.minHeight = `${isiH}mm`;
                clone.style.aspectRatio = 'auto';
                clone.style.margin = '0';
                clone.style.boxShadow = 'none';

                induk.appendChild(clone);
                stage.appendChild(induk);

                const pxIsiW = Math.round(isiW * (96 / 25.4));

                return html2pdf()
                    .set({
                        // PENTING: html2pdf membungkus sumber dalam wadah
                        // selebar halaman jsPDF sebelum menangkapnya. Tanpa
                        // ukuran di sini, bawaannya A4 potret (210 mm) —
                        // halaman mendatar (294 mm) akan terpotong di sisi
                        // kanan. Jadi ukuran halaman disetel ke ukuran ISI
                        // blangko, sama seperti elemen yang dirender.
                        jsPDF: {
                            unit: 'mm',
                            format: [isiW, isiH],
                            orientation: mendatar ? 'landscape' : 'portrait'
                        },
                        html2canvas: {
                            scale: 2,
                            useCORS: true,
                            backgroundColor: '#ffffff',
                            scrollY: 0,
                            x: 0,
                            y: 0,
                            windowWidth: pxIsiW
                        }
                    })
                    .from(induk)
                    .toCanvas()
                    .get('canvas');
            };

            return (async () => {
                try {
                    const rendered = [];
                    for (const pageEl of pages) {
                        rendered.push(await renderPage(pageEl));
                    }

                    // Skala seragam: isi blangko (lebar asli) diperbesar
                    // sampai memenuhi salah satu sisi kertas F4. Skala yang
                    // sama dipakai untuk lebar DAN tinggi, jadi tidak ada
                    // peregangan/penyimpitan.
                    const skala = Math.min(MM_W / isiW, MM_H / isiH);
                    const drawW = isiW * skala;

                    const halaman = [];

                    rendered.forEach((canvas) => {
                        // Tinggi isi setelah diskalakan (mm).
                        const drawH = drawW * (canvas.height / canvas.width);

                        // Satu halaman F4 menampung setinggi MM_H. Bila isi
                        // lebih tinggi (teks panjang), gambar dipotong per
                        // halaman — sama seperti mencetak biasa: isi
                        // melanjutkan ke halaman berikutnya, tidak diperkecil
                        // sampai tak terbaca dan tidak dipotong mentah.
                        const pxPerPage = Math.max(
                            1,
                            Math.floor(canvas.width * (MM_H / drawW))
                        );
                        const jumlahHalaman = Math.max(1, Math.ceil(canvas.height / pxPerPage));

                        for (let h = 0; h < jumlahHalaman; h++) {
                            const yAwal = h * pxPerPage;
                            const tinggiPotong = Math.min(pxPerPage, canvas.height - yAwal);

                            let sumber = canvas;
                            if (jumlahHalaman > 1) {
                                const potong = document.createElement('canvas');
                                potong.width = canvas.width;
                                potong.height = tinggiPotong;
                                potong
                                    .getContext('2d')
                                    .drawImage(
                                        canvas,
                                        0, yAwal, canvas.width, tinggiPotong,
                                        0, 0, canvas.width, tinggiPotong
                                    );
                                sumber = potong;
                            }

                            // Halaman tunggal: isi diletakkan di tengah
                            // (sisa kertas menjadi margin atas-bawah).
                            // Halaman lanjutan: menempel di atas, seperti
                            // aliran teks.
                            const posY = jumlahHalaman === 1
                                ? Math.max(0, (MM_H - drawH) / 2)
                                : 0;
                            const tinggiGambar = jumlahHalaman === 1
                                ? drawH
                                : drawW * (tinggiPotong / canvas.width);

                            halaman.push({
                                imgData: sumber.toDataURL('image/jpeg', 0.98),
                                pageW: MM_W,
                                pageH: MM_H,
                                x: (MM_W - drawW) / 2,
                                y: posY,
                                w: drawW,
                                h: tinggiGambar,
                                orientasi: mendatar ? 'landscape' : 'portrait'
                            });
                        }
                    });

                    return halaman;
                } finally {
                    stage.remove();
                }
            })();
        }

        /**
         * Buat PDF dari HTML dokumen lalu unduh.
         *
         * Mengembalikan Promise yang selesai SETELAH berkas benar-benar
         * diserahkan ke pengunduh. Diperlukan oleh unduhan berkas ganda
         * (downloadArchiveRecordsAsPDF): tanpa menunggu, semua permintaan
         * dibuat serentak dan sebagian diabaikan browser.
         */
        /**
         * Susun daftar halaman PDF dari HTML dokumen F4 biasa (Model B).
         *
         * Tidak menyimpan berkas — hanya mengembalikan deskriptor halaman
         * supaya beberapa dokumen bisa digabung menjadi SATU PDF
         * (lihat downloadArchiveRecordsAsPDF).
         */
        async function susunHalamanPdfF4(htmlContent) {
            // Wadah sumber — hanya untuk membaca daftar lembar.
            const source = document.createElement('div');
            source.innerHTML = htmlContent;
            source.querySelectorAll('.no-print').forEach(el => el.remove());

            const sheets = Array.from(source.querySelectorAll('.f4-sheet'));
            const MM_W = 215;
            const MM_H = 330;

            // Siapkan satu lembar di wadah terpisah agar bisa dirender
            // sendiri-sendiri tanpa terpengaruh flex/gap daftar lembar.
            const stage = document.createElement('div');
            stage.style.cssText = 'position:fixed;left:-100000px;top:0;width:215mm;background:#ffffff;z-index:-1;';
            document.body.appendChild(stage);

            const renderSheet = (sheetEl) => {
                stage.innerHTML = '';
                const clone = sheetEl.cloneNode(true);
                clone.querySelectorAll('.no-print').forEach(el => el.remove());
                // Hanya atribut tampilan layar yang dilepas; geometri
                // lembar (lebar/tinggi/padding/border) dibiarkan apa adanya.
                clone.style.boxShadow = 'none';
                clone.style.margin = '0';
                stage.appendChild(clone);

                // Ukuran render dikunci ke ukuran F4 sebenarnya. Tanpa ini
                // html2canvas mengikuti lebar wadah induk (lebih sempit),
                // sehingga lembar ikut menyusut dan tata letaknya bergeser.
                const pxW = Math.round(MM_W * (96 / 25.4));
                const pxH = Math.round(MM_H * (96 / 25.4));

                return html2pdf()
                    .set({
                        html2canvas: {
                            scale: 2,
                            useCORS: true,
                            backgroundColor: '#ffffff',
                            scrollY: 0,
                            x: 0,
                            y: 0,
                            width: pxW,
                            height: pxH,
                            windowWidth: pxW,
                            windowHeight: pxH
                        }
                    })
                    .from(clone)
                    .toCanvas()
                    .get('canvas');
            };

            try {
                const halaman = [];
                for (const sheetEl of sheets) {
                    const canvas = await renderSheet(sheetEl);
                    // Skala agar pas selebar halaman; jika sedikit lebih
                    // tinggi, perkecil supaya tetap utuh di satu halaman.
                    let drawW = MM_W;
                    let drawH = drawW * canvas.height / canvas.width;
                    if (drawH > MM_H) {
                        drawH = MM_H;
                        drawW = drawH * canvas.width / canvas.height;
                    }
                    halaman.push({
                        imgData: canvas.toDataURL('image/jpeg', 0.98),
                        pageW: MM_W,
                        pageH: MM_H,
                        x: (MM_W - drawW) / 2,
                        y: 0,
                        w: drawW,
                        h: drawH,
                        orientasi: 'portrait'
                    });
                }
                return halaman;
            } finally {
                stage.remove();
            }
        }

        /**
         * Susun daftar halaman PDF dari HTML dokumen F4.
         *
         * Blangko PSPP ditangani terpisah (lihat susunHalamanPdfPspp).
         */
        function susunHalamanPdf(htmlContent) {
            const source = document.createElement('div');
            source.innerHTML = htmlContent;
            const psppDoc = source.querySelector('.pspp-doc');
            if (psppDoc) return susunHalamanPdfPspp(psppDoc);
            return susunHalamanPdfF4(htmlContent);
        }

        function triggerHtml2PdfDownload(htmlContent, filename) {
            if (typeof html2pdf === 'undefined') {
                window.print();
                return Promise.resolve();
            }

            showToast(`Membuat PDF F4: ${filename}...`);

            return (async () => {
                try {
                    const halaman = await susunHalamanPdf(htmlContent);
                    await simpanHalamanSebagaiPdf(halaman, filename);
                    showToast(`File ${filename} berhasil diunduh!`);
                } catch (error) {
                    console.error('[SENTRA] Gagal membuat PDF:', error);
                    showToast('Gagal membuat PDF. Silakan gunakan tombol Cetak.');
                }
            })();
        }

        /** Tulis daftar halaman hasil susunHalamanPdf* menjadi satu berkas PDF. */
        async function simpanHalamanSebagaiPdf(halaman, filename) {
            const blank = document.createElement('div');
            const pdf = await html2pdf()
                .set({ jsPDF: { unit: 'mm', format: [215, 330], orientation: 'portrait' } })
                .from(blank)
                .toPdf()
                .get('pdf');

            // Buang halaman yang dibuat html2pdf untuk elemen kosong.
            for (let i = pdf.internal.getNumberOfPages(); i >= 1; i--) {
                pdf.deletePage(i);
            }

            halaman.forEach((h) => {
                pdf.addPage([h.pageW, h.pageH], h.orientasi || 'portrait');
                pdf.addImage(
                    h.imgData, 'JPEG',
                    h.x, h.y, h.w, h.h,
                    undefined, 'FAST'
                );
            });

            pdf.save(filename);
        }

        function downloadSelectedDocumentAsPDF() {
            simpanKetikkanPratinjauSekarang();
            const rec = appState.archives.find(r => r.id === appState.selectedPrintRecordId) || appState.archives.filter(r => r.model === appState.activePrintModel)[0] || appState.archives[0];
            if (!rec) return;
            if (!validasiLaporanWajib(rec, 'cetak')) return;
            const html = generateOfficialPrintHTML(rec.model, rec.data);
            const safeNomor = String((rec.nomor && rec.nomor !== '-' ? rec.nomor : rec.model) || rec.model).replace(/[^a-zA-Z0-9-_]/g, '_');
            triggerHtml2PdfDownload(html, `SENTRA_${rec.model}_${safeNomor}.pdf`);
        }

        /** Cetak berkas aktif di Pusat Cetak lewat dialog printer. */
        function cetakPrinterTerpilih() {
            simpanKetikkanPratinjauSekarang();
            const rec = appState.archives.find(r => r.id === appState.selectedPrintRecordId)
                || appState.archives.filter(r => r.model === appState.activePrintModel)[0]
                || appState.archives[0];
            if (!rec) {
                showToast('Belum ada berkas untuk dicetak. Isi laporan terlebih dahulu.');
                return;
            }
            if (!validasiLaporanWajib(rec, 'cetak')) return;
            window.print();
        }

        function downloadArchiveRecordAsPDF(recordId) {
            simpanKetikkanPratinjauSekarang();
            const rec = appState.archives.find(r => r.id === recordId);
            if (!rec) return Promise.resolve();
            if (!validasiLaporanWajib(rec, 'cetak')) return Promise.resolve();
            const html = generateOfficialPrintHTML(rec.model, rec.data);
            const safeNomor = String((rec.nomor && rec.nomor !== '-' ? rec.nomor : rec.model) || rec.model).replace(/[^a-zA-Z0-9-_]/g, '_');
            return triggerHtml2PdfDownload(html, `SENTRA_${rec.model}_${safeNomor}.pdf`);
        }

        /* =================================================================
           UNDUH BEBERAPA BERKAS SEKALIGUS — DIGABUNG JADI SATU PDF

           Satu orang biasanya punya beberapa formulir (B.1, B.3, B.3.1,
           B.4 — atau PSPP 1…27). Sebelumnya petugas harus memilih satu per
           satu lewat menu Cetak, padahal yang dibutuhkan sering seluruh
           berkas orang itu.

           CATATAN PENTING: Chrome membatasi unduhan otomatis beruntun
           (hanya sekitar 5 berkas yang benar-benar sampai ke folder
           Unduhan; sisanya diabaikan tanpa pesan). Karena itu semua
           halaman dari semua berkas digabung menjadi SATU berkas PDF —
           satu permintaan unduhan, tidak ada yang hilang.

           Penyusunan halaman memakai susunHalamanPdf* (tidak menyimpan
           berkas); penyimpanan dilakukan sekali di akhir lewat
           simpanHalamanSebagaiPdf.
           ================================================================= */

        /** Sedang ada unduhan massal berjalan? Mencegah klik ganda. */
        let unduhanMassalAktif = false;

        /** Ubah label bebas menjadi potongan nama berkas yang aman. */
        function jadikanNamaBerkasAman(teks) {
            return String(teks || '')
                .replace(/[\\/:*?"<>|]+/g, ' ')
                // Koma & titik bukan karakter terlarang di nama berkas, tapi
                // membuat nama seperti "Budi_Santoso,_S.Sos.pdf" sulit dibaca.
                .replace(/[,]+/g, ' ')
                .replace(/\.(?=\s|$)/g, ' ')
                .replace(/\s+/g, '_')
                .replace(/^[._-]+|[._-]+$/g, '')
                .slice(0, 80)
                .replace(/[._-]+$/g, '') || 'SENTRA';
        }

        /**
         * Unduh beberapa berkas arsip sebagai SATU PDF gabungan.
         *
         * `daftar` = array record arsip. `label` dipakai pada nama berkas
         * dan pesan kemajuan (mis. nama orang atau nama kategori).
         * Mengembalikan Promise yang selesai setelah berkas tersimpan.
         */
        async function downloadArchiveRecordsAsPDF(daftar, label) {
            simpanKetikkanPratinjauSekarang();
            const semuaBerkas = (daftar || []).filter(Boolean);
            // Berkas tanpa field wajib tidak ikut dicetak/unduh.
            const berkas = semuaBerkas.filter(rec => daftarFieldWajibLaporanKosong(rec).length === 0);
            const dilewati = semuaBerkas.length - berkas.length;
            if (berkas.length === 0) {
                showToast(dilewati > 0
                    ? 'Tidak ada berkas yang bisa diunduh. Nomor Formulir dan Nama Pelapor wajib diisi.'
                    : 'Tidak ada berkas untuk diunduh.');
                return;
            }
            if (dilewati > 0) {
                showToast(`${dilewati} berkas dilewati karena field wajib belum diisi.`);
            }
            if (unduhanMassalAktif) {
                showToast('Unduhan sebelumnya masih diproses. Mohon tunggu sebentar.');
                return;
            }
            if (typeof html2pdf === 'undefined') {
                showToast('Pembuat PDF belum siap. Silakan gunakan tombol Cetak.');
                return;
            }

            unduhanMassalAktif = true;
            setTombolUnduhMassalSibuk(true, 0, berkas.length);

            try {
                const semuaHalaman = [];

                for (let i = 0; i < berkas.length; i++) {
                    const rec = berkas[i];
                    setTombolUnduhMassalSibuk(true, i, berkas.length);
                    showToast(
                        `Menyiapkan halaman ${i + 1}/${berkas.length} — ` +
                        `${getModelShortLabel(rec.model)} ${getPersonDisplayName(rec)}...`
                    );

                    try {
                        const html = generateOfficialPrintHTML(rec.model, rec.data);
                        const halaman = await susunHalamanPdf(html);
                        if (halaman && halaman.length) {
                            semuaHalaman.push(...halaman);
                        }
                    } catch (err) {
                        console.error('[SENTRA] Gagal menyusun halaman berkas', rec.id, err);
                    }
                }

                if (semuaHalaman.length === 0) {
                    showToast('Gagal menyiapkan halaman PDF. Silakan gunakan tombol Cetak.');
                    return;
                }

                const namaBerkas = `SENTRA_GABUNGAN_${jadikanNamaBerkasAman(label)}.pdf`;
                showToast(`Menggabungkan ${semuaHalaman.length} halaman menjadi satu PDF...`);
                await simpanHalamanSebagaiPdf(semuaHalaman, namaBerkas);
                showToast(
                    `${berkas.length} berkas (${semuaHalaman.length} halaman) ` +
                    `berhasil diunduh sebagai satu PDF.`
                );
            } catch (error) {
                console.error('[SENTRA] Gagal membuat PDF gabungan:', error);
                showToast('Gagal membuat PDF gabungan. Silakan gunakan tombol Cetak.');
            } finally {
                unduhanMassalAktif = false;
                setTombolUnduhMassalSibuk(false, 0, 0);
            }
        }

        /** Unduh SEMUA berkas milik satu orang (satu nama). */
        function downloadPersonRecordsAsPDF(personKey) {
            const kelompok = groupArchivesByPerson(appState.archives)
                .find(g => g.key === personKey);
            if (!kelompok) {
                showToast('Berkas orang tersebut tidak ditemukan.');
                return;
            }
            return downloadArchiveRecordsAsPDF(kelompok.items, kelompok.nama);
        }

        /** Unduh SEMUA berkas pada kategori cetak yang sedang aktif. */
        function downloadAllPrintRecordsAsPDF() {
            const daftar = getPrintCategoryRecords();
            if (daftar.length === 0) {
                showToast('Belum ada berkas pada kategori ini.');
                return;
            }
            const namaKategori = appState.activePrintCategory === 'sengketa'
                ? 'Penyelesaian Sengketa'
                : 'Penanganan Pelanggaran';
            return downloadArchiveRecordsAsPDF(daftar, namaKategori);
        }

        /** Unduh semua berkas hasil pencarian pada daftar pelapor/pemohon. */
        function downloadFilteredPrintRecordsAsPDF() {
            const daftar = getPrintRecordsSesuaiPencarian();
            if (daftar.length === 0) {
                showToast('Tidak ada berkas yang cocok dengan pencarian.');
                return;
            }
            const q = String(
                (document.getElementById('printPersonSearchInput') || {}).value || ''
            ).trim();
            return downloadArchiveRecordsAsPDF(
                daftar,
                q ? `Pencarian ${q}` : 'Hasil Pencarian'
            );
        }

        /**
         * Kunci tombol unduh massal selama antrean berjalan, sambil
         * menampilkan kemajuan pada labelnya.
         */
        function setTombolUnduhMassalSibuk(sibuk, selesai, total) {
            document.querySelectorAll('[data-unduh-massal]').forEach(btn => {
                btn.disabled = sibuk;
                btn.classList.toggle('opacity-50', sibuk);
                btn.classList.toggle('cursor-not-allowed', sibuk);
                const label = btn.querySelector('[data-unduh-label]');
                if (!label) return;
                if (!btn.dataset.labelAsli) btn.dataset.labelAsli = label.textContent;
                label.textContent = sibuk
                    ? `Menyiapkan ${selesai + 1}/${total}...`
                    : btn.dataset.labelAsli;
            });
        }

        function handleEvidenceImageUpload(event) {
            const files = Array.from(event.target.files || []);
            if (!files.length) return;

            files.forEach(file => {
                const reader = new FileReader();
                reader.onload = function(e) {
                    appState.evidenceImages.push({
                        name: file.name,
                        dataUrl: e.target.result
                    });
                    renderEvidenceImageThumbnails();
                    syncEvidenceImagesToFields();
                };
                reader.readAsDataURL(file);
            });
            showToast(`${files.length} gambar bukti berhasil diunggah!`);
        }

        function renderEvidenceImageThumbnails() {
            const container = document.getElementById('evidenceImagesPreviewList');
            if (!container) return;
            container.innerHTML = '';
            appState.evidenceImages.forEach((img, idx) => {
                const badge = document.createElement('div');
                badge.className = 'relative group w-14 h-14 rounded border border-slate-300 overflow-hidden bg-slate-100';
                badge.innerHTML = `
                    <img src="${img.dataUrl}" alt="${img.name}" class="w-full h-full object-cover">
                    <button type="button" onclick="removeEvidenceImage(${idx})" class="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] flex items-center justify-center">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                `;
                container.appendChild(badge);
            });
        }

        function removeEvidenceImage(index) {
            appState.evidenceImages.splice(index, 1);
            renderEvidenceImageThumbnails();
            syncEvidenceImagesToFields();
        }

        function syncEvidenceImagesToFields() {
            const count = appState.evidenceImages.length;
            if (count > 0) {
                const names = appState.evidenceImages.map(i => i.name).join(', ');
                const container = document.getElementById('directDocumentWorkspaceContainer');
                if (container) {
                    const targetA = container.querySelector('[data-field="bukti_a"]');
                    if (targetA) targetA.innerText = `Foto Dokumentasi Bukti (${count} Lembar: ${names})`;
                }
                toggleAttachedImagesOnSheet();
            }
        }

        function syncVideoDriveLinkToForms(linkValue) {
            appState.evidenceVideoDriveLink = linkValue.trim();
        }

        function switchMenu(menuName) {
            appState.currentMenu = menuName;
            const loginScreen = document.getElementById('loginScreen');
            const mainApp = document.getElementById('mainAppLayout');

            if (loginScreen) {
                loginScreen.classList.add('hidden');
                loginScreen.classList.remove('flex');
            }
            if (mainApp) {
                mainApp.classList.remove('hidden');
            }

            ['dashboard', 'laporan', 'cetak', 'arsip', 'pengaturan'].forEach(v => {
                const el = document.getElementById('view-' + v);
                if (el) el.classList.add('hidden');
            });

            const targetEl = document.getElementById('view-' + menuName);
            if (targetEl) {
                targetEl.classList.remove('hidden');
            }

            // Panel alur B.1-B.4 ikut disegarkan saat masuk menu Input Laporan
            if (menuName === 'laporan' && typeof renderFormStepFlow === 'function') {
                renderFormStepFlow();
            }

            document.querySelectorAll('.nav-item').forEach(btn => {
                btn.className = 'nav-item w-full flex items-center justify-between px-3 py-2.5 rounded text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition';
            });
            const activeBtn = document.getElementById('nav-' + menuName);
            if (activeBtn) activeBtn.className = 'nav-item w-full flex items-center justify-between px-3 py-2.5 rounded text-xs font-semibold transition bg-sentra-red text-white';

            const titles = {
                dashboard: ['Dashboard Pelayanan', 'Rekapitulasi data penanganan pelanggaran dan penyelesaian sengketa'],
                laporan: ['Input Laporan & Sengketa', 'Formulir Penanganan Pelanggaran dan Penyelesaian Sengketa Bawaslu Kota Pasuruan'],
                cetak: ['Cetak Laporan', 'Pilih berkas dokumen dan nama penerima untuk dicetak atau diunduh ke PDF (F4)'],
                arsip: ['Arsip Dokumen', 'Penyimpanan terpisah untuk dokumen Penanganan Pelanggaran dan Penyelesaian Sengketa'],
                pengaturan: ['Pengaturan Sistem', 'Kelola file formulir, daftar pegawai penerima, tema tampilan, dan akun login']
            };
            if (titles[menuName]) {
                document.getElementById('pageTitle').innerText = titles[menuName][0];
                document.getElementById('pageSubtitle').innerText = titles[menuName][1];
            }

            if (menuName === 'laporan') {
                populateLaporanFormDropdown(appState.activeLaporanCategory);
                refreshPelaporStatus();
            } else if (menuName === 'cetak') {
                openPrintCategory(appState.activePrintCategory || 'pelanggaran');
            } else if (menuName === 'arsip') {
                populateArchiveFilterDropdown();
                renderArchiveTables();
            } else if (menuName === 'dashboard') {
                populateDashboardQuickSelects();
                renderDashboardData();
            } else if (menuName === 'pengaturan') {
                populateSettingsFormDropdown();
                renderStaffSignersSettingsList();
                // Pengaturan foto (foto pimpinan + ukuran) hanya di halaman Pengaturan.
                /* Gambar halaman login dan pengaturannya dihapus. */
            }
        }

        function populateLaporanFormDropdown(category) {
            const select = document.getElementById('modelBSelectDropdown');
            const label = document.getElementById('labelDropdownFormSelect');
            if (!select) return;
            select.innerHTML = '';

            if (label) {
                label.innerText = category === 'pelanggaran'
                    ? 'Pilih Format Formulir Penanganan Pelanggaran:'
                    : 'Pilih Format Formulir Penyelesaian Sengketa:';
            }

            const models = getAllModelsByCategory(category);
            models.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.code;
                opt.textContent = m.label;
                if (m.code === appState.activeFormModel) opt.selected = true;
                select.appendChild(opt);
            });
        }

        function openLaporanCategory(category) {
            appState.activeLaporanCategory = category;
            switchMenu('laporan');

            const btnPel = document.getElementById('btnCatPelanggaran');
            const btnSgk = document.getElementById('btnCatSengketa');
            const iconPel = document.getElementById('iconCatPelanggaran');
            const iconSgk = document.getElementById('iconCatSengketa');

            if (category === 'pelanggaran') {
                if (btnPel) btnPel.className = 'p-3.5 rounded border-2 border-sentra-red bg-red-50/40 text-left transition flex items-center justify-between';
                if (btnSgk) btnSgk.className = 'p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between';
                if (iconPel) iconPel.className = 'fa-solid fa-circle-check text-sentra-red text-base';
                if (iconSgk) iconSgk.className = 'fa-regular fa-circle text-slate-400 text-base';
            } else {
                if (btnSgk) btnSgk.className = 'p-3.5 rounded border-2 border-sentra-gold bg-amber-50/40 text-left transition flex items-center justify-between';
                if (btnPel) btnPel.className = 'p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between';
                if (iconSgk) iconSgk.className = 'fa-solid fa-circle-check text-sentra-gold text-base';
                if (iconPel) iconPel.className = 'fa-regular fa-circle text-slate-400 text-base';
            }

            const models = getAllModelsByCategory(category);
            const currentValid = models.some(m => m.code === appState.activeFormModel);
            const targetModel = currentValid ? appState.activeFormModel : (models[0]?.code || 'B1');

            populateLaporanFormDropdown(category);
            refreshPelaporStatus();
            openSpecificForm(targetModel);
        }

        function openSpecificForm(modelCode) {
            appState.activeFormModel = modelCode;
            const dropdown = document.getElementById('modelBSelectDropdown');
            if (dropdown) dropdown.value = modelCode;

            const titleEl = document.getElementById('activeFormHeaderTitle');
            if (titleEl) {
                titleEl.innerText = getModelLabelByCode(modelCode);
            }

            // Tombol unduh menyebut ukuran kertas yang benar: seluruh dokumen
            // SENTRA — termasuk blangko PSPP — dicetak di kertas F4. Label
            // yang salah membuat petugas ragu hasil cetaknya.
            const pdfLabel = document.getElementById('btnUnduhPdfLabel');
            if (pdfLabel) {
                pdfLabel.innerText = 'Unduh PDF (F4)';
            }

            loadSheetIntoDirectWorkspace(modelCode);
            renderFormStepFlow();
            applyWadahMetadataToCurrentSheet();
        }

        /* =====================================================================
           FORMULIR ISIAN TERSTRUKTUR + PRATINJAU LANGSUNG

           Sejak pratinjau F4 dibuat baca-saja, seluruh pengisian formulir
           bawaan (B.1, B.3, B.3.1, B.4) dan blangko PSPP dilakukan lewat
           panel kiri. Setiap kolom di panel itu terhubung ke span
           [data-field="…"] pada lembar, jadi hasil ketikan langsung tampil
           di pratinjau tanpa perlu mengetik di atas kertas.
           ===================================================================== */

        const LAPORAN_FORM_SCHEMAS = {
            B1: [
                {
                    title: 'Identitas Laporan',
                    fields: [
                        { key: 'nomor', label: 'Nomor Laporan', type: 'text', span: 2, placeholder: 'Contoh: 001/LP/PL/Kota-Pasuruan/…' }
                    ]
                },
                {
                    title: '1. Identitas Pelapor',
                    fields: [
                        { key: 'pelapor_nama', label: 'Nama', type: 'text', placeholder: 'Nama lengkap pelapor' },
                        { key: 'pelapor_ttl', label: 'Tempat / Tanggal Lahir', type: 'text', placeholder: 'Contoh: Pasuruan, 1 Januari 1990' },
                        { key: 'pelapor_jk', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
                        { key: 'pelapor_pekerjaan', label: 'Pekerjaan', type: 'text' },
                        { key: 'pelapor_wni', label: 'Kewarganegaraan', type: 'text', placeholder: 'WNI / WNA' },
                        { key: 'pelapor_alamat', label: 'Alamat', type: 'textarea', span: 2 },
                        { key: 'pelapor_hp', label: 'No. Telp / HP', type: 'text' },
                        { key: 'pelapor_email', label: 'E-Mail', type: 'text' }
                    ]
                },
                {
                    title: '2. Identitas Terlapor',
                    fields: [
                        { key: 'terlapor_nama', label: 'Nama', type: 'text' },
                        { key: 'terlapor_hp', label: 'No. Telp / HP', type: 'text' },
                        { key: 'terlapor_alamat', label: 'Alamat', type: 'textarea', span: 2 }
                    ]
                },
                {
                    title: '3. Peristiwa yang Dilaporkan',
                    fields: [
                        { key: 'peristiwa_nama', label: 'Peristiwa', type: 'text', span: 2 },
                        { key: 'peristiwa_tempat', label: 'Tempat Kejadian', type: 'text', span: 2 },
                        { key: 'peristiwa_tgl_kejadian', label: 'Hari & Tanggal Kejadian', type: 'text' },
                        { key: 'peristiwa_tgl_diketahui', label: 'Hari & Tanggal Diketahui', type: 'text' }
                    ]
                },
                {
                    title: '4. Saksi-saksi',
                    fields: [
                        { key: 'saksi1_nama', label: 'Saksi 1 — Nama', type: 'text' },
                        { key: 'saksi1_hp', label: 'Saksi 1 — No. Telp / HP', type: 'text' },
                        { key: 'saksi1_alamat', label: 'Saksi 1 — Alamat', type: 'text', span: 2 },
                        { key: 'saksi2_nama', label: 'Saksi 2 — Nama', type: 'text' },
                        { key: 'saksi2_hp', label: 'Saksi 2 — No. Telp / HP', type: 'text' },
                        { key: 'saksi2_alamat', label: 'Saksi 2 — Alamat', type: 'text', span: 2 },
                        { key: 'saksi3_nama', label: 'Saksi 3 — Nama', type: 'text' },
                        { key: 'saksi3_hp', label: 'Saksi 3 — No. Telp / HP', type: 'text' },
                        { key: 'saksi3_alamat', label: 'Saksi 3 — Alamat', type: 'text', span: 2 }
                    ]
                },
                {
                    title: '5. Bukti-Bukti',
                    fields: [
                        { key: 'bukti_a', label: 'Bukti a', type: 'text', span: 2 },
                        { key: 'bukti_b', label: 'Bukti b', type: 'text', span: 2 }
                    ]
                },
                {
                    title: '6. Uraian Singkat Kejadian',
                    fields: [
                        { key: 'uraian', label: 'Uraian kronologis', type: 'textarea', span: 2, rows: 6 }
                    ]
                },
                {
                    title: '7. Tempat, Tanggal & Tanda Tangan',
                    fields: [
                        { key: 'dilaporkan_di', label: 'Dilaporkan di', type: 'text' },
                        { key: 'dilaporkan_pukul', label: 'Pukul', type: 'text' },
                        { key: 'tanggal', label: 'Hari & Tanggal Laporan', type: 'text', span: 2 },
                        { key: 'penerima', label: 'Nama Penerima Laporan', type: 'text' }
                    ]
                }
            ],
            B3: [
                {
                    title: 'Identitas Penerima Laporan',
                    fields: [
                        { key: 'nomor', label: 'Nomor Tanda Bukti', type: 'text', span: 2 },
                        { key: 'pelapor', label: 'Nama', type: 'text' },
                        { key: 'ttl', label: 'Tempat / Tanggal Lahir', type: 'text' },
                        { key: 'hp', label: 'No. Telp / HP', type: 'text' },
                        { key: 'waktu', label: 'Waktu', type: 'text' },
                        { key: 'alamat', label: 'Alamat', type: 'textarea', span: 2 },
                        { key: 'tanggal', label: 'Hari & Tanggal', type: 'text' }
                    ]
                },
                {
                    title: 'Dokumen yang Disampaikan',
                    fields: [
                        { key: 'dok1', label: 'Dokumen 1 — Bentuk', type: 'text', span: 2 },
                        { key: 'dok1_jml', label: 'Dokumen 1 — Jumlah', type: 'text' },
                        { key: 'bukti_a', label: 'Dokumen 2 — Bentuk', type: 'text', span: 2 },
                        { key: 'dok2_jml', label: 'Dokumen 2 — Jumlah', type: 'text' },
                        { key: 'bukti_b', label: 'Dokumen 3 — Bentuk', type: 'text', span: 2 },
                        { key: 'dok3_jml', label: 'Dokumen 3 — Jumlah', type: 'text' }
                    ]
                },
                {
                    title: 'Tempat, Tanggal & Tanda Tangan',
                    fields: [
                        { key: 'tempat_tgl_ttd', label: 'Tempat & Tanggal', type: 'text', span: 2 },
                        { key: 'penerima', label: 'Nama Penerima Laporan', type: 'text' }
                    ]
                }
            ],
            B4: [
                {
                    title: 'Tujuan Pencabutan',
                    fields: [
                        { key: 'di_tempat', label: 'Ditujukan ke (di)', type: 'text', span: 2 }
                    ]
                },
                {
                    title: 'Isi Pencabutan Laporan',
                    fields: [
                        { key: 'hari_lapor', label: 'Hari Laporan', type: 'text' },
                        { key: 'tanggal', label: 'Tanggal Laporan', type: 'text' },
                        { key: 'nomor', label: 'Nomor Tanda Bukti Penyampaian Laporan', type: 'text', span: 2 },
                        { key: 'alasan', label: 'Alasan Pencabutan', type: 'textarea', span: 2, rows: 4 }
                    ]
                },
                {
                    title: 'Tanda Tangan',
                    fields: [
                        { key: 'tempat_tgl_ttd', label: 'Tempat & Tanggal', type: 'text', span: 2 },
                        { key: 'pelapor', label: 'Nama Pelapor', type: 'text' }
                    ]
                }
            ]
        };

        // B.3.1 memakai susunan isian yang sama dengan B.3.
        LAPORAN_FORM_SCHEMAS.B3_1 = LAPORAN_FORM_SCHEMAS.B3;

        /** Baca teks isian yang sedang tampil pada lembar pratinjau. */
        function ambilNilaiFieldLembar(key) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return '';
            const el = container.querySelector(`[data-field="${key}"]`);
            return el ? (el.innerText || '').replace(/\s+/g, ' ').trim() : '';
        }

        /** Satu kolom isian pada panel formulir terstruktur. */
        function renderLaporanFormField(field) {
            const id = `laporanField_${field.key}`;
            const full = field.span === 2 ? ' sentra-form-field--full' : '';
            const attr = `id="${escapeHtmlText(id)}" data-form-field="${escapeHtmlText(field.key)}" oninput="syncStructuredFieldToSheet(this)"`;
            let control = '';
            if (field.type === 'textarea') {
                control = `<textarea ${attr} rows="${Number(field.rows) || 3}" class="sentra-form-input" placeholder="${escapeHtmlText(field.placeholder || '')}"></textarea>`;
            } else if (field.type === 'select') {
                control = `<select ${attr} class="sentra-form-input">
                    <option value="">— Pilih —</option>
                    ${(field.options || []).map((opt) => `<option value="${escapeHtmlText(opt)}">${escapeHtmlText(opt)}</option>`).join('')}
                </select>`;
            } else {
                control = `<input type="text" ${attr} class="sentra-form-input" placeholder="${escapeHtmlText(field.placeholder || '')}">`;
            }
            // Nomor urut tambahan di kiri tidak ditampilkan.
            const numHtml = '';
            const numbered = '';
            return `<div class="sentra-form-field${full}${numbered}">
                ${numHtml}
                <label for="${escapeHtmlText(id)}" class="sentra-form-label">${escapeHtmlText(field.label)}</label>
                ${control}
            </div>`;
        }

        /** Tampilkan panel isian sesuai model yang sedang dibuka. */
        const SENTRA_UNIFIED_F4_FORMS = ["B1", "B3", "B3_1", "B4", "PSPP1", "PSPP2", "PSPP3", "PSPP4", "PSPP5", "PSPP6", "PSPP7", "PSPP10", "PSPP11", "PSPP12", "PSPP13", "PSPP14", "PSPP15", "PSPP16", "PSPP17", "PSPP18", "PSPP19", "PSPP20", "PSPP21", "PSPP22", "PSPP23", "PSPP24", "PSPP25", "PSPP26", "PSPP27"];

        function renderLaporanStructuredForm(modelCode) {
            const host = document.getElementById('laporanStructuredForm');
            if (!host) return;
            const wsGrid = document.getElementById('laporanWorkspaceGrid');

            const badge = document.getElementById('laporanFormModelBadge');
            if (badge) {
                badge.innerText = modelCode === 'B3_1'
                    ? 'B.3.1'
                    : String(modelCode || '').replace('UPLOAD_', 'UPLOAD');
            }

            // Template kustom/unggahan tidak punya skema isian; biarkan
            // petugas mengisi langsung pada pratinjau (tetap bisa diketik).
            const kustom = !!appState.replacedForms[modelCode]
                || appState.customTemplates.some((t) => t.code === modelCode);
            if (kustom) {
                if (wsGrid) wsGrid.classList.remove('pspp-full-mode');
                host.innerHTML = `
                    <div class="sentra-form-empty">
                        <i class="fa-solid fa-circle-info"></i>
                        <p>Template kustom ini tidak memiliki skema isian terstruktur. Silakan isi langsung pada pratinjau di sebelah kanan.</p>
                    </div>`;
                return;
            }

            const normCode = String(modelCode || '').trim().toUpperCase();
            if (SENTRA_UNIFIED_F4_FORMS.includes(normCode)) {
                pasangDengarPsppEditor();
                if (wsGrid) wsGrid.classList.add('pspp-full-mode');
                const formKey = normCode.toLowerCase();
                const src = '/sentra/pspp-editor.html?form=' + encodeURIComponent(formKey);
                const existing = host.querySelector('iframe#psppEditorFrame');
                if (window.__SENTRA_PSPP_EDITOR_HTML__) {
                    if (!existing) {
                        const fr = document.createElement('iframe');
                        fr.id = 'psppEditorFrame';
                        fr.title = 'Editor Input Laporan SENTRA F4';
                        fr.style.cssText = 'display:block;width:100%;height:82vh;min-height:760px;border:0;background:#fff;';
                        fr.srcdoc = window.__SENTRA_PSPP_EDITOR_HTML__;
                        fr.addEventListener('load', function () {
                            try { fr.contentWindow.postMessage({ type: 'SENTRA_EDITOR_SELECT_FORM', form: formKey }, '*'); } catch (e) {}
                        });
                        host.innerHTML = '';
                        host.appendChild(fr);
                    } else {
                        try { existing.contentWindow.postMessage({ type: 'SENTRA_EDITOR_SELECT_FORM', form: formKey }, '*'); } catch (e) {}
                    }
                } else if (!existing) {
                    const fr = document.createElement('iframe');
                    fr.id = 'psppEditorFrame';
                    fr.title = 'Editor Input Laporan SENTRA F4';
                    fr.src = src;
                    fr.style.cssText = 'display:block;width:100%;height:82vh;min-height:760px;border:0;background:#fff;';
                    fr.addEventListener('load', function () {
                        try { fr.contentWindow.postMessage({ type: 'SENTRA_EDITOR_SELECT_FORM', form: formKey }, '*'); } catch (e) {}
                    });
                    host.innerHTML = '';
                    host.appendChild(fr);
                } else {
                    try { existing.contentWindow.postMessage({ type: 'SENTRA_EDITOR_SELECT_FORM', form: formKey }, '*'); } catch (e) {}
                }
                return;
            }

            if (wsGrid) wsGrid.classList.remove('pspp-full-mode');

            const schema = LAPORAN_FORM_SCHEMAS[modelCode];
            if (!schema) {
                if (isPsppModel(modelCode)) {
                    renderLaporanStructuredFormPspp(host, modelCode);
                } else {
                    host.innerHTML = `
                        <div class="sentra-form-empty">
                            <i class="fa-solid fa-circle-info"></i>
                            <p>Formulir ini belum memiliki skema isian. Silakan isi langsung pada pratinjau di sebelah kanan.</p>
                        </div>`;
                }
                return;
            }

            host.innerHTML = schema.map((section) => `
                <section class="sentra-form-section">
                    <h4 class="sentra-form-section-title">${escapeHtmlText(section.title)}</h4>
                    <div class="sentra-form-grid">
                        ${section.fields.map(renderLaporanFormField).join('')}
                    </div>
                </section>
            `).join('');

            host.querySelectorAll('[data-form-field]').forEach((input) => {
                const key = input.getAttribute('data-form-field');
                const value = ambilNilaiFieldLembar(key);
                if (input.tagName === 'SELECT') {
                    if (value && !Array.from(input.options).some((opt) => opt.value === value)) {
                        const opt = document.createElement('option');
                        opt.value = value;
                        opt.textContent = value;
                        input.appendChild(opt);
                    }
                }
                input.value = value;
            });
        }

        /* ------------------------------------------------------------------
           BLANGKO PSPP: panel isian dibangun otomatis dari span[data-field]
           yang ada pada blangko, karena tiap blangko punya susunan sendiri.
           Label diambil dari teks terdekat (label baris, header tabel, atau
           teks sebelum isian), lalu dikelompokkan per judul bagian.
           ------------------------------------------------------------------ */

        function teksRingkasPspp(el) {
            return (el?.textContent || '').replace(/\s+/g, ' ').trim();
        }

        function cariJudulBagianPspp(field) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            let halaman = null;
            let node = field;
            while (node && node !== document.body) {
                if (node.classList && node.classList.contains('page')) {
                    halaman = node;
                    break;
                }
                node = node.parentElement;
            }
            const scope = halaman || container || document;
            const kandidat = Array.from(scope.querySelectorAll(
                '.roman-title, .main-heading, .sub-heading, .section-title, .title-underline, h1, h2, h3, h4'
            ));
            let judul = '';
            kandidat.forEach((el) => {
                if (el.contains(field)) return;
                if (el.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING) {
                    const teks = teksRingkasPspp(el);
                    if (teks && teks.length > 2) judul = teks;
                }
            });
            if (judul) return judul.slice(0, 90);

            // Blangko hasil konversi PDF tidak memakai kelas judul. Kop dan
            // header tabelnya adalah span absolut di bagian atas halaman.
            if (halaman) {
                let fieldTop = 0;
                let penelusur = field;
                while (penelusur && penelusur !== halaman && fieldTop === 0) {
                    const top = parseFloat((penelusur.style?.top || '').replace('pt', ''));
                    if (Number.isFinite(top) && top > 0) fieldTop = top;
                    penelusur = penelusur.parentElement;
                }
                const spans = Array.from(halaman.querySelectorAll('span')).map((el) => ({
                    teks: teksRingkasPspp(el),
                    top: parseFloat((el.style?.top || '').replace('pt', '')) || 0,
                    left: parseFloat((el.style?.left || '').replace('pt', '')) || 0,
                })).filter((s) => s.teks
                    && s.top < fieldTop - 8
                    && !/^[\s\d.*/)\-]+$/i.test(s.teks)
                    && !/^(no|dst)$/i.test(s.teks));
                spans.sort((a, b) => a.top - b.top || a.left - b.left);
                // Kop surat berada pada satu baris yang sama; header tabel
                // di bawahnya bukan judul bagian.
                const topPertama = spans.length ? spans[0].top : 0;
                const dariSpans = spans
                    .filter((s) => s.top - topPertama <= 4)
                    .slice(0, 8)
                    .map((s) => s.teks).join(' ')
                    .replace(/\s+/g, ' ').trim();
                if (dariSpans.length > 3) return dariSpans.slice(0, 90);

                const pages = Array.from((container || document).querySelectorAll('.page'));
                const indeks = pages.indexOf(halaman);
                if (indeks >= 0) return `Halaman ${indeks + 1}`;
            }
            return 'Isian Blangko';
        }

        /** Judul cadangan untuk tabel yang tidak punya judul bagian eksplisit. */
        function judulTabelFallback(table) {
            const teks = (table.querySelector('thead')?.textContent || '')
                .replace(/\s+/g, ' ')
                .toLowerCase();
            if (/jenis dokumen/.test(teks)) return 'KELENGKAPAN DOKUMEN';
            if (/alat bukti/.test(teks)) return 'DAFTAR ALAT BUKTI';
            if (/nama bukti/.test(teks)) return 'DAFTAR BUKTI';
            if (/hari\/tanggal|pimpinan mediasi/.test(teks)) return 'JADWAL PERSIDANGAN';
            return 'Tabel Isian';
        }

        /** Teks yang berada tepat sebelum isian di dalam induk yang sama. */
        function teksSebelumFieldPspp(field) {
            const dilewati = new Set(['STYLE', 'SCRIPT', 'NOSCRIPT', 'TEMPLATE']);
            let node = field;
            for (let naik = 0; naik < 4 && node && node !== document.body; naik++) {
                // Jangan pernah menaik ke luar lembar: di atasnya ada teks
                // petunjuk pratinjau dan CSS yang bukan label isian.
                if (node.classList
                    && (node.classList.contains('page') || node.classList.contains('pspp-doc'))) break;
                let teks = '';
                let prev = node.previousSibling;
                while (prev) {
                    if (prev.nodeType === 3) {
                        teks = prev.textContent + teks;
                    } else if (prev.nodeType === 1 && !dilewati.has(prev.tagName)) {
                        // Jangan menyeberang ke isian lain: teks setelah isian
                        // sebelumnya adalah bagian kalimat yang sedang dicari.
                        if (prev.matches('[data-field]') || prev.querySelector('[data-field]')) break;
                        teks = (prev.textContent || '') + teks;
                    }
                    prev = prev.previousSibling;
                }
                teks = teks.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
                if (teks && !/^[\s.,:;*)+/\-]*$/.test(teks)) return teks;
                node = node.parentElement;
            }
            return '';
        }

        /** Ringkas teks menjadi label pendek sesuai gaya formulir B1. */
        function ringkasLabelFieldPspp(teks) {
            let t = String(teks || '')
                .replace(/\u00a0/g, ' ')
                .replace(/\*+\)?/g, ' ')
                .replace(/[.,;:]+$/g, '')
                .replace(/\s+/g, ' ')
                .trim();
            if (!t) return '';

            t = t.replace(/^[\s/)\-]+/, '').trim();
            const bagian = t.split(/(?:[.;:]\s+|,\s+)/).filter(Boolean);
            if (bagian.length > 1 && bagian[bagian.length - 1].length >= 3) {
                t = bagian[bagian.length - 1].trim();
            }
            t = t.replace(/\s+(?:sesuai|berdasarkan)\s+dengan\s+.*$/i, '').trim();

            let kata = t.split(' ').filter(Boolean);
            const buang = new Set([
                'pada', 'di', 'ke', 'dari', 'untuk', 'bagi', 'dengan', 'dan', 'atau',
                'serta', 'ini', 'itu', 'tersebut', 'wajib', 'bahwa', 'yaitu', 'yakni',
                'a.', 'b.', 'c.', 'd.', 'e.', 'f.', 'g.', 'h.', '1.', '2.', '3.', '4.', '5.',
            ]);
            while (kata.length > 1 && buang.has(kata[0].toLowerCase())) kata.shift();
            if (kata.length > 6) kata = kata.slice(-6);

            t = kata.join(' ').trim();
            if (t.length > 52) t = t.slice(0, 52).replace(/\s+\S*$/, '').trim();
            return t;
        }

        /** Label cadangan dari nama field, mis. pspp4_tanggal_penyerahan. */
        function labelDariKunciFieldPspp(key) {
            return String(key || '')
                .replace(/^pspp\d+_/i, '')
                .replace(/_sel_\d+$/i, '')
                .replace(/_?\d+$/i, '')
                .replace(/_/g, ' ')
                .replace(/\b\w/g, (c) => c.toUpperCase())
                .trim();
        }

        function cariLabelFieldPspp(field) {
            const rawKey = field.getAttribute('data-field') || '';
            const kunci = labelDariKunciFieldPspp(rawKey);
            const labelBuruk = (teks) => !teks
                || /^\d+[.)]?$/i.test(teks)
                || /pratinjau|panel kiri|langsung tampil/i.test(teks);
            // Nama field asli (bukan field otomatis) lebih rapi daripada
            // potongan kalimat panjang di sekitar isian.
            const kunciBaik = kunci
                && kunci.split(' ').length >= 2
                && !/^(?:Auto|Baris|Kolom)\s+\d+$/i.test(kunci)
                && !/^pspp\d+_/i.test(rawKey);

            // 0) Label eksplisit dari generator (paling dekat dengan blangko).
            //    Untuk isian tabel, pertahankan nama kolomnya: "Baris 1 —
            //    Nomor Register" jauh lebih jelas daripada hanya "Baris 1".
            const eksplisit = field.getAttribute('data-label') || '';
            if (/^Baris\s+\d+/i.test(eksplisit)) return eksplisit.trim();
            if (eksplisit) {
                const dariEksplisit = ringkasLabelFieldPspp(eksplisit);
                if (dariEksplisit && !labelBuruk(dariEksplisit)
                    && dariEksplisit.split(' ').length <= 6) return dariEksplisit;
            }

            // 1) Baris formulir: label di kiri (mis. "Nama", "Alamat").
            const baris = field.closest('.meta-row, .id-row, .pemberi-row, .row, tr');
            if (baris) {
                const label = baris.querySelector('.meta-label, .id-label, .pemberi-label, .label, th');
                if (label && !label.contains(field)) {
                    const teks = teksRingkasPspp(label);
                    if (teks) return teks;
                }
                if (baris.tagName === 'TR') {
                    const sel = field.closest('td');
                    if (sel) {
                        const idx = Array.from(baris.children).indexOf(sel);
                        const tabel = baris.closest('table');
                        const header = tabel?.querySelector('thead tr');
                        if (header && header.children[idx]) {
                            const teks = teksRingkasPspp(header.children[idx]);
                            if (teks) return teks;
                        }
                        const pertama = baris.children[0];
                        if (pertama && pertama !== sel) {
                            const teks = teksRingkasPspp(pertama);
                            if (teks) return teks;
                        }
                    }
                }
            }

            // 2) Teks tepat sebelum isian, kecuali nama field asli sudah jelas.
            const label = ringkasLabelFieldPspp(teksSebelumFieldPspp(field));
            const umum = /^(hari|hari ini|tanggal|bulan|tahun|pukul|berupa)$/i;
            if (kunciBaik && !umum.test(kunci)) return kunci;
            if (!labelBuruk(label) && !umum.test(label)) return label;
            if (kunci) {
                if (/^perbaikan$/i.test(kunci)) return 'Dokumen Perbaikan';
                if (/^nomor terima$/i.test(kunci)) return 'Nomor Tanda Terima';
                return kunci;
            }
            if (!labelBuruk(label)) return label;

            // 3) Placeholder yang deskriptif (bila bukan titik-titik).
            const ph = field.getAttribute('data-placeholder') || '';
            if (ph && !/^[.\s…]+$/.test(ph)) return ringkasLabelFieldPspp(ph);

            return kunci;
        }

        /* Panel kiri PSPP memakai section + grid seperti formulir B.1:
           satu label dan satu input per isian, tanpa blok kalimat inline. */

        function labelKolomTabel(table) {
            const rows = Array.from(table.querySelectorAll('thead tr'));
            if (!rows.length) return [];
            const grid = [];
            rows.forEach((tr, r) => {
                if (!grid[r]) grid[r] = [];
                let c = 0;
                Array.from(tr.children).forEach((cell) => {
                    while (grid[r][c] !== undefined) c++;
                    const rowspan = Math.max(1, parseInt(cell.getAttribute('rowspan') || '1', 10));
                    const colspan = Math.max(1, parseInt(cell.getAttribute('colspan') || '1', 10));
                    const teks = (cell.innerHTML || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').replace(/\*+/g, '').trim();
                    for (let dr = 0; dr < rowspan; dr++) {
                        if (!grid[r + dr]) grid[r + dr] = [];
                        for (let dc = 0; dc < colspan; dc++) grid[r + dr][c + dc] = teks;
                    }
                    c += colspan;
                });
            });
            const lebar = Math.max(0, ...grid.map((row) => row.length));
            const labels = [];
            for (let c = 0; c < lebar; c++) {
                let label = '';
                for (let r = grid.length - 1; r >= 0; r--) {
                    const teks = (grid[r] && grid[r][c]) || '';
                    if (teks && !/^jumlah$/i.test(teks)) {
                        label = teks;
                        break;
                    }
                }
                labels.push(label);
            }
            return labels;
        }

        /** Label pendek untuk kolom isian. */
        function ringkasLabelIsian(label, key) {
            const teks = String(label || '').replace(/\s+/g, ' ').trim();
            if (/cetak/i.test(teks)) return 'Cetak';
            if (/digital/i.test(teks)) return 'Digital';
            if (/jenis dokumen/i.test(teks)) return 'Dokumen';
            if (/^no$/i.test(teks)) return 'No';
            return teks || String(key || '');
        }

        /** Ambil sel (td/th) langsung dari satu baris tabel. */
        function selBarisTabel(tr) {
            return Array.from(tr ? tr.children : []).filter((el) => el.tagName === 'TD' || el.tagName === 'TH');
        }

        /** Cari isian [data-field] pada sel, termasuk bila sel itu sendiri isian. */
        function fieldDalamSel(sel) {
            if (!sel) return null;
            if (sel.matches && sel.matches('[data-field]')) return sel;
            return sel.querySelector('[data-field]');
        }

        /**
         * Tabel isian di panel kiri, disusun seperti foto referensi:
         * kolom Dokumen (nomor + nama) | kolom isian | Status | hapus baris.
         * Sel yang harus diisi diberi kotak putih + tanda "isi".
         */
        function renderTableKiriHtml(table) {
            const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector('tbody');
            if (!tbody) return '';
            const bodyRows = Array.from(tbody.querySelectorAll('tr')).filter((tr) => selBarisTabel(tr).length >= 2);
            if (!bodyRows.length) return '';
            const lebar = Math.max(...bodyRows.map((tr) => selBarisTabel(tr).length));
            if (lebar < 3) return '';

            const labels = labelKolomTabel(table);
            const kolomIsian = [];
            for (let c = 0; c < lebar; c++) {
                if (bodyRows.some((tr) => {
                    const sel = selBarisTabel(tr)[c];
                    return fieldDalamSel(sel);
                })) {
                    kolomIsian.push(c);
                }
            }
            if (!kolomIsian.length) return '';

            const barisPertama = bodyRows[0];
            const selPertama = selBarisTabel(barisPertama)[0];
            let kolomNomor = -1;
            if (selPertama
                && !fieldDalamSel(selPertama)
                && (/^no$/i.test(labels[0] || '')
                    || /^\d+$/.test((selPertama.textContent || '').trim())
                    || selPertama.classList.contains('td-no'))) {
                kolomNomor = 0;
            }

            let kolomLabel = -1;
            const kandidatLabel = kolomNomor === 0 ? 1 : 0;
            const selLabel = selBarisTabel(barisPertama)[kandidatLabel];
            if (selLabel
                && !fieldDalamSel(selLabel)
                && (selLabel.classList.contains('td-jenis') || /jenis dokumen/i.test(labels[kandidatLabel] || ''))) {
                kolomLabel = kandidatLabel;
            }

            let kolomStatus = -1;
            for (let c = lebar - 1; c >= 0; c--) {
                if (c === kolomNomor || c === kolomLabel || kolomIsian.includes(c)) continue;
                const sel = selBarisTabel(barisPertama)[c];
                if (!sel) break;
                const teks = (sel.textContent || '').replace(/\s+/g, ' ').trim();
                if (/^(lengkap|tidak lengkap)(\s*\/\s*(lengkap|tidak lengkap))?\*?\)?$/i.test(teks)
                    || sel.hasAttribute('data-sentra-status')) {
                    kolomStatus = c;
                }
                break;
            }

            let catatan = '';
            if (kolomStatus < 0) {
                for (let c = lebar - 1; c >= 0; c--) {
                    if (c === kolomNomor || c === kolomLabel || kolomIsian.includes(c)) continue;
                    const teks = (selBarisTabel(barisPertama)[c]?.textContent || '').replace(/\s+/g, ' ').trim();
                    if (teks) catatan = teks;
                    break;
                }
            }

            let tableId = table.getAttribute('data-sentra-table-id');
            if (!tableId) {
                tableId = 'pspp-tbl-' + Math.random().toString(36).slice(2, 9);
                table.setAttribute('data-sentra-table-id', tableId);
            }

            const kolomTampil = [];
            if (kolomLabel >= 0) {
                kolomTampil.push({ jenis: 'dokumen', label: 'Dokumen' });
            } else if (kolomNomor >= 0) {
                kolomTampil.push({ jenis: 'nomor', label: 'No' });
            }
            kolomIsian.forEach((c) => {
                kolomTampil.push({ jenis: 'isian', kolom: c, label: ringkasLabelIsian(labels[c], '') });
            });
            if (kolomStatus >= 0) {
                kolomTampil.push({ jenis: 'status', label: 'Status' });
            }

            const headHtml = `<tr>${kolomTampil.map((k) => `<th>${escapeHtmlText(k.label)}</th>`).join('')}<th class="sentra-col-aksi" aria-label="Aksi"></th></tr>`;

            const bodyHtml = bodyRows.map((tr) => {
                const selBaris = selBarisTabel(tr);
                const selHtml = kolomTampil.map((k) => {
                    if (k.jenis === 'dokumen') {
                        const no = kolomNomor >= 0 ? (selBaris[kolomNomor]?.textContent || '').trim() : '';
                        const teks = (selBaris[kolomLabel]?.textContent || '').replace(/\s+/g, ' ').trim();
                        return `<td class="sentra-td-dokumen">${escapeHtmlText((no ? no + '. ' : '') + teks)}</td>`;
                    }
                    if (k.jenis === 'nomor') {
                        return `<td class="sentra-td-nomor">${escapeHtmlText((selBaris[kolomNomor]?.textContent || '').trim())}</td>`;
                    }
                    if (k.jenis === 'isian') {
                        const sel = selBaris[k.kolom];
                        const fieldEl = fieldDalamSel(sel);
                        if (!fieldEl) {
                            const teks = (sel?.textContent || '').replace(/\s+/g, ' ').trim();
                            return teks ? `<td class="sentra-cell-static">${escapeHtmlText(teks)}</td>` : '<td></td>';
                        }
                        const key = fieldEl.getAttribute('data-field') || '';
                        const nilai = ambilNilaiFieldLembar(key);
                        const lebarInput = /uraian|keterangan|nama|alamat|agenda|tempat|pimpinan|dokumen|hari|tanggal/i.test(k.label);
                        return `<td class="sentra-cell-fill"><input type="text" class="sentra-form-input${lebarInput ? ' sentra-form-input--wide' : ''}" data-form-field="${escapeHtmlText(key)}" oninput="syncStructuredFieldToSheet(this)" placeholder="isi" value="${escapeHtmlText(nilai)}" aria-label="${escapeHtmlText(k.label)}" title="${escapeHtmlText(k.label)}"></td>`;
                    }
                    if (k.jenis === 'status') {
                        const sel = selBaris[kolomStatus];
                        if (sel && !sel.hasAttribute('data-sentra-ket-asli')) {
                            sel.setAttribute('data-sentra-ket-asli', (sel.textContent || '').replace(/\s+/g, ' ').trim());
                        }
                        const teks = (sel?.textContent || '').replace(/\s+/g, ' ').trim();
                        const attr = (sel?.getAttribute('data-sentra-status') || '').trim();
                        let status = '';
                        if (attr === 'Lengkap' || attr === 'Tidak Lengkap') {
                            status = attr;
                        } else if (/^tidak lengkap\*?\)?$/i.test(teks)) {
                            status = 'Tidak Lengkap';
                        } else if (/^lengkap\*?\)?$/i.test(teks)) {
                            status = 'Lengkap';
                        }
                        return `<td class="sentra-cell-status">
                            <div class="sentra-status-pilih" role="group" aria-label="Status kelengkapan">
                                <button type="button" class="sentra-status-btn is-lengkap${status === 'Lengkap' ? ' aktif' : ''}" data-status="Lengkap" onclick="pilihStatusBarisTabelKiri(this, 'Lengkap')" aria-pressed="${status === 'Lengkap' ? 'true' : 'false'}">Lengkap</button>
                                <button type="button" class="sentra-status-btn is-tidak${status === 'Tidak Lengkap' ? ' aktif' : ''}" data-status="Tidak Lengkap" onclick="pilihStatusBarisTabelKiri(this, 'Tidak Lengkap')" aria-pressed="${status === 'Tidak Lengkap' ? 'true' : 'false'}">Tidak Lengkap</button>
                            </div>
                        </td>`;
                    }
                    return '<td></td>';
                }).join('');
                return `<tr>${selHtml}<td class="sentra-col-aksi"><button type="button" class="sentra-row-delete" onclick="hapusBarisTabelKiri(this)" title="Hapus baris ini" aria-label="Hapus baris"><i class="fa-solid fa-trash"></i></button></td></tr>`;
            }).join('');

            const minWidth = Math.max(360, kolomTampil.length * 96 + 44);
            return `<div class="sentra-table-wrap" data-sentra-table-id="${escapeHtmlText(tableId)}">
                <div class="sentra-table-scroll">
                    <table class="sentra-table sentra-table--form" style="min-width:${minWidth}px">
                        <thead>${headHtml}</thead>
                        <tbody>${bodyHtml}</tbody>
                    </table>
                </div>
                ${catatan ? `<p class="sentra-table-note">Keterangan: ${escapeHtmlText(catatan)}</p>` : ''}
                <button type="button" class="sentra-add-row" onclick="tambahBarisTabelKiri(this)"><i class="fa-solid fa-plus"></i> Tambah Baris</button>
            </div>`;
        }

        /** Cari tabel pratinjau dari id tabel kiri. */
        function tabelPratinjauDariTombol(tombol) {
            const wrap = tombol ? tombol.closest('.sentra-table-wrap') : null;
            const id = wrap ? wrap.getAttribute('data-sentra-table-id') : '';
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!id || !container) return { wrap, table: null };
            return { wrap, table: container.querySelector(`table[data-sentra-table-id="${id}"]`) };
        }

        /** Cek apakah sebuah baris adalah penutup "dan seterusnya"/"dst". */
        function barisAdalahDst(baris) {
            const selSel = baris.querySelectorAll('td');
            for (let j = 0; j < selSel.length; j++) {
                if (/dan seterusnya|^dst\b/i.test((selSel[j].textContent || '').trim())) return true;
            }
            return false;
        }

        /** Tambah satu baris pada tabel kiri + pratinjau. */
        function tambahBarisTabelKiri(tombol) {
            const { wrap, table } = tabelPratinjauDariTombol(tombol);
            if (!wrap || !table) return;
            const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector('tbody');
            if (!tbody) return;
            const daftarBaris = Array.from(tbody.querySelectorAll('tr'));

            // Deteksi baris penutup "dan seterusnya....." (biasanya baris terakhir).
            // Scan SEMUA sel dalam baris (bukan cuma td.td-jenis), karena di beberapa
            // formulir (mis. PSPP14) tulisan "dan seterusnya"/"dst" berada di kolom
            // "No" atau kolom lain, bukan di td.td-jenis.
            let indeksDst = -1;
            for (let i = daftarBaris.length - 1; i >= 0; i--) {
                if (barisAdalahDst(daftarBaris[i])) {
                    indeksDst = i;
                    break;
                }
            }

            // Sumber kloning: baris sebelum "dan seterusnya" (jika ada), atau
            // baris terakhir yang punya [data-field] bila tidak ada baris dst.
            // Cari sumber yang bukan sendiri baris dst (hindari kloning baris dst
            // bila terdapat beberapa baris dst berurutan).
            let sumber = null;
            if (indeksDst > 0) {
                for (let i = indeksDst - 1; i >= 0; i--) {
                    if (!barisAdalahDst(daftarBaris[i])) {
                        sumber = daftarBaris[i];
                        break;
                    }
                }
                if (!sumber) sumber = daftarBaris[indeksDst - 1]; // fallback
            } else {
                for (let i = daftarBaris.length - 1; i >= 0; i--) {
                    if (!barisAdalahDst(daftarBaris[i]) && daftarBaris[i].querySelector('[data-field]')) {
                        sumber = daftarBaris[i];
                        break;
                    }
                }
            }
            if (!sumber) return;

            let labelBaru = '';
            if (sumber.querySelector('td.td-jenis')) {
                const jawab = window.prompt('Nama dokumen untuk baris baru:', '');
                if (jawab === null) return;
                labelBaru = jawab.trim();
                if (!labelBaru) {
                    if (typeof window.showToast === 'function') window.showToast('Nama dokumen belum diisi.');
                    return;
                }
            }

            const salinan = sumber.cloneNode(true);
            const cap = Date.now().toString(36);
            let urut = 1;
            salinan.querySelectorAll('[data-field]').forEach((el) => {
                const lama = el.getAttribute('data-field') || 'tambahan';
                let key = `${lama}_t${cap}_${urut++}`;
                while (document.querySelector(`[data-field="${key}"]`)) key += 'x';
                el.setAttribute('data-field', key);
                el.removeAttribute('contenteditable');
                el.textContent = '';
            });
            salinan.querySelectorAll('td.td-ket').forEach((el) => {
                el.removeAttribute('data-sentra-status');
                const asli = el.getAttribute('data-sentra-ket-asli');
                if (asli) el.textContent = asli;
                el.classList.remove('sentra-ket-tidak-lengkap');
            });
            if (labelBaru) {
                const selJenis = salinan.querySelector('td.td-jenis');
                if (selJenis) selJenis.textContent = labelBaru;
            }

            // Sisipkan baris baru SEBELUM baris "dan seterusnya" (jika ada),
            // supaya penutup dst tetap berada di baris paling bawah dan nomornya
            // ikut berjalan (1, 2, …, N, dst).
            const barisDst = indeksDst >= 0 ? daftarBaris[indeksDst] : null;
            if (barisDst && barisDst.parentNode === tbody) {
                barisDst.parentNode.insertBefore(salinan, barisDst);
            } else {
                tbody.appendChild(salinan);
            }

            // Renumber semua baris (1, 2, …, N; dst tetap di akhir dan tidak di-nomor).
            Array.from(tbody.querySelectorAll('tr')).forEach((baris, i) => {
                if (barisAdalahDst(baris)) return;
                const no = baris.querySelector('td.td-no');
                if (no) {
                    no.textContent = String(i + 1);
                    return;
                }
                const selPertamaBaris = selBarisTabel(baris)[0];
                if (selPertamaBaris && !fieldDalamSel(selPertamaBaris) && /^\d+$/.test((selPertamaBaris.textContent || '').trim())) {
                    selPertamaBaris.textContent = String(i + 1);
                }
            });
            wrap.outerHTML = renderTableKiriHtml(table);
        }

        /** Hapus satu baris tabel kiri + pratinjau. */
        function hapusBarisTabelKiri(tombol) {
            const { wrap, table } = tabelPratinjauDariTombol(tombol);
            const barisKiri = tombol ? tombol.closest('tr') : null;
            if (!wrap || !table || !barisKiri) return;
            const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector('tbody');
            if (!tbody) return;
            const kunci = barisKiri.querySelector('[data-form-field]')?.getAttribute('data-form-field') || '';
            let barisPratinjau = null;
            if (kunci) {
                const sel = table.querySelector(`[data-field="${kunci}"]`);
                barisPratinjau = sel ? sel.closest('tr') : null;
            }
            if (!barisPratinjau) {
                const idx = Array.from(barisKiri.parentElement.children).indexOf(barisKiri);
                barisPratinjau = tbody.querySelectorAll('tr')[idx] || null;
            }
            if (!barisPratinjau) return;
            if (tbody.querySelectorAll('tr').length <= 1) {
                if (typeof window.showToast === 'function') window.showToast('Minimal satu baris harus ada.');
                return;
            }
            if (!window.confirm('Hapus baris ini? Isian pada baris tersebut ikut hilang.')) return;
            barisPratinjau.remove();
            Array.from(tbody.querySelectorAll('tr')).forEach((baris, i) => {
                const no = baris.querySelector('td.td-no');
                if (no) {
                    no.textContent = String(i + 1);
                    return;
                }
                const selPertamaBaris = selBarisTabel(baris)[0];
                if (selPertamaBaris && !fieldDalamSel(selPertamaBaris) && /^\d+$/.test((selPertamaBaris.textContent || '').trim())) {
                    selPertamaBaris.textContent = String(i + 1);
                }
            });
            wrap.outerHTML = renderTableKiriHtml(table);
        }

        /**
         * Terapkan status pada baris tabel kiri dan sel keterangan pratinjau.
         *
         * @param {Element} el tombol/select di baris kiri
         * @param {string} nilai "Lengkap" | "Tidak Lengkap"
         * @param {boolean} bolehBatal klik tombol yang aktif lagi = batalkan
         */
        function setStatusBarisTabelKiri(el, nilai, bolehBatal) {
            const { table } = tabelPratinjauDariTombol(el);
            const barisKiri = el ? el.closest('tr') : null;
            if (!table || !barisKiri) return;
            const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector('tbody');
            if (!tbody) return;
            const kunci = barisKiri.querySelector('[data-form-field]')?.getAttribute('data-form-field') || '';
            let baris = null;
            if (kunci) {
                const sel = table.querySelector(`[data-field="${kunci}"]`);
                baris = sel ? sel.closest('tr') : null;
            }
            if (!baris) {
                const idx = Array.from(barisKiri.parentElement.children).indexOf(barisKiri);
                baris = tbody.querySelectorAll('tr')[idx] || null;
            }
            if (!baris) return;
            let selKet = baris.querySelector('td.td-ket');
            if (!selKet) {
                const selBaris = selBarisTabel(baris);
                selKet = selBaris[selBaris.length - 1];
            }
            if (!selKet) return;

            const statusSekarang = (selKet.getAttribute('data-sentra-status') || '').trim();
            const nilaiBaru = bolehBatal && nilai === statusSekarang ? '' : nilai;
            const asli = (selKet.getAttribute('data-sentra-ket-asli') || 'Lengkap/Tidak Lengkap*)')
                .replace(/\s+/g, ' ').trim();
            const bisaPilih = /^(lengkap\s*\/\s*tidak lengkap|lengkap|tidak lengkap)\*?\)?$/i.test(asli);

            if (bisaPilih) {
                if (!nilaiBaru) {
                    selKet.removeAttribute('data-sentra-status');
                    selKet.textContent = asli;
                    selKet.classList.remove('sentra-ket-tidak-lengkap');
                } else {
                    selKet.setAttribute('data-sentra-status', nilaiBaru);
                    const lengkapCoret = nilaiBaru === 'Tidak Lengkap' ? ' dicoret' : '';
                    const tidakCoret = nilaiBaru === 'Lengkap' ? ' dicoret' : '';
                    selKet.innerHTML = `<span class="sentra-status-opsi sentra-status-lengkap${lengkapCoret}">Lengkap</span><span class="sentra-status-pemisah"> / </span><span class="sentra-status-opsi sentra-status-tidak${tidakCoret}">Tidak Lengkap</span>*)`;
                    selKet.classList.toggle('sentra-ket-tidak-lengkap', nilaiBaru === 'Tidak Lengkap');
                }
            } else if (nilaiBaru) {
                selKet.setAttribute('data-sentra-status', nilaiBaru);
            } else {
                selKet.removeAttribute('data-sentra-status');
            }

            barisKiri.querySelectorAll('.sentra-status-btn').forEach((btn) => {
                const aktif = btn.getAttribute('data-status') === nilaiBaru;
                btn.classList.toggle('aktif', aktif);
                btn.setAttribute('aria-pressed', aktif ? 'true' : 'false');
            });
            if (el.tagName === 'SELECT') {
                el.classList.toggle('is-lengkap', nilaiBaru === 'Lengkap');
                el.classList.toggle('is-tidak', nilaiBaru === 'Tidak Lengkap');
            }
        }

        /** Tombol pilihan status di panel kiri. */
        function pilihStatusBarisTabelKiri(tombol, nilai) {
            setStatusBarisTabelKiri(tombol, nilai, true);
        }

        /** Kompatibilitas: select status lama. */
        function ubahStatusBarisTabelKiri(select) {
            if (!select) return;
            setStatusBarisTabelKiri(select, select.value, false);
        }






        /* ============================================================
           EDITOR PSPP EXACT — disalin dari editor_formulir_pspp_bawaslu
           Panel kiri mengikuti persis seksi/label/field editor HTML.
           Bagian pemilih formulir/file TIDAK disertakan (sudah ada di SENTRA).
           ============================================================ */
        function pastangCssEditorPspp() {
            if (document.getElementById('pspp-editor-exact-style')) return;
            const st = document.createElement('style');
            st.id = 'pspp-editor-exact-style';
            st.textContent = "\n.pspp-editor-exact *{\n      box-sizing: border-box;\n      margin: 0;\n      padding: 0;\n    }\n.pspp-editor-exact{\n      --bg-workspace: #6c7a89;\n      --bg-editor: #ffffff;\n      --border-soft: #e2e8f0;\n      --border-input: #cbd5e1;\n      --text-main: #0f172a;\n      --text-muted: #64748b;\n      --crimson: #b91c1c;\n      --crimson-hover: #991b1b;\n      --emerald: #059669;\n      --emerald-bg: #ecfdf5;\n      --danger-bg: #fef2f2;\n      --highlight: #e0f2fe;\n    }\n.pspp-editor-exact,.pspp-editor-exact{\n      height: 100%;\n      font-family: \"Inter\", -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif;\n      color: var(--text-main);\n      background: var(--bg-workspace);\n      -webkit-print-color-adjust: exact;\n      print-color-adjust: exact;\n    }\n.pspp-editor-exact .split-layout{\n      display: flex;\n      width: 100%;\n      height: 100vh;\n      overflow: hidden;\n    }\n.pspp-editor-exact .left-panel{\n      width: 44%;\n      min-width: 360px;\n      max-width: 600px;\n      height: 100%;\n      background: var(--bg-editor);\n      border-right: 1px solid #cbd5e1;\n      display: flex;\n      flex-direction: column;\n      overflow: hidden;\n      z-index: 2;\n    }\n.pspp-editor-exact .editor-top{\n      padding: 16px 20px 14px;\n      border-bottom: 1px solid var(--border-soft);\n      background: #f8fafc;\n      flex-shrink: 0;\n    }\n.pspp-editor-exact .selector-row{\n      display: flex;\n      gap: 8px;\n      align-items: center;\n      margin-bottom: 10px;\n    }\n.pspp-editor-exact .form-select{\n      flex: 1;\n      height: 38px;\n      padding: 0 12px;\n      border: 1px solid var(--border-input);\n      border-radius: 8px;\n      font-size: 13.5px;\n      font-weight: 600;\n      color: var(--text-main);\n      background: #ffffff;\n      cursor: pointer;\n      outline: none;\n    }\n.pspp-editor-exact .form-select:focus{\n      border-color: var(--crimson);\n      box-shadow: 0 0 0 2px rgba(185, 28, 28, 0.12);\n    }\n.pspp-editor-exact .btn{\n      height: 36px;\n      padding: 0 13px;\n      border-radius: 8px;\n      font-size: 12.5px;\n      font-weight: 600;\n      cursor: pointer;\n      border: 1px solid transparent;\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      gap: 6px;\n      transition: background 0.15s, border-color 0.15s, color 0.15s;\n      white-space: nowrap;\n    }\n.pspp-editor-exact .btn-outline{\n      background: #ffffff;\n      border-color: var(--border-input);\n      color: #334155;\n    }\n.pspp-editor-exact .btn-outline:hover{\n      background: #f1f5f9;\n    }\n.pspp-editor-exact .btn-primary{\n      background: var(--crimson);\n      color: #ffffff;\n    }\n.pspp-editor-exact .btn-primary:hover{\n      background: var(--crimson-hover);\n    }\n.pspp-editor-exact .editor-meta{\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 10px;\n    }\n.pspp-editor-exact .editor-title{\n      font-size: 16px;\n      font-weight: 700;\n      color: var(--text-main);\n      line-height: 1.25;\n    }\n.pspp-editor-exact .editor-actions{\n      display: flex;\n      gap: 6px;\n      flex-shrink: 0;\n    }\n.pspp-editor-exact .editor-body{\n      flex: 1;\n      overflow-y: auto;\n      padding: 18px 20px 32px;\n    }\n.pspp-editor-exact .sec-block{\n      margin-bottom: 20px;\n      padding-bottom: 18px;\n      border-bottom: 1px solid var(--border-soft);\n    }\n.pspp-editor-exact .sec-block:last-child{\n      border-bottom: none;\n      margin-bottom: 0;\n    }\n.pspp-editor-exact .sec-heading{\n      font-size: 11px;\n      font-weight: 700;\n      text-transform: uppercase;\n      letter-spacing: 0.06em;\n      color: var(--text-muted);\n      margin-bottom: 12px;\n    }\n.pspp-editor-exact .grid-2{\n      display: grid;\n      grid-template-columns: 1fr 1fr;\n      gap: 10px;\n    }\n.pspp-editor-exact .grid-3{\n      display: grid;\n      grid-template-columns: 1fr 1fr 1fr;\n      gap: 8px;\n    }\n.pspp-editor-exact .field{\n      margin-bottom: 10px;\n    }\n.pspp-editor-exact .field:last-child{\n      margin-bottom: 0;\n    }\n.pspp-editor-exact .field label{\n      display: block;\n      font-size: 12px;\n      font-weight: 600;\n      color: #334155;\n      margin-bottom: 4px;\n    }\n.pspp-editor-exact .field input[type=\"text\"],.pspp-editor-exact .field input[type=\"number\"],.pspp-editor-exact .field select,.pspp-editor-exact .field textarea{\n      width: 100%;\n      padding: 8px 10px;\n      border: 1px solid var(--border-input);\n      border-radius: 7px;\n      font-size: 13px;\n      font-family: inherit;\n      color: var(--text-main);\n      background: #ffffff;\n      outline: none;\n      transition: border-color 0.15s, box-shadow 0.15s;\n    }\n.pspp-editor-exact .field textarea{\n      min-height: 64px;\n      resize: vertical;\n      line-height: 1.4;\n    }\n.pspp-editor-exact .field input:focus,.pspp-editor-exact .field select:focus,.pspp-editor-exact .field textarea:focus{\n      border-color: var(--crimson);\n      box-shadow: 0 0 0 2px rgba(185, 28, 28, 0.12);\n    }\n.pspp-editor-exact .dyn-header{\n      display: grid;\n      gap: 6px;\n      padding: 6px 8px;\n      background: #f1f5f9;\n      border-radius: 6px;\n      font-size: 11px;\n      font-weight: 700;\n      color: #475569;\n      margin-bottom: 8px;\n    }\n.pspp-editor-exact .dyn-row{\n      display: grid;\n      gap: 6px;\n      align-items: center;\n      padding: 7px 6px;\n      border-bottom: 1px solid #f1f5f9;\n    }\n.pspp-editor-exact .dyn-row input[type=\"text\"],.pspp-editor-exact .dyn-row input[type=\"number\"]{\n      width: 100%;\n      padding: 6px 8px;\n      border: 1px solid var(--border-input);\n      border-radius: 6px;\n      font-size: 12.5px;\n      font-family: inherit;\n      color: var(--text-main);\n      outline: none;\n    }\n.pspp-editor-exact .dyn-row input:focus{\n      border-color: var(--crimson);\n    }\n.pspp-editor-exact .dyn-cols-verif{\n      grid-template-columns: 1fr 52px 52px 92px 30px;\n    }\n.pspp-editor-exact .dyn-cols-tanda{\n      grid-template-columns: 1fr 48px 48px 96px 30px;\n    }\n.pspp-editor-exact .dyn-cols-bukti{\n      grid-template-columns: 1fr 1fr 30px;\n    }\n.pspp-editor-exact .dyn-cols-simple{\n      grid-template-columns: 28px 1fr 30px;\n    }\n.pspp-editor-exact .dyn-cols-jadwal{\n      grid-template-columns: 1fr 68px 1fr 1fr 1fr 30px;\n    }\n.pspp-editor-exact .a4-page.landscape{\n      aspect-ratio: 1737 / 1241;\n      max-width: 860px;\n    }\n.pspp-editor-exact .a4-page.landscape .a4-inner{\n      padding: 4.2% 6% 4.5% 6%;\n      font-size: clamp(7.4px, 1.48cqw, 12.6px);\n    }\n.pspp-editor-exact .box-table{\n      width: 100%;\n      border-collapse: collapse;\n      table-layout: fixed;\n      margin-bottom: 2.5%;\n    }\n.pspp-editor-exact .box-table td,.pspp-editor-exact .box-table th{\n      border: 0.85px solid #000000;\n      padding: 6px 8px;\n      vertical-align: top;\n      font-weight: 400;\n    }\n.pspp-editor-exact .status-toggle{\n      height: 30px;\n      border-radius: 999px;\n      border: none;\n      font-size: 11px;\n      font-weight: 700;\n      cursor: pointer;\n      padding: 0 8px;\n      color: #ffffff;\n      transition: opacity 0.15s;\n      white-space: nowrap;\n    }\n.pspp-editor-exact .status-toggle.lengkap{\n      background: var(--emerald);\n    }\n.pspp-editor-exact .status-toggle.tidak{\n      background: var(--crimson);\n    }\n.pspp-editor-exact .btn-del{\n      width: 30px;\n      height: 30px;\n      border-radius: 6px;\n      border: none;\n      background: #dc2626;\n      color: #ffffff;\n      cursor: pointer;\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      font-size: 13px;\n      transition: background 0.15s;\n      flex-shrink: 0;\n    }\n.pspp-editor-exact .btn-del:hover{\n      background: #b91c1c;\n    }\n.pspp-editor-exact .btn-add{\n      width: 100%;\n      margin-top: 10px;\n      height: 36px;\n      border: 1.5px dashed #94a3b8;\n      border-radius: 8px;\n      background: #f8fafc;\n      color: #334155;\n      font-size: 12.5px;\n      font-weight: 600;\n      cursor: pointer;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      gap: 6px;\n      transition: all 0.15s;\n    }\n.pspp-editor-exact .btn-add:hover{\n      border-color: var(--crimson);\n      color: var(--crimson);\n      background: #fef2f2;\n    }\n.pspp-editor-exact .subcard{\n      background: #f8fafc;\n      border: 1px solid var(--border-soft);\n      border-radius: 8px;\n      padding: 10px 12px;\n      margin-bottom: 10px;\n    }\n.pspp-editor-exact .subcard-title{\n      font-size: 12px;\n      font-weight: 700;\n      color: #1e293b;\n      margin-bottom: 8px;\n    }\n.pspp-editor-exact .check-item{\n      display: flex;\n      align-items: flex-start;\n      gap: 8px;\n      padding: 6px 8px;\n      border-radius: 6px;\n      cursor: pointer;\n      font-size: 12.5px;\n      line-height: 1.35;\n      color: #1e293b;\n    }\n.pspp-editor-exact .check-item:hover{\n      background: #f8fafc;\n    }\n.pspp-editor-exact .check-item input{\n      margin-top: 2px;\n      accent-color: var(--crimson);\n    }\n.pspp-editor-exact .right-panel{\n      flex: 1;\n      height: 100%;\n      background: var(--bg-workspace);\n      overflow-y: auto;\n      padding: 20px 24px 40px;\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n    }\n.pspp-editor-exact .preview-pill{\n      display: inline-flex;\n      align-items: center;\n      gap: 8px;\n      background: rgba(15, 23, 42, 0.35);\n      color: #f8fafc;\n      font-size: 12px;\n      font-weight: 500;\n      padding: 6px 14px;\n      border-radius: 999px;\n      margin-bottom: 16px;\n      flex-shrink: 0;\n    }\n.pspp-editor-exact .preview-dot{\n      width: 8px;\n      height: 8px;\n      border-radius: 50%;\n      background: #34d399;\n    }\n.pspp-editor-exact .preview-pages{\n      width: 100%;\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      gap: 22px;\n    }\n.pspp-editor-exact .a4-page{\n      width: 100%;\n      max-width: 760px;\n      aspect-ratio: 1241 / 1737;\n      container-type: inline-size;\n      background: #ffffff;\n      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.28);\n      position: relative;\n      color: #000000;\n      font-family: \"Bookman Old Style\", \"URW Bookman\", \"TeX Gyre Bonum\", Georgia, \"Times New Roman\", serif;\n      page-break-after: always;\n    }\n.pspp-editor-exact .a4-page:last-child{\n      page-break-after: auto;\n    }\n.pspp-editor-exact .a4-inner{\n      width: 100%;\n      height: 100%;\n      padding: 5.5% 11.5% 6% 12%;\n      font-size: clamp(7.8px, 1.82cqw, 13.8px);\n      line-height: 1.42;\n      overflow: hidden;\n    }\n.pspp-editor-exact .a4-inner.pad-top-std{\n      padding-top: 11%;\n    }\n.pspp-editor-exact .doc-kop{\n      width: 33%;\n      margin-left: -2.5%;\n      margin-bottom: 4.5%;\n    }\n.pspp-editor-exact .doc-kop img{\n      width: 100%;\n      height: auto;\n      display: block;\n    }\n.pspp-editor-exact .doc-garuda{\n      width: 16.5%;\n      margin: 0 auto 3%;\n    }\n.pspp-editor-exact .doc-garuda img{\n      width: 100%;\n      height: auto;\n      display: block;\n    }\n.pspp-editor-exact .doc-center{\n      text-align: center;\n    }\n.pspp-editor-exact .doc-underline{\n      display: inline-block;\n      border-bottom: 1.2px solid #000000;\n      padding-bottom: 1px;\n    }\n.pspp-editor-exact .doc-justify{\n      text-align: justify;\n    }\n.pspp-editor-exact .doc-indent{\n      text-indent: 6%;\n    }\n.pspp-editor-exact .hl{\n      background: var(--highlight);\n      border-radius: 2px;\n      padding: 0 2px;\n    }\n.pspp-editor-exact .doc-kv-row{\n      display: flex;\n      align-items: baseline;\n      line-height: 1.38;\n    }\n.pspp-editor-exact .doc-kv-label{\n      width: 30%;\n      flex-shrink: 0;\n    }\n.pspp-editor-exact .doc-kv-colon{\n      width: 3%;\n      flex-shrink: 0;\n    }\n.pspp-editor-exact .doc-kv-val{\n      flex: 1;\n    }\n.pspp-editor-exact .doc-table{\n      width: 100%;\n      border-collapse: collapse;\n      table-layout: fixed;\n      font-size: clamp(6.5px, 1.42cqw, 10.8px);\n      line-height: 1.25;\n      margin: 3.5% 0;\n    }\n.pspp-editor-exact .doc-table th,.pspp-editor-exact .doc-table td{\n      border: 0.85px solid #000000;\n      padding: 3px 6px;\n      font-weight: 400;\n      vertical-align: middle;\n    }\n.pspp-editor-exact .doc-table thead th{\n      background-color: #b6dde8;\n      text-align: center;\n    }\n.pspp-editor-exact .doc-table td.c{\n      text-align: center;\n    }\n.pspp-editor-exact .doc-table td.l{\n      text-align: left;\n    }\n.pspp-editor-exact .doc-table td.status-tidak{\n      background-color: #fee2e2;\n    }\n.pspp-editor-exact .doc-table td.status-lengkap{\n      background-color: #f0f9ff;\n    }\n.pspp-editor-exact .doc-sig-grid{\n      display: flex;\n      justify-content: space-between;\n      margin-top: 6%;\n    }\n.pspp-editor-exact .doc-sig-box{\n      width: 44%;\n    }\n.pspp-editor-exact .doc-sig-right{\n      margin-left: 52%;\n      margin-top: 5%;\n    }\n.pspp-editor-exact .doc-meterai{\n      width: 48%;\n      height: clamp(36px, 8.5cqw, 64px);\n      border: 0.9px solid #000000;\n      margin: 6% 0;\n    }\n.pspp-editor-exact .doc-majelis-grid{\n      display: grid;\n      grid-template-columns: 1fr 1fr 1fr;\n      text-align: center;\n      margin-top: 4%;\n      gap: 8px;\n    }\n.pspp-editor-exact .doc-sig-space{\n      height: clamp(40px, 10cqw, 76px);\n    }\n.pspp-editor-exact .toast{\n      position: fixed;\n      bottom: 18px;\n      left: 18px;\n      background: #0f172a;\n      color: #ffffff;\n      padding: 9px 14px;\n      border-radius: 8px;\n      font-size: 12.5px;\n      font-weight: 500;\n      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);\n      opacity: 0;\n      pointer-events: none;\n      transform: translateY(8px);\n      transition: opacity 0.2s, transform 0.2s;\n      z-index: 50;\n    }\n.pspp-editor-exact .toast.show{\n      opacity: 1;\n      transform: translateY(0);\n    }\n\n    \n    \n\n    \n    \n  ";
            document.head.appendChild(st);
        }

        function esc(str) {
      return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

    function v(val, fallback) {
      const s = (val == null ? "" : String(val)).trim();
      if (!s) return esc(fallback);
      return `<span class="hl">${esc(s)}</span>`;
    }

    function showToast(msg) {
      const t = document.getElementById("toast");
      t.textContent = msg;
      t.classList.add("show");
      clearTimeout(showToast._tid);
      showToast._tid = setTimeout(() => t.classList.remove("show"), 2000);
    }

    function getDefaultState() {
      return {
        pspp2: {
          nomor: "001/SKK/XI/2026",
          p1_nama: "Ahmad Fauzi",
          p1_jabatan: "Ketua Partai Politik",
          p1_ttl: "Pasuruan, 14 Mei 1982",
          p1_wn: "Indonesia",
          p1_pekerjaan: "Swasta",
          p1_alamat: "Jl. Pahlawan No. 12, Kota Pasuruan",
          p2_nama: "Budi Santoso",
          p2_jabatan: "Sekretaris Partai Politik",
          p2_ttl: "Pasuruan, 20 Agustus 1985",
          p2_wn: "Indonesia",
          p2_pekerjaan: "Wiraswasta",
          p2_alamat: "Jl. Panglima Sudirman No. 45, Kota Pasuruan",
          kuasa: ["Hendra Wijaya, S.H., M.H.", "Rina Kusuma, S.H.", "Dedi Prasetyo, S.H."],
          alamat_kantor: "Jl. Veteran No. 88, Kota Pasuruan",
          tanggal_ttd: "12 November 2026",
          ttd_pemberi: "Ahmad Fauzi",
          ttd_penerima: "Hendra Wijaya, S.H., M.H."
        },
        pspp3: {
          nomor: "001/PS.PNM.LG/16.05/XI/2026",
          hari: "Senin",
          tanggal: "10",
          bulan: "November",
          tahun: "2026",
          pukul: "10.15 WIB",
          jenis_dok: "permohonan Pemohon",
          nama_list: ["Ahmad Fauzi"],
          sebagai: "Pemohon",
          diserahkan_oleh: "Hendra Wijaya, S.H.",
          cara_serah: "langsung",
          rows: [
            { jenis: "Permohonan Pemohon / Jawaban Termohon / Permohonan Pihak terkait", cetak: "2", digital: "1", ket: "Asli / pdf" },
            { jenis: "Kartu Tanda Penduduk Pemohon", cetak: "1", digital: "1", ket: "Fotocopy / pdf" },
            { jenis: "Objek Sengketa", cetak: "1", digital: "1", ket: "Fotocopy / pdf" },
            { jenis: "Alat Bukti", cetak: "1", digital: "1", ket: "Fotocopy / pdf" },
            { jenis: "Daftar Alat Bukti", cetak: "1", digital: "1", ket: "Asli / doc" },
            { jenis: "Surat Kuasa Khusus ****)", cetak: "1", digital: "1", ket: "Asli" },
            { jenis: "Kartu Tanda Penduduk Kuasa Hukum ****)", cetak: "1", digital: "1", ket: "Fotocopy" },
            { jenis: "Kartu Advokat ****)", cetak: "1", digital: "1", ket: "Fotocopy" },
            { jenis: "Berita Acara Sumpah Advokat/SuratKeterangan Sumpah ****)", cetak: "1", digital: "1", ket: "Fotocopy" },
            { jenis: "dan seterusnya.....", cetak: "", digital: "", ket: "" }
          ],
          menyerahkan_nama: "Hendra Wijaya, S.H.",
          petugas_nama: "Siti Aminah"
        },
        pspp4: {
          hari: "Senin",
          tanggal: "10",
          bulan: "November",
          tahun: "2026",
          pukul: "10.30 WIB",
          instansi: "Bawaslu Kota Pasuruan",
          nomor_tt: "001/PS.PNM/XI/2026",
          rows: [
            { jenis: "Permohonan Pemohon", cetak: "2", digital: "1", status: "Lengkap" },
            { jenis: "Kartu Tanda Penduduk Pemohon", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Objek Sengketa", cetak: "1", digital: "0", status: "Tidak Lengkap" },
            { jenis: "Alat Bukti", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Daftar Alat Bukti", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Surat Kuasa Khusus *****)", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Kartu Tanda Penduduk Kuasa Hukum *****)", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Kartu Advokat *****)", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Berita Acara Sumpah Advokat/Surat Keterangan Sumpah *****)", cetak: "1", digital: "1", status: "Lengkap" }
          ],
          status_hasil: "tidak lengkap",
          alasan_tolak: "objek sengketa yang dikecualikan",
          perbaikan_materiel: "kelengkapan salinan digital Objek Sengketa",
          tanggal_batas: "13 November 2026",
          tampilkan_lengkap: false,
          jabatan_ttd: "Ketua/anggota",
          nama_ttd: "M. Ridwan, S.H."
        },
        pspp5: {
          hari: "Kamis",
          tanggal: "13",
          bulan: "November",
          tahun: "2026",
          pukul: "14.00 WIB",
          instansi: "Bawaslu Kota Pasuruan",
          nomor_tt: "001/PS.PNM/XI/2026",
          rows: [
            { jenis: "Permohonan Pemohon", cetak: "2", digital: "1", status: "Lengkap" },
            { jenis: "Kartu Tanda Penduduk Pemohon", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Objek Sengketa", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Alat Bukti", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Daftar Alat Bukti", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Surat Kuasa Khusus *****)", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Kartu Tanda Penduduk Kuasa Hukum *****)", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Kartu Advokat *****)", cetak: "1", digital: "1", status: "Lengkap" },
            { jenis: "Berita Acara Sumpah Advokat/Surat Keterangan Sumpah *****)", cetak: "1", digital: "1", status: "Lengkap" }
          ],
          memenuhi: "telah",
          register: "dapat diregister",
          catatan: "Seluruh berkas perbaikan telah lengkap sesuai hasil pleno",
          jabatan_ttd: "Ketua/Anggota (a.n. Ketua)",
          nama_ttd: "M. Ridwan, S.H."
        },
        pspp6: {
          ba_verif: "001/BA-VER/XI/2026",
          tanggal: "13",
          bulan: "November",
          tahun: "2026",
          nomor_tt: "001/PS.PNM/XI/2026",
          p1_nama: "Ahmad Fauzi / Swasta",
          p1_wn: "Indonesia",
          p1_alamat: "Jl. Pahlawan No. 12, Kota Pasuruan",
          p1_telp: "0812-3456-7890",
          p1_email: "ahmad@email.com",
          p2_nama: "",
          p2_wn: "",
          p2_alamat: "",
          p2_telp: "",
          p2_email: "",
          syarat: "memenuhi",
          status_reg: "dapat diregister",
          instansi: "Bawaslu Kota Pasuruan",
          pasal: "16",
          ayat: "2",
          perbawaslu_no: "9",
          perbawaslu_tahun: "2022",
          nomor_reg: "001/PS.REG/16.05/XI/2026",
          tanggal_ttd: "14 November 2026",
          nama_ttd: "M. Ridwan, S.H."
        },
        pspp7: {
          tanggal: "13",
          bulan: "November",
          tahun: "2026",
          nomor_tt: "002/PS.PNM/XI/2026",
          p1_nama: "Rahmat Hidayat / Wiraswasta",
          p1_wn: "Indonesia",
          p1_alamat: "Jl. Soekarno Hatta No. 5, Kota Pasuruan",
          p1_telp: "0813-2222-3333",
          p1_email: "rahmat@email.com",
          p2_nama: "",
          p2_wn: "",
          p2_alamat: "",
          p2_telp: "",
          p2_email: "",
          alasan: [true, true, false, false],
          tanggal_ttd: "14 November 2026",
          nama_ttd: "M. Ridwan, S.H."
        },
        pspp10: {
          pihak: "PEMOHON",
          nomor_reg: "001/PS.REG/16.05/XI/2026",
          kota: "Pasuruan",
          rows: [
            { nama: "Fotokopi Surat Keputusan KPU Kota Pasuruan", ket: "Bukti P-1 (Sesuai Asli)" },
            { nama: "Berita Acara Verifikasi Administrasi", ket: "Bukti P-2 (Fotokopi)" },
            { nama: "Dokumentasi Foto & Tangkapan Layar", ket: "Bukti P-3 (Cetak & Digital)" }
          ],
          tanggal_ttd: "15 November 2026",
          nama_ttd: "Hendra Wijaya, S.H."
        },
        pspp11: {
          nomor_reg: "001/PS.REG/16.05/XI/2026",
          p1_nama: "Surya Pratama / Swasta",
          p1_wn: "Indonesia",
          p1_alamat: "Jl. Gatot Subroto No. 9, Kota Pasuruan",
          p1_telp: "0815-7777-8888",
          p1_email: "surya@email.com",
          p2_nama: "",
          p2_wn: "",
          p2_alamat: "",
          p2_telp: "",
          p2_email: "",
          tgl_permohonan_pt: "14 November 2026",
          kuasa_kepada: "Andi Saputra, S.H.",
          no_panggilan: "005/SP-ADJ/XI/2026",
          tgl_panggilan: "15 November 2026",
          no_tt_surat: "005/TT-SP/XI/2026",
          tgl_tt_surat: "15 November 2026",
          pasal: "34",
          perbawaslu_no: "9",
          perbawaslu_tahun: "2022",
          kesimpulan: [
            "Pihak Terkait telah dipanggil secara patut 2 (dua) kali berturut-turut.",
            "Pihak Terkait atau kuasa hukumnya tidak hadir tanpa alasan yang sah."
          ],
          instansi: "Bawaslu Kota Pasuruan",
          hari_pleno: "Senin",
          tgl_pleno: "18",
          bln_pleno: "November",
          thn_pleno: "2026",
          anggota_1: "M. Ridwan, S.H.",
          anggota_2: "Siti Nurhaliza, M.H.",
          anggota_3: "Agus Salim, S.Sos.",
          hari_baca: "Selasa",
          tgl_baca: "19",
          bln_baca: "November",
          thn_baca: "2026",
          pakai_pengganti: false,
          majelis_pengganti: "",
          sekretaris: "Dewi Lestari, S.H.",
          nip_sekretaris: "19870512 201503 2 001"
        },
        pspp12: {
          instansi: "Bawaslu Kota Pasuruan",
          tanggal: "15",
          bulan: "November",
          tahun: "2026",
          nomor_reg: "001/PS.REG/16.05/XI/2026",
          p1_nama: "Surya Pratama / Swasta",
          p1_wn: "Indonesia",
          p1_alamat: "Jl. Gatot Subroto No. 9, Kota Pasuruan",
          p1_telp: "0815-7777-8888",
          p1_email: "surya@email.com",
          p2_nama: "",
          p2_wn: "",
          p2_alamat: "",
          p2_telp: "",
          p2_email: "",
          status: "diterima",
          perbawaslu_no: "9",
          perbawaslu_tahun: "2022",
          tanggal_ttd: "16 November 2026",
          nama_ttd: "M. Ridwan, S.H."
        },
        pspp13: {
          nomor: "008/PP.00.02/K.JI-34/XI/2026",
          lampiran: "1 (satu) berkas",
          perihal: "Panggilan Mediasi Penyelesaian Sengketa Proses Pemilu",
          kepada: "Ketua KPU Kota Pasuruan",
          di: "Pasuruan",
          instansi: "Badan Pengawas Pemilihan Umum Kota Pasuruan",
          memanggil: "Ketua KPU Kota Pasuruan",
          sebagai: "Termohon",
          nomor_reg: "001/PS.REG/16.05/XI/2026",
          acara: "mediasi",
          hari_tgl: "Rabu, 18 November 2026",
          waktu: "10.00 WIB",
          tempat: "Ruang Mediasi Kantor Bawaslu Kota Pasuruan",
          agenda: "Mediasi Penyelesaian Sengketa Proses Pemilu",
          mediasi_pertama: true,
          jabatan_ttd: "Kepala Sekretariat Bawaslu Kota Pasuruan",
          nama_ttd: "Dewi Lestari, S.H.",
          nip_ttd: "19870512 201503 2 001"
        },
        pspp14: {
          nomor_reg: "001/PS.REG/16.05/XI/2026",
          rows: [
            { hari_tgl: "Rabu, 18 Nov 2026", jam: "10.00 WIB", pimpinan: "M. Ridwan, S.H.", agenda: "Mediasi Hari Pertama", tempat: "Ruang Mediasi Bawaslu Kota Pasuruan" },
            { hari_tgl: "Kamis, 19 Nov 2026", jam: "10.00 WIB", pimpinan: "Majelis Adjudikasi", agenda: "Sidang Adjudikasi Pembacaan Permohonan", tempat: "Ruang Sidang Bawaslu Kota Pasuruan" }
          ],
          tanggal_ttd: "16 November 2026",
          jabatan_ttd: "Kepala Sekretariat Bawaslu Kota Pasuruan",
          nama_ttd: "Dewi Lestari, S.H.",
          nip_ttd: "19870512 201503 2 001"
        },
        pspp15: {
          hari: "Jumat",
          tanggal: "20",
          bulan: "November",
          tahun: "2026",
          pukul: "10.00 WIB",
          nama_ahli: "Dr. Bambang Suharto, S.H., M.H.",
          jenis_sumpah: "bersumpah",
          agama: "Islam",
          nomor_reg: "001/PS.REG/16.05/XI/2026"
        },
        pspp16: {
          hari: "Jumat",
          tanggal: "20",
          bulan: "November",
          tahun: "2026",
          pukul: "11.00 WIB",
          nama_saksi: "Slamet Riyadi",
          jenis_sumpah: "bersumpah",
          agama: "Islam",
          nomor_reg: "001/PS.REG/16.05/XI/2026"
        },
        pspp17: {
          nomor_reg: "001/PS.REG/16.05/XI/2026",
          hari: "Rabu",
          tanggal: "18",
          bulan: "November",
          tahun: "2026",
          pimpinan1: "M. Ridwan, S.H.",
          pimpinan2: "Siti Nurhaliza, M.H.",
          pimpinan3: "Agus Salim, S.Sos.",
          pemohon_hadir: ["Ahmad Fauzi (Pemohon)", "Hendra Wijaya, S.H. (Kuasa Hukum)"],
          termohon_hadir: ["Ketua KPU Kota Pasuruan", "Divisi Hukum KPU Kota Pasuruan"],
          status_sepakat: "telah",
          catatan_tidak: ["Para pihak belum menyepakati objek sengketa."],
          hasil_sepakat: ["Termohon menyetujui peninjauan ulang berkas administrasi Pemohon.", "Para pihak sepakat melaksanakan hasil mediasi paling lama 3 hari kerja."],
          ttd_pimpinan: "M. Ridwan, S.H.",
          ttd_sekretaris: "Dewi Lestari, S.H.",
          nip_sekretaris: "19870512 201503 2 001",
          ttd_pemohon: "Ahmad Fauzi",
          ttd_termohon: "Ketua KPU Kota Pasuruan"
        },
        pspp18: {
          nomor_reg: "001/PS.REG/16.05/XI/2026",
          hari: "Kamis",
          tanggal: "19",
          bulan: "November",
          tahun: "2026",
          ketua_majelis: "M. Ridwan, S.H.",
          anggota1: "Siti Nurhaliza, M.H.",
          anggota2: "Agus Salim, S.Sos.",
          pemohon_hadir: ["Ahmad Fauzi", "Hendra Wijaya, S.H."],
          termohon_hadir: ["Ketua KPU Kota Pasuruan"],
          saksi_pemohon: ["Slamet Riyadi (Saksi)", "Dr. Bambang Suharto, S.H., M.H. (Ahli)"],
          saksi_termohon: ["Arif Budiman (Saksi)"],
          saksi_pt: ["Rudi Hartono (Saksi)"],
          ttd_sekretaris: "Dewi Lestari, S.H.",
          nip_sekretaris: "19870512 201503 2 001"
        },
        pspp19: {
          nomor_reg: "001/PS.REG/16.05/XI/2026",
          p1_nama: "Ahmad Fauzi", p1_pek: "Swasta", p1_wn: "Indonesia", p1_alamat: "Jl. Pahlawan No. 12, Kota Pasuruan",
          p2_nama: "", p2_pek: "", p2_wn: "", p2_alamat: "",
          kuasa_pemohon: ["Hendra Wijaya, S.H., M.H."],
          kantor_pemohon: "Kantor Hukum Wijaya & Partners", alamat_kantor_p: "Jl. Veteran No. 88, Kota Pasuruan",
          skk_p_no: "001/SKK/XI/2026", skk_p_tgl: "10 November 2026",
          kpu_nama: "KPU Kota Pasuruan", sk_kpu_no: "123/PL.01/2026", sk_kpu_tentang: "Penetapan DCS", sk_kpu_tgl: "08 November 2026",
          kpu_kedudukan: "Jl. Panglima Sudirman No. 1, Kota Pasuruan",
          kuasa_termohon: ["Bagus Setiawan, S.H."],
          kantor_termohon: "Kejaksaan Negeri Kota Pasuruan", alamat_kantor_t: "Jl. Pahlawan No. 1, Kota Pasuruan",
          skk_t_no: "010/SKK-KPU/XI/2026", skk_t_tgl: "17 November 2026",
          ba_mediasi_tgl: "18 November 2026",
          kesepakatan: ["Termohon menerbitkan keputusan perubahan DCS.", "Pemohon mencabut keberatan atas proses verifikasi."],
          perbawaslu_no: "9", perbawaslu_tahun: "2022",
          hari_pleno: "Jumat", tgl_pleno: "20", bln_pleno: "November", thn_pleno: "2026",
          anggota1: "Siti Nurhaliza, M.H.", ketua: "M. Ridwan, S.H.", anggota2: "Agus Salim, S.Sos.",
          hari_baca: "Sabtu", tgl_baca: "21", bln_baca: "November", thn_baca: "2026",
          pakai_pengganti: false, majelis_pengganti: "",
          sekretaris: "Dewi Lestari, S.H.", nip_sekretaris: "19870512 201503 2 001"
        },
        pspp20: {
          nomor_reg: "001/PS.REG/K.JI-34/XI/2026",
          instansi: "Bawaslu Kota Pasuruan",
          p1_nama: "Ahmad Fauzi", p1_pek: "Swasta", p1_wn: "Indonesia", p1_alamat: "Jl. Pahlawan No. 12, Kota Pasuruan",
          p2_nama: "", p2_pek: "", p2_wn: "", p2_alamat: "",
          no_panggilan: "005/SP/XI/2026", tgl_panggilan: "15", bln_panggilan: "November", thn_panggilan: "2026",
          no_tt_surat: "005/TT/XI/2026", tgl_tt_surat: "15", bln_tt_surat: "November", thn_tt_surat: "2026",
          alasan_gugur: ["pemohon mencabut permohonannya"],
          kesimpulan: ["permohonan penyelesaian Sengketa Proses Pemilu dinyatakan Gugur seluruhnya karena pemohon mencabut permohonannya"],
          hari_pleno: "Sabtu", tgl_pleno: "21", bln_pleno: "November", thn_pleno: "2026",
          anggota1: "Siti Nurhaliza, M.H.", ketua: "M. Ridwan, S.H.", anggota2: "Agus Salim, S.Sos.",
          sekretaris: "Dewi Lestari, S.H.", nip_sekretaris: "19870512 201503 2 001"
        },
        pspp21: {
          nomor_reg: "001/PS.REG/16.05/XI/2026",
          instansi: "Bawaslu Kota Pasuruan",
          p1_nama: "Ahmad Fauzi", p1_pek: "Swasta", p1_wn: "Indonesia", p1_alamat: "Jl. Pahlawan No. 12, Kota Pasuruan",
          partai: "Partai Contoh", status_pemohon: "Calon Peserta Pemilu",
          kpu_nama: "KPU Kota Pasuruan", sk_kpu_no: "123/PL.01/2026", sk_kpu_tentang: "Penetapan DCS", sk_kpu_tgl: "08 November 2026",
          tgl_pengajuan: "10 November 2026", tgl_register: "14 November 2026",
          pokok_pemohon: "Pemohon keberatan atas Keputusan KPU Kota Pasuruan Nomor 123/PL.01/2026.",
          jawaban_termohon: "Termohon menyatakan keputusan telah sesuai prosedur verifikasi.",
          bukti_p: [{ kode: "P-1", nama: "Fotokopi SK KPU Kota Pasuruan", ket: "Sesuai asli" }],
          bukti_t: [{ kode: "T-1", nama: "Berita Acara Verifikasi KPU", ket: "Sesuai asli" }],
          bukti_pt: [{ kode: "PT-1", nama: "Surat Keterangan Pihak Terkait", ket: "Fotokopi" }],
          tgl_kesimpulan: "22 November 2026",
          lama_mediasi: "2", tgl_mediasi: "18–19 November 2026",
          pendapat_majelis: "Majelis Adjudikasi menilai permohonan Pemohon beralasan hukum untuk dikabulkan seluruhnya.",
          amar_pilihan: "kabul_seluruhnya",
          perintah_petitum: "penetapan Pemohon sebagai Peserta Pemilu yang memenuhi syarat",
          perbawaslu_no: "9", perbawaslu_tahun: "2022",
          hari_pleno: "Senin", tgl_pleno: "23", bln_pleno: "November", thn_pleno: "2026",
          anggota1: "Siti Nurhaliza, M.H.", ketua: "M. Ridwan, S.H.", anggota2: "Agus Salim, S.Sos.",
          hari_baca: "Selasa", tgl_baca: "24", bln_baca: "November", thn_baca: "2026",
          sekretaris: "Dewi Lestari, S.H.", nip_sekretaris: "19870512 201503 2 001"
        },
        pspp22: {
          tanggal: "20/11/2026",
          tempat_kejadian: "Alun-Alun Kota Pasuruan",
          p_nama: "Ahmad Fauzi", p_ktp: "Ada", p_skk: "Ada",
          t_nama: "Budi Santoso", t_ktp: "Ada", t_skk: "Tidak ada",
          masalah: ["Pemasangan alat peraga kampanye melebihi batas zona yang ditetapkan."],
          tanggapan: ["Termohon bersedia memindahkan alat peraga kampanye dalam 1x24 jam."],
          bukti: ["Foto dokumentasi lokasi pemasangan APK."],
          status_hasil: "Sepakat",
          disepakati: ["Termohon memindahkan APK ke zona resmi paling lambat 21 November 2026."],
          putusan_pengawas: ["Memerintahkan Termohon menertibkan APK sesuai ketentuan."],
          ttd_pemohon: "Ahmad Fauzi",
          ttd_termohon: "Budi Santoso",
          ttd_ketua: "M. Ridwan, S.H."
        },
        pspp23: {
          nomor_reg: "001/PS.REG/16.05/XI/2026",
          instansi: "Bawaslu Kota Pasuruan",
          p1_nama: "Ahmad Fauzi", p1_pek: "Swasta", p1_wn: "Indonesia", p1_alamat: "Jl. Pahlawan No. 12, Kota Pasuruan",
          p2_nama: "", p2_pek: "", p2_wn: "", p2_alamat: "",
          kpu_nama: "KPU Kota Pasuruan", sk_kpu_no: "123/PL.01/2026", sk_kpu_tentang: "Penetapan DCS", sk_kpu_tgl: "08 November 2026",
          kpu_kedudukan: "Kota Pasuruan",
          amar_pilihan: "kabul_seluruhnya",
          perintah_petitum: "penetapan Pemohon sebagai Peserta Pemilu yang memenuhi syarat",
          hari_pleno: "Senin", tgl_pleno: "23", bln_pleno: "November", thn_pleno: "2026",
          anggota1: "Siti Nurhaliza, M.H.", ketua: "M. Ridwan, S.H.", anggota2: "Agus Salim, S.Sos.",
          hari_baca: "Selasa", tgl_baca: "24", bln_baca: "November", thn_baca: "2026",
          pakai_pengganti: false, majelis_pengganti: "",
          sekretaris: "Dewi Lestari, S.H.", nip_sekretaris: "19870512 201503 2 001"
        }
      };
    }

    const FORM_META = {
      pspp2: { title: "Surat Kuasa Khusus (PSPP 2)", pages: 2 },
      pspp3: { title: "Tanda Terima Dokumen (PSPP 3)", pages: 2 },
      pspp4: { title: "Berita Acara Verifikasi Permohonan (PSPP 4)", pages: 2 },
      pspp5: { title: "Berita Acara Verifikasi Hasil Perbaikan (PSPP 5)", pages: 2 },
      pspp6: { title: "Pemberitahuan Registrasi Permohonan (PSPP 6)", pages: 2 },
      pspp7: { title: "Pemberitahuan Tidak Dapat Diterima (PSPP 7)", pages: 2 },
      pspp10: { title: "Daftar Alat Bukti (PSPP 10)", pages: 1 },
      pspp11: { title: "Putusan Gugur Pihak Terkait (PSPP 11)", pages: 4 },
      pspp12: { title: "Status Permohonan Pihak Terkait (PSPP 12)", pages: 2 },
      pspp13: { title: "Surat Panggilan Mediasi/Adjudikasi (PSPP 13)", pages: 1 },
      pspp14: { title: "Jadwal Pelaksanaan Sengketa (PSPP 14)", pages: 1 },
      pspp15: { title: "BA Keterangan Ahli di Bawah Sumpah/Janji (PSPP 15)", pages: 1 },
      pspp16: { title: "BA Keterangan Saksi di Bawah Sumpah/Janji (PSPP 16)", pages: 1 },
      pspp17: { title: "Berita Acara Mediasi (PSPP 17)", pages: 2 },
      pspp18: { title: "Berita Acara Adjudikasi (PSPP 18)", pages: 2 },
      pspp19: { title: "Putusan Terjadinya Kesepakatan (PSPP 19)", pages: 4 },
      pspp20: { title: "Putusan Gugur Penyelesaian Sengketa (PSPP 20)", pages: 3 },
      pspp21: { title: "Putusan Penyelesaian Sengketa (PSPP 21)", pages: 5 },
      pspp22: { title: "Formulir Sengketa Antarpeserta Pemilu (PSPP 22)", pages: 2 },
      pspp23: { title: "Petikan Putusan (PSPP 23)", pages: 4 }
    };

    const TRASH_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;

    function fieldInput(key, label, val, placeholder = "") {
      return `
        <div class="field">
          <label>${esc(label)}</label>
          <input type="text" data-field="${esc(key)}" value="${esc(val)}" placeholder="${esc(placeholder)}">
        </div>
      `;
    }

    function fieldSelect(key, label, val, options) {
      const opts = options.map(o => `<option value="${esc(o)}" ${o === val ? "selected" : ""}>${esc(o)}</option>`).join("");
      return `
        <div class="field">
          <label>${esc(label)}</label>
          <select data-field="${esc(key)}">${opts}</select>
        </div>
      `;
    }

    

        const PSPP_EDITOR_FORMS = ["PSPP2","PSPP3","PSPP4","PSPP5","PSPP6","PSPP7","PSPP10","PSPP11","PSPP12","PSPP13","PSPP14","PSPP15","PSPP16","PSPP17","PSPP18","PSPP19","PSPP20","PSPP21","PSPP22","PSPP23"];
        const PSPP_SHEET_KEYS = {"PSPP2":["pspp2_nomor","pspp2_val_1","pspp2_jabatan","pspp2_val_2","pspp2_val_3","pspp2_val_4","pspp2_val_5","pspp2_val_6","pspp2_jabatan_2","pspp2_val_7","pspp2_val_8","pspp2_val_9","pspp2_val_10","pspp2_penerima_kuasa","pspp2_penerima_kuasa_2","pspp2_penerima_kuasa_3","pspp2_alamat_kantor","pspp2_kota_tanggal"],"PSPP3":["pspp3_nomor","pspp3_hari","pspp3_tanggal","pspp3_bulan","pspp3_tahun","pspp3_pukul","pspp3_identitas","pspp3_penyerah","pspp3_sel_1","pspp3_sel_2","pspp3_sel_3","pspp3_sel_4","pspp3_sel_5","pspp3_sel_6","pspp3_sel_7","pspp3_sel_8","pspp3_sel_9","pspp3_sel_10","pspp3_sel_11","pspp3_sel_12","pspp3_sel_13","pspp3_sel_14","pspp3_sel_15","pspp3_sel_16","pspp3_sel_17","pspp3_sel_18","pspp3_sel_19","pspp3_sel_20","pspp3_sel_21","pspp3_sel_22","pspp3_sel_23","pspp3_sel_24","pspp3_sel_25","pspp3_sel_26","pspp3_sel_27","pspp3_sel_28","pspp3_sel_29","pspp3_sel_30","pspp3_sel_31","pspp3_sel_32"],"PSPP4":["pspp4_hari","pspp4_tanggal","pspp4_bulan","pspp4_tahun","pspp4_pukul","pspp4_provinsi","pspp4_kabupaten","pspp4_nomor_terima","pspp4_sel_1","pspp4_sel_2","pspp4_sel_3","pspp4_sel_4","pspp4_sel_5","pspp4_sel_6","pspp4_sel_7","pspp4_sel_8","pspp4_sel_9","pspp4_sel_10","pspp4_sel_11","pspp4_sel_12","pspp4_sel_13","pspp4_sel_14","pspp4_sel_15","pspp4_sel_16","pspp4_sel_17","pspp4_sel_18","pspp4_sel_19","pspp4_sel_20","pspp4_perbaikan","pspp4_tanggal_penyerahan","pspp4_provinsi_2","pspp4_kabupaten_2"],"PSPP5":["pspp5_hari","pspp5_tanggal","pspp5_bulan","pspp5_tahun","pspp5_pukul","pspp5_provinsi","pspp5_kabupaten","pspp5_nomor_terima","pspp5_sel_1","pspp5_sel_2","pspp5_sel_3","pspp5_sel_4","pspp5_sel_5","pspp5_sel_6","pspp5_sel_7","pspp5_sel_8","pspp5_sel_9","pspp5_sel_10","pspp5_sel_11","pspp5_sel_12","pspp5_sel_13","pspp5_sel_14","pspp5_sel_15","pspp5_sel_16","pspp5_sel_17","pspp5_sel_18","pspp5_sel_19","pspp5_sel_20","pspp5_catatan"],"PSPP6":["pspp6_auto_1","pspp6_auto_2","pspp6_auto_3","pspp6_auto_4","pspp6_kolom_1","pspp6_kolom_2","pspp6_kolom_3","pspp6_kolom_4","pspp6_kolom_5","pspp6_kolom_6","pspp6_kolom_7","pspp6_kolom_8","pspp6_kolom_9","pspp6_kolom_10","pspp6_auto_5","pspp6_auto_6","pspp6_auto_7","pspp6_auto_8","pspp6_auto_9"],"PSPP7":["pspp7_auto_1","pspp7_auto_2","pspp7_auto_3","pspp7_auto_4","pspp7_kolom_1","pspp7_kolom_2","pspp7_kolom_3","pspp7_kolom_4","pspp7_kolom_5","pspp7_kolom_6","pspp7_kolom_7","pspp7_kolom_8","pspp7_kolom_9","pspp7_kolom_10","pspp7_auto_5"],"PSPP10":["pspp10_auto_1","pspp10_auto_2","pspp10_r1_no","pspp10_r1_nama_bukti","pspp10_r1_keterangan","pspp10_r2_no","pspp10_r2_nama_bukti","pspp10_r2_keterangan","pspp10_r3_no","pspp10_r3_nama_bukti","pspp10_r3_keterangan","pspp10_r4_no","pspp10_r4_nama_bukti","pspp10_r4_keterangan","pspp10_r5_no","pspp10_r5_nama_bukti","pspp10_r5_keterangan","pspp10_auto_3"],"PSPP11":["pspp11_auto_1","pspp11_auto_2","pspp11_auto_3","pspp11_kolom_1","pspp11_kolom_2","pspp11_kolom_3","pspp11_kolom_4","pspp11_kolom_5","pspp11_kolom_6","pspp11_kolom_7","pspp11_kolom_8","pspp11_kolom_9","pspp11_auto_4","pspp11_auto_5","pspp11_auto_6","pspp11_auto_7","pspp11_auto_8","pspp11_auto_9","pspp11_auto_10","pspp11_auto_11","pspp11_auto_12","pspp11_auto_13","pspp11_auto_14","pspp11_auto_15","pspp11_auto_16","pspp11_auto_17","pspp11_auto_18","pspp11_auto_19","pspp11_auto_20","pspp11_auto_21","pspp11_auto_22","pspp11_auto_23","pspp11_auto_24","pspp11_auto_25","pspp11_auto_26","pspp11_auto_27","pspp11_auto_28","pspp11_auto_29","pspp11_auto_30","pspp11_auto_31","pspp11_auto_32","pspp11_auto_33","pspp11_auto_34","pspp11_auto_35","pspp11_auto_36","pspp11_auto_37","pspp11_auto_38","pspp11_auto_39","pspp11_auto_40","pspp11_auto_41","pspp11_auto_42","pspp11_auto_43","pspp11_auto_44","pspp11_auto_45","pspp11_auto_46","pspp11_auto_47","pspp11_auto_48","pspp11_auto_49","pspp11_auto_50","pspp11_auto_51","pspp11_auto_52"],"PSPP12":["pspp12_auto_1","pspp12_auto_2","pspp12_auto_3","pspp12_auto_4","pspp12_auto_5","pspp12_auto_6","pspp12_kolom_1","pspp12_kolom_2","pspp12_kolom_3","pspp12_kolom_4","pspp12_kolom_5","pspp12_kolom_6","pspp12_kolom_7","pspp12_kolom_8","pspp12_kolom_9","pspp12_kolom_10","pspp12_auto_7"],"PSPP13":["pspp13_kolom_1","pspp13_kolom_2","pspp13_auto_1","pspp13_auto_2","pspp13_auto_3","pspp13_auto_4","pspp13_auto_5","pspp13_auto_6"],"PSPP14":["pspp14_auto_1","pspp14_r1_hari_tanggal","pspp14_r1_jam","pspp14_r1_pimpinan","pspp14_r1_agenda","pspp14_r1_tempat","pspp14_r2_hari_tanggal","pspp14_r2_jam","pspp14_r2_pimpinan","pspp14_r2_agenda","pspp14_r2_tempat","pspp14_r3_hari_tanggal","pspp14_r3_jam","pspp14_r3_pimpinan","pspp14_r3_agenda","pspp14_r3_tempat"],"PSPP15":["pspp15_auto_1","pspp15_auto_2","pspp15_auto_3","pspp15_auto_4","pspp15_auto_5","pspp15_auto_6","pspp15_auto_7","pspp15_auto_8"],"PSPP16":["pspp16_auto_1","pspp16_auto_2","pspp16_auto_3","pspp16_auto_4","pspp16_auto_5","pspp16_auto_6","pspp16_auto_7","pspp16_auto_8"],"PSPP17":["pspp17_auto_1","pspp17_kolom_1","pspp17_auto_2","pspp17_auto_3","pspp17_auto_4","pspp17_auto_5","pspp17_kolom_2","pspp17_kolom_3","pspp17_kolom_4","pspp17_auto_6","pspp17_auto_7","pspp17_auto_8","pspp17_auto_9"],"PSPP18":["pspp18_auto_1","pspp18_kolom_1","pspp18_auto_2","pspp18_kolom_2","pspp18_kolom_3","pspp18_kolom_4"],"PSPP19":["pspp19_auto_1","pspp19_auto_2","pspp19_auto_3","pspp19_auto_4","pspp19_auto_5","pspp19_auto_6","pspp19_auto_7","pspp19_auto_8","pspp19_auto_9","pspp19_auto_10","pspp19_auto_11","pspp19_auto_12","pspp19_auto_13","pspp19_auto_14","pspp19_auto_15","pspp19_auto_16","pspp19_auto_17","pspp19_auto_18","pspp19_auto_19","pspp19_auto_20","pspp19_auto_21","pspp19_auto_22","pspp19_auto_23","pspp19_auto_24","pspp19_auto_25","pspp19_auto_26","pspp19_auto_27","pspp19_auto_28","pspp19_auto_29","pspp19_auto_30","pspp19_auto_31","pspp19_auto_32","pspp19_auto_33","pspp19_auto_34","pspp19_auto_35","pspp19_auto_36","pspp19_auto_37","pspp19_auto_38","pspp19_auto_39","pspp19_auto_40","pspp19_auto_41","pspp19_auto_42","pspp19_auto_43","pspp19_auto_44","pspp19_auto_45","pspp19_auto_46","pspp19_auto_47","pspp19_auto_48","pspp19_auto_49","pspp19_auto_50","pspp19_auto_51","pspp19_auto_52","pspp19_auto_53","pspp19_auto_54","pspp19_auto_55","pspp19_auto_56","pspp19_auto_57","pspp19_auto_58","pspp19_auto_59","pspp19_auto_60","pspp19_auto_61","pspp19_auto_62","pspp19_auto_63","pspp19_auto_64","pspp19_auto_65","pspp19_auto_66"],"PSPP20":["pspp20_kolom_1","pspp20_kolom_2","pspp20_kolom_3","pspp20_kolom_4","pspp20_kolom_5","pspp20_kolom_6","pspp20_kolom_7","pspp20_kolom_8","pspp20_auto_1"],"PSPP21":["pspp21_auto_1","pspp21_auto_2","pspp21_auto_3","pspp21_auto_4","pspp21_auto_5","pspp21_auto_6","pspp21_auto_7","pspp21_auto_8","pspp21_auto_9","pspp21_auto_10","pspp21_auto_11","pspp21_auto_12","pspp21_auto_13","pspp21_auto_14","pspp21_auto_15","pspp21_auto_16","pspp21_auto_17","pspp21_auto_18","pspp21_auto_19","pspp21_auto_20","pspp21_auto_21","pspp21_auto_22","pspp21_auto_23","pspp21_auto_24","pspp21_auto_25","pspp21_auto_26","pspp21_auto_27","pspp21_auto_28","pspp21_auto_29","pspp21_auto_30","pspp21_auto_31","pspp21_auto_32","pspp21_auto_33","pspp21_auto_34","pspp21_auto_35","pspp21_auto_36","pspp21_auto_37","pspp21_auto_38","pspp21_auto_39","pspp21_auto_40","pspp21_auto_41","pspp21_auto_42","pspp21_auto_43","pspp21_auto_44","pspp21_auto_45","pspp21_auto_46","pspp21_auto_47","pspp21_auto_48","pspp21_auto_49","pspp21_auto_50","pspp21_auto_51","pspp21_auto_52","pspp21_auto_53","pspp21_auto_54","pspp21_auto_55","pspp21_auto_56","pspp21_auto_57","pspp21_auto_58","pspp21_auto_59","pspp21_auto_60","pspp21_auto_61","pspp21_auto_62","pspp21_auto_63","pspp21_auto_64","pspp21_auto_65","pspp21_auto_66","pspp21_auto_67","pspp21_auto_68","pspp21_auto_69","pspp21_auto_70","pspp21_auto_71","pspp21_auto_72","pspp21_auto_73","pspp21_auto_74","pspp21_auto_75","pspp21_auto_76","pspp21_auto_77","pspp21_auto_78","pspp21_auto_79","pspp21_auto_80","pspp21_auto_81","pspp21_auto_82","pspp21_auto_83","pspp21_auto_84","pspp21_auto_85"],"PSPP22":["pspp22_tanggal","pspp22_kolom_1","pspp22_kolom_2","pspp22_ktp_pemohon","pspp22_surat_kuasa_pemohon","pspp22_kolom_3","pspp22_ktp_termohon","pspp22_surat_kuasa_termohon","pspp22_permasalahan_1","pspp22_permasalahan_2","pspp22_permasalahan_3","pspp22_permasalahan_4","pspp22_permasalahan_5","pspp22_tanggapan_1","pspp22_tanggapan_2","pspp22_tanggapan_3","pspp22_tanggapan_4","pspp22_tanggapan_5","pspp22_bukti_1","pspp22_bukti_2","pspp22_bukti_3","pspp22_bukti_4","pspp22_bukti_5","pspp22_hasil","pspp22_putusan_pengawas","pspp22_putusan_1","pspp22_disepakati_1","pspp22_putusan_2","pspp22_disepakati_2","pspp22_putusan_3","pspp22_disepakati_3","pspp22_putusan_4","pspp22_disepakati_4","pspp22_putusan_5","pspp22_disepakati_5","pspp22_auto_1","pspp22_auto_2"],"PSPP23":["pspp23_auto_1","pspp23_auto_2","pspp23_auto_3","pspp23_auto_4","pspp23_auto_5","pspp23_auto_6","pspp23_auto_7","pspp23_auto_8","pspp23_auto_9","pspp23_auto_10","pspp23_auto_11","pspp23_auto_12","pspp23_auto_13","pspp23_auto_14","pspp23_auto_15","pspp23_auto_16","pspp23_auto_17","pspp23_auto_18","pspp23_auto_19","pspp23_auto_20","pspp23_auto_21","pspp23_auto_22","pspp23_auto_23","pspp23_auto_24","pspp23_auto_25","pspp23_auto_26","pspp23_auto_27","pspp23_auto_28","pspp23_auto_29","pspp23_auto_30","pspp23_auto_31","pspp23_auto_32","pspp23_auto_33","pspp23_auto_34","pspp23_auto_35","pspp23_auto_36","pspp23_auto_37","pspp23_auto_38","pspp23_auto_39","pspp23_auto_40","pspp23_auto_41","pspp23_auto_42","pspp23_auto_43","pspp23_auto_44","pspp23_auto_45"]};
        const PSPP_SHEET_LABELS = {"PSPP2":{"pspp2_nomor":"-block\\\"> SURAT KUASA KHUSUS Nomor<span class=\\\"pspp-field\\\"","pspp2_val_1":"emberi-label\\\">Nama : <span class=\\\"pemberi-val pspp-blank\\\"","pspp2_jabatan":": Ketua Umum/Ketua Partai Politik<span class=\\\"pspp-field\\\"","pspp2_val_2":"\\\">Tempat/Tgl Lahir : <span class=\\\"pemberi-val pspp-blank\\\"","pspp2_val_3":"abel\\\">Warga Negara : <span class=\\\"pemberi-val pspp-blank\\\"","pspp2_val_4":"i-label\\\">Pekerjaan : <span class=\\\"pemberi-val pspp-blank\\\"","pspp2_val_5":"beri-label\\\">Alamat : <span class=\\\"pemberi-val pspp-blank\\\"","pspp2_val_6":"emberi-label\\\">Nama : <span class=\\\"pemberi-val pspp-blank\\\"","pspp2_jabatan_2":": Ketua Umum/Ketua Partai Politik<span class=\\\"pspp-field\\\"","pspp2_val_7":"\\\">Tempat/Tgl Lahir : <span class=\\\"pemberi-val pspp-blank\\\"","pspp2_val_8":"abel\\\">Warga Negara : <span class=\\\"pemberi-val pspp-blank\\\"","pspp2_val_9":"i-label\\\">Pekerjaan : <span class=\\\"pemberi-val pspp-blank\\\"","pspp2_val_10":"beri-label\\\">Alamat : <span class=\\\"pemberi-val pspp-blank\\\"","pspp2_penerima_kuasa":"class=\\\"penerima-numbered\\\"> 1. <span class=\\\"pspp-field\\\"","pspp2_penerima_kuasa_2":"\\\"true\\\"> 2. <span class=\\\"pspp-field\\\"","pspp2_penerima_kuasa_3":"\\\"true\\\"> 3. <span class=\\\"pspp-field\\\"","pspp2_alamat_kantor":"nsultan Hukum beralamat kantor di <span class=\\\"pspp-field\\\"","pspp2_kota_tanggal":"ila sedang berhalangan. Pasuruan, <span class=\\\"pspp-field\\\""},"PSPP3":{"pspp3_nomor":"k\\\"> TANDA TERIMA DOKUMEN Nomor : <span class=\\\"pspp-field\\\"","pspp3_hari":"=\\\"text-indented\\\"> Pada hari ini,<span class=\\\"pspp-field\\\"","pspp3_tanggal":" contenteditable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp3_bulan":"\\\" contenteditable=\\\"true\\\"> bulan<span class=\\\"pspp-field\\\"","pspp3_tahun":"\\\" contenteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp3_pukul":"\\\" contenteditable=\\\"true\\\"> pukul<span class=\\\"pspp-field\\\"","pspp3_identitas":"a-list\\\"> 1. <span class=\\\"pspp-field\\\"","pspp3_penyerah":"Proses Pemilu yang diserahkan oleh<span class=\\\"pspp-field\\\"","pspp3_sel_1":"Termohon / Permohonan Pihak terkait <td class=\\\"pspp-blank\\\"","pspp3_sel_2":"<td class=\\\"pspp-blank\\\"","pspp3_sel_3":"2 Kartu Tanda Penduduk Pemohon <td class=\\\"pspp-blank\\\"","pspp3_sel_4":"<td class=\\\"pspp-blank\\\"","pspp3_sel_5":"<td class=\\\"pspp-blank\\\"","pspp3_sel_6":"td\\\"> 3 Objek Sengketa <td class=\\\"pspp-blank\\\"","pspp3_sel_7":"<td class=\\\"pspp-blank\\\"","pspp3_sel_8":"<td class=\\\"pspp-blank\\\"","pspp3_sel_9":"ow-std\\\"> 4 Alat Bukti <td class=\\\"pspp-blank\\\"","pspp3_sel_10":"<td class=\\\"pspp-blank\\\"","pspp3_sel_11":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_12":"\"> 5 Daftar Alat Bukti <td class=\\\"pspp-blank\\\"","pspp3_sel_13":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_14":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_15":"6 Surat Kuasa Khusus ****) <td class=\\\"pspp-blank\\\"","pspp3_sel_16":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_17":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_18":"tu Tanda Penduduk Kuasa Hukum ****) <td class=\\\"pspp-blank\\\"","pspp3_sel_19":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_20":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_21":"8 Kartu Advokat ****) <td class=\\\"pspp-blank\\\"","pspp3_sel_22":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_23":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_24":"dvokat/SuratKeterangan Sumpah ****) <td class=\\\"pspp-blank\\\"","pspp3_sel_25":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_26":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_27":"n 10 dan seterusnya..... <td class=\\\"pspp-blank\\\"","pspp3_sel_28":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_29":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_30":"class=\\\"row-std\\\"> 11 <td class=\\\"pspp-blank\\\"","pspp3_sel_31":"/td> <td class=\\\"pspp-blank\\\"","pspp3_sel_32":"/td> <td class=\\\"pspp-blank\\\""},"PSPP4":{"pspp4_hari":" &nbsp;&nbsp;hari &nbsp;&nbsp;ini,<span class=\\\"pspp-field\\\"","pspp4_tanggal":"able=\\\"true\\\"> &nbsp;&nbsp;tanggal<span class=\\\"pspp-field\\\"","pspp4_bulan":"itable=\\\"true\\\"> &nbsp;&nbsp;bulan<span class=\\\"pspp-field\\\"","pspp4_tahun":"itable=\\\"true\\\"> &nbsp;&nbsp;tahun<span class=\\\"pspp-field\\\"","pspp4_pukul":"itable=\\\"true\\\"> &nbsp;&nbsp;pukul<span class=\\\"pspp-field\\\"","pspp4_provinsi":"*), Bawaslu/Bawaslu &nbsp;Provinsi<span class=\\\"pspp-field\\\"","pspp4_kabupaten":"e\\\"> /Bawaslu &nbsp;Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp4_nomor_terima":"s Pemilu dengan Nomor Tanda Terima<span class=\\\"pspp-field\\\"","pspp4_sel_1":"> 1 Permohonan Pemohon <td class=\\\"pspp-blank\\\"","pspp4_sel_2":"<td class=\\\"pspp-blank\\\"","pspp4_sel_3":"2 Kartu Tanda Penduduk Pemohon <td class=\\\"pspp-blank\\\"","pspp4_sel_4":"<td class=\\\"pspp-blank\\\"","pspp4_sel_5":"td\\\"> 3 Objek Sengketa <td class=\\\"pspp-blank\\\"","pspp4_sel_6":"<td class=\\\"pspp-blank\\\"","pspp4_sel_7":"ow-std\\\"> 4 Alat Bukti <td class=\\\"pspp-blank\\\"","pspp4_sel_8":"<td class=\\\"pspp-blank\\\"","pspp4_sel_9":"\"> 5 Daftar Alat Bukti <td class=\\\"pspp-blank\\\"","pspp4_sel_10":"<td class=\\\"pspp-blank\\\"","pspp4_sel_11":"6 Surat Kuasa Khusus *****) <td class=\\\"pspp-blank\\\"","pspp4_sel_12":"/td> <td class=\\\"pspp-blank\\\"","pspp4_sel_13":"u Tanda Penduduk Kuasa Hukum *****) <td class=\\\"pspp-blank\\\"","pspp4_sel_14":"/td> <td class=\\\"pspp-blank\\\"","pspp4_sel_15":"n 8 Kartu Advokat *****) <td class=\\\"pspp-blank\\\"","pspp4_sel_16":"/td> <td class=\\\"pspp-blank\\\"","pspp4_sel_17":"/div> Keterangan Sumpah *****) <td class=\\\"pspp-blank\\\"","pspp4_sel_18":"/td> <td class=\\\"pspp-blank\\\"","pspp4_sel_19":"n 10 dan seterusnya..... <td class=\\\"pspp-blank\\\"","pspp4_sel_20":"/td> <td class=\\\"pspp-blank\\\"","pspp4_perbaikan":"nbsp;&nbsp;&nbsp;permohonan berupa<span class=\\\"pspp-field\\\"","pspp4_tanggal_penyerahan":"p;tanggal &nbsp;&nbsp;&nbsp;&nbsp;<span class=\\\"pspp-field\\\"","pspp4_provinsi_2":"bsp;Bawaslu/Bawaslu &nbsp;Provinsi<span class=\\\"pspp-field\\\"","pspp4_kabupaten_2":"=\\\"true\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\""},"PSPP5":{"pspp5_hari":"\"> Pada &nbsp;hari &nbsp;ini,<span class=\\\"pspp-field\\\"","pspp5_tanggal":"nteditable=\\\"true\\\"> &nbsp;tanggal<span class=\\\"pspp-field\\\"","pspp5_bulan":"tenteditable=\\\"true\\\"> &nbsp;bulan<span class=\\\"pspp-field\\\"","pspp5_tahun":"tenteditable=\\\"true\\\"> &nbsp;tahun<span class=\\\"pspp-field\\\"","pspp5_pukul":"tenteditable=\\\"true\\\"> &nbsp;pukul<span class=\\\"pspp-field\\\"","pspp5_provinsi":"waslu/Bawaslu &nbsp;&nbsp;Provinsi<span class=\\\"pspp-field\\\"","pspp5_kabupaten":"Bawaslu &nbsp;&nbsp;Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp5_nomor_terima":"s Pemilu dengan Nomor Tanda Terima<span class=\\\"pspp-field\\\"","pspp5_sel_1":"> 1 Permohonan Pemohon <td class=\\\"pspp-blank\\\"","pspp5_sel_2":"<td class=\\\"pspp-blank\\\"","pspp5_sel_3":"2 Kartu Tanda Penduduk Pemohon <td class=\\\"pspp-blank\\\"","pspp5_sel_4":"<td class=\\\"pspp-blank\\\"","pspp5_sel_5":"td\\\"> 3 Objek Sengketa <td class=\\\"pspp-blank\\\"","pspp5_sel_6":"<td class=\\\"pspp-blank\\\"","pspp5_sel_7":"ow-std\\\"> 4 Alat Bukti <td class=\\\"pspp-blank\\\"","pspp5_sel_8":"<td class=\\\"pspp-blank\\\"","pspp5_sel_9":"\"> 5 Daftar Alat Bukti <td class=\\\"pspp-blank\\\"","pspp5_sel_10":"<td class=\\\"pspp-blank\\\"","pspp5_sel_11":"6 Surat Kuasa Khusus *****) <td class=\\\"pspp-blank\\\"","pspp5_sel_12":"/td> <td class=\\\"pspp-blank\\\"","pspp5_sel_13":"u Tanda Penduduk Kuasa Hukum *****) <td class=\\\"pspp-blank\\\"","pspp5_sel_14":"/td> <td class=\\\"pspp-blank\\\"","pspp5_sel_15":"n 8 Kartu Advokat *****) <td class=\\\"pspp-blank\\\"","pspp5_sel_16":"/td> <td class=\\\"pspp-blank\\\"","pspp5_sel_17":"/div> Keterangan Sumpah *****) <td class=\\\"pspp-blank\\\"","pspp5_sel_18":"/td> <td class=\\\"pspp-blank\\\"","pspp5_sel_19":"n 10 dan seterusnya..... <td class=\\\"pspp-blank\\\"","pspp5_sel_20":"/td> <td class=\\\"pspp-blank\\\"","pspp5_catatan":"ister*) &nbsp;dengan &nbsp;catatan<span class=\\\"pspp-field\\\""},"PSPP6":{"pspp6_auto_1":"t-size:12.00pt\\\">Acara Verifikasi<span class=\\\"pspp-field\\\"","pspp6_auto_2":"table=\\\"true\\\"> *), tanggal<span class=\\\"pspp-field\\\"","pspp6_auto_3":"font-size:12.00pt\\\">bulan…, tahun<span class=\\\"pspp-field\\\"","pspp6_auto_4":"-size:12.00pt\\\">terima permohonan<span class=\\\"pspp-field\\\"","pspp6_kolom_1":"kerjaan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp6_kolom_2":"egaraan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp6_kolom_3":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp6_kolom_4":"epon/HP : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp6_kolom_5":"\">Email : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp6_kolom_6":"kerjaan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp6_kolom_7":"egaraan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp6_kolom_8":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp6_kolom_9":"epon/HP : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp6_kolom_10":"\">Email : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp6_auto_5":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp6_auto_6":"\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp6_auto_7":"t-size:12.00pt\\\">Perbawaslu Nomor<span class=\\\"pspp-field\\\"","pspp6_auto_8":"font-size:12.00pt\\\">Tahun Register<span class=\\\"pspp-field\\\"","pspp6_auto_9":".30pt;height:833.50pt\\\"> Pasuruan,<span class=\\\"pspp-field\\\""},"PSPP7":{"pspp7_auto_1":"ize:12.00pt\\\">Verifikasi, tanggal<span class=\\\"pspp-field\\\"","pspp7_auto_2":"teditable=\\\"true\\\"> , bulan<span class=\\\"pspp-field\\\"","pspp7_auto_3":"t-size:12.00pt\\\">Berdasarkan tahun<span class=\\\"pspp-field\\\"","pspp7_auto_4":"t-size:12.00pt\\\">terima permohonan<span class=\\\"pspp-field\\\"","pspp7_kolom_1":"kerjaan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp7_kolom_2":"egaraan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp7_kolom_3":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp7_kolom_4":"epon/HP : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp7_kolom_5":"\">Email : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp7_kolom_6":"kerjaan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp7_kolom_7":"egaraan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp7_kolom_8":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp7_kolom_9":"epon/HP : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp7_kolom_10":"\">Email : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp7_auto_5":"size:12.00pt\\\">Politik; Pasuruan,<span class=\\\"pspp-field\\\""},"PSPP10":{"pspp10_auto_1":"ont-size:12.00pt\\\">NOMOR REGISTER<span class=\\\"pspp-field\\\"","pspp10_auto_2":"t;font-size:12.00pt\\\">Pasuruan di<span class=\\\"pspp-field\\\"","pspp10_r1_no":"n> KETERANGAN <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r1_nama_bukti":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r1_keterangan":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r2_no":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r2_nama_bukti":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r2_keterangan":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r3_no":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r3_nama_bukti":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r3_keterangan":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r4_no":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r4_nama_bukti":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r4_keterangan":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r5_no":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r5_nama_bukti":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_r5_keterangan":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp10_auto_3":"t-size:12.00pt\\\">kasih. Pasuruan,<span class=\\\"pspp-field\\\""},"PSPP11":{"pspp11_auto_1":"nt-size:12.00pt\\\">Nomor Register:<span class=\\\"pspp-field\\\"","pspp11_auto_2":"font-size:12.00pt\\\">Nomor Register<span class=\\\"pspp-field\\\"","pspp11_auto_3":"ont-size:12.00pt\\\">Nomor Register<span class=\\\"pspp-field\\\"","pspp11_kolom_1":"kerjaan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp11_kolom_2":"egaraan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp11_kolom_3":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp11_kolom_4":"epon/HP : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp11_kolom_5":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp11_kolom_6":"\\\">Nama : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp11_kolom_7":"egaraan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp11_kolom_8":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp11_kolom_9":"epon/HP : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp11_auto_4":"nt-size:12.00pt\\\">Terkait tanggal<span class=\\\"pspp-field\\\"","pspp11_auto_5":";font-size:12.00pt\\\">kuasa kepada<span class=\\\"pspp-field\\\"","pspp11_auto_6":"ont-size:12.00pt\\\">Nomor Register<span class=\\\"pspp-field\\\"","pspp11_auto_7":"nt-size:12.00pt\\\">Panggilan Nomor<span class=\\\"pspp-field\\\"","pspp11_auto_8":"editable=\\\"true\\\"> Tanggal<span class=\\\"pspp-field\\\"","pspp11_auto_9":"pt;font-size:12.00pt\\\">surat nomor<span class=\\\"pspp-field\\\"","pspp11_auto_10":" contenteditable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp11_auto_11":"1.74pt;font-size:12.00pt\\\">Tahun <span class=\\\"pspp-field\\\"","pspp11_auto_12":"font-size:12.00pt\\\">Nomor Register<span class=\\\"pspp-field\\\"","pspp11_auto_13":"12.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp11_auto_14":"e\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp11_auto_15":"34pt;font-size:12.00pt\\\">pada hari<span class=\\\"pspp-field\\\"","pspp11_auto_16":"teditable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp11_auto_17":"enteditable=\\\"true\\\"> bulan<span class=\\\"pspp-field\\\"","pspp11_auto_18":"nteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp11_auto_19":".94pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp11_auto_20":"tenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp11_auto_21":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp11_auto_22":"4pt;font-size:12.00pt\\\">pada hari<span class=\\\"pspp-field\\\"","pspp11_auto_23":"editable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp11_auto_24":"\\\" contenteditable=\\\"true\\\"> bulan<span class=\\\"pspp-field\\\"","pspp11_auto_25":"nteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp11_auto_26":"p:182.74pt;font-size:12.00pt\\\">1) <span class=\\\"pspp-field\\\"","pspp11_auto_27":"tenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp11_auto_28":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp11_auto_29":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp11_auto_30":"\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp11_auto_31":";font-size:12.00pt\\\">dibantu oleh<span class=\\\"pspp-field\\\"","pspp11_auto_32":"12.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp11_auto_33":"\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp11_auto_34":"4pt;font-size:12.00pt\\\">pada hari<span class=\\\"pspp-field\\\"","pspp11_auto_35":"editable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp11_auto_36":"enteditable=\\\"true\\\"> bulan<span class=\\\"pspp-field\\\"","pspp11_auto_37":"nteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp11_auto_38":".44pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp11_auto_39":"tenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp11_auto_40":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp11_auto_41":"4pt;font-size:12.00pt\\\">pada hari<span class=\\\"pspp-field\\\"","pspp11_auto_42":"editable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp11_auto_43":"\\\" contenteditable=\\\"true\\\"> bulan<span class=\\\"pspp-field\\\"","pspp11_auto_44":"nteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp11_auto_45":".24pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp11_auto_46":"ntenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp11_auto_47":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp11_auto_48":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp11_auto_49":"-size:12.00pt\\\">Bawaslu Kabupaten<span class=\\\"pspp-field\\\"","pspp11_auto_50":"\\\" contenteditable=\\\"true\\\"> /Kota<span class=\\\"pspp-field\\\"","pspp11_auto_51":"enteditable=\\\"true\\\"> *) dan<span class=\\\"pspp-field\\\"","pspp11_auto_52":";font-size:12.00pt\\\">dibantu oleh<span class=\\\"pspp-field\\\""},"PSPP12":{"pspp12_auto_1":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp12_auto_2":"e\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp12_auto_3":"le=\\\"true\\\"> *)pada tanggal<span class=\\\"pspp-field\\\"","pspp12_auto_4":"teditable=\\\"true\\\"> , bulan<span class=\\\"pspp-field\\\"","pspp12_auto_5":"teditable=\\\"true\\\"> , tahun<span class=\\\"pspp-field\\\"","pspp12_auto_6":"ont-size:12.00pt\\\">Nomor Register<span class=\\\"pspp-field\\\"","pspp12_kolom_1":"kerjaan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp12_kolom_2":"egaraan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp12_kolom_3":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp12_kolom_4":"epon/HP : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp12_kolom_5":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp12_kolom_6":"kerjaan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp12_kolom_7":"egaraan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp12_kolom_8":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp12_kolom_9":"epon/HP : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp12_kolom_10":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp12_auto_7":"-size:12.00pt\\\">Pemilu. Pasuruan,<span class=\\\"pspp-field\\\""},"PSPP13":{"pspp13_kolom_1":"\">Nomor : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp13_kolom_2":"Perihal : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp13_auto_1":".04pt;font-size:12.00pt\\\">Yht… Di<span class=\\\"pspp-field\\\"","pspp13_auto_2":"font-size:12.00pt\\\">Umum Provinsi<span class=\\\"pspp-field\\\"","pspp13_auto_3":"ont-size:12.00pt\\\">Umum Kabupaten<span class=\\\"pspp-field\\\"","pspp13_auto_4":"\\\" contenteditable=\\\"true\\\"> /Kota<span class=\\\"pspp-field\\\"","pspp13_auto_5":"font-size:12.00pt\\\">ini memanggil<span class=\\\"pspp-field\\\"","pspp13_auto_6":"4pt;font-size:12.00pt\\\">Register <span class=\\\"pspp-field\\\""},"PSPP14":{"pspp14_auto_1":"pt;font-size:12.00pt\\\">Register :<span class=\\\"pspp-field\\\"","pspp14_r1_hari_tanggal":"n> ADJUDIKASI <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r1_jam":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r1_pimpinan":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r1_agenda":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r1_tempat":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r2_hari_tanggal":"dden\\\"> 1 <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r2_jam":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r2_pimpinan":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r2_agenda":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r2_tempat":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r3_hari_tanggal":"dden\\\"> 2 <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r3_jam":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r3_pimpinan":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r3_agenda":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp14_r3_tempat":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\""},"PSPP15":{"pspp15_auto_1":"24pt;font-size:12.00pt\\\">hari ini<span class=\\\"pspp-field\\\"","pspp15_auto_2":"contenteditable=\\\"true\\\"> ,tanggal<span class=\\\"pspp-field\\\"","pspp15_auto_3":"\" contenteditable=\\\"true\\\"> ,bulan<span class=\\\"pspp-field\\\"","pspp15_auto_4":"\" contenteditable=\\\"true\\\"> ,tahun<span class=\\\"pspp-field\\\"","pspp15_auto_5":"le=\\\"true\\\"> ,sekitar pukul<span class=\\\"pspp-field\\\"","pspp15_auto_6":"teditable=\\\"true\\\"> ,*) Saya<span class=\\\"pspp-field\\\"","pspp15_auto_7":"t;font-size:12.00pt\\\">yakni agama<span class=\\\"pspp-field\\\"","pspp15_auto_8":"ont-size:12.00pt\\\">Nomor Register<span class=\\\"pspp-field\\\""},"PSPP16":{"pspp16_auto_1":"44pt;font-size:12.00pt\\\">hari ini<span class=\\\"pspp-field\\\"","pspp16_auto_2":"contenteditable=\\\"true\\\"> ,tanggal<span class=\\\"pspp-field\\\"","pspp16_auto_3":"\" contenteditable=\\\"true\\\"> ,bulan<span class=\\\"pspp-field\\\"","pspp16_auto_4":"\" contenteditable=\\\"true\\\"> ,tahun<span class=\\\"pspp-field\\\"","pspp16_auto_5":"le=\\\"true\\\"> ,sekitar pukul<span class=\\\"pspp-field\\\"","pspp16_auto_6":"editable=\\\"true\\\"> ,*) Saya<span class=\\\"pspp-field\\\"","pspp16_auto_7":"t;font-size:12.00pt\\\">yakni agama<span class=\\\"pspp-field\\\"","pspp16_auto_8":"ont-size:12.00pt\\\">Nomor Register<span class=\\\"pspp-field\\\""},"PSPP17":{"pspp17_auto_1":"pt;font-size:12.00pt\\\">Register :<span class=\\\"pspp-field\\\"","pspp17_kolom_1":"itable=\\\"true\\\"> <span class=\\\"pspp-field pspp-colon-field\\\"","pspp17_auto_2":"44pt;font-size:12.00pt\\\">hari ini<span class=\\\"pspp-field\\\"","pspp17_auto_3":" contenteditable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp17_auto_4":"\\\" contenteditable=\\\"true\\\"> bulan<span class=\\\"pspp-field\\\"","pspp17_auto_5":"\\\" contenteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp17_kolom_2":"Mediasi : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp17_kolom_3":"Mediasi : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp17_kolom_4":"Mediasi : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp17_auto_6":":443.74pt;font-size:12.00pt\\\">c. <span class=\\\"pspp-field\\\"","pspp17_auto_7":":530.14pt;font-size:12.00pt\\\">c. <span class=\\\"pspp-field\\\"","pspp17_auto_8":":644.34pt;font-size:12.00pt\\\">2. <span class=\\\"pspp-field\\\"","pspp17_auto_9":":725.94pt;font-size:12.00pt\\\">2. <span class=\\\"pspp-field\\\""},"PSPP18":{"pspp18_auto_1":"pt;font-size:12.00pt\\\">Register :<span class=\\\"pspp-field\\\"","pspp18_kolom_1":"itable=\\\"true\\\"> <span class=\\\"pspp-field pspp-colon-field\\\"","pspp18_auto_2":":24.00pt;overflow:hidden\\\"> bulan<span class=\\\"pspp-field\\\"","pspp18_kolom_2":"Majelis : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp18_kolom_3":"Majelis : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp18_kolom_4":"Majelis : <span class=\\\"pspp-field pspp-colon-field\\\""},"PSPP19":{"pspp19_auto_1":"nt-size:12.00pt\\\">Nomor Register:<span class=\\\"pspp-field\\\"","pspp19_auto_2":";font-size:12.00pt\\\">kantor hukum<span class=\\\"pspp-field\\\"","pspp19_auto_3":"table=\\\"true\\\"> beralamat di<span class=\\\"pspp-field\\\"","pspp19_auto_4":";font-size:12.00pt\\\">khusus Nomor<span class=\\\"pspp-field\\\"","pspp19_auto_5":"tenteditable=\\\"true\\\"> ,tertanggal<span class=\\\"pspp-field\\\"","pspp19_auto_6":"00pt\\\">Provinsi/KPU Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp19_auto_7":"teditable=\\\"true\\\"> *) Nomor<span class=\\\"pspp-field\\\"","pspp19_auto_8":"teditable=\\\"true\\\"> tentang<span class=\\\"pspp-field\\\"","pspp19_auto_9":" contenteditable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp19_auto_10":"t-size:12.00pt\\\">KPU/KPU Provinsi<span class=\\\"pspp-field\\\"","pspp19_auto_11":"true\\\"> /KPU Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp19_auto_12":"ont-size:12.00pt\\\">berkedudukan di<span class=\\\"pspp-field\\\"","pspp19_auto_13":";font-size:12.00pt\\\">Kantor Hukum<span class=\\\"pspp-field\\\"","pspp19_auto_14":";font-size:12.00pt\\\">beralamat di<span class=\\\"pspp-field\\\"","pspp19_auto_15":";font-size:12.00pt\\\">khusus Nomor<span class=\\\"pspp-field\\\"","pspp19_auto_16":" contenteditable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp19_auto_17":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp19_auto_18":"\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp19_auto_19":"ont-size:12.00pt\\\">Nomor Register<span class=\\\"pspp-field\\\"","pspp19_auto_20":" contenteditable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp19_auto_21":"font-size:12.00pt\\\">Bawaslu Nomor<span class=\\\"pspp-field\\\"","pspp19_auto_22":"nteditable=\\\"true\\\"> Tahun<span class=\\\"pspp-field\\\"","pspp19_auto_23":"t-size:12.00pt\\\">KPU/KPU Provinsi<span class=\\\"pspp-field\\\"","pspp19_auto_24":"true\\\"> /KPU Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp19_auto_25":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp19_auto_26":"\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp19_auto_27":"84pt;font-size:12.00pt\\\">pada hari<span class=\\\"pspp-field\\\"","pspp19_auto_28":"editable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp19_auto_29":"nteditable=\\\"true\\\"> bulan<span class=\\\"pspp-field\\\"","pspp19_auto_30":"nteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp19_auto_31":".34pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp19_auto_32":"p:235.34pt;font-size:12.00pt\\\">2) <span class=\\\"pspp-field\\\"","pspp19_auto_33":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp19_auto_34":"4pt;font-size:12.00pt\\\">pada hari<span class=\\\"pspp-field\\\"","pspp19_auto_35":"editable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp19_auto_36":"\\\" contenteditable=\\\"true\\\"> bulan<span class=\\\"pspp-field\\\"","pspp19_auto_37":"enteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp19_auto_38":".14pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp19_auto_39":"tenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp19_auto_40":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp19_auto_41":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp19_auto_42":"e\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp19_auto_43":";font-size:12.00pt\\\">dibantu oleh<span class=\\\"pspp-field\\\"","pspp19_auto_44":"12.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp19_auto_45":"\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp19_auto_46":"4pt;font-size:12.00pt\\\">pada hari<span class=\\\"pspp-field\\\"","pspp19_auto_47":"editable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp19_auto_48":"enteditable=\\\"true\\\"> bulan<span class=\\\"pspp-field\\\"","pspp19_auto_49":"nteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp19_auto_50":".74pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp19_auto_51":"tenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp19_auto_52":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp19_auto_53":"4pt;font-size:12.00pt\\\">pada hari<span class=\\\"pspp-field\\\"","pspp19_auto_54":"editable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp19_auto_55":"\\\" contenteditable=\\\"true\\\"> bulan<span class=\\\"pspp-field\\\"","pspp19_auto_56":"nteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp19_auto_57":"p:574.54pt;font-size:12.00pt\\\">1) <span class=\\\"pspp-field\\\"","pspp19_auto_58":"tenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp19_auto_59":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp19_auto_60":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp19_auto_61":"-size:12.00pt\\\">Bawaslu Kabupaten<span class=\\\"pspp-field\\\"","pspp19_auto_62":"\\\" contenteditable=\\\"true\\\"> /Kota<span class=\\\"pspp-field\\\"","pspp19_auto_63":"enteditable=\\\"true\\\"> *) dan<span class=\\\"pspp-field\\\"","pspp19_auto_64":";font-size:12.00pt\\\">dibantu oleh<span class=\\\"pspp-field\\\"","pspp19_auto_65":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp19_auto_66":"true\\\"> /Bawaslu Kab…./Kota<span class=\\\"pspp-field\\\""},"PSPP20":{"pspp20_kolom_1":"\\\">Nama : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp20_kolom_2":"kerjaan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp20_kolom_3":"egaraan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp20_kolom_4":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp20_kolom_5":"\\\">Nama : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp20_kolom_6":"kerjaan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp20_kolom_7":"egaraan : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp20_kolom_8":">Alamat : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp20_auto_1":":37.35pt;overflow:hidden\\\"> Bulan<span class=\\\"pspp-field\\\""},"PSPP21":{"pspp21_auto_1":"font-size:12.00pt\\\">UMUM PROVINSI<span class=\\\"pspp-field\\\"","pspp21_auto_2":"ont-size:12.00pt\\\">UMUM KABUPATEN<span class=\\\"pspp-field\\\"","pspp21_auto_3":"\\\" contenteditable=\\\"true\\\"> /KOTA<span class=\\\"pspp-field\\\"","pspp21_auto_4":"nt-size:12.00pt\\\">Nomor Register:<span class=\\\"pspp-field\\\"","pspp21_auto_5":"e:12.00pt\\\">sendiri/Partai Politik<span class=\\\"pspp-field\\\"","pspp21_auto_6":"t-size:12.00pt\\\">KPU/KPU Provinsi<span class=\\\"pspp-field\\\"","pspp21_auto_7":"ize:12.00pt\\\">(jika Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp21_auto_8":";font-size:12.00pt\\\">kantor hukum<span class=\\\"pspp-field\\\"","pspp21_auto_9":"table=\\\"true\\\"> beralamat di<span class=\\\"pspp-field\\\"","pspp21_auto_10":";font-size:12.00pt\\\">khusus Nomor<span class=\\\"pspp-field\\\"","pspp21_auto_11":"ntenteditable=\\\"true\\\"> tertanggal<span class=\\\"pspp-field\\\"","pspp21_auto_12":"t-size:12.00pt\\\">KPU/KPU Provinsi<span class=\\\"pspp-field\\\"","pspp21_auto_13":"\"true\\\"> /KPU Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp21_auto_14":"t-size:12.00pt\\\">KPU/KPU Provinsi<span class=\\\"pspp-field\\\"","pspp21_auto_15":"\"true\\\"> /KPU Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp21_auto_16":" contenteditable=\\\"true\\\"> *)Nomor<span class=\\\"pspp-field\\\"","pspp21_auto_17":" contenteditable=\\\"true\\\"> tentang<span class=\\\"pspp-field\\\"","pspp21_auto_18":" contenteditable=\\\"true\\\"> Tanggal<span class=\\\"pspp-field\\\"","pspp21_auto_19":"t-size:12.00pt\\\">KPU/KPU Provinsi<span class=\\\"pspp-field\\\"","pspp21_auto_20":"true\\\"> /KPU Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp21_auto_21":"font-size:12.00pt\\\">menggunakan di<span class=\\\"pspp-field\\\"","pspp21_auto_22":"nt-size:12.00pt\\\">berkedudukan di<span class=\\\"pspp-field\\\"","pspp21_auto_23":"able=\\\"true\\\"> dengan alamat<span class=\\\"pspp-field\\\"","pspp21_auto_24":";font-size:12.00pt\\\">pada tanggal<span class=\\\"pspp-field\\\"","pspp21_auto_25":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp21_auto_26":"\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp21_auto_27":";font-size:12.00pt\\\">pada tanggal<span class=\\\"pspp-field\\\"","pspp21_auto_28":"ont-size:12.00pt\\\">Nomor Register<span class=\\\"pspp-field\\\"","pspp21_auto_29":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp21_auto_30":"\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp21_auto_31":"ont-size:12.00pt\\\">Nomor Register<span class=\\\"pspp-field\\\"","pspp21_auto_32":" contenteditable=\\\"true\\\"> tanggal<span class=\\\"pspp-field\\\"","pspp21_auto_33":"\\\" contenteditable=\\\"true\\\"> bulan<span class=\\\"pspp-field\\\"","pspp21_auto_34":"enteditable=\\\"true\\\"> Tahun<span class=\\\"pspp-field\\\"","pspp21_auto_35":".44pt;font-size:12.00pt\\\">tanda P<span class=\\\"pspp-field\\\"","pspp21_auto_36":".94pt;font-size:12.00pt\\\">P-3 dst<span class=\\\"pspp-field\\\"","pspp21_auto_37":"5.24pt;font-size:12.00pt\\\">tanda T<span class=\\\"pspp-field\\\"","pspp21_auto_38":"…..\\\" contenteditable=\\\"true\\\"> -T<span class=\\\"pspp-field\\\"","pspp21_auto_39":".94pt;font-size:12.00pt\\\">P-3 dst<span class=\\\"pspp-field\\\"","pspp21_auto_40":"74pt;font-size:12.00pt\\\">tanda PT<span class=\\\"pspp-field\\\"","pspp21_auto_41":"..\\\" contenteditable=\\\"true\\\"> -PT<span class=\\\"pspp-field\\\"","pspp21_auto_42":".24pt;font-size:12.00pt\\\">P-3 dst<span class=\\\"pspp-field\\\"","pspp21_auto_43":"0pt\\\">Provinsi…./Bawaslu Kab/Kota<span class=\\\"pspp-field\\\"","pspp21_auto_44":";font-size:12.00pt\\\">pada tanggal<span class=\\\"pspp-field\\\"","pspp21_auto_45":"4pt;font-size:12.00pt\\\">PROVINSI <span class=\\\"pspp-field\\\"","pspp21_auto_46":"nt-size:12.00pt\\\">KABUPATEN/KOTA <span class=\\\"pspp-field\\\"","pspp21_auto_47":";font-size:12.00pt\\\">pada Tanggal<span class=\\\"pspp-field\\\"","pspp21_auto_48":"font-size:12.00pt\\\">Bawaslu Nomor<span class=\\\"pspp-field\\\"","pspp21_auto_49":"\\\" contenteditable=\\\"true\\\"> Tahun<span class=\\\"pspp-field\\\"","pspp21_auto_50":"e:12.00pt\\\">Provinsi/KPU Kab/Kota<span class=\\\"pspp-field\\\"","pspp21_auto_51":"t;font-size:12.00pt\\\">yang memuat<span class=\\\"pspp-field\\\"","pspp21_auto_52":":559.84pt;font-size:12.00pt\\\">2. <span class=\\\"pspp-field\\\"","pspp21_auto_53":"12.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp21_auto_54":"> /Bawaslu Kabupaten…./Kota<span class=\\\"pspp-field\\\"","pspp21_auto_55":"ize:12.00pt\\\">hari… tanggal….bulan<span class=\\\"pspp-field\\\"","pspp21_auto_56":"nteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp21_auto_57":".64pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp21_auto_58":"p:683.64pt;font-size:12.00pt\\\">2) <span class=\\\"pspp-field\\\"","pspp21_auto_59":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp21_auto_60":"ze:12.00pt\\\">hari… tanggal….bulan<span class=\\\"pspp-field\\\"","pspp21_auto_61":":595.30pt;height:833.50pt\\\"> tahun<span class=\\\"pspp-field\\\"","pspp21_auto_62":"4.74pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp21_auto_63":"ntenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp21_auto_64":"ntenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp21_auto_65":"12.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp21_auto_66":"-size:12.00pt\\\">Bawaslu Kabupaten<span class=\\\"pspp-field\\\"","pspp21_auto_67":"\\\" contenteditable=\\\"true\\\"> /Kota<span class=\\\"pspp-field\\\"","pspp21_auto_68":"12.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp21_auto_69":"> /Bawaslu Kabupaten…./Kota<span class=\\\"pspp-field\\\"","pspp21_auto_70":"ize:12.00pt\\\">hari… tanggal….bulan<span class=\\\"pspp-field\\\"","pspp21_auto_71":"nteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp21_auto_72":".44pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp21_auto_73":"p:261.44pt;font-size:12.00pt\\\">2) <span class=\\\"pspp-field\\\"","pspp21_auto_74":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp21_auto_75":"ze:12.00pt\\\">hari… tanggal….bulan<span class=\\\"pspp-field\\\"","pspp21_auto_76":"enteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp21_auto_77":".24pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp21_auto_78":"tenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp21_auto_79":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp21_auto_80":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp21_auto_81":"-size:12.00pt\\\">Bawaslu Kabupaten<span class=\\\"pspp-field\\\"","pspp21_auto_82":"\\\" contenteditable=\\\"true\\\"> /Kota<span class=\\\"pspp-field\\\"","pspp21_auto_83":"nteditable=\\\"true\\\"> *) dan<span class=\\\"pspp-field\\\"","pspp21_auto_84":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp21_auto_85":"true\\\"> /Bawaslu Kab…./Kota<span class=\\\"pspp-field\\\""},"PSPP22":{"pspp22_tanggal":"an> …/…./20.. <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_kolom_1":"ejadian : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp22_kolom_2":"\\\">Nama : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp22_ktp_pemohon":"a..) Di <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_surat_kuasa_pemohon":"tempat <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_kolom_3":"\\\">Nama : <span class=\\\"pspp-field pspp-colon-field\\\"","pspp22_ktp_termohon":"/span> ada..) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_surat_kuasa_termohon":"/span> ada..) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_permasalahan_1":"kan (1) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_permasalahan_2":"en\\\"> (2) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_permasalahan_3":"en\\\"> (3) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_permasalahan_4":"en\\\"> (4) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_permasalahan_5":"en\\\"> (5) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_tanggapan_1":"hon (1) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_tanggapan_2":"en\\\"> (2) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_tanggapan_3":"en\\\"> (3) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_tanggapan_4":"en\\\"> (4) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_tanggapan_5":"\\\"> (5) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_bukti_1":"ukti (1) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_bukti_2":"den\\\"> (2) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_bukti_3":"en\\\"> (3) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_bukti_4":"en\\\"> (4) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_bukti_5":"en\\\"> (5) <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_hasil":"milu ( <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_putusan_pengawas":"ff;z-index:4\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_putusan_1":"ti: 1. <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_disepakati_1":">1. 2. <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_putusan_2":"rflow:hidden\\\"> <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_disepakati_2":"den\\\"> 2. <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_putusan_3":"en\\\"> 3. <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_disepakati_3":"den\\\"> 3. <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_putusan_4":"en\\\"> 4. <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_disepakati_4":"den\\\"> 4. <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_putusan_5":"en\\\"> 5. <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_disepakati_5":"den\\\"> 5. <span class=\\\"pspp-field pspp-manual-field\\\"","pspp22_auto_1":"font-size:11.50pt\\\">Memutus***), (<span class=\\\"pspp-field\\\"","pspp22_auto_2":"ntenteditable=\\\"true\\\"> ) (<span class=\\\"pspp-field\\\""},"PSPP23":{"pspp23_auto_1":"2.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp23_auto_2":"\\\"> /Bawaslu Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp23_auto_3":"nt-size:12.00pt\\\">Kabupaten/Kota <span class=\\\"pspp-field\\\"","pspp23_auto_4":"editable=\\\"true\\\"> *) Nomor<span class=\\\"pspp-field\\\"","pspp23_auto_5":" contenteditable=\\\"true\\\"> tentang<span class=\\\"pspp-field\\\"","pspp23_auto_6":" contenteditable=\\\"true\\\"> Tanggal<span class=\\\"pspp-field\\\"","pspp23_auto_7":"t-size:12.00pt\\\">KPU/KPU Provinsi<span class=\\\"pspp-field\\\"","pspp23_auto_8":"true\\\"> /KPU Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp23_auto_9":"nt-size:12.00pt\\\">berkedudukan di<span class=\\\"pspp-field\\\"","pspp23_auto_10":"t-size:12.00pt\\\">KPU/KPU Provinsi<span class=\\\"pspp-field\\\"","pspp23_auto_11":"true\\\"> /KPU Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp23_auto_12":"t-size:12.00pt\\\">KPU/KPU Provinsi<span class=\\\"pspp-field\\\"","pspp23_auto_13":"true\\\"> /KPU Kabupaten/Kota<span class=\\\"pspp-field\\\"","pspp23_auto_14":"t;font-size:12.00pt\\\">yang memuat<span class=\\\"pspp-field\\\"","pspp23_auto_15":"12.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp23_auto_16":"> /Bawaslu Kabupaten…./Kota<span class=\\\"pspp-field\\\"","pspp23_auto_17":"ize:12.00pt\\\">hari… tanggal….bulan<span class=\\\"pspp-field\\\"","pspp23_auto_18":"nteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp23_auto_19":".54pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp23_auto_20":"tenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp23_auto_21":"width:595.30pt;height:833.50pt\\\"> <span class=\\\"pspp-field\\\"","pspp23_auto_22":"ze:12.00pt\\\">hari… tanggal….bulan<span class=\\\"pspp-field\\\"","pspp23_auto_23":"enteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp23_auto_24":".54pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp23_auto_25":"tenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp23_auto_26":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp23_auto_27":"t-size:12.00pt\\\">Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp23_auto_28":"-size:12.00pt\\\">Bawaslu Kabupaten<span class=\\\"pspp-field\\\"","pspp23_auto_29":"\\\" contenteditable=\\\"true\\\"> /Kota<span class=\\\"pspp-field\\\"","pspp23_auto_30":"12.00pt\\\">Bawaslu/Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp23_auto_31":"> /Bawaslu Kabupaten…./Kota<span class=\\\"pspp-field\\\"","pspp23_auto_32":"ize:12.00pt\\\">hari… tanggal….bulan<span class=\\\"pspp-field\\\"","pspp23_auto_33":"nteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp23_auto_34":".84pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp23_auto_35":"tenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp23_auto_36":"p:348.84pt;font-size:12.00pt\\\">3) <span class=\\\"pspp-field\\\"","pspp23_auto_37":"ze:12.00pt\\\">hari… tanggal….bulan<span class=\\\"pspp-field\\\"","pspp23_auto_38":"enteditable=\\\"true\\\"> tahun<span class=\\\"pspp-field\\\"","pspp23_auto_39":".24pt;font-size:12.00pt\\\">oleh 1)<span class=\\\"pspp-field\\\"","pspp23_auto_40":"tenteditable=\\\"true\\\"> , 2)<span class=\\\"pspp-field\\\"","pspp23_auto_41":"tenteditable=\\\"true\\\"> , 3)<span class=\\\"pspp-field\\\"","pspp23_auto_42":"t-size:12.00pt\\\">Bawaslu Provinsi<span class=\\\"pspp-field\\\"","pspp23_auto_43":"-size:12.00pt\\\">Bawaslu Kabupaten<span class=\\\"pspp-field\\\"","pspp23_auto_44":"\\\" contenteditable=\\\"true\\\"> /Kota<span class=\\\"pspp-field\\\"","pspp23_auto_45":"nteditable=\\\"true\\\"> *) dan<span class=\\\"pspp-field\\\""}};

        const PSPP_SHEET_KEY_MAP = {"PSPP2":{"nomor":"pspp2_nomor","p1_nama":"pspp2_val_1","p1_jabatan":"pspp2_jabatan","p1_ttl":"pspp2_val_2","p1_wn":"pspp2_val_3","p1_pekerjaan":"pspp2_val_4","p1_alamat":"pspp2_val_5","p2_nama":"pspp2_val_6","p2_jabatan":"pspp2_jabatan_2","p2_ttl":"pspp2_val_7","p2_wn":"pspp2_val_8","p2_pekerjaan":"pspp2_val_9","p2_alamat":"pspp2_val_10","kuasa[0]":"pspp2_penerima_kuasa","kuasa[1]":"pspp2_penerima_kuasa_2","kuasa[2]":"pspp2_penerima_kuasa_3","alamat_kantor":"pspp2_alamat_kantor","tanggal_ttd":"pspp2_kota_tanggal","ttd_pemberi":"","ttd_penerima":""},"PSPP3":{"rows[0].cetak":"pspp3_sel_1","rows[0].digital":"pspp3_sel_2","rows[1].cetak":"pspp3_sel_3","rows[1].digital":"pspp3_sel_4","rows[1].ket":"pspp3_sel_5","rows[2].cetak":"pspp3_sel_6","rows[2].digital":"pspp3_sel_7","rows[2].ket":"pspp3_sel_8","rows[3].cetak":"pspp3_sel_9","rows[3].digital":"pspp3_sel_10","rows[3].ket":"pspp3_sel_11","rows[4].cetak":"pspp3_sel_12","rows[4].digital":"pspp3_sel_13","rows[4].ket":"pspp3_sel_14","rows[5].cetak":"pspp3_sel_15","rows[5].digital":"pspp3_sel_16","rows[5].ket":"pspp3_sel_17","rows[6].cetak":"pspp3_sel_18","rows[6].digital":"pspp3_sel_19","rows[6].ket":"pspp3_sel_20","rows[7].cetak":"pspp3_sel_21","rows[7].digital":"pspp3_sel_22","rows[7].ket":"pspp3_sel_23","rows[8].cetak":"pspp3_sel_24","rows[8].digital":"pspp3_sel_25","rows[8].ket":"pspp3_sel_26","rows[9].cetak":"pspp3_sel_27","rows[9].digital":"pspp3_sel_28","rows[9].ket":"pspp3_sel_29","nomor":"pspp3_nomor","hari":"pspp3_hari","tanggal":"pspp3_tanggal","bulan":"pspp3_bulan","tahun":"pspp3_tahun","pukul":"pspp3_pukul","jenis_dok":"pspp3_identitas","sebagai":"pspp3_penyerah","nama_list[0]":"","diserahkan_oleh":"","rows[0].jenis":"","rows[0].ket":"","rows[1].jenis":"","rows[2].jenis":"","rows[3].jenis":"","rows[4].jenis":"","rows[5].jenis":"","rows[6].jenis":"","rows[7].jenis":"pspp3_sel_31","rows[8].jenis":"","rows[9].jenis":"","cara_serah":"","menyerahkan_nama":"","petugas_nama":""},"PSPP4":{"rows[0].cetak":"pspp4_sel_1","rows[0].digital":"pspp4_sel_2","rows[1].cetak":"pspp4_sel_3","rows[1].digital":"pspp4_sel_4","rows[2].cetak":"pspp4_sel_5","rows[2].digital":"pspp4_sel_6","rows[3].cetak":"pspp4_sel_7","rows[3].digital":"pspp4_sel_8","rows[4].cetak":"pspp4_sel_9","rows[4].digital":"pspp4_sel_10","rows[5].cetak":"pspp4_sel_11","rows[5].digital":"pspp4_sel_12","rows[6].cetak":"pspp4_sel_13","rows[6].digital":"pspp4_sel_14","rows[7].cetak":"pspp4_sel_15","rows[7].digital":"pspp4_sel_16","rows[8].cetak":"pspp4_sel_17","rows[8].digital":"pspp4_sel_18","hari":"pspp4_hari","tanggal":"pspp4_tanggal","bulan":"pspp4_bulan","tahun":"pspp4_tahun","pukul":"pspp4_pukul","nomor_tt":"pspp4_nomor_terima","status_hasil":"pspp4_perbaikan","tanggal_batas":"pspp4_tanggal_penyerahan","instansi":"pspp4_provinsi_2","rows[0].jenis":"","rows[0].status":"","rows[1].jenis":"","rows[1].status":"","rows[2].jenis":"","rows[2].status":"","rows[3].jenis":"","rows[3].status":"","rows[4].jenis":"","rows[4].status":"pspp4_sel_19","rows[5].jenis":"pspp4_sel_20","rows[5].status":"","rows[6].jenis":"pspp4_kabupaten_2","rows[6].status":"","rows[7].jenis":"","rows[7].status":"","rows[8].jenis":"","rows[8].status":"","perbaikan_materiel":"","jabatan_ttd":"","nama_ttd":""},"PSPP5":{"rows[0].cetak":"pspp5_sel_1","rows[0].digital":"pspp5_sel_2","rows[1].cetak":"pspp5_sel_3","rows[1].digital":"pspp5_sel_4","rows[2].cetak":"pspp5_sel_5","rows[2].digital":"pspp5_sel_6","rows[3].cetak":"pspp5_sel_7","rows[3].digital":"pspp5_sel_8","rows[4].cetak":"pspp5_sel_9","rows[4].digital":"pspp5_sel_10","rows[5].cetak":"pspp5_sel_11","rows[5].digital":"pspp5_sel_12","rows[6].cetak":"pspp5_sel_13","rows[6].digital":"pspp5_sel_14","rows[7].cetak":"pspp5_sel_15","rows[7].digital":"pspp5_sel_16","rows[8].cetak":"pspp5_sel_17","rows[8].digital":"pspp5_sel_18","hari":"pspp5_hari","tanggal":"pspp5_tanggal","bulan":"pspp5_bulan","tahun":"pspp5_tahun","pukul":"pspp5_pukul","nomor_tt":"pspp5_nomor_terima","memenuhi":"pspp5_catatan","instansi":"pspp5_provinsi","rows[0].jenis":"","rows[0].status":"","rows[1].jenis":"","rows[1].status":"","rows[2].jenis":"","rows[2].status":"","rows[3].jenis":"","rows[3].status":"","rows[4].jenis":"","rows[4].status":"pspp5_sel_19","rows[5].jenis":"pspp5_sel_20","rows[5].status":"","rows[6].jenis":"","rows[6].status":"","rows[7].jenis":"","rows[7].status":"","rows[8].jenis":"","rows[8].status":"","register":"","catatan":"","jabatan_ttd":"","nama_ttd":""},"PSPP6":{"tanggal":"pspp6_auto_2","tahun":"tahun_perbawaslu","tanggal_ttd":"pspp6_auto_9","ba_verif":"pspp6_auto_1","bulan":"pspp6_auto_3","nomor_tt":"pspp6_kolom_1","p1_nama":"pspp6_kolom_2","p1_wn":"pspp6_kolom_3","p1_alamat":"pspp6_kolom_4","p1_telp":"pspp6_kolom_5","p1_email":"pspp6_kolom_6","p2_nama":"pspp6_kolom_7","p2_wn":"pspp6_kolom_8","p2_alamat":"pspp6_kolom_9","p2_telp":"pspp6_kolom_10","p2_email":"pspp6_auto_5","syarat":"pspp6_auto_6","status_reg":"pspp6_auto_7","instansi":"pspp6_auto_8","pasal":"","perbawaslu_no":"","perbawaslu_tahun":"","nomor_reg":"","nama_ttd":""},"PSPP7":{"bulan":"pspp7_auto_2","nomor_tt":"pspp7_auto_4","p1_nama":"pspp7_kolom_1","p1_wn":"pspp7_kolom_2","p1_alamat":"pspp7_kolom_3","p1_telp":"pspp7_kolom_4","p1_email":"pspp7_kolom_5","p2_nama":"pspp7_kolom_6","p2_wn":"pspp7_kolom_7","p2_alamat":"pspp7_kolom_8","p2_telp":"pspp7_kolom_9","p2_email":"pspp7_kolom_10","tanggal_ttd":"pspp7_auto_5","tanggal":"pspp7_auto_1","tahun":"pspp7_auto_3","nama_ttd":""},"PSPP10":{"nomor_reg":"pspp10_r1_no","kota":"pspp10_auto_2","pihak":"pspp10_auto_3","rows[0].nama":"pspp10_r1_nama_bukti","rows[0].ket":"pspp10_r2_nama_bukti","rows[1].nama":"pspp10_r2_keterangan","rows[1].ket":"pspp10_r3_no","rows[2].nama":"pspp10_r3_nama_bukti","rows[2].ket":"pspp10_r3_keterangan","tanggal_ttd":"pspp10_r4_keterangan","nama_ttd":"pspp10_r5_no"},"PSPP11":{"nomor_reg":"pspp11_auto_12","p1_nama":"pspp11_kolom_1","p1_wn":"pspp11_kolom_2","p1_alamat":"pspp11_kolom_3","p1_telp":"pspp11_kolom_4","p2_nama":"pspp11_kolom_6","p2_wn":"pspp11_kolom_7","p2_alamat":"pspp11_kolom_8","p2_telp":"pspp11_kolom_9","tgl_permohonan_pt":"pspp11_auto_4","kuasa_kepada":"pspp11_auto_5","no_panggilan":"pspp11_auto_7","tgl_panggilan":"pspp11_auto_8","no_tt_surat":"pspp11_auto_9","tgl_tt_surat":"pspp11_auto_10","pasal":"nomor_perbawaslu","perbawaslu_tahun":"pspp11_auto_11","kesimpulan[0]":"kesimpulan_1","kesimpulan[1]":"pspp11_auto_20","anggota_3":"pspp11_auto_40","instansi":"pspp11_auto_48","hari_baca":"pspp11_auto_34","tgl_baca":"pspp11_auto_35","bln_baca":"pspp11_auto_36","thn_baca":"pspp11_auto_37","anggota_1":"pspp11_auto_38","anggota_2":"pspp11_auto_39","majelis_pengganti":"pspp11_auto_51","sekretaris":"pspp11_auto_52","p1_email":"pspp11_kolom_5","p2_email":"","perbawaslu_no":"pspp11_auto_13","hari_pleno":"","tgl_pleno":"","bln_pleno":"pspp11_auto_23","thn_pleno":"pspp11_auto_24","nip_sekretaris":"pspp11_auto_43"},"PSPP12":{"tanggal":"pspp12_auto_3","bulan":"pspp12_auto_4","tahun":"pspp12_auto_5","nomor_reg":"pspp12_auto_6","p1_nama":"pspp12_kolom_1","p1_wn":"pspp12_kolom_2","p1_alamat":"pspp12_kolom_3","p1_telp":"pspp12_kolom_4","p2_nama":"pspp12_kolom_6","p2_wn":"pspp12_kolom_7","p2_alamat":"pspp12_kolom_8","p2_telp":"pspp12_kolom_9","status":"nomor_perbawaslu","perbawaslu_tahun":"tahun_perbawaslu","tanggal_ttd":"pspp12_auto_7","instansi":"pspp12_auto_1","p1_email":"","p2_email":"","perbawaslu_no":"","nama_ttd":""},"PSPP13":{"lampiran":"pspp13_kolom_2","kepada":"pspp13_auto_1","memanggil":"pspp13_auto_5","sebagai":"pspp13_auto_6","acara":"hari_tanggal","waktu":"waktu","tempat":"tempat","agenda":"agenda","nomor":"pspp13_kolom_1","perihal":"","di":"pspp13_auto_3","instansi":"pspp13_auto_4","nomor_reg":"","hari_tgl":"","jabatan_ttd":"","nama_ttd":"","nip_ttd":""},"PSPP14":{"nomor_reg":"pspp14_auto_1","rows[1].hari_tgl":"pspp14_r3_hari_tanggal","rows[0].hari_tgl":"pspp14_r1_hari_tanggal","rows[0].jam":"pspp14_r1_jam","rows[0].pimpinan":"pspp14_r1_pimpinan","rows[0].agenda":"pspp14_r1_agenda","rows[0].tempat":"pspp14_r1_tempat","rows[1].jam":"pspp14_r2_jam","rows[1].pimpinan":"pspp14_r2_pimpinan","rows[1].agenda":"pspp14_r2_agenda","rows[1].tempat":"pspp14_r2_tempat","tanggal_ttd":"","jabatan_ttd":"pspp14_r3_jam","nama_ttd":"pspp14_r3_pimpinan","nip_ttd":"pspp14_r3_agenda"},"PSPP15":{"hari":"pspp15_auto_1","tanggal":"pspp15_auto_2","bulan":"pspp15_auto_3","tahun":"pspp15_auto_4","pukul":"pspp15_auto_5","nama_ahli":"pspp15_auto_6","agama":"pspp15_auto_7","nomor_reg":"pspp15_auto_8","jenis_sumpah":""},"PSPP16":{"hari":"pspp16_auto_1","tanggal":"pspp16_auto_2","bulan":"pspp16_auto_3","tahun":"pspp16_auto_4","pukul":"pspp16_auto_5","nama_saksi":"pspp16_auto_6","agama":"pspp16_auto_7","nomor_reg":"pspp16_auto_8","jenis_sumpah":""},"PSPP17":{"nomor_reg":"pspp17_auto_1","hari":"pspp17_auto_2","tanggal":"pspp17_auto_3","bulan":"pspp17_auto_4","tahun":"pspp17_auto_5","pimpinan1":"pspp17_kolom_2","pimpinan2":"pspp17_kolom_3","pimpinan3":"pspp17_kolom_4","pemohon_hadir[0]":"pemohon_mediasi_a","pemohon_hadir[1]":"pemohon_mediasi_b","termohon_hadir[0]":"termohon_mediasi_a","termohon_hadir[1]":"termohon_mediasi_b","status_sepakat":"catatan_proses_mediasi","hasil_sepakat[1]":"pspp17_auto_8","hasil_sepakat[0]":"","ttd_pimpinan":"","ttd_sekretaris":"","nip_sekretaris":"","ttd_pemohon":"","ttd_termohon":""},"PSPP18":{"nomor_reg":"pspp18_auto_1","hari":"hari_tanggal_mediasi","bulan":"pspp18_auto_2","ketua_majelis":"pspp18_kolom_2","anggota1":"pspp18_kolom_3","anggota2":"pspp18_kolom_4","pemohon_hadir[0]":"pemohon_mediasi_a","pemohon_hadir[1]":"pemohon_mediasi_b","termohon_hadir[0]":"termohon_mediasi_a","saksi_pemohon[0]":"saksi_pemohon_a","saksi_pemohon[1]":"saksi_pemohon_b","saksi_termohon[0]":"saksi_termohon_a","saksi_pt[0]":"saksi_pihak_terkait_a","tanggal":"","tahun":"","ttd_sekretaris":"","nip_sekretaris":""},"PSPP19":{"nomor_reg":"pspp19_auto_1","p1_pek":"penerima_kuasa_pemohon_1","kesepakatan[1]":"penerima_kuasa_pemohon_2","perbawaslu_no":"pspp19_auto_8","perbawaslu_tahun":"pspp19_auto_22","kpu_nama":"pspp19_auto_23","hari_pleno":"pspp19_auto_27","tgl_pleno":"pspp19_auto_28","bln_pleno":"pspp19_auto_29","thn_pleno":"pspp19_auto_30","anggota1":"pspp19_auto_50","ketua":"pspp19_auto_51","anggota2":"pspp19_auto_52","hari_baca":"pspp19_auto_46","tgl_baca":"pspp19_auto_47","bln_baca":"pspp19_auto_48","thn_baca":"pspp19_auto_49","sekretaris":"pspp19_auto_65","p1_nama":"pspp19_auto_2","p1_wn":"pspp19_auto_4","p1_alamat":"pspp19_auto_5","kuasa_pemohon[0]":"pspp19_auto_6","kantor_pemohon":"pspp19_auto_7","alamat_kantor_p":"","skk_p_no":"pspp19_auto_9","skk_p_tgl":"pspp19_auto_10","sk_kpu_no":"pspp19_auto_12","sk_kpu_tentang":"pspp19_auto_13","sk_kpu_tgl":"pspp19_auto_14","kpu_kedudukan":"pspp19_auto_16","kuasa_termohon[0]":"pspp19_auto_17","kantor_termohon":"pspp19_auto_18","alamat_kantor_t":"pspp19_auto_19","skk_t_no":"pspp19_auto_20","skk_t_tgl":"pspp19_auto_21","ba_mediasi_tgl":"","kesepakatan[0]":"pspp19_auto_24","nip_sekretaris":""},"PSPP20":{"instansi":"pspp20_kolom_1","p1_pek":"pspp20_kolom_2","p1_wn":"pspp20_kolom_3","p1_alamat":"pspp20_kolom_4","no_panggilan":"nomor_surat_panggilan","tgl_panggilan":"tanggal_surat_panggilan","bln_panggilan":"pspp20_auto_1","thn_panggilan":"bulan_tahun_surat_panggilan","no_tt_surat":"nomor_surat_tanda_terima","tgl_tt_surat":"tanggal_tanda_terima","bln_tt_surat":"bulan_tanda_terima","thn_tt_surat":"tahun_tanda_terima","ketua":"alasan_gugur_2","anggota2":"kesimpulan_3","nomor_reg":"","p1_nama":"pspp20_kolom_6","alasan_gugur[0]":"","kesimpulan[0]":"","hari_pleno":"","tgl_pleno":"","bln_pleno":"","thn_pleno":"","anggota1":"","sekretaris":"","nip_sekretaris":""},"PSPP21":{"nomor_reg":"pspp21_auto_4","instansi":"pspp21_auto_84","status_pemohon":"pspp21_auto_6","sk_kpu_no":"pspp21_auto_16","sk_kpu_tentang":"pspp21_auto_17","sk_kpu_tgl":"pspp21_auto_18","tgl_pengajuan":"pspp21_auto_24","tgl_register":"pspp21_auto_32","bln_pleno":"pspp21_auto_33","thn_pleno":"pspp21_auto_34","anggota1":"nama_anggota_majelis_1","ketua":"pspp21_auto_58","anggota2":"pspp21_auto_59","tgl_baca":"pspp21_auto_60","thn_baca":"pspp21_auto_61","sekretaris":"nama_sekretaris_ttd","p1_nama":"","p1_pek":"","p1_wn":"","p1_alamat":"pspp21_auto_7","partai":"pspp21_auto_8","kpu_nama":"pspp21_auto_10","pokok_pemohon":"","jawaban_termohon":"","bukti_p[0].nama":"pspp21_auto_19","bukti_p[0].ket":"pspp21_auto_20","bukti_t[0].nama":"pspp21_auto_21","bukti_t[0].ket":"pspp21_auto_22","bukti_pt[0].nama":"pspp21_auto_23","bukti_pt[0].ket":"","tgl_kesimpulan":"pspp21_auto_25","lama_mediasi":"pspp21_auto_27","tgl_mediasi":"pspp21_auto_28","pendapat_majelis":"pspp21_auto_29","perbawaslu_no":"pspp21_auto_30","perbawaslu_tahun":"pspp21_auto_31","perintah_petitum":"","hari_pleno":"pspp21_auto_36","tgl_pleno":"pspp21_auto_37","hari_baca":"pspp21_auto_43","bln_baca":"pspp21_auto_45","nip_sekretaris":"pspp21_auto_53"},"PSPP22":{"tempat_kejadian":"pspp22_kolom_1","ttd_pemohon":"pspp22_kolom_2","ttd_termohon":"pspp22_kolom_3","tanggal":"pspp22_tanggal","p_nama":"","p_ktp":"pspp22_ktp_pemohon","p_skk":"pspp22_surat_kuasa_pemohon","t_nama":"","t_ktp":"pspp22_ktp_termohon","t_skk":"pspp22_surat_kuasa_termohon","masalah[0]":"pspp22_permasalahan_1","tanggapan[0]":"pspp22_permasalahan_2","bukti[0]":"pspp22_permasalahan_3","status_hasil":"pspp22_hasil","disepakati[0]":"pspp22_permasalahan_5","putusan_pengawas[0]":"pspp22_tanggapan_1","ttd_ketua":"pspp22_tanggapan_4"},"PSPP23":{"instansi":"pspp23_auto_1","p1_nama":"pspp23_auto_3","sk_kpu_no":"pspp23_auto_4","tgl_pleno":"pspp23_auto_6","thn_pleno":"pspp23_auto_18","anggota1":"pspp23_auto_24","ketua":"pspp23_auto_25","anggota2":"pspp23_auto_26","tgl_baca":"pspp23_auto_22","thn_baca":"pspp23_auto_23","sekretaris":"pspp23_auto_30","nomor_reg":"","p1_pek":"","p1_wn":"pspp23_auto_5","p1_alamat":"","kpu_nama":"pspp23_auto_7","sk_kpu_tentang":"pspp23_auto_9","sk_kpu_tgl":"pspp23_auto_10","kpu_kedudukan":"pspp23_auto_12","perintah_petitum":"pspp23_auto_15","hari_pleno":"pspp23_auto_17","bln_pleno":"","hari_baca":"","bln_baca":"","nip_sekretaris":"pspp23_auto_36"}};

        function blankPsppState(o) {
            if (Array.isArray(o)) return o.map(blankPsppState);
            if (o && typeof o === 'object') {
                const r = {};
                for (const k of Object.keys(o)) r[k] = blankPsppState(o[k]);
                return r;
            }
            if (typeof o === 'boolean') return false;
            return '';
        }

        const defaultPsppState = getDefaultState();
        const psppEditorState = {};
        for (const code of PSPP_EDITOR_FORMS) {
            psppEditorState[code] = blankPsppState(defaultPsppState[code.toLowerCase()] || {});
        }

        function psppEditorPaths(d) {
            const out = [];
            function walk(obj, prefix) {
                for (const k of Object.keys(obj)) {
                    const v = obj[k];
                    if (Array.isArray(v)) {
                        v.forEach((item, i) => {
                            if (item && typeof item === 'object') walk(item, prefix + k + '[' + i + '].');
                            else out.push({ path: prefix + k + '[' + i + ']', value: item });
                        });
                    } else if (v && typeof v === 'object') {
                        walk(v, prefix + k + '.');
                    } else {
                        out.push({ path: prefix + k, value: v });
                    }
                }
            }
            walk(d || {}, '');
            return out;
        }

        function pathEditorDariInput(input) {
            if (!input) return '';
            if (input.dataset.field) return input.dataset.field;
            if (input.dataset.rowField) return 'rows[' + Number(input.dataset.idx) + '].' + input.dataset.rowField;
            if (input.dataset.list) return input.dataset.list + '[' + Number(input.dataset.idx) + ']';
            if (input.dataset.namedRow) return input.dataset.namedRow + '[' + Number(input.dataset.idx) + '].' + (input.dataset.fieldName || '');
            if (input.dataset.check) return input.dataset.check;
            if (input.dataset.alasan !== undefined) return 'alasan[' + Number(input.dataset.alasan) + ']';
            return '';
        }

        function sheetKeyUntukPath(modelCode, path) {
            const keys = PSPP_SHEET_KEYS[modelCode] || [];
            if (!path) return '';
            // Peta pasti (hasil generator offline) — mencegah kunci ganda yg menimpa isi.
            const petaPasti = (typeof PSPP_SHEET_KEY_MAP !== 'undefined' && PSPP_SHEET_KEY_MAP[modelCode]) || null;
            if (petaPasti) {
                if (Object.prototype.hasOwnProperty.call(petaPasti, path)) return petaPasti[path] || '';
                // path baru/tak dikenal: jangan tebak (lebih aman kosong daripada salah sasaran)
                return '';
            }
            const labelMap = PSPP_SHEET_LABELS[modelCode] || {};
            const short = path.split(/[.\[\]]/).filter(Boolean).pop().toLowerCase();
            const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
            const score = (a, b) => {
                const na = norm(a), nb = norm(b);
                if (!na || !nb) return 0;
                if (na === nb) return 100;
                if (na.includes(nb) || nb.includes(na)) return 80;
                const ta = new Set(na.split(' ').filter(Boolean));
                const tb = new Set(nb.split(' ').filter(Boolean));
                let inter = 0;
                for (const x of ta) if (tb.has(x)) inter++;
                return inter * 10 / Math.min(ta.size, tb.size);
            };
            let best = '', bestScore = -1;
            for (const k of keys) {
                const suffix = k.replace(/^pspp\d+_/, '').replace(/_/g, ' ');
                let sc = Math.max(score(short, suffix), score(short, labelMap[k] || ''));
                const idxMatch = path.match(/\[(\d+)\]/);
                if (idxMatch) {
                    const no = Number(idxMatch[1]) + 1;
                    if (('pspp' + path.split(/[.\[\]]/)[0].slice(4) + '_r' + no + '_').length && k.includes('_r' + no + '_')) sc = Math.max(sc, 70);
                    if ((labelMap[k] || '').includes('Baris ' + no)) sc = Math.max(sc, score(short, labelMap[k]));
                }
                if (sc > bestScore) { bestScore = sc; best = k; }
            }
            if (best && bestScore >= 30) return best;
            const found = keys.find(k => k.toLowerCase().endsWith('_' + short));
            if (found) return found;
            const d = psppEditorState[modelCode] || {};
            const idx = psppEditorPaths(d).findIndex(p => p.path === path);
            return idx >= 0 ? (keys[idx] || '') : '';
        }

        function simpanPsppEditorKeLembar(modelCode, d, input) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;
            const keys = PSPP_SHEET_KEYS[modelCode] || [];
            const paths = psppEditorPaths(d);
            const hanyaPath = input ? pathEditorDariInput(input) : '';
            const petaPasti = (typeof PSPP_SHEET_KEY_MAP !== 'undefined' && PSPP_SHEET_KEY_MAP[modelCode]) || null;
            // dedupe per kunci: bila dua path (anehnya) memetakan kunci sama, utamakan nilai non-kosong
            const tulis = new Map();
            paths.forEach((p, i) => {
                if (hanyaPath && p.path !== hanyaPath) return;
                let key = sheetKeyUntukPath(modelCode, p.path);
                if (!key && !petaPasti) key = keys[i] || '';
                if (!key) return; // '' = tidak ada slot lembar / jangan tebak
                const nilai = Array.isArray(p.value) ? p.value.join(', ') : String(p.value == null ? '' : p.value);
                const prev = tulis.get(key);
                if (prev === undefined || (prev === '' && nilai !== '')) tulis.set(key, nilai);
            });
            tulis.forEach((nilai, key) => {
                container.querySelectorAll('[data-field="' + key + '"]').forEach((el) => tulisIsian(el, nilai));
            });
            if (typeof window.autoSaveForm === 'function' && appState.activeFormModel) {
                window.autoSaveForm(appState.activeFormModel);
            }
            if (typeof window.scheduleSentraArchiveAutosave === 'function') {
                window.scheduleSentraArchiveAutosave();
            }
        }

        let psppEditorListenerPasang = false;
        function cariSheetKeyDariLabelEditor(code, label) {
            const peta = PSPP_SHEET_LABELS[code] || {};
            const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
            const nl = norm(label);
            if (!nl) return '';
            let terbaik = '', skorTerbaik = 0;
            for (const k of Object.keys(peta)) {
                const nk = norm(peta[k]);
                if (!nk) continue;
                let skor = 0;
                if (nk === nl) skor = 100;
                else if (nk.includes(nl) || nl.includes(nk)) skor = 80;
                else {
                    const a = new Set(nl.split(' ').filter(Boolean));
                    const b = new Set(nk.split(' ').filter(Boolean));
                    let inter = 0;
                    for (const x of a) if (b.has(x)) inter++;
                    skor = inter * 10 / Math.min(a.size, b.size);
                }
                if (skor > skorTerbaik) { skorTerbaik = skor; terbaik = k; }
            }
            return skorTerbaik >= 40 ? terbaik : '';
        }

        function pasangDengarPsppEditor() {
            if (psppEditorListenerPasang) return;
            psppEditorListenerPasang = true;
            window.addEventListener('message', function (e) {
                const d = e && e.data;
                if (!d) return;
                const code = String(d.form || '').toUpperCase();
                if (!PSPP_EDITOR_FORMS.includes(code)) return;

                if (d.type === 'SENTRA_PSPP_EDITOR_INPUT') {
                    const container = document.getElementById('directDocumentWorkspaceContainer');
                    if (!container) return;
                    let key = '';
                    if (d.rowField && d.idx !== '') {
                        key = sheetKeyUntukPath(code, 'rows[' + Number(d.idx) + '].' + d.rowField);
                    } else if (d.list && d.idx !== '') {
                        key = sheetKeyUntukPath(code, d.list + '[' + Number(d.idx) + ']');
                    } else if (d.field) {
                        key = sheetKeyUntukPath(code, d.field);
                    }
                    if (!key && !(typeof PSPP_SHEET_KEY_MAP !== 'undefined' && PSPP_SHEET_KEY_MAP[code])) {
                        key = cariSheetKeyDariLabelEditor(code, d.label || d.placeholder);
                    }
                    if (key) {
                        container.querySelectorAll('[data-field="' + key + '"]').forEach((el) => tulisIsian(el, String(d.value || '')));
                    }
                    return;
                }

                if (d.type === 'SENTRA_PSPP_EDITOR_STATE') {
                    psppEditorState[code] = d.data || {};
                    simpanPsppEditorKeLembar(code, psppEditorState[code]);
                }
            });
        }

        function isiPsppEditorDariLembar(modelCode) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            const d = psppEditorState[modelCode];
            if (!container || !d) return;
            const values = {};
            (PSPP_SHEET_KEYS[modelCode] || []).forEach((k) => {
                const el = container.querySelector('[data-field="' + k + '"]');
                values[k] = el ? (el.innerText || '').replace(/\s+/g, ' ').trim() : '';
            });
            const keys = PSPP_SHEET_KEYS[modelCode] || [];
            const petaPasti = (typeof PSPP_SHEET_KEY_MAP !== 'undefined' && PSPP_SHEET_KEY_MAP[modelCode]) || null;
            // tulis kembali nilai ke state berdasarkan peta pasti (atau fallback posisional)
            let idx = 0;
            function walk(obj, prefix) {
                for (const k of Object.keys(obj)) {
                    const v = obj[k];
                    const path = prefix ? (prefix + '.' + k) : k;
                    if (Array.isArray(v)) {
                        v.forEach((item, i) => {
                            const ap = path + '[' + i + ']';
                            if (item && typeof item === 'object') { walk(item, ap); }
                            else {
                                let key = petaPasti ? (petaPasti[ap] || '') : (keys[idx] || '');
                                if (!petaPasti) idx++;
                                else { /* idx tidak dipakai */ }
                                obj[k][i] = (key && values[key] !== undefined) ? values[key] : '';
                                if (petaPasti) { /* no-op */ } else { /* idx sudah maju */ }
                            }
                        });
                    } else if (v && typeof v === 'object') {
                        walk(v, path);
                    } else {
                        let key = petaPasti ? (petaPasti[path] || '') : (keys[idx] || '');
                        if (!petaPasti) idx++;
                        obj[k] = (key && values[key] !== undefined) ? values[key] : '';
                    }
                }
            }
            walk(d, '');
        }

        function beriDataFormFieldEditor(host) {
            host.querySelectorAll('input, select, textarea').forEach((el) => {
                if (el.getAttribute('data-form-field')) return;
                let key = '';
                if (el.dataset.field) key = 'field.' + el.dataset.field;
                else if (el.dataset.rowField) key = 'row.' + el.dataset.idx + '.' + el.dataset.rowField;
                else if (el.dataset.list) key = 'list.' + el.dataset.list + '.' + el.dataset.idx;
                else if (el.dataset.namedRow) key = 'named.' + el.dataset.namedRow + '.' + el.dataset.idx + '.' + (el.dataset.fieldName || '');
                else if (el.dataset.check) key = 'check.' + el.dataset.check;
                else if (el.dataset.alasan !== undefined) key = 'alasan.' + el.dataset.alasan;
                if (key) el.setAttribute('data-form-field', 'psppEditor.' + key);
            });
        }

        function terapkanInputKePsppState(input, modelCode) {
            const d = psppEditorState[modelCode];
            if (!d) return;
            if (input.dataset.field) {
                d[input.dataset.field] = input.value;
            } else if (input.dataset.rowField) {
                const idx = Number(input.dataset.idx);
                if (d.rows && d.rows[idx]) d.rows[idx][input.dataset.rowField] = input.value;
            } else if (input.dataset.list) {
                const idx = Number(input.dataset.idx);
                if (d[input.dataset.list] && d[input.dataset.list][idx] !== undefined) d[input.dataset.list][idx] = input.value;
            } else if (input.dataset.namedRow) {
                const idx = Number(input.dataset.idx);
                const key = input.dataset.namedRow;
                if (d[key] && d[key][idx]) d[key][idx][input.dataset.fieldName] = input.value;
            }
        }

        function pulihkanPsppEditorDariAutosave(host, modelCode) {
            let raw;
            try { raw = localStorage.getItem('sentra_autosave_' + modelCode); } catch (e) { return; }
            if (!raw) return;
            let data;
            try { data = JSON.parse(raw); } catch (e) { return; }
            if (!data || typeof data !== 'object') return;
            host.querySelectorAll('[data-form-field]').forEach((el) => {
                const key = el.getAttribute('data-form-field');
                if (!key || !key.startsWith('psppEditor.') || data[key] === undefined) return;
                if (el.type === 'checkbox') el.checked = !!data[key];
                else el.value = data[key];
                terapkanInputKePsppState(el, modelCode);
            });
        }

        function renderPsppEditorExact(host, modelCode) {
      host.classList.add('pspp-editor-exact');
      host.classList.add('editor-body');
      const currentForm = String(modelCode || "").toLowerCase();
      const meta = FORM_META[currentForm];
      const d = psppEditorState[modelCode];
      const body = host;

      if (currentForm === "pspp2") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Informasi Surat Kuasa</div>
            <div class="grid-2">
              ${fieldInput("nomor", "Nomor Surat Kuasa", d.nomor)}
              ${fieldInput("tanggal_ttd", "Tanggal (Pasuruan, ...)", d.tanggal_ttd)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Pemberi Kuasa</div>
            <div class="subcard">
              <div class="subcard-title">Pemberi Kuasa 1</div>
              <div class="grid-2">
                ${fieldInput("p1_nama", "Nama", d.p1_nama)}
                ${fieldInput("p1_jabatan", "Jabatan", d.p1_jabatan)}
                ${fieldInput("p1_ttl", "Tempat/Tgl Lahir", d.p1_ttl)}
                ${fieldInput("p1_wn", "Warga Negara", d.p1_wn)}
                ${fieldInput("p1_pekerjaan", "Pekerjaan", d.p1_pekerjaan)}
                ${fieldInput("p1_alamat", "Alamat", d.p1_alamat)}
              </div>
            </div>
            <div class="subcard">
              <div class="subcard-title">Pemberi Kuasa 2</div>
              <div class="grid-2">
                ${fieldInput("p2_nama", "Nama", d.p2_nama)}
                ${fieldInput("p2_jabatan", "Jabatan", d.p2_jabatan)}
                ${fieldInput("p2_ttl", "Tempat/Tgl Lahir", d.p2_ttl)}
                ${fieldInput("p2_wn", "Warga Negara", d.p2_wn)}
                ${fieldInput("p2_pekerjaan", "Pekerjaan", d.p2_pekerjaan)}
                ${fieldInput("p2_alamat", "Alamat", d.p2_alamat)}
              </div>
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Daftar Penerima Kuasa (Advokat / Konsultan Hukum)</div>
            <div id="dynContainer">
              ${d.kuasa.map((item, i) => `
                <div class="dyn-row dyn-cols-simple">
                  <span style="font-size:12px;font-weight:700;color:#475569;">${i + 1}.</span>
                  <input type="text" data-list="kuasa" data-idx="${i}" value="${esc(item)}" placeholder="Nama penerima kuasa">
                  <button type="button" class="btn-del" data-del-list="kuasa" data-idx="${i}" title="Hapus">${TRASH_SVG}</button>
                </div>
              `).join("")}
            </div>
            <button type="button" class="btn-add" data-add-list="kuasa">+ Tambah Penerima Kuasa</button>
            <div style="margin-top:12px;">
              ${fieldInput("alamat_kantor", "Alamat Kantor Advokat/Konsultan Hukum", d.alamat_kantor)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Penandatangan (Halaman 2)</div>
            <div class="grid-2">
              ${fieldInput("ttd_pemberi", "Nama Pemberi Kuasa", d.ttd_pemberi)}
              ${fieldInput("ttd_penerima", "Nama Penerima Kuasa", d.ttd_penerima)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp3") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Informasi Tanda Terima</div>
            ${fieldInput("nomor", "Nomor Tanda Terima", d.nomor)}
            <div class="grid-3">
              ${fieldInput("hari", "Hari", d.hari)}
              ${fieldInput("tanggal", "Tanggal", d.tanggal)}
              ${fieldInput("bulan", "Bulan", d.bulan)}
            </div>
            <div class="grid-2">
              ${fieldInput("tahun", "Tahun", d.tahun)}
              ${fieldInput("pukul", "Pukul", d.pukul)}
            </div>
            <div class="grid-2">
              ${fieldSelect("jenis_dok", "Jenis Dokumen Diterima", d.jenis_dok, ["permohonan Pemohon", "jawaban Termohon", "Permohonan Pihak Terkait"])}
              ${fieldSelect("sebagai", "Sebagai", d.sebagai, ["Pemohon", "Termohon", "Pihak Terkait"])}
            </div>
            <div class="grid-2">
              ${fieldInput("diserahkan_oleh", "Diserahkan Oleh", d.diserahkan_oleh)}
              ${fieldSelect("cara_serah", "Cara Penyerahan", d.cara_serah, ["langsung", "tidak langsung", "perbaikan dokumen"])}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Atas Nama</div>
            ${d.nama_list.map((item, i) => `
              <div class="dyn-row dyn-cols-simple">
                <span style="font-size:12px;font-weight:700;color:#475569;">${i + 1}.</span>
                <input type="text" data-list="nama_list" data-idx="${i}" value="${esc(item)}" placeholder="Nama pihak">
                <button type="button" class="btn-del" data-del-list="nama_list" data-idx="${i}" title="Hapus">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-list="nama_list">+ Tambah Nama</button>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Tabel Rincian Dokumen</div>
            <div class="dyn-header dyn-cols-tanda">
              <span>Jenis Dokumen</span><span>Cetak</span><span>Digital</span><span>Keterangan</span><span></span>
            </div>
            ${d.rows.map((r, i) => `
              <div class="dyn-row dyn-cols-tanda">
                <input type="text" data-row-field="jenis" data-idx="${i}" value="${esc(r.jenis)}" placeholder="Jenis dokumen">
                <input type="text" data-row-field="cetak" data-idx="${i}" value="${esc(r.cetak)}" placeholder="0">
                <input type="text" data-row-field="digital" data-idx="${i}" value="${esc(r.digital)}" placeholder="0">
                <input type="text" data-row-field="ket" data-idx="${i}" value="${esc(r.ket)}" placeholder="Asli/pdf">
                <button type="button" class="btn-del" data-del-row="${i}" title="Hapus Baris">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-row="tanda">+ Tambah Baris Tabel</button>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Penandatangan (Halaman 2)</div>
            <div class="grid-2">
              ${fieldInput("menyerahkan_nama", "Yang Menyerahkan", d.menyerahkan_nama)}
              ${fieldInput("petugas_nama", "Petugas Penerima", d.petugas_nama)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp4") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Informasi Verifikasi</div>
            <div class="grid-3">
              ${fieldInput("hari", "Hari", d.hari)}
              ${fieldInput("tanggal", "Tanggal", d.tanggal)}
              ${fieldInput("bulan", "Bulan", d.bulan)}
            </div>
            <div class="grid-2">
              ${fieldInput("tahun", "Tahun", d.tahun)}
              ${fieldInput("pukul", "Pukul", d.pukul)}
            </div>
            <div class="grid-2">
              ${fieldInput("instansi", "Instansi Bawaslu", d.instansi)}
              ${fieldInput("nomor_tt", "Nomor Tanda Terima", d.nomor_tt)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Kelengkapan Dokumen (Tabel)</div>
            <div class="dyn-header dyn-cols-verif">
              <span>Dokumen</span><span>Cetak</span><span>Digital</span><span>Status</span><span></span>
            </div>
            ${d.rows.map((r, i) => `
              <div class="dyn-row dyn-cols-verif">
                <input type="text" data-row-field="jenis" data-idx="${i}" value="${esc(r.jenis)}" placeholder="Nama dokumen">
                <input type="text" data-row-field="cetak" data-idx="${i}" value="${esc(r.cetak)}" placeholder="0">
                <input type="text" data-row-field="digital" data-idx="${i}" value="${esc(r.digital)}" placeholder="0">
                <button type="button" class="status-toggle ${r.status === "Lengkap" ? "lengkap" : "tidak"}" data-toggle-row="${i}">
                  ${r.status === "Lengkap" ? "Lengkap" : "Tdk Lengkap"}
                </button>
                <button type="button" class="btn-del" data-del-row="${i}" title="Hapus Baris">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-row="verif">+ Tambah Baris Tabel</button>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Hasil Verifikasi & Penandatangan</div>
            <div class="grid-2">
              ${fieldSelect("status_hasil", "Status Permohonan", d.status_hasil, ["tidak dapat diterima", "tidak lengkap", "lengkap"])}
              ${fieldInput("tanggal_batas", "Batas Tanggal Penyerahan", d.tanggal_batas)}
            </div>
            ${fieldInput("perbaikan_materiel", "Perbaikan Hasil Verifikasi Materiel", d.perbaikan_materiel)}
            <label class="check-item" style="margin-bottom:10px;">
              <input type="checkbox" data-check="tampilkan_lengkap" ${d.tampilkan_lengkap ? "checked" : ""}>
              <span>Tampilkan paragraf "Jika dinyatakan lengkap" pada Halaman 2</span>
            </label>
            <div class="grid-2">
              ${fieldInput("jabatan_ttd", "Jabatan Penandatangan", d.jabatan_ttd)}
              ${fieldInput("nama_ttd", "Nama Penandatangan", d.nama_ttd)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp5") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Informasi Verifikasi Hasil Perbaikan</div>
            <div class="grid-3">
              ${fieldInput("hari", "Hari", d.hari)}
              ${fieldInput("tanggal", "Tanggal", d.tanggal)}
              ${fieldInput("bulan", "Bulan", d.bulan)}
            </div>
            <div class="grid-2">
              ${fieldInput("tahun", "Tahun", d.tahun)}
              ${fieldInput("pukul", "Pukul", d.pukul)}
            </div>
            <div class="grid-2">
              ${fieldInput("instansi", "Instansi Bawaslu", d.instansi)}
              ${fieldInput("nomor_tt", "Nomor Tanda Terima", d.nomor_tt)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Kelengkapan Dokumen (Tabel)</div>
            <div class="dyn-header dyn-cols-verif">
              <span>Dokumen</span><span>Cetak</span><span>Digital</span><span>Status</span><span></span>
            </div>
            ${d.rows.map((r, i) => `
              <div class="dyn-row dyn-cols-verif">
                <input type="text" data-row-field="jenis" data-idx="${i}" value="${esc(r.jenis)}" placeholder="Nama dokumen">
                <input type="text" data-row-field="cetak" data-idx="${i}" value="${esc(r.cetak)}" placeholder="0">
                <input type="text" data-row-field="digital" data-idx="${i}" value="${esc(r.digital)}" placeholder="0">
                <button type="button" class="status-toggle ${r.status === "Lengkap" ? "lengkap" : "tidak"}" data-toggle-row="${i}">
                  ${r.status === "Lengkap" ? "Lengkap" : "Tdk Lengkap"}
                </button>
                <button type="button" class="btn-del" data-del-row="${i}" title="Hapus Baris">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-row="verif">+ Tambah Baris Tabel</button>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Kesimpulan Pleno & Penandatangan</div>
            <div class="grid-2">
              ${fieldSelect("memenuhi", "Syarat Formal & Materil", d.memenuhi, ["telah", "tidak"])}
              ${fieldSelect("register", "Status Registrasi", d.register, ["dapat diregister", "tidak dapat diregister"])}
            </div>
            ${fieldInput("catatan", "Catatan Pleno", d.catatan)}
            <div class="grid-2">
              ${fieldInput("jabatan_ttd", "Jabatan", d.jabatan_ttd)}
              ${fieldInput("nama_ttd", "Nama Jelas (Halaman 2)", d.nama_ttd)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp6") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Dasar Berita Acara & Tanda Terima</div>
            <div class="grid-2">
              ${fieldInput("ba_verif", "Berita Acara Verifikasi", d.ba_verif)}
              ${fieldInput("nomor_tt", "Nomor Tanda Terima", d.nomor_tt)}
            </div>
            <div class="grid-3">
              ${fieldInput("tanggal", "Tanggal", d.tanggal)}
              ${fieldInput("bulan", "Bulan", d.bulan)}
              ${fieldInput("tahun", "Tahun", d.tahun)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Identitas Pemohon</div>
            <div class="subcard">
              <div class="subcard-title">Pemohon 1</div>
              <div class="grid-2">
                ${fieldInput("p1_nama", "Nama & Pekerjaan", d.p1_nama)}
                ${fieldInput("p1_wn", "Kewarganegaraan", d.p1_wn)}
                ${fieldInput("p1_telp", "Nomor Telepon/HP", d.p1_telp)}
                ${fieldInput("p1_email", "Alamat Email", d.p1_email)}
              </div>
              ${fieldInput("p1_alamat", "Alamat", d.p1_alamat)}
            </div>
            <div class="subcard">
              <div class="subcard-title">Pemohon 2 (Opsional)</div>
              <div class="grid-2">
                ${fieldInput("p2_nama", "Nama & Pekerjaan", d.p2_nama)}
                ${fieldInput("p2_wn", "Kewarganegaraan", d.p2_wn)}
                ${fieldInput("p2_telp", "Nomor Telepon/HP", d.p2_telp)}
                ${fieldInput("p2_email", "Alamat Email", d.p2_email)}
              </div>
              ${fieldInput("p2_alamat", "Alamat", d.p2_alamat)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Status Registrasi & Penandatangan</div>
            <div class="grid-2">
              ${fieldSelect("syarat", "Syarat Formal & Materiel", d.syarat, ["memenuhi", "tidak memenuhi"])}
              ${fieldSelect("status_reg", "Status Registrasi", d.status_reg, ["dapat diregister", "tidak dapat diregister"])}
            </div>
            <div class="grid-2">
              ${fieldInput("instansi", "Instansi", d.instansi)}
              ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
            </div>
            <div class="grid-2">
              ${fieldInput("pasal", "Pasal Perbawaslu", d.pasal)}
              ${fieldInput("perbawaslu_no", "Nomor Perbawaslu", d.perbawaslu_no)}
              ${fieldInput("perbawaslu_tahun", "Tahun Perbawaslu", d.perbawaslu_tahun)}
              ${fieldInput("tanggal_ttd", "Tanggal Tanda Tangan", d.tanggal_ttd)}
            </div>
            ${fieldInput("nama_ttd", "Nama Jelas Penandatangan", d.nama_ttd)}
          </div>
        `;
      } else if (currentForm === "pspp7") {
        const alasanLabels = [
          "objek permohonan dikecualikan;",
          "permohonan melewati batas waktu;",
          "permohonan pernah diregister pada proses penanganan pelanggaran administrasi Pemilu atau pelanggaran pidana Pemilu;",
          "permohonan merupakan sengketa yang terjadi antara calon peserta Pemilu dalam satu Partai Politik;"
        ];
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Informasi Verifikasi</div>
            <div class="grid-3">
              ${fieldInput("tanggal", "Tanggal", d.tanggal)}
              ${fieldInput("bulan", "Bulan", d.bulan)}
              ${fieldInput("tahun", "Tahun", d.tahun)}
            </div>
            ${fieldInput("nomor_tt", "Nomor Tanda Terima Permohonan", d.nomor_tt)}
          </div>
          <div class="sec-block">
            <div class="sec-heading">Identitas Pemohon</div>
            <div class="subcard">
              <div class="subcard-title">Pemohon 1</div>
              <div class="grid-2">
                ${fieldInput("p1_nama", "Nama & Pekerjaan", d.p1_nama)}
                ${fieldInput("p1_wn", "Kewarganegaraan", d.p1_wn)}
                ${fieldInput("p1_telp", "Nomor Telepon/HP", d.p1_telp)}
                ${fieldInput("p1_email", "Alamat Email", d.p1_email)}
              </div>
              ${fieldInput("p1_alamat", "Alamat", d.p1_alamat)}
            </div>
            <div class="subcard">
              <div class="subcard-title">Pemohon 2 (Opsional)</div>
              <div class="grid-2">
                ${fieldInput("p2_nama", "Nama & Pekerjaan", d.p2_nama)}
                ${fieldInput("p2_wn", "Kewarganegaraan", d.p2_wn)}
                ${fieldInput("p2_telp", "Nomor Telepon/HP", d.p2_telp)}
                ${fieldInput("p2_email", "Alamat Email", d.p2_email)}
              </div>
              ${fieldInput("p2_alamat", "Alamat", d.p2_alamat)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Alasan Tidak Dapat Diterima</div>
            ${alasanLabels.map((txt, i) => `
              <label class="check-item">
                <input type="checkbox" data-alasan="${i}" ${d.alasan[i] ? "checked" : ""}>
                <span>${esc(txt)}</span>
              </label>
            `).join("")}
          </div>
          <div class="sec-block">
            <div class="sec-heading">Penandatangan</div>
            <div class="grid-2">
              ${fieldInput("tanggal_ttd", "Tanggal (Pasuruan, ...)", d.tanggal_ttd)}
              ${fieldInput("nama_ttd", "Nama Jelas (Halaman 2)", d.nama_ttd)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp10") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Informasi Daftar Alat Bukti</div>
            <div class="grid-2">
              ${fieldSelect("pihak", "Pihak Pengaju", d.pihak, ["PEMOHON", "TERMOHON", "PIHAK TERKAIT"])}
              ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
            </div>
            <div class="grid-2">
              ${fieldInput("kota", "Kota Tujuan (di...)", d.kota)}
              ${fieldInput("tanggal_ttd", "Tanggal (Pasuruan, ...)", d.tanggal_ttd)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Tabel Daftar Alat Bukti</div>
            <div class="dyn-header dyn-cols-bukti">
              <span>Nama Alat Bukti</span><span>Keterangan</span><span></span>
            </div>
            ${d.rows.map((r, i) => `
              <div class="dyn-row dyn-cols-bukti">
                <input type="text" data-row-field="nama" data-idx="${i}" value="${esc(r.nama)}" placeholder="Nama alat bukti">
                <input type="text" data-row-field="ket" data-idx="${i}" value="${esc(r.ket)}" placeholder="Keterangan">
                <button type="button" class="btn-del" data-del-row="${i}" title="Hapus Baris">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-row="bukti">+ Tambah Baris Alat Bukti</button>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Penandatangan</div>
            ${fieldInput("nama_ttd", "Nama Jelas", d.nama_ttd)}
          </div>
        `;
      } else if (currentForm === "pspp11") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Nomor Register & Pihak Terkait</div>
            ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
            <div class="subcard">
              <div class="subcard-title">Identitas Pihak Terkait 1</div>
              <div class="grid-2">
                ${fieldInput("p1_nama", "Nama & Pekerjaan", d.p1_nama)}
                ${fieldInput("p1_wn", "Kewarganegaraan", d.p1_wn)}
                ${fieldInput("p1_telp", "Nomor Telepon/HP", d.p1_telp)}
                ${fieldInput("p1_email", "Alamat e-mail", d.p1_email)}
              </div>
              ${fieldInput("p1_alamat", "Alamat", d.p1_alamat)}
            </div>
            <div class="grid-2">
              ${fieldInput("tgl_permohonan_pt", "Tgl Permohonan Pihak Terkait", d.tgl_permohonan_pt)}
              ${fieldInput("kuasa_kepada", "Memberikan Kuasa Kepada", d.kuasa_kepada)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Pemanggilan & Dasar Hukum (Halaman 2)</div>
            <div class="grid-2">
              ${fieldInput("no_panggilan", "Nomor Surat Panggilan", d.no_panggilan)}
              ${fieldInput("tgl_panggilan", "Tanggal Surat Panggilan", d.tgl_panggilan)}
              ${fieldInput("no_tt_surat", "Nomor Tanda Terima Surat", d.no_tt_surat)}
              ${fieldInput("tgl_tt_surat", "Tanggal Tanda Terima Surat", d.tgl_tt_surat)}
            </div>
            <div class="grid-3">
              ${fieldInput("pasal", "Pasal", d.pasal)}
              ${fieldInput("perbawaslu_no", "Perbawaslu No", d.perbawaslu_no)}
              ${fieldInput("perbawaslu_tahun", "Tahun", d.perbawaslu_tahun)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Kesimpulan Majelis</div>
            ${d.kesimpulan.map((item, i) => `
              <div class="dyn-row dyn-cols-simple">
                <span style="font-size:12px;font-weight:700;color:#475569;">${i + 1}.</span>
                <input type="text" data-list="kesimpulan" data-idx="${i}" value="${esc(item)}" placeholder="Butir kesimpulan">
                <button type="button" class="btn-del" data-del-list="kesimpulan" data-idx="${i}" title="Hapus">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-list="kesimpulan">+ Tambah Kesimpulan</button>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Rapat Pleno, Majelis & Sekretaris (Hal. 3–4)</div>
            ${fieldInput("instansi", "Instansi Bawaslu", d.instansi)}
            <div class="grid-2">
              ${fieldInput("hari_pleno", "Hari Pleno", d.hari_pleno)}
              ${fieldInput("tgl_pleno", "Tanggal Pleno", d.tgl_pleno)}
              ${fieldInput("bln_pleno", "Bulan Pleno", d.bln_pleno)}
              ${fieldInput("thn_pleno", "Tahun Pleno", d.thn_pleno)}
            </div>
            <div class="grid-2">
              ${fieldInput("hari_baca", "Hari Pembacaan", d.hari_baca)}
              ${fieldInput("tgl_baca", "Tanggal Pembacaan", d.tgl_baca)}
              ${fieldInput("bln_baca", "Bulan Pembacaan", d.bln_baca)}
              ${fieldInput("thn_baca", "Tahun Pembacaan", d.thn_baca)}
            </div>
            <div class="grid-3">
              ${fieldInput("anggota_1", "Anggota Majelis 1", d.anggota_1)}
              ${fieldInput("anggota_2", "Ketua Majelis", d.anggota_2)}
              ${fieldInput("anggota_3", "Anggota Majelis 2", d.anggota_3)}
            </div>
            <label class="check-item" style="margin:6px 0 8px;">
              <input type="checkbox" data-check="pakai_pengganti" ${d.pakai_pengganti ? "checked" : ""}>
              <span>Terdapat Majelis Pengganti</span>
            </label>
            ${d.pakai_pengganti ? fieldInput("majelis_pengganti", "Nama Majelis Pengganti", d.majelis_pengganti) : ""}
            <div class="grid-2">
              ${fieldInput("sekretaris", "Nama Sekretaris", d.sekretaris)}
              ${fieldInput("nip_sekretaris", "NIP Sekretaris", d.nip_sekretaris)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp12") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Informasi Pemeriksaan Pihak Terkait</div>
            <div class="grid-2">
              ${fieldInput("instansi", "Instansi Bawaslu", d.instansi)}
              ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
            </div>
            <div class="grid-3">
              ${fieldInput("tanggal", "Tanggal", d.tanggal)}
              ${fieldInput("bulan", "Bulan", d.bulan)}
              ${fieldInput("tahun", "Tahun", d.tahun)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Identitas Pihak Terkait</div>
            <div class="subcard">
              <div class="subcard-title">Pihak Terkait 1</div>
              <div class="grid-2">
                ${fieldInput("p1_nama", "Nama & Pekerjaan", d.p1_nama)}
                ${fieldInput("p1_wn", "Kewarganegaraan", d.p1_wn)}
                ${fieldInput("p1_telp", "Nomor Telepon/HP", d.p1_telp)}
                ${fieldInput("p1_email", "Alamat e-mail", d.p1_email)}
              </div>
              ${fieldInput("p1_alamat", "Alamat", d.p1_alamat)}
            </div>
            <div class="subcard">
              <div class="subcard-title">Pihak Terkait 2 (Opsional)</div>
              <div class="grid-2">
                ${fieldInput("p2_nama", "Nama & Pekerjaan", d.p2_nama)}
                ${fieldInput("p2_wn", "Kewarganegaraan", d.p2_wn)}
                ${fieldInput("p2_telp", "Nomor Telepon/HP", d.p2_telp)}
                ${fieldInput("p2_email", "Alamat e-mail", d.p2_email)}
              </div>
              ${fieldInput("p2_alamat", "Alamat", d.p2_alamat)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Status & Penandatangan</div>
            <div class="grid-2">
              ${fieldSelect("status", "Status Permohonan", d.status, ["diterima", "tidak dapat diterima"])}
              ${fieldInput("tanggal_ttd", "Tanggal (Pasuruan, ...)", d.tanggal_ttd)}
              ${fieldInput("perbawaslu_no", "Perbawaslu Nomor", d.perbawaslu_no)}
              ${fieldInput("perbawaslu_tahun", "Tahun Perbawaslu", d.perbawaslu_tahun)}
            </div>
            ${fieldInput("nama_ttd", "Nama Penandatangan (Halaman 2)", d.nama_ttd)}
          </div>
        `;
      } else if (currentForm === "pspp13") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Kepala Surat Panggilan</div>
            <div class="grid-2">
              ${fieldInput("nomor", "Nomor Surat", d.nomor)}
              ${fieldInput("lampiran", "Lampiran", d.lampiran)}
            </div>
            ${fieldInput("perihal", "Perihal", d.perihal)}
            <div class="grid-2">
              ${fieldInput("kepada", "Kepada Yth.", d.kepada)}
              ${fieldInput("di", "Di", d.di)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Isi Panggilan & Jadwal</div>
            ${fieldInput("instansi", "Instansi Pemanggil", d.instansi)}
            <div class="grid-2">
              ${fieldInput("memanggil", "Memanggil", d.memanggil)}
              ${fieldSelect("sebagai", "Sebagai", d.sebagai, ["Pemohon", "Termohon", "Pihak Terkait"])}
            </div>
            <div class="grid-2">
              ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
              ${fieldSelect("acara", "Acara", d.acara, ["mediasi", "adjudikasi"])}
            </div>
            <div class="grid-2">
              ${fieldInput("hari_tgl", "Hari/Tanggal", d.hari_tgl)}
              ${fieldInput("waktu", "Waktu", d.waktu)}
            </div>
            ${fieldInput("tempat", "Tempat", d.tempat)}
            ${fieldInput("agenda", "Agenda", d.agenda)}
            <label class="check-item" style="margin-top:6px;">
              <input type="checkbox" data-check="mediasi_pertama" ${d.mediasi_pertama ? "checked" : ""}>
              <span>Tambahkan kalimat persiapan Jawaban Termohon (Mediasi Pertama)</span>
            </label>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Penandatangan</div>
            ${fieldInput("jabatan_ttd", "Jabatan", d.jabatan_ttd)}
            <div class="grid-2">
              ${fieldInput("nama_ttd", "Nama Lengkap", d.nama_ttd)}
              ${fieldInput("nip_ttd", "NIP", d.nip_ttd)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp14") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Informasi Jadwal</div>
            <div class="grid-2">
              ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
              ${fieldInput("tanggal_ttd", "Tanggal (Pasuruan, ...)", d.tanggal_ttd)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Tabel Jadwal Pelaksanaan</div>
            ${d.rows.map((r, i) => `
              <div class="subcard">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <span class="subcard-title" style="margin:0;">Jadwal #${i + 1}</span>
                  <button type="button" class="btn-del" data-del-row="${i}" title="Hapus Baris">${TRASH_SVG}</button>
                </div>
                <div class="grid-2">
                  <div class="field"><label>Hari/Tanggal</label><input type="text" data-row-field="hari_tgl" data-idx="${i}" value="${esc(r.hari_tgl)}"></div>
                  <div class="field"><label>Jam</label><input type="text" data-row-field="jam" data-idx="${i}" value="${esc(r.jam)}"></div>
                  <div class="field"><label>Pimpinan Mediasi / Majelis</label><input type="text" data-row-field="pimpinan" data-idx="${i}" value="${esc(r.pimpinan)}"></div>
                  <div class="field"><label>Agenda</label><input type="text" data-row-field="agenda" data-idx="${i}" value="${esc(r.agenda)}"></div>
                </div>
                <div class="field"><label>Tempat</label><input type="text" data-row-field="tempat" data-idx="${i}" value="${esc(r.tempat)}"></div>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-row="jadwal">+ Tambah Baris Jadwal</button>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Penandatangan</div>
            ${fieldInput("jabatan_ttd", "Jabatan", d.jabatan_ttd)}
            <div class="grid-2">
              ${fieldInput("nama_ttd", "Nama Lengkap", d.nama_ttd)}
              ${fieldInput("nip_ttd", "NIP", d.nip_ttd)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp15" || currentForm === "pspp16") {
        const isAhli = currentForm === "pspp15";
        const nameKey = isAhli ? "nama_ahli" : "nama_saksi";
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Waktu Pelaksanaan Sumpah/Janji</div>
            <div class="grid-3">
              ${fieldInput("hari", "Hari", d.hari)}
              ${fieldInput("tanggal", "Tanggal", d.tanggal)}
              ${fieldInput("bulan", "Bulan", d.bulan)}
            </div>
            <div class="grid-2">
              ${fieldInput("tahun", "Tahun", d.tahun)}
              ${fieldInput("pukul", "Sekitar Pukul", d.pukul)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Identitas ${isAhli ? "Ahli" : "Saksi"} & Sumpah</div>
            ${fieldInput(nameKey, isAhli ? "Nama Ahli" : "Nama Saksi", d[nameKey])}
            <div class="grid-2">
              ${fieldSelect("jenis_sumpah", "Sumpah / Janji", d.jenis_sumpah, ["bersumpah", "berjanji"])}
              ${fieldInput("agama", "Agama", d.agama)}
            </div>
            ${fieldInput("nomor_reg", "Nomor Register Permohonan", d.nomor_reg)}
          </div>
        `;
      } else if (currentForm === "pspp17") {
        const renderSimpleList = (key, title, addLabel) => `
          <div class="sec-block">
            <div class="sec-heading">${title}</div>
            ${d[key].map((item, i) => `
              <div class="dyn-row dyn-cols-simple">
                <span style="font-size:12px;font-weight:700;color:#475569;">${i + 1}.</span>
                <input type="text" data-list="${key}" data-idx="${i}" value="${esc(item)}">
                <button type="button" class="btn-del" data-del-list="${key}" data-idx="${i}">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-list="${key}">+ ${addLabel}</button>
          </div>
        `;
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Informasi Mediasi</div>
            ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
            <div class="grid-2">
              ${fieldInput("hari", "Hari", d.hari)}
              ${fieldInput("tanggal", "Tanggal", d.tanggal)}
              ${fieldInput("bulan", "Bulan", d.bulan)}
              ${fieldInput("tahun", "Tahun", d.tahun)}
            </div>
            <div class="grid-3">
              ${fieldInput("pimpinan1", "Pimpinan Mediasi 1", d.pimpinan1)}
              ${fieldInput("pimpinan2", "Pimpinan Mediasi 2", d.pimpinan2)}
              ${fieldInput("pimpinan3", "Pimpinan Mediasi 3", d.pimpinan3)}
            </div>
          </div>
          ${renderSimpleList("pemohon_hadir", "Kehadiran Pemohon / Kuasa Hukum", "Tambah Pemohon")}
          ${renderSimpleList("termohon_hadir", "Kehadiran Termohon / Kuasa Hukum", "Tambah Termohon")}
          <div class="sec-block">
            <div class="sec-heading">Hasil Mediasi</div>
            ${fieldSelect("status_sepakat", "Status Kesepakatan", d.status_sepakat, ["telah", "tidak"])}
          </div>
          ${d.status_sepakat === "telah"
            ? renderSimpleList("hasil_sepakat", "Hasil Kesepakatan Para Pihak", "Tambah Poin Kesepakatan")
            : renderSimpleList("catatan_tidak", "Catatan Jalannya Mediasi", "Tambah Catatan")}
          <div class="sec-block">
            <div class="sec-heading">Penandatangan (Halaman 2)</div>
            <div class="grid-2">
              ${fieldInput("ttd_pimpinan", "Pimpinan Mediasi", d.ttd_pimpinan)}
              ${fieldInput("ttd_sekretaris", "Sekretaris", d.ttd_sekretaris)}
              ${fieldInput("nip_sekretaris", "NIP Sekretaris", d.nip_sekretaris)}
              ${fieldInput("ttd_pemohon", "Pemohon", d.ttd_pemohon)}
            </div>
            ${fieldInput("ttd_termohon", "Termohon", d.ttd_termohon)}
          </div>
        `;
      } else if (currentForm === "pspp18") {
        const renderSimpleList = (key, title, addLabel) => `
          <div class="sec-block">
            <div class="sec-heading">${title}</div>
            ${d[key].map((item, i) => `
              <div class="dyn-row dyn-cols-simple">
                <span style="font-size:12px;font-weight:700;color:#475569;">${String.fromCharCode(97 + i)}.</span>
                <input type="text" data-list="${key}" data-idx="${i}" value="${esc(item)}">
                <button type="button" class="btn-del" data-del-list="${key}" data-idx="${i}">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-list="${key}">+ ${addLabel}</button>
          </div>
        `;
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Informasi Adjudikasi</div>
            ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
            <div class="grid-2">
              ${fieldInput("hari", "Hari", d.hari)}
              ${fieldInput("tanggal", "Tanggal", d.tanggal)}
              ${fieldInput("bulan", "Bulan", d.bulan)}
              ${fieldInput("tahun", "Tahun", d.tahun)}
            </div>
            <div class="grid-3">
              ${fieldInput("ketua_majelis", "Ketua Majelis", d.ketua_majelis)}
              ${fieldInput("anggota1", "Anggota Majelis 1", d.anggota1)}
              ${fieldInput("anggota2", "Anggota Majelis 2", d.anggota2)}
            </div>
          </div>
          ${renderSimpleList("pemohon_hadir", "1. Pemohon / Kuasa Hukum", "Tambah Pemohon")}
          ${renderSimpleList("termohon_hadir", "2. Termohon / Kuasa Hukum", "Tambah Termohon")}
          ${renderSimpleList("saksi_pemohon", "Saksi/Ahli Pemohon", "Tambah Saksi/Ahli Pemohon")}
          ${renderSimpleList("saksi_termohon", "Saksi/Ahli Termohon", "Tambah Saksi/Ahli Termohon")}
          ${renderSimpleList("saksi_pt", "Saksi/Ahli Pihak Terkait", "Tambah Saksi/Ahli Pihak Terkait")}
          <div class="sec-block">
            <div class="sec-heading">Sekretaris (Halaman 2)</div>
            <div class="grid-2">
              ${fieldInput("ttd_sekretaris", "Nama Sekretaris", d.ttd_sekretaris)}
              ${fieldInput("nip_sekretaris", "NIP", d.nip_sekretaris)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp19") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Putusan Kesepakatan & Pemohon</div>
            ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
            <div class="grid-2">
              ${fieldInput("p1_nama", "Nama Pemohon 1", d.p1_nama)}
              ${fieldInput("p1_pek", "Pekerjaan", d.p1_pek)}
              ${fieldInput("p1_wn", "Kewarganegaraan", d.p1_wn)}
              ${fieldInput("p1_alamat", "Alamat", d.p1_alamat)}
            </div>
            <div class="grid-2">
              ${fieldInput("sk_kpu_no", "Nomor SK/BA KPU", d.sk_kpu_no)}
              ${fieldInput("sk_kpu_tentang", "Tentang", d.sk_kpu_tentang)}
              ${fieldInput("sk_kpu_tgl", "Tanggal SK/BA", d.sk_kpu_tgl)}
              ${fieldInput("ba_mediasi_tgl", "Tanggal BA Mediasi", d.ba_mediasi_tgl)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Butir Kesepakatan Mediasi</div>
            ${d.kesepakatan.map((item, i) => `
              <div class="dyn-row dyn-cols-simple">
                <span style="font-size:12px;font-weight:700;color:#475569;">${i + 1}.</span>
                <input type="text" data-list="kesepakatan" data-idx="${i}" value="${esc(item)}">
                <button type="button" class="btn-del" data-del-list="kesepakatan" data-idx="${i}">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-list="kesepakatan">+ Tambah Butir Kesepakatan</button>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Rapat Pleno & Majelis Adjudikasi</div>
            <div class="grid-2">
              ${fieldInput("hari_pleno", "Hari Pleno", d.hari_pleno)}
              ${fieldInput("tgl_pleno", "Tanggal Pleno", d.tgl_pleno)}
              ${fieldInput("bln_pleno", "Bulan Pleno", d.bln_pleno)}
              ${fieldInput("thn_pleno", "Tahun Pleno", d.thn_pleno)}
            </div>
            <div class="grid-3">
              ${fieldInput("anggota1", "Anggota Majelis 1", d.anggota1)}
              ${fieldInput("ketua", "Ketua Majelis", d.ketua)}
              ${fieldInput("anggota2", "Anggota Majelis 2", d.anggota2)}
            </div>
            <div class="grid-2">
              ${fieldInput("sekretaris", "Sekretaris", d.sekretaris)}
              ${fieldInput("nip_sekretaris", "NIP Sekretaris", d.nip_sekretaris)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp20") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Putusan Gugur & Pemohon</div>
            <div class="grid-2">
              ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
              ${fieldInput("instansi", "Instansi Bawaslu", d.instansi)}
            </div>
            <div class="grid-2">
              ${fieldInput("p1_nama", "Nama Pemohon", d.p1_nama)}
              ${fieldInput("p1_pek", "Pekerjaan", d.p1_pek)}
              ${fieldInput("p1_wn", "Kewarganegaraan", d.p1_wn)}
              ${fieldInput("p1_alamat", "Alamat", d.p1_alamat)}
            </div>
            <div class="grid-2">
              ${fieldInput("no_panggilan", "Nomor Surat Panggilan", d.no_panggilan)}
              ${fieldInput("no_tt_surat", "Nomor Tanda Terima Surat", d.no_tt_surat)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Alasan Gugur</div>
            ${d.alasan_gugur.map((item, i) => `
              <div class="dyn-row dyn-cols-simple">
                <span style="font-size:12px;font-weight:700;color:#475569;">${i + 1})</span>
                <input type="text" data-list="alasan_gugur" data-idx="${i}" value="${esc(item)}">
                <button type="button" class="btn-del" data-del-list="alasan_gugur" data-idx="${i}">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-list="alasan_gugur">+ Tambah Alasan Gugur</button>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Kesimpulan</div>
            ${d.kesimpulan.map((item, i) => `
              <div class="dyn-row dyn-cols-simple">
                <span style="font-size:12px;font-weight:700;color:#475569;">${i + 1}.</span>
                <input type="text" data-list="kesimpulan" data-idx="${i}" value="${esc(item)}">
                <button type="button" class="btn-del" data-del-list="kesimpulan" data-idx="${i}">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-list="kesimpulan">+ Tambah Kesimpulan</button>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Majelis Adjudikasi & Sekretaris</div>
            <div class="grid-3">
              ${fieldInput("anggota1", "Anggota Majelis 1", d.anggota1)}
              ${fieldInput("ketua", "Ketua Majelis", d.ketua)}
              ${fieldInput("anggota2", "Anggota Majelis 2", d.anggota2)}
            </div>
            <div class="grid-2">
              ${fieldInput("sekretaris", "Sekretaris", d.sekretaris)}
              ${fieldInput("nip_sekretaris", "NIP Sekretaris", d.nip_sekretaris)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp21") {
        const renderBuktiTable = (key, title) => `
          <div class="sec-block">
            <div class="sec-heading">${title}</div>
            <div class="dyn-header dyn-cols-bukti"><span>Nama Bukti</span><span>Keterangan</span><span></span></div>
            ${d[key].map((r, i) => `
              <div class="dyn-row dyn-cols-bukti">
                <input type="text" data-named-row="${key}" data-field-name="nama" data-idx="${i}" value="${esc(r.nama)}" placeholder="Nama bukti">
                <input type="text" data-named-row="${key}" data-field-name="ket" data-idx="${i}" value="${esc(r.ket)}" placeholder="Keterangan">
                <button type="button" class="btn-del" data-del-named="${key}" data-idx="${i}">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-named="${key}">+ Tambah Baris Bukti</button>
          </div>
        `;
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Informasi Putusan & Pihak</div>
            <div class="grid-2">
              ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
              ${fieldInput("instansi", "Instansi Bawaslu", d.instansi)}
              ${fieldInput("p1_nama", "Nama Pemohon", d.p1_nama)}
              ${fieldInput("partai", "Partai Politik", d.partai)}
              ${fieldInput("sk_kpu_no", "Nomor SK/BA KPU", d.sk_kpu_no)}
              ${fieldInput("sk_kpu_tentang", "Tentang", d.sk_kpu_tentang)}
            </div>
            <div class="field"><label>Pokok Permohonan Pemohon</label><textarea data-field="pokok_pemohon">${esc(d.pokok_pemohon)}</textarea></div>
            <div class="field"><label>Jawaban Termohon</label><textarea data-field="jawaban_termohon">${esc(d.jawaban_termohon)}</textarea></div>
          </div>
          ${renderBuktiTable("bukti_p", "Tabel Bukti Pemohon (P)")}
          ${renderBuktiTable("bukti_t", "Tabel Bukti Termohon (T)")}
          ${renderBuktiTable("bukti_pt", "Tabel Bukti Pihak Terkait (PT)")}
          <div class="sec-block">
            <div class="sec-heading">Pendapat Hukum & Amar Putusan</div>
            <div class="field"><label>Pendapat Hukum Majelis</label><textarea data-field="pendapat_majelis">${esc(d.pendapat_majelis)}</textarea></div>
            ${fieldSelect("amar_pilihan", "Pilihan Amar Putusan", d.amar_pilihan, ["kabul_seluruhnya", "kabul_sebagian", "tolak_seluruhnya"])}
            ${fieldInput("perintah_petitum", "Isi Perintah Penerbitan Keputusan", d.perintah_petitum)}
            <div class="grid-3">
              ${fieldInput("anggota1", "Anggota Majelis 1", d.anggota1)}
              ${fieldInput("ketua", "Ketua Majelis", d.ketua)}
              ${fieldInput("anggota2", "Anggota Majelis 2", d.anggota2)}
            </div>
            <div class="grid-2">
              ${fieldInput("sekretaris", "Sekretaris", d.sekretaris)}
              ${fieldInput("nip_sekretaris", "NIP Sekretaris", d.nip_sekretaris)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp22") {
        const renderSimpleList = (key, title, addLabel) => `
          <div class="sec-block">
            <div class="sec-heading">${title}</div>
            ${d[key].map((item, i) => `
              <div class="dyn-row dyn-cols-simple">
                <span style="font-size:12px;font-weight:700;color:#475569;">(${i + 1})</span>
                <input type="text" data-list="${key}" data-idx="${i}" value="${esc(item)}">
                <button type="button" class="btn-del" data-del-list="${key}" data-idx="${i}">${TRASH_SVG}</button>
              </div>
            `).join("")}
            <button type="button" class="btn-add" data-add-list="${key}">+ ${addLabel}</button>
          </div>
        `;
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Data Sengketa Antarpeserta</div>
            <div class="grid-2">
              ${fieldInput("tanggal", "Tanggal (dd/mm/yyyy)", d.tanggal)}
              ${fieldInput("tempat_kejadian", "Tempat Kejadian", d.tempat_kejadian)}
            </div>
            <div class="subcard">
              <div class="subcard-title">Identitas Pemohon</div>
              <div class="grid-3">
                ${fieldInput("p_nama", "Nama", d.p_nama)}
                ${fieldSelect("p_ktp", "KTP", d.p_ktp, ["Ada", "Tidak ada"])}
                ${fieldSelect("p_skk", "Surat Kuasa", d.p_skk, ["Ada", "Tidak ada"])}
              </div>
            </div>
            <div class="subcard">
              <div class="subcard-title">Identitas Termohon</div>
              <div class="grid-3">
                ${fieldInput("t_nama", "Nama", d.t_nama)}
                ${fieldSelect("t_ktp", "KTP", d.t_ktp, ["Ada", "Tidak ada"])}
                ${fieldSelect("t_skk", "Surat Kuasa", d.t_skk, ["Ada", "Tidak ada"])}
              </div>
            </div>
          </div>
          ${renderSimpleList("masalah", "1. Permasalahan yang Disengketakan", "Tambah Permasalahan")}
          ${renderSimpleList("tanggapan", "2. Tanggapan Termohon", "Tambah Tanggapan")}
          ${renderSimpleList("bukti", "3. Bukti", "Tambah Bukti")}
          <div class="sec-block">
            <div class="sec-heading">Hasil Penyelesaian Sengketa (Halaman 2)</div>
            ${fieldSelect("status_hasil", "Hasil Mediasi", d.status_hasil, ["Sepakat", "Tidak Sepakat"])}
          </div>
          ${d.status_hasil === "Sepakat"
            ? renderSimpleList("disepakati", "Hal-Hal yang Disepakati", "Tambah Kesepakatan")
            : renderSimpleList("putusan_pengawas", "Putusan Pengawas Pemilu", "Tambah Putusan")}
          <div class="sec-block">
            <div class="sec-heading">Penandatangan</div>
            <div class="grid-3">
              ${fieldInput("ttd_pemohon", "Pemohon", d.ttd_pemohon)}
              ${fieldInput("ttd_termohon", "Termohon", d.ttd_termohon)}
              ${fieldInput("ttd_ketua", "Ketua/Anggota", d.ttd_ketua)}
            </div>
          </div>
        `;
      } else if (currentForm === "pspp23") {
        body.innerHTML = `
          <div class="sec-block">
            <div class="sec-heading">Petikan Putusan & Pemohon</div>
            <div class="grid-2">
              ${fieldInput("nomor_reg", "Nomor Register", d.nomor_reg)}
              ${fieldInput("instansi", "Instansi Bawaslu", d.instansi)}
              ${fieldInput("p1_nama", "Nama Pemohon", d.p1_nama)}
              ${fieldInput("p1_pek", "Pekerjaan", d.p1_pek)}
              ${fieldInput("p1_wn", "Kewarganegaraan", d.p1_wn)}
              ${fieldInput("p1_alamat", "Alamat", d.p1_alamat)}
            </div>
            <div class="grid-2">
              ${fieldInput("kpu_nama", "Termohon (KPU)", d.kpu_nama)}
              ${fieldInput("sk_kpu_no", "Nomor SK/BA", d.sk_kpu_no)}
              ${fieldInput("sk_kpu_tentang", "Tentang", d.sk_kpu_tentang)}
              ${fieldInput("sk_kpu_tgl", "Tanggal SK/BA", d.sk_kpu_tgl)}
            </div>
          </div>
          <div class="sec-block">
            <div class="sec-heading">Amar Petikan Putusan</div>
            ${fieldSelect("amar_pilihan", "Pilihan Amar", d.amar_pilihan, ["kesepakatan", "gugur", "tolak_selamanya", "kabul_seluruhnya", "kabul_sebagian"])}
            ${fieldInput("perintah_petitum", "Isi Perintah (Jika Dikabulkan)", d.perintah_petitum)}
          </div>
          <div class="sec-block">
            <div class="sec-heading">Rapat Pleno & Majelis Adjudikasi</div>
            <div class="grid-2">
              ${fieldInput("hari_pleno", "Hari Pleno", d.hari_pleno)}
              ${fieldInput("tgl_pleno", "Tanggal Pleno", d.tgl_pleno)}
              ${fieldInput("bln_pleno", "Bulan Pleno", d.bln_pleno)}
              ${fieldInput("thn_pleno", "Tahun Pleno", d.thn_pleno)}
            </div>
            <div class="grid-3">
              ${fieldInput("anggota1", "Anggota Majelis 1", d.anggota1)}
              ${fieldInput("ketua", "Ketua Majelis", d.ketua)}
              ${fieldInput("anggota2", "Anggota Majelis 2", d.anggota2)}
            </div>
            <div class="grid-2">
              ${fieldInput("sekretaris", "Sekretaris", d.sekretaris)}
              ${fieldInput("nip_sekretaris", "NIP Sekretaris", d.nip_sekretaris)}
            </div>
          </div>
        `;
      }
    }

    /* ==================== RENDER RIGHT PREVIEW ==================== */
    

        function pasangEventPsppEditorExact(host, modelCode) {
      const editorBody = host;

    editorBody.addEventListener("input", (e) => {
      const t = e.target;
      const d = psppEditorState[modelCode];
      if (t.dataset.field) {
        d[t.dataset.field] = t.value;
        simpanPsppEditorKeLembar(modelCode, d, t);
        
      } else if (t.dataset.rowField) {
        const idx = Number(t.dataset.idx);
        d.rows[idx][t.dataset.rowField] = t.value;
        simpanPsppEditorKeLembar(modelCode, d, t);
        
      } else if (t.dataset.list) {
        const idx = Number(t.dataset.idx);
        d[t.dataset.list][idx] = t.value;
        simpanPsppEditorKeLembar(modelCode, d, t);
        
      } else if (t.dataset.namedRow) {
        const key = t.dataset.namedRow;
        const idx = Number(t.dataset.idx);
        d[key][idx][t.dataset.fieldName] = t.value;
        simpanPsppEditorKeLembar(modelCode, d, t);
        
      }
    });

    editorBody.addEventListener("change", (e) => {
      const t = e.target;
      const d = psppEditorState[modelCode];
      if (t.dataset.check) {
        d[t.dataset.check] = t.checked;
        simpanPsppEditorKeLembar(modelCode, d, t);
        renderPsppEditorExact(host, modelCode); beriDataFormFieldEditor(host);
        
      } else if (t.dataset.alasan !== undefined) {
        d.alasan[Number(t.dataset.alasan)] = t.checked;
        simpanPsppEditorKeLembar(modelCode, d, t);
        
      } else if (t.tagName === "SELECT" && t.dataset.field) {
        d[t.dataset.field] = t.value;
        simpanPsppEditorKeLembar(modelCode, d, t);
        renderPsppEditorExact(host, modelCode); beriDataFormFieldEditor(host);
        
      }
    });

    editorBody.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const d = psppEditorState[modelCode];

      if (btn.dataset.toggleRow !== undefined) {
        const idx = Number(btn.dataset.toggleRow);
        d.rows[idx].status = d.rows[idx].status === "Lengkap" ? "Tidak Lengkap" : "Lengkap";
        simpanPsppEditorKeLembar(modelCode, d, t);
        renderPsppEditorExact(host, modelCode); beriDataFormFieldEditor(host);
        
      } else if (btn.dataset.delRow !== undefined) {
        const idx = Number(btn.dataset.delRow);
        if (d.rows.length > 1) {
          d.rows.splice(idx, 1);
          simpanPsppEditorKeLembar(modelCode, d, t);
          renderPsppEditorExact(host, modelCode); beriDataFormFieldEditor(host);
          
          showToast("Baris tabel dihapus.");
        } else {
          showToast("Minimal 1 baris harus dipertahankan.");
        }
      } else if (btn.dataset.addRow) {
        const type = btn.dataset.addRow;
        if (type === "verif") {
          d.rows.push({ jenis: "Dokumen Tambahan", cetak: "1", digital: "0", status: "Lengkap" });
        } else if (type === "tanda") {
          d.rows.push({ jenis: "Dokumen Tambahan", cetak: "1", digital: "0", ket: "Fotocopy" });
        } else if (type === "bukti") {
          d.rows.push({ nama: "Alat Bukti Tambahan", ket: "Bukti P-" + (d.rows.length + 1) });
        } else if (type === "jadwal") {
          d.rows.push({ hari_tgl: "", jam: "", pimpinan: "", agenda: "", tempat: "" });
        }
        simpanPsppEditorKeLembar(modelCode, d, t);
        renderPsppEditorExact(host, modelCode); beriDataFormFieldEditor(host);
        
        showToast("Baris baru ditambahkan.");
      } else if (btn.dataset.delList) {
        const listName = btn.dataset.delList;
        const idx = Number(btn.dataset.idx);
        if (d[listName].length > 1) {
          d[listName].splice(idx, 1);
          simpanPsppEditorKeLembar(modelCode, d, t);
          renderPsppEditorExact(host, modelCode); beriDataFormFieldEditor(host);
          
        }
      } else if (btn.dataset.addList) {
        const listName = btn.dataset.addList;
        d[listName].push("");
        simpanPsppEditorKeLembar(modelCode, d, t);
        renderPsppEditorExact(host, modelCode); beriDataFormFieldEditor(host);
        
      } else if (btn.dataset.delNamed) {
        const key = btn.dataset.delNamed;
        const idx = Number(btn.dataset.idx);
        if (d[key].length > 1) {
          d[key].splice(idx, 1);
          simpanPsppEditorKeLembar(modelCode, d, t);
          renderPsppEditorExact(host, modelCode); beriDataFormFieldEditor(host);
          
          showToast("Baris bukti dihapus.");
        }
      } else if (btn.dataset.addNamed) {
        const key = btn.dataset.addNamed;
        d[key].push({ nama: "", ket: "" });
        simpanPsppEditorKeLembar(modelCode, d, t);
        renderPsppEditorExact(host, modelCode); beriDataFormFieldEditor(host);
        
        showToast("Baris bukti ditambahkan.");
      }
    });
    }


        function getPsppInputOverride(modelCode) {
            const S = (title, fields) => ({ title, fields });
            const T = (key, label, span, placeholder, rows) => ({ key, label, type: rows ? 'textarea' : 'text', rows, span: span || 1, placeholder: placeholder || '' });
            const TA = (key, label, span, rows) => T(key, label, span || 2, '', rows || 3);
            const schemas = {
                PSPP2: [S("Informasi Surat Kuasa",[T("pspp2_nomor","Nomor Surat Kuasa",1),T("pspp2_val_1","Tanggal (Pasuruan, ...)",1)]),S("Pemberi Kuasa",[T("pspp2_jabatan","Nama",1),T("pspp2_jabatan_2","Jabatan",1),T("pspp2_val_2","Tempat/Tgl Lahir",1),T("pspp2_val_3","Warga Negara",1),T("pspp2_val_4","Pekerjaan",1),T("pspp2_alamat_kantor","Alamat",1),T("pspp2_val_5","Nama",1),T("pspp2_val_6","Jabatan",1),T("pspp2_val_7","Tempat/Tgl Lahir",1),T("pspp2_val_8","Warga Negara",1),T("pspp2_val_9","Pekerjaan",1),T("pspp2_val_10","Alamat",1)]),S("Daftar Penerima Kuasa (Advokat / Konsultan Hukum)",[T("pspp2_penerima_kuasa","Alamat Kantor Advokat/Konsultan Hukum",2)]),S("Penandatangan (Halaman 2)",[T("pspp2_penerima_kuasa_2","Nama Pemberi Kuasa",1),T("pspp2_penerima_kuasa_3","Nama Penerima Kuasa",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp2_kota_tanggal","kota tanggal",1)])],
                PSPP3: [S("Informasi Tanda Terima",[T("pspp3_nomor","Nomor Tanda Terima",1),T("pspp3_hari","Hari",1),T("pspp3_tanggal","Tanggal",1),T("pspp3_bulan","Bulan",1),T("pspp3_tahun","Tahun",1),T("pspp3_pukul","Pukul",1),T("pspp3_identitas","Diserahkan Oleh",1),T("pspp3_penyerah","Jenis Dokumen Diterima",1),T("pspp3_sel_1","Sebagai",1),T("pspp3_sel_2","Cara Penyerahan",1)]),S("Penandatangan (Halaman 2)",[T("pspp3_sel_3","Yang Menyerahkan",1),T("pspp3_sel_4","Petugas Penerima",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp3_sel_5","sel 5",1),T("pspp3_sel_6","sel 6",1),T("pspp3_sel_7","sel 7",1),T("pspp3_sel_8","sel 8",1),T("pspp3_sel_9","sel 9",1),T("pspp3_sel_10","sel 10",1),T("pspp3_sel_11","sel 11",1),T("pspp3_sel_12","sel 12",1),T("pspp3_sel_13","sel 13",1),T("pspp3_sel_14","sel 14",1),T("pspp3_sel_15","sel 15",1),T("pspp3_sel_16","sel 16",1),T("pspp3_sel_17","sel 17",1),T("pspp3_sel_18","sel 18",1),T("pspp3_sel_19","sel 19",1),T("pspp3_sel_20","sel 20",1),T("pspp3_sel_21","sel 21",1),T("pspp3_sel_22","sel 22",1),T("pspp3_sel_23","sel 23",1),T("pspp3_sel_24","sel 24",1),T("pspp3_sel_25","sel 25",1),T("pspp3_sel_26","sel 26",1),T("pspp3_sel_27","sel 27",1),T("pspp3_sel_28","sel 28",1),T("pspp3_sel_29","sel 29",1),T("pspp3_sel_30","sel 30",1),T("pspp3_sel_31","sel 31",1),T("pspp3_sel_32","sel 32",1)])],
                PSPP4: [S("Informasi Verifikasi",[T("pspp4_hari","Hari",1),T("pspp4_tanggal","Tanggal",1),T("pspp4_bulan","Bulan",1),T("pspp4_tahun","Tahun",1),T("pspp4_pukul","Pukul",1),T("pspp4_provinsi","Instansi Bawaslu",1),T("pspp4_kabupaten","Nomor Tanda Terima",1)]),S("Hasil Verifikasi & Penandatangan",[T("pspp4_tanggal_penyerahan","Batas Tanggal Penyerahan",1),T("pspp4_perbaikan","Perbaikan Hasil Verifikasi Materiel",2),T("pspp4_nomor_terima","Jabatan Penandatangan",1),T("pspp4_sel_1","Nama Penandatangan",1),T("pspp4_sel_2","Status Permohonan",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp4_sel_3","sel 3",1),T("pspp4_sel_4","sel 4",1),T("pspp4_sel_5","sel 5",1),T("pspp4_sel_6","sel 6",1),T("pspp4_sel_7","sel 7",1),T("pspp4_sel_8","sel 8",1),T("pspp4_sel_9","sel 9",1),T("pspp4_sel_10","sel 10",1),T("pspp4_sel_11","sel 11",1),T("pspp4_sel_12","sel 12",1),T("pspp4_sel_13","sel 13",1),T("pspp4_sel_14","sel 14",1),T("pspp4_sel_15","sel 15",1),T("pspp4_sel_16","sel 16",1),T("pspp4_sel_17","sel 17",1),T("pspp4_sel_18","sel 18",1),T("pspp4_sel_19","sel 19",1),T("pspp4_sel_20","sel 20",1),T("pspp4_provinsi_2","provinsi 2",1),T("pspp4_kabupaten_2","kabupaten 2",1)])],
                PSPP5: [S("Informasi Verifikasi Hasil Perbaikan",[T("pspp5_hari","Hari",1),T("pspp5_tanggal","Tanggal",1),T("pspp5_bulan","Bulan",1),T("pspp5_tahun","Tahun",1),T("pspp5_pukul","Pukul",1),T("pspp5_provinsi","Instansi Bawaslu",1),T("pspp5_kabupaten","Nomor Tanda Terima",1)]),S("Kesimpulan Pleno & Penandatangan",[T("pspp5_catatan","Catatan Pleno",1),T("pspp5_nomor_terima","Jabatan",1),T("pspp5_sel_1","Nama Jelas (Halaman 2)",1),T("pspp5_sel_2","Syarat Formal & Materil",1),T("pspp5_sel_3","Status Registrasi",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp5_sel_4","sel 4",1),T("pspp5_sel_5","sel 5",1),T("pspp5_sel_6","sel 6",1),T("pspp5_sel_7","sel 7",1),T("pspp5_sel_8","sel 8",1),T("pspp5_sel_9","sel 9",1),T("pspp5_sel_10","sel 10",1),T("pspp5_sel_11","sel 11",1),T("pspp5_sel_12","sel 12",1),T("pspp5_sel_13","sel 13",1),T("pspp5_sel_14","sel 14",1),T("pspp5_sel_15","sel 15",1),T("pspp5_sel_16","sel 16",1),T("pspp5_sel_17","sel 17",1),T("pspp5_sel_18","sel 18",1),T("pspp5_sel_19","sel 19",1),T("pspp5_sel_20","sel 20",1)])],
                PSPP6: [S("Dasar Berita Acara & Tanda Terima",[T("pspp6_auto_1","Berita Acara Verifikasi",1),T("pspp6_auto_7","Nomor Tanda Terima",1),T("pspp6_auto_2","Tanggal",1),T("pspp6_auto_3","Bulan",1),T("pspp6_auto_4","Tahun",1)]),S("Identitas Pemohon",[T("pspp6_kolom_1","Nama & Pekerjaan",1),T("pspp6_kolom_2","Kewarganegaraan",1),T("pspp6_kolom_4","Nomor Telepon/HP",1),T("pspp6_kolom_5","Alamat Email",1),T("pspp6_kolom_3","Alamat",1),T("pspp6_kolom_6","Nama & Pekerjaan",1),T("pspp6_kolom_7","Kewarganegaraan",1),T("pspp6_kolom_9","Nomor Telepon/HP",1),T("pspp6_kolom_10","Alamat Email",1),T("pspp6_kolom_8","Alamat",1)]),S("Status Registrasi & Penandatangan",[T("pspp6_auto_5","Instansi",1),T("pspp6_auto_8","Nomor Register",1),T("pspp6_auto_6","Pasal Perbawaslu",1),T("pspp6_auto_9","Nomor Perbawaslu",1)])],
                PSPP7: [S("Informasi Verifikasi",[T("pspp7_auto_1","Tanggal",1),T("pspp7_auto_2","Bulan",1),T("pspp7_auto_3","Tahun",1),T("pspp7_auto_4","Nomor Tanda Terima Permohonan",2)]),S("Identitas Pemohon",[T("pspp7_kolom_1","Nama & Pekerjaan",1),T("pspp7_kolom_2","Kewarganegaraan",1),T("pspp7_kolom_4","Nomor Telepon/HP",1),T("pspp7_kolom_5","Alamat Email",1),T("pspp7_kolom_3","Alamat",1),T("pspp7_kolom_6","Nama & Pekerjaan",1),T("pspp7_kolom_7","Kewarganegaraan",1),T("pspp7_kolom_9","Nomor Telepon/HP",1),T("pspp7_kolom_10","Alamat Email",1),T("pspp7_kolom_8","Alamat",1)]),S("Penandatangan",[T("pspp7_auto_5","Tanggal (Pasuruan, ...)",1)])],
                PSPP10: [S("Informasi Daftar Alat Bukti",[T("pspp10_auto_1","Nomor Register",1),T("pspp10_auto_2","Kota Tujuan (di...)",1),T("pspp10_auto_3","Tanggal (Pasuruan, ...)",1),T("pspp10_r1_no","Pihak Pengaju",1)]),S("Penandatangan",[T("pspp10_r1_nama_bukti","Nama Jelas",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp10_r1_keterangan","Baris 1 — Keterangan",1),T("pspp10_r2_no","Baris 2 — No",1),T("pspp10_r2_nama_bukti","Baris 2 — Nama Alat Bukti",1),T("pspp10_r2_keterangan","Baris 2 — Keterangan",1),T("pspp10_r3_no","Baris 3 — No",1),T("pspp10_r3_nama_bukti","Baris 3 — Nama Alat Bukti",1),T("pspp10_r3_keterangan","Baris 3 — Keterangan",1),T("pspp10_r4_no","Baris 4 — No",1),T("pspp10_r4_nama_bukti","Baris 4 — Nama Alat Bukti",1),T("pspp10_r4_keterangan","Baris 4 — Keterangan",1),T("pspp10_r5_no","Baris 5 — No",1),T("pspp10_r5_nama_bukti","Baris 5 — Nama Alat Bukti",1),T("pspp10_r5_keterangan","Baris 5 — Keterangan",1)])],
PSPP11: [S("Nomor Register & Pihak Terkait",[T("pspp11_auto_1","Nomor Register",1),T("pspp11_kolom_1","Nama & Pekerjaan",1),T("pspp11_kolom_2","Kewarganegaraan",1),T("pspp11_kolom_4","Nomor Telepon/HP",1),T("pspp11_kolom_5","Alamat e-mail",1),T("pspp11_kolom_3","Alamat",1),T("pspp11_auto_2","Tgl Permohonan Pihak Terkait",1),T("pspp11_auto_5","Memberikan Kuasa Kepada",1)]),S("Pemanggilan & Dasar Hukum (Halaman 2)",[T("pspp11_auto_7","Nomor Surat Panggilan",1),T("pspp11_auto_4","Tanggal Surat Panggilan",1),T("pspp11_auto_9","Nomor Tanda Terima Surat",1),T("pspp11_auto_8","Tanggal Tanda Terima Surat",1),T("pspp11_auto_3","Pasal",1),T("pspp11_kolom_6","Perbawaslu No",1),T("pspp11_auto_18","Tahun",1)]),S("Rapat Pleno, Majelis & Sekretaris (Hal. 3–4)",[T("pspp11_kolom_7","Instansi Bawaslu",1),T("pspp11_auto_15","Hari Pleno",1),T("pspp11_auto_16","Tanggal Pleno",1),T("pspp11_auto_17","Bulan Pleno",1),T("pspp11_auto_25","Tahun Pleno",1),T("pspp11_auto_22","Hari Pembacaan",1),T("pspp11_auto_23","Tanggal Pembacaan",1),T("pspp11_auto_36","Bulan Pembacaan",1),T("pspp11_auto_37","Tahun Pembacaan",1),T("pspp11_kolom_8","Anggota Majelis 1",1),T("pspp11_kolom_9","Ketua Majelis",1),T("pspp11_auto_20","Anggota Majelis 2",1),T("pspp11_auto_6","Nama Majelis Pengganti",1),T("pspp11_auto_10","Nama Sekretaris",1),T("pspp11_auto_11","NIP Sekretaris",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp11_auto_12","Register",1),T("pspp11_auto_13","Provinsi",1),T("pspp11_auto_14","Kabupaten/Kota",1),T("pspp11_auto_19","Tahun *****) yang Dihadiri oleh 1",2),T("pspp11_auto_21","3",1),T("pspp11_auto_24","Tanggal",1),T("pspp11_auto_26","Tanggal Bulan Tahun *******) oleh 1",2),T("pspp11_auto_27","2",1),T("pspp11_auto_28","3",1),T("pspp11_auto_29","Provinsi",1),T("pspp11_auto_30","Kabupaten/Kota",1),T("pspp11_auto_31","/Bawaslu Kabupaten/Kota *) dan Dibantu oleh",2),T("pspp11_auto_32","Provinsi",1),T("pspp11_auto_33","Kabupaten/Kota",1),T("pspp11_auto_34","Hari",1),T("pspp11_auto_35","Tanggal",1),T("pspp11_auto_38","Tahun *****) yang Dihadiri oleh 1",2),T("pspp11_auto_39","2",1),T("pspp11_auto_40","3",1),T("pspp11_auto_41","Hari",1),T("pspp11_auto_42","Tanggal",1),T("pspp11_auto_43","Tanggal",1),T("pspp11_auto_44","Tahun",1),T("pspp11_auto_45","Tanggal Bulan Tahun *******) oleh 1",2),T("pspp11_auto_46","2",1),T("pspp11_auto_47","3",1),T("pspp11_auto_48","Provinsi",1),T("pspp11_auto_49","Kabupaten",1),T("pspp11_auto_50","Kabupaten",1),T("pspp11_auto_51","/ Bawaslu Kabupaten /Kota *) dan",2),T("pspp11_auto_52","Sebagai Majelis Pengganti serta Dibantu oleh",2)])],
PSPP12: [S("Informasi Pemeriksaan Pihak Terkait",[T("pspp12_auto_1","Instansi Bawaslu",1),T("pspp12_auto_6","Nomor Register",1),T("pspp12_auto_3","Tanggal",1),T("pspp12_auto_4","Bulan",1),T("pspp12_auto_5","Tahun",1)]),S("Identitas Pihak Terkait",[T("pspp12_kolom_1","Nama & Pekerjaan",1),T("pspp12_kolom_2","Kewarganegaraan",1),T("pspp12_kolom_4","Nomor Telepon/HP",1),T("pspp12_kolom_5","Alamat e-mail",1),T("pspp12_kolom_3","Alamat",1),T("pspp12_kolom_6","Nama & Pekerjaan",1),T("pspp12_kolom_7","Kewarganegaraan",1),T("pspp12_kolom_9","Nomor Telepon/HP",1),T("pspp12_kolom_10","Alamat e-mail",1),T("pspp12_kolom_8","Alamat",1)]),S("Status & Penandatangan",[T("pspp12_auto_7","Tanggal (Pasuruan, ...)",1),T("pspp12_auto_2","Perbawaslu Nomor",1)])],
PSPP13: [S("Kepala Surat Panggilan",[T("pspp13_kolom_1","Nomor Surat",1),T("pspp13_kolom_2","Lampiran",1),T("pspp13_auto_1","Perihal",1),T("pspp13_auto_2","Kepada Yth.",1),T("pspp13_auto_3","Di",1)]),S("Isi Panggilan & Jadwal",[T("pspp13_auto_4","Instansi Pemanggil",1),T("pspp13_auto_5","Memanggil",1),T("pspp13_auto_6","Nomor Register",1)])],
PSPP14: [S("Informasi Jadwal",[T("pspp14_auto_1","Nomor Register",1),T("pspp14_r1_hari_tanggal","Tanggal (Pasuruan, ...)",1)]),S("Penandatangan",[T("pspp14_r1_jam","Jabatan",1),T("pspp14_r1_pimpinan","Nama Lengkap",1),T("pspp14_r1_agenda","NIP",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp14_r1_tempat","Baris 1 — Tempat",1),T("pspp14_r2_hari_tanggal","Baris 2 — Hari/Tanggal",1),T("pspp14_r2_jam","Baris 2 — Jam",1),T("pspp14_r2_pimpinan","Baris 2 — Pimpinan Mediasi/Majelis Adjudikasi",2),T("pspp14_r2_agenda","Baris 2 — Agenda",1),T("pspp14_r2_tempat","Baris 2 — Tempat",1),T("pspp14_r3_hari_tanggal","Baris 3 — Hari/Tanggal",1),T("pspp14_r3_jam","Baris 3 — Jam",1),T("pspp14_r3_pimpinan","Baris 3 — Pimpinan Mediasi/Majelis Adjudikasi",2),T("pspp14_r3_agenda","Baris 3 — Agenda",1),T("pspp14_r3_tempat","Baris 3 — Tempat",1)])],
PSPP15: [S("Waktu Pelaksanaan Sumpah/Janji",[T("pspp15_auto_1","Hari",1),T("pspp15_auto_3","Tanggal",1),T("pspp15_auto_4","Bulan",1),T("pspp15_auto_2","Tahun",1),T("pspp15_auto_5","Sekitar Pukul",1)]),S("Identitas  & Sumpah",[T("pspp15_auto_7","Agama",1),T("pspp15_auto_8","Nomor Register Permohonan",1),T("pspp15_auto_6","Sumpah / Janji",1)])],
PSPP16: [S("Waktu Pelaksanaan Sumpah/Janji",[T("pspp16_auto_1","Hari",1),T("pspp16_auto_3","Tanggal",1),T("pspp16_auto_4","Bulan",1),T("pspp16_auto_2","Tahun",1),T("pspp16_auto_5","Sekitar Pukul",1)]),S("Identitas  & Sumpah",[T("pspp16_auto_7","Agama",1),T("pspp16_auto_8","Nomor Register Permohonan",1),T("pspp16_auto_6","Sumpah / Janji",1)])],
PSPP17: [S("Informasi Mediasi",[T("pspp17_kolom_1","Nomor Register",1),T("pspp17_auto_1","Hari",1),T("pspp17_auto_4","Tanggal",1),T("pspp17_auto_5","Bulan",1),T("pspp17_auto_2","Tahun",1),T("pspp17_kolom_2","Pimpinan Mediasi 1",1),T("pspp17_kolom_3","Pimpinan Mediasi 2",1),T("pspp17_kolom_4","Pimpinan Mediasi 3",1)]),S("Hasil Mediasi",[T("pspp17_auto_3","Status Kesepakatan",1)]),S("Penandatangan (Halaman 2)",[T("pspp17_auto_6","Pimpinan Mediasi",1),T("pspp17_auto_7","Sekretaris",1),T("pspp17_auto_8","NIP Sekretaris",1),T("pspp17_auto_9","Pemohon",1)])],
PSPP18: [S("Informasi Adjudikasi",[T("pspp18_kolom_1","Nomor Register",1),T("pspp18_auto_1","Hari",1),T("pspp18_auto_2","Tanggal",1),T("pspp18_kolom_2","Bulan",1),T("pspp18_kolom_3","Tahun",1),T("pspp18_kolom_4","Ketua Majelis",1)])],
PSPP19: [S("Putusan Kesepakatan & Pemohon",[T("pspp19_auto_1","Nomor Register",1),T("pspp19_auto_2","Nama Pemohon 1",1),T("pspp19_auto_3","Pekerjaan",1),T("pspp19_auto_4","Kewarganegaraan",1),T("pspp19_auto_14","Alamat",1),T("pspp19_auto_5","Nomor SK/BA KPU",1),T("pspp19_auto_8","Tentang",1),T("pspp19_auto_28","Tanggal SK/BA",1),T("pspp19_auto_35","Tanggal BA Mediasi",1)]),S("Rapat Pleno & Majelis Adjudikasi",[T("pspp19_auto_27","Hari Pleno",1),T("pspp19_auto_36","Tanggal Pleno",1),T("pspp19_auto_29","Bulan Pleno",1),T("pspp19_auto_22","Tahun Pleno",1),T("pspp19_auto_6","Anggota Majelis 1",1),T("pspp19_auto_7","Ketua Majelis",1),T("pspp19_auto_32","Anggota Majelis 2",1),T("pspp19_auto_9","Sekretaris",1),T("pspp19_auto_10","NIP Sekretaris",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp19_auto_11","Kabupaten/Kota",1),T("pspp19_auto_12","Berkedudukan di",1),T("pspp19_auto_13","Hukum",1),T("pspp19_auto_15","Nomor",1),T("pspp19_auto_16","Nomor",1),T("pspp19_auto_17","Provinsi",1),T("pspp19_auto_18","Kabupaten/Kota",1),T("pspp19_auto_19","Register",1),T("pspp19_auto_20","Register",1),T("pspp19_auto_21","Nomor",1),T("pspp19_auto_23","Provinsi",1),T("pspp19_auto_24","Kabupaten/Kota",1),T("pspp19_auto_25","Provinsi",1),T("pspp19_auto_26","Kabupaten/Kota",1),T("pspp19_auto_30","Tahun",1),T("pspp19_auto_31","Tahun ****) yang Dihadiri oleh 1",2),T("pspp19_auto_33","3",1),T("pspp19_auto_34","Hari",1),T("pspp19_auto_37","Tahun",1),T("pspp19_auto_38","Tanggal Bulan Tahun ******) oleh 1",2),T("pspp19_auto_39","2",1),T("pspp19_auto_40","3",1),T("pspp19_auto_41","Provinsi",1),T("pspp19_auto_42","Kabupaten/Kota",1),T("pspp19_auto_43","/Bawaslu Kabupaten/Kota *) dan Dibantu oleh",2),T("pspp19_auto_44","Provinsi",1),T("pspp19_auto_45","Kabupaten/Kota",1),T("pspp19_auto_46","Hari",1),T("pspp19_auto_47","Tanggal",1),T("pspp19_auto_48","Bulan",1),T("pspp19_auto_49","Tahun",1),T("pspp19_auto_50","Tahun *****) yang Dihadiri oleh 1",2),T("pspp19_auto_51","2",1),T("pspp19_auto_52","3",1),T("pspp19_auto_53","Hari",1),T("pspp19_auto_54","Tanggal",1),T("pspp19_auto_55","Tanggal",1),T("pspp19_auto_56","Tahun",1),T("pspp19_auto_57","Tanggal Bulan Tahun *******) oleh 1",2),T("pspp19_auto_58","2",1),T("pspp19_auto_59","3",1),T("pspp19_auto_60","Provinsi",1),T("pspp19_auto_61","Kabupaten",1),T("pspp19_auto_62","Kabupaten",1),T("pspp19_auto_63","/ Bawaslu Kabupaten /Kota *) dan",2),T("pspp19_auto_64","Sebagai Majelis Pengganti serta Dibantu oleh",2),T("pspp19_auto_65","Provinsi",1),T("pspp19_auto_66","Kab…./Kota",1)])],
PSPP20: [S("Putusan Gugur & Pemohon",[T("pspp20_kolom_1","Nomor Register",1),T("pspp20_kolom_2","Instansi Bawaslu",1),T("pspp20_kolom_5","Nama Pemohon",1),T("pspp20_kolom_6","Pekerjaan",1),T("pspp20_kolom_3","Kewarganegaraan",1),T("pspp20_kolom_4","Alamat",1),T("pspp20_kolom_7","Nomor Surat Panggilan",1),T("pspp20_kolom_8","Nomor Tanda Terima Surat",1)]),S("Majelis Adjudikasi & Sekretaris",[T("pspp20_auto_1","Anggota Majelis 1",1)])],
PSPP21: [S("Informasi Putusan & Pihak",[T("pspp21_auto_4","Nomor Register",1),T("pspp21_auto_1","Instansi Bawaslu",1),T("pspp21_auto_2","Nama Pemohon",1),T("pspp21_auto_5","Partai Politik",1),T("pspp21_auto_10","Nomor SK/BA KPU",1),T("pspp21_auto_18","Tentang",1),TA("pspp21_auto_3","Pokok Permohonan Pemohon",2,3),TA("pspp21_auto_6","Jawaban Termohon",2,3)]),S("Pendapat Hukum & Amar Putusan",[T("pspp21_auto_7","Isi Perintah Penerbitan Keputusan",2),T("pspp21_auto_8","Anggota Majelis 1",1),T("pspp21_auto_9","Ketua Majelis",1),T("pspp21_auto_58","Anggota Majelis 2",1),T("pspp21_auto_11","Sekretaris",1),T("pspp21_auto_12","NIP Sekretaris",1),T("pspp21_auto_13","Pilihan Amar Putusan",1),TA("pspp21_auto_14","Pendapat Hukum Majelis",2,3)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp21_auto_15","Kabupaten/Kota",1),T("pspp21_auto_16","Kabupaten/Kota",1),T("pspp21_auto_17","Nomor",1),T("pspp21_auto_19","Provinsi",1),T("pspp21_auto_20","Kabupaten/Kota",1),T("pspp21_auto_21","Berkedudukan Jika Menggunakan di",2),T("pspp21_auto_22","Berkedudukan di",1),T("pspp21_auto_23","Alamat",1),T("pspp21_auto_24","Tanggal",1),T("pspp21_auto_25","Provinsi",1),T("pspp21_auto_26","Kabupaten/Kota",1),T("pspp21_auto_27","Tanggal",1),T("pspp21_auto_28","Register",1),T("pspp21_auto_29","Provinsi",1),T("pspp21_auto_30","Kabupaten/Kota",1),T("pspp21_auto_31","Register",1),T("pspp21_auto_32","Register",1),T("pspp21_auto_33","Tanggal",1),T("pspp21_auto_34","Tahun",1),T("pspp21_auto_35","Telah Dileges dan Diberi Tanda P",2),T("pspp21_auto_36","Dst",1),T("pspp21_auto_37","Telah Dileges serta Diberi Tanda T",2),T("pspp21_auto_38","Telah Dileges serta Diberi Tanda T",2),T("pspp21_auto_39","Dst",1),T("pspp21_auto_40","Telah Dileges dan Diberi Tanda PT",2),T("pspp21_auto_41","Telah Dileges dan Diberi Tanda PT",2),T("pspp21_auto_42","Dst",1),T("pspp21_auto_43","Kab/Kota",1),T("pspp21_auto_44","Tanggal",1),T("pspp21_auto_45","KEWENANGAN BAWASLU/BAWASLU PROVINSI",2),T("pspp21_auto_46","KEWENANGAN BAWASLU/BAWASLU PROVINSI /BAWASLU KABUPATEN/KOTA",2),T("pspp21_auto_47","Tanggal",1),T("pspp21_auto_48","Nomor",1),T("pspp21_auto_49","Nomor",1),T("pspp21_auto_50","Kab/Kota",1),T("pspp21_auto_51","Memuat",1),T("pspp21_auto_52","auto 52",1),T("pspp21_auto_53","Provinsi",1),T("pspp21_auto_54","Kabupaten…./Kota",1),T("pspp21_auto_55","Tanggal….bulan",1),T("pspp21_auto_56","Tahun",1),T("pspp21_auto_57","Tahun *******) yang Dihadiri oleh 1",2),T("pspp21_auto_59","3",1),T("pspp21_auto_60","Tanggal….bulan",1),T("pspp21_auto_61","Tahun",1),T("pspp21_auto_62","Hari… Tanggal….bulan Tahun *********) oleh 1",2),T("pspp21_auto_63","2",1),T("pspp21_auto_64","3",1),T("pspp21_auto_65","Provinsi",1),T("pspp21_auto_66","Kabupaten",1),T("pspp21_auto_67","Kabupaten",1),T("pspp21_auto_68","Provinsi",1),T("pspp21_auto_69","Kabupaten…./Kota",1),T("pspp21_auto_70","Tanggal….bulan",1),T("pspp21_auto_71","Tahun",1),T("pspp21_auto_72","Tahun *******) yang Dihadiri oleh 1",2),T("pspp21_auto_73","2",1),T("pspp21_auto_74","3",1),T("pspp21_auto_75","Tanggal….bulan",1),T("pspp21_auto_76","Tahun",1),T("pspp21_auto_77","Hari… Tanggal….bulan Tahun *********) oleh 1",2),T("pspp21_auto_78","2",1),T("pspp21_auto_79","3",1),T("pspp21_auto_80","Provinsi",1),T("pspp21_auto_81","Kabupaten",1),T("pspp21_auto_82","Kabupaten",1),T("pspp21_auto_83","/ Bawaslu Kabupaten /Kota *) dan",2),T("pspp21_auto_84","Provinsi",1),T("pspp21_auto_85","Kab…./Kota",1)])],
PSPP22: [S("Data Sengketa Antarpeserta",[T("pspp22_tanggal","Tanggal (dd/mm/yyyy)",1),T("pspp22_kolom_1","Tempat Kejadian",1),T("pspp22_kolom_2","Nama",1),T("pspp22_kolom_3","Nama",1),T("pspp22_ktp_pemohon","KTP",1),T("pspp22_surat_kuasa_pemohon","Surat Kuasa",1),T("pspp22_ktp_termohon","KTP",1),T("pspp22_surat_kuasa_termohon","Surat Kuasa",1)]),S("Hasil Penyelesaian Sengketa (Halaman 2)",[T("pspp22_hasil","Hasil Mediasi",1)]),S("Penandatangan",[T("pspp22_permasalahan_1","Pemohon",1),T("pspp22_tanggapan_1","Termohon",1),T("pspp22_permasalahan_2","Ketua/Anggota",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp22_permasalahan_3","Permasalahan 3",1),T("pspp22_permasalahan_4","Permasalahan 4",1),T("pspp22_permasalahan_5","Permasalahan 5",1),T("pspp22_tanggapan_2","Tanggapan Termohon 2",1),T("pspp22_tanggapan_3","Tanggapan Termohon 3",1),T("pspp22_tanggapan_4","Tanggapan Termohon 4",1),T("pspp22_tanggapan_5","Tanggapan Termohon 5",1),T("pspp22_bukti_1","Bukti 1",1),T("pspp22_bukti_2","Bukti 2",1),T("pspp22_bukti_3","Bukti 3",1),T("pspp22_bukti_4","Bukti 4",1),T("pspp22_bukti_5","Bukti 5",1),T("pspp22_putusan_pengawas","Putusan Pengawas Pemilu",1),T("pspp22_putusan_1","Putusan Pengawas Pemilu 1",1),T("pspp22_disepakati_1","Hal yang Disepakati 1",1),T("pspp22_putusan_2","Putusan Pengawas Pemilu 2",1),T("pspp22_disepakati_2","Hal yang Disepakati 2",1),T("pspp22_putusan_3","Putusan Pengawas Pemilu 3",1),T("pspp22_disepakati_3","Hal yang Disepakati 3",1),T("pspp22_putusan_4","Putusan Pengawas Pemilu 4",1),T("pspp22_disepakati_4","Hal yang Disepakati 4",1),T("pspp22_putusan_5","Putusan Pengawas Pemilu 5",1),T("pspp22_disepakati_5","Hal yang Disepakati 5",1),T("pspp22_auto_1","(",1),T("pspp22_auto_2","( ) (",1)])],
PSPP23: [S("Petikan Putusan & Pemohon",[T("pspp23_auto_4","Nomor Register",1),T("pspp23_auto_1","Instansi Bawaslu",1),T("pspp23_auto_2","Nama Pemohon",1),T("pspp23_auto_3","Pekerjaan",1),T("pspp23_auto_5","Kewarganegaraan",1),T("pspp23_auto_6","Alamat",1),T("pspp23_auto_7","Termohon (KPU)",1),T("pspp23_auto_8","Nomor SK/BA",1),T("pspp23_auto_9","Tentang",1),T("pspp23_auto_10","Tanggal SK/BA",1)]),S("Amar Petikan Putusan",[T("pspp23_auto_11","Isi Perintah (Jika Dikabulkan)",2),T("pspp23_auto_12","Pilihan Amar",1)]),S("Rapat Pleno & Majelis Adjudikasi",[T("pspp23_auto_13","Hari Pleno",1),T("pspp23_auto_14","Tanggal Pleno",1),T("pspp23_auto_15","Bulan Pleno",1),T("pspp23_auto_18","Tahun Pleno",1),T("pspp23_auto_16","Anggota Majelis 1",1),T("pspp23_auto_17","Ketua Majelis",1),T("pspp23_auto_20","Anggota Majelis 2",1),T("pspp23_auto_19","Sekretaris",1),T("pspp23_auto_21","NIP Sekretaris",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp23_auto_22","Tanggal….bulan",1),T("pspp23_auto_23","Tahun",1),T("pspp23_auto_24","Hari… Tanggal….bulan Tahun ******) oleh 1",2),T("pspp23_auto_25","2",1),T("pspp23_auto_26","3",1),T("pspp23_auto_27","Provinsi",1),T("pspp23_auto_28","Kabupaten",1),T("pspp23_auto_29","Kabupaten",1),T("pspp23_auto_30","Provinsi",1),T("pspp23_auto_31","Kabupaten…./Kota",1),T("pspp23_auto_32","Tanggal….bulan",1),T("pspp23_auto_33","Tahun",1),T("pspp23_auto_34","Tahun ****) yang Dihadiri oleh 1",2),T("pspp23_auto_35","2",1),T("pspp23_auto_36","3",1),T("pspp23_auto_37","Tanggal….bulan",1),T("pspp23_auto_38","Tahun",1),T("pspp23_auto_39","Hari… Tanggal….bulan Tahun ******) oleh 1",2),T("pspp23_auto_40","2",1),T("pspp23_auto_41","3",1),T("pspp23_auto_42","Provinsi",1),T("pspp23_auto_43","Kabupaten",1),T("pspp23_auto_44","Kabupaten",1),T("pspp23_auto_45","/ Bawaslu Kabupaten /Kota *) dan",2)])],
            };
            return schemas[modelCode] || null;
        }

        function renderLaporanStructuredFormPspp(host, modelCode) {
            modelCode = String(modelCode || '').trim().toUpperCase();
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) {
                host.innerHTML = '';
                return;
            }

            if (PSPP_EDITOR_FORMS.includes(modelCode)) {
                pasangDengarPsppEditor();
                const form = String(modelCode).toLowerCase();
                const src = '/sentra/pspp-editor.html?form=' + encodeURIComponent(form);
                const existing = host.querySelector('iframe#psppEditorFrame');
                if (!existing || existing.getAttribute('src') !== src) {
                    host.innerHTML = '<iframe id="psppEditorFrame" title="Editor PSPP" src="' + src + '" style="display:block;width:100%;min-height:1100px;border:0;background:#fff;"></iframe>';
                }
                return;
            }
            const override = getPsppInputOverride(modelCode);
            if (override) {
                host.innerHTML = override.map((section) => `<section class="sentra-form-section">
                        <h4 class="sentra-form-section-title">${escapeHtmlText(section.title)}</h4>
                        <div class="sentra-form-grid">
                            ${section.fields.map(renderLaporanFormField).join('')}
                        </div>
                    </section>`).join('');
                host.querySelectorAll('[data-form-field]').forEach((input) => {
                    const key = input.getAttribute('data-form-field');
                    input.value = ambilNilaiFieldLembar(key);
                });
                return;
            }

            // Urutan elemen mengikuti pratinjau kanan.
            const orderMap = new Map();
            let order = 0;
            container.querySelectorAll('*').forEach((el) => orderMap.set(el, order++));

            // Tabel tetap dirender sebagai tabel seperti formulir B.1. Field di
            // dalamnya tidak boleh muncul lagi sebagai input datar.
            const tableFields = new Set();
            const tableSections = [];
            container.querySelectorAll('table').forEach((t) => {
                if (!t.querySelector('[data-field]')) return;
                const html = renderTableKiriHtml(t);
                if (!html) return;
                t.querySelectorAll('[data-field]').forEach((el) => {
                    const k = el.getAttribute('data-field');
                    if (k) tableFields.add(k);
                });
                tableSections.push({
                    jenis: 'tabel',
                    order: orderMap.get(t) ?? 0,
                    title: cariJudulBagianPspp(t) || judulTabelFallback(t),
                    html,
                });
            });

            // Semua isian non-tabel menjadi satu kolom label + input, persis
            // seperti susunan section/grid pada formulir penanganan pelanggaran.
            const sudah = new Set();
            const fieldSections = [];
            container.querySelectorAll('[data-field]').forEach((el) => {
                const key = el.getAttribute('data-field');
                if (!key || sudah.has(key) || tableFields.has(key)) return;
                sudah.add(key);

                const label = cariLabelFieldPspp(el) || labelDariKunciFieldPspp(key) || key;
                const ph = el.getAttribute('data-placeholder') || '';
                // Daftar bernomor (permasalahan, tanggapan, bukti, hal yang
                // disepakati) bisa berisi kalimat panjang; tampilkan sebagai
                // textarea agar petugas tidak mengetik di kolom satu baris.
                const multiline = el.getAttribute('data-input') === 'textarea';
                fieldSections.push({
                    jenis: 'field',
                    order: orderMap.get(el) ?? 0,
                    title: cariJudulBagianPspp(el) || 'Isian Blangko',
                    fields: [{
                        key,
                        label,
                        type: multiline ? 'textarea' : 'text',
                        rows: multiline ? 3 : undefined,
                        span: multiline || label.length > 28 ? 2 : 1,
                        placeholder: ph && !/^[.\s…]+$/.test(ph) ? ph : '',
                    }],
                });
            });

            const semua = [...fieldSections, ...tableSections].sort((a, b) => a.order - b.order);

            // Satukan bagian field yang bersebelahan dan berjudul sama.
            const bagian = [];
            semua.forEach((item) => {
                const prev = bagian[bagian.length - 1];
                if (item.jenis === 'field' && prev && prev.jenis === 'field' && prev.title === item.title) {
                    prev.fields.push(...item.fields);
                } else {
                    bagian.push(item);
                }
            });

            if (!bagian.length) {
                host.innerHTML = `
                    <div class="sentra-form-empty">
                        <i class="fa-solid fa-circle-info"></i>
                        <p>Blangko ini tidak memiliki isian yang bisa dipetakan. Silakan isi langsung pada pratinjau.</p>
                    </div>`;
                return;
            }

            host.innerHTML = bagian.map((item) => {
                if (item.jenis === 'field') {
                    return `<section class="sentra-form-section">
                        <h4 class="sentra-form-section-title">${escapeHtmlText(item.title)}</h4>
                        <div class="sentra-form-grid">
                            ${item.fields.map(renderLaporanFormField).join('')}
                        </div>
                    </section>`;
                }
                return `<section class="sentra-form-section sentra-table-section">
                    <h4 class="sentra-form-section-title">${escapeHtmlText(item.title)}</h4>
                    ${item.html}
                </section>`;
            }).join('');

            host.querySelectorAll('[data-form-field]').forEach((input) => {
                const key = input.getAttribute('data-form-field');
                input.value = ambilNilaiFieldLembar(key);
            });
        }

        /** Samakan nilai select wadah, tambahkan opsi bila nama belum ada. */
        function pasangNilaiSelectWadah(select, value) {
            if (!select) return;
            if (value && !Array.from(select.options).some((opt) => opt.value === value)) {
                const opt = document.createElement('option');
                opt.value = value;
                opt.textContent = value;
                select.appendChild(opt);
            }
            select.value = value;
        }

        /** Ketikan pada panel kiri langsung ditulis ke lembar pratinjau. */
        function syncStructuredFieldToSheet(input) {
            const key = input?.getAttribute('data-form-field');
            if (!key) return;
            const value = input.value;
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;

            container.querySelectorAll(`[data-field="${key}"]`).forEach((el) => tulisIsian(el, value));

            // Nama pelapor/penerima: satu nama untuk semua kolom (GRUP_NAMA).
            const grup = GRUP_DARI_FIELD.get(key);
            if (grup) {
                tulisNamaKeGrup(grup, value);
                const host = document.getElementById('laporanStructuredForm');
                if (host) {
                    (GRUP_NAMA[grup] || []).forEach((fieldKey) => {
                        if (fieldKey === key) return;
                        host.querySelectorAll(`[data-form-field="${fieldKey}"]`).forEach((lain) => {
                            if (lain.value !== value) lain.value = value;
                        });
                    });
                }
                if (grup === 'pelapor') {
                    const w = document.getElementById('wadah_pelapor');
                    if (w && w.value !== value) w.value = value;
                    // Perbarui status berkas & alur langkah mengikuti nama.
                    if (typeof refreshPelaporStatus === 'function') refreshPelaporStatus();
                    if (typeof renderFormStepFlow === 'function') renderFormStepFlow();
                } else if (grup === 'penerima') {
                    pasangNilaiSelectWadah(document.getElementById('wadah_penerima'), value);
                }
            }

            if (key === 'nomor') {
                const w = document.getElementById('wadah_nomor');
                if (w && w.value !== value) w.value = value;
            } else if (key === 'tanggal') {
                const w = document.getElementById('wadah_tanggal');
                if (w && w.value !== value) w.value = value;
            }

            // Auto-save ke localStorage (debounced) agar data tidak hilang saat refresh/internet mati.
            if (typeof window.autoSaveForm === 'function' && appState.activeFormModel) {
                window.autoSaveForm(appState.activeFormModel);
            }
            if (typeof window.scheduleSentraArchiveAutosave === 'function') {
                window.scheduleSentraArchiveAutosave();
            }
        }

        /** Isi ulang panel terstruktur dari isi lembar pratinjau. */
        function refreshStructuredFormValues() {
            const host = document.getElementById('laporanStructuredForm');
            if (!host) return;
            host.querySelectorAll('[data-form-field]').forEach((input) => {
                const key = input.getAttribute('data-form-field');
                const value = ambilNilaiFieldLembar(key);
                if (input.tagName === 'SELECT') {
                    if (value && !Array.from(input.options).some((opt) => opt.value === value)) {
                        const opt = document.createElement('option');
                        opt.value = value;
                        opt.textContent = value;
                        input.appendChild(opt);
                    }
                }
                if (input.value !== value) input.value = value;
            });
        }

        /** Buka/tutup panel pratinjau F4 di sebelah kanan. */
        function toggleLaporanPreview(force) {
            const body = document.getElementById('laporanPreviewBody');
            const panel = document.getElementById('laporanPreviewPanel');
            const form = document.getElementById('laporanFormPanel');
            const label = document.getElementById('laporanPreviewToggleLabel');
            const icon = document.querySelector('#laporanPreviewToggle i');
            if (!body) return;

            const buka = typeof force === 'boolean' ? force : body.classList.contains('hidden');
            body.classList.toggle('hidden', !buka);
            if (panel) {
                panel.classList.toggle('col-span-12', !buka);
                panel.classList.toggle('col-span-7', buka);
            }
            if (form) {
                form.classList.toggle('col-span-12', !buka);
                form.classList.toggle('col-span-5', buka);
            }
            if (label) label.textContent = buka ? 'Tutup' : 'Lihat';
            if (icon) icon.className = buka ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
        }

        /* =====================================================================
           SARAN NAMA PELAPOR / PEMOHON DI MENU INPUT LAPORAN

           Nama yang sudah pernah dicatat ditawarkan sebagai saran saat
           petugas mengetik, sehingga berkas orang yang sama tetap
           terhubung dan tidak terpecah karena salah ketik. Tidak ada
           panel tambahan: cukup satu kolom isian seperti biasa.
           ===================================================================== */

        /** Daftar orang pada kategori aktif, dikelompokkan per nama. */
        function getLaporanPersonGroups() {
            const category = appState.activeLaporanCategory || 'pelanggaran';
            return groupArchivesByPerson(
                appState.archives.filter(item => item.category === category)
            );
        }

        /** Cocokkan kata kunci dengan nama orang (tanpa peduli besar/kecil). */
        function filterPersonGroups(keyword) {
            const q = String(keyword || '').toLowerCase().replace(/\s+/g, ' ').trim();
            const groups = getLaporanPersonGroups();
            if (!q) return groups.slice(0, 6);
            return groups.filter(g => g.nama.toLowerCase().indexOf(q) !== -1).slice(0, 6);
        }

        /** Tampilkan daftar saran nama di bawah kolom isian. */
        function showPelaporSuggestions(keyword) {
            const box = document.getElementById('pelaporSuggestions');
            if (!box) return;

            const groups = filterPersonGroups(keyword);
            if (groups.length === 0) {
                hidePelaporSuggestions();
                return;
            }

            appState.pelaporSuggestionIndex = -1;
            box.innerHTML = groups.map((group, i) => {
                const next = getNextModelForPerson(group.category, group.key);
                const info = next
                    ? `lanjut ${getModelShortLabel(next)}`
                    : 'formulir lengkap';
                const tone = next ? 'text-slate-500' : 'text-emerald-700';
                return `<button type="button" data-index="${i}"
                    onmousedown="pickPelaporSuggestion(event, '${escapeJsAttr(group.key)}')"
                    class="w-full text-left px-2.5 py-1.5 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition">
                    <div class="text-[11px] font-semibold text-slate-800 truncate">${escapeHtmlText(group.nama)}</div>
                    <div class="text-[10px] ${tone}">${group.items.length} berkas • ${escapeHtmlText(group.modelCodes.map(getModelShortLabel).join(', '))} • ${escapeHtmlText(info)}</div>
                </button>`;
            }).join('');

            box.classList.remove('hidden');
        }

        function hidePelaporSuggestions() {
            const box = document.getElementById('pelaporSuggestions');
            if (box) box.classList.add('hidden');
        }

        /** Pilih salah satu saran: nama & tanggal terisi, formulir disiapkan. */
        function pickPelaporSuggestion(event, personKey) {
            if (event) event.preventDefault();
            hidePelaporSuggestions();

            const group = getPersonGroupByKey(appState.activeLaporanCategory || 'pelanggaran', personKey);
            if (!group) return;

            const input = document.getElementById('wadah_pelapor');
            if (input) input.value = group.nama;

            const tanggal = document.getElementById('wadah_tanggal');
            if (tanggal && group.latest.tanggal) tanggal.value = group.latest.tanggal;

            syncWadahMetadataToSheet('pelapor', group.nama);
            if (group.latest.tanggal) syncWadahMetadataToSheet('tanggal', group.latest.tanggal);

            // Siapkan formulir yang belum dimiliki orang ini
            const nextModel = getNextModelForPerson(group.category, group.key);
            if (nextModel) openSpecificForm(nextModel);

            updatePelaporStatus(group.nama);
            showToast(nextModel
                ? `Nama ${group.nama} terisi — formulir ${getModelShortLabel(nextModel)} siap diisi.`
                : `${group.nama} sudah memiliki semua formulir.`);
        }

        /** Navigasi saran dengan tombol panah atas/bawah + Enter. */
        function handlePelaporKeydown(event) {
            const box = document.getElementById('pelaporSuggestions');
            const isOpen = box && !box.classList.contains('hidden');

            if (event.key === 'Escape') {
                hidePelaporSuggestions();
                return;
            }

            if (!isOpen) {
                if (event.key === 'ArrowDown') showPelaporSuggestions(event.target.value);
                return;
            }

            const items = Array.from(box.querySelectorAll('button[data-index]'));
            if (items.length === 0) return;

            let index = typeof appState.pelaporSuggestionIndex === 'number' ? appState.pelaporSuggestionIndex : -1;

            if (event.key === 'ArrowDown') {
                event.preventDefault();
                index = (index + 1) % items.length;
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                index = index <= 0 ? items.length - 1 : index - 1;
            } else if (event.key === 'Enter') {
                if (index >= 0 && items[index]) {
                    event.preventDefault();
                    items[index].dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
                }
                return;
            } else {
                return;
            }

            appState.pelaporSuggestionIndex = index;
            items.forEach((el, i) => {
                el.className = i === index
                    ? 'w-full text-left px-2.5 py-1.5 bg-slate-100 border-b border-slate-100 last:border-0 transition'
                    : 'w-full text-left px-2.5 py-1.5 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition';
            });
        }

        /** Saat nama diketik manual: sinkronkan ke lembar & perbarui status. */
        function handlePelaporInput(value) {
            syncWadahMetadataToSheet('pelapor', value);
            showPelaporSuggestions(value);
            updatePelaporStatus(value);
            // Panel "Lanjutkan Pengisian" ikut menyesuaikan: begitu nama
            // diketik, petugas langsung melihat formulir apa yang sudah
            // dimiliki nama tersebut.
            if (typeof renderFormStepFlow === 'function') renderFormStepFlow();
        }

        /**
         * Status kecil di atas kolom nama: memberi tahu apakah nama yang
         * diketik sudah pernah tercatat atau masih baru.
         */
        function updatePelaporStatus(nama) {
            const el = document.getElementById('laporanPersonStatus');
            if (!el) return;

            const q = String(nama || '').toLowerCase().replace(/\s+/g, ' ').trim();
            if (!q) {
                el.className = 'text-[10px] font-semibold text-slate-400';
                el.textContent = '';
                return;
            }

            const groups = getLaporanPersonGroups();
            const found = groups.find(g => g.nama.toLowerCase().replace(/\s+/g, ' ').trim() === q);

            if (found) {
                el.className = 'text-[10px] font-semibold text-emerald-700';
                el.textContent = `${found.items.length} formulir • 1 berkas`;
            } else {
                el.className = 'text-[10px] font-semibold text-amber-700';
                el.textContent = 'Nama baru';
            }
        }

        /** Segarkan status saat kategori atau data arsip berubah. */
        function refreshPelaporStatus() {
            const input = document.getElementById('wadah_pelapor');
            updatePelaporStatus(input ? input.value : '');
        }

        /* =====================================================================
           LANJUTKAN PENGISIAN — SATU NAMA, SATU BERKAS

           Setelah petugas menyimpan satu formulir, panel di bawah lembar
           menawarkan formulir berikutnya. Untuk Penanganan Pelanggaran
           urutannya baku (B.1 → B.3 → B.3.1 → B.4); untuk Penyelesaian
           Sengketa petugas bebas memilih blangko PSPP mana pun.

           Nomor formulir dan nama pelapor ikut dibawa supaya tidak perlu
           mengetik ulang, sehingga semua formulir orang yang sama tetap
           berkumpul dalam satu berkas arsip.
           ===================================================================== */

        const FORM_FLOW_ORDER = ['B1', 'B3', 'B3_1', 'B4'];

        function getFormFlowIndex(modelCode) {
            return FORM_FLOW_ORDER.indexOf(modelCode);
        }

        /**
         * Formulir yang SUDAH dimiliki nama pelapor/pemohon yang sedang diisi.
         *
         * Dipakai panel "Lanjutkan Pengisian" untuk menandai formulir mana
         * yang sudah tersimpan, sehingga petugas tahu apa yang masih kurang
         * tanpa harus membuka menu Arsip.
         */
        function getOwnedFormsForActivePerson() {
            const category = appState.activeLaporanCategory || 'pelanggaran';
            const nama = (document.getElementById('wadah_pelapor')?.value || '').trim();
            if (!nama || nama === '-') return { nama: '', models: [], total: 0 };

            const kunci = `${category}|${nama.toLowerCase().replace(/\s+/g, ' ').trim()}`;
            const models = [];
            let total = 0;
            appState.archives.forEach(item => {
                if (getPersonKey(item) !== kunci) return;
                total++;
                if (models.indexOf(item.model) === -1) models.push(item.model);
            });
            return { nama, models, total };
        }

        /**
         * Isi dropdown "Lanjutkan ke formulir yang diinginkan" dengan SEMUA
         * formulir pada kategori aktif. Tanda:
         *   ●  formulir yang sedang terbuka
         *   ✓  formulir yang sudah tersimpan untuk nama tersebut
         */
        function renderContinueFormSelect(ownedModels) {
            const select = document.getElementById('continueFormSelect');
            if (!select) return;

            const category = appState.activeLaporanCategory || 'pelanggaran';
            const models = getAllModelsByCategory(category);
            const aktif = appState.activeFormModel;

            // Pertahankan pilihan petugas bila masih sah, supaya panel yang
            // disegarkan saat mengetik nama tidak mengembalikan dropdown ke
            // formulir yang sedang dibuka.
            const dipilihSebelumnya = select.value;
            const bolehPertahankan =
                dipilihSebelumnya &&
                dipilihSebelumnya !== aktif &&
                models.some(m => m.code === dipilihSebelumnya);

            select.innerHTML = '';
            models.forEach(m => {
                const sudah = ownedModels.indexOf(m.code) !== -1;
                const tanda = m.code === aktif ? '● ' : (sudah ? '✓ ' : '');
                // Judul ringkas: buang awalan "Formulir Model/PSPP" yang sudah
                // diwakili kode di depan.
                const judul = String(m.label || '').split('—').slice(1).join('—').trim() || m.label;

                const opt = document.createElement('option');
                opt.value = m.code;
                opt.textContent = `${tanda}${getModelShortLabel(m.code)} — ${judul}`;
                select.appendChild(opt);
            });

            select.value = bolehPertahankan ? dipilihSebelumnya : aktif;
            if (!select.value) select.value = aktif;
        }

        /**
         * Panel lanjutan: berlaku untuk KEDUA kategori.
         *
         * Untuk Penanganan Pelanggaran, penanda langkah B.1 → B.3 → B.3.1 → B.4
         * tetap ditampilkan karena formulir itu memang berurutan. Untuk
         * Penyelesaian Sengketa (blangko PSPP) alur baku tidak ada — petugas
         * bebas memilih blangko mana pun lewat dropdown.
         */
        function renderFormStepFlow() {
            const panel = document.getElementById('nextFormStepPanel');
            if (!panel) return;

            const isPelanggaran = appState.activeLaporanCategory !== 'sengketa';
            const current = appState.activeFormModel;
            const idx = getFormFlowIndex(current);
            const isLast = idx === FORM_FLOW_ORDER.length - 1;

            // Ringkasan berkas milik nama yang sedang diisi
            const owned = getOwnedFormsForActivePerson();
            renderContinueFormSelect(owned.models);

            const badge = document.getElementById('nextFormStepBadge');
            if (badge) {
                if (isPelanggaran && idx >= 0) {
                    badge.innerText = `Langkah ${idx + 1} dari ${FORM_FLOW_ORDER.length}`;
                } else if (owned.total > 0) {
                    badge.innerText = `${owned.total} formulir tersimpan`;
                } else {
                    badge.innerText = 'Berkas baru';
                }
            }

            const status = document.getElementById('personFormStatus');
            if (status) {
                if (!owned.nama) {
                    status.innerHTML = '<i class="fa-solid fa-circle-info text-slate-400 mr-1"></i> Ketik <strong>nama pelapor/pemohon</strong> lebih dulu — semua formulir dengan nama yang sama akan tersimpan dalam satu berkas.';
                } else if (owned.total === 0) {
                    status.innerHTML = `<i class="fa-solid fa-folder-plus text-slate-400 mr-1"></i> Belum ada formulir tersimpan untuk <strong>${escapeHtmlText(owned.nama)}</strong>. Formulir pertama yang disimpan menjadi berkas nama ini.`;
                } else {
                    // Daftar formulir dibatasi supaya teks status tidak
                    // memanjang saat berkas sudah berisi banyak blangko.
                    const semua = owned.models.map(c => getModelShortLabel(c));
                    const tampil = semua.slice(0, 6).join(', ');
                    const sisa = semua.length > 6 ? ` +${semua.length - 6} lainnya` : '';
                    status.innerHTML = `<i class="fa-solid fa-folder-open text-emerald-600 mr-1"></i> Berkas <strong>${escapeHtmlText(owned.nama)}</strong>: ${owned.total} formulir tersimpan (${escapeHtmlText(tampil)}${sisa}). Menyimpan formulir yang sama akan <strong>memperbarui</strong> berkas itu, bukan menambah baris baru.`;
                }
            }

            // Alat alur berurutan hanya relevan untuk Penanganan Pelanggaran
            const tools = document.getElementById('pelanggaranFlowTools');
            if (tools) tools.classList.toggle('hidden', !isPelanggaran);

            const btnNext = document.getElementById('btnNextFormStep');
            const btnLabel = document.getElementById('btnNextFormStepLabel');
            const btnPrev = document.getElementById('btnPrevFormStep');
            const btnFinish = document.getElementById('btnFinishFormFlow');
            const hint = document.getElementById('nextFormStepHint');

            if (!isPelanggaran) {
                // Sengketa: tidak ada urutan baku, cukup tombol selesai.
                if (btnNext) btnNext.classList.add('hidden');
                if (btnPrev) btnPrev.classList.add('hidden');
                if (btnFinish) btnFinish.classList.remove('hidden');
                if (hint) {
                    hint.innerText = `Formulir aktif: ${getModelShortLabel(current)}. Pilih blangko lain yang diinginkan, atau tutup berkas dengan "Selesai & Buka Cetak".`;
                }
            } else if (isLast) {
                if (btnNext) btnNext.classList.add('hidden');
                if (btnFinish) btnFinish.classList.remove('hidden');
                if (hint) hint.innerText = 'Semua formulir pada alur ini sudah selesai. Buka pusat cetak untuk mengunduh atau mencetak.';
            } else {
                if (btnNext) btnNext.classList.remove('hidden');
                if (btnFinish) btnFinish.classList.add('hidden');
                const nextCode = FORM_FLOW_ORDER[idx + 1];
                if (btnLabel) {
                    btnLabel.innerText = `Lanjut ke Formulir ${getModelShortLabel(nextCode)}`;
                }
                if (hint) {
                    hint.innerText = `Formulir aktif: ${getModelShortLabel(current)}. Simpan dulu, lalu lanjut ke ${getModelShortLabel(nextCode)} atau kembali untuk memperbaiki.`;
                }
            }

            // Tombol kembali: muncul bila bukan di formulir pertama (B.1)
            if (btnPrev) {
                if (!isPelanggaran || idx <= 0) {
                    btnPrev.classList.add('hidden');
                } else {
                    btnPrev.classList.remove('hidden');
                    const prevCode = FORM_FLOW_ORDER[idx - 1];
                    const prevLabel = document.getElementById('btnPrevFormStepLabel');
                    if (prevLabel) prevLabel.innerText = `Kembali ke Formulir ${getModelShortLabel(prevCode)}`;
                }
            }

            // Warnai jejak langkah: selesai, aktif, belum
            panel.querySelectorAll('#formStepTrail [data-step-code]').forEach(el => {
                const code = el.getAttribute('data-step-code');
                const pos = getFormFlowIndex(code);
                if (pos < idx) {
                    el.className = 'px-2.5 py-1 rounded border border-emerald-200 bg-emerald-50 text-emerald-700';
                } else if (pos === idx) {
                    el.className = 'px-2.5 py-1 rounded border-2 border-sentra-red bg-red-50/40 text-sentra-red';
                } else {
                    el.className = 'px-2.5 py-1 rounded border border-slate-200 bg-white text-slate-400';
                }
            });
        }

        /** Tombol "Lanjutkan": pindah ke formulir yang dipilih di dropdown. */
        function lanjutkanKeFormulirTerpilih() {
            const select = document.getElementById('continueFormSelect');
            const target = select ? select.value : '';
            if (!target) return;
            if (target === appState.activeFormModel) {
                showToast(`Formulir ${getModelShortLabel(target)} sudah terbuka.`);
                return;
            }
            jumpToFormStep(target);
        }


        function getModelShortLabel(code) {
            const label = {
                B1: 'B.1', B3: 'B.3', B3_1: 'B.3.1', B4: 'B.4',
                PSPP1: 'PSPP 1', PSPP2: 'PSPP 2', PSPP3: 'PSPP 3'
            }[code];
            if (label) return label;
            // Sisa blangko PSPP (4…27): tulis dengan spasi supaya seragam
            // dengan PSPP 1–3, bukan kode mentah "PSPP12".
            const cocok = /^PSPP(\d+)$/.exec(String(code || ''));
            if (cocok) return `PSPP ${cocok[1]}`;
            return code;
        }

        /**
         * Pindah ke formulir lain pada kategori aktif.
         *
         * Untuk Penanganan Pelanggaran ini berarti B.1 ↔ B.3 ↔ B.3.1 ↔ B.4
         * (kedua arah). Untuk Penyelesaian Sengketa, petugas bebas memilih
         * blangko PSPP mana pun — tidak ada urutan baku.
         *
         * Formulir yang sedang diisi disimpan dulu (silent) dan identitas
         * pelapor (nomor, nama, tanggal, penerima) dibawa ke formulir tujuan
         * supaya tidak perlu mengetik ulang dan identitas tidak terpecah.
         * Cocok untuk membenarkan identitas yang salah di formulir sebelumnya.
         */
        async function jumpToFormStep(targetCode) {
            if (!targetCode || targetCode === appState.activeFormModel) return;

            // Formulir tujuan harus berada pada kategori yang sama, supaya
            // berkas satu nama tidak berpindah kategori tanpa disadari.
            const kategoriAktif = appState.activeLaporanCategory || 'pelanggaran';
            if (getCategoryForModel(targetCode) !== kategoriAktif) return;

            const idx = getFormFlowIndex(appState.activeFormModel);
            const targetIdx = getFormFlowIndex(targetCode);

            // Simpan dulu formulir yang sedang diisi supaya tidak hilang
            const carriedNomor = document.getElementById('wadah_nomor')?.value || '';
            const carriedPelapor = document.getElementById('wadah_pelapor')?.value || '';
            const carriedTanggal = document.getElementById('wadah_tanggal')?.value || '';
            const carriedPenerima = document.getElementById('wadah_penerima')?.value || '';

            // Formulir yang benar-benar masih kosong tidak perlu disimpan;
            // kalau tidak, arsip terisi berkas tanpa isi setiap kali pindah.
            const sudahDiisi = !!(carriedPelapor.trim() && carriedPelapor.trim() !== '-');
            if (sudahDiisi) {
                const saved = await saveDirectWorkspaceSheetToArchive({ silent: true });
                if (!saved) return;
            }

            openSpecificForm(targetCode);

            const setValue = (id, val) => {
                const el = document.getElementById(id);
                if (el) el.value = val;
            };
            setValue('wadah_nomor', carriedNomor);
            setValue('wadah_pelapor', carriedPelapor);
            setValue('wadah_tanggal', carriedTanggal);
            setValue('wadah_penerima', carriedPenerima);

            syncWadahMetadataToSheet('nomor', carriedNomor);
            syncWadahMetadataToSheet('pelapor', carriedPelapor);
            syncWadahMetadataToSheet('tanggal', carriedTanggal);
            if (carriedPenerima) syncWadahMetadataToSheet('penerima', carriedPenerima);
            refreshPelaporStatus();

            renderFormStepFlow();
            const arah = targetIdx > idx && targetIdx >= 0 ? 'Lanjut ke' : 'Pindah ke';
            showToast(`${arah} ${getModelShortLabel(targetCode)}. Identitas pelapor ikut dibawa — periksa kembali sebelum menyimpan.`);

            // Gulir ke atas lembar kerja agar petugas langsung melihat formulir baru
            const workspace = document.getElementById('directDocumentWorkspaceContainer');
            if (workspace && workspace.scrollIntoView) {
                workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        /** Langkah berikutnya dalam alur formulir. */
        function goToNextFormStep() {
            const idx = getFormFlowIndex(appState.activeFormModel);
            if (idx < 0 || idx >= FORM_FLOW_ORDER.length - 1) return;
            jumpToFormStep(FORM_FLOW_ORDER[idx + 1]);
        }

        /** Kembali ke formulir sebelumnya dalam alur (untuk memperbaiki identitas/data). */
        function goToPreviousFormStep() {
            const idx = getFormFlowIndex(appState.activeFormModel);
            if (idx <= 0) return;
            jumpToFormStep(FORM_FLOW_ORDER[idx - 1]);
        }

        /** Tutup berkas: simpan formulir aktif lalu buka pusat cetak. */
        async function finishFormFlow() {
            const kategori = appState.activeLaporanCategory || 'pelanggaran';
            const model = appState.activeFormModel;

            // Pastikan isian terakhir ikut tersimpan sebelum berpindah menu.
            const pelapor = (document.getElementById('wadah_pelapor')?.value || '').trim();
            if (pelapor && pelapor !== '-') {
                await saveDirectWorkspaceSheetToArchive({ silent: true });
            }

            showToast('Berkas selesai. Membuka pusat cetak...');
            switchMenu('cetak');
            openPrintCategory(kategori);
            setPrintModelTab(model);
        }

        function openPrintCategory(category) {
            appState.activePrintCategory = category;
            resetExternalFilePrint();

            const btnPel = document.getElementById('btnPrintCatPelanggaran');
            const btnSgk = document.getElementById('btnPrintCatSengketa');
            const iconPel = document.getElementById('iconPrintCatPelanggaran');
            const iconSgk = document.getElementById('iconPrintCatSengketa');
            const modelBSelect = document.getElementById('printModelBSelectDropdown');

            if (category === 'pelanggaran') {
                if (btnPel) btnPel.className = 'p-3.5 rounded border-2 border-sentra-red bg-red-50/40 text-left transition flex items-center justify-between';
                if (btnSgk) btnSgk.className = 'p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between';
                if (iconPel) iconPel.className = 'fa-solid fa-circle-check text-sentra-red text-base';
                if (iconSgk) iconSgk.className = 'fa-regular fa-circle text-slate-400 text-base';
            } else {
                if (btnSgk) btnSgk.className = 'p-3.5 rounded border-2 border-sentra-gold bg-amber-50/40 text-left transition flex items-center justify-between';
                if (btnPel) btnPel.className = 'p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between';
                if (iconSgk) iconSgk.className = 'fa-solid fa-circle-check text-sentra-gold text-base';
                if (iconPel) iconPel.className = 'fa-regular fa-circle text-slate-400 text-base';
            }

            const models = getAllModelsByCategory(category);
            if (modelBSelect) {
                modelBSelect.innerHTML = '';
                models.forEach(m => {
                    const opt = document.createElement('option');
                    opt.value = m.code;
                    opt.textContent = m.label;
                    modelBSelect.appendChild(opt);
                });
            }

            const validModel = models.some(m => m.code === appState.activePrintModel)
                ? appState.activePrintModel
                : (models[0]?.code || 'B1');
            setPrintModelTab(validModel);
        }

        function setPrintModelTab(modelCode) {
            appState.activePrintModel = modelCode;
            resetExternalFilePrint();

            const modelBSelect = document.getElementById('printModelBSelectDropdown');
            if (modelBSelect) modelBSelect.value = modelCode;

            const matching = getPrintCategoryRecords().filter(item => item.model === modelCode);

            // Bila orang yang sedang dipilih juga punya berkas pada format
            // baru ini, tetap tampilkan berkas miliknya (jangan pindah orang).
            const current = appState.archives.find(r => r.id === appState.selectedPrintRecordId);
            const samePerson = current
                ? matching.find(r => getPersonKey(r) === getPersonKey(current))
                : null;

            if (samePerson) {
                appState.selectedPrintRecordId = samePerson.id;
            } else if (matching.length > 0 && !matching.some(r => r.id === appState.selectedPrintRecordId)) {
                appState.selectedPrintRecordId = matching[0].id;
            }

            renderPrintPersonTable();
            renderSelectedPrintDocument();
        }

        function openFilePickerModal() {
            document.getElementById('filePickerModal').classList.remove('hidden');
            renderFilePickerList();
        }

        function closeFilePickerModal() {
            document.getElementById('filePickerModal').classList.add('hidden');
        }

        function renderFilePickerList() {
            const q = (document.getElementById('modalFileSearch')?.value || '').toLowerCase();
            const tbody = document.getElementById('modalFilePickerTableBody');
            if (!tbody) return;
            tbody.innerHTML = '';

            const list = appState.archives.filter(item => {
                if (!q) return true;
                return `${item.nomor} ${item.pelapor} ${item.modelLabel}`.toLowerCase().includes(q);
            });

            // Dikelompokkan per orang: nama tampil sekali, tombol pilih
            // diringkas menjadi kode formulir (B.1, B.3, B.3.1, B.4).
            const groups = groupArchivesByPerson(list);

            if (groups.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="py-6 text-center text-slate-400">Tidak ada berkas yang cocok.</td></tr>';
                return;
            }

            groups.forEach(group => {
                // Bila satu orang punya beberapa berkas dengan formulir yang
                // sama, tombolnya dibedakan dengan potongan nomor dokumen.
                const modelCount = {};
                group.items.forEach(item => {
                    modelCount[item.model] = (modelCount[item.model] || 0) + 1;
                });

                const buttons = group.items.map(item => {
                    let label = getModelShortLabel(item.model);
                    if (modelCount[item.model] > 1) {
                        const nomorShort = String(item.nomor || '').split('/')[0];
                        if (nomorShort) label += ` · ${nomorShort}`;
                    }
                    return `
                    <button onclick="selectArchiveFileFromModal('${escapeJsAttr(item.id)}', '${escapeJsAttr(item.model)}', '${escapeJsAttr(item.category)}')" title="${escapeHtmlText(item.nomor)}" class="px-2 py-0.5 rounded bg-sentra-red text-white font-semibold text-[11px] hover:bg-sentra-redDark">${escapeHtmlText(label)}</button>
                `;
                }).join(' ');

                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-50';
                tr.innerHTML = `
                    <td class="py-2.5 px-3 font-medium text-slate-900">${escapeHtmlText(group.nama)}</td>
                    <td class="py-2.5 px-3"><div class="flex flex-wrap items-center gap-1">${renderModelChips(group)}</div></td>
                    <td class="py-2.5 px-3 text-slate-500">${escapeHtmlText(group.latest.tanggal || '-')}</td>
                    <td class="py-2.5 px-3 text-right space-x-1">${buttons}</td>
                `;
                tbody.appendChild(tr);
            });
        }

        function selectArchiveFileFromModal(recordId, modelCode, category) {
            closeFilePickerModal();
            resetExternalFilePrint();
            openPrintForRecord(recordId, modelCode, category);
            showToast('File berhasil dimuat ke lembar cetak.');
        }

        function handleExternalFilePrint(event) {
            const file = event.target.files[0];
            if (!file) return;

            const url = URL.createObjectURL(file);
            const extArea = document.getElementById('externalFilePreviewArea');
            const extBox = document.getElementById('externalFileContentBox');
            const extTitle = document.getElementById('externalFileTitle');
            const printableArea = document.getElementById('printableArea');
            const btnReset = document.getElementById('btnResetExternalFile');

            document.getElementById('activePrintFileNameLabel').innerText = file.name;
            extTitle.innerText = `File Terpilih: ${file.name}`;
            extArea.classList.remove('hidden');
            printableArea.classList.add('hidden');
            btnReset.classList.remove('hidden');

            if (file.type === 'application/pdf') {
                extBox.innerHTML = `<iframe src="${url}" class="w-full h-[750px] border-0 rounded"></iframe>`;
            } else if (file.type.startsWith('image/')) {
                extBox.innerHTML = `<img src="${url}" class="max-w-full max-h-[750px] mx-auto object-contain" />`;
            } else {
                extBox.innerHTML = `<div class="p-6 text-center text-xs text-slate-600">File <strong>${file.name}</strong> siap dicetak.</div>`;
            }
            showToast(`File "${file.name}" berhasil dipilih.`);
        }

        function resetExternalFilePrint() {
            const extArea = document.getElementById('externalFilePreviewArea');
            const printableArea = document.getElementById('printableArea');
            const btnReset = document.getElementById('btnResetExternalFile');
            const fileInput = document.getElementById('externalPrintFileInput');
            if (extArea) extArea.classList.add('hidden');
            if (printableArea) printableArea.classList.remove('hidden');
            if (btnReset) btnReset.classList.add('hidden');
            if (fileInput) fileInput.value = '';
        }

        /** Arsip pada kategori cetak yang sedang aktif (register terpisah). */
        function getPrintCategoryRecords() {
            const category = appState.activePrintCategory || 'pelanggaran';
            return appState.archives.filter(item => item.category === category);
        }

        /**
         * Daftar berkas yang bisa dicetak, disusun per orang — sama seperti
         * menu Arsip Dokumen: satu baris satu pelapor/pemohon, formulirnya
         * tampil sebagai tombol pilihan.
         *
         * Setiap baris orang bisa dibuka untuk memilih berkas mana yang
         * diunduh (satu per satu, atau sekaligus seluruh berkas orang itu).
         * Dengan begitu petugas tidak perlu bolak-balik memilih di dropdown
         * format formulir hanya untuk mengunduh beberapa berkas.
         */
        function renderPrintPersonTable() {
            const tbody = document.getElementById('printPersonTableBody');
            if (!tbody) return;

            const groups = groupArchivesByPerson(getPrintRecordsSesuaiPencarian());
            const q = String(
                (document.getElementById('printPersonSearchInput') || {}).value || ''
            ).trim();

            // Ringkasan jumlah berkas pada tombol "Unduh Semua".
            const totalTampil = groups.reduce((n, g) => n + g.items.length, 0);
            const ringkas = document.getElementById('printPersonCountLabel');
            if (ringkas) {
                ringkas.textContent = groups.length
                    ? `${groups.length} nama • ${totalTampil} berkas`
                    : 'Belum ada berkas';
            }
            const btnSemua = document.getElementById('btnDownloadAllPrint');
            if (btnSemua) {
                btnSemua.disabled = totalTampil === 0;
                btnSemua.classList.toggle('opacity-50', totalTampil === 0);
                btnSemua.classList.toggle('cursor-not-allowed', totalTampil === 0);
            }

            // Tombol "Unduh Hasil Cari" hanya tampil saat kotak pencarian
            // berisi sesuatu, supaya tidak tertukar dengan "Unduh Semua".
            const btnCari = document.getElementById('btnDownloadFilteredPrint');
            if (btnCari) {
                const adaPencarian = q.length > 0;
                btnCari.style.display = adaPencarian ? 'inline-flex' : 'none';
                btnCari.disabled = !adaPencarian || totalTampil === 0;
                btnCari.classList.toggle('opacity-50', !adaPencarian || totalTampil === 0);
                btnCari.classList.toggle('cursor-not-allowed', !adaPencarian || totalTampil === 0);
            }

            if (groups.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" class="py-6 text-center text-slate-400 text-[11px]">${q ? 'Tidak ada berkas yang cocok dengan pencarian.' : 'Belum ada berkas pada kategori ini.'}</td></tr>`;
                return;
            }

            const selected = appState.archives.find(r => r.id === appState.selectedPrintRecordId);
            const selectedKey = selected ? getPersonKey(selected) : '';
            if (!appState.expandedPrintPersons) appState.expandedPrintPersons = {};
            if (!appState.checkedPrintRecords) appState.checkedPrintRecords = {};

            // Saat rincian berkas dibuka, kotak gulir dilonggarkan supaya
            // daftar berkas tidak terpotong dan tombol unduh tetap terlihat.
            const kotakGulir = document.getElementById('printPersonScrollBox');
            if (kotakGulir) {
                const adaYangTerbuka = groups.some(g => appState.expandedPrintPersons[g.key]);
                kotakGulir.classList.toggle('max-h-56', !adaYangTerbuka);
                kotakGulir.classList.toggle('overflow-y-auto', !adaYangTerbuka);
                kotakGulir.classList.toggle('max-h-none', adaYangTerbuka);
                kotakGulir.classList.toggle('overflow-visible', adaYangTerbuka);
            }

            tbody.innerHTML = groups.map(group => {
                const isCurrent = group.key === selectedKey;
                const isOpen = !!appState.expandedPrintPersons[group.key];
                const multi = group.items.length > 1;

                // Tombol formulir: memuat berkas ke lembar cetak sekaligus
                // menandainya sebagai berkas aktif.
                const chips = group.items.map(item => {
                    const active = item.id === appState.selectedPrintRecordId;
                    return `<button type="button" onclick="selectPrintRecordForPerson('${escapeJsAttr(item.id)}')" title="${escapeHtmlText(item.nomor || '')} — klik untuk memuat ke lembar cetak"
                        class="px-2 py-0.5 rounded border text-[11px] font-semibold transition ${active ? 'bg-sentra-red text-white border-sentra-red' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}">
                        ${escapeHtmlText(getModelShortLabel(item.model))}
                    </button>`;
                }).join(' ');

                const tombolRinci = multi
                    ? `<button type="button" data-person-key="${escapeHtmlText(group.key)}" onclick="togglePrintPerson(this.getAttribute('data-person-key'))"
                            title="${isOpen ? 'Tutup daftar berkas' : 'Pilih berkas yang akan diunduh'}"
                            class="px-2 py-0.5 rounded border text-[11px] font-semibold transition ${isOpen ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}">
                            <i class="fa-solid ${isOpen ? 'fa-chevron-up' : 'fa-list'} text-[10px] mr-1"></i>${isOpen ? 'Tutup' : group.items.length + ' Berkas'}
                       </button>`
                    : '';

                const tombolUnduhOrang = `<button type="button" data-unduh-massal onclick="downloadPersonRecordsAsPDF('${escapeJsAttr(group.key)}')"
                        title="Unduh semua berkas milik ${escapeHtmlText(group.nama)}"
                        class="px-2 py-0.5 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-[11px] font-semibold transition inline-flex items-center gap-1">
                        <i class="fa-solid fa-download text-[10px]"></i><span data-unduh-label>Unduh ${multi ? 'Semua' : 'PDF'}</span>
                    </button>`;

                const baris = `<tr class="${isCurrent ? 'bg-red-50/50' : 'hover:bg-slate-50'}">
                    <td class="py-2 px-3 font-medium text-slate-900">
                        ${escapeHtmlText(group.nama)}
                        <div class="text-[10px] text-slate-500 font-normal">${group.items.length} berkas</div>
                    </td>
                    <td class="py-2 px-3"><div class="flex flex-wrap items-center gap-1">${chips}</div></td>
                    <td class="py-2 px-3 text-slate-600">${escapeHtmlText(group.latest.tanggal || '-')}</td>
                    <td class="py-2 px-3">
                        <div class="flex flex-wrap items-center justify-end gap-1">
                            ${tombolUnduhOrang}
                            ${tombolRinci}
                            <button type="button" onclick="openArchivePreview('${escapeJsAttr(group.latest.id)}')" title="Lihat isi dokumen"
                                class="px-2 py-0.5 rounded border border-slate-300 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold transition">
                                <i class="fa-solid fa-eye text-[10px] mr-1"></i>Lihat
                            </button>
                        </div>
                    </td>
                </tr>`;

                if (!isOpen) return baris;

                // Rincian per berkas: pilih satu untuk diunduh, atau centang
                // beberapa lalu unduh bersama.
                const rincian = group.items.map(item => {
                    const aktif = item.id === appState.selectedPrintRecordId;
                    const dicentang = !!appState.checkedPrintRecords[item.id];
                    return `<tr class="${aktif ? 'bg-red-50/40' : ''}">
                        <td class="py-1.5 px-3">
                            <label class="inline-flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" data-pilih-berkas="${escapeHtmlText(item.id)}"
                                    ${dicentang ? 'checked' : ''}
                                    onchange="perbaruiPilihanBerkas(this)"
                                    class="w-3 h-3 accent-red-600 cursor-pointer">
                                <span class="font-semibold text-slate-800">${escapeHtmlText(getModelShortLabel(item.model))}</span>
                            </label>
                        </td>
                        <td class="py-1.5 px-3 font-mono text-[10px] text-slate-600">${escapeHtmlText(item.nomor || '-')}</td>
                        <td class="py-1.5 px-3 text-slate-600">${escapeHtmlText(item.tanggal || '-')}</td>
                        <td class="py-1.5 px-3">
                            <div class="flex flex-wrap items-center justify-end gap-1">
                                <button type="button" onclick="selectPrintRecordForPerson('${escapeJsAttr(item.id)}')"
                                    title="Muat berkas ini ke lembar cetak"
                                    class="px-2 py-0.5 rounded border border-slate-300 hover:bg-slate-100 text-slate-700 text-[10px] font-semibold transition">
                                    Muat
                                </button>
                                <button type="button" onclick="downloadArchiveRecordAsPDF('${escapeJsAttr(item.id)}')"
                                    title="Unduh berkas ini saja"
                                    class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-semibold transition">
                                    <i class="fa-solid fa-download text-[9px] mr-1"></i>Unduh
                                </button>
                            </div>
                        </td>
                    </tr>`;
                }).join('');

                const rinci = `<tr class="bg-slate-50" data-rincian-orang="${escapeHtmlText(group.key)}">
                    <td colspan="4" class="px-3 pb-2.5 pt-0">
                        <div class="rounded border border-slate-200 bg-white overflow-hidden">
                            <table class="w-full text-left border-collapse text-[11px]">
                                <thead>
                                    <tr class="bg-slate-100 text-[10px] font-semibold text-slate-600 uppercase border-b border-slate-200">
                                        <th class="py-1.5 px-3">
                                            <label class="inline-flex items-center gap-2 cursor-pointer">
                                                <input type="checkbox" data-pilih-semua="${escapeHtmlText(group.key)}"
                                                    onchange="togglePilihSemuaBerkas(this)"
                                                    title="Centang / lepas semua berkas orang ini"
                                                    class="w-3 h-3 accent-red-600 cursor-pointer">
                                                <span>Formulir</span>
                                            </label>
                                        </th>
                                        <th class="py-1.5 px-3">Nomor Dokumen</th>
                                        <th class="py-1.5 px-3">Tanggal</th>
                                        <th class="py-1.5 px-3 text-right">Tindakan</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100">${rincian}</tbody>
                            </table>
                            <div class="px-3 py-1.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                                <span class="text-[10px] text-slate-500">Centang berkas yang ingin diunduh, lalu klik tombol di kanan.</span>
                                <div class="flex flex-wrap items-center gap-1">
                                    <button type="button" data-unduh-massal onclick="downloadCheckedPrintRecordsAsPDF('${escapeJsAttr(group.key)}')"
                                        class="px-2 py-0.5 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-[10px] font-semibold transition inline-flex items-center gap-1">
                                        <i class="fa-solid fa-download text-[9px]"></i><span data-unduh-label>Unduh yang Dicentang</span>
                                    </button>
                                    <button type="button" data-unduh-massal onclick="downloadPersonRecordsAsPDF('${escapeJsAttr(group.key)}')"
                                        title="Unduh seluruh berkas orang ini dalam satu PDF"
                                        class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-semibold transition inline-flex items-center gap-1">
                                        <i class="fa-solid fa-file-pdf text-[9px]"></i><span data-unduh-label>Unduh Semua Berkas</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </td>
                </tr>`;

                return baris + rinci;
            }).join('');

            // Setel ulang keadaan kotak centang "pilih semua" sesuai centang
            // yang tersimpan (penuh / setengah / kosong).
            tbody.querySelectorAll('[data-rincian-orang]').forEach(wadah => {
                const semua = Array.from(wadah.querySelectorAll('[data-pilih-berkas]'));
                const tercentang = semua.filter(el => el.checked).length;
                const induk = wadah.querySelector('[data-pilih-semua]');
                if (!induk) return;
                induk.checked = semua.length > 0 && tercentang === semua.length;
                induk.indeterminate = tercentang > 0 && tercentang < semua.length;
            });
        }

        /** Berkas pada kategori cetak aktif yang lolos kotak pencarian. */
        function getPrintRecordsSesuaiPencarian() {
            const q = String(
                (document.getElementById('printPersonSearchInput') || {}).value || ''
            ).toLowerCase().replace(/\s+/g, ' ').trim();

            const records = getPrintCategoryRecords();
            if (!q) return records;

            return records.filter(item => {
                const haystack = [
                    getPersonDisplayName(item),
                    item.nomor || '',
                    getModelShortLabel(item.model),
                    getModelLabelByCode(item.model)
                ].join(' ').toLowerCase();
                return haystack.indexOf(q) !== -1;
            });
        }

        /** Buka / tutup daftar berkas milik satu orang di menu Cetak. */
        function togglePrintPerson(personKey) {
            if (!appState.expandedPrintPersons) appState.expandedPrintPersons = {};
            appState.expandedPrintPersons[personKey] = !appState.expandedPrintPersons[personKey];
            renderPrintPersonTable();
        }

        /** Unduh berkas-berkas yang dicentang pada rincian satu orang. */
        function downloadCheckedPrintRecordsAsPDF(personKey) {
            // Sumber kebenaran = state centang, bukan DOM, supaya pilihan
            // tidak hilang walau tabel sempat digambar ulang.
            const kelompok = groupArchivesByPerson(appState.archives)
                .find(g => g.key === personKey);

            const daftar = kelompok
                ? kelompok.items.filter(item => appState.checkedPrintRecords?.[item.id])
                : [];

            if (daftar.length === 0) {
                showToast('Centang dulu berkas yang ingin diunduh.');
                return;
            }

            return downloadArchiveRecordsAsPDF(daftar, kelompok.nama);
        }

        /**
         * Centang / lepas centang SEMUA berkas milik satu orang sekaligus.
         * Dipakai kotak centang pada judul tabel rincian.
         */
        function togglePilihSemuaBerkas(kotak) {
            const key = kotak.getAttribute('data-pilih-semua');
            const wadah = key
                ? document.querySelector(`[data-rincian-orang="${CSS.escape(key)}"]`)
                : kotak.closest('[data-rincian-orang]');
            if (!wadah) return;
            if (!appState.checkedPrintRecords) appState.checkedPrintRecords = {};
            wadah.querySelectorAll('[data-pilih-berkas]').forEach(el => {
                el.checked = kotak.checked;
                const id = el.getAttribute('data-pilih-berkas');
                if (!id) return;
                if (kotak.checked) appState.checkedPrintRecords[id] = true;
                else delete appState.checkedPrintRecords[id];
            });
        }

        /**
         * Catat centang / lepas centang satu berkas ke state, lalu jaga
         * kotak centang "pilih semua" tetap sesuai (tercentang penuh,
         * setengah bila sebagian, atau kosong).
         */
        function perbaruiPilihanBerkas(kotak) {
            if (!appState.checkedPrintRecords) appState.checkedPrintRecords = {};
            const id = kotak.getAttribute('data-pilih-berkas');
            if (id) {
                if (kotak.checked) appState.checkedPrintRecords[id] = true;
                else delete appState.checkedPrintRecords[id];
            }

            const wadah = kotak.closest('[data-rincian-orang]');
            if (!wadah) return;
            const semua = Array.from(wadah.querySelectorAll('[data-pilih-berkas]'));
            const tercentang = semua.filter(el => el.checked).length;
            const induk = wadah.querySelector('[data-pilih-semua]');
            if (!induk) return;
            induk.checked = tercentang === semua.length && semua.length > 0;
            induk.indeterminate = tercentang > 0 && tercentang < semua.length;
        }

        /** Pilih satu berkas (formulir) milik orang tertentu untuk dicetak. */
        function selectPrintRecordForPerson(recordId) {
            const rec = appState.archives.find(r => r.id === recordId);
            if (!rec) return;

            appState.selectedPrintRecordId = recordId;
            appState.activePrintCategory = rec.category;
            appState.activePrintModel = rec.model;

            const modelSelect = document.getElementById('printModelBSelectDropdown');
            if (modelSelect) modelSelect.value = rec.model;

            renderPrintPersonTable();
            renderSelectedPrintDocument();
            showToast(`Menampilkan ${getModelShortLabel(rec.model)} — ${getPersonDisplayName(rec)}`);
        }

        function renderSelectedPrintDocument() {
            sinkronkanPilihanStempel();
            const matching = getPrintCategoryRecords().filter(r => r.model === appState.activePrintModel);
            let rec = matching.find(r => r.id === appState.selectedPrintRecordId) || matching[0];
            if (!rec) {
                document.getElementById('a4DocumentCanvas').innerHTML = '<div class="p-8 bg-white rounded border border-slate-300 text-center text-slate-500 text-xs">Belum ada dokumen yang diinput untuk format ini. Silakan isi terlebih dahulu di menu Input Laporan.</div>';
                document.getElementById('quickPrintNomor').value = '';
                const emptyLabel = document.getElementById('printActiveRecordLabel');
                if (emptyLabel) emptyLabel.textContent = 'Belum ada berkas pada kategori ini';
                return;
            }
            appState.selectedPrintRecordId = rec.id;
            const currentNomor = (rec.model === 'B4' ? rec.data?.nomor_tbpl : rec.data?.nomor) || rec.nomor || '';
            document.getElementById('quickPrintNomor').value = currentNomor;

            const signerSelect = document.getElementById('quickPrintSignerPenerima');
            if (signerSelect && rec.data && rec.data.ttd_penerima) {
                signerSelect.value = rec.data.ttd_penerima;
            }

            const printCanvas = document.getElementById('a4DocumentCanvas');
            printCanvas.innerHTML = generateOfficialPrintHTML(rec.model, rec.data);
            // Lembar cetak HANYA untuk dibaca/dicetak — tidak bisa diketik.
            // Perubahan dilakukan di menu Input Laporan (Arsip Dokumen).
            if (printCanvas) {
                printCanvas.contentEditable = 'false';
                printCanvas.querySelectorAll('[contenteditable="true"]').forEach(el => {
                    el.setAttribute('contenteditable', 'false');
                });
            }

            const activeLabel = document.getElementById('printActiveRecordLabel');
            if (activeLabel) {
                activeLabel.textContent = `${getPersonDisplayName(rec)} — ${getModelShortLabel(rec.model)} • ${currentNomor || 'tanpa nomor'}`;
            }

            const fileNameLabel = document.getElementById('activePrintFileNameLabel');
            if (fileNameLabel) fileNameLabel.innerText = `SENTRA_${rec.model}_${currentNomor.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
        }

        function applyQuickPrintOverrides() {
            const rec = appState.archives.find(r => r.id === appState.selectedPrintRecordId);
            if (!rec) return;
            const newNomor = document.getElementById('quickPrintNomor').value;
            const newPenerima = document.getElementById('quickPrintSignerPenerima').value;

            rec.nomor = newNomor;
            if (!rec.data) rec.data = {};
            if (rec.model === 'B4') rec.data.nomor_tbpl = newNomor;
            else rec.data.nomor = newNomor;

            if (rec.model !== 'B4') {
                rec.data.ttd_penerima = newPenerima;
                rec.penerima = newPenerima || '-';
            }

            const canvas = document.getElementById('a4DocumentCanvas');
            if (canvas && rec.data.directSheetHTML) {
                canvas.querySelectorAll('[data-field="nomor"]').forEach(el => el.innerText = newNomor);
                canvas.querySelectorAll('[data-field="penerima"]').forEach(el => el.innerText = newPenerima || '');
                // Stempel hanya ditempel saat mencetak: jangan ikut tersimpan
                // ke snapshot arsip, supaya pilihan stempel bisa diubah lagi.
                rec.data.directSheetHTML = lepaskanStempelDariHTML(canvas.innerHTML);
            } else if (canvas) {
                canvas.innerHTML = generateOfficialPrintHTML(rec.model, rec.data);
                // Lembar cetak read-only: tidak bisa diketik.
                canvas.contentEditable = 'false';
                canvas.querySelectorAll('[contenteditable="true"]').forEach(el => el.setAttribute('contenteditable', 'false'));
            }
        }

        function openArchiveTab(tabName) {
            appState.activeArchiveTab = tabName;
            appState.archiveSubFilter = 'ALL';
            switchMenu('arsip');
            const btnPel = document.getElementById('btnArchiveTabPelanggaran');
            const btnSgk = document.getElementById('btnArchiveTabSengketa');
            const heading = document.getElementById('archiveTableHeading');

            if (tabName === 'pelanggaran') {
                btnPel.className = 'p-3.5 rounded border-2 border-sentra-red bg-red-50/40 text-left transition flex items-center justify-between';
                btnSgk.className = 'p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between';
                heading.innerText = 'Daftar Pelapor — Arsip Penanganan Pelanggaran';
            } else {
                btnSgk.className = 'p-3.5 rounded border-2 border-sentra-gold bg-amber-50/40 text-left transition flex items-center justify-between';
                btnPel.className = 'p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between';
                heading.innerText = 'Daftar Pemohon — Arsip Penyelesaian Sengketa';
            }
            populateArchiveFilterDropdown();
            renderArchiveTables();
        }

        function populateArchiveFilterDropdown() {
            const select = document.getElementById('archiveSubFilterDropdown');
            if (!select) return;
            select.innerHTML = '<option value="ALL">Semua Berkas Formulir</option>';
            const models = getAllModelsByCategory(appState.activeArchiveTab);
            models.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.code;
                opt.textContent = m.label;
                if (m.code === appState.archiveSubFilter) opt.selected = true;
                select.appendChild(opt);
            });
        }

        function setArchiveSubFilter(filterCode) {
            appState.archiveSubFilter = filterCode;
            renderArchiveTables();
        }

        /* =================================================================
           DAFTAR ARSIP PER ORANG (PELAPOR / PEMOHON)

           Satu orang biasanya punya beberapa formulir sekaligus
           (B.1 → B.3 → B.3.1 → B.4). Karena itu daftar tidak lagi
           menampilkan satu baris per berkas, melainkan satu baris per
           orang; formulir-formulirnya dibuka di dalam baris tersebut.
           Pengelompokan tetap dipisah per kategori karena arsip
           pelanggaran dan sengketa adalah dua buku register berbeda.
           ================================================================= */

        /** Nama orang pada sebuah arsip; "-" dianggap belum diisi. */
        function getPersonDisplayName(item) {
            const nama = String((item && item.pelapor) || '').trim();
            return (!nama || nama === '-') ? 'Tanpa Nama Pelapor' : nama;
        }

        /** Kunci pengelompokan: kategori + nama yang sudah dinormalkan. */
        function getPersonKey(item) {
            const nama = getPersonDisplayName(item).toLowerCase().replace(/\s+/g, ' ').trim();
            return `${item.category}|${nama}`;
        }

        /** Sebutan untuk orang di tiap kategori. */
        function getCategoryPersonLabel(category) {
            return category === 'sengketa' ? 'Pemohon' : 'Pelapor';
        }

        /** Urutan formulir mengikuti urutan alur (B.1, B.3, B.3.1, B.4). */
        function getModelOrderIndex(category, modelCode) {
            const idx = getAllModelsByCategory(category).findIndex(m => m.code === modelCode);
            return idx === -1 ? 99 : idx;
        }

        /**
         * Kelompokkan arsip per orang. `latest` = arsip terbaru milik orang
         * tersebut (arsip sudah terurut dari yang paling baru).
         */
        function groupArchivesByPerson(records) {
            const groups = new Map();

            (records || []).forEach(item => {
                const key = getPersonKey(item);
                if (!groups.has(key)) {
                    groups.set(key, {
                        key: key,
                        nama: getPersonDisplayName(item),
                        category: item.category,
                        latest: item,
                        items: []
                    });
                }
                groups.get(key).items.push(item);
            });

            return Array.from(groups.values()).map(group => {
                group.items.sort((a, b) => {
                    const oa = getModelOrderIndex(a.category, a.model);
                    const ob = getModelOrderIndex(b.category, b.model);
                    if (oa !== ob) return oa - ob;
                    return String(a.nomor || '').localeCompare(String(b.nomor || ''));
                });

                group.modelCodes = [];
                group.items.forEach(item => {
                    if (group.modelCodes.indexOf(item.model) === -1) group.modelCodes.push(item.model);
                });
                return group;
            });
        }

        /** Label ringkas formulir yang dimiliki satu orang: B.1, B.3, dst. */
        function renderModelChips(group) {
            return group.modelCodes.map(code =>
                `<span class="inline-block px-1.5 py-0.5 rounded border border-slate-200 bg-slate-100 text-[10px] font-semibold text-slate-700">${escapeHtmlText(getModelShortLabel(code))}</span>`
            ).join(' ');
        }

        /**
         * Nilai untuk disisipkan ke dalam tanda kutip tunggal pada atribut
         * onclick. Nama orang bisa mengandung apostrof (mis. "O'Brien"),
         * jadi kutip tunggal & garis miring wajib di-escape lebih dulu.
         */
        function escapeJsAttr(value) {
            return escapeHtmlText(String(value ?? '')
                .replace(/\\/g, '\\\\')
                .replace(/'/g, "\\'"));
        }

        /** Tombol tindakan untuk satu berkas formulir. */
        function renderArchiveActions(item) {
            return `<button onclick="openArchivePreview('${escapeJsAttr(item.id)}')" title="Lihat isi dokumen" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-medium transition inline-flex items-center gap-1"><i class="fa-solid fa-eye text-[10px]"></i> Lihat</button>
                    <button onclick="editArchiveRecord('${escapeJsAttr(item.id)}')" title="Edit isi formulir" class="px-2.5 py-1 rounded border border-slate-400 bg-white hover:bg-slate-100 text-slate-800 text-[11px] font-semibold transition inline-flex items-center gap-1"><i class="fa-solid fa-pen-to-square text-[10px]"></i> Edit</button>
                    <button onclick="downloadArchiveRecordAsPDF('${escapeJsAttr(item.id)}')" class="px-2.5 py-1 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-[11px] font-medium transition">Unduh PDF</button>
                    <button onclick="openPrintForRecord('${escapeJsAttr(item.id)}', '${escapeJsAttr(item.model)}', '${escapeJsAttr(item.category)}')" class="px-2 py-1 rounded border border-slate-300 hover:bg-slate-50 text-slate-700 text-[11px] transition">Buka Cetak</button>
                    <button onclick="confirmDeleteArchive('${escapeJsAttr(item.id)}', '${escapeJsAttr(item.nomor || '-')}', 1)" title="Hapus berkas ${escapeHtmlText(item.nomor || '-')}" class="px-2 py-1 rounded border border-red-200 hover:bg-red-50 text-red-600 text-[11px] transition"><i class="fa-solid fa-trash-can text-[10px]"></i></button>`;
        }

        /** Buka / tutup daftar formulir milik satu orang. */
        function toggleArchivePerson(personKey) {
            if (!appState.expandedArchivePersons) appState.expandedArchivePersons = {};
            appState.expandedArchivePersons[personKey] = !appState.expandedArchivePersons[personKey];
            renderArchiveTables();
        }

        /* =================================================================
           PRATINJAU DOKUMEN ARSIP ("Lihat" file)

           Yang ditampilkan adalah lembar F4 asli hasil generate dokumen
           resmi, bukan ringkasan tabel. Dengan begitu petugas dapat
           memastikan isi berkas sebelum mencetak atau mengunduhnya.
           ================================================================= */

        /** Buka pratinjau satu berkas arsip. */
        function openArchivePreview(recordId) {
            const rec = appState.archives.find(r => r.id === recordId);
            if (!rec) {
                showToast('Berkas tidak ditemukan.');
                return;
            }

            appState.previewRecordId = recordId;

            const modal = document.getElementById('archivePreviewModal');
            if (modal) modal.classList.remove('hidden');

            renderArchivePreview();
        }

        /** Tutup pratinjau dan bersihkan lembar agar tidak berat di memori. */
        function closeArchivePreview() {
            const modal = document.getElementById('archivePreviewModal');
            if (modal) modal.classList.add('hidden');

            const sheet = document.getElementById('archivePreviewSheet');
            if (sheet) sheet.innerHTML = '';
        }

        /** Gambar ulang isi pratinjau (lembar + tab berkas lain). */
        function renderArchivePreview() {
            const rec = appState.archives.find(r => r.id === appState.previewRecordId);
            const sheet = document.getElementById('archivePreviewSheet');
            if (!rec || !sheet) return;

            const title = document.getElementById('archivePreviewTitle');
            const meta = document.getElementById('archivePreviewMeta');

            if (title) title.textContent = rec.pelapor && rec.pelapor !== '-' ? rec.pelapor : 'Tanpa Nama Pelapor';
            if (meta) {
                meta.textContent = `${getModelShortLabel(rec.model)} • ${rec.nomor || '-'} • ${rec.tanggal || '-'}`;
            }

            // Tab perpindahan antar formulir milik orang yang sama
            const tabs = document.getElementById('archivePreviewTabs');
            if (tabs) {
                const group = getPersonGroupByKey(rec.category, getPersonKey(rec));
                if (group && group.items.length > 1) {
                    tabs.classList.remove('hidden');
                    tabs.innerHTML = `
                        <span class="text-[11px] text-slate-500 mr-1">Formulir:</span>
                        ${group.items.map(item => {
                            const active = item.id === rec.id;
                            return `<button type="button" onclick="switchArchivePreview('${escapeJsAttr(item.id)}')" title="${escapeHtmlText(item.nomor)}"
                                class="px-2.5 py-1 rounded border text-[11px] font-semibold transition ${active ? 'bg-sentra-red text-white border-sentra-red' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}">
                                ${escapeHtmlText(getModelShortLabel(item.model))}
                            </button>`;
                        }).join(' ')}
                    `;
                } else {
                    tabs.classList.add('hidden');
                    tabs.innerHTML = '';
                }
            }

            // Lembar F4 resmi. Bila tersimpan snapshot hasil ketikan langsung,
            // pakai itu; jika belum, bangun ulang dari data formulir.
            // Stempel pilihan petugas ditempel di sini juga supaya pratinjau
            // arsip sama persis dengan hasil cetaknya.
            const html = bersihkanKataSimulasi((rec.data && rec.data.directSheetHTML)
                ? rec.data.directSheetHTML
                : generateOfficialDocumentHTML(rec.model, rec.data || {}));

            sheet.innerHTML = terapkanStempelPadaHTML(html);
            // Pratinjau arsip juga bisa diketik langsung — tanpa harus
            // menekan Edit lebih dulu. Penanganannya sama dengan lembar
            // Input Laporan / penanganan pelanggaran.
            aktifkanLembarEditable(sheet);
        }

        /** Pindah ke formulir lain milik orang yang sama di dalam pratinjau. */
        function switchArchivePreview(recordId) {
            appState.previewRecordId = recordId;
            renderArchivePreview();
        }

        /** Dari pratinjau: buka menu Cetak untuk berkas yang sedang dilihat. */
        function printFromPreview() {
            const rec = appState.archives.find(r => r.id === appState.previewRecordId);
            if (!rec) return;
            closeArchivePreview();
            openPrintForRecord(rec.id, rec.model, rec.category);
        }

        /** Dari pratinjau: unduh PDF berkas yang sedang dilihat. */
        function downloadFromPreview() {
            const rec = appState.archives.find(r => r.id === appState.previewRecordId);
            if (!rec) return;
            downloadArchiveRecordAsPDF(rec.id);
        }

        /** Dari pratinjau: lanjutkan pengisian formulir untuk orang tersebut. */
        function continueFormFromPreview() {
            const rec = appState.archives.find(r => r.id === appState.previewRecordId);
            if (!rec) return;
            const personKey = getPersonKey(rec);
            const category = rec.category;
            closeArchivePreview();
            openLaporanForPerson(category, personKey);
        }

        /**
         * Dari dashboard: buka menu Arsip tepat pada orang yang dipilih,
         * lalu tampilkan pratinjau dokumen terbarunya.
         */
        function openArchivePerson(category, personKey) {
            const searchInput = document.getElementById('archiveSearchInput');
            if (searchInput) searchInput.value = '';

            openArchiveTab(category || 'pelanggaran');

            const group = getPersonGroupByKey(category || 'pelanggaran', personKey);
            if (group) {
                openArchivePreview(group.latest.id);
                return;
            }

            const rows = document.querySelectorAll('#archiveTableBody tr[data-person-key]');
            for (let i = 0; i < rows.length; i++) {
                if (rows[i].getAttribute('data-person-key') === personKey) {
                    if (rows[i].scrollIntoView) rows[i].scrollIntoView({ behavior: 'smooth', block: 'center' });
                    break;
                }
            }
        }

        /**
         * Formulir berikutnya yang belum dimiliki seseorang. `null` berarti
         * semua format pada kategori tersebut sudah lengkap.
         */
        function getNextModelForPerson(category, personKey) {
            const models = getAllModelsByCategory(category);
            const owned = {};
            appState.archives.forEach(item => {
                if (item.category === category && getPersonKey(item) === personKey) {
                    owned[item.model] = true;
                }
            });
            const next = models.find(m => !owned[m.code]);
            return next ? next.code : null;
        }

        /** Ambil data orang dari kunci grup (nama + tanggal terakhir). */
        function getPersonGroupByKey(category, personKey) {
            const records = appState.archives.filter(item => item.category === category);
            const groups = groupArchivesByPerson(records);
            return groups.find(g => g.key === personKey) || null;
        }

        /**
         * Dari menu Arsip: buka Input Laporan dengan nama pelapor/pemohon
         * sudah terisi, lalu langsung menuju formulir yang belum ada.
         */
        function openLaporanForPerson(category, personKey) {
            const group = getPersonGroupByKey(category, personKey);
            if (!group) return;

            const nextModel = getNextModelForPerson(category, personKey);
            const targetModel = nextModel || group.items[0].model;

            // Siapkan pilihan kategori & format sebelum menu dibuka
            appState.activeLaporanCategory = category;
            appState.activeFormModel = targetModel;

            openLaporanCategory(category);
            openSpecificForm(targetModel);

            // Isi wadah indeks arsip dengan identitas orang tersebut
            const setValue = (id, val) => {
                const el = document.getElementById(id);
                if (el) el.value = val;
            };
            setValue('wadah_pelapor', group.nama);
            setValue('wadah_tanggal', group.latest.tanggal || '');

            syncWadahMetadataToSheet('pelapor', group.nama);
            if (group.latest.tanggal) syncWadahMetadataToSheet('tanggal', group.latest.tanggal);

            updatePelaporStatus(group.nama);

            if (typeof renderFormStepFlow === 'function') renderFormStepFlow();

            if (typeof showToast === 'function') {
                if (nextModel) {
                    showToast(`Melanjutkan berkas ${group.nama} — formulir ${getModelShortLabel(nextModel)} siap diisi.`);
                } else {
                    showToast(`Semua formulir ${group.nama} sudah lengkap. Membuka ${getModelShortLabel(targetModel)} untuk diperiksa.`);
                }
            }

            const workspace = document.getElementById('directDocumentWorkspaceContainer');
            if (workspace && workspace.scrollIntoView) {
                workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        function renderArchiveTables() {
            const searchVal = (document.getElementById('archiveSearchInput')?.value || '').toLowerCase().trim();
            const category = appState.activeArchiveTab;
            const byCategory = cat => appState.archives.filter(a => a.category === cat);

            // Badge kategori menghitung ORANG, bukan berkas.
            const badgePel = document.getElementById('badgeCountPelanggaran');
            const badgeSgk = document.getElementById('badgeCountSengketa');
            const sidebarCount = document.getElementById('sidebarArchiveCount');

            if (badgePel) badgePel.innerText = `${groupArchivesByPerson(byCategory('pelanggaran')).length} Pelapor`;
            if (badgeSgk) badgeSgk.innerText = `${groupArchivesByPerson(byCategory('sengketa')).length} Pemohon`;
            // Badge sidebar mengikuti isi daftar arsip: jumlah ORANG.
            if (sidebarCount) sidebarCount.innerText = groupArchivesByPerson(appState.archives).length;

            const groups = groupArchivesByPerson(byCategory(category).filter(item => {
                if (appState.archiveSubFilter !== 'ALL' && item.model !== appState.archiveSubFilter) return false;
                return true;
            })).filter(group => {
                if (!searchVal) return true;
                const hay = [group.nama]
                    .concat(group.items.map(i => `${i.nomor} ${i.modelLabel}`))
                    .join(' ')
                    .toLowerCase();
                return hay.includes(searchVal);
            });

            const tbody = document.getElementById('archiveTableBody');
            if (!tbody) return;
            tbody.innerHTML = '';

            if (groups.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-400 text-xs">Belum ada ${getCategoryPersonLabel(category).toLowerCase()} yang cocok dengan pencarian.</td></tr>`;
                return;
            }

            groups.forEach((group, idx) => {
                const isOpen = !!(appState.expandedArchivePersons && appState.expandedArchivePersons[group.key]);
                const multi = group.items.length > 1;

                // "Lihat" membuka pratinjau DOKUMEN (lembar F4) berkas terbaru
                // milik orang tersebut. Untuk yang punya beberapa formulir,
                // tersedia tombol tambahan untuk membuka daftar formulirnya.
                const viewBtn = `<button onclick="openArchivePreview('${escapeJsAttr(group.latest.id)}')" title="Lihat dokumen" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-semibold transition inline-flex items-center gap-1"><i class="fa-solid fa-eye text-[10px]"></i> Lihat</button>`;

                const detailBtn = multi
                    ? `<button data-person-key="${escapeHtmlText(group.key)}" onclick="toggleArchivePerson(this.getAttribute('data-person-key'))" title="${isOpen ? 'Tutup daftar formulir' : 'Lihat daftar formulir'}" class="px-2.5 py-1 rounded border text-[11px] font-semibold transition inline-flex items-center gap-1 ${isOpen ? 'border-slate-800 bg-slate-800 text-white hover:bg-slate-700' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}"><i class="fa-solid ${isOpen ? 'fa-chevron-up' : 'fa-list'} text-[10px]"></i> ${isOpen ? 'Tutup' : group.items.length + ' Berkas'}</button>`
                    : '';

                // Tombol Hapus di baris utama menghapus SEMUA berkas milik
                // orang tersebut (dengan konfirmasi). Untuk menghapus formulir
                // satu per satu, buka dulu daftar formulirnya lalu pakai
                // tombol Hapus pada baris formulir yang dimaksud.
                const deleteBtn = `<button onclick="confirmDeleteAllForPerson('${escapeJsAttr(group.category)}', '${escapeJsAttr(group.nama)}', ${group.items.length})" title="Hapus semua berkas milik ${escapeHtmlText(group.nama)}" class="px-2 py-1 rounded border border-red-200 hover:bg-red-50 text-red-600 text-[11px] font-semibold transition inline-flex items-center gap-1"><i class="fa-solid fa-trash-can text-[10px]"></i> Hapus</button>`;
                const actions = `${viewBtn} ${detailBtn} ${deleteBtn}`.trim();

                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-50 transition';
                tr.setAttribute('data-person-key', group.key);
                tr.innerHTML = `
                    <td class="py-3 px-4 text-slate-500 align-top">${idx + 1}</td>
                    <td class="py-3 px-4 align-top">
                        <div class="font-semibold text-slate-800">${escapeHtmlText(group.nama)}</div>
                        <div class="text-[11px] text-slate-500 mt-0.5">${group.items.length} formulir tersimpan</div>
                    </td>
                    <td class="py-3 px-4 align-top"><div class="flex flex-wrap items-center gap-1">${renderModelChips(group)}</div></td>
                    <td class="py-3 px-4 align-top text-slate-600">${escapeHtmlText(group.latest.tanggal || '-')}</td>
                    <td class="py-3 px-4 align-top">
                        <div class="flex flex-wrap items-center justify-end gap-1">${actions}</div>
                    </td>
                `;
                tbody.appendChild(tr);

                // Rincian formulir milik orang tersebut (dibuka lewat "Lihat")
                if (isOpen) {
                    const detail = document.createElement('tr');
                    detail.className = 'bg-slate-50';
                    detail.innerHTML = `
                        <td colspan="5" class="px-4 pb-3 pt-0">
                            <div class="rounded border border-slate-200 bg-white overflow-hidden">
                                <table class="w-full text-left border-collapse">
                                    <thead>
                                        <tr class="bg-slate-100 text-[10px] font-semibold text-slate-600 uppercase border-b border-slate-200">
                                            <th class="py-2 px-3">Formulir</th>
                                            <th class="py-2 px-3">Nomor Dokumen</th>
                                            <th class="py-2 px-3">Tanggal</th>
                                            <th class="py-2 px-3">TTD Penerima</th>
                                            <th class="py-2 px-3 text-right">Tindakan</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-slate-100">
                                        ${group.items.map(item => `
                                            <tr>
                                                <td class="py-2 px-3 font-medium text-slate-800">${escapeHtmlText(getModelShortLabel(item.model))}</td>
                                                <td class="py-2 px-3 font-mono text-[11px] text-slate-700">${escapeHtmlText(item.nomor || '-')}</td>
                                                <td class="py-2 px-3 text-slate-600">${escapeHtmlText(item.tanggal || '-')}</td>
                                                <td class="py-2 px-3 text-slate-700">${escapeHtmlText(item.penerima || '-')}</td>
                                                <td class="py-2 px-3 align-top">
                                                    <div class="flex flex-wrap items-center justify-end gap-1">${renderArchiveActions(item)}</div>
                                                </td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                                <div class="px-3 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                                    <span class="text-[11px] text-slate-500">Klik <strong>Lihat</strong> pada salah satu baris untuk membuka isi dokumennya.</span>
                                    <button data-person-key="${escapeHtmlText(group.key)}" onclick="openLaporanForPerson('${escapeJsAttr(group.category)}', this.getAttribute('data-person-key'))" class="px-2.5 py-1 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-[11px] font-semibold transition inline-flex items-center gap-1.5">
                                        <i class="fa-solid fa-pen-nib text-[10px]"></i> Isi Formulir Lanjutan
                                    </button>
                                </div>
                            </div>
                        </td>
                    `;
                    tbody.appendChild(detail);
                }
            });
        }

        function openPrintForRecord(recordId, modelCode, category) {
            appState.selectedPrintRecordId = recordId;
            appState.activePrintCategory = category || getCategoryForModel(modelCode);
            appState.activePrintModel = modelCode || 'B1';
            switchMenu('cetak');
            openPrintCategory(appState.activePrintCategory);
            setPrintModelTab(appState.activePrintModel);
        }

        /**
         * Konfirmasi sebelum menghapus berkas arsip. `label` (nama/nomor)
         * ditampilkan pada dialog konfirmasi agar petugas tahu berkas mana
         * yang akan dihapus. `totalOwned` = jumlah formulir milik orang
         * tersebut (bila lebih dari 1, beri peringatan ekstra).
         */
        function confirmDeleteArchive(recordId, label, totalOwned) {
            const pesan = totalOwned > 1
                ? `Yakin menghapus berkas "${label}"?\n\nOrang ini memiliki ${totalOwned} formulir. Data yang dihapus tidak dapat dikembalikan.`
                : `Yakin ingin menghapus berkas "${label}"?\n\nData yang dihapus tidak dapat dikembalikan.`;
            if (!window.confirm(pesan)) return;
            deleteArchiveRecord(recordId);
        }

        /**
         * Konfirmasi sebelum menghapus SEMUA berkas milik satu orang.
         * Tombol Hapus pada baris nama memakai fungsi ini: jumlah formulir
         * diberi tahu lebih dulu supaya petugas sadar penghapusannya
         * menyeluruh, bukan satu berkas saja.
         */
        function confirmDeleteAllForPerson(category, nama, jumlah) {
            const pesan = jumlah > 1
                ? `Yakin menghapus SEMUA ${jumlah} berkas milik "${nama}"?\n\nSemua formulir orang ini akan terhapus sekaligus dan tidak dapat dikembalikan.`
                : `Yakin menghapus berkas milik "${nama}"?\n\nData yang dihapus tidak dapat dikembalikan.`;
            if (!window.confirm(pesan)) return;
            deletePersonArchives(category, nama);
        }

        /** Hapus semua berkas satu orang (versi jaring pengaman bila bridge belum terpasang). */
        function deletePersonArchives(category, nama) {
            const rapikan = (nilai) => {
                const teks = String(nilai || '').trim();
                const tampil = !teks || teks === '-' ? 'Tanpa Nama Pelapor' : teks;
                return tampil.toLowerCase().replace(/\s+/g, ' ');
            };
            const sasaran = rapikan(nama);
            const terkait = appState.archives.filter(
                r => String(r.category || '') === String(category || '') && rapikan(r.pelapor) === sasaran
            );
            for (const r of terkait) {
                if (appState.selectedPrintRecordId === r.id) appState.selectedPrintRecordId = null;
            }
            appState.archives = appState.archives.filter(r => !terkait.includes(r));
            renderArchiveTables();
            renderPrintPersonTable();
            showToast(terkait.length > 1 ? `${terkait.length} berkas milik ${nama} dihapus dari arsip.` : 'Dokumen dihapus dari arsip.');
        }

        /** Eksekusi penghapusan berkas (dipakai setelah konfirmasi). */
        function deleteArchiveRecord(recordId) {
            if (appState.archives.length <= 1) { showToast('Minimal harus ada 1 dokumen.'); return; }
            // Bila berkas yang dihapus sedang tampil di pusat cetak, kosongkan.
            if (appState.selectedPrintRecordId === recordId) appState.selectedPrintRecordId = null;
            appState.archives = appState.archives.filter(r => r.id !== recordId);
            renderArchiveTables();
            renderPrintPersonTable();
            showToast('Dokumen dihapus dari arsip.');
        }

        function renderDashboardData() {
            const elPel = document.getElementById('statPelanggaranCount');
            const elSgk = document.getElementById('statSengketaCount');
            const elReady = document.getElementById('statReadyPrint');
            // Kartu kategori menghitung ORANG (pelapor/pemohon); kartu total
            // tetap menghitung berkas formulir yang tersimpan.
            if (elPel) elPel.innerText = groupArchivesByPerson(appState.archives.filter(a => a.category === 'pelanggaran')).length;
            if (elSgk) elSgk.innerText = groupArchivesByPerson(appState.archives.filter(a => a.category === 'sengketa')).length;
            if (elReady) elReady.innerText = appState.archives.length;

            const tbody = document.getElementById('dashboardRecentTableBody');
            if (!tbody) return;
            tbody.innerHTML = '';

            // Dashboard juga menampilkan ORANG, bukan berkas: satu baris per
            // pelapor/pemohon terbaru beserta ringkasan formulirnya.
            const groups = groupArchivesByPerson(appState.archives).slice(0, 5);

            if (groups.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-400 text-xs">Belum ada dokumen yang diinput.</td></tr>`;
                return;
            }

            groups.forEach(group => {
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-50 transition';
                tr.innerHTML = `
                    <td class="py-3 px-4 font-semibold text-slate-800">${escapeHtmlText(group.nama)}</td>
                    <td class="py-3 px-4">
                        <span class="font-bold text-[10px] uppercase px-1.5 py-0.5 rounded ${group.category === 'sengketa' ? 'bg-amber-50 text-sentra-gold border border-amber-200' : 'bg-red-50 text-sentra-red border border-red-200'}">${escapeHtmlText(group.category)}</span>
                    </td>
                    <td class="py-3 px-4"><div class="flex flex-wrap items-center gap-1">${renderModelChips(group)}</div></td>
                    <td class="py-3 px-4 text-slate-600">${escapeHtmlText(group.latest.tanggal || '-')}</td>
                    <td class="py-3 px-4 text-right space-x-1">
                        <button onclick="openArchivePreview('${escapeJsAttr(group.latest.id)}')" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold text-[11px] transition"><i class="fa-solid fa-eye text-[10px] mr-1"></i>Lihat Berkas</button>
                        <button onclick="openPrintForRecord('${escapeJsAttr(group.latest.id)}', '${escapeJsAttr(group.latest.model)}', '${escapeJsAttr(group.latest.category)}')" class="px-2.5 py-1 rounded bg-sentra-red text-white font-bold text-[11px]">Cetak</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        /**
         * Simpan username & password baru ke tabel `users`.
         *
         * Dulu fungsi ini hanya mengubah `appState.credentials` di memori lalu
         * menampilkan "berhasil disimpan". Database tidak tersentuh, sehingga
         * password login tetap yang lama. Sekarang penyimpanan dilakukan lewat
         * endpoint /api/auth/credentials yang memverifikasi password lama.
         */
        async function saveCredentialsSettings(event) {
            event.preventDefault();
            const usernameInput = document.getElementById('settingUsername');
            const lamaInput = document.getElementById('settingPasswordLama');
            const baruInput = document.getElementById('settingPassword');
            if (!usernameInput || !lamaInput || !baruInput) return;

            const username = usernameInput.value.trim();
            const passwordLama = lamaInput.value;
            const passwordBaru = baruInput.value;

            if (!username || !passwordLama || !passwordBaru) {
                showToast('Username, password lama, dan password baru wajib diisi.');
                return;
            }

            if (passwordBaru.length < 6) {
                showToast('Password baru minimal 6 karakter.');
                return;
            }

            const api = window.sentraApi;
            if (!api || typeof api.changeCredentials !== 'function') {
                showToast('Sistem belum siap menyimpan. Muat ulang halaman (Ctrl+F5).');
                return;
            }

            try {
                const hasil = await api.changeCredentials({
                    username,
                    passwordLama,
                    passwordBaru
                });

                // Nama di sidebar ikut berubah supaya petugas melihat hasilnya.
                const sidebarUser = document.getElementById('sidebarUsernameDisplay');
                if (sidebarUser && hasil && hasil.user && hasil.user.username) {
                    sidebarUser.innerText = hasil.user.username;
                }

                lamaInput.value = '';
                baruInput.value = '';

                showToast('Username dan password berhasil diperbarui. Gunakan saat login berikutnya.');
            } catch (err) {
                showToast((err && err.message) || 'Gagal menyimpan kredensial baru.');
            }
        }

        function saveLoginTextSettings(event) {
            event.preventDefault();
            appState.loginContent.heading = document.getElementById('settingLoginHeading').value.trim();
            appState.loginContent.desc = document.getElementById('settingLoginDesc').value.trim();

            document.getElementById('displayLoginHeading').innerText = appState.loginContent.heading;
            document.getElementById('displayLoginDesc').innerText = appState.loginContent.desc;

            showToast('Teks halaman login berhasil disimpan.');
        }

        function setColorTheme(theme) {
            appState.colorTheme = theme;
            const cardLight = document.getElementById('cardThemeLight');
            const cardDark = document.getElementById('cardThemeDark');
            const checkLight = document.getElementById('checkThemeLight');
            const checkDark = document.getElementById('checkThemeDark');
            const badgeLabel = document.getElementById('activeThemeBadgeLabel');

            if (theme === 'dark') {
                document.body.classList.add('theme-dark');
                if (cardDark) cardDark.className = 'p-3.5 rounded border-2 border-sentra-gold bg-slate-800 text-left transition flex items-center justify-between';
                if (cardLight) cardLight.className = 'p-3.5 rounded border border-slate-700 text-left transition flex items-center justify-between';
                if (checkDark) checkDark.className = 'fa-solid fa-circle-check text-amber-400 text-base';
                if (checkLight) checkLight.className = 'fa-regular fa-circle text-slate-500 text-base';
                if (badgeLabel) badgeLabel.innerText = 'Tema Gelap';
            } else {
                document.body.classList.remove('theme-dark');
                if (cardLight) cardLight.className = 'p-3.5 rounded border-2 border-sentra-red bg-red-50/20 text-left transition flex items-center justify-between';
                if (cardDark) cardDark.className = 'p-3.5 rounded border border-slate-300 text-left transition flex items-center justify-between';
                if (checkLight) checkLight.className = 'fa-solid fa-circle-check text-sentra-red text-base';
                if (checkDark) checkDark.className = 'fa-regular fa-circle text-slate-400 text-base';
                if (badgeLabel) badgeLabel.innerText = 'Tema Terang';
            }
        }

        // Pengaturan gambar latar belakang halaman login dan gambar pimpinan
        // di halaman login/di pengaturan telah dihapus.

        /* ================================================================= IDENTITAS RESMI (INSTAGRAM / YOUTUBE / WEBSITE)

           Tampil sebagai tautan di bagian bawah halaman login. Petugas
           cukup mengetik username atau URL; alamat lengkapnya dibentuk
           otomatis supaya tidak perlu menghafal format.
           ================================================================= */

        /** Ubah ketikan bebas menjadi URL lengkap yang aman. */
        function normalkanTautan(nilai, jenis) {
            const teks = String(nilai || '').trim();
            if (!teks) return '';
            if (/^https?:\/\//i.test(teks)) return teks;

            const bersih = teks.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
            if (!bersih) return '';

            if (jenis === 'instagram') return `https://instagram.com/${bersih}`;
            if (jenis === 'youtube') {
                // Nama kanal (mengandung spasi) tidak bisa jadi path; pakai
                // pencarian kanal agar tautannya tetap berguna.
                return /\s/.test(bersih)
                    ? `https://www.youtube.com/results?search_query=${encodeURIComponent(bersih)}`
                    : `https://www.youtube.com/@${bersih}`;
            }
            return `https://${bersih}`;
        }

        /** Label yang ditampilkan pada tautan (tanpa protokol). */
        function labelTautan(nilai) {
            return String(nilai || '')
                .replace(/^https?:\/\//i, '')
                .replace(/\/+$/, '');
        }

        /** Gambar tautan identitas resmi di bawah halaman login. */
        function renderLoginIdentity() {
            const bar = document.getElementById('loginIdentityBar');
            const wadah = document.getElementById('loginIdentityLinks');
            if (!bar || !wadah) return;

            const identitas = appState.loginIdentity || {};
            const daftar = [
                {
                    jenis: 'instagram',
                    nilai: identitas.instagram,
                    label: 'Instagram',
                    ikon: 'fa-brands fa-instagram',
                    warna: 'hover:bg-pink-600/20 hover:border-pink-500/60 hover:text-pink-300'
                },
                {
                    jenis: 'youtube',
                    nilai: identitas.youtube,
                    label: 'YouTube',
                    ikon: 'fa-brands fa-youtube',
                    warna: 'hover:bg-red-600/20 hover:border-red-500/60 hover:text-red-300'
                },
                {
                    jenis: 'website',
                    nilai: identitas.website,
                    label: 'Website',
                    ikon: 'fa-solid fa-globe',
                    warna: 'hover:bg-sky-600/20 hover:border-sky-500/60 hover:text-sky-300'
                }
            ].filter(x => String(x.nilai || '').trim());

            if (daftar.length === 0) {
                bar.classList.add('hidden');
                wadah.innerHTML = '';
                return;
            }

            bar.classList.remove('hidden');
            wadah.innerHTML = daftar.map(x => {
                const href = normalkanTautan(x.nilai, x.jenis);
                return `<a href="${escapeHtmlText(href)}" target="_blank" rel="noopener noreferrer"
                    title="${escapeHtmlText(x.label)} — ${escapeHtmlText(labelTautan(x.nilai))}"
                    class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-500/60 bg-slate-800/50 text-slate-200 text-[11px] font-medium transition ${x.warna}">
                    <i class="${x.ikon} text-sm"></i>
                    <span>${escapeHtmlText(x.label)}</span>
                    <span class="text-slate-400 hidden sm:inline">${escapeHtmlText(labelTautan(x.nilai))}</span>
                </a>`;
            }).join('');
        }

        /** Simpan identitas resmi dari menu Pengaturan. */
        function saveLoginIdentitySettings(event) {
            event.preventDefault();
            const ambil = (id) => {
                const el = document.getElementById(id);
                return el ? el.value.trim() : '';
            };

            appState.loginIdentity = {
                instagram: ambil('settingLoginInstagram'),
                youtube: ambil('settingLoginYoutube'),
                website: ambil('settingLoginWebsite')
            };

            renderLoginIdentity();

            const api = window.sentraApi;
            if (api && typeof api.saveSettings === 'function') {
                api.saveSettings({
                    login_instagram: appState.loginIdentity.instagram,
                    login_youtube: appState.loginIdentity.youtube,
                    login_website: appState.loginIdentity.website
                })
                    .then(() => showToast('Identitas resmi halaman login tersimpan di database.'))
                    .catch(err => {
                        console.error('[SENTRA] gagal menyimpan identitas login:', err);
                        showToast('Identitas tampil, tetapi gagal disimpan ke database.');
                    });
                return;
            }

            showToast('Identitas resmi halaman login berhasil disimpan.');
        }

        /** Isi kolom Pengaturan dengan identitas yang tersimpan. */
        function isiFormIdentitasLogin() {
            const identitas = appState.loginIdentity || {};
            const pasang = (id, nilai) => {
                const el = document.getElementById(id);
                if (el) el.value = nilai || '';
            };
            pasang('settingLoginInstagram', identitas.instagram);
            pasang('settingLoginYoutube', identitas.youtube);
            pasang('settingLoginWebsite', identitas.website);
        }

        /**
         * Cadangan login LAMA (dipakai hanya bila app-bridge.js gagal dimuat).
         *
         * Versi ini dulu mencocokkan password dengan nilai yang ditulis
         * langsung di kode. Itu berbahaya: bila app-bridge.js gagal dimuat
         * (CDN/jaringan bermasalah), siapa pun bisa masuk memakai password
         * bawaan tersebut tanpa diperiksa ke database.
         *
         * Sekarang cadangan ini MENOLAK login dan memberi tahu petugas,
         * karena verifikasi yang sah hanya bisa dilakukan lewat
         * /api/auth/login (lihat window.handleLogin di sentra-bridge.ts).
         */
        function handleLogin(event) {
            event.preventDefault();
            const alertBox = document.getElementById('loginAlert');
            const alertText = document.getElementById('loginAlertText');
            if (alertBox) alertBox.classList.remove('hidden');
            if (alertText) {
                alertText.innerText =
                    'Sistem belum siap memeriksa login. Muat ulang halaman ini (Ctrl+F5).';
            }
        }

        function openLogoutModal() { document.getElementById('logoutModal').classList.remove('hidden'); }
        function closeLogoutModal() { document.getElementById('logoutModal').classList.add('hidden'); }
        function confirmLogout() {
            closeLogoutModal();
            document.getElementById('mainAppLayout').classList.add('hidden');
            const loginScreen = document.getElementById('loginScreen');
            loginScreen.classList.remove('hidden');
            loginScreen.classList.add('flex');

            // Form login selalu dikosongkan agar tidak ada isian yang tertinggal.
            const loginUser = document.getElementById('loginUsername');
            const loginPass = document.getElementById('loginPassword');
            if (loginUser) loginUser.value = '';
            if (loginPass) loginPass.value = '';

            showToast('Anda telah keluar dari aplikasi.');
        }

        function togglePasswordVisibility(id) {
            const el = document.getElementById(id);
            el.type = el.type === 'password' ? 'text' : 'password';
        }

        function showToast(msg) {
            const toast = document.getElementById('toastNotification');
            document.getElementById('toastMessageText').innerText = msg;
            toast.classList.remove('hidden');
            clearTimeout(window._t);
            window._t = setTimeout(() => toast.classList.add('hidden'), 3500);
        }

        window.__sentraOriginalOnload = function() {
            updateLiveClock();
            populateAllStaffSignerDropdowns();
            populateDashboardQuickSelects();
            populateLaporanFormDropdown('pelanggaran');
            refreshPelaporStatus();
            populateArchiveFilterDropdown();
            populateSettingsFormDropdown();

            loadSheetIntoDirectWorkspace('B1');
            if (typeof renderFormStepFlow === 'function') renderFormStepFlow();

            appState.archives[0].data = { nomor: appState.archives[0].nomor, pelapor_nama: appState.archives[0].pelapor, tanggal: appState.archives[0].tanggal, ttd_penerima: '', directSheetHTML: generateOfficialDocumentHTML('B1', { nomor: appState.archives[0].nomor, pelapor_nama: appState.archives[0].pelapor, dilaporkan_tgl: appState.archives[0].tanggal }) };
            appState.archives[1].data = { nomor: appState.archives[1].nomor, nama: appState.archives[1].pelapor, tanggal: appState.archives[1].tanggal, ttd_penerima: '', directSheetHTML: generateOfficialDocumentHTML('B3', { nomor: appState.archives[1].nomor, nama: appState.archives[1].pelapor, haritgl: appState.archives[1].tanggal }) };
            appState.archives[2].data = { nomor: appState.archives[2].nomor, nama: appState.archives[2].pelapor, tanggal: appState.archives[2].tanggal, ttd_penerima: '', directSheetHTML: generateOfficialDocumentHTML('B3_1', { nomor: appState.archives[2].nomor, nama: appState.archives[2].pelapor, haritgl: appState.archives[2].tanggal }) };
            appState.archives[3].data = { nomor_tbpl: appState.archives[3].nomor, ttd_pelapor: appState.archives[3].pelapor, tanggal: appState.archives[3].tanggal, directSheetHTML: generateOfficialDocumentHTML('B4', { nomor_tbpl: appState.archives[3].nomor, ttd_pelapor: appState.archives[3].pelapor, tempat_tgl_ttd: appState.archives[3].tanggal }) };

            renderDashboardData();

            // Halaman login: identitas resmi; isian gambar dihapus.
            renderLoginIdentity();
            isiFormIdentitasLogin();
            if (typeof window.renderLoginBackgroundSettings === 'function') window.renderLoginBackgroundSettings();
        };
    


        // === REVISI SENTRA: NAVIGASI LANJUTAN & SIMPAN OTOMATIS RESET ===
        window.__sentraResetActiveEditor = function () {
            const edFrame = document.getElementById('psppEditorFrame');
            if (edFrame && edFrame.contentWindow) {
                try { edFrame.contentWindow.postMessage({ type: 'SENTRA_EDITOR_RESET' }, '*'); } catch (e) {}
            }
            ['wadah_nomor', 'wadah_pelapor', 'wadah_tanggal'].forEach((id) => {
                const el = document.getElementById(id);
                if (el) el.value = '';
            });
        };

        window.__sentraLastEditorSnapshot = null;

        window.addEventListener('message', function (ev) {
            const d = ev && ev.data;
            if (!d || typeof d !== 'object') return;

            if (d.type === 'SENTRA_EDITOR_NAVIGATE' && d.form) {
                const code = String(d.form).trim().toUpperCase();
                const isPel = (code === 'B1' || code === 'B3' || code === 'B3_1' || code === 'B4');
                if (typeof openLaporanCategory === 'function') {
                    openLaporanCategory(isPel ? 'pelanggaran' : 'sengketa');
                }
                if (typeof openSpecificForm === 'function') {
                    openSpecificForm(code);
                }
                const sel = document.getElementById('modelBSelectDropdown');
                if (sel) sel.value = code;
                const ws = document.getElementById('laporanWorkspaceGrid');
                if (ws) ws.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else if (d.type === 'SENTRA_EDITOR_SAVE' || d.type === 'SENTRA_EDITOR_AUTOSAVE') {
                const isAuto = d.type === 'SENTRA_EDITOR_AUTOSAVE';
                window.__sentraLastEditorSnapshot = d;
                const dataObj = d.data || {};
                const nomorEl = document.getElementById('wadah_nomor');
                const pelaporEl = document.getElementById('wadah_pelapor');
                const tglEl = document.getElementById('wadah_tanggal');
                // Isi field wajib jika kosong (termasuk auto-save) agar bisa tersimpan ke D1.
                if (nomorEl && !nomorEl.value.trim()) {
                    nomorEl.value = dataObj.nomor || dataObj.nomor_reg || dataObj.nomor_tbpl || dataObj.nomor_tt || dataObj.reg_1 || dataObj.no_registrasi || (d.form + '/' + new Date().toISOString().slice(0, 10));
                }
                if (pelaporEl && !pelaporEl.value.trim()) {
                    pelaporEl.value = dataObj.pelapor_nama || dataObj.nama || dataObj.p1_nama || dataObj.yang_menerima || dataObj.nama_pemohon || dataObj.nama_pelapor || 'Pelapor / Pemohon';
                }
                if (tglEl && !tglEl.value.trim()) {
                    tglEl.value = dataObj.hari_tgl_lapor || dataObj.hari_tgl || dataObj.tanggal || dataObj.tgl_ttd || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
                }

                const bridgeSave = window.saveDirectWorkspaceSheetToArchive;
                if (typeof bridgeSave === 'function' && bridgeSave !== saveDirectWorkspaceSheetToArchive) {
                    Promise.resolve(bridgeSave({ silent: isAuto, auto: isAuto })).then(function (ok) {
                        if (!isAuto && ok !== false) {
                            window.__sentraResetActiveEditor();
                        }
                    });
                } else if (!isAuto) {
                    const code = String(d.form || appState.activeFormModel || 'B1').toUpperCase();
                    const isPel = (code === 'B1' || code === 'B3' || code === 'B3_1' || code === 'B4');
                    const rec = {
                        id: 'rec_' + Date.now(),
                        category: isPel ? 'pelanggaran' : 'sengketa',
                        model: code,
                        modelLabel: d.title || code,
                        nomor: (nomorEl && nomorEl.value.trim()) || code,
                        pelapor: (pelaporEl && pelaporEl.value.trim()) || 'Pelapor / Pemohon',
                        tanggal: (tglEl && tglEl.value.trim()) || new Date().toLocaleDateString('id-ID'),
                        data: Object.assign({}, dataObj, { directSheetHTML: d.html || '' })
                    };
                    if (typeof appState !== 'undefined' && Array.isArray(appState.archives)) {
                        appState.archives.unshift(rec);
                        if (typeof renderDashboardData === 'function') renderDashboardData();
                        if (typeof renderArchiveTables === 'function') renderArchiveTables();
                    }
                    window.__sentraResetActiveEditor();
                    if (typeof switchMenu === 'function') switchMenu('cetak');
                    setTimeout(function () {
                        if (typeof window.initCetakTwoStepSelector === 'function') {
                            window.initCetakTwoStepSelector(rec.pelapor, rec.id);
                        }
                    }, 60);
                    if (typeof showToast === 'function') showToast('Berkas tersimpan ke Arsip dan siap dicetak.');
                }
            }
        });


        // === REVISI SENTRA: ALUR 2 LANGKAH DI CETAK LAPORAN (1. PILIH NAMA -> 2. PILIH LAPORAN) ===
        window.initCetakTwoStepSelector = function (preselectName, preselectDocId) {
            const viewCetak = document.getElementById('view-cetak');
            if (!viewCetak) return;

            let card = document.getElementById('cetakTwoStepCard');
            if (!card) {
                card = document.createElement('div');
                card.id = 'cetakTwoStepCard';
                card.className = 'no-print bg-white p-4 rounded-md border border-slate-300 space-y-3';
                card.innerHTML = `
                    <div class="border-b border-slate-200 pb-2.5">
                        <h3 class="text-sm font-bold text-slate-900">Pilih Nama &amp; Laporan yang Akan Dicetak</h3>
                        <p class="text-xs text-slate-500 mt-0.5">Tentukan nama pelapor atau pemohon terlebih dahulu, lalu pilih laporan yang ingin dicetak.</p>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label for="cetakStep1Nama" class="block text-xs font-bold text-slate-700 mb-1">1. Pilih Nama Pelapor / Pemohon</label>
                            <select id="cetakStep1Nama" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                        <div>
                            <label for="cetakStep2Laporan" class="block text-xs font-bold text-slate-700 mb-1">2. Pilih Laporan yang Akan Dicetak</label>
                            <select id="cetakStep2Laporan" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                    </div>
                `;
                viewCetak.insertBefore(card, viewCetak.firstChild);

                const selNama = card.querySelector('#cetakStep1Nama');
                const selLap = card.querySelector('#cetakStep2Laporan');
                selNama.addEventListener('change', function () {
                    window.populateCetakStep2Reports(this.value, null);
                });
                selLap.addEventListener('change', function () {
                    window.loadCetakSelectedRecord(this.value);
                });
            }

            window.populateCetakStep1Names(preselectName, preselectDocId);
        };

        window.populateCetakStep1Names = function (preselectName, preselectDocId) {
            const selNama = document.getElementById('cetakStep1Nama');
            if (!selNama || typeof appState === 'undefined' || !Array.isArray(appState.archives)) return;

            const prevNama = preselectName || selNama.value || '';
            const nameMap = new Map();
            appState.archives.forEach(r => {
                const nm = String(r.pelapor || 'Tanpa Nama').trim() || 'Tanpa Nama';
                nameMap.set(nm, (nameMap.get(nm) || 0) + 1);
            });

            const names = Array.from(nameMap.entries()).sort((a, b) => a[0].localeCompare(b[0], 'id'));
            if (names.length === 0) {
                selNama.innerHTML = '<option value="">-- Belum ada data pelapor/pemohon --</option>';
                window.populateCetakStep2Reports('', null);
                return;
            }

            selNama.innerHTML = names.map(([nm, cnt]) =>
                `<option value="${escapeHtmlText(nm)}">${escapeHtmlText(nm)} (${cnt} laporan)</option>`
            ).join('');

            if (prevNama && nameMap.has(prevNama)) {
                selNama.value = prevNama;
            } else {
                selNama.value = names[0][0];
            }

            window.populateCetakStep2Reports(selNama.value, preselectDocId);
        };

        window.populateCetakStep2Reports = function (nama, preselectDocId) {
            const selLap = document.getElementById('cetakStep2Laporan');
            if (!selLap || typeof appState === 'undefined' || !Array.isArray(appState.archives)) return;

            const docs = appState.archives.filter(r =>
                (String(r.pelapor || 'Tanpa Nama').trim() || 'Tanpa Nama') === nama
            );

            if (docs.length === 0) {
                selLap.innerHTML = '<option value="">-- Tidak ada laporan --</option>';
                return;
            }

            selLap.innerHTML = docs.map(item => {
                const code = item.model === 'B3_1' ? 'Model B.3.1' : (item.model.startsWith('B') ? 'Model ' + item.model : item.model);
                const kat = item.category === 'sengketa' ? 'Sengketa' : 'Pelanggaran';
                return `<option value="${escapeHtmlText(item.id)}">${escapeHtmlText(code)} (${kat}) — ${escapeHtmlText(item.nomor || '-')}</option>`;
            }).join('');

            if (preselectDocId && docs.some(d => d.id === preselectDocId)) {
                selLap.value = preselectDocId;
            } else {
                selLap.value = docs[0].id;
            }

            window.loadCetakSelectedRecord(selLap.value);
        };

        window.loadCetakSelectedRecord = function (recordId) {
            if (!recordId || typeof appState === 'undefined') return;
            const rec = appState.archives.find(r => r.id === recordId);
            if (!rec) return;

            appState.selectedPrintRecordId = rec.id;
            appState.activePrintCategory = rec.category || 'pelanggaran';
            appState.activePrintModel = rec.model || 'B1';

            const docSel = document.getElementById('printDocSelector');
            if (docSel) {
                if (!Array.from(docSel.options).some(o => o.value === rec.id)) {
                    const opt = document.createElement('option');
                    opt.value = rec.id;
                    opt.textContent = `${rec.nomor || rec.model} — ${rec.pelapor || ''}`;
                    docSel.appendChild(opt);
                }
                docSel.value = rec.id;
            }

            const fileLbl = document.getElementById('activePrintFileNameLabel');
            if (fileLbl) {
                const safeNama = String(rec.pelapor || 'Dokumen').replace(/[^a-zA-Z0-9_-]+/g, '_');
                fileLbl.textContent = `SENTRA_${rec.model}_${safeNama}.pdf`;
            }

            const canvas = document.getElementById('a4DocumentCanvas');
            if (canvas && rec.data && rec.data.directSheetHTML) {
                canvas.innerHTML = rec.data.directSheetHTML;
            } else if (typeof renderSelectedPrintDocument === 'function') {
                renderSelectedPrintDocument();
            }
        };

        // Pastikan tombol atas "Simpan ke Arsip & Buka Cetak" di Input Laporan juga mengambil data dari editor F4 aktif
        (function () {
            if (typeof switchMenu === 'function') {
                const _origSwitch = switchMenu;
                switchMenu = function (menu) {
                    _origSwitch(menu);
                    if (menu === 'cetak') {
                        setTimeout(function () { window.initCetakTwoStepSelector(); }, 40);
                    }
                };
            }
            window.addEventListener('DOMContentLoaded', function () {
                setTimeout(function () { window.initCetakTwoStepSelector(); }, 120);
            });
        })();


        // === REVISI SENTRA: FITUR LIHAT (MODAL F4) & EDIT FORMULIR ARSIP ===
        window.ensureArchivePreviewModal = function () {
            let modal = document.getElementById('archivePreviewModal');
            if (modal) return modal;

            modal = document.createElement('div');
            modal.id = 'archivePreviewModal';
            modal.className = 'hidden fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4';
            modal.innerHTML = `
                <div class="bg-white rounded-md shadow-xl border border-slate-300 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
                    <div class="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
                        <div class="min-w-0">
                            <h3 id="archivePreviewTitle" class="text-sm font-bold truncate">Pratinjau Dokumen Arsip</h3>
                            <p id="archivePreviewMeta" class="text-[11px] text-slate-300 truncate"></p>
                        </div>
                        <div class="flex flex-wrap items-center gap-2">
                            <button type="button" id="btnArchivePreviewEdit" class="px-3 py-1.5 rounded bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-pen-to-square"></i> Edit Formulir
                            </button>
                            <button type="button" id="btnArchivePreviewPrint" class="px-3 py-1.5 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-print"></i> Buka Cetak
                            </button>
                            <button type="button" onclick="closeArchivePreview()" class="px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold transition">
                                Tutup
                            </button>
                        </div>
                    </div>
                    <div id="archivePreviewTabs" class="px-5 py-2 bg-slate-100 border-b border-slate-200 flex flex-wrap gap-1.5 empty:hidden shrink-0"></div>
                    <div class="flex-1 overflow-auto bg-slate-200 p-5 flex justify-center">
                        <div id="archivePreviewSheet" class="archive-preview-sheet w-full max-w-[820px] flex flex-col items-center gap-4"></div>
                    </div>
                </div>
            `;
            modal.addEventListener('click', function (e) {
                if (e.target === modal) closeArchivePreview();
            });
            document.body.appendChild(modal);
            return modal;
        };

        // Override openArchivePreview agar selalu membuat modal bila belum ada & menampilkan isi F4 lengkap
        window.openArchivePreview = function (recordId) {
            const rec = (typeof appState !== 'undefined' && Array.isArray(appState.archives))
                ? appState.archives.find(r => r.id === recordId)
                : null;
            if (!rec) {
                if (typeof showToast === 'function') showToast('Berkas tidak ditemukan.');
                return;
            }
            appState.previewRecordId = recordId;
            const modal = window.ensureArchivePreviewModal();
            modal.classList.remove('hidden');

            const title = document.getElementById('archivePreviewTitle');
            const meta = document.getElementById('archivePreviewMeta');
            const sheet = document.getElementById('archivePreviewSheet');
            const btnEdit = document.getElementById('btnArchivePreviewEdit');
            const btnPrint = document.getElementById('btnArchivePreviewPrint');

            if (title) title.textContent = (rec.pelapor && rec.pelapor !== '-') ? rec.pelapor : 'Dokumen Arsip';
            if (meta) {
                const shortCode = typeof getModelShortLabel === 'function' ? getModelShortLabel(rec.model) : rec.model;
                meta.textContent = `${shortCode} • ${rec.nomor || '-'} • ${rec.tanggal || '-'}`;
            }

            if (btnEdit) {
                btnEdit.onclick = function () {
                    closeArchivePreview();
                    window.editArchiveRecord(rec.id);
                };
            }
            if (btnPrint) {
                btnPrint.onclick = function () {
                    closeArchivePreview();
                    if (typeof switchMenu === 'function') switchMenu('cetak');
                    setTimeout(function () {
                        if (typeof window.initCetakTwoStepSelector === 'function') {
                            window.initCetakTwoStepSelector(rec.pelapor, rec.id);
                        }
                    }, 50);
                };
            }

            if (sheet) {
                if (rec.data && rec.data.directSheetHTML) {
                    sheet.innerHTML = `<div class="bg-white shadow border border-slate-300 p-6 w-full text-black" style="font-family: Arial, Helvetica, sans-serif; line-height: 1.45;">${rec.data.directSheetHTML}</div>`;
                } else if (typeof generateOfficialDocumentHTML === 'function') {
                    sheet.innerHTML = generateOfficialDocumentHTML(rec.model, rec.data || {});
                } else {
                    sheet.innerHTML = '<div class="bg-white p-6 rounded border border-slate-300 text-sm text-slate-600">Pratinjau isi dokumen belum tersedia.</div>';
                }
            }
        };

        window.closeArchivePreview = function () {
            const modal = document.getElementById('archivePreviewModal');
            if (modal) modal.classList.add('hidden');
            const sheet = document.getElementById('archivePreviewSheet');
            if (sheet) sheet.innerHTML = '';
        };

        window.editArchiveRecord = function (recordId) {
            const rec = (typeof appState !== 'undefined' && Array.isArray(appState.archives))
                ? appState.archives.find(r => r.id === recordId)
                : null;
            if (!rec) {
                if (typeof showToast === 'function') showToast('Berkas tidak ditemukan.');
                return;
            }

            window.__sentraEditingArchiveId = rec.id;
            const code = String(rec.model || 'B1').trim().toUpperCase();
            const isPel = (code === 'B1' || code === 'B3' || code === 'B3_1' || code === 'B4');

            if (typeof switchMenu === 'function') switchMenu('laporan');
            if (typeof openLaporanCategory === 'function') openLaporanCategory(isPel ? 'pelanggaran' : 'sengketa');
            if (typeof openSpecificForm === 'function') openSpecificForm(code);

            const sel = document.getElementById('modelBSelectDropdown');
            if (sel) sel.value = code;

            const nomorEl = document.getElementById('wadah_nomor');
            const pelaporEl = document.getElementById('wadah_pelapor');
            const tglEl = document.getElementById('wadah_tanggal');
            if (nomorEl) nomorEl.value = rec.nomor || '';
            if (pelaporEl) pelaporEl.value = rec.pelapor || '';
            if (tglEl) tglEl.value = rec.tanggal || '';

            // Petakan field dasar dari arsip lama agar isian langsung muncul saat diedit
            const loadData = Object.assign({}, rec.data || {});
            if (!loadData.nomor && rec.nomor) loadData.nomor = rec.nomor;
            if (!loadData.pelapor_nama && rec.pelapor) loadData.pelapor_nama = rec.pelapor;
            if (!loadData.nama && rec.pelapor) loadData.nama = rec.pelapor;
            if (!loadData.p1_nama && rec.pelapor) loadData.p1_nama = rec.pelapor;
            if (!loadData.hari_tgl_lapor && rec.tanggal) loadData.hari_tgl_lapor = rec.tanggal;
            if (!loadData.hari_tgl && rec.tanggal) loadData.hari_tgl = rec.tanggal;

            const sendLoad = function () {
                const fr = document.getElementById('psppEditorFrame');
                if (fr && fr.contentWindow) {
                    try {
                        fr.contentWindow.postMessage({
                            type: 'SENTRA_EDITOR_LOAD_RECORD',
                            recordId: rec.id,
                            form: code.toLowerCase(),
                            label: (rec.pelapor || '-') + ' (' + code + ')',
                            data: loadData
                        }, '*');
                    } catch (e) {}
                }
            };

            setTimeout(sendLoad, 120);
            setTimeout(sendLoad, 450);

            if (typeof showToast === 'function') {
                showToast('Membuka berkas ' + (rec.pelapor || code) + ' untuk diedit.');
            }
        };

        // Perbarui berkas in-place bila sedang mengedit arsip (tidak membuat duplikat)
        window.addEventListener('message', function (ev) {
            const d = ev && ev.data;
            if (!d || typeof d !== 'object') return;
            if (d.type === 'SENTRA_EDITOR_CANCEL_EDIT') {
                window.__sentraEditingArchiveId = null;
                return;
            }
            if (d.type === 'SENTRA_EDITOR_SAVE' && (d.recordId || window.__sentraEditingArchiveId)) {
                const editId = d.recordId || window.__sentraEditingArchiveId;
                window.__sentraEditingArchiveId = null;
                if (typeof appState !== 'undefined' && Array.isArray(appState.archives)) {
                    // Hapus duplikat yang mungkin baru saja ditambahkan di indeks 0 oleh listener sebelumnya, lalu perbarui record asli
                    const idxOrig = appState.archives.findIndex(r => r.id === editId);
                    if (idxOrig > 0 && appState.archives[0] && appState.archives[0].id !== editId && String(appState.archives[0].id).startsWith('rec_')) {
                        const newest = appState.archives.shift();
                        const target = appState.archives.find(r => r.id === editId);
                        if (target) {
                            target.nomor = newest.nomor;
                            target.pelapor = newest.pelapor;
                            target.tanggal = newest.tanggal;
                            target.data = newest.data;
                            if (typeof renderDashboardData === 'function') renderDashboardData();
                            if (typeof renderArchiveTables === 'function') renderArchiveTables();
                            setTimeout(function () {
                                if (typeof window.initCetakTwoStepSelector === 'function') {
                                    window.initCetakTwoStepSelector(target.pelapor, target.id);
                                }
                            }, 80);
                            if (typeof showToast === 'function') {
                                showToast('Perubahan berkas arsip berhasil disimpan.');
                            }
                        }
                    }
                }
            }
        });


        // === REVISI SENTRA: SINKRONISASI LAMPIRAN FOTO BUKTI KE LEMBAR F4 BARU DI EDITOR ===
        window.syncEvidencePhotosToEditorFrame = function () {
            const fr = document.getElementById('psppEditorFrame');
            if (!fr || !fr.contentWindow) return;
            const cb = document.getElementById('b1_attach_images_pdf');
            const imgs = (typeof appState !== 'undefined' && Array.isArray(appState.evidenceImages))
                ? appState.evidenceImages
                : [];
            // Jika checkbox ada dan tidak dicentang, tetap tampilkan otomatis begitu ada foto
            // kecuali pengguna sengaja mematikan checkbox setelah sebelumnya aktif.
            const show = cb ? (cb.checked || imgs.length > 0 && cb.dataset.userUnchecked !== '1') : (imgs.length > 0);
            try {
                fr.contentWindow.postMessage({
                    type: 'SENTRA_EDITOR_SET_EVIDENCE',
                    images: show ? imgs : []
                }, '*');
            } catch (e) {}
        };

        (function () {
            if (typeof toggleAttachedImagesOnSheet === 'function') {
                const _origToggle = toggleAttachedImagesOnSheet;
                toggleAttachedImagesOnSheet = function () {
                    const cb = document.getElementById('b1_attach_images_pdf');
                    if (cb && !cb.checked && appState.evidenceImages.length > 0) {
                        cb.dataset.userUnchecked = '1';
                    } else if (cb && cb.checked) {
                        cb.dataset.userUnchecked = '0';
                    }
                    _origToggle();
                    window.syncEvidencePhotosToEditorFrame();
                };
            }
            if (typeof syncEvidenceImagesToFields === 'function') {
                const _origSync = syncEvidenceImagesToFields;
                syncEvidenceImagesToFields = function () {
                    const cb = document.getElementById('b1_attach_images_pdf');
                    if (cb && appState.evidenceImages.length > 0 && cb.dataset.userUnchecked !== '1') {
                        cb.checked = true;
                    }
                    _origSync();
                    window.syncEvidencePhotosToEditorFrame();
                };
            }
            const _origResetEd = window.__sentraResetActiveEditor;
            window.__sentraResetActiveEditor = function () {
                if (typeof appState !== 'undefined' && Array.isArray(appState.evidenceImages)) {
                    appState.evidenceImages = [];
                    if (typeof renderEvidenceImageThumbnails === 'function') renderEvidenceImageThumbnails();
                }
                const fileIn = document.getElementById('b1_evidence_images_input');
                if (fileIn) fileIn.value = '';
                const cb = document.getElementById('b1_attach_images_pdf');
                if (cb) { cb.checked = false; cb.dataset.userUnchecked = '0'; }
                if (typeof _origResetEd === 'function') _origResetEd();
                window.syncEvidencePhotosToEditorFrame();
            };
        })();


        // === REVISI SENTRA: PENGATURAN FOTO LATAR LOGIN (TANPA SLIDE OTOMATIS + EDITOR FOTO) ===
        window.__sentraLoginBgPhotos = window.__sentraLoginBgPhotos || [];
        window.__sentraActiveLoginBgId = window.__sentraActiveLoginBgId || null;

        window.applyStaticLoginBackground = function (dataUrl) {
            const layer = document.getElementById('loginSlideLayer');
            if (!layer || !dataUrl) return;
            // Hentikan timer slide otomatis bila ada
            if (window.__sentraLoginBgTimer) {
                clearInterval(window.__sentraLoginBgTimer);
                window.__sentraLoginBgTimer = null;
            }
            layer.innerHTML = `<img src="${dataUrl}" alt="Foto Latar Halaman Login" class="aktif" style="opacity:1;transform:scale(1);transition:none;" />`;
        };

        window.initLoginBgEditorSection = function () {
            const fileInput = document.getElementById('settingLoginBgFiles');
            if (!fileInput) return;
            const card = fileInput.closest('.bg-white');
            if (!card) return;

            // 1. Hilangkan teks "(Slide Otomatis)" pada judul & deskripsi bagian 4
            const h3 = card.querySelector('h3');
            if (h3) h3.textContent = '4. Foto Latar Halaman Login';
            const descP = card.querySelector('p');
            if (descP) {
                descP.textContent = 'Pilih foto latar halaman login (tampil statis tanpa slide otomatis). Anda dapat mengatur zoom, posisi, rotasi, dan pencahayaan foto sebelum ditambahkan.';
            }

            // 2. Pastikan input memilih 1 foto agar bisa diedit rapi sebelum ditambahkan
            fileInput.removeAttribute('multiple');

            // 3. Sembunyikan tombol lama "Tambah Foto" yang langsung upload tanpa edit, ganti dengan alur edit
            const oldAddBtn = card.querySelector('button[onclick*="handleLoginBackgroundUpload"]');
            if (oldAddBtn) oldAddBtn.style.display = 'none';

            // 4. Sisipkan panel Editor Foto Latar (tersembunyi sampai pengguna memilih file foto)
            if (!document.getElementById('loginBgEditorBox')) {
                const editorBox = document.createElement('div');
                editorBox.id = 'loginBgEditorBox';
                editorBox.className = 'hidden mt-4 p-4 rounded border border-slate-300 bg-slate-50 space-y-4';
                editorBox.innerHTML = `
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                        <div>
                            <div class="text-xs font-bold text-slate-900">Edit Foto Sebelum Ditambahkan</div>
                            <div class="text-[11px] text-slate-500">Atur posisi dan pencahayaan foto. Area gelap bawah menunjukkan perkiraan posisi panel login.</div>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" id="btnLoginBgRotate" class="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold">Putar 90°</button>
                            <button type="button" id="btnLoginBgResetEdit" class="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold">Reset</button>
                            <button type="button" id="btnLoginBgCancelEdit" class="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold">Batal</button>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                        <div class="lg:col-span-7">
                            <div class="relative w-full rounded border border-slate-300 overflow-hidden bg-slate-900" style="aspect-ratio: 16 / 9;">
                                <canvas id="loginBgEditCanvas" width="1280" height="720" class="w-full h-full block"></canvas>
                                <!-- Panduan posisi panel login bawah agar pengguna tahu bagian foto yang terlihat -->
                                <div class="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-slate-950/35 border-t border-dashed border-white/50 flex items-end justify-between px-4 pb-2 text-[10px] text-white/80 font-semibold">
                                    <span>Area Panel Sambutan</span>
                                    <span>Area Kartu Login</span>
                                </div>
                            </div>
                        </div>

                        <div class="lg:col-span-5 space-y-3 bg-white p-3.5 rounded border border-slate-200">
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Zoom / Perbesaran</span>
                                    <span id="valBgZoom">100%</span>
                                </div>
                                <input type="range" id="rngBgZoom" min="100" max="220" value="100" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Geser Kiri – Kanan</span>
                                    <span id="valBgOffsetX">0%</span>
                                </div>
                                <input type="range" id="rngBgOffsetX" min="-50" max="50" value="0" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Geser Atas – Bawah</span>
                                    <span id="valBgOffsetY">0%</span>
                                </div>
                                <input type="range" id="rngBgOffsetY" min="-50" max="50" value="0" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Kecerahan</span>
                                    <span id="valBgBright">100%</span>
                                </div>
                                <input type="range" id="rngBgBright" min="60" max="140" value="100" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Kontras</span>
                                    <span id="valBgContrast">100%</span>
                                </div>
                                <input type="range" id="rngBgContrast" min="70" max="140" value="100" class="w-full accent-red-700 cursor-pointer">
                            </div>

                            <div class="pt-2 border-t border-slate-200">
                                <button type="button" id="btnLoginBgApplyAdd" class="w-full py-2 px-4 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-xs font-bold transition">
                                    Terapkan &amp; Tambahkan Foto
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                const listEl = document.getElementById('loginBgSettingsList');
                if (listEl && listEl.parentNode) {
                    listEl.parentNode.insertBefore(editorBox, listEl);
                } else {
                    card.appendChild(editorBox);
                }

                // State editor sementara
                const editState = { img: null, name: 'foto-latar.jpg', zoom: 100, ox: 0, oy: 0, bright: 100, contrast: 100, rot: 0 };

                function drawEditedPreview() {
                    const canvas = document.getElementById('loginBgEditCanvas');
                    if (!canvas || !editState.img) return;
                    const ctx = canvas.getContext('2d');
                    const cw = canvas.width;
                    const ch = canvas.height;
                    ctx.save();
                    ctx.clearRect(0, 0, cw, ch);
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(0, 0, cw, ch);
                    ctx.filter = `brightness(${editState.bright}%) contrast(${editState.contrast}%)`;

                    const rad = (editState.rot * Math.PI) / 180;
                    const swapped = (editState.rot % 180) !== 0;
                    const iw = swapped ? editState.img.height : editState.img.width;
                    const ih = swapped ? editState.img.width : editState.img.height;
                    const baseScale = Math.max(cw / iw, ch / ih);
                    const scale = baseScale * (editState.zoom / 100);

                    const dx = (editState.ox / 100) * cw;
                    const dy = (editState.oy / 100) * ch;

                    ctx.translate(cw / 2 + dx, ch / 2 + dy);
                    ctx.rotate(rad);
                    ctx.drawImage(
                        editState.img,
                        -(editState.img.width * scale) / 2,
                        -(editState.img.height * scale) / 2,
                        editState.img.width * scale,
                        editState.img.height * scale
                    );
                    ctx.restore();
                }

                function syncLabelsAndDraw() {
                    document.getElementById('valBgZoom').textContent = editState.zoom + '%';
                    document.getElementById('valBgOffsetX').textContent = editState.ox + '%';
                    document.getElementById('valBgOffsetY').textContent = editState.oy + '%';
                    document.getElementById('valBgBright').textContent = editState.bright + '%';
                    document.getElementById('valBgContrast').textContent = editState.contrast + '%';
                    drawEditedPreview();
                }

                function resetSliders() {
                    editState.zoom = 100; editState.ox = 0; editState.oy = 0;
                    editState.bright = 100; editState.contrast = 100; editState.rot = 0;
                    document.getElementById('rngBgZoom').value = 100;
                    document.getElementById('rngBgOffsetX').value = 0;
                    document.getElementById('rngBgOffsetY').value = 0;
                    document.getElementById('rngBgBright').value = 100;
                    document.getElementById('rngBgContrast').value = 100;
                    syncLabelsAndDraw();
                }

                document.getElementById('rngBgZoom').addEventListener('input', function () { editState.zoom = Number(this.value); syncLabelsAndDraw(); });
                document.getElementById('rngBgOffsetX').addEventListener('input', function () { editState.ox = Number(this.value); syncLabelsAndDraw(); });
                document.getElementById('rngBgOffsetY').addEventListener('input', function () { editState.oy = Number(this.value); syncLabelsAndDraw(); });
                document.getElementById('rngBgBright').addEventListener('input', function () { editState.bright = Number(this.value); syncLabelsAndDraw(); });
                document.getElementById('rngBgContrast').addEventListener('input', function () { editState.contrast = Number(this.value); syncLabelsAndDraw(); });

                document.getElementById('btnLoginBgRotate').addEventListener('click', function () {
                    editState.rot = (editState.rot + 90) % 360;
                    syncLabelsAndDraw();
                });
                document.getElementById('btnLoginBgResetEdit').addEventListener('click', resetSliders);
                document.getElementById('btnLoginBgCancelEdit').addEventListener('click', function () {
                    editorBox.classList.add('hidden');
                    fileInput.value = '';
                    editState.img = null;
                });

                document.getElementById('btnLoginBgApplyAdd').addEventListener('click', async function () {
                    const canvas = document.getElementById('loginBgEditCanvas');
                    if (!canvas || !editState.img) return;
                    const btn = this;
                    btn.disabled = true;
                    btn.textContent = 'Menyimpan...';
                    try {
                        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.88));
                        const fname = (editState.name || 'foto-latar.jpg').replace(/.[^.]+$/, '') + '.jpg';
                        const file = new File([blob], fname, { type: 'image/jpeg' });
                        const api = window.sentraApi;
                        if (api && typeof api.uploadLoginBackgrounds === 'function') {
                            await api.uploadLoginBackgrounds([file]);
                        } else {
                            // fallback lokal
                            const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
                            const id = 'bg_' + Date.now();
                            window.__sentraLoginBgPhotos.unshift({ id: id, name: editState.name, url: dataUrl });
                            window.__sentraActiveLoginBgId = id;
                            window.applyStaticLoginBackground(dataUrl);
                        }
                        editorBox.classList.add('hidden');
                        fileInput.value = '';
                        editState.img = null;
                        if (typeof window.renderLoginBackgroundSettings === 'function') await window.renderLoginBackgroundSettings();
                        if (typeof window.initLoginBackgroundSlideshow === 'function') await window.initLoginBackgroundSlideshow();
                        if (typeof window.renderStaticLoginBgList === 'function') window.renderStaticLoginBgList();
                        if (typeof showToast === 'function') showToast('Foto latar berhasil ditambahkan ke halaman login.');
                    } catch (err) {
                        if (typeof showToast === 'function') showToast('Gagal menambah foto: ' + (err && err.message ? err.message : err));
                    } finally {
                        btn.disabled = false;
                        btn.textContent = 'Terapkan & Tambahkan Foto';
                    }
                });

                fileInput.addEventListener('change', function (ev) {
                    const file = ev.target.files && ev.target.files[0];
                    if (!file) return;
                    editState.name = file.name || 'foto-latar.jpg';
                    const reader = new FileReader();
                    reader.onload = function (e) {
                        const img = new Image();
                        img.onload = function () {
                            editState.img = img;
                            editorBox.classList.remove('hidden');
                            resetSliders();
                        };
                        img.src = e.target.result;
                    };
                    reader.readAsDataURL(file);
                });
            }

            // Seed foto bawaan dari halaman login bila daftar masih kosong
            if (window.__sentraLoginBgPhotos.length === 0) {
                const existingImg = document.querySelector('#loginSlideLayer img');
                if (existingImg && existingImg.src) {
                    window.__sentraLoginBgPhotos.push({
                        id: 'bg_default',
                        name: 'Foto Latar Bawaan',
                        url: existingImg.src
                    });
                    window.__sentraActiveLoginBgId = 'bg_default';
                }
            }
            window.renderStaticLoginBgList();
        };

        window.renderStaticLoginBgList = async function () {
            const listEl = document.getElementById('loginBgSettingsList');
            const countEl = document.getElementById('loginBgCount');
            let photos = window.__sentraLoginBgPhotos || [];
            // If bridge has real photos loaded, prefer them
            const api = window.sentraApi;
            if (api && typeof api.listLoginBackgrounds === 'function') {
                try {
                    const remote = await api.listLoginBackgrounds();
                    if (Array.isArray(remote) && remote.length > 0) { photos = remote; window.__sentraLoginBgPhotos = remote; }
                } catch {}
            }
            if (countEl) countEl.textContent = photos.length + ' foto tersimpan';
            if (!listEl) return;

            if (photos.length === 0) {
                listEl.innerHTML = '<div class="col-span-full text-xs text-slate-400 py-3">Belum ada foto latar. Pilih file foto di atas untuk mengedit dan menambahkannya.</div>';
                return;
            }

            listEl.innerHTML = photos.map(function (p) {
                const aktif = p.id === window.__sentraActiveLoginBgId;
                return `
                    <div class="rounded border ${aktif ? 'border-sentra-red ring-1 ring-sentra-red' : 'border-slate-200'} bg-white overflow-hidden flex flex-col">
                        <div class="relative bg-slate-900" style="aspect-ratio:16/9;">
                            <img src="${p.url}" alt="${escapeHtmlText(p.name)}" class="w-full h-full object-cover" />
                            ${aktif ? '<span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-sentra-red text-white text-[10px] font-bold">Aktif</span>' : ''}
                        </div>
                        <div class="p-2 flex items-center justify-between gap-1.5">
                            <button type="button" onclick="selectStaticLoginBg('${escapeJsAttr(p.id)}')" class="flex-1 py-1 px-2 rounded ${aktif ? 'bg-slate-100 text-slate-600' : 'bg-slate-800 hover:bg-slate-900 text-white'} text-[10px] font-semibold">
                                ${aktif ? 'Sedang Dipakai' : 'Jadikan Latar'}
                            </button>
                            <button type="button" onclick="deleteStaticLoginBg('${escapeJsAttr(p.id)}')" class="py-1 px-2 rounded border border-red-200 hover:bg-red-50 text-red-600 text-[10px] font-semibold" title="Hapus foto">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        };

        window.selectStaticLoginBg = async function (id) {
            const found = (window.__sentraLoginBgPhotos || []).find(p => p.id === id);
            if (!found) return;
            window.__sentraActiveLoginBgId = found.id;
            window.applyStaticLoginBackground(found.url);
            // Reorder on server: simplest - just apply visually; server slideshow uses stored order. Keep active by re-upload not needed.
            try { localStorage.setItem('sentra_active_login_bg', id); } catch {}
            if (typeof window.renderStaticLoginBgList === 'function') await window.renderStaticLoginBgList();
            if (typeof showToast === 'function') showToast('Foto latar halaman login diperbarui.');
        };

        window.deleteStaticLoginBg = async function (id) {
            if (!confirm('Hapus foto latar ini?')) return;
            const api = window.sentraApi;
            try {
                if (api && typeof api.deleteLoginBackground === 'function') await api.deleteLoginBackground(id);
            } catch (err) { console.warn(err); }
            window.__sentraLoginBgPhotos = (window.__sentraLoginBgPhotos || []).filter(p => p.id !== id);
            if (window.__sentraActiveLoginBgId === id) {
                const first = window.__sentraLoginBgPhotos[0];
                window.__sentraActiveLoginBgId = first ? first.id : null;
            }
            if (typeof window.renderLoginBackgroundSettings === 'function') await window.renderLoginBackgroundSettings();
            if (typeof window.initLoginBackgroundSlideshow === 'function') await window.initLoginBackgroundSlideshow();
            if (typeof window.renderStaticLoginBgList === 'function') await window.renderStaticLoginBgList();
            if (typeof showToast === 'function') showToast('Foto latar dihapus.');
        };

        (function () {
            if (typeof switchMenu === 'function') {
                const _origSwitchBg = switchMenu;
                switchMenu = function (menu) {
                    _origSwitchBg(menu);
                    if (menu === 'pengaturan') {
                        setTimeout(function () { window.initLoginBgEditorSection(); }, 40);
                    }
                };
            }
            window.addEventListener('DOMContentLoaded', function () {
                setTimeout(function () { window.initLoginBgEditorSection(); }, 150);
            });
        })();


        // === REVISI SENTRA: UNDUH SEMUA DOKUMEN (F4) & TATAAN SIMPEL CETAK + ARSIP ===
        window.buildSingleRecordF4Html = function (rec) {
            if (!rec) return '';
            if (rec.data && rec.data.directSheetHTML) {
                return `<div class="bulk-doc-block">${rec.data.directSheetHTML}</div>`;
            }
            if (typeof generateOfficialDocumentHTML === 'function') {
                return `<div class="bulk-doc-block">${generateOfficialDocumentHTML(rec.model, rec.data || {})}</div>`;
            }
            return `<div class="bulk-doc-block" style="padding:20mm;"><h3>${escapeHtmlText(rec.model || 'Dokumen')}</h3><p>Pelapor/Pemohon: ${escapeHtmlText(rec.pelapor || '-')}</p><p>Nomor: ${escapeHtmlText(rec.nomor || '-')}</p></div>`;
        };

        window.downloadBulkDocumentsF4 = function (records, judul) {
            const list = Array.isArray(records) ? records.filter(Boolean) : [];
            if (list.length === 0) {
                if (typeof showToast === 'function') showToast('Belum ada dokumen untuk diunduh.');
                return;
            }

            const combinedBody = list.map(function (rec) {
                return window.buildSingleRecordF4Html(rec);
            }).join('\n');

            // Buat jendela cetak bersih F4 (215mm x 330mm) yang langsung siap Simpan ke PDF / Cetak semua sekaligus
            const printWin = window.open('', '_blank');
            const docHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtmlText(judul || 'Semua Dokumen SENTRA (F4)')}</title>
  <style>
    @page { size: 215mm 330mm; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 12px; background: #e2e8f0; font-family: Arial, Helvetica, sans-serif; color: #000; }
    .bulk-toolbar {
      position: sticky; top: 0; z-index: 20;
      background: #0f172a; color: #fff; padding: 10px 16px; margin: -12px -12px 16px;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      font-size: 13px;
    }
    .bulk-toolbar button {
      background: #9c1c22; color: #fff; border: 0; border-radius: 5px;
      padding: 7px 14px; font-weight: 700; cursor: pointer; font-size: 12px;
    }
    .bulk-doc-block {
      margin: 0 auto 18px;
      max-width: 215mm;
      background: #ffffff;
      box-shadow: 0 2px 10px rgba(0,0,0,0.14);
      page-break-after: always;
      break-after: page;
    }
    .bulk-doc-block:last-child { page-break-after: auto; break-after: auto; }
    .f4-sheet, .a4-page {
      width: 215mm !important;
      max-width: 215mm !important;
      min-height: 330mm !important;
      height: auto !important;
      margin: 0 auto !important;
      background: #fff !important;
      box-shadow: none !important;
      border: none !important;
    }
    .a4-inner { padding: 15mm 18mm 15mm 20mm !important; }
    .hl { background: transparent !important; color: #000 !important; padding: 0 !important; }
    .no-print, .f4-sheet-badge { display: none !important; }
    @media print {
      body { background: #fff; padding: 0; }
      .bulk-toolbar { display: none !important; }
      .bulk-doc-block { margin: 0; box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="bulk-toolbar">
    <span><strong>${escapeHtmlText(judul || 'Unduh Seluruh Arsip')}</strong> — ${list.length} berkas siap cetak / simpan PDF (F4)</span>
    <button type="button" onclick="window.print()">Cetak / Simpan Semua ke PDF (F4)</button>
  </div>
  ${combinedBody}
  <script>setTimeout(function () { window.print(); }, 350);<\/script>
</body>
</html>`;

            if (printWin) {
                printWin.document.open();
                printWin.document.write(docHtml);
                printWin.document.close();
                if (typeof showToast === 'function') {
                    showToast(`Menyiapkan ${list.length} dokumen untuk diunduh/dicetak sekaligus (F4).`);
                }
            } else {
                // Fallback jika popup diblokir: unduh sebagai file HTML siap cetak F4
                const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = (judul || 'Semua_Dokumen_SENTRA_F4').replace(/[^a-zA-Z0-9_-]+/g, '_') + '.html';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                if (typeof showToast === 'function') {
                    showToast(`${list.length} dokumen digabung & diunduh siap cetak F4.`);
                }
            }
        };

        // Perbarui tampilan Cetak Laporan agar simpel, bersih, dan punya opsi Unduh Seluruh Arsip
        window.initCetakTwoStepSelector = function (preselectName, preselectDocId) {
            const viewCetak = document.getElementById('view-cetak');
            if (!viewCetak) return;

            let card = document.getElementById('cetakTwoStepCard');
            if (!card) {
                card = document.createElement('div');
                card.id = 'cetakTwoStepCard';
                card.className = 'no-print bg-white p-5 rounded-md border border-slate-300 space-y-4';
                viewCetak.insertBefore(card, viewCetak.firstChild);
            }

            if (!card.dataset.upgradedClean) {
                card.dataset.upgradedClean = '1';
                card.innerHTML = `
                    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                        <div>
                            <h3 class="text-sm font-bold text-slate-900">Cetak &amp; Unduh Laporan (F4)</h3>
                            <p class="text-xs text-slate-500 mt-0.5">Pilih nama pelapor/pemohon lalu pilih laporan, atau langsung unduh semua dokumen sekaligus.</p>
                        </div>
                        <div class="flex flex-wrap items-center gap-2">
                            <button type="button" id="btnCetakUnduhNamaIni" class="px-3.5 py-2 rounded bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-layer-group"></i> Unduh Berkas Pelapor
                            </button>
                            <button type="button" id="btnCetakUnduhSemuaArsip" class="px-3.5 py-2 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-download"></i> Unduh Seluruh Arsip
                            </button>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        <div class="md:col-span-5">
                            <label for="cetakStep1Nama" class="block text-xs font-bold text-slate-700 mb-1">1. Pilih Nama Pelapor / Pemohon</label>
                            <select id="cetakStep1Nama" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                        <div class="md:col-span-5">
                            <label for="cetakStep2Laporan" class="block text-xs font-bold text-slate-700 mb-1">2. Pilih Laporan yang Akan Dicetak</label>
                            <select id="cetakStep2Laporan" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                        <div class="md:col-span-2">
                            <button type="button" id="btnCetakSatuIni" class="w-full py-2 px-3 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-900 text-xs font-bold transition inline-flex items-center justify-center gap-1.5">
                                <i class="fa-solid fa-print"></i> Cetak Dokumen
                            </button>
                        </div>
                    </div>
                `;

                const selNama = card.querySelector('#cetakStep1Nama');
                const selLap = card.querySelector('#cetakStep2Laporan');
                selNama.addEventListener('change', function () {
                    window.populateCetakStep2Reports(this.value, null);
                });
                selLap.addEventListener('change', function () {
                    window.loadCetakSelectedRecord(this.value);
                });
                card.querySelector('#btnCetakSatuIni').addEventListener('click', function () {
                    const id = selLap.value;
                    const rec = (appState.archives || []).find(r => r.id === id);
                    if (rec) window.downloadBulkDocumentsF4([rec], `${rec.pelapor || 'Dokumen'} - ${rec.model}`);
                });
                card.querySelector('#btnCetakUnduhNamaIni').addEventListener('click', function () {
                    const nama = selNama.value;
                    const docs = (appState.archives || []).filter(r =>
                        (String(r.pelapor || 'Tanpa Nama').trim() || 'Tanpa Nama') === nama
                    );
                    window.downloadBulkDocumentsF4(docs, `Semua Dokumen - ${nama}`);
                });
                card.querySelector('#btnCetakUnduhSemuaArsip').addEventListener('click', function () {
                    window.downloadBulkDocumentsF4(appState.archives || [], 'Semua Dokumen Arsip SENTRA');
                });
            }

            window.populateCetakStep1Names(preselectName, preselectDocId);
        };

        // Tambahkan tombol "Unduh Seluruh Arsip" di header Arsip Dokumen (#view-arsip)
        window.ensureArchiveBulkDownloadButton = function () {
            const heading = document.getElementById('archiveTableHeading');
            if (!heading || !heading.parentElement) return;
            if (document.getElementById('btnArsipUnduhSemua')) return;

            const btnGroup = document.createElement('div');
            btnGroup.className = 'flex flex-wrap items-center gap-2';
            btnGroup.innerHTML = `
                <button type="button" id="btnArsipUnduhKategori" class="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-layer-group"></i> Unduh per Kategori
                </button>
                <button type="button" id="btnArsipUnduhSemua" class="px-3 py-1.5 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-download"></i> Unduh Seluruh Arsip
                </button>
            `;
            heading.parentElement.appendChild(btnGroup);

            btnGroup.querySelector('#btnArsipUnduhKategori').addEventListener('click', function () {
                const cat = appState.activeArchiveTab || 'pelanggaran';
                const docs = (appState.archives || []).filter(r => r.category === cat);
                const label = cat === 'sengketa' ? 'Arsip Penyelesaian Sengketa' : 'Arsip Penanganan Pelanggaran';
                window.downloadBulkDocumentsF4(docs, label);
            });
            btnGroup.querySelector('#btnArsipUnduhSemua').addEventListener('click', function () {
                window.downloadBulkDocumentsF4(appState.archives || [], 'Semua Dokumen Arsip SENTRA');
            });
        };

        (function () {
            if (typeof switchMenu === 'function') {
                const _origSwBulk = switchMenu;
                switchMenu = function (menu) {
                    _origSwBulk(menu);
                    if (menu === 'arsip') {
                        setTimeout(function () { window.ensureArchiveBulkDownloadButton(); }, 40);
                    }
                };
            }
            window.addEventListener('DOMContentLoaded', function () {
                setTimeout(function () { window.ensureArchiveBulkDownloadButton(); }, 180);
            });
        })();


        // === REVISI SENTRA: PENYELARASAN ALUR PENUH (LOGIN -> DASHBOARD -> INPUT -> CETAK -> ARSIP -> LOGOUT) ===
        (function () {
            // 1. Hubungkan tombol atas "Simpan ke Arsip & Buka Cetak" ke editor F4 aktif
            const _origSaveArchive = window.saveDirectWorkspaceSheetToArchive || (typeof saveDirectWorkspaceSheetToArchive === 'function' ? saveDirectWorkspaceSheetToArchive : null);
            window.saveDirectWorkspaceSheetToArchive = function (options) {
                const edFrame = document.getElementById('psppEditorFrame');
                const wsGrid = document.getElementById('laporanWorkspaceGrid');
                if (edFrame && wsGrid && wsGrid.classList.contains('pspp-full-mode') && !options?.fromIframe) {
                    try {
                        edFrame.contentWindow.postMessage({ type: 'SENTRA_EDITOR_TRIGGER_SAVE' }, '*');
                        return;
                    } catch (e) {}
                }
                if (typeof _origSaveArchive === 'function') {
                    return _origSaveArchive(options);
                }
            };

            // 2. Pastikan confirmLogout membersihkan state sesi & menjaga foto latar login aktif
            if (typeof confirmLogout === 'function') {
                const _origLogout = confirmLogout;
                confirmLogout = function () {
                    window.__sentraEditingArchiveId = null;
                    if (typeof window.closeArchivePreview === 'function') window.closeArchivePreview();
                    _origLogout();
                    // Pastikan foto latar aktif tetap tampil di halaman login
                    const activeBg = (window.__sentraLoginBgPhotos || []).find(p => p.id === window.__sentraActiveLoginBgId);
                    if (activeBg && typeof window.applyStaticLoginBackground === 'function') {
                        window.applyStaticLoginBackground(activeBg.url);
                    }
                    window.scrollTo({ top: 0, behavior: 'instant' });
                };
            }
        })();


        // === REVISI SENTRA: PILIHAN KATEGORI DI CETAK LAPORAN + CSS F4 IDENTIK ===
        window.__SENTRA_SHARED_F4_CSS__ = "\n/* === GAYA DOKUMEN F4 TERPADU (CETAK LAPORAN, ARSIP LIHAT, & UNDUH MASSAL) === */\n#a4DocumentCanvas .a4-page,\n#archivePreviewSheet .a4-page,\n.bulk-doc-block .a4-page {\n  width: 215mm !important;\n  max-width: 100% !important;\n  min-height: 330mm !important;\n  height: auto !important;\n  background: #ffffff !important;\n  color: #000000 !important;\n  border: 1px solid #cbd5e1;\n  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.14);\n  margin: 0 auto 18px !important;\n  position: relative;\n  box-sizing: border-box !important;\n  overflow-x: hidden !important;\n  font-family: \"Bookman Old Style\", \"URW Bookman\", Georgia, \"Times New Roman\", serif;\n  page-break-after: always;\n  break-after: page;\n}\n#a4DocumentCanvas .a4-page.model-b-page,\n#archivePreviewSheet .a4-page.model-b-page,\n.bulk-doc-block .a4-page.model-b-page {\n  font-family: Arial, Helvetica, sans-serif !important;\n}\n#a4DocumentCanvas .a4-page.landscape,\n#archivePreviewSheet .a4-page.landscape,\n.bulk-doc-block .a4-page.landscape {\n  width: 330mm !important;\n  max-width: 100% !important;\n  min-height: 215mm !important;\n}\n#a4DocumentCanvas .a4-inner,\n#archivePreviewSheet .a4-inner,\n.bulk-doc-block .a4-inner {\n  width: 100% !important;\n  height: auto !important;\n  min-height: 100% !important;\n  padding: 15mm 18mm 15mm 20mm !important;\n  font-size: 11.5pt !important;\n  line-height: 1.38 !important;\n  color: #000000 !important;\n  box-sizing: border-box !important;\n  word-break: break-word;\n  overflow-wrap: anywhere;\n}\n#a4DocumentCanvas .a4-page.landscape .a4-inner,\n#archivePreviewSheet .a4-page.landscape .a4-inner,\n.bulk-doc-block .a4-page.landscape .a4-inner {\n  padding: 12mm 14mm 12mm 14mm !important;\n  font-size: 10pt !important;\n}\n\n/* Kop & judul Model B dan PSPP */\n.b-top-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px; }\n.b-kop-img, .doc-kop img { width: 58mm !important; max-width: 210px !important; min-width: 130px !important; height: auto !important; object-fit: contain !important; display: block !important; }\n.doc-kop { margin-bottom: 10px; }\n.b-model-box { border: 2px solid #000000; padding: 4px 14px; font-weight: 700; font-size: 11pt; white-space: nowrap; flex-shrink: 0; }\n.b-title { text-align: center; font-weight: 700; text-decoration: underline; margin-bottom: 3px; font-size: 12pt; }\n.b-nomor { text-align: center; margin-bottom: 14px; }\n.b-sec-row { display: flex; gap: 10px; margin-top: 8px; margin-bottom: 3px; }\n.b-sec-num { width: 24px; flex-shrink: 0; }\n.b-kv-list { padding-left: 26px; margin-bottom: 5px; }\n.b-kv { display: flex; align-items: flex-start; margin-bottom: 2px; line-height: 1.35; }\n.b-kv-sub { width: 20px; flex-shrink: 0; }\n.b-kv-label { width: 32%; flex-shrink: 0; }\n.b-kv-colon { width: 12px; flex-shrink: 0; }\n.b-kv-val { flex: 1; min-width: 0; word-break: break-word; overflow-wrap: anywhere; }\n.b-uraian-box { min-height: 110px; padding: 4px 0; text-align: justify; line-height: 1.55; white-space: pre-line; word-break: break-word; overflow-wrap: anywhere; }\n.b-materai-box { width: 78px; height: 40px; border: 1.2px solid #000; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 700; font-size: 9.5pt; margin: 10px auto; line-height: 1.15; }\n.b-ket { margin-top: 14px; font-size: 10.5pt; line-height: 1.35; }\n.b-ket-row { display: flex; gap: 10px; }\n.b-ket-star { width: 24px; flex-shrink: 0; }\n\n/* Komponen PSPP */\n.doc-center { text-align: center; }\n.doc-justify { text-align: justify; }\n.doc-underline { text-decoration: underline; }\n.doc-kv-row { display: flex; align-items: flex-start; margin-bottom: 2px; line-height: 1.35; }\n.doc-kv-label { width: 32%; flex-shrink: 0; }\n.doc-kv-colon { width: 12px; flex-shrink: 0; }\n.doc-kv-val { flex: 1; min-width: 0; word-break: break-word; overflow-wrap: anywhere; }\n.doc-table, .box-table { width: 100%; border-collapse: collapse; table-layout: fixed; margin: 8px 0 10px; font-size: 10pt; line-height: 1.28; }\n.doc-table th, .doc-table td, .box-table th, .box-table td { border: 0.85px solid #000000; padding: 4px 6px; vertical-align: top; word-break: break-word; overflow-wrap: anywhere; }\n.doc-table thead th { background-color: #b6dde8; text-align: center; font-weight: 700; }\n.doc-table td.c { text-align: center; }\n.doc-table td.l { text-align: left; }\n.doc-sig-grid { display: flex !important; justify-content: space-around !important; align-items: flex-start !important; gap: 24px; width: 100%; margin-top: 20px; }\n.doc-sig-box { flex: 1; max-width: 46%; display: flex; flex-direction: column; align-items: center; text-align: center; }\n.doc-sig-box > div { text-align: center; width: 100%; }\n.doc-meterai { width: 72px; height: 42px; border: 1px solid #000; margin: 10px auto; }\n.pspp1-roman-row { display: flex; gap: 12px; margin-bottom: 2px; line-height: 1.4; }\n.pspp1-roman-num { width: 34px; flex-shrink: 0; }\n.hl { background: transparent !important; color: #000000 !important; padding: 0 !important; margin: 0 !important; white-space: pre-line; }\n\n/* Lembaran Lampiran Foto Bukti F4 (maks 2 foto atas-bawah, judul rata tengah) */\n.evidence-f4-page .a4-inner { display: flex !important; flex-direction: column !important; }\n.evidence-sheet-title { font-family: Arial, Helvetica, sans-serif; font-weight: 700; font-size: 11.5pt; text-transform: uppercase; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 1.5px solid #000; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 2px; }\n.evidence-sheet-sub { font-weight: 400; font-size: 9.5pt; text-transform: none; color: #334155; }\n.evidence-stack { display: flex; flex-direction: column; gap: 14px; flex: 1; }\n.evidence-slot { border: 1px solid #1e293b; padding: 8px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; background: #fff; break-inside: avoid; }\n.evidence-img-wrap { width: 100%; height: 122mm; display: flex; align-items: center; justify-content: center; overflow: hidden; }\n.evidence-img-wrap img { width: 100%; height: 100%; object-fit: contain; display: block; }\n.evidence-caption { font-family: Arial, Helvetica, sans-serif; font-size: 10pt; font-weight: 600; color: #000; text-align: center; margin-top: 6px; }\n";
        window.__sentraCetakCategory = window.__sentraCetakCategory || 'pelanggaran';

        window.downloadBulkDocumentsF4 = function (records, judul) {
            const list = Array.isArray(records) ? records.filter(Boolean) : [];
            if (list.length === 0) {
                if (typeof showToast === 'function') showToast('Belum ada dokumen pada pilihan ini.');
                return;
            }

            const combinedBody = list.map(function (rec) {
                return window.buildSingleRecordF4Html(rec);
            }).join('\n');

            const printWin = window.open('', '_blank');
            const docHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtmlText(judul || 'Dokumen SENTRA (F4)')}</title>
  <style>
    @page { size: 215mm 330mm; margin: 0; }
    @page f4-landscape { size: 330mm 215mm; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 12px; background: #e2e8f0; font-family: Arial, Helvetica, sans-serif; color: #000; }
    .bulk-toolbar {
      position: sticky; top: 0; z-index: 20;
      background: #0f172a; color: #fff; padding: 10px 16px; margin: -12px -12px 16px;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      font-size: 13px;
    }
    .bulk-toolbar button {
      background: #9c1c22; color: #fff; border: 0; border-radius: 5px;
      padding: 7px 14px; font-weight: 700; cursor: pointer; font-size: 12px;
    }
    .bulk-doc-block { margin: 0 auto 18px; page-break-after: always; break-after: page; }
    .bulk-doc-block:last-child { page-break-after: auto; break-after: auto; }
    .f4-sheet {
      width: 215mm !important; min-height: 330mm !important; height: auto !important;
      margin: 0 auto !important; padding: 15mm 18mm 15mm 20mm !important;
      background: #fff !important; color: #000 !important;
    }
    .no-print, .f4-sheet-badge { display: none !important; }
    ${window.__SENTRA_SHARED_F4_CSS__}
    @media print {
      body { background: #fff; padding: 0; }
      .bulk-toolbar { display: none !important; }
      .bulk-doc-block { margin: 0; }
      .bulk-doc-block .a4-page { border: none !important; box-shadow: none !important; margin: 0 !important; }
      .bulk-doc-block .a4-page.landscape { page: f4-landscape; }
    }
  </style>
</head>
<body>
  <div class="bulk-toolbar">
    <span><strong>${escapeHtmlText(judul || 'Dokumen SENTRA')}</strong> — ${list.length} berkas (Format Kertas F4)</span>
    <button type="button" onclick="window.print()">Cetak / Simpan PDF (F4)</button>
  </div>
  ${combinedBody}
  <script>setTimeout(function () { window.print(); }, 350);<\/script>
</body>
</html>`;

            if (printWin) {
                printWin.document.open();
                printWin.document.write(docHtml);
                printWin.document.close();
            } else {
                const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = (judul || 'Dokumen_SENTRA_F4').replace(/[^a-zA-Z0-9_-]+/g, '_') + '.html';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            }
        };

        window.setCetakCategoryTab = function (cat, preselectName, preselectDocId) {
            window.__sentraCetakCategory = (cat === 'sengketa') ? 'sengketa' : 'pelanggaran';
            appState.activePrintCategory = window.__sentraCetakCategory;

            const btnP = document.getElementById('cetakTabPelanggaran');
            const btnS = document.getElementById('cetakTabSengketa');
            if (btnP && btnS) {
                if (window.__sentraCetakCategory === 'pelanggaran') {
                    btnP.className = 'p-3 rounded border-2 border-sentra-red bg-red-50/50 text-left transition flex items-center justify-between';
                    btnS.className = 'p-3 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between';
                } else {
                    btnS.className = 'p-3 rounded border-2 border-sentra-gold bg-amber-50/50 text-left transition flex items-center justify-between';
                    btnP.className = 'p-3 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between';
                }
            }
            window.populateCetakStep1Names(preselectName, preselectDocId);
        };

        window.populateCetakStep1Names = function (preselectName, preselectDocId) {
            const selNama = document.getElementById('cetakStep1Nama');
            if (!selNama || typeof appState === 'undefined' || !Array.isArray(appState.archives)) return;

            const cat = window.__sentraCetakCategory || 'pelanggaran';
            const inCat = appState.archives.filter(r => r.category === cat);
            const prevNama = preselectName || selNama.value || '';

            const nameMap = new Map();
            inCat.forEach(r => {
                const nm = String(r.pelapor || 'Tanpa Nama').trim() || 'Tanpa Nama';
                nameMap.set(nm, (nameMap.get(nm) || 0) + 1);
            });

            const names = Array.from(nameMap.entries()).sort((a, b) => a[0].localeCompare(b[0], 'id'));
            if (names.length === 0) {
                selNama.innerHTML = '<option value="">-- Belum ada berkas pada kategori ini --</option>';
                window.populateCetakStep2Reports('', null);
                const canvas = document.getElementById('a4DocumentCanvas');
                if (canvas) {
                    canvas.innerHTML = '<div class="bg-white border border-slate-300 rounded p-8 text-center text-sm text-slate-500 max-w-xl w-full">Belum ada dokumen tersimpan pada kategori ini.</div>';
                }
                return;
            }

            selNama.innerHTML = names.map(([nm, cnt]) =>
                `<option value="${escapeHtmlText(nm)}">${escapeHtmlText(nm)} (${cnt} laporan)</option>`
            ).join('');

            if (prevNama && nameMap.has(prevNama)) {
                selNama.value = prevNama;
            } else {
                selNama.value = names[0][0];
            }

            window.populateCetakStep2Reports(selNama.value, preselectDocId);
        };

        window.populateCetakStep2Reports = function (nama, preselectDocId) {
            const selLap = document.getElementById('cetakStep2Laporan');
            if (!selLap || typeof appState === 'undefined' || !Array.isArray(appState.archives)) return;

            const cat = window.__sentraCetakCategory || 'pelanggaran';
            const docs = appState.archives.filter(r =>
                r.category === cat &&
                (String(r.pelapor || 'Tanpa Nama').trim() || 'Tanpa Nama') === nama
            );

            if (docs.length === 0) {
                selLap.innerHTML = '<option value="">-- Tidak ada laporan --</option>';
                return;
            }

            selLap.innerHTML = docs.map(item => {
                const code = item.model === 'B3_1' ? 'Model B.3.1' : (item.model.startsWith('B') ? 'Model ' + item.model : item.model);
                return `<option value="${escapeHtmlText(item.id)}">${escapeHtmlText(code)} — ${escapeHtmlText(item.nomor || '-')}</option>`;
            }).join('');

            if (preselectDocId && docs.some(d => d.id === preselectDocId)) {
                selLap.value = preselectDocId;
            } else {
                selLap.value = docs[0].id;
            }

            window.loadCetakSelectedRecord(selLap.value);
        };

        window.initCetakTwoStepSelector = function (preselectName, preselectDocId) {
            const viewCetak = document.getElementById('view-cetak');
            if (!viewCetak) return;

            // Jika preselectDocId diberikan, otomatis ikuti kategori dokumen tersebut
            if (preselectDocId && typeof appState !== 'undefined' && Array.isArray(appState.archives)) {
                const found = appState.archives.find(r => r.id === preselectDocId);
                if (found && found.category) window.__sentraCetakCategory = found.category;
            }

            let card = document.getElementById('cetakTwoStepCard');
            if (!card) {
                card = document.createElement('div');
                card.id = 'cetakTwoStepCard';
                card.className = 'no-print bg-white p-5 rounded-md border border-slate-300 space-y-4';
                viewCetak.insertBefore(card, viewCetak.firstChild);
            }

            if (!card.dataset.upgradedWithCategory) {
                card.dataset.upgradedWithCategory = '1';
                card.innerHTML = `
                    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                        <div>
                            <h3 class="text-sm font-bold text-slate-900">Cetak &amp; Unduh Laporan (Format F4)</h3>
                            <p class="text-xs text-slate-500 mt-0.5">Pilih kategori layanan, tentukan nama pelapor/pemohon, lalu pilih laporan yang akan dicetak.</p>
                        </div>
                        <div class="flex flex-wrap items-center gap-2">
                            <button type="button" id="btnCetakUnduhNamaIni" class="px-3.5 py-2 rounded bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-layer-group"></i> Unduh Berkas Pelapor
                            </button>
                            <button type="button" id="btnCetakUnduhSemuaArsip" class="px-3.5 py-2 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-download"></i> Unduh per Kategori
                            </button>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <button type="button" id="cetakTabPelanggaran" class="p-3 rounded border-2 border-sentra-red bg-red-50/50 text-left transition flex items-center justify-between">
                            <div>
                                <div class="text-xs font-bold text-slate-900">1. Penanganan Pelanggaran</div>
                                <div class="text-[11px] text-slate-600 mt-0.5">Formulir Model B.1, B.3, B.3.1, B.4</div>
                            </div>
                            <i class="fa-solid fa-file-lines text-sentra-red text-sm"></i>
                        </button>
                        <button type="button" id="cetakTabSengketa" class="p-3 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between">
                            <div>
                                <div class="text-xs font-bold text-slate-900">2. Penyelesaian Sengketa</div>
                                <div class="text-[11px] text-slate-600 mt-0.5">Formulir PSPP 1–7 &amp; 10–27</div>
                            </div>
                            <i class="fa-solid fa-scale-balanced text-amber-700 text-sm"></i>
                        </button>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        <div class="md:col-span-5">
                            <label for="cetakStep1Nama" class="block text-xs font-bold text-slate-700 mb-1">1. Pilih Nama Pelapor / Pemohon</label>
                            <select id="cetakStep1Nama" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                        <div class="md:col-span-5">
                            <label for="cetakStep2Laporan" class="block text-xs font-bold text-slate-700 mb-1">2. Pilih Laporan yang Akan Dicetak</label>
                            <select id="cetakStep2Laporan" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                        <div class="md:col-span-2">
                            <button type="button" id="btnCetakSatuIni" class="w-full py-2 px-3 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-900 text-xs font-bold transition inline-flex items-center justify-center gap-1.5">
                                <i class="fa-solid fa-print"></i> Cetak Dokumen
                            </button>
                        </div>
                    </div>
                `;

                card.querySelector('#cetakTabPelanggaran').addEventListener('click', function () {
                    window.setCetakCategoryTab('pelanggaran');
                });
                card.querySelector('#cetakTabSengketa').addEventListener('click', function () {
                    window.setCetakCategoryTab('sengketa');
                });
                const selNama = card.querySelector('#cetakStep1Nama');
                const selLap = card.querySelector('#cetakStep2Laporan');
                selNama.addEventListener('change', function () {
                    window.populateCetakStep2Reports(this.value, null);
                });
                selLap.addEventListener('change', function () {
                    window.loadCetakSelectedRecord(this.value);
                });
                card.querySelector('#btnCetakSatuIni').addEventListener('click', function () {
                    const id = selLap.value;
                    const rec = (appState.archives || []).find(r => r.id === id);
                    if (rec) window.downloadBulkDocumentsF4([rec], `${rec.pelapor || 'Dokumen'} - ${rec.model}`);
                });
                card.querySelector('#btnCetakUnduhNamaIni').addEventListener('click', function () {
                    const cat = window.__sentraCetakCategory || 'pelanggaran';
                    const nama = selNama.value;
                    const docs = (appState.archives || []).filter(r =>
                        r.category === cat &&
                        (String(r.pelapor || 'Tanpa Nama').trim() || 'Tanpa Nama') === nama
                    );
                    window.downloadBulkDocumentsF4(docs, `Berkas_${nama}`);
                });
                card.querySelector('#btnCetakUnduhSemuaArsip').addEventListener('click', function () {
                    const cat = window.__sentraCetakCategory || 'pelanggaran';
                    const docs = (appState.archives || []).filter(r => r.category === cat);
                    const lbl = cat === 'sengketa' ? 'Penyelesaian_Sengketa' : 'Penanganan_Pelanggaran';
                    window.downloadBulkDocumentsF4(docs, `Dokumen_${lbl}`);
                });
            }

            window.setCetakCategoryTab(window.__sentraCetakCategory || 'pelanggaran', preselectName, preselectDocId);
        };


        window.addEventListener('message', function (ev) {
            const d = ev && ev.data;
            if (d && d.type === 'SENTRA_EDITOR_MANUAL_RESET') {
                ['wadah_nomor', 'wadah_pelapor', 'wadah_tanggal'].forEach((id) => {
                    const el = document.getElementById(id);
                    if (el) el.value = '';
                });
                if (typeof appState !== 'undefined' && Array.isArray(appState.evidenceImages)) {
                    appState.evidenceImages = [];
                    if (typeof renderEvidenceImageThumbnails === 'function') renderEvidenceImageThumbnails();
                }
                const fileIn = document.getElementById('b1_evidence_images_input');
                if (fileIn) fileIn.value = '';
                if (typeof showToast === 'function') showToast('Formulir berhasil direset.');
            }
        });
