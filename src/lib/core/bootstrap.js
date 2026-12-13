/* Bootstrap: listener global, auto-save, reset editor, dan inisialisasi awal. */

import { appState, KELAS_TOMBOL_HAPUS_BARIS } from "./state.js";
import { showToast } from "./utils.js";
import { switchMenu } from "./models-nav.js";
import { generateOfficialDocumentHTML } from "./forms-model-b.js";
import {
  loadSheetIntoDirectWorkspace,
  validasiLaporanWajib,
} from "./sheet-workspace.js";
import {
  openLaporanCategory,
  openSpecificForm,
  populateLaporanFormDropdown,
} from "./forms-input.js";
import { refreshPelaporStatus, renderFormStepFlow } from "./forms-flow.js";
import {
  populateArchiveFilterDropdown,
  renderArchiveTables,
} from "./archive.js";
import {
  populateDashboardQuickSelects,
  renderDashboardData,
  updateLiveClock,
} from "./dashboard.js";
import {
  populateAllStaffSignerDropdowns,
  populateSettingsFormDropdown,
} from "./settings-staff.js";
import {
  isiFormIdentitasLogin,
  renderLoginIdentity,
} from "./settings-login.js";
import {
  renderEvidenceImageThumbnails,
  setSyncEvidenceImagesToFields,
  setToggleAttachedImagesOnSheet,
  syncEvidenceImagesToFields,
  toggleAttachedImagesOnSheet,
} from "./evidence-stamp.js";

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

        function sentraOriginalOnload() {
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
        }

        function resetActiveEditorBase() {
            const edFrame = document.getElementById('psppEditorFrame');
            if (edFrame && edFrame.contentWindow) {
                try { edFrame.contentWindow.postMessage({ type: 'SENTRA_EDITOR_RESET' }, '*'); } catch (e) {}
            }
            ['wadah_nomor', 'wadah_pelapor', 'wadah_tanggal'].forEach((id) => {
                const el = document.getElementById(id);
                if (el) el.value = '';
            });
        }

        function resetActiveEditor() {
            if (Array.isArray(appState.evidenceImages)) {
                appState.evidenceImages = [];
                renderEvidenceImageThumbnails();
            }
            const fileIn = document.getElementById('b1_evidence_images_input');
            if (fileIn) fileIn.value = '';
            const cb = document.getElementById('b1_attach_images_pdf');
            if (cb) { cb.checked = false; cb.dataset.userUnchecked = '0'; }
            resetActiveEditorBase();
            window.syncEvidencePhotosToEditorFrame();
        }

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

        function syncEvidencePhotosToEditorFrame() {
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
        }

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
        })();

        window.addEventListener('DOMContentLoaded', function () {
            setTimeout(function () {
                if (typeof window.initCetakTwoStepSelector === 'function') window.initCetakTwoStepSelector();
            }, 120);
            setTimeout(function () {
                if (typeof window.initLoginBgEditorSection === 'function') window.initLoginBgEditorSection();
            }, 150);
            setTimeout(function () {
                if (typeof window.ensureArchiveBulkDownloadButton === 'function') window.ensureArchiveBulkDownloadButton();
            }, 180);
        });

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

export {
  sentraOriginalOnload as __sentraOriginalOnload,
  resetActiveEditor as __sentraResetActiveEditor,
  syncEvidencePhotosToEditorFrame,
  saveDirectWorkspaceSheetToArchive,
};
