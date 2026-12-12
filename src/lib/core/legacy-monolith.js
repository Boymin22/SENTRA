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
  LAPORAN_FORM_SCHEMAS,
  PSPP_SHARED_CSS,
  PSPP_TEMPLATES,
  SENTRA_UNIFIED_F4_FORMS,
  __PSPP__,
  ambilNilaiFieldLembar,
  applyQuickPrintOverrides,
  applyWadahMetadataToCurrentSheet,
  attachNamaTerkonek,
  barisAdalahDst,
  cariJudulBagianPspp,
  cariLabelFieldPspp,
  cetakPrinterTerpilih,
  closeArchivePreview,
  closeFilePickerModal,
  closeLogoutModal,
  confirmDeleteAllForPerson,
  confirmDeleteArchive,
  confirmLogout,
  continueFormFromPreview,
  daftarFieldWajibLaporanKosong,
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
  fieldDalamSel,
  filterPersonGroups,
  finishFormFlow,
  getAllModelsByCategory,
  getCategoryForModel,
  getCategoryPersonLabel,
  getCurrentDirectWorkspaceSnapshotHTML,
  getFormFlowIndex,
  getLaporanPersonGroups,
  getModelLabelByCode,
  getModelOrderIndex,
  getModelShortLabel,
  getNextModelForPerson,
  getNilaiFieldWajibLaporan,
  getOwnedFormsForActivePerson,
  getPersonDisplayName,
  getPersonGroupByKey,
  getPersonKey,
  getPrintCategoryRecords,
  getPrintRecordsSesuaiPencarian,
  getPsppTemplate,
  goToNextFormStep,
  goToPreviousFormStep,
  groupArchivesByPerson,
  handleAddStaffSigner,
  handleExternalFilePrint,
  handleLogin,
  handlePelaporInput,
  handlePelaporKeydown,
  handleSettingsFormSelectionChange,
  hapusBarisTabelKiri,
  hidePelaporSuggestions,
  isPsppModel,
  isiFormIdentitasLogin,
  jadikanNamaBerkasAman,
  judulTabelFallback,
  jumpToFormStep,
  labelDariKunciFieldPspp,
  labelKolomTabel,
  labelTautan,
  lanjutkanKeFormulirTerpilih,
  loadSheetIntoDirectWorkspace,
  muatDaftarPegawai,
  muatPengaturanStempel,
  normalkanTautan,
  openArchivePerson,
  openArchivePreview,
  openArchiveTab,
  openFilePickerModal,
  openFormFromDashboard,
  openLaporanCategory,
  openLaporanForPerson,
  openLogoutModal,
  openPrintCategory,
  openPrintForRecord,
  openSpecificForm,
  pasangNilaiSelectWadah,
  perbaruiPilihanBerkas,
  pickPelaporSuggestion,
  pilihStatusBarisTabelKiri,
  populateAllStaffSignerDropdowns,
  populateArchiveFilterDropdown,
  populateDashboardQuickSelects,
  populateLaporanFormDropdown,
  populateSettingsFormDropdown,
  printFromPreview,
  refreshPelaporStatus,
  refreshStructuredFormValues,
  removeStaffSigner,
  renderArchiveActions,
  renderArchivePreview,
  renderArchiveTables,
  renderContinueFormSelect,
  renderDashboardData,
  renderFilePickerList,
  renderFormStepFlow,
  renderLanjutSimpanPanel,
  renderLaporanFormField,
  renderLaporanStructuredForm,
  renderLoginIdentity,
  renderModelChips,
  renderPrintPersonTable,
  renderSelectedPrintDocument,
  renderStaffSignersSettingsList,
  renderTableKiriHtml,
  resetCurrentSheetToTemplate,
  resetExternalFilePrint,
  ringkasLabelFieldPspp,
  ringkasLabelIsian,
  saveCredentialsSettings,
  saveDirectWorkspaceSheetToArchive,
  saveLoginIdentitySettings,
  saveLoginTextSettings,
  selBarisTabel,
  selectArchiveFileFromModal,
  selectPrintRecordForPerson,
  setArchiveSubFilter,
  setColorTheme,
  setNilaiWadahNama,
  setPrintModelTab,
  setStatusBarisTabelKiri,
  setTombolUnduhMassalSibuk,
  showPelaporSuggestions,
  simpanHalamanSebagaiPdf,
  susunHalamanPdf,
  susunHalamanPdfF4,
  susunHalamanPdfPspp,
  switchArchivePreview,
  switchMenu,
  switchSettingsFormCategory,
  syncStructuredFieldToSheet,
  syncWadahMetadataToSheet,
  tabelPratinjauDariTombol,
  tambahBarisTabelKiri,
  teksRingkasPspp,
  teksSebelumFieldPspp,
  toggleArchivePerson,
  toggleLaporanPreview,
  togglePasswordVisibility,
  togglePilihSemuaBerkas,
  togglePrintPerson,
  triggerHtml2PdfDownload,
  tulisIsian,
  tulisNamaKeGrup,
  ubahStatusBarisTabelKiri,
  updateLiveClock,
  updatePelaporStatus,
  validasiLaporanWajib,
};
