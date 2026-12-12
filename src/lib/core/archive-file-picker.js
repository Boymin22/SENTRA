/* Modal pemilih berkas arsip untuk pusat cetak. */

import { appState } from "./state.js";
import { showToast } from "./utils.js";
import { getModelShortLabel } from "./forms-flow.js";
import {
  escapeJsAttr,
  groupArchivesByPerson,
  renderModelChips,
} from "./archive.js";
import { resetExternalFilePrint } from "./print-preview.js";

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
                    <button onclick="selectArchiveFileFromModal('${escapeJsAttr(item.id)}', '${escapeJsAttr(item.model)}', '${escapeJsAttr(item.category)}')" title="${window.escapeHtmlText(item.nomor)}" class="px-2 py-0.5 rounded bg-sentra-red text-white font-semibold text-[11px] hover:bg-sentra-redDark">${window.escapeHtmlText(label)}</button>
                `;
                }).join(' ');

                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-50';
                tr.innerHTML = `
                    <td class="py-2.5 px-3 font-medium text-slate-900">${window.escapeHtmlText(group.nama)}</td>
                    <td class="py-2.5 px-3"><div class="flex flex-wrap items-center gap-1">${renderModelChips(group)}</div></td>
                    <td class="py-2.5 px-3 text-slate-500">${window.escapeHtmlText(group.latest.tanggal || '-')}</td>
                    <td class="py-2.5 px-3 text-right space-x-1">${buttons}</td>
                `;
                tbody.appendChild(tr);
            });
        }

        function selectArchiveFileFromModal(recordId, modelCode, category) {
            closeFilePickerModal();
            resetExternalFilePrint();
            window.openPrintForRecord(recordId, modelCode, category);
            showToast('File berhasil dimuat ke lembar cetak.');
        }

export {
  openFilePickerModal, closeFilePickerModal, renderFilePickerList,
  selectArchiveFileFromModal,
};
