/* Lembar kerja langsung: muat template, wadah metadata, validasi, snapshot. */

import {
  appState,
  KELAS_TOMBOL_HAPUS_BARIS,
  GRUP_NAMA,
  GRUP_DARI_FIELD,
  KEMBAR_DARI_FIELD,
  WADAH_DARI_GRUP,
  LABEL_FIELD_WAJIB_LAPORAN,
} from "./state.js";
import { v, showToast } from "./utils.js";
import {
  attachDotFieldBehavior,
  attachPsppFieldBehavior,
  attachSheetPasteCleanup,
  normalizeDotField,
} from "./dom-input.js";
import { attachDstAutoBehavior, simpanPristinBarisDst } from "./dst-behaviors.js";
import {
  attachHapusBarisBehavior,
  attachTabelAutoBehavior,
  pasangTombolHapusBaris,
  simpanPristinBarisTabel,
} from "./table-behaviors.js";
import {
  renderEvidenceImageThumbnails,
  toggleAttachedImagesOnSheet,
} from "./evidence-stamp.js";
import { generateOfficialDocumentHTML } from "./forms-model-b.js";
import { renderPsppDocument } from "./pspp-render.js";

        function loadSheetIntoDirectWorkspace(modelCode) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;

            // Pratinjau F4 bersifat BACA-SAJA untuk formulir bawaan dan
            // blangko PSPP: seluruh pengisian dilakukan lewat panel formulir
            // terstruktur di kiri. Ini mencegah kesalahan ketik saat petugas
            // mengklik meleset di atas kertas. Template kustom/unggahan tetap
            // bisa diketik langsung karena tidak punya skema isian.
            const templateKustom = !!appState.replacedForms[modelCode]
                || appState.customTemplates.some((t) => t.code === modelCode);
            const pakaiFormTerstruktur = !templateKustom
                && (!!window.LAPORAN_FORM_SCHEMAS[modelCode] || window.isPsppModel(modelCode));
            container.contentEditable = pakaiFormTerstruktur ? 'false' : 'true';

            // Formulir baru harus KOSONG (isian bertitik muncul) supaya
            // petugas mengetik datanya sendiri dari awal. Dulu di sini ada
            // data contoh ("Budi Santoso", nomor 001/LP/PL/…) yang membuat
            // lembar terbuka sudah terisi — petugas mengira tidak bisa
            // mengetik karena ketikannya menyisip di tengah teks contoh.
            // Isian hanya diambil dari bar wadah bila memang sudah diketik.
            const wadah = (id) => document.getElementById(id)?.value || '';
            const defaultData = {
                nomor: wadah('wadah_nomor'),
                nomor_tbpl: wadah('wadah_nomor'),
                pelapor_nama: wadah('wadah_pelapor'),
                nama: wadah('wadah_pelapor'),
                pemohon: wadah('wadah_pelapor'),
                ttd_pelapor: wadah('wadah_pelapor'),
                ttd_pemohon: wadah('wadah_pelapor'),
                dilaporkan_tgl: wadah('wadah_tanggal'),
                haritgl: wadah('wadah_tanggal'),
                tgl_lapor: wadah('wadah_tanggal'),
                tanggal: wadah('wadah_tanggal'),
                ttd_penerima: wadah('wadah_penerima')
            };

            // PSPP langsung tampil di panel kanan: pastikan template dirender.
            // Jika generateOfficialDocumentHTML mengembalikan kosong (mis. template
            // tidak ditemukan), fallback ke renderPsppDocument agar pratinjau
            // langsung tampil tanpa perlu mengisi panel kiri.
            const htmlPspp = window.isPsppModel(modelCode) ? renderPsppDocument(modelCode, defaultData) : '';
            const html = generateOfficialDocumentHTML(modelCode, defaultData);
            container.innerHTML = (html && html.trim()) ? html : htmlPspp;
            // Pastikan PSPP tampil langsung di panel kanan.
            if (window.isPsppModel(modelCode)) container.classList.add('pspp-active');
            else container.classList.remove('pspp-active');

            if (pakaiFormTerstruktur) {
                // Blangko PSPP membawa atribut contenteditable pada tiap isian.
                // Lepas atribut itu agar pratinjau benar-benar baca-saja.
                container.querySelectorAll('[contenteditable]').forEach((el) => {
                    el.removeAttribute('contenteditable');
                });
                // CATATAN: tidak memanggil kunciLebarFieldPspp agar pratinjau
                // tidak membuat spasi kosong panjang; isian normal dan spasi
                // mengikuti isi saat diisi.
            }

            if (!pakaiFormTerstruktur) {
                attachDotFieldBehavior(container);
                attachPsppFieldBehavior(container);
                attachSheetPasteCleanup(container);
                // Nama pelapor & penerima di lembar dikaitkan dengan bar wadah
                // (dua arah), supaya cukup diketik sekali.
                attachNamaTerkonek(container);
                // Bentuk ASLI setiap baris "… dst" disimpan dulu, supaya baris
                // baru yang diturunkan nanti identik dengan blangko aslinya.
                simpanPristinBarisDst(container);
                attachDstAutoBehavior(container);
                // Tabel daftar (alat bukti, buku register, agenda) menambah
                // barisnya sendiri begitu baris terakhir terisi.
                simpanPristinBarisTabel(container);
                attachTabelAutoBehavior(container);
                pasangTombolHapusBaris(container);
                attachHapusBarisBehavior(container);
            }
            toggleAttachedImagesOnSheet();

            // Terapkan nilai wadah indeks arsip (termasuk pelapor) ke lembar
            // yang baru dimuat, supaya nama yang sudah diketik di wadah_pelapor
            // langsung muncul di semua kolom pelapor di lembar F4 dan tidak
            // perlu ditulis dua kali.
            applyWadahMetadataToCurrentSheet();

            // Bangun panel isian terstruktur yang terhubung ke lembar ini.
            window.renderLaporanStructuredForm(modelCode);

            // Pulihkan data auto-save dari localStorage (jika ada) agar isian
            // yang sudah diketik sebelumnya tidak hilang saat refresh.
            if (typeof window.restoreAutoSaveForm === 'function') {
                window.restoreAutoSaveForm(modelCode);
            }
        }

        function resetCurrentSheetToTemplate() {
            if (typeof window.__sentraResetActiveEditor === 'function') window.__sentraResetActiveEditor();
            // Reset harus benar-benar "langsung dihapus semua": keluar dulu dari
            // autosave lokal, isian panel, foto bukti, editor PSPP, bar wadah dan
            // status kelengkapan, lalu render ulang lembar dari template kosong.
            // Tanpa urutan ini, nilai lama bisa "muncul kembali" lewat
            // restoreAutoSaveForm atau tetap melek di foto bukti.
            try {
                localStorage.removeItem('sentra_autosave_' + (appState && appState.activeFormModel ? appState.activeFormModel : ''));
            } catch (e) { /* abaikan */ }

            const hostReset = document.getElementById('laporanStructuredForm');
            if (hostReset) {
                hostReset.querySelectorAll('[data-form-field]').forEach(function (el) {
                    if (el.type === 'checkbox' || el.type === 'radio') { el.checked = false; }
                    else if (el.tagName === 'SELECT') { el.value = ''; if (el.selectedIndex < 0) el.selectedIndex = 0; }
                    else { el.value = ''; }
                });
            }

            const containerReset = document.getElementById('directDocumentWorkspaceContainer');
            if (containerReset) {
                containerReset.querySelectorAll('[data-field]').forEach(function (el) {
                    el.innerHTML = '';
                    el.removeAttribute('data-kosong');
                    el.classList.remove('data-kosong');
                });
            }

            document.querySelectorAll('input[type="file"]').forEach(function (el) { el.value = ''; });

            if (appState) {
                appState.evidenceImages = [];
                appState.evidenceVideoDriveLink = '';
            }
            const evidencePreviewReset = document.getElementById('evidenceImagesPreviewList');
            if (evidencePreviewReset) evidencePreviewReset.innerHTML = '';
            const evidenceVideoReset = document.getElementById('evidence_video_drive_link');
            if (evidenceVideoReset) evidenceVideoReset.value = '';

            const editorFrameReset = document.getElementById('psppEditorFrame');
            if (editorFrameReset && editorFrameReset.contentWindow) {
                editorFrameReset.contentWindow.postMessage({ type: 'SENTRA_PSPP_EDITOR_CLEAR' }, '*');
            }

            ['wadah_nomor', 'wadah_pelapor', 'wadah_tanggal', 'wadah_penerima'].forEach(function (id) {
                const el = document.getElementById(id);
                if (!el) return;
                el.value = '';
            });

            document.querySelectorAll('[data-sentra-status]').forEach(function (el) { el.removeAttribute('data-sentra-status'); });
            const hostReset2 = document.getElementById('laporanStructuredForm');
            if (hostReset2) hostReset2.querySelectorAll('.sentra-status-btn').forEach(function (el) {
                el.classList.remove('aktif');
                el.setAttribute('aria-pressed', 'false');
            });

            if (typeof window.renderEvidenceImageThumbnails === 'function') { window.renderEvidenceImageThumbnails(); }
            if (typeof window.refreshPelaporStatus === 'function') { window.refreshPelaporStatus(); }
            if (typeof window.renderFormStepFlow === 'function') { window.renderFormStepFlow(); }

            loadSheetIntoDirectWorkspace(appState.activeFormModel);
            showToast('Lembar formulir direset ke tampilan awal template.');
        }


        /** Tulis satu isian; kosong dibuat benar-benar kosong agar titik kembali. */
        function tulisIsian(el, teks) {
            if (!el) return;
            el.innerText = teks ?? '';
            normalizeDotField(el);
        }

        /**
         * Tulis satu nama ke semua kolom grupnya di lembar aktif.
         *
         * @param {"pelapor"|"penerima"} grup
         * @param {string} nilai
         * @param {Element} [kecuali]  kolom yang sedang diketik (tidak ditimpa)
         */
        function tulisNamaKeGrup(grup, nilai, kecuali) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;
            (GRUP_NAMA[grup] || []).forEach((field) => {
                container.querySelectorAll(`[data-field="${field}"]`).forEach((el) => {
                    if (kecuali && el === kecuali) return;
                    if ((el.innerText || '').trim() === String(nilai ?? '').trim()) return;
                    tulisIsian(el, nilai);
                });
            });
        }

        function syncWadahMetadataToSheet(fieldType, value) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;

            // Isian kosong harus benar-benar kosong agar titik-titik B.1 muncul kembali.
            const write = (selector, text) => {
                container.querySelectorAll(selector).forEach(el => tulisIsian(el, text));
            };

            if (fieldType === 'nomor') {
                write('[data-field="nomor"]', value);
                // Blangko PSPP memakai nama field sendiri.
                write('[data-field="pspp3_nomor"]', value);
            } else if (fieldType === 'pelapor' || fieldType === 'penerima') {
                // Satu nama -> semua kolom nama orang itu (lihat GRUP_NAMA).
                tulisNamaKeGrup(fieldType, value);
            } else if (fieldType === 'tanggal') {
                write('[data-field="tanggal"]', value);
                write('[data-field="pspp1_kota_tanggal"], [data-field="pspp2_kota_tanggal"]', value);
            }

            // Segarkan panel isian terstruktur supaya dua arah tetap sinkron.
            if (typeof refreshStructuredFormValues === 'function') window.refreshStructuredFormValues();

            // Auto-save ke localStorage (debounced).
            if (typeof window.autoSaveForm === 'function' && appState.activeFormModel) {
                window.autoSaveForm(appState.activeFormModel);
            }
            if (typeof window.scheduleSentraArchiveAutosave === 'function') {
                window.scheduleSentraArchiveAutosave();
            }
        }

        /**
         * Kaitkan kolom nama di lembar dengan bar wadah (arah balik).
         *
         * Dipasang sekali per lembar. Setiap ketikan pada kolom nama ikut
         * mengisi kolom nama lain milik orang yang sama DAN bar wadah, jadi
         * petugas cukup menulis sekali — di tempat mana pun.
         */
        function attachNamaTerkonek(container) {
            if (!container || container.dataset.namaTerkonek === '1') return;
            container.dataset.namaTerkonek = '1';
            /**
             * Kolom ber-`data-field` tempat kursor berada.
             *
             * `event.target` pada contenteditable menunjuk editing host
             * (wadah), bukan isiannya — jadi posisi kursor dipakai sebagai
             * sumber utama (sama seperti attachPsppFieldBehavior).
             */
            const kolomDiKursor = (event) => {
                const langsung =
                    event.target && event.target.closest
                        ? event.target.closest('[data-field]')
                        : null;
                if (langsung && container.contains(langsung)) return langsung;

                const sel = window.getSelection();
                if (!sel || !sel.anchorNode) return null;
                let simpul = sel.anchorNode;
                if (simpul.nodeType === 3) simpul = simpul.parentElement;
                if (!simpul || !simpul.closest) return null;
                const el = simpul.closest('[data-field]');
                return el && container.contains(el) ? el : null;
            };

            container.addEventListener('input', (event) => {
                const kolom = kolomDiKursor(event);
                if (!kolom) return;
                const field = kolom.getAttribute('data-field');

                // Penanda kursor (zero-width space) bukan bagian dari nama.
                const nilai = (kolom.innerText || '').replace(/\u200B/g, '').trim();

                // Isian yang disebut ulang di halaman lain (PSPP 4) disalin
                // apa adanya — nilainya bukan nama orang, jadi tidak masuk
                // grup pelapor/penerima.
                const kembar = KEMBAR_DARI_FIELD.get(field);
                if (kembar) {
                    kembar.forEach((lain) => {
                        container.querySelectorAll(`[data-field="${lain}"]`).forEach((el) => {
                            if ((el.innerText || '').trim() === nilai) return;
                            tulisIsian(el, nilai);
                        });
                    });
                    return;
                }

                const grup = GRUP_DARI_FIELD.get(field);
                if (!grup) return;

                tulisNamaKeGrup(grup, nilai, kolom);
                setNilaiWadahNama(grup, nilai);
            });
        }

        /**
         * Tulis nama hasil ketikan di lembar ke bar wadah.
         *
         * `wadah_penerima` adalah <select> berisi daftar pegawai. Bila nama
         * yang diketik belum terdaftar, pilihan sementara ditambahkan supaya
         * namanya tidak hilang saat disimpan ke arsip (dan tidak diam-diam
         * berubah menjadi kosong).
         */
        function setNilaiWadahNama(grup, nilai) {
            const bar = document.getElementById(WADAH_DARI_GRUP[grup]);
            if (!bar || bar.value === nilai) return;

            if (bar.tagName === 'SELECT') {
                if (!nilai) {
                    bar.value = '';
                    return;
                }
                const ada = Array.from(bar.options).some((o) => o.value === nilai);
                if (!ada) {
                    const opt = document.createElement('option');
                    opt.value = nilai;
                    opt.textContent = nilai;
                    opt.dataset.sementara = '1';
                    bar.appendChild(opt);
                }
                bar.value = nilai;
                return;
            }

            bar.value = nilai;
            if (grup === 'pelapor') window.updatePelaporStatus(nilai);
        }

        /** Terapkan semua nilai wadah indeks arsip (pelapor, nomor, dll.)
         *  ke lembar F4 yang sedang aktif. Dipakai setelah lembar dibangun
         *  ulang (ganti model/formulir) supaya nama pelapor yang sudah
         *  diketik di wadah tidak hilang dan tidak perlu ditulis dua kali. */
        function applyWadahMetadataToCurrentSheet() {
            const nomor = document.getElementById('wadah_nomor')?.value || '';
            const pelapor = document.getElementById('wadah_pelapor')?.value || '';
            const tanggal = document.getElementById('wadah_tanggal')?.value || '';
            const penerima = document.getElementById('wadah_penerima')?.value || '';
            syncWadahMetadataToSheet('nomor', nomor);
            syncWadahMetadataToSheet('pelapor', pelapor);
            syncWadahMetadataToSheet('tanggal', tanggal);
            if (penerima) syncWadahMetadataToSheet('penerima', penerima);
        }


        /**
         * Panel "Simpan & Lanjut" di bawah lembar kerja F4.
         *
         * Setelah mengisi formulir (penanganan pelanggaran & penyelesaian
         * sengketa), petugas bisa:
         *   - Simpan formulir ini langsung, ATAU
         *   - Lanjut ke file/formulir berikutnya dengan MEMILIH SENDIRI formulir
         *     dari daftar (semua formulir tetap ada, tidak ada yang dihilangkan).
         */
        function renderLanjutSimpanPanel() {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;
            let panel = document.getElementById('sentraLanjutSimpanPanel');
            if (!panel) {
                panel = document.createElement('div');
                panel.id = 'sentraLanjutSimpanPanel';
                panel.className = 'no-print';
                panel.style.cssText = 'margin:16px auto;max-width:215mm;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;padding:12px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-family:Arial,Helvetica,sans-serif;';
                if (container.parentNode) container.parentNode.insertBefore(panel, container.nextSibling);
                else container.appendChild(panel);
            }

            const kategori = appState.activeLaporanCategory || 'pelanggaran';
            const daftar = window.getAllModelsByCategory(kategori);
            const aktif = appState.activeFormModel || '';
            const options = daftar.map(m =>
                `<option value="${m.code}"${m.code === aktif ? ' selected' : ''}>${m.label}${m.builtin ? '' : ' (kustom)'}</option>`
            ).join('');

            panel.innerHTML = `
                <span style="font-size:11px;font-weight:600;color:#334155;">Setelah mengisi formulir:</span>
                <button type="button"
                    onclick="window.saveDirectWorkspaceSheetToArchive({silent:false})"
                    style="padding:7px 12px;border-radius:5px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:11px;font-weight:600;cursor:pointer;">
                    Simpan formulir ini
                </button>
                <span style="font-size:11px;color:#64748b;">atau</span>
                <label style="font-size:11px;color:#334155;">Lanjut ke formulir berikutnya (pilih sendiri):</label>
                <select id="sentraLanjutFormSelect"
                    style="padding:6px 8px;border-radius:5px;border:1px solid #cbd5e1;background:#fff;font-size:11px;max-width:260px;">
                    ${options}
                </select>
                <button type="button"
                    onclick="var s=document.getElementById('sentraLanjutFormSelect'); if(s && typeof window.openSpecificForm==='function') window.openSpecificForm(s.value);"
                    style="padding:7px 12px;border-radius:5px;border:1px solid #b91c1c;background:#b91c1c;color:#fff;font-size:11px;font-weight:600;cursor:pointer;">
                    Lanjut
                </button>
                <button type="button"
                    onclick="window.saveDirectWorkspaceSheetToArchive({silent:false}); var s=document.getElementById('sentraLanjutFormSelect'); if(s && typeof window.openSpecificForm==='function') window.openSpecificForm(s.value);"
                    style="padding:7px 12px;border-radius:5px;border:1px solid #0f766e;background:#0f766e;color:#fff;font-size:11px;font-weight:600;cursor:pointer;">
                    Simpan &amp; Lanjut
                </button>
            `;
        }


        function getCurrentDirectWorkspaceSnapshotHTML() {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            const photoBox = document.getElementById('directWorkspaceAttachedPhotos');
            // Salin dulu supaya tombol bantu "×" tidak ikut tersimpan.
            const salinan = container ? container.cloneNode(true) : null;
            if (salinan) salinan.querySelectorAll('.' + KELAS_TOMBOL_HAPUS_BARIS).forEach(el => el.remove());
            let mainHTML = salinan ? salinan.innerHTML : '';
            const photoHTML = (photoBox && !photoBox.classList.contains('hidden')) ? photoBox.innerHTML : '';

            // Penanda kursor (zero-width space) hanya alat bantu layar: harus
            // dibuang sebelum disimpan/dicetak, kalau tidak ikut masuk arsip
            // dan PDF. Atribut bantu (data-kosong, tabindex) juga dibersihkan
            // supaya berkas tersimpan sama bersihnya dengan blangko asli.
            mainHTML = mainHTML
                .replace(/\u200B/g, '')
                .replace(/\s+data-kosong="1"/g, '')
                .replace(/\s+tabindex="-1"/g, '');

            return mainHTML + photoHTML;
        }

        /* =================================================================
           VALIDASI FIELD WAJIB LAPORAN
           -----------------------------------------------------------------
           Dua kolom pada bar indeks arsip bertanda "*": Nomor Formulir/
           Surat dan Nama Pelapor/Pemohon. Keduanya harus terisi sebelum
           berkas boleh DISIMPAN maupun DICETAK. Nilai lama "-" dianggap
           kosong. Pakai sumber = null untuk membaca formulir yang sedang
           diisi, atau sumber = record arsip untuk berkas yang sudah ada.
           ================================================================= */

        function getNilaiFieldWajibLaporan(sumber) {
            if (!sumber) {
                return {
                    nomor: document.getElementById('wadah_nomor')?.value ?? '',
                    pelapor: document.getElementById('wadah_pelapor')?.value ?? ''
                };
            }
            return {
                nomor: sumber.data?.nomor || sumber.nomor || '',
                pelapor: sumber.data?.pelapor_nama || sumber.pelapor || ''
            };
        }

        function daftarFieldWajibLaporanKosong(sumber) {
            const nilai = getNilaiFieldWajibLaporan(sumber);
            const bersihkan = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
            const kosong = [];
            if (!bersihkan(nilai.nomor) || bersihkan(nilai.nomor) === '-') {
                kosong.push(LABEL_FIELD_WAJIB_LAPORAN.nomor);
            }
            if (!bersihkan(nilai.pelapor) || bersihkan(nilai.pelapor) === '-') {
                kosong.push(LABEL_FIELD_WAJIB_LAPORAN.pelapor);
            }
            return kosong;
        }

        function validasiLaporanWajib(sumber, konteks, senyap) {
            const kosong = daftarFieldWajibLaporanKosong(sumber);
            if (kosong.length === 0) return true;
            if (!senyap && typeof showToast === 'function') {
                const kata = konteks === 'cetak' ? 'dicetak' : 'disimpan';
                showToast(`${kosong.join(' dan ')} wajib diisi sebelum dokumen ${kata}.`);
            }
            if (!sumber) {
                const id = kosong.includes(LABEL_FIELD_WAJIB_LAPORAN.pelapor)
                    ? 'wadah_pelapor'
                    : 'wadah_nomor';
                document.getElementById(id)?.focus();
            }
            return false;
        }

        function ambilNilaiFieldLembar(key) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return '';
            const el = container.querySelector(`[data-field="${key}"]`);
            return el ? (el.innerText || '').replace(/\s+/g, ' ').trim() : '';
        }

export {
  loadSheetIntoDirectWorkspace, resetCurrentSheetToTemplate,
  tulisIsian, tulisNamaKeGrup, syncWadahMetadataToSheet,
  attachNamaTerkonek, setNilaiWadahNama,
  applyWadahMetadataToCurrentSheet, renderLanjutSimpanPanel,
  getCurrentDirectWorkspaceSnapshotHTML,
  getNilaiFieldWajibLaporan, daftarFieldWajibLaporanKosong,
  validasiLaporanWajib, ambilNilaiFieldLembar,
};
