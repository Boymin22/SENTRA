/* Foto bukti, link video Drive, dan stempel dokumen. */

import { appState } from "./state.js";
import { showToast } from "./utils.js";

/** Stempel Bawaslu (mode "official"). */
        const STEMPEL_SVG_HTML = `
            <svg width="86" height="86" viewBox="0 0 120 120" style="opacity:0.88;" xmlns="http://www.w3.org/2000/svg">
                <circle cx="60" cy="60" r="57" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>
                <circle cx="60" cy="60" r="52" fill="none" stroke="#1d4ed8" stroke-width="1"/>
                <text x="60" y="34" font-family="Arial, sans-serif" font-size="6.2" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="0.3">BADAN PENGAWAS PEMILU</text>
                <line x1="14" y1="45" x2="106" y2="45" stroke="#1d4ed8" stroke-width="1.2"/>
                <text x="60" y="66" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="1">BAWASLU</text>
                <line x1="14" y1="75" x2="106" y2="75" stroke="#1d4ed8" stroke-width="1.2"/>
                <text x="60" y="97" font-family="Arial, sans-serif" font-size="6.2" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="0.3">KOTA PASURUAN</text>
            </svg>
        `;

        /** Gambar stempel sesuai pilihan petugas; string kosong bila tidak ada. */
        function getGambarStempelHTML() {
            const mode = appState.stampMode || 'box';
            if (mode === 'official') return STEMPEL_SVG_HTML;
            if (mode === 'custom' && appState.customStampDataUrl) {
                // Ukuran diatur CSS (.stamp-terisi > img) supaya seragam
                // dengan stempel bawaan; jangan ditulis inline agar tidak
                // menimpa aturan itu.
                return `<img src="${appState.customStampDataUrl}" alt="Stempel" style="opacity:0.9;" />`;
            }
            return '';
        }

        /**
         * Isikan stempel pilihan petugas ke semua slot lembar.
         *
         * Mode "box"  : slot dibiarkan kosong (stempel ditempel manual).
         * Mode "none" : slot disembunyikan sama sekali.
         * Selain itu  : gambar stempel menggantikan slot.
         *
         * @param {string} html  HTML lembar (boleh snapshot arsip lama)
         * @returns {string} HTML baru dengan stempel terpasang
         */
        function terapkanStempelPadaHTML(html) {
            if (!html) return html;
            // Lembar tanpa tempat stempel (blangko PSPP) tidak perlu diurai
            // ulang — mengurai HTML besar hanya membuang waktu.
            if (!/data-stamp-slot|b1-cap-circle|>CAP<|height:48px/.test(html)) return html;

            const wadah = document.createElement('div');
            wadah.innerHTML = html;

            const slot = cariSlotStempel(wadah);
            if (slot.length === 0) return html;

            const mode = appState.stampMode || 'box';
            const gambar = getGambarStempelHTML();

            slot.forEach(el => {
                el.classList.remove('stamp-terisi', 'stamp-disembunyikan');
                el.innerHTML = '';
                if (mode === 'none') {
                    el.classList.add('stamp-disembunyikan');
                } else if (gambar) {
                    el.innerHTML = gambar;
                    el.classList.add('stamp-terisi');
                }
            });

            return wadah.innerHTML;
        }

        /**
         * Kumpulkan semua tempat stempel pada satu lembar.
         *
         * Lembar baru menandainya dengan `data-stamp-slot`. Arsip lama
         * (snapshot yang tersimpan sebelum penanda ini ada) memakai tiga
         * bentuk lain yang tetap harus dikenali supaya stempel juga bisa
         * diterapkan pada berkas lama:
         *   - `.b1-cap-circle` berisi tulisan "CAP"        (B.1)
         *   - kotak bergaris berisi tulisan "CAP"          (B.3 pratinjau)
         *   - `<div style="height:48px;">` kosong tepat di atas nama
         *     penerima                                      (B.3 / B.3.1)
         *
         * @param {HTMLElement} wadah elemen hasil urai HTML lembar
         * @returns {HTMLElement[]}
         */
        function cariSlotStempel(wadah) {
            const slot = Array.from(wadah.querySelectorAll('[data-stamp-slot], .b1-cap-circle'));

            // Kotak/lingkaran "CAP" versi lama: kosongkan jadi slot.
            wadah.querySelectorAll('div').forEach(el => {
                if (el.children.length === 0 && el.textContent.trim() === 'CAP') {
                    el.classList.add('stamp-slot');
                    slot.push(el);
                }
            });

            // Spacer kosong setinggi 48px tepat sebelum nama penerima.
            wadah.querySelectorAll('[data-field="penerima"]').forEach(nama => {
                const kakak = nama.previousElementSibling;
                if (!kakak || slot.includes(kakak)) return;
                const gaya = kakak.getAttribute('style') || '';
                if (kakak.tagName === 'DIV' && !kakak.textContent.trim() && /height:\s*48px/.test(gaya)) {
                    kakak.classList.add('stamp-slot');
                    slot.push(kakak);
                }
            });

            return slot;
        }

        /** Buang stempel & sisa gaya lama agar snapshot arsip tetap bersih. */
        function lepaskanStempelDariHTML(html) {
            if (!html) return html;
            const bersih = window.bersihkanGayaLama(html);
            if (!/stamp-terisi|stamp-disembunyikan|Stempel|>CAP<|height:48px/.test(bersih)) return bersih;
            const wadah = document.createElement('div');
            wadah.innerHTML = bersih;
            cariSlotStempel(wadah).forEach(el => {
                el.classList.remove('stamp-terisi', 'stamp-disembunyikan');
                el.innerHTML = '';
            });
            return wadah.innerHTML;
        }

        /** Samakan pilihan pada dropdown Cetak Laporan dengan state aplikasi. */
        function sinkronkanPilihanStempel() {
            const mode = appState.stampMode || 'box';
            const sel = document.getElementById('printStampModeSelector');
            if (sel && sel.value !== mode) sel.value = mode;
            const uploadBtn = document.getElementById('customStampUploadBtn');
            if (uploadBtn) {
                if (mode === 'custom') uploadBtn.classList.remove('hidden');
                else uploadBtn.classList.add('hidden');
            }
        }

        function handleStampModeChange(modeValue) {
            appState.stampMode = modeValue;
            sinkronkanPilihanStempel();
            window.renderSelectedPrintDocument();

            // Simpan pilihan supaya tetap terpakai pada cetakan berikutnya.
            const api = window.sentraApi;
            if (api && typeof api.saveSettings === 'function') {
                api.saveSettings({ stamp_mode: modeValue }).catch(err => {
                    console.error('[SENTRA] gagal menyimpan pilihan stempel:', err);
                });
            }
        }

        function handleCustomStampUpload(event) {
            const input = event.target;
            const file = input && input.files ? input.files[0] : null;
            if (!file) return;

            const api = window.sentraApi;
            if (!api || typeof api.uploadStamp !== 'function') {
                // Fallback lama: simpan sebagai data URL.
                const reader = new FileReader();
                reader.onload = function(e) {
                    appState.customStampDataUrl = e.target.result;
                    appState.stampMode = 'custom';
                    sinkronkanPilihanStempel();
                    window.renderSelectedPrintDocument();
                    showToast('Gambar stempel berhasil dipasang pada dokumen.');
                    if (api && typeof api.saveSettings === 'function') {
                        api.saveSettings({ stamp_mode: 'custom', stamp_custom: appState.customStampDataUrl })
                            .catch(err => showToast('Gagal menyimpan stempel: ' + err.message));
                    }
                    if (input) input.value = '';
                };
                reader.onerror = function() {
                    showToast('Gagal membaca berkas stempel.');
                    if (input) input.value = '';
                };
                reader.readAsDataURL(file);
                return;
            }

            showToast('Mengunggah stempel...');
            api.uploadStamp(file).then(function(res) {
                if (!res || !res.ok || !res.url) {
                    throw new Error((res && res.message) || 'Upload gagal.');
                }
                appState.customStampDataUrl = res.url;
                appState.stampMode = 'custom';
                sinkronkanPilihanStempel();
                window.renderSelectedPrintDocument();
                showToast('Gambar stempel berhasil dipasang pada dokumen.');
            }).catch(function(err) {
                showToast('Gagal mengunggah stempel: ' + (err && err.message ? err.message : err));
            }).finally(function() {
                if (input) input.value = '';
            });
        }

        function toggleAttachedImagesOnSheet() {
            let photoBox = document.getElementById('directWorkspaceAttachedPhotos');

            // Elemen kontainer lampiran mungkin belum ada di markup; buat sekarang
            // supaya tanda bukti bisa ditampilkan di pratinjau. Tidak ada di
            // halaman login — hanya di lembar kerja F4.
            if (!photoBox) {
                const container = document.getElementById('directDocumentWorkspaceContainer');
                photoBox = document.createElement('div');
                photoBox.id = 'directWorkspaceAttachedPhotos';
                photoBox.className = 'hidden';
                if (container && container.parentNode) container.parentNode.insertBefore(photoBox, container.nextSibling);
                else if (container) container.appendChild(photoBox);
                else document.body.appendChild(photoBox);
            }

            // Tanda bukti LANGSUNG ditampilkan di pratinjau begitu ada gambar;
            // tidak perlu mencentang kotak manual.
            const tampilkan = appState.evidenceImages.length > 0;

            if (tampilkan) {
                // Tiap lembar folio memuat 2 foto, disusun ATAS BAWAH (1 kolom).
                // Setiap foto dibesarkan sekitar separuh tinggi folio (130mm).
                const chunks = [];
                for (let i = 0; i < appState.evidenceImages.length; i += 2) {
                    chunks.push(appState.evidenceImages.slice(i, i + 2));
                }
                photoBox.classList.remove('hidden');
                photoBox.innerHTML = chunks.map((pasangan, sheetIdx) => `
                    <div class="f4-sheet mx-auto">
                        <span class="f4-sheet-badge no-print">Lampiran Foto Bukti (F4)</span>
                        <div style="font-weight:bold; font-size:12pt; margin-bottom:12px;">LAMPIRAN DOKUMENTASI GAMBAR BUKTI:</div>
                        <div style="display:grid; grid-template-columns:1fr; gap:8px;">
                            ${pasangan.map((img, i) => {
                                const nomor = sheetIdx * 2 + i + 1;
                                return `
                                <div style="border:1px solid #000; padding:6px; text-align:center; break-inside:avoid;">
                                    <img src="${img.dataUrl}" style="width:100%; height:130mm; max-height:130mm; object-fit:contain; margin:0 auto;" />
                                    <div style="font-size:10.5pt; margin-top:4px;">Bukti Gambar ${nomor}: ${img.name}</div>
                                </div>`;
                            }).join('')}
                        </div>
                    </div>
                `).join('');
            } else {
                photoBox.classList.add('hidden');
                photoBox.innerHTML = '';
            }

            // Panel Simpan & Lanjut di bawah lembar (semua formulir).
            window.renderLanjutSimpanPanel();
        }

        function insertDriveLinkIntoActiveSheet() {
            const link = document.getElementById('evidence_video_drive_link')?.value.trim();
            if (!link) {
                showToast('Masukkan link Google Drive terlebih dahulu.');
                return;
            }
            appState.evidenceVideoDriveLink = link;
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (container) {
                const targetB = container.querySelector('[data-field="bukti_b"]');
                if (targetB) {
                    targetB.innerText = `Video Dokumentasi (Link Google Drive: ${link})`;
                } else {
                    const p = document.createElement('p');
                    p.style.fontSize = '12pt';
                    p.style.marginTop = '8px';
                    p.innerHTML = `<strong>Bukti Video (Google Drive):</strong> ${link}`;
                    const lastSheet = container.querySelector('.f4-sheet:last-child') || container;
                    lastSheet.appendChild(p);
                }
            }
            showToast('Link Google Drive Video berhasil ditempelkan ke lembar formulir!');
        }

        function handleEvidenceImageUpload(event) {
            const files = Array.from(event.target.files || []);
            if (!files.length) return;

            files.forEach(file => {
                const reader = new FileReader();
                reader.onload = function(e) {
                    appState.evidenceImages.push({
                        name: file.name,
                        dataUrl: e.target.result
                    });
                    renderEvidenceImageThumbnails();
                    syncEvidenceImagesToFields();
                };
                reader.readAsDataURL(file);
            });
            showToast(`${files.length} gambar bukti berhasil diunggah!`);
        }

        function renderEvidenceImageThumbnails() {
            const container = document.getElementById('evidenceImagesPreviewList');
            if (!container) return;
            container.innerHTML = '';
            appState.evidenceImages.forEach((img, idx) => {
                const badge = document.createElement('div');
                badge.className = 'relative group w-14 h-14 rounded border border-slate-300 overflow-hidden bg-slate-100';
                badge.innerHTML = `
                    <img src="${img.dataUrl}" alt="${img.name}" class="w-full h-full object-cover">
                    <button type="button" onclick="removeEvidenceImage(${idx})" class="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] flex items-center justify-center">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                `;
                container.appendChild(badge);
            });
        }

        function removeEvidenceImage(index) {
            appState.evidenceImages.splice(index, 1);
            renderEvidenceImageThumbnails();
            syncEvidenceImagesToFields();
        }

        function syncEvidenceImagesToFields() {
            const count = appState.evidenceImages.length;
            if (count > 0) {
                const names = appState.evidenceImages.map(i => i.name).join(', ');
                const container = document.getElementById('directDocumentWorkspaceContainer');
                if (container) {
                    const targetA = container.querySelector('[data-field="bukti_a"]');
                    if (targetA) targetA.innerText = `Foto Dokumentasi Bukti (${count} Lembar: ${names})`;
                }
                toggleAttachedImagesOnSheet();
            }
        }

        function syncVideoDriveLinkToForms(linkValue) {
            appState.evidenceVideoDriveLink = linkValue.trim();
        }

export function setToggleAttachedImagesOnSheet(fn) {
  if (typeof fn === "function") toggleAttachedImagesOnSheet = fn;
}
export function setSyncEvidenceImagesToFields(fn) {
  if (typeof fn === "function") syncEvidenceImagesToFields = fn;
}

export {
  STEMPEL_SVG_HTML, getGambarStempelHTML, terapkanStempelPadaHTML,
  cariSlotStempel, lepaskanStempelDariHTML, sinkronkanPilihanStempel,
  handleStampModeChange, handleCustomStampUpload,
  toggleAttachedImagesOnSheet, insertDriveLinkIntoActiveSheet,
  handleEvidenceImageUpload, renderEvidenceImageThumbnails,
  removeEvidenceImage, syncEvidenceImagesToFields,
  syncVideoDriveLinkToForms,
};
