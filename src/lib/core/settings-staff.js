/* Pengaturan pegawai penerima laporan, formulir, dan stempel. */

import { appState } from "./state.js";
import { showToast } from "./utils.js";
import { sinkronkanPilihanStempel } from "./evidence-stamp.js";
import { getAllModelsByCategory } from "./models-nav.js";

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

export {
  switchSettingsFormCategory, populateSettingsFormDropdown,
  handleSettingsFormSelectionChange, populateAllStaffSignerDropdowns,
  handleAddStaffSigner, removeStaffSigner, renderStaffSignersSettingsList,
  muatPengaturanStempel, muatDaftarPegawai,
};
