/* Editor tabel kiri: render baris, tambah/hapus, dan status. */

import { showToast } from "./utils.js";

        function renderTableKiriHtml(table) {
            const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector('tbody');
            if (!tbody) return '';
            const bodyRows = Array.from(tbody.querySelectorAll('tr')).filter((tr) => window.selBarisTabel(tr).length >= 2);
            if (!bodyRows.length) return '';
            const lebar = Math.max(...bodyRows.map((tr) => window.selBarisTabel(tr).length));
            if (lebar < 3) return '';

            const labels = window.labelKolomTabel(table);
            const kolomIsian = [];
            for (let c = 0; c < lebar; c++) {
                if (bodyRows.some((tr) => {
                    const sel = window.selBarisTabel(tr)[c];
                    return window.fieldDalamSel(sel);
                })) {
                    kolomIsian.push(c);
                }
            }
            if (!kolomIsian.length) return '';

            const barisPertama = bodyRows[0];
            const selPertama = window.selBarisTabel(barisPertama)[0];
            let kolomNomor = -1;
            if (selPertama
                && !window.fieldDalamSel(selPertama)
                && (/^no$/i.test(labels[0] || '')
                    || /^\d+$/.test((selPertama.textContent || '').trim())
                    || selPertama.classList.contains('td-no'))) {
                kolomNomor = 0;
            }

            let kolomLabel = -1;
            const kandidatLabel = kolomNomor === 0 ? 1 : 0;
            const selLabel = window.selBarisTabel(barisPertama)[kandidatLabel];
            if (selLabel
                && !window.fieldDalamSel(selLabel)
                && (selLabel.classList.contains('td-jenis') || /jenis dokumen/i.test(labels[kandidatLabel] || ''))) {
                kolomLabel = kandidatLabel;
            }

            let kolomStatus = -1;
            for (let c = lebar - 1; c >= 0; c--) {
                if (c === kolomNomor || c === kolomLabel || kolomIsian.includes(c)) continue;
                const sel = window.selBarisTabel(barisPertama)[c];
                if (!sel) break;
                const teks = (sel.textContent || '').replace(/\s+/g, ' ').trim();
                if (/^(lengkap|tidak lengkap)(\s*\/\s*(lengkap|tidak lengkap))?\*?\)?$/i.test(teks)
                    || sel.hasAttribute('data-sentra-status')) {
                    kolomStatus = c;
                }
                break;
            }

            let catatan = '';
            if (kolomStatus < 0) {
                for (let c = lebar - 1; c >= 0; c--) {
                    if (c === kolomNomor || c === kolomLabel || kolomIsian.includes(c)) continue;
                    const teks = (window.selBarisTabel(barisPertama)[c]?.textContent || '').replace(/\s+/g, ' ').trim();
                    if (teks) catatan = teks;
                    break;
                }
            }

            let tableId = table.getAttribute('data-sentra-table-id');
            if (!tableId) {
                tableId = 'pspp-tbl-' + Math.random().toString(36).slice(2, 9);
                table.setAttribute('data-sentra-table-id', tableId);
            }

            const kolomTampil = [];
            if (kolomLabel >= 0) {
                kolomTampil.push({ jenis: 'dokumen', label: 'Dokumen' });
            } else if (kolomNomor >= 0) {
                kolomTampil.push({ jenis: 'nomor', label: 'No' });
            }
            kolomIsian.forEach((c) => {
                kolomTampil.push({ jenis: 'isian', kolom: c, label: window.ringkasLabelIsian(labels[c], '') });
            });
            if (kolomStatus >= 0) {
                kolomTampil.push({ jenis: 'status', label: 'Status' });
            }

            const headHtml = `<tr>${kolomTampil.map((k) => `<th>${window.escapeHtmlText(k.label)}</th>`).join('')}<th class="sentra-col-aksi" aria-label="Aksi"></th></tr>`;

            const bodyHtml = bodyRows.map((tr) => {
                const selBaris = window.selBarisTabel(tr);
                const selHtml = kolomTampil.map((k) => {
                    if (k.jenis === 'dokumen') {
                        const no = kolomNomor >= 0 ? (selBaris[kolomNomor]?.textContent || '').trim() : '';
                        const teks = (selBaris[kolomLabel]?.textContent || '').replace(/\s+/g, ' ').trim();
                        return `<td class="sentra-td-dokumen">${window.escapeHtmlText((no ? no + '. ' : '') + teks)}</td>`;
                    }
                    if (k.jenis === 'nomor') {
                        return `<td class="sentra-td-nomor">${window.escapeHtmlText((selBaris[kolomNomor]?.textContent || '').trim())}</td>`;
                    }
                    if (k.jenis === 'isian') {
                        const sel = selBaris[k.kolom];
                        const fieldEl = window.fieldDalamSel(sel);
                        if (!fieldEl) {
                            const teks = (sel?.textContent || '').replace(/\s+/g, ' ').trim();
                            return teks ? `<td class="sentra-cell-static">${window.escapeHtmlText(teks)}</td>` : '<td></td>';
                        }
                        const key = fieldEl.getAttribute('data-field') || '';
                        const nilai = window.ambilNilaiFieldLembar(key);
                        const lebarInput = /uraian|keterangan|nama|alamat|agenda|tempat|pimpinan|dokumen|hari|tanggal/i.test(k.label);
                        return `<td class="sentra-cell-fill"><input type="text" class="sentra-form-input${lebarInput ? ' sentra-form-input--wide' : ''}" data-form-field="${window.escapeHtmlText(key)}" oninput="syncStructuredFieldToSheet(this)" placeholder="isi" value="${window.escapeHtmlText(nilai)}" aria-label="${window.escapeHtmlText(k.label)}" title="${window.escapeHtmlText(k.label)}"></td>`;
                    }
                    if (k.jenis === 'status') {
                        const sel = selBaris[kolomStatus];
                        if (sel && !sel.hasAttribute('data-sentra-ket-asli')) {
                            sel.setAttribute('data-sentra-ket-asli', (sel.textContent || '').replace(/\s+/g, ' ').trim());
                        }
                        const teks = (sel?.textContent || '').replace(/\s+/g, ' ').trim();
                        const attr = (sel?.getAttribute('data-sentra-status') || '').trim();
                        let status = '';
                        if (attr === 'Lengkap' || attr === 'Tidak Lengkap') {
                            status = attr;
                        } else if (/^tidak lengkap\*?\)?$/i.test(teks)) {
                            status = 'Tidak Lengkap';
                        } else if (/^lengkap\*?\)?$/i.test(teks)) {
                            status = 'Lengkap';
                        }
                        return `<td class="sentra-cell-status">
                            <div class="sentra-status-pilih" role="group" aria-label="Status kelengkapan">
                                <button type="button" class="sentra-status-btn is-lengkap${status === 'Lengkap' ? ' aktif' : ''}" data-status="Lengkap" onclick="pilihStatusBarisTabelKiri(this, 'Lengkap')" aria-pressed="${status === 'Lengkap' ? 'true' : 'false'}">Lengkap</button>
                                <button type="button" class="sentra-status-btn is-tidak${status === 'Tidak Lengkap' ? ' aktif' : ''}" data-status="Tidak Lengkap" onclick="pilihStatusBarisTabelKiri(this, 'Tidak Lengkap')" aria-pressed="${status === 'Tidak Lengkap' ? 'true' : 'false'}">Tidak Lengkap</button>
                            </div>
                        </td>`;
                    }
                    return '<td></td>';
                }).join('');
                return `<tr>${selHtml}<td class="sentra-col-aksi"><button type="button" class="sentra-row-delete" onclick="hapusBarisTabelKiri(this)" title="Hapus baris ini" aria-label="Hapus baris"><i class="fa-solid fa-trash"></i></button></td></tr>`;
            }).join('');

            const minWidth = Math.max(360, kolomTampil.length * 96 + 44);
            return `<div class="sentra-table-wrap" data-sentra-table-id="${window.escapeHtmlText(tableId)}">
                <div class="sentra-table-scroll">
                    <table class="sentra-table sentra-table--form" style="min-width:${minWidth}px">
                        <thead>${headHtml}</thead>
                        <tbody>${bodyHtml}</tbody>
                    </table>
                </div>
                ${catatan ? `<p class="sentra-table-note">Keterangan: ${window.escapeHtmlText(catatan)}</p>` : ''}
                <button type="button" class="sentra-add-row" onclick="tambahBarisTabelKiri(this)"><i class="fa-solid fa-plus"></i> Tambah Baris</button>
            </div>`;
        }

        /** Cari tabel pratinjau dari id tabel kiri. */
        function tabelPratinjauDariTombol(tombol) {
            const wrap = tombol ? tombol.closest('.sentra-table-wrap') : null;
            const id = wrap ? wrap.getAttribute('data-sentra-table-id') : '';
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!id || !container) return { wrap, table: null };
            return { wrap, table: container.querySelector(`table[data-sentra-table-id="${id}"]`) };
        }

        /** Cek apakah sebuah baris adalah penutup "dan seterusnya"/"dst". */
        function barisAdalahDst(baris) {
            const selSel = baris.querySelectorAll('td');
            for (let j = 0; j < selSel.length; j++) {
                if (/dan seterusnya|^dst\b/i.test((selSel[j].textContent || '').trim())) return true;
            }
            return false;
        }

        /** Tambah satu baris pada tabel kiri + pratinjau. */
        function tambahBarisTabelKiri(tombol) {
            const { wrap, table } = tabelPratinjauDariTombol(tombol);
            if (!wrap || !table) return;
            const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector('tbody');
            if (!tbody) return;
            const daftarBaris = Array.from(tbody.querySelectorAll('tr'));

            // Deteksi baris penutup "dan seterusnya....." (biasanya baris terakhir).
            // Scan SEMUA sel dalam baris (bukan cuma td.td-jenis), karena di beberapa
            // formulir (mis. PSPP14) tulisan "dan seterusnya"/"dst" berada di kolom
            // "No" atau kolom lain, bukan di td.td-jenis.
            let indeksDst = -1;
            for (let i = daftarBaris.length - 1; i >= 0; i--) {
                if (barisAdalahDst(daftarBaris[i])) {
                    indeksDst = i;
                    break;
                }
            }

            // Sumber kloning: baris sebelum "dan seterusnya" (jika ada), atau
            // baris terakhir yang punya [data-field] bila tidak ada baris dst.
            // Cari sumber yang bukan sendiri baris dst (hindari kloning baris dst
            // bila terdapat beberapa baris dst berurutan).
            let sumber = null;
            if (indeksDst > 0) {
                for (let i = indeksDst - 1; i >= 0; i--) {
                    if (!barisAdalahDst(daftarBaris[i])) {
                        sumber = daftarBaris[i];
                        break;
                    }
                }
                if (!sumber) sumber = daftarBaris[indeksDst - 1]; // fallback
            } else {
                for (let i = daftarBaris.length - 1; i >= 0; i--) {
                    if (!barisAdalahDst(daftarBaris[i]) && daftarBaris[i].querySelector('[data-field]')) {
                        sumber = daftarBaris[i];
                        break;
                    }
                }
            }
            if (!sumber) return;

            let labelBaru = '';
            if (sumber.querySelector('td.td-jenis')) {
                const jawab = window.prompt('Nama dokumen untuk baris baru:', '');
                if (jawab === null) return;
                labelBaru = jawab.trim();
                if (!labelBaru) {
                    if (typeof window.showToast === 'function') window.showToast('Nama dokumen belum diisi.');
                    return;
                }
            }

            const salinan = sumber.cloneNode(true);
            const cap = Date.now().toString(36);
            let urut = 1;
            salinan.querySelectorAll('[data-field]').forEach((el) => {
                const lama = el.getAttribute('data-field') || 'tambahan';
                let key = `${lama}_t${cap}_${urut++}`;
                while (document.querySelector(`[data-field="${key}"]`)) key += 'x';
                el.setAttribute('data-field', key);
                el.removeAttribute('contenteditable');
                el.textContent = '';
            });
            salinan.querySelectorAll('td.td-ket').forEach((el) => {
                el.removeAttribute('data-sentra-status');
                const asli = el.getAttribute('data-sentra-ket-asli');
                if (asli) el.textContent = asli;
                el.classList.remove('sentra-ket-tidak-lengkap');
            });
            if (labelBaru) {
                const selJenis = salinan.querySelector('td.td-jenis');
                if (selJenis) selJenis.textContent = labelBaru;
            }

            // Sisipkan baris baru SEBELUM baris "dan seterusnya" (jika ada),
            // supaya penutup dst tetap berada di baris paling bawah dan nomornya
            // ikut berjalan (1, 2, …, N, dst).
            const barisDst = indeksDst >= 0 ? daftarBaris[indeksDst] : null;
            if (barisDst && barisDst.parentNode === tbody) {
                barisDst.parentNode.insertBefore(salinan, barisDst);
            } else {
                tbody.appendChild(salinan);
            }

            // Renumber semua baris (1, 2, …, N; dst tetap di akhir dan tidak di-nomor).
            Array.from(tbody.querySelectorAll('tr')).forEach((baris, i) => {
                if (barisAdalahDst(baris)) return;
                const no = baris.querySelector('td.td-no');
                if (no) {
                    no.textContent = String(i + 1);
                    return;
                }
                const selPertamaBaris = window.selBarisTabel(baris)[0];
                if (selPertamaBaris && !window.fieldDalamSel(selPertamaBaris) && /^\d+$/.test((selPertamaBaris.textContent || '').trim())) {
                    selPertamaBaris.textContent = String(i + 1);
                }
            });
            wrap.outerHTML = renderTableKiriHtml(table);
        }

        /** Hapus satu baris tabel kiri + pratinjau. */
        function hapusBarisTabelKiri(tombol) {
            const { wrap, table } = tabelPratinjauDariTombol(tombol);
            const barisKiri = tombol ? tombol.closest('tr') : null;
            if (!wrap || !table || !barisKiri) return;
            const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector('tbody');
            if (!tbody) return;
            const kunci = barisKiri.querySelector('[data-form-field]')?.getAttribute('data-form-field') || '';
            let barisPratinjau = null;
            if (kunci) {
                const sel = table.querySelector(`[data-field="${kunci}"]`);
                barisPratinjau = sel ? sel.closest('tr') : null;
            }
            if (!barisPratinjau) {
                const idx = Array.from(barisKiri.parentElement.children).indexOf(barisKiri);
                barisPratinjau = tbody.querySelectorAll('tr')[idx] || null;
            }
            if (!barisPratinjau) return;
            if (tbody.querySelectorAll('tr').length <= 1) {
                if (typeof window.showToast === 'function') window.showToast('Minimal satu baris harus ada.');
                return;
            }
            if (!window.confirm('Hapus baris ini? Isian pada baris tersebut ikut hilang.')) return;
            barisPratinjau.remove();
            Array.from(tbody.querySelectorAll('tr')).forEach((baris, i) => {
                const no = baris.querySelector('td.td-no');
                if (no) {
                    no.textContent = String(i + 1);
                    return;
                }
                const selPertamaBaris = window.selBarisTabel(baris)[0];
                if (selPertamaBaris && !window.fieldDalamSel(selPertamaBaris) && /^\d+$/.test((selPertamaBaris.textContent || '').trim())) {
                    selPertamaBaris.textContent = String(i + 1);
                }
            });
            wrap.outerHTML = renderTableKiriHtml(table);
        }

        /**
         * Terapkan status pada baris tabel kiri dan sel keterangan pratinjau.
         *
         * @param {Element} el tombol/select di baris kiri
         * @param {string} nilai "Lengkap" | "Tidak Lengkap"
         * @param {boolean} bolehBatal klik tombol yang aktif lagi = batalkan
         */
        function setStatusBarisTabelKiri(el, nilai, bolehBatal) {
            const { table } = tabelPratinjauDariTombol(el);
            const barisKiri = el ? el.closest('tr') : null;
            if (!table || !barisKiri) return;
            const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector('tbody');
            if (!tbody) return;
            const kunci = barisKiri.querySelector('[data-form-field]')?.getAttribute('data-form-field') || '';
            let baris = null;
            if (kunci) {
                const sel = table.querySelector(`[data-field="${kunci}"]`);
                baris = sel ? sel.closest('tr') : null;
            }
            if (!baris) {
                const idx = Array.from(barisKiri.parentElement.children).indexOf(barisKiri);
                baris = tbody.querySelectorAll('tr')[idx] || null;
            }
            if (!baris) return;
            let selKet = baris.querySelector('td.td-ket');
            if (!selKet) {
                const selBaris = window.selBarisTabel(baris);
                selKet = selBaris[selBaris.length - 1];
            }
            if (!selKet) return;

            const statusSekarang = (selKet.getAttribute('data-sentra-status') || '').trim();
            const nilaiBaru = bolehBatal && nilai === statusSekarang ? '' : nilai;
            const asli = (selKet.getAttribute('data-sentra-ket-asli') || 'Lengkap/Tidak Lengkap*)')
                .replace(/\s+/g, ' ').trim();
            const bisaPilih = /^(lengkap\s*\/\s*tidak lengkap|lengkap|tidak lengkap)\*?\)?$/i.test(asli);

            if (bisaPilih) {
                if (!nilaiBaru) {
                    selKet.removeAttribute('data-sentra-status');
                    selKet.textContent = asli;
                    selKet.classList.remove('sentra-ket-tidak-lengkap');
                } else {
                    selKet.setAttribute('data-sentra-status', nilaiBaru);
                    const lengkapCoret = nilaiBaru === 'Tidak Lengkap' ? ' dicoret' : '';
                    const tidakCoret = nilaiBaru === 'Lengkap' ? ' dicoret' : '';
                    selKet.innerHTML = `<span class="sentra-status-opsi sentra-status-lengkap${lengkapCoret}">Lengkap</span><span class="sentra-status-pemisah"> / </span><span class="sentra-status-opsi sentra-status-tidak${tidakCoret}">Tidak Lengkap</span>*)`;
                    selKet.classList.toggle('sentra-ket-tidak-lengkap', nilaiBaru === 'Tidak Lengkap');
                }
            } else if (nilaiBaru) {
                selKet.setAttribute('data-sentra-status', nilaiBaru);
            } else {
                selKet.removeAttribute('data-sentra-status');
            }

            barisKiri.querySelectorAll('.sentra-status-btn').forEach((btn) => {
                const aktif = btn.getAttribute('data-status') === nilaiBaru;
                btn.classList.toggle('aktif', aktif);
                btn.setAttribute('aria-pressed', aktif ? 'true' : 'false');
            });
            if (el.tagName === 'SELECT') {
                el.classList.toggle('is-lengkap', nilaiBaru === 'Lengkap');
                el.classList.toggle('is-tidak', nilaiBaru === 'Tidak Lengkap');
            }
        }

        /** Tombol pilihan status di panel kiri. */
        function pilihStatusBarisTabelKiri(tombol, nilai) {
            setStatusBarisTabelKiri(tombol, nilai, true);
        }

        /** Kompatibilitas: select status lama. */
        function ubahStatusBarisTabelKiri(select) {
            if (!select) return;
            setStatusBarisTabelKiri(select, select.value, false);
        }

export {
  renderTableKiriHtml, tabelPratinjauDariTombol, barisAdalahDst,
  tambahBarisTabelKiri, hapusBarisTabelKiri, setStatusBarisTabelKiri,
  pilihStatusBarisTabelKiri, ubahStatusBarisTabelKiri,
};
