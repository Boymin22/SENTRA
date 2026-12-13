/* Helper model, teks, dan navigasi menu utama. */

import { appState, BUILTIN_MODELS } from "./state.js";
import { populateLaporanFormDropdown } from "./forms-input.js";
import { refreshPelaporStatus, renderFormStepFlow } from "./forms-flow.js";
import { openPrintCategory } from "./print-preview.js";
import {
  populateArchiveFilterDropdown,
  renderArchiveTables,
} from "./archive.js";
import {
  populateDashboardQuickSelects,
  renderDashboardData,
} from "./dashboard.js";

const __PSPP__ = window.__SENTRA_PSPP__ || { PSPP_TEMPLATES: [], PSPP_SHARED_CSS: '' };
const PSPP_TEMPLATES = __PSPP__.PSPP_TEMPLATES;
const PSPP_SHARED_CSS = __PSPP__.PSPP_SHARED_CSS;

const getPsppTemplate = (code) => PSPP_TEMPLATES.find(t => t.code === code);
const isPsppModel = (code) => PSPP_TEMPLATES.some(t => t.code === code);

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
                window.populateSettingsFormDropdown();
                window.renderStaffSignersSettingsList();
                // Pengaturan foto (foto pimpinan + ukuran) hanya di halaman Pengaturan.
                /* Gambar halaman login dan pengaturannya dihapus. */
            }

            if (menuName === 'cetak') {
                setTimeout(function () {
                    if (typeof window.initCetakTwoStepSelector === 'function') window.initCetakTwoStepSelector();
                }, 40);
            } else if (menuName === 'pengaturan') {
                setTimeout(function () {
                    if (typeof window.initLoginBgEditorSection === 'function') window.initLoginBgEditorSection();
                }, 40);
            } else if (menuName === 'arsip') {
                setTimeout(function () {
                    if (typeof window.ensureArchiveBulkDownloadButton === 'function') window.ensureArchiveBulkDownloadButton();
                }, 40);
            }
        }

export {
  __PSPP__, PSPP_TEMPLATES, PSPP_SHARED_CSS, getPsppTemplate, isPsppModel,
  escapeHtmlText, getAllModelsByCategory, getModelLabelByCode,
  getCategoryForModel, switchMenu,
};
