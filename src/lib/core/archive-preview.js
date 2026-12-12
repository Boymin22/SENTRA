/* Pratinjau arsip F4, modal, edit formulir, dan override final. */

import { appState } from "./state.js";
import { showToast } from "./utils.js";
import { aktifkanLembarEditable } from "./dom-input.js";
import { terapkanStempelPadaHTML } from "./evidence-stamp.js";
import {
  bersihkanKataSimulasi,
  generateOfficialDocumentHTML,
} from "./forms-model-b.js";
import { getModelShortLabel } from "./forms-flow.js";
import { openLaporanCategory, openSpecificForm } from "./forms-input.js";
import {
  escapeJsAttr,
  getPersonGroupByKey,
  getPersonKey,
  openArchiveTab,
  openLaporanForPerson,
} from "./archive.js";

        /* =================================================================
           PRATINJAU DOKUMEN ARSIP ("Lihat" file)

           Yang ditampilkan adalah lembar F4 asli hasil generate dokumen
           resmi, bukan ringkasan tabel. Dengan begitu petugas dapat
           memastikan isi berkas sebelum mencetak atau mengunduhnya.
           ================================================================= */

        /** Buka pratinjau satu berkas arsip. */
        function openArchivePreviewLama(recordId) {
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
                            return `<button type="button" onclick="switchArchivePreview('${escapeJsAttr(item.id)}')" title="${window.escapeHtmlText(item.nomor)}"
                                class="px-2.5 py-1 rounded border text-[11px] font-semibold transition ${active ? 'bg-sentra-red text-white border-sentra-red' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}">
                                ${window.escapeHtmlText(getModelShortLabel(item.model))}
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
            window.openPrintForRecord(rec.id, rec.model, rec.category);
        }

        /** Dari pratinjau: unduh PDF berkas yang sedang dilihat. */
        function downloadFromPreview() {
            const rec = appState.archives.find(r => r.id === appState.previewRecordId);
            if (!rec) return;
            window.downloadArchiveRecordAsPDF(rec.id);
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
                openArchivePreviewLama(group.latest.id);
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

        // === REVISI SENTRA: FITUR LIHAT (MODAL F4) & EDIT FORMULIR ARSIP ===
        function ensureArchivePreviewModal() {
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
        }

        // Override openArchivePreview agar selalu membuat modal bila belum ada & menampilkan isi F4 lengkap
        function openArchivePreview(recordId) {
            const rec = (typeof appState !== 'undefined' && Array.isArray(appState.archives))
                ? appState.archives.find(r => r.id === recordId)
                : null;
            if (!rec) {
                if (typeof showToast === 'function') showToast('Berkas tidak ditemukan.');
                return;
            }
            appState.previewRecordId = recordId;
            const modal = ensureArchivePreviewModal();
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
                    editArchiveRecord(rec.id);
                };
            }
            if (btnPrint) {
                btnPrint.onclick = function () {
                    closeArchivePreview();
                    if (typeof window.switchMenu === 'function') window.switchMenu('cetak');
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
        }

        function closeArchivePreview() {
            const modal = document.getElementById('archivePreviewModal');
            if (modal) modal.classList.add('hidden');
            const sheet = document.getElementById('archivePreviewSheet');
            if (sheet) sheet.innerHTML = '';
        }

        function editArchiveRecord(recordId) {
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

            if (typeof window.switchMenu === 'function') window.switchMenu('laporan');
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
        }

export {
  ensureArchivePreviewModal, openArchivePreview, closeArchivePreview,
  editArchiveRecord, renderArchivePreview, switchArchivePreview,
  printFromPreview, downloadFromPreview, continueFormFromPreview,
  openArchivePerson,
};
