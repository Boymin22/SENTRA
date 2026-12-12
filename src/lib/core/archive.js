/* Arsip dokumen: pengelompokan per orang, tabel arsip, hapus, file picker. */

import { appState } from "./state.js";
import { showToast } from "./utils.js";
import { openLaporanCategory, openSpecificForm } from "./forms-input.js";
import {
  getModelShortLabel,
  renderFormStepFlow,
  updatePelaporStatus,
} from "./forms-flow.js";
import { syncWadahMetadataToSheet } from "./sheet-workspace.js";

        function openArchiveTab(tabName) {
            appState.activeArchiveTab = tabName;
            appState.archiveSubFilter = 'ALL';
            window.switchMenu('arsip');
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
            const models = window.getAllModelsByCategory(appState.activeArchiveTab);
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
            const idx = window.getAllModelsByCategory(category).findIndex(m => m.code === modelCode);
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
                `<span class="inline-block px-1.5 py-0.5 rounded border border-slate-200 bg-slate-100 text-[10px] font-semibold text-slate-700">${window.escapeHtmlText(getModelShortLabel(code))}</span>`
            ).join(' ');
        }

        /**
         * Nilai untuk disisipkan ke dalam tanda kutip tunggal pada atribut
         * onclick. Nama orang bisa mengandung apostrof (mis. "O'Brien"),
         * jadi kutip tunggal & garis miring wajib di-escape lebih dulu.
         */
        function escapeJsAttr(value) {
            return window.escapeHtmlText(String(value ?? '')
                .replace(/\\/g, '\\\\')
                .replace(/'/g, "\\'"));
        }

        /** Tombol tindakan untuk satu berkas formulir. */
        function renderArchiveActions(item) {
            return `<button onclick="openArchivePreview('${escapeJsAttr(item.id)}')" title="Lihat isi dokumen" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-medium transition inline-flex items-center gap-1"><i class="fa-solid fa-eye text-[10px]"></i> Lihat</button>
                    <button onclick="editArchiveRecord('${escapeJsAttr(item.id)}')" title="Edit isi formulir" class="px-2.5 py-1 rounded border border-slate-400 bg-white hover:bg-slate-100 text-slate-800 text-[11px] font-semibold transition inline-flex items-center gap-1"><i class="fa-solid fa-pen-to-square text-[10px]"></i> Edit</button>
                    <button onclick="downloadArchiveRecordAsPDF('${escapeJsAttr(item.id)}')" class="px-2.5 py-1 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-[11px] font-medium transition">Unduh PDF</button>
                    <button onclick="openPrintForRecord('${escapeJsAttr(item.id)}', '${escapeJsAttr(item.model)}', '${escapeJsAttr(item.category)}')" class="px-2 py-1 rounded border border-slate-300 hover:bg-slate-50 text-slate-700 text-[11px] transition">Buka Cetak</button>
                    <button onclick="confirmDeleteArchive('${escapeJsAttr(item.id)}', '${escapeJsAttr(item.nomor || '-')}', 1)" title="Hapus berkas ${window.escapeHtmlText(item.nomor || '-')}" class="px-2 py-1 rounded border border-red-200 hover:bg-red-50 text-red-600 text-[11px] transition"><i class="fa-solid fa-trash-can text-[10px]"></i></button>`;
        }

        /** Buka / tutup daftar formulir milik satu orang. */
        function toggleArchivePerson(personKey) {
            if (!appState.expandedArchivePersons) appState.expandedArchivePersons = {};
            appState.expandedArchivePersons[personKey] = !appState.expandedArchivePersons[personKey];
            renderArchiveTables();
        }

        /**
         * Formulir berikutnya yang belum dimiliki seseorang. `null` berarti
         * semua format pada kategori tersebut sudah lengkap.
         */
        function getNextModelForPerson(category, personKey) {
            const models = window.getAllModelsByCategory(category);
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
                    ? `<button data-person-key="${window.escapeHtmlText(group.key)}" onclick="toggleArchivePerson(this.getAttribute('data-person-key'))" title="${isOpen ? 'Tutup daftar formulir' : 'Lihat daftar formulir'}" class="px-2.5 py-1 rounded border text-[11px] font-semibold transition inline-flex items-center gap-1 ${isOpen ? 'border-slate-800 bg-slate-800 text-white hover:bg-slate-700' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}"><i class="fa-solid ${isOpen ? 'fa-chevron-up' : 'fa-list'} text-[10px]"></i> ${isOpen ? 'Tutup' : group.items.length + ' Berkas'}</button>`
                    : '';

                // Tombol Hapus di baris utama menghapus SEMUA berkas milik
                // orang tersebut (dengan konfirmasi). Untuk menghapus formulir
                // satu per satu, buka dulu daftar formulirnya lalu pakai
                // tombol Hapus pada baris formulir yang dimaksud.
                const deleteBtn = `<button onclick="confirmDeleteAllForPerson('${escapeJsAttr(group.category)}', '${escapeJsAttr(group.nama)}', ${group.items.length})" title="Hapus semua berkas milik ${window.escapeHtmlText(group.nama)}" class="px-2 py-1 rounded border border-red-200 hover:bg-red-50 text-red-600 text-[11px] font-semibold transition inline-flex items-center gap-1"><i class="fa-solid fa-trash-can text-[10px]"></i> Hapus</button>`;
                const actions = `${viewBtn} ${detailBtn} ${deleteBtn}`.trim();

                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-50 transition';
                tr.setAttribute('data-person-key', group.key);
                tr.innerHTML = `
                    <td class="py-3 px-4 text-slate-500 align-top">${idx + 1}</td>
                    <td class="py-3 px-4 align-top">
                        <div class="font-semibold text-slate-800">${window.escapeHtmlText(group.nama)}</div>
                        <div class="text-[11px] text-slate-500 mt-0.5">${group.items.length} formulir tersimpan</div>
                    </td>
                    <td class="py-3 px-4 align-top"><div class="flex flex-wrap items-center gap-1">${renderModelChips(group)}</div></td>
                    <td class="py-3 px-4 align-top text-slate-600">${window.escapeHtmlText(group.latest.tanggal || '-')}</td>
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
                                                <td class="py-2 px-3 font-medium text-slate-800">${window.escapeHtmlText(getModelShortLabel(item.model))}</td>
                                                <td class="py-2 px-3 font-mono text-[11px] text-slate-700">${window.escapeHtmlText(item.nomor || '-')}</td>
                                                <td class="py-2 px-3 text-slate-600">${window.escapeHtmlText(item.tanggal || '-')}</td>
                                                <td class="py-2 px-3 text-slate-700">${window.escapeHtmlText(item.penerima || '-')}</td>
                                                <td class="py-2 px-3 align-top">
                                                    <div class="flex flex-wrap items-center justify-end gap-1">${renderArchiveActions(item)}</div>
                                                </td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                                <div class="px-3 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                                    <span class="text-[11px] text-slate-500">Klik <strong>Lihat</strong> pada salah satu baris untuk membuka isi dokumennya.</span>
                                    <button data-person-key="${window.escapeHtmlText(group.key)}" onclick="openLaporanForPerson('${escapeJsAttr(group.category)}', this.getAttribute('data-person-key'))" class="px-2.5 py-1 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-[11px] font-semibold transition inline-flex items-center gap-1.5">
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
            window.renderPrintPersonTable();
            showToast(terkait.length > 1 ? `${terkait.length} berkas milik ${nama} dihapus dari arsip.` : 'Dokumen dihapus dari arsip.');
        }

        /** Eksekusi penghapusan berkas (dipakai setelah konfirmasi). */
        function deleteArchiveRecord(recordId) {
            if (appState.archives.length <= 1) { showToast('Minimal harus ada 1 dokumen.'); return; }
            // Bila berkas yang dihapus sedang tampil di pusat cetak, kosongkan.
            if (appState.selectedPrintRecordId === recordId) appState.selectedPrintRecordId = null;
            appState.archives = appState.archives.filter(r => r.id !== recordId);
            renderArchiveTables();
            window.renderPrintPersonTable();
            showToast('Dokumen dihapus dari arsip.');
        }

        // Tambahkan tombol "Unduh Seluruh Arsip" di header Arsip Dokumen (#view-arsip)
        function ensureArchiveBulkDownloadButton() {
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
        }

export {
  openArchiveTab, populateArchiveFilterDropdown, setArchiveSubFilter,
  getPersonDisplayName, getPersonKey, getCategoryPersonLabel,
  getModelOrderIndex, groupArchivesByPerson, renderModelChips,
  escapeJsAttr, renderArchiveActions, toggleArchivePerson,
  getNextModelForPerson, getPersonGroupByKey, openLaporanForPerson,
  renderArchiveTables, confirmDeleteArchive, confirmDeleteAllForPerson,
  deletePersonArchives, deleteArchiveRecord,
  ensureArchiveBulkDownloadButton,
};
