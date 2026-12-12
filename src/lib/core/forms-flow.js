/* Saran pelapor dan alur langkah formulir. */

import { appState, FORM_FLOW_ORDER } from "./state.js";
import { showToast } from "./utils.js";

        function getLaporanPersonGroups() {
            const category = appState.activeLaporanCategory || 'pelanggaran';
            return window.groupArchivesByPerson(
                appState.archives.filter(item => item.category === category)
            );
        }

        /** Cocokkan kata kunci dengan nama orang (tanpa peduli besar/kecil). */
        function filterPersonGroups(keyword) {
            const q = String(keyword || '').toLowerCase().replace(/\s+/g, ' ').trim();
            const groups = getLaporanPersonGroups();
            if (!q) return groups.slice(0, 6);
            return groups.filter(g => g.nama.toLowerCase().indexOf(q) !== -1).slice(0, 6);
        }

        /** Tampilkan daftar saran nama di bawah kolom isian. */
        function showPelaporSuggestions(keyword) {
            const box = document.getElementById('pelaporSuggestions');
            if (!box) return;

            const groups = filterPersonGroups(keyword);
            if (groups.length === 0) {
                hidePelaporSuggestions();
                return;
            }

            appState.pelaporSuggestionIndex = -1;
            box.innerHTML = groups.map((group, i) => {
                const next = window.getNextModelForPerson(group.category, group.key);
                const info = next
                    ? `lanjut ${getModelShortLabel(next)}`
                    : 'formulir lengkap';
                const tone = next ? 'text-slate-500' : 'text-emerald-700';
                return `<button type="button" data-index="${i}"
                    onmousedown="pickPelaporSuggestion(event, '${window.escapeJsAttr(group.key)}')"
                    class="w-full text-left px-2.5 py-1.5 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition">
                    <div class="text-[11px] font-semibold text-slate-800 truncate">${window.escapeHtmlText(group.nama)}</div>
                    <div class="text-[10px] ${tone}">${group.items.length} berkas • ${window.escapeHtmlText(group.modelCodes.map(getModelShortLabel).join(', '))} • ${window.escapeHtmlText(info)}</div>
                </button>`;
            }).join('');

            box.classList.remove('hidden');
        }

        function hidePelaporSuggestions() {
            const box = document.getElementById('pelaporSuggestions');
            if (box) box.classList.add('hidden');
        }

        /** Pilih salah satu saran: nama & tanggal terisi, formulir disiapkan. */
        function pickPelaporSuggestion(event, personKey) {
            if (event) event.preventDefault();
            hidePelaporSuggestions();

            const group = window.getPersonGroupByKey(appState.activeLaporanCategory || 'pelanggaran', personKey);
            if (!group) return;

            const input = document.getElementById('wadah_pelapor');
            if (input) input.value = group.nama;

            const tanggal = document.getElementById('wadah_tanggal');
            if (tanggal && group.latest.tanggal) tanggal.value = group.latest.tanggal;

            window.syncWadahMetadataToSheet('pelapor', group.nama);
            if (group.latest.tanggal) window.syncWadahMetadataToSheet('tanggal', group.latest.tanggal);

            // Siapkan formulir yang belum dimiliki orang ini
            const nextModel = window.getNextModelForPerson(group.category, group.key);
            if (nextModel) window.openSpecificForm(nextModel);

            updatePelaporStatus(group.nama);
            showToast(nextModel
                ? `Nama ${group.nama} terisi — formulir ${getModelShortLabel(nextModel)} siap diisi.`
                : `${group.nama} sudah memiliki semua formulir.`);
        }

        /** Navigasi saran dengan tombol panah atas/bawah + Enter. */
        function handlePelaporKeydown(event) {
            const box = document.getElementById('pelaporSuggestions');
            const isOpen = box && !box.classList.contains('hidden');

            if (event.key === 'Escape') {
                hidePelaporSuggestions();
                return;
            }

            if (!isOpen) {
                if (event.key === 'ArrowDown') showPelaporSuggestions(event.target.value);
                return;
            }

            const items = Array.from(box.querySelectorAll('button[data-index]'));
            if (items.length === 0) return;

            let index = typeof appState.pelaporSuggestionIndex === 'number' ? appState.pelaporSuggestionIndex : -1;

            if (event.key === 'ArrowDown') {
                event.preventDefault();
                index = (index + 1) % items.length;
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                index = index <= 0 ? items.length - 1 : index - 1;
            } else if (event.key === 'Enter') {
                if (index >= 0 && items[index]) {
                    event.preventDefault();
                    items[index].dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
                }
                return;
            } else {
                return;
            }

            appState.pelaporSuggestionIndex = index;
            items.forEach((el, i) => {
                el.className = i === index
                    ? 'w-full text-left px-2.5 py-1.5 bg-slate-100 border-b border-slate-100 last:border-0 transition'
                    : 'w-full text-left px-2.5 py-1.5 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition';
            });
        }

        /** Saat nama diketik manual: sinkronkan ke lembar & perbarui status. */
        function handlePelaporInput(value) {
            window.syncWadahMetadataToSheet('pelapor', value);
            showPelaporSuggestions(value);
            updatePelaporStatus(value);
            // Panel "Lanjutkan Pengisian" ikut menyesuaikan: begitu nama
            // diketik, petugas langsung melihat formulir apa yang sudah
            // dimiliki nama tersebut.
            if (typeof renderFormStepFlow === 'function') renderFormStepFlow();
        }

        /**
         * Status kecil di atas kolom nama: memberi tahu apakah nama yang
         * diketik sudah pernah tercatat atau masih baru.
         */
        function updatePelaporStatus(nama) {
            const el = document.getElementById('laporanPersonStatus');
            if (!el) return;

            const q = String(nama || '').toLowerCase().replace(/\s+/g, ' ').trim();
            if (!q) {
                el.className = 'text-[10px] font-semibold text-slate-400';
                el.textContent = '';
                return;
            }

            const groups = getLaporanPersonGroups();
            const found = groups.find(g => g.nama.toLowerCase().replace(/\s+/g, ' ').trim() === q);

            if (found) {
                el.className = 'text-[10px] font-semibold text-emerald-700';
                el.textContent = `${found.items.length} formulir • 1 berkas`;
            } else {
                el.className = 'text-[10px] font-semibold text-amber-700';
                el.textContent = 'Nama baru';
            }
        }

        /** Segarkan status saat kategori atau data arsip berubah. */
        function refreshPelaporStatus() {
            const input = document.getElementById('wadah_pelapor');
            updatePelaporStatus(input ? input.value : '');
        }

        /* =====================================================================
           LANJUTKAN PENGISIAN — SATU NAMA, SATU BERKAS

           Setelah petugas menyimpan satu formulir, panel di bawah lembar
           menawarkan formulir berikutnya. Untuk Penanganan Pelanggaran
           urutannya baku (B.1 → B.3 → B.3.1 → B.4); untuk Penyelesaian
           Sengketa petugas bebas memilih blangko PSPP mana pun.

           Nomor formulir dan nama pelapor ikut dibawa supaya tidak perlu
           mengetik ulang, sehingga semua formulir orang yang sama tetap
           berkumpul dalam satu berkas arsip.
           ===================================================================== */


        function getFormFlowIndex(modelCode) {
            return FORM_FLOW_ORDER.indexOf(modelCode);
        }

        /**
         * Formulir yang SUDAH dimiliki nama pelapor/pemohon yang sedang diisi.
         *
         * Dipakai panel "Lanjutkan Pengisian" untuk menandai formulir mana
         * yang sudah tersimpan, sehingga petugas tahu apa yang masih kurang
         * tanpa harus membuka menu Arsip.
         */
        function getOwnedFormsForActivePerson() {
            const category = appState.activeLaporanCategory || 'pelanggaran';
            const nama = (document.getElementById('wadah_pelapor')?.value || '').trim();
            if (!nama || nama === '-') return { nama: '', models: [], total: 0 };

            const kunci = `${category}|${nama.toLowerCase().replace(/\s+/g, ' ').trim()}`;
            const models = [];
            let total = 0;
            appState.archives.forEach(item => {
                if (window.getPersonKey(item) !== kunci) return;
                total++;
                if (models.indexOf(item.model) === -1) models.push(item.model);
            });
            return { nama, models, total };
        }

        /**
         * Isi dropdown "Lanjutkan ke formulir yang diinginkan" dengan SEMUA
         * formulir pada kategori aktif. Tanda:
         *   ●  formulir yang sedang terbuka
         *   ✓  formulir yang sudah tersimpan untuk nama tersebut
         */
        function renderContinueFormSelect(ownedModels) {
            const select = document.getElementById('continueFormSelect');
            if (!select) return;

            const category = appState.activeLaporanCategory || 'pelanggaran';
            const models = window.getAllModelsByCategory(category);
            const aktif = appState.activeFormModel;

            // Pertahankan pilihan petugas bila masih sah, supaya panel yang
            // disegarkan saat mengetik nama tidak mengembalikan dropdown ke
            // formulir yang sedang dibuka.
            const dipilihSebelumnya = select.value;
            const bolehPertahankan =
                dipilihSebelumnya &&
                dipilihSebelumnya !== aktif &&
                models.some(m => m.code === dipilihSebelumnya);

            select.innerHTML = '';
            models.forEach(m => {
                const sudah = ownedModels.indexOf(m.code) !== -1;
                const tanda = m.code === aktif ? '● ' : (sudah ? '✓ ' : '');
                // Judul ringkas: buang awalan "Formulir Model/PSPP" yang sudah
                // diwakili kode di depan.
                const judul = String(m.label || '').split('—').slice(1).join('—').trim() || m.label;

                const opt = document.createElement('option');
                opt.value = m.code;
                opt.textContent = `${tanda}${getModelShortLabel(m.code)} — ${judul}`;
                select.appendChild(opt);
            });

            select.value = bolehPertahankan ? dipilihSebelumnya : aktif;
            if (!select.value) select.value = aktif;
        }

        /**
         * Panel lanjutan: berlaku untuk KEDUA kategori.
         *
         * Untuk Penanganan Pelanggaran, penanda langkah B.1 → B.3 → B.3.1 → B.4
         * tetap ditampilkan karena formulir itu memang berurutan. Untuk
         * Penyelesaian Sengketa (blangko PSPP) alur baku tidak ada — petugas
         * bebas memilih blangko mana pun lewat dropdown.
         */
        function renderFormStepFlow() {
            const panel = document.getElementById('nextFormStepPanel');
            if (!panel) return;

            const isPelanggaran = appState.activeLaporanCategory !== 'sengketa';
            const current = appState.activeFormModel;
            const idx = getFormFlowIndex(current);
            const isLast = idx === FORM_FLOW_ORDER.length - 1;

            // Ringkasan berkas milik nama yang sedang diisi
            const owned = getOwnedFormsForActivePerson();
            renderContinueFormSelect(owned.models);

            const badge = document.getElementById('nextFormStepBadge');
            if (badge) {
                if (isPelanggaran && idx >= 0) {
                    badge.innerText = `Langkah ${idx + 1} dari ${FORM_FLOW_ORDER.length}`;
                } else if (owned.total > 0) {
                    badge.innerText = `${owned.total} formulir tersimpan`;
                } else {
                    badge.innerText = 'Berkas baru';
                }
            }

            const status = document.getElementById('personFormStatus');
            if (status) {
                if (!owned.nama) {
                    status.innerHTML = '<i class="fa-solid fa-circle-info text-slate-400 mr-1"></i> Ketik <strong>nama pelapor/pemohon</strong> lebih dulu — semua formulir dengan nama yang sama akan tersimpan dalam satu berkas.';
                } else if (owned.total === 0) {
                    status.innerHTML = `<i class="fa-solid fa-folder-plus text-slate-400 mr-1"></i> Belum ada formulir tersimpan untuk <strong>${window.escapeHtmlText(owned.nama)}</strong>. Formulir pertama yang disimpan menjadi berkas nama ini.`;
                } else {
                    // Daftar formulir dibatasi supaya teks status tidak
                    // memanjang saat berkas sudah berisi banyak blangko.
                    const semua = owned.models.map(c => getModelShortLabel(c));
                    const tampil = semua.slice(0, 6).join(', ');
                    const sisa = semua.length > 6 ? ` +${semua.length - 6} lainnya` : '';
                    status.innerHTML = `<i class="fa-solid fa-folder-open text-emerald-600 mr-1"></i> Berkas <strong>${window.escapeHtmlText(owned.nama)}</strong>: ${owned.total} formulir tersimpan (${window.escapeHtmlText(tampil)}${sisa}). Menyimpan formulir yang sama akan <strong>memperbarui</strong> berkas itu, bukan menambah baris baru.`;
                }
            }

            // Alat alur berurutan hanya relevan untuk Penanganan Pelanggaran
            const tools = document.getElementById('pelanggaranFlowTools');
            if (tools) tools.classList.toggle('hidden', !isPelanggaran);

            const btnNext = document.getElementById('btnNextFormStep');
            const btnLabel = document.getElementById('btnNextFormStepLabel');
            const btnPrev = document.getElementById('btnPrevFormStep');
            const btnFinish = document.getElementById('btnFinishFormFlow');
            const hint = document.getElementById('nextFormStepHint');

            if (!isPelanggaran) {
                // Sengketa: tidak ada urutan baku, cukup tombol selesai.
                if (btnNext) btnNext.classList.add('hidden');
                if (btnPrev) btnPrev.classList.add('hidden');
                if (btnFinish) btnFinish.classList.remove('hidden');
                if (hint) {
                    hint.innerText = `Formulir aktif: ${getModelShortLabel(current)}. Pilih blangko lain yang diinginkan, atau tutup berkas dengan "Selesai & Buka Cetak".`;
                }
            } else if (isLast) {
                if (btnNext) btnNext.classList.add('hidden');
                if (btnFinish) btnFinish.classList.remove('hidden');
                if (hint) hint.innerText = 'Semua formulir pada alur ini sudah selesai. Buka pusat cetak untuk mengunduh atau mencetak.';
            } else {
                if (btnNext) btnNext.classList.remove('hidden');
                if (btnFinish) btnFinish.classList.add('hidden');
                const nextCode = FORM_FLOW_ORDER[idx + 1];
                if (btnLabel) {
                    btnLabel.innerText = `Lanjut ke Formulir ${getModelShortLabel(nextCode)}`;
                }
                if (hint) {
                    hint.innerText = `Formulir aktif: ${getModelShortLabel(current)}. Simpan dulu, lalu lanjut ke ${getModelShortLabel(nextCode)} atau kembali untuk memperbaiki.`;
                }
            }

            // Tombol kembali: muncul bila bukan di formulir pertama (B.1)
            if (btnPrev) {
                if (!isPelanggaran || idx <= 0) {
                    btnPrev.classList.add('hidden');
                } else {
                    btnPrev.classList.remove('hidden');
                    const prevCode = FORM_FLOW_ORDER[idx - 1];
                    const prevLabel = document.getElementById('btnPrevFormStepLabel');
                    if (prevLabel) prevLabel.innerText = `Kembali ke Formulir ${getModelShortLabel(prevCode)}`;
                }
            }

            // Warnai jejak langkah: selesai, aktif, belum
            panel.querySelectorAll('#formStepTrail [data-step-code]').forEach(el => {
                const code = el.getAttribute('data-step-code');
                const pos = getFormFlowIndex(code);
                if (pos < idx) {
                    el.className = 'px-2.5 py-1 rounded border border-emerald-200 bg-emerald-50 text-emerald-700';
                } else if (pos === idx) {
                    el.className = 'px-2.5 py-1 rounded border-2 border-sentra-red bg-red-50/40 text-sentra-red';
                } else {
                    el.className = 'px-2.5 py-1 rounded border border-slate-200 bg-white text-slate-400';
                }
            });
        }

        /** Tombol "Lanjutkan": pindah ke formulir yang dipilih di dropdown. */
        function lanjutkanKeFormulirTerpilih() {
            const select = document.getElementById('continueFormSelect');
            const target = select ? select.value : '';
            if (!target) return;
            if (target === appState.activeFormModel) {
                showToast(`Formulir ${getModelShortLabel(target)} sudah terbuka.`);
                return;
            }
            jumpToFormStep(target);
        }


        function getModelShortLabel(code) {
            const label = {
                B1: 'B.1', B3: 'B.3', B3_1: 'B.3.1', B4: 'B.4',
                PSPP1: 'PSPP 1', PSPP2: 'PSPP 2', PSPP3: 'PSPP 3'
            }[code];
            if (label) return label;
            // Sisa blangko PSPP (4…27): tulis dengan spasi supaya seragam
            // dengan PSPP 1–3, bukan kode mentah "PSPP12".
            const cocok = /^PSPP(\d+)$/.exec(String(code || ''));
            if (cocok) return `PSPP ${cocok[1]}`;
            return code;
        }

        /**
         * Pindah ke formulir lain pada kategori aktif.
         *
         * Untuk Penanganan Pelanggaran ini berarti B.1 ↔ B.3 ↔ B.3.1 ↔ B.4
         * (kedua arah). Untuk Penyelesaian Sengketa, petugas bebas memilih
         * blangko PSPP mana pun — tidak ada urutan baku.
         *
         * Formulir yang sedang diisi disimpan dulu (silent) dan identitas
         * pelapor (nomor, nama, tanggal, penerima) dibawa ke formulir tujuan
         * supaya tidak perlu mengetik ulang dan identitas tidak terpecah.
         * Cocok untuk membenarkan identitas yang salah di formulir sebelumnya.
         */
        async function jumpToFormStep(targetCode) {
            if (!targetCode || targetCode === appState.activeFormModel) return;

            // Formulir tujuan harus berada pada kategori yang sama, supaya
            // berkas satu nama tidak berpindah kategori tanpa disadari.
            const kategoriAktif = appState.activeLaporanCategory || 'pelanggaran';
            if (window.getCategoryForModel(targetCode) !== kategoriAktif) return;

            const idx = getFormFlowIndex(appState.activeFormModel);
            const targetIdx = getFormFlowIndex(targetCode);

            // Simpan dulu formulir yang sedang diisi supaya tidak hilang
            const carriedNomor = document.getElementById('wadah_nomor')?.value || '';
            const carriedPelapor = document.getElementById('wadah_pelapor')?.value || '';
            const carriedTanggal = document.getElementById('wadah_tanggal')?.value || '';
            const carriedPenerima = document.getElementById('wadah_penerima')?.value || '';

            // Formulir yang benar-benar masih kosong tidak perlu disimpan;
            // kalau tidak, arsip terisi berkas tanpa isi setiap kali pindah.
            const sudahDiisi = !!(carriedPelapor.trim() && carriedPelapor.trim() !== '-');
            if (sudahDiisi) {
                const saved = await window.saveDirectWorkspaceSheetToArchive({ silent: true });
                if (!saved) return;
            }

            window.openSpecificForm(targetCode);

            const setValue = (id, val) => {
                const el = document.getElementById(id);
                if (el) el.value = val;
            };
            setValue('wadah_nomor', carriedNomor);
            setValue('wadah_pelapor', carriedPelapor);
            setValue('wadah_tanggal', carriedTanggal);
            setValue('wadah_penerima', carriedPenerima);

            window.syncWadahMetadataToSheet('nomor', carriedNomor);
            window.syncWadahMetadataToSheet('pelapor', carriedPelapor);
            window.syncWadahMetadataToSheet('tanggal', carriedTanggal);
            if (carriedPenerima) window.syncWadahMetadataToSheet('penerima', carriedPenerima);
            refreshPelaporStatus();

            renderFormStepFlow();
            const arah = targetIdx > idx && targetIdx >= 0 ? 'Lanjut ke' : 'Pindah ke';
            showToast(`${arah} ${getModelShortLabel(targetCode)}. Identitas pelapor ikut dibawa — periksa kembali sebelum menyimpan.`);

            // Gulir ke atas lembar kerja agar petugas langsung melihat formulir baru
            const workspace = document.getElementById('directDocumentWorkspaceContainer');
            if (workspace && workspace.scrollIntoView) {
                workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        /** Langkah berikutnya dalam alur formulir. */
        function goToNextFormStep() {
            const idx = getFormFlowIndex(appState.activeFormModel);
            if (idx < 0 || idx >= FORM_FLOW_ORDER.length - 1) return;
            jumpToFormStep(FORM_FLOW_ORDER[idx + 1]);
        }

        /** Kembali ke formulir sebelumnya dalam alur (untuk memperbaiki identitas/data). */
        function goToPreviousFormStep() {
            const idx = getFormFlowIndex(appState.activeFormModel);
            if (idx <= 0) return;
            jumpToFormStep(FORM_FLOW_ORDER[idx - 1]);
        }

        /** Tutup berkas: simpan formulir aktif lalu buka pusat cetak. */
        async function finishFormFlow() {
            const kategori = appState.activeLaporanCategory || 'pelanggaran';
            const model = appState.activeFormModel;

            // Pastikan isian terakhir ikut tersimpan sebelum berpindah menu.
            const pelapor = (document.getElementById('wadah_pelapor')?.value || '').trim();
            if (pelapor && pelapor !== '-') {
                await window.saveDirectWorkspaceSheetToArchive({ silent: true });
            }

            showToast('Berkas selesai. Membuka pusat cetak...');
            window.switchMenu('cetak');
            window.openPrintCategory(kategori);
            window.setPrintModelTab(model);
        }

export {
  getLaporanPersonGroups, filterPersonGroups, showPelaporSuggestions,
  hidePelaporSuggestions, pickPelaporSuggestion, handlePelaporKeydown,
  handlePelaporInput, updatePelaporStatus, refreshPelaporStatus,
  getFormFlowIndex, getOwnedFormsForActivePerson,
  renderContinueFormSelect, renderFormStepFlow,
  lanjutkanKeFormulirTerpilih, getModelShortLabel, jumpToFormStep,
  goToNextFormStep, goToPreviousFormStep, finishFormFlow,
};
