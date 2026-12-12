/* Dashboard: jam langsung, pilihan cepat, dan ringkasan arsip. */

import { appState } from "./state.js";
import { openLaporanCategory, openSpecificForm } from "./forms-input.js";
import {
  escapeJsAttr,
  groupArchivesByPerson,
  renderModelChips,
} from "./archive.js";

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

        function populateDashboardQuickSelects() {
            const pelSelect = document.getElementById('dashQuickPelanggaranSelect');
            const sgkSelect = document.getElementById('dashQuickSengketaSelect');

            if (pelSelect) {
                pelSelect.innerHTML = '';
                window.getAllModelsByCategory('pelanggaran').forEach(m => {
                    const opt = document.createElement('option');
                    opt.value = m.code;
                    opt.textContent = m.label;
                    pelSelect.appendChild(opt);
                });
            }
            if (sgkSelect) {
                sgkSelect.innerHTML = '';
                window.getAllModelsByCategory('sengketa').forEach(m => {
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
                    <td class="py-3 px-4 font-semibold text-slate-800">${window.escapeHtmlText(group.nama)}</td>
                    <td class="py-3 px-4">
                        <span class="font-bold text-[10px] uppercase px-1.5 py-0.5 rounded ${group.category === 'sengketa' ? 'bg-amber-50 text-sentra-gold border border-amber-200' : 'bg-red-50 text-sentra-red border border-red-200'}">${window.escapeHtmlText(group.category)}</span>
                    </td>
                    <td class="py-3 px-4"><div class="flex flex-wrap items-center gap-1">${renderModelChips(group)}</div></td>
                    <td class="py-3 px-4 text-slate-600">${window.escapeHtmlText(group.latest.tanggal || '-')}</td>
                    <td class="py-3 px-4 text-right space-x-1">
                        <button onclick="openArchivePreview('${escapeJsAttr(group.latest.id)}')" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold text-[11px] transition"><i class="fa-solid fa-eye text-[10px] mr-1"></i>Lihat Berkas</button>
                        <button onclick="openPrintForRecord('${escapeJsAttr(group.latest.id)}', '${escapeJsAttr(group.latest.model)}', '${escapeJsAttr(group.latest.category)}')" class="px-2.5 py-1 rounded bg-sentra-red text-white font-bold text-[11px]">Cetak</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

export {
  updateLiveClock, populateDashboardQuickSelects, openFormFromDashboard,
  renderDashboardData,
};
