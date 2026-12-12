/* Tabel daftar orang dan berkas pada menu Cetak. */

import { appState } from "./state.js";
import {
  escapeJsAttr,
  getPersonKey,
  groupArchivesByPerson,
} from "./archive.js";
import { getModelShortLabel } from "./forms-flow.js";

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

            const groups = groupArchivesByPerson(window.getPrintRecordsSesuaiPencarian());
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
                    return `<button type="button" onclick="selectPrintRecordForPerson('${escapeJsAttr(item.id)}')" title="${window.escapeHtmlText(item.nomor || '')} — klik untuk memuat ke lembar cetak"
                        class="px-2 py-0.5 rounded border text-[11px] font-semibold transition ${active ? 'bg-sentra-red text-white border-sentra-red' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}">
                        ${window.escapeHtmlText(getModelShortLabel(item.model))}
                    </button>`;
                }).join(' ');

                const tombolRinci = multi
                    ? `<button type="button" data-person-key="${window.escapeHtmlText(group.key)}" onclick="togglePrintPerson(this.getAttribute('data-person-key'))"
                            title="${isOpen ? 'Tutup daftar berkas' : 'Pilih berkas yang akan diunduh'}"
                            class="px-2 py-0.5 rounded border text-[11px] font-semibold transition ${isOpen ? 'border-slate-800 bg-slate-800 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}">
                            <i class="fa-solid ${isOpen ? 'fa-chevron-up' : 'fa-list'} text-[10px] mr-1"></i>${isOpen ? 'Tutup' : group.items.length + ' Berkas'}
                       </button>`
                    : '';

                const tombolUnduhOrang = `<button type="button" data-unduh-massal onclick="downloadPersonRecordsAsPDF('${escapeJsAttr(group.key)}')"
                        title="Unduh semua berkas milik ${window.escapeHtmlText(group.nama)}"
                        class="px-2 py-0.5 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-[11px] font-semibold transition inline-flex items-center gap-1">
                        <i class="fa-solid fa-download text-[10px]"></i><span data-unduh-label>Unduh ${multi ? 'Semua' : 'PDF'}</span>
                    </button>`;

                const baris = `<tr class="${isCurrent ? 'bg-red-50/50' : 'hover:bg-slate-50'}">
                    <td class="py-2 px-3 font-medium text-slate-900">
                        ${window.escapeHtmlText(group.nama)}
                        <div class="text-[10px] text-slate-500 font-normal">${group.items.length} berkas</div>
                    </td>
                    <td class="py-2 px-3"><div class="flex flex-wrap items-center gap-1">${chips}</div></td>
                    <td class="py-2 px-3 text-slate-600">${window.escapeHtmlText(group.latest.tanggal || '-')}</td>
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
                                <input type="checkbox" data-pilih-berkas="${window.escapeHtmlText(item.id)}"
                                    ${dicentang ? 'checked' : ''}
                                    onchange="perbaruiPilihanBerkas(this)"
                                    class="w-3 h-3 accent-red-600 cursor-pointer">
                                <span class="font-semibold text-slate-800">${window.escapeHtmlText(getModelShortLabel(item.model))}</span>
                            </label>
                        </td>
                        <td class="py-1.5 px-3 font-mono text-[10px] text-slate-600">${window.escapeHtmlText(item.nomor || '-')}</td>
                        <td class="py-1.5 px-3 text-slate-600">${window.escapeHtmlText(item.tanggal || '-')}</td>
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

                const rinci = `<tr class="bg-slate-50" data-rincian-orang="${window.escapeHtmlText(group.key)}">
                    <td colspan="4" class="px-3 pb-2.5 pt-0">
                        <div class="rounded border border-slate-200 bg-white overflow-hidden">
                            <table class="w-full text-left border-collapse text-[11px]">
                                <thead>
                                    <tr class="bg-slate-100 text-[10px] font-semibold text-slate-600 uppercase border-b border-slate-200">
                                        <th class="py-1.5 px-3">
                                            <label class="inline-flex items-center gap-2 cursor-pointer">
                                                <input type="checkbox" data-pilih-semua="${window.escapeHtmlText(group.key)}"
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

export { renderPrintPersonTable };
