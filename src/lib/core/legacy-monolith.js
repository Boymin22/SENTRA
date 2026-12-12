/* =====================================================================
   SENTRA — Logika aplikasi (kode asli, tanpa perubahan perilaku)
   Dimuat dari /sentra/app-core.js setelah React memasang markup.
   Integrasi D1/R2 ada di src/lib/sentra-bridge.ts
   ===================================================================== */

// Blangko PSPP disuntikkan sebagai data murni (lihat
// src/lib/pspp/pspp-templates.ts) supaya markup & CSS aslinya tidak perlu
// di-escape di dalam berkas ini. Data ini diisi SentraApp.tsx dari
// /api/pspp SEBELUM skrip ini dieksekusi.
import { esc, v, showToast } from "./utils.js";
import {
  appState,
  BUILTIN_MODELS,
  KELAS_TOMBOL_HAPUS_BARIS,
  dstAutoState,
  tabelAutoState,
  GRUP_NAMA,
  GRUP_DARI_FIELD,
  GRUP_KEMBAR,
  KEMBAR_DARI_FIELD,
  WADAH_DARI_GRUP,
  LABEL_FIELD_WAJIB_LAPORAN,
  FORM_FLOW_ORDER,
} from "./state.js";
import {
  PSPP_EDITOR_FORMS,
  PSPP_SHEET_KEYS,
  PSPP_SHEET_LABELS,
  PSPP_SHEET_KEY_MAP,
} from "./pspp-data.js";
import {
  isianKosong,
  siapkanIsianUntukKursor,
  cariEditingHost,
  letakkanKursorDiAkhir,
  sisipkanBarisBaruDiIsian,
  pasangKursorDiIsian,
  rapikanPenandaKursor,
  jagaPenandaKursor,
  normalizeDotField,
  attachDotFieldBehavior,
  attachPsppFieldBehavior,
  attachSheetPasteCleanup,
  snapshotHTMLDariLembar,
  aktifkanLembarEditable,
} from "./dom-input.js";
import {
  attachDstAutoBehavior,
  simpanPristinBarisDst,
} from "./dst-behaviors.js";
import {
  attachHapusBarisBehavior,
  attachTabelAutoBehavior,
  hapusTombolHapusDariHTML,
  pasangTombolHapusBaris,
  simpanPristinBarisTabel,
} from "./table-behaviors.js";
import {
  renderEvidenceImageThumbnails,
  setSyncEvidenceImagesToFields,
  setToggleAttachedImagesOnSheet,
  sinkronkanPilihanStempel,
  syncEvidenceImagesToFields,
  terapkanStempelPadaHTML,
  toggleAttachedImagesOnSheet,
} from "./evidence-stamp.js";
import {
  bersihkanKataSimulasi,
  generateOfficialDocumentHTML,
} from "./forms-model-b.js";
import { renderPsppDocument } from "./pspp-render.js";
import {
  pasangDengarPsppEditor,
  renderLaporanStructuredFormPspp,
} from "./pspp-host.js";
import {
  loadSheetIntoDirectWorkspace,
  resetCurrentSheetToTemplate,
  tulisIsian,
  tulisNamaKeGrup,
  syncWadahMetadataToSheet,
  attachNamaTerkonek,
  setNilaiWadahNama,
  applyWadahMetadataToCurrentSheet,
  renderLanjutSimpanPanel,
  getNilaiFieldWajibLaporan,
  validasiLaporanWajib,
  ambilNilaiFieldLembar,
} from "./sheet-workspace.js";
import {
  populateLaporanFormDropdown,
  openLaporanCategory,
  openSpecificForm,
  LAPORAN_FORM_SCHEMAS,
  renderLaporanFormField,
  SENTRA_UNIFIED_F4_FORMS,
  renderLaporanStructuredForm,
  pasangNilaiSelectWadah,
  syncStructuredFieldToSheet,
  refreshStructuredFormValues,
  toggleLaporanPreview,
} from "./forms-input.js";
import {
  renderTableKiriHtml,
  tabelPratinjauDariTombol,
  barisAdalahDst,
  tambahBarisTabelKiri,
  hapusBarisTabelKiri,
  setStatusBarisTabelKiri,
  pilihStatusBarisTabelKiri,
  ubahStatusBarisTabelKiri,
} from "./forms-table-editor.js";
import {
  teksRingkasPspp,
  cariJudulBagianPspp,
  judulTabelFallback,
  teksSebelumFieldPspp,
  ringkasLabelFieldPspp,
  labelDariKunciFieldPspp,
  cariLabelFieldPspp,
  labelKolomTabel,
  ringkasLabelIsian,
  selBarisTabel,
  fieldDalamSel,
} from "./pspp-labels.js";
import {
  getLaporanPersonGroups,
  filterPersonGroups,
  showPelaporSuggestions,
  hidePelaporSuggestions,
  pickPelaporSuggestion,
  handlePelaporKeydown,
  handlePelaporInput,
  updatePelaporStatus,
  refreshPelaporStatus,
  getFormFlowIndex,
  getOwnedFormsForActivePerson,
  renderContinueFormSelect,
  renderFormStepFlow,
  lanjutkanKeFormulirTerpilih,
  getModelShortLabel,
  jumpToFormStep,
  goToNextFormStep,
  goToPreviousFormStep,
  finishFormFlow,
} from "./forms-flow.js";
import {
  escapeJsAttr,
  getPersonDisplayName,
  getPersonKey,
  groupArchivesByPerson,
  populateArchiveFilterDropdown,
  renderArchiveTables,
} from "./archive.js";
import {
  populateDashboardQuickSelects,
  renderDashboardData,
  updateLiveClock,
} from "./dashboard.js";
import { openPrintCategory } from "./print-preview.js";



const __PSPP__ = window.__SENTRA_PSPP__ || { PSPP_TEMPLATES: [], PSPP_SHARED_CSS: '' };
const PSPP_TEMPLATES = __PSPP__.PSPP_TEMPLATES;
const PSPP_SHARED_CSS = __PSPP__.PSPP_SHARED_CSS;

const getPsppTemplate = (code) => PSPP_TEMPLATES.find(t => t.code === code);
const isPsppModel = (code) => PSPP_TEMPLATES.some(t => t.code === code);




        /**
         * Isian bertitik pada Formulir B.1.
         * Titik-titik ditampilkan oleh CSS ::before selama elemen kosong.
         * Saat pengguna mengetik, titik otomatis tertimpa; jika isi dihapus
         * (termasuk sisa <br> / &nbsp; dari contenteditable), elemen
         * dinormalisasi menjadi benar-benar kosong agar titik muncul lagi.
         */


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



        // B.3.1 memakai susunan isian yang sama dengan B.3.
        LAPORAN_FORM_SCHEMAS.B3_1 = LAPORAN_FORM_SCHEMAS.B3;

        /** Baca teks isian yang sedang tampil pada lembar pratinjau. */

        /** Satu kolom isian pada panel formulir terstruktur. */

        /** Tampilkan panel isian sesuai model yang sedang dibuka. */

        /* ------------------------------------------------------------------
           BLANGKO PSPP: panel isian dibangun otomatis dari span[data-field]
           yang ada pada blangko, karena tiap blangko punya susunan sendiri.
           Label diambil dari teks terdekat (label baris, header tabel, atau
           teks sebelum isian), lalu dikelompokkan per judul bagian.
           ------------------------------------------------------------------ */


        /**
         * Tabel isian di panel kiri, disusun seperti foto referensi:
         * kolom Dokumen (nomor + nama) | kolom isian | Status | hapus baris.
         * Sel yang harus diisi diberi kotak putih + tanda "isi".
         */
















        /** Samakan nilai select wadah, tambahkan opsi bila nama belum ada. */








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
                setToggleAttachedImagesOnSheet(function () {
                    const cb = document.getElementById('b1_attach_images_pdf');
                    if (cb && !cb.checked && appState.evidenceImages.length > 0) {
                        cb.dataset.userUnchecked = '1';
                    } else if (cb && cb.checked) {
                        cb.dataset.userUnchecked = '0';
                    }
                    _origToggle();
                    window.syncEvidencePhotosToEditorFrame();
                });
            }
            if (typeof syncEvidenceImagesToFields === 'function') {
                const _origSync = syncEvidenceImagesToFields;
                setSyncEvidenceImagesToFields(function () {
                    const cb = document.getElementById('b1_attach_images_pdf');
                    if (cb && appState.evidenceImages.length > 0 && cb.dataset.userUnchecked !== '1') {
                        cb.checked = true;
                    }
                    _origSync();
                    window.syncEvidencePhotosToEditorFrame();
                });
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


/* ==== EKSPOR GLOBAL (transisi modularisasi) ==== */
export {
  PSPP_SHARED_CSS,
  PSPP_TEMPLATES,
  __PSPP__,
  closeLogoutModal,
  confirmLogout,
  escapeHtmlText,
  getAllModelsByCategory,
  getCategoryForModel,
  getModelLabelByCode,
  getPsppTemplate,
  handleAddStaffSigner,
  handleLogin,
  handleSettingsFormSelectionChange,
  isPsppModel,
  isiFormIdentitasLogin,
  labelTautan,
  muatDaftarPegawai,
  muatPengaturanStempel,
  normalkanTautan,
  openLogoutModal,
  populateAllStaffSignerDropdowns,
  populateSettingsFormDropdown,
  removeStaffSigner,
  renderLoginIdentity,
  renderStaffSignersSettingsList,
  saveCredentialsSettings,
  saveDirectWorkspaceSheetToArchive,
  saveLoginIdentitySettings,
  saveLoginTextSettings,
  setColorTheme,
  switchMenu,
  switchSettingsFormCategory,
  togglePasswordVisibility,
};
