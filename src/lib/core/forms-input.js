/* Formulir input terstruktur, skema field, dan panel kiri. */

import { appState, GRUP_NAMA, GRUP_DARI_FIELD } from "./state.js";
import {
  pasangDengarPsppEditor,
  renderLaporanStructuredFormPspp,
} from "./pspp-host.js";

        function populateLaporanFormDropdown(category) {
            const select = document.getElementById('modelBSelectDropdown');
            const label = document.getElementById('labelDropdownFormSelect');
            if (!select) return;
            select.innerHTML = '';

            if (label) {
                label.innerText = category === 'pelanggaran'
                    ? 'Pilih Format Formulir Penanganan Pelanggaran:'
                    : 'Pilih Format Formulir Penyelesaian Sengketa:';
            }

            const models = window.getAllModelsByCategory(category);
            models.forEach(m => {
                const opt = document.createElement('option');
                opt.value = m.code;
                opt.textContent = m.label;
                if (m.code === appState.activeFormModel) opt.selected = true;
                select.appendChild(opt);
            });
        }

        function openLaporanCategory(category) {
            appState.activeLaporanCategory = category;
            window.switchMenu('laporan');

            const btnPel = document.getElementById('btnCatPelanggaran');
            const btnSgk = document.getElementById('btnCatSengketa');
            const iconPel = document.getElementById('iconCatPelanggaran');
            const iconSgk = document.getElementById('iconCatSengketa');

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
            const currentValid = models.some(m => m.code === appState.activeFormModel);
            const targetModel = currentValid ? appState.activeFormModel : (models[0]?.code || 'B1');

            populateLaporanFormDropdown(category);
            window.refreshPelaporStatus();
            openSpecificForm(targetModel);
        }

        function openSpecificForm(modelCode) {
            appState.activeFormModel = modelCode;
            const dropdown = document.getElementById('modelBSelectDropdown');
            if (dropdown) dropdown.value = modelCode;

            const titleEl = document.getElementById('activeFormHeaderTitle');
            if (titleEl) {
                titleEl.innerText = window.getModelLabelByCode(modelCode);
            }

            // Tombol unduh menyebut ukuran kertas yang benar: seluruh dokumen
            // SENTRA — termasuk blangko PSPP — dicetak di kertas F4. Label
            // yang salah membuat petugas ragu hasil cetaknya.
            const pdfLabel = document.getElementById('btnUnduhPdfLabel');
            if (pdfLabel) {
                pdfLabel.innerText = 'Unduh PDF (F4)';
            }

            window.loadSheetIntoDirectWorkspace(modelCode);
            window.renderFormStepFlow();
            window.applyWadahMetadataToCurrentSheet();
        }

        /* =====================================================================
           FORMULIR ISIAN TERSTRUKTUR + PRATINJAU LANGSUNG

           Sejak pratinjau F4 dibuat baca-saja, seluruh pengisian formulir
           bawaan (B.1, B.3, B.3.1, B.4) dan blangko PSPP dilakukan lewat
           panel kiri. Setiap kolom di panel itu terhubung ke span
           [data-field="…"] pada lembar, jadi hasil ketikan langsung tampil
           di pratinjau tanpa perlu mengetik di atas kertas.
           ===================================================================== */

        const LAPORAN_FORM_SCHEMAS = {
            B1: [
                {
                    title: 'Identitas Laporan',
                    fields: [
                        { key: 'nomor', label: 'Nomor Laporan', type: 'text', span: 2, placeholder: 'Contoh: 001/LP/PL/Kota-Pasuruan/…' }
                    ]
                },
                {
                    title: '1. Identitas Pelapor',
                    fields: [
                        { key: 'pelapor_nama', label: 'Nama', type: 'text', placeholder: 'Nama lengkap pelapor' },
                        { key: 'pelapor_ttl', label: 'Tempat / Tanggal Lahir', type: 'text', placeholder: 'Contoh: Pasuruan, 1 Januari 1990' },
                        { key: 'pelapor_jk', label: 'Jenis Kelamin', type: 'select', options: ['Laki-laki', 'Perempuan'] },
                        { key: 'pelapor_pekerjaan', label: 'Pekerjaan', type: 'text' },
                        { key: 'pelapor_wni', label: 'Kewarganegaraan', type: 'text', placeholder: 'WNI / WNA' },
                        { key: 'pelapor_alamat', label: 'Alamat', type: 'textarea', span: 2 },
                        { key: 'pelapor_hp', label: 'No. Telp / HP', type: 'text' },
                        { key: 'pelapor_email', label: 'E-Mail', type: 'text' }
                    ]
                },
                {
                    title: '2. Identitas Terlapor',
                    fields: [
                        { key: 'terlapor_nama', label: 'Nama', type: 'text' },
                        { key: 'terlapor_hp', label: 'No. Telp / HP', type: 'text' },
                        { key: 'terlapor_alamat', label: 'Alamat', type: 'textarea', span: 2 }
                    ]
                },
                {
                    title: '3. Peristiwa yang Dilaporkan',
                    fields: [
                        { key: 'peristiwa_nama', label: 'Peristiwa', type: 'text', span: 2 },
                        { key: 'peristiwa_tempat', label: 'Tempat Kejadian', type: 'text', span: 2 },
                        { key: 'peristiwa_tgl_kejadian', label: 'Hari & Tanggal Kejadian', type: 'text' },
                        { key: 'peristiwa_tgl_diketahui', label: 'Hari & Tanggal Diketahui', type: 'text' }
                    ]
                },
                {
                    title: '4. Saksi-saksi',
                    fields: [
                        { key: 'saksi1_nama', label: 'Saksi 1 — Nama', type: 'text' },
                        { key: 'saksi1_hp', label: 'Saksi 1 — No. Telp / HP', type: 'text' },
                        { key: 'saksi1_alamat', label: 'Saksi 1 — Alamat', type: 'text', span: 2 },
                        { key: 'saksi2_nama', label: 'Saksi 2 — Nama', type: 'text' },
                        { key: 'saksi2_hp', label: 'Saksi 2 — No. Telp / HP', type: 'text' },
                        { key: 'saksi2_alamat', label: 'Saksi 2 — Alamat', type: 'text', span: 2 },
                        { key: 'saksi3_nama', label: 'Saksi 3 — Nama', type: 'text' },
                        { key: 'saksi3_hp', label: 'Saksi 3 — No. Telp / HP', type: 'text' },
                        { key: 'saksi3_alamat', label: 'Saksi 3 — Alamat', type: 'text', span: 2 }
                    ]
                },
                {
                    title: '5. Bukti-Bukti',
                    fields: [
                        { key: 'bukti_a', label: 'Bukti a', type: 'text', span: 2 },
                        { key: 'bukti_b', label: 'Bukti b', type: 'text', span: 2 }
                    ]
                },
                {
                    title: '6. Uraian Singkat Kejadian',
                    fields: [
                        { key: 'uraian', label: 'Uraian kronologis', type: 'textarea', span: 2, rows: 6 }
                    ]
                },
                {
                    title: '7. Tempat, Tanggal & Tanda Tangan',
                    fields: [
                        { key: 'dilaporkan_di', label: 'Dilaporkan di', type: 'text' },
                        { key: 'dilaporkan_pukul', label: 'Pukul', type: 'text' },
                        { key: 'tanggal', label: 'Hari & Tanggal Laporan', type: 'text', span: 2 },
                        { key: 'penerima', label: 'Nama Penerima Laporan', type: 'text' }
                    ]
                }
            ],
            B3: [
                {
                    title: 'Identitas Penerima Laporan',
                    fields: [
                        { key: 'nomor', label: 'Nomor Tanda Bukti', type: 'text', span: 2 },
                        { key: 'pelapor', label: 'Nama', type: 'text' },
                        { key: 'ttl', label: 'Tempat / Tanggal Lahir', type: 'text' },
                        { key: 'hp', label: 'No. Telp / HP', type: 'text' },
                        { key: 'waktu', label: 'Waktu', type: 'text' },
                        { key: 'alamat', label: 'Alamat', type: 'textarea', span: 2 },
                        { key: 'tanggal', label: 'Hari & Tanggal', type: 'text' }
                    ]
                },
                {
                    title: 'Dokumen yang Disampaikan',
                    fields: [
                        { key: 'dok1', label: 'Dokumen 1 — Bentuk', type: 'text', span: 2 },
                        { key: 'dok1_jml', label: 'Dokumen 1 — Jumlah', type: 'text' },
                        { key: 'bukti_a', label: 'Dokumen 2 — Bentuk', type: 'text', span: 2 },
                        { key: 'dok2_jml', label: 'Dokumen 2 — Jumlah', type: 'text' },
                        { key: 'bukti_b', label: 'Dokumen 3 — Bentuk', type: 'text', span: 2 },
                        { key: 'dok3_jml', label: 'Dokumen 3 — Jumlah', type: 'text' }
                    ]
                },
                {
                    title: 'Tempat, Tanggal & Tanda Tangan',
                    fields: [
                        { key: 'tempat_tgl_ttd', label: 'Tempat & Tanggal', type: 'text', span: 2 },
                        { key: 'penerima', label: 'Nama Penerima Laporan', type: 'text' }
                    ]
                }
            ],
            B4: [
                {
                    title: 'Tujuan Pencabutan',
                    fields: [
                        { key: 'di_tempat', label: 'Ditujukan ke (di)', type: 'text', span: 2 }
                    ]
                },
                {
                    title: 'Isi Pencabutan Laporan',
                    fields: [
                        { key: 'hari_lapor', label: 'Hari Laporan', type: 'text' },
                        { key: 'tanggal', label: 'Tanggal Laporan', type: 'text' },
                        { key: 'nomor', label: 'Nomor Tanda Bukti Penyampaian Laporan', type: 'text', span: 2 },
                        { key: 'alasan', label: 'Alasan Pencabutan', type: 'textarea', span: 2, rows: 4 }
                    ]
                },
                {
                    title: 'Tanda Tangan',
                    fields: [
                        { key: 'tempat_tgl_ttd', label: 'Tempat & Tanggal', type: 'text', span: 2 },
                        { key: 'pelapor', label: 'Nama Pelapor', type: 'text' }
                    ]
                }
            ]
        };

        function renderLaporanFormField(field) {
            const id = `laporanField_${field.key}`;
            const full = field.span === 2 ? ' sentra-form-field--full' : '';
            const attr = `id="${window.escapeHtmlText(id)}" data-form-field="${window.escapeHtmlText(field.key)}" oninput="syncStructuredFieldToSheet(this)"`;
            let control = '';
            if (field.type === 'textarea') {
                control = `<textarea ${attr} rows="${Number(field.rows) || 3}" class="sentra-form-input" placeholder="${window.escapeHtmlText(field.placeholder || '')}"></textarea>`;
            } else if (field.type === 'select') {
                control = `<select ${attr} class="sentra-form-input">
                    <option value="">— Pilih —</option>
                    ${(field.options || []).map((opt) => `<option value="${window.escapeHtmlText(opt)}">${window.escapeHtmlText(opt)}</option>`).join('')}
                </select>`;
            } else {
                control = `<input type="text" ${attr} class="sentra-form-input" placeholder="${window.escapeHtmlText(field.placeholder || '')}">`;
            }
            // Nomor urut tambahan di kiri tidak ditampilkan.
            const numHtml = '';
            const numbered = '';
            return `<div class="sentra-form-field${full}${numbered}">
                ${numHtml}
                <label for="${window.escapeHtmlText(id)}" class="sentra-form-label">${window.escapeHtmlText(field.label)}</label>
                ${control}
            </div>`;
        }

        // B.3.1 memakai susunan isian yang sama dengan B.3.
        LAPORAN_FORM_SCHEMAS.B3_1 = LAPORAN_FORM_SCHEMAS.B3;

        const SENTRA_UNIFIED_F4_FORMS = ["B1", "B3", "B3_1", "B4", "PSPP1", "PSPP2", "PSPP3", "PSPP4", "PSPP5", "PSPP6", "PSPP7", "PSPP10", "PSPP11", "PSPP12", "PSPP13", "PSPP14", "PSPP15", "PSPP16", "PSPP17", "PSPP18", "PSPP19", "PSPP20", "PSPP21", "PSPP22", "PSPP23", "PSPP24", "PSPP25", "PSPP26", "PSPP27"];

        function renderLaporanStructuredForm(modelCode) {
            const host = document.getElementById('laporanStructuredForm');
            if (!host) return;
            const wsGrid = document.getElementById('laporanWorkspaceGrid');

            const badge = document.getElementById('laporanFormModelBadge');
            if (badge) {
                badge.innerText = modelCode === 'B3_1'
                    ? 'B.3.1'
                    : String(modelCode || '').replace('UPLOAD_', 'UPLOAD');
            }

            // Template kustom/unggahan tidak punya skema isian; biarkan
            // petugas mengisi langsung pada pratinjau (tetap bisa diketik).
            const kustom = !!appState.replacedForms[modelCode]
                || appState.customTemplates.some((t) => t.code === modelCode);
            if (kustom) {
                if (wsGrid) wsGrid.classList.remove('pspp-full-mode');
                host.innerHTML = `
                    <div class="sentra-form-empty">
                        <i class="fa-solid fa-circle-info"></i>
                        <p>Template kustom ini tidak memiliki skema isian terstruktur. Silakan isi langsung pada pratinjau di sebelah kanan.</p>
                    </div>`;
                return;
            }

            const normCode = String(modelCode || '').trim().toUpperCase();
            if (SENTRA_UNIFIED_F4_FORMS.includes(normCode)) {
                pasangDengarPsppEditor();
                if (wsGrid) wsGrid.classList.add('pspp-full-mode');
                const formKey = normCode.toLowerCase();
                const src = '/sentra/pspp-editor.html?form=' + encodeURIComponent(formKey);
                const existing = host.querySelector('iframe#psppEditorFrame');
                if (window.__SENTRA_PSPP_EDITOR_HTML__) {
                    if (!existing) {
                        const fr = document.createElement('iframe');
                        fr.id = 'psppEditorFrame';
                        fr.title = 'Editor Input Laporan SENTRA F4';
                        fr.style.cssText = 'display:block;width:100%;height:82vh;min-height:760px;border:0;background:#fff;';
                        fr.srcdoc = window.__SENTRA_PSPP_EDITOR_HTML__;
                        fr.addEventListener('load', function () {
                            try { fr.contentWindow.postMessage({ type: 'SENTRA_EDITOR_SELECT_FORM', form: formKey }, '*'); } catch (e) {}
                        });
                        host.innerHTML = '';
                        host.appendChild(fr);
                    } else {
                        try { existing.contentWindow.postMessage({ type: 'SENTRA_EDITOR_SELECT_FORM', form: formKey }, '*'); } catch (e) {}
                    }
                } else if (!existing) {
                    const fr = document.createElement('iframe');
                    fr.id = 'psppEditorFrame';
                    fr.title = 'Editor Input Laporan SENTRA F4';
                    fr.src = src;
                    fr.style.cssText = 'display:block;width:100%;height:82vh;min-height:760px;border:0;background:#fff;';
                    fr.addEventListener('load', function () {
                        try { fr.contentWindow.postMessage({ type: 'SENTRA_EDITOR_SELECT_FORM', form: formKey }, '*'); } catch (e) {}
                    });
                    host.innerHTML = '';
                    host.appendChild(fr);
                } else {
                    try { existing.contentWindow.postMessage({ type: 'SENTRA_EDITOR_SELECT_FORM', form: formKey }, '*'); } catch (e) {}
                }
                return;
            }

            if (wsGrid) wsGrid.classList.remove('pspp-full-mode');

            const schema = LAPORAN_FORM_SCHEMAS[modelCode];
            if (!schema) {
                if (window.isPsppModel(modelCode)) {
                    renderLaporanStructuredFormPspp(host, modelCode);
                } else {
                    host.innerHTML = `
                        <div class="sentra-form-empty">
                            <i class="fa-solid fa-circle-info"></i>
                            <p>Formulir ini belum memiliki skema isian. Silakan isi langsung pada pratinjau di sebelah kanan.</p>
                        </div>`;
                }
                return;
            }

            host.innerHTML = schema.map((section) => `
                <section class="sentra-form-section">
                    <h4 class="sentra-form-section-title">${window.escapeHtmlText(section.title)}</h4>
                    <div class="sentra-form-grid">
                        ${section.fields.map(renderLaporanFormField).join('')}
                    </div>
                </section>
            `).join('');

            host.querySelectorAll('[data-form-field]').forEach((input) => {
                const key = input.getAttribute('data-form-field');
                const value = window.ambilNilaiFieldLembar(key);
                if (input.tagName === 'SELECT') {
                    if (value && !Array.from(input.options).some((opt) => opt.value === value)) {
                        const opt = document.createElement('option');
                        opt.value = value;
                        opt.textContent = value;
                        input.appendChild(opt);
                    }
                }
                input.value = value;
            });
        }

        function pasangNilaiSelectWadah(select, value) {
            if (!select) return;
            if (value && !Array.from(select.options).some((opt) => opt.value === value)) {
                const opt = document.createElement('option');
                opt.value = value;
                opt.textContent = value;
                select.appendChild(opt);
            }
            select.value = value;
        }

        /** Ketikan pada panel kiri langsung ditulis ke lembar pratinjau. */
        function syncStructuredFieldToSheet(input) {
            const key = input?.getAttribute('data-form-field');
            if (!key) return;
            const value = input.value;
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;

            container.querySelectorAll(`[data-field="${key}"]`).forEach((el) => window.tulisIsian(el, value));

            // Nama pelapor/penerima: satu nama untuk semua kolom (GRUP_NAMA).
            const grup = GRUP_DARI_FIELD.get(key);
            if (grup) {
                window.tulisNamaKeGrup(grup, value);
                const host = document.getElementById('laporanStructuredForm');
                if (host) {
                    (GRUP_NAMA[grup] || []).forEach((fieldKey) => {
                        if (fieldKey === key) return;
                        host.querySelectorAll(`[data-form-field="${fieldKey}"]`).forEach((lain) => {
                            if (lain.value !== value) lain.value = value;
                        });
                    });
                }
                if (grup === 'pelapor') {
                    const w = document.getElementById('wadah_pelapor');
                    if (w && w.value !== value) w.value = value;
                    // Perbarui status berkas & alur langkah mengikuti nama.
                    if (typeof refreshPelaporStatus === 'function') window.refreshPelaporStatus();
                    if (typeof renderFormStepFlow === 'function') window.renderFormStepFlow();
                } else if (grup === 'penerima') {
                    pasangNilaiSelectWadah(document.getElementById('wadah_penerima'), value);
                }
            }

            if (key === 'nomor') {
                const w = document.getElementById('wadah_nomor');
                if (w && w.value !== value) w.value = value;
            } else if (key === 'tanggal') {
                const w = document.getElementById('wadah_tanggal');
                if (w && w.value !== value) w.value = value;
            }

            // Auto-save ke localStorage (debounced) agar data tidak hilang saat refresh/internet mati.
            if (typeof window.autoSaveForm === 'function' && appState.activeFormModel) {
                window.autoSaveForm(appState.activeFormModel);
            }
            if (typeof window.scheduleSentraArchiveAutosave === 'function') {
                window.scheduleSentraArchiveAutosave();
            }
        }

        /** Isi ulang panel terstruktur dari isi lembar pratinjau. */
        function refreshStructuredFormValues() {
            const host = document.getElementById('laporanStructuredForm');
            if (!host) return;
            host.querySelectorAll('[data-form-field]').forEach((input) => {
                const key = input.getAttribute('data-form-field');
                const value = window.ambilNilaiFieldLembar(key);
                if (input.tagName === 'SELECT') {
                    if (value && !Array.from(input.options).some((opt) => opt.value === value)) {
                        const opt = document.createElement('option');
                        opt.value = value;
                        opt.textContent = value;
                        input.appendChild(opt);
                    }
                }
                if (input.value !== value) input.value = value;
            });
        }

        /** Buka/tutup panel pratinjau F4 di sebelah kanan. */
        function toggleLaporanPreview(force) {
            const body = document.getElementById('laporanPreviewBody');
            const panel = document.getElementById('laporanPreviewPanel');
            const form = document.getElementById('laporanFormPanel');
            const label = document.getElementById('laporanPreviewToggleLabel');
            const icon = document.querySelector('#laporanPreviewToggle i');
            if (!body) return;

            const buka = typeof force === 'boolean' ? force : body.classList.contains('hidden');
            body.classList.toggle('hidden', !buka);
            if (panel) {
                panel.classList.toggle('col-span-12', !buka);
                panel.classList.toggle('col-span-7', buka);
            }
            if (form) {
                form.classList.toggle('col-span-12', !buka);
                form.classList.toggle('col-span-5', buka);
            }
            if (label) label.textContent = buka ? 'Tutup' : 'Lihat';
            if (icon) icon.className = buka ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
        }

export {
  populateLaporanFormDropdown, openLaporanCategory, openSpecificForm,
  LAPORAN_FORM_SCHEMAS, renderLaporanFormField,
  SENTRA_UNIFIED_F4_FORMS, renderLaporanStructuredForm,
  pasangNilaiSelectWadah, syncStructuredFieldToSheet,
  refreshStructuredFormValues, toggleLaporanPreview,
};
