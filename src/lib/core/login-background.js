/* Foto latar halaman login: editor, daftar, dan penerapan latar. */

import { showToast } from "./utils.js";
import { escapeHtmlText } from "./models-nav.js";
import { escapeJsAttr } from "./archive.js";

        // === REVISI SENTRA: PENGATURAN FOTO LATAR LOGIN (TANPA SLIDE OTOMATIS + EDITOR FOTO) ===
        window.__sentraLoginBgPhotos = window.__sentraLoginBgPhotos || [];
        window.__sentraActiveLoginBgId = window.__sentraActiveLoginBgId || null;

        function applyStaticLoginBackground(dataUrl) {
            const layer = document.getElementById('loginSlideLayer');
            if (!layer || !dataUrl) return;
            // Hentikan timer slide otomatis bila ada
            if (window.__sentraLoginBgTimer) {
                clearInterval(window.__sentraLoginBgTimer);
                window.__sentraLoginBgTimer = null;
            }
            layer.innerHTML = `<img src="${dataUrl}" alt="Foto Latar Halaman Login" class="aktif" style="opacity:1;transform:scale(1);transition:none;" />`;
        }

        function initLoginBgEditorSection() {
            const fileInput = document.getElementById('settingLoginBgFiles');
            if (!fileInput) return;
            const card = fileInput.closest('.bg-white');
            if (!card) return;

            // 1. Hilangkan teks "(Slide Otomatis)" pada judul & deskripsi bagian 4
            const h3 = card.querySelector('h3');
            if (h3) h3.textContent = '4. Foto Latar Halaman Login';
            const descP = card.querySelector('p');
            if (descP) {
                descP.textContent = 'Pilih foto latar halaman login (tampil statis tanpa slide otomatis). Anda dapat mengatur zoom, posisi, rotasi, dan pencahayaan foto sebelum ditambahkan.';
            }

            // 2. Pastikan input memilih 1 foto agar bisa diedit rapi sebelum ditambahkan
            fileInput.removeAttribute('multiple');

            // 3. Sembunyikan tombol lama "Tambah Foto" yang langsung upload tanpa edit, ganti dengan alur edit
            const oldAddBtn = card.querySelector('button[onclick*="handleLoginBackgroundUpload"]');
            if (oldAddBtn) oldAddBtn.style.display = 'none';

            // 4. Sisipkan panel Editor Foto Latar (tersembunyi sampai pengguna memilih file foto)
            if (!document.getElementById('loginBgEditorBox')) {
                const editorBox = document.createElement('div');
                editorBox.id = 'loginBgEditorBox';
                editorBox.className = 'hidden mt-4 p-4 rounded border border-slate-300 bg-slate-50 space-y-4';
                editorBox.innerHTML = `
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                        <div>
                            <div class="text-xs font-bold text-slate-900">Edit Foto Sebelum Ditambahkan</div>
                            <div class="text-[11px] text-slate-500">Atur posisi dan pencahayaan foto. Area gelap bawah menunjukkan perkiraan posisi panel login.</div>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" id="btnLoginBgRotate" class="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold">Putar 90°</button>
                            <button type="button" id="btnLoginBgResetEdit" class="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold">Reset</button>
                            <button type="button" id="btnLoginBgCancelEdit" class="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold">Batal</button>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                        <div class="lg:col-span-7">
                            <div class="relative w-full rounded border border-slate-300 overflow-hidden bg-slate-900" style="aspect-ratio: 16 / 9;">
                                <canvas id="loginBgEditCanvas" width="1280" height="720" class="w-full h-full block"></canvas>
                                <!-- Panduan posisi panel login bawah agar pengguna tahu bagian foto yang terlihat -->
                                <div class="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-slate-950/35 border-t border-dashed border-white/50 flex items-end justify-between px-4 pb-2 text-[10px] text-white/80 font-semibold">
                                    <span>Area Panel Sambutan</span>
                                    <span>Area Kartu Login</span>
                                </div>
                            </div>
                        </div>

                        <div class="lg:col-span-5 space-y-3 bg-white p-3.5 rounded border border-slate-200">
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Zoom / Perbesaran</span>
                                    <span id="valBgZoom">100%</span>
                                </div>
                                <input type="range" id="rngBgZoom" min="100" max="220" value="100" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Geser Kiri – Kanan</span>
                                    <span id="valBgOffsetX">0%</span>
                                </div>
                                <input type="range" id="rngBgOffsetX" min="-50" max="50" value="0" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Geser Atas – Bawah</span>
                                    <span id="valBgOffsetY">0%</span>
                                </div>
                                <input type="range" id="rngBgOffsetY" min="-50" max="50" value="0" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Kecerahan</span>
                                    <span id="valBgBright">100%</span>
                                </div>
                                <input type="range" id="rngBgBright" min="60" max="140" value="100" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Kontras</span>
                                    <span id="valBgContrast">100%</span>
                                </div>
                                <input type="range" id="rngBgContrast" min="70" max="140" value="100" class="w-full accent-red-700 cursor-pointer">
                            </div>

                            <div class="pt-2 border-t border-slate-200">
                                <button type="button" id="btnLoginBgApplyAdd" class="w-full py-2 px-4 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-xs font-bold transition">
                                    Terapkan &amp; Tambahkan Foto
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                const listEl = document.getElementById('loginBgSettingsList');
                if (listEl && listEl.parentNode) {
                    listEl.parentNode.insertBefore(editorBox, listEl);
                } else {
                    card.appendChild(editorBox);
                }

                // State editor sementara
                const editState = { img: null, name: 'foto-latar.jpg', zoom: 100, ox: 0, oy: 0, bright: 100, contrast: 100, rot: 0 };

                function drawEditedPreview() {
                    const canvas = document.getElementById('loginBgEditCanvas');
                    if (!canvas || !editState.img) return;
                    const ctx = canvas.getContext('2d');
                    const cw = canvas.width;
                    const ch = canvas.height;
                    ctx.save();
                    ctx.clearRect(0, 0, cw, ch);
                    ctx.fillStyle = '#0f172a';
                    ctx.fillRect(0, 0, cw, ch);
                    ctx.filter = `brightness(${editState.bright}%) contrast(${editState.contrast}%)`;

                    const rad = (editState.rot * Math.PI) / 180;
                    const swapped = (editState.rot % 180) !== 0;
                    const iw = swapped ? editState.img.height : editState.img.width;
                    const ih = swapped ? editState.img.width : editState.img.height;
                    const baseScale = Math.max(cw / iw, ch / ih);
                    const scale = baseScale * (editState.zoom / 100);

                    const dx = (editState.ox / 100) * cw;
                    const dy = (editState.oy / 100) * ch;

                    ctx.translate(cw / 2 + dx, ch / 2 + dy);
                    ctx.rotate(rad);
                    ctx.drawImage(
                        editState.img,
                        -(editState.img.width * scale) / 2,
                        -(editState.img.height * scale) / 2,
                        editState.img.width * scale,
                        editState.img.height * scale
                    );
                    ctx.restore();
                }

                function syncLabelsAndDraw() {
                    document.getElementById('valBgZoom').textContent = editState.zoom + '%';
                    document.getElementById('valBgOffsetX').textContent = editState.ox + '%';
                    document.getElementById('valBgOffsetY').textContent = editState.oy + '%';
                    document.getElementById('valBgBright').textContent = editState.bright + '%';
                    document.getElementById('valBgContrast').textContent = editState.contrast + '%';
                    drawEditedPreview();
                }

                function resetSliders() {
                    editState.zoom = 100; editState.ox = 0; editState.oy = 0;
                    editState.bright = 100; editState.contrast = 100; editState.rot = 0;
                    document.getElementById('rngBgZoom').value = 100;
                    document.getElementById('rngBgOffsetX').value = 0;
                    document.getElementById('rngBgOffsetY').value = 0;
                    document.getElementById('rngBgBright').value = 100;
                    document.getElementById('rngBgContrast').value = 100;
                    syncLabelsAndDraw();
                }

                document.getElementById('rngBgZoom').addEventListener('input', function () { editState.zoom = Number(this.value); syncLabelsAndDraw(); });
                document.getElementById('rngBgOffsetX').addEventListener('input', function () { editState.ox = Number(this.value); syncLabelsAndDraw(); });
                document.getElementById('rngBgOffsetY').addEventListener('input', function () { editState.oy = Number(this.value); syncLabelsAndDraw(); });
                document.getElementById('rngBgBright').addEventListener('input', function () { editState.bright = Number(this.value); syncLabelsAndDraw(); });
                document.getElementById('rngBgContrast').addEventListener('input', function () { editState.contrast = Number(this.value); syncLabelsAndDraw(); });

                document.getElementById('btnLoginBgRotate').addEventListener('click', function () {
                    editState.rot = (editState.rot + 90) % 360;
                    syncLabelsAndDraw();
                });
                document.getElementById('btnLoginBgResetEdit').addEventListener('click', resetSliders);
                document.getElementById('btnLoginBgCancelEdit').addEventListener('click', function () {
                    editorBox.classList.add('hidden');
                    fileInput.value = '';
                    editState.img = null;
                });

                document.getElementById('btnLoginBgApplyAdd').addEventListener('click', async function () {
                    const canvas = document.getElementById('loginBgEditCanvas');
                    if (!canvas || !editState.img) return;
                    const btn = this;
                    btn.disabled = true;
                    btn.textContent = 'Menyimpan...';
                    try {
                        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.88));
                        const fname = (editState.name || 'foto-latar.jpg').replace(/.[^.]+$/, '') + '.jpg';
                        const file = new File([blob], fname, { type: 'image/jpeg' });
                        const api = window.sentraApi;
                        if (api && typeof api.uploadLoginBackgrounds === 'function') {
                            await api.uploadLoginBackgrounds([file]);
                        } else {
                            // fallback lokal
                            const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
                            const id = 'bg_' + Date.now();
                            window.__sentraLoginBgPhotos.unshift({ id: id, name: editState.name, url: dataUrl });
                            window.__sentraActiveLoginBgId = id;
                            window.applyStaticLoginBackground(dataUrl);
                        }
                        editorBox.classList.add('hidden');
                        fileInput.value = '';
                        editState.img = null;
                        if (typeof window.renderLoginBackgroundSettings === 'function') await window.renderLoginBackgroundSettings();
                        if (typeof window.initLoginBackgroundSlideshow === 'function') await window.initLoginBackgroundSlideshow();
                        if (typeof window.renderStaticLoginBgList === 'function') window.renderStaticLoginBgList();
                        if (typeof showToast === 'function') showToast('Foto latar berhasil ditambahkan ke halaman login.');
                    } catch (err) {
                        if (typeof showToast === 'function') showToast('Gagal menambah foto: ' + (err && err.message ? err.message : err));
                    } finally {
                        btn.disabled = false;
                        btn.textContent = 'Terapkan & Tambahkan Foto';
                    }
                });

                fileInput.addEventListener('change', function (ev) {
                    const file = ev.target.files && ev.target.files[0];
                    if (!file) return;
                    editState.name = file.name || 'foto-latar.jpg';
                    const reader = new FileReader();
                    reader.onload = function (e) {
                        const img = new Image();
                        img.onload = function () {
                            editState.img = img;
                            editorBox.classList.remove('hidden');
                            resetSliders();
                        };
                        img.src = e.target.result;
                    };
                    reader.readAsDataURL(file);
                });
            }

            // Seed foto bawaan dari halaman login bila daftar masih kosong
            if (window.__sentraLoginBgPhotos.length === 0) {
                const existingImg = document.querySelector('#loginSlideLayer img');
                if (existingImg && existingImg.src) {
                    window.__sentraLoginBgPhotos.push({
                        id: 'bg_default',
                        name: 'Foto Latar Bawaan',
                        url: existingImg.src
                    });
                    window.__sentraActiveLoginBgId = 'bg_default';
                }
            }
            window.renderStaticLoginBgList();
        }

        async function renderStaticLoginBgList() {
            const listEl = document.getElementById('loginBgSettingsList');
            const countEl = document.getElementById('loginBgCount');
            let photos = window.__sentraLoginBgPhotos || [];
            // If bridge has real photos loaded, prefer them
            const api = window.sentraApi;
            if (api && typeof api.listLoginBackgrounds === 'function') {
                try {
                    const remote = await api.listLoginBackgrounds();
                    if (Array.isArray(remote) && remote.length > 0) { photos = remote; window.__sentraLoginBgPhotos = remote; }
                } catch {}
            }
            if (countEl) countEl.textContent = photos.length + ' foto tersimpan';
            if (!listEl) return;

            if (photos.length === 0) {
                listEl.innerHTML = '<div class="col-span-full text-xs text-slate-400 py-3">Belum ada foto latar. Pilih file foto di atas untuk mengedit dan menambahkannya.</div>';
                return;
            }

            listEl.innerHTML = photos.map(function (p) {
                const aktif = p.id === window.__sentraActiveLoginBgId;
                return `
                    <div class="rounded border ${aktif ? 'border-sentra-red ring-1 ring-sentra-red' : 'border-slate-200'} bg-white overflow-hidden flex flex-col">
                        <div class="relative bg-slate-900" style="aspect-ratio:16/9;">
                            <img src="${p.url}" alt="${escapeHtmlText(p.name)}" class="w-full h-full object-cover" />
                            ${aktif ? '<span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-sentra-red text-white text-[10px] font-bold">Aktif</span>' : ''}
                        </div>
                        <div class="p-2 flex items-center justify-between gap-1.5">
                            <button type="button" onclick="selectStaticLoginBg('${escapeJsAttr(p.id)}')" class="flex-1 py-1 px-2 rounded ${aktif ? 'bg-slate-100 text-slate-600' : 'bg-slate-800 hover:bg-slate-900 text-white'} text-[10px] font-semibold">
                                ${aktif ? 'Sedang Dipakai' : 'Jadikan Latar'}
                            </button>
                            <button type="button" onclick="deleteStaticLoginBg('${escapeJsAttr(p.id)}')" class="py-1 px-2 rounded border border-red-200 hover:bg-red-50 text-red-600 text-[10px] font-semibold" title="Hapus foto">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        async function selectStaticLoginBg(id) {
            const found = (window.__sentraLoginBgPhotos || []).find(p => p.id === id);
            if (!found) return;
            window.__sentraActiveLoginBgId = found.id;
            window.applyStaticLoginBackground(found.url);
            // Reorder on server: simplest - just apply visually; server slideshow uses stored order. Keep active by re-upload not needed.
            try { localStorage.setItem('sentra_active_login_bg', id); } catch {}
            if (typeof window.renderStaticLoginBgList === 'function') await window.renderStaticLoginBgList();
            if (typeof showToast === 'function') showToast('Foto latar halaman login diperbarui.');
        }

        async function deleteStaticLoginBg(id) {
            if (!confirm('Hapus foto latar ini?')) return;
            const api = window.sentraApi;
            try {
                if (api && typeof api.deleteLoginBackground === 'function') await api.deleteLoginBackground(id);
            } catch (err) { console.warn(err); }
            window.__sentraLoginBgPhotos = (window.__sentraLoginBgPhotos || []).filter(p => p.id !== id);
            if (window.__sentraActiveLoginBgId === id) {
                const first = window.__sentraLoginBgPhotos[0];
                window.__sentraActiveLoginBgId = first ? first.id : null;
            }
            if (typeof window.renderLoginBackgroundSettings === 'function') await window.renderLoginBackgroundSettings();
            if (typeof window.initLoginBackgroundSlideshow === 'function') await window.initLoginBackgroundSlideshow();
            if (typeof window.renderStaticLoginBgList === 'function') await window.renderStaticLoginBgList();
            if (typeof showToast === 'function') showToast('Foto latar dihapus.');
        }

export {
  applyStaticLoginBackground, initLoginBgEditorSection,
  renderStaticLoginBgList, selectStaticLoginBg, deleteStaticLoginBg,
};
