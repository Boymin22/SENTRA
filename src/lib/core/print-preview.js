/* Pusat cetak: kategori, pilihan berkas, pratinjau F4, dan file eksternal. */

import { appState } from "./state.js";
import { showToast } from "./utils.js";
import {
  getPersonDisplayName,
  getPersonKey,
  groupArchivesByPerson,
} from "./archive.js";
import { getModelShortLabel } from "./forms-flow.js";
import { simpanKetikkanPratinjauSekarang } from "./dom-input.js";
import { generateOfficialPrintHTML } from "./forms-model-b.js";
import {
  lepaskanStempelDariHTML,
  sinkronkanPilihanStempel,
} from "./evidence-stamp.js";
import { validasiLaporanWajib } from "./sheet-workspace.js";
import { renderPrintPersonTable } from "./print-person-table.js";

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

            const models = window.getAllModelsByCategory(category);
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

        /** Arsip pada kategori cetak yang sedang aktif (register terpisah). */
        function getPrintCategoryRecords() {
            const category = appState.activePrintCategory || 'pelanggaran';
            return appState.archives.filter(item => item.category === category);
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
                    window.getModelLabelByCode(item.model)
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

            return window.downloadArchiveRecordsAsPDF(daftar, kelompok.nama);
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





        function openPrintForRecord(recordId, modelCode, category) {
            appState.selectedPrintRecordId = recordId;
            appState.activePrintCategory = category || window.getCategoryForModel(modelCode);
            appState.activePrintModel = modelCode || 'B1';
            window.switchMenu('cetak');
            openPrintCategory(appState.activePrintCategory);
            setPrintModelTab(appState.activePrintModel);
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

export {
  openPrintCategory, setPrintModelTab, getPrintCategoryRecords,
  getPrintRecordsSesuaiPencarian, togglePrintPerson,
  downloadCheckedPrintRecordsAsPDF, togglePilihSemuaBerkas,
  perbaruiPilihanBerkas, selectPrintRecordForPerson,
  renderSelectedPrintDocument, applyQuickPrintOverrides,
  openPrintForRecord, cetakPrinterTerpilih,
  handleExternalFilePrint, resetExternalFilePrint,
};
