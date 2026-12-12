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
  unduhanMassalAktif,
  setUnduhanMassalAktif,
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
  simpanKetikkanPratinjauSekarang,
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
  lepaskanStempelDariHTML,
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
  generateOfficialPrintHTML,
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
  getCurrentDirectWorkspaceSnapshotHTML,
  getNilaiFieldWajibLaporan,
  daftarFieldWajibLaporanKosong,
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



const __PSPP__ = window.__SENTRA_PSPP__ || { PSPP_TEMPLATES: [], PSPP_SHARED_CSS: '' };
const PSPP_TEMPLATES = __PSPP__.PSPP_TEMPLATES;
const PSPP_SHARED_CSS = __PSPP__.PSPP_SHARED_CSS;

const getPsppTemplate = (code) => PSPP_TEMPLATES.find(t => t.code === code);
const isPsppModel = (code) => PSPP_TEMPLATES.some(t => t.code === code);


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

            setUnduhanMassalAktif(true);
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
                setUnduhanMassalAktif(false);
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

        /* =====================================================================
           SARAN NAMA PELAPOR / PEMOHON DI MENU INPUT LAPORAN

           Nama yang sudah pernah dicatat ditawarkan sebagai saran saat
           petugas mengetik, sehingga berkas orang yang sama tetap
           terhubung dan tidak terpecah karena salah ketik. Tidak ada
           panel tambahan: cukup satu kolom isian seperti biasa.
           ===================================================================== */

        /** Daftar orang pada kategori aktif, dikelompokkan per nama. */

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


/* ==== EKSPOR GLOBAL (transisi modularisasi) ==== */
export {
  PSPP_SHARED_CSS,
  PSPP_TEMPLATES,
  __PSPP__,
  applyQuickPrintOverrides,
  cetakPrinterTerpilih,
  closeArchivePreview,
  closeFilePickerModal,
  closeLogoutModal,
  confirmDeleteAllForPerson,
  confirmDeleteArchive,
  confirmLogout,
  continueFormFromPreview,
  deleteArchiveRecord,
  deletePersonArchives,
  downloadAllPrintRecordsAsPDF,
  downloadArchiveRecordAsPDF,
  downloadArchiveRecordsAsPDF,
  downloadCheckedPrintRecordsAsPDF,
  downloadCurrentWorkspaceSheetAsPDF,
  downloadFilteredPrintRecordsAsPDF,
  downloadFromPreview,
  downloadPersonRecordsAsPDF,
  downloadPsppDocumentAsPDF,
  downloadSelectedDocumentAsPDF,
  escapeHtmlText,
  escapeJsAttr,
  getAllModelsByCategory,
  getCategoryForModel,
  getCategoryPersonLabel,
  getModelLabelByCode,
  getModelOrderIndex,
  getNextModelForPerson,
  getPersonDisplayName,
  getPersonGroupByKey,
  getPersonKey,
  getPrintCategoryRecords,
  getPrintRecordsSesuaiPencarian,
  getPsppTemplate,
  groupArchivesByPerson,
  handleAddStaffSigner,
  handleExternalFilePrint,
  handleLogin,
  handleSettingsFormSelectionChange,
  isPsppModel,
  isiFormIdentitasLogin,
  jadikanNamaBerkasAman,
  labelTautan,
  muatDaftarPegawai,
  muatPengaturanStempel,
  normalkanTautan,
  openArchivePerson,
  openArchivePreview,
  openArchiveTab,
  openFilePickerModal,
  openFormFromDashboard,
  openLaporanForPerson,
  openLogoutModal,
  openPrintCategory,
  openPrintForRecord,
  perbaruiPilihanBerkas,
  populateAllStaffSignerDropdowns,
  populateArchiveFilterDropdown,
  populateDashboardQuickSelects,
  populateSettingsFormDropdown,
  printFromPreview,
  removeStaffSigner,
  renderArchiveActions,
  renderArchivePreview,
  renderArchiveTables,
  renderDashboardData,
  renderFilePickerList,
  renderLoginIdentity,
  renderModelChips,
  renderPrintPersonTable,
  renderSelectedPrintDocument,
  renderStaffSignersSettingsList,
  resetExternalFilePrint,
  saveCredentialsSettings,
  saveDirectWorkspaceSheetToArchive,
  saveLoginIdentitySettings,
  saveLoginTextSettings,
  selectArchiveFileFromModal,
  selectPrintRecordForPerson,
  setArchiveSubFilter,
  setColorTheme,
  setPrintModelTab,
  setTombolUnduhMassalSibuk,
  simpanHalamanSebagaiPdf,
  susunHalamanPdf,
  susunHalamanPdfF4,
  susunHalamanPdfPspp,
  switchArchivePreview,
  switchMenu,
  switchSettingsFormCategory,
  toggleArchivePerson,
  togglePasswordVisibility,
  togglePilihSemuaBerkas,
  togglePrintPerson,
  triggerHtml2PdfDownload,
  updateLiveClock,
};
