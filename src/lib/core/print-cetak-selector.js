/* Selector cetak dua langkah: kategori -> nama -> laporan. */

import { appState } from "./state.js";
import { renderSelectedPrintDocument } from "./print-preview.js";

window.__sentraCetakCategory = window.__sentraCetakCategory || 'pelanggaran';

        function loadCetakSelectedRecord(recordId) {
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
        }

        function setCetakCategoryTab(cat, preselectName, preselectDocId) {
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
        }

        function populateCetakStep1Names(preselectName, preselectDocId) {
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
                `<option value="${window.escapeHtmlText(nm)}">${window.escapeHtmlText(nm)} (${cnt} laporan)</option>`
            ).join('');

            if (prevNama && nameMap.has(prevNama)) {
                selNama.value = prevNama;
            } else {
                selNama.value = names[0][0];
            }

            window.populateCetakStep2Reports(selNama.value, preselectDocId);
        }

        function populateCetakStep2Reports(nama, preselectDocId) {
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
                return `<option value="${window.escapeHtmlText(item.id)}">${window.escapeHtmlText(code)} — ${window.escapeHtmlText(item.nomor || '-')}</option>`;
            }).join('');

            if (preselectDocId && docs.some(d => d.id === preselectDocId)) {
                selLap.value = preselectDocId;
            } else {
                selLap.value = docs[0].id;
            }

            window.loadCetakSelectedRecord(selLap.value);
        }

        function initCetakTwoStepSelector(preselectName, preselectDocId) {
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
        }

export {
  initCetakTwoStepSelector, loadCetakSelectedRecord,
  populateCetakStep1Names, populateCetakStep2Reports,
  setCetakCategoryTab,
};
