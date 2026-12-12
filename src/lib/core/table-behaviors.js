/* Perilaku tabel dinamis dan tombol hapus baris. */

import { tabelAutoState, KELAS_TOMBOL_HAPUS_BARIS } from "./state.js";
import { pasangKursorDiIsian } from "./dom-input.js";
import { showToast } from "./utils.js";

const SEL_ISIAN_TABEL = '.pspp-field, .pspp-blank, .b1-dot-field, [data-field]';
        const POLA_PENANDA_SEL = /^(dst|\d{1,3}|\d{1,3}\.|[A-Za-z]{1,3}[-.]?\d{1,3})$/i;
        const POLA_SEL_FILLER = /^dan seterusnya/i;
        let tabelAutoSeq = 0;
        function teksSelTabel(td) {
            if (!td) return '';
            return (td.textContent || '').replace(/[\u200B\u00A0]/g, ' ').trim();
        }
        function naikkanLabel(teks) {
            const cocok = /^(\s*[^\d]{0,6}?)(\d{1,4})(\D{0,3})$/.exec(teks || '');
            if (!cocok) return null;
            const basis = parseInt(cocok[2], 10);
            if (isNaN(basis)) return null;
            const angka = String(basis + 1).padStart(cocok[2].length, '0');
            return cocok[1] + angka + cocok[3];
        }
        function bacaTabelDaftar(table) {
            if (!table || table.tagName !== 'TABLE') return null;
            if (!table.tHead || !table.tHead.querySelector('th')) return null;
            const tbody = table.tBodies && table.tBodies[0];
            if (!tbody || tbody.rows.length < 2) return null;
            const baris = tbody.rows[tbody.rows.length - 1];
            const sel = Array.prototype.slice.call(baris.cells);
            if (sel.length < 3) return null;
            const tetap = [];
            for (let i = 0; i < sel.length; i++) {
                let sama = null;
                let konsisten = true;
                for (let r = 0; r < tbody.rows.length; r++) {
                    const td = tbody.rows[r].cells[i];
                    if (!td || td.matches(SEL_ISIAN_TABEL) || td.querySelector(SEL_ISIAN_TABEL)) {
                        konsisten = false;
                        break;
                    }
                    const teks = teksSelTabel(td);
                    if (!teks) {
                        konsisten = false;
                        break;
                    }
                    if (sama === null) sama = teks;
                    else if (sama !== teks) {
                        konsisten = false;
                        break;
                    }
                }
                tetap[i] = konsisten && sama ? sama : null;
            }
            let adaIsian = false;
            for (let i = 0; i < sel.length; i++) {
                const td = sel[i];
                if (td.matches(SEL_ISIAN_TABEL) || td.querySelector(SEL_ISIAN_TABEL)) {
                    adaIsian = true;
                    continue;
                }
                const teks = teksSelTabel(td);
                if (teks && !POLA_PENANDA_SEL.test(teks) && !POLA_SEL_FILLER.test(teks) && tetap[i] !== teks) {
                    return null;
                }
            }
            if (!adaIsian) return null;
            let dstDi = -1;
            for (let i = 0; i < sel.length; i++) {
                if (/^dst$/i.test(teksSelTabel(sel[i]))) {
                    dstDi = i;
                    break;
                }
            }
            return { baris: baris, dstDi: dstDi, pristin: baris.outerHTML, tetap: tetap };
        }
        function simpanPristinBarisTabel(container) {
            if (!container) return;
            container.querySelectorAll('table').forEach(table => {
                if (tabelAutoState.has(table)) return;
                const info = bacaTabelDaftar(table);
                if (!info) return;
                tabelAutoState.set(table, {
                    pristin: info.pristin,
                    dstDi: info.dstDi,
                    tetap: info.tetap || [],
                    induk: new Map() 
                });
            });
        }
        function teksLuarIsian(td) {
            if (!td) return '';
            let hasil = '';
            const penelusur = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
            let n;
            while ((n = penelusur.nextNode())) {
                const induk = n.parentElement;
                if (induk && induk.closest && induk.closest(SEL_ISIAN_TABEL)) continue;
                hasil += n.nodeValue || '';
            }
            return hasil.replace(/[\u200B\u00A0]/g, ' ').replace(/\s+/g, ' ').trim();
        }
        function barisTabelKosong(baris, state) {
            if (!baris || !baris.querySelectorAll) return true;
            const isian = baris.querySelectorAll(SEL_ISIAN_TABEL);
            for (let i = 0; i < isian.length; i++) {
                if (teksSelTabel(isian[i])) return false;
            }
            const tetap = (state && state.tetap) || [];
            if (baris.cells) {
                for (let i = 0; i < baris.cells.length; i++) {
                    const teks = teksLuarIsian(baris.cells[i]);
                    if (!teks) continue;
                    if (POLA_PENANDA_SEL.test(teks)) continue;
                    if (POLA_SEL_FILLER.test(teks)) continue;
                    if (tetap[i] && tetap[i] === teksSelTabel(baris.cells[i])) continue;
                    return false;
                }
            }
            return true;
        }
        function lepasDstDiSel(td) {
            if (!td) return;
            const penelusur = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
            let n;
            while ((n = penelusur.nextNode())) {
                if (!/dst/i.test(n.nodeValue)) continue;
                const induk = n.parentElement;
                if (induk && induk.closest && induk.closest(SEL_ISIAN_TABEL)) continue;
                const sel = window.getSelection();
                const diSimpulIni = sel && sel.anchorNode === n;
                n.nodeValue = n.nodeValue.replace(/\s*dst\s*/i, '');
                if (diSimpulIni) {
                    const isian = td.querySelector(SEL_ISIAN_TABEL);
                    try {
                        const rentang = document.createRange();
                        if (isian) {
                            rentang.selectNodeContents(isian);
                            rentang.collapse(false);
                        } else {
                            rentang.setStart(n, 0);
                            rentang.collapse(true);
                        }
                        sel.removeAllRanges();
                        sel.addRange(rentang);
                    } catch (_e) {
                    }
                }
                return;
            }
        }
        function sisaKetikanPenanda(teks, penanda) {
            const asli = (teks || '').trim();
            if (!asli) return '';
            const langsung = new RegExp('\\s*' + penanda + '\\s*', 'gi');
            if (langsung.test(asli)) {
                return asli.replace(langsung, ' ').replace(/\s+/g, ' ').trim();
            }
            const tengah = new RegExp('^' + penanda[0] + '([\\s\\S]*)' + penanda.slice(1) + '$', 'i');
            const cocok = tengah.exec(asli);
            if (!cocok) return '';
            return cocok[1].replace(/\s+/g, ' ').trim();
        }
        function rapikanKetikanDiPenanda(baris, state) {
            if (!baris || !state || !(state.dstDi >= 0) || !baris.cells) return false;
            const td = baris.cells[state.dstDi];
            if (!td) return false;
            const penelusur = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
            let n;
            let simpul = null;
            let sisa = '';
            while ((n = penelusur.nextNode())) {
                const induk = n.parentElement;
                if (induk && induk.closest && induk.closest(SEL_ISIAN_TABEL)) continue;
                const isi = (n.nodeValue || '').trim();
                if (!isi || /^dst$/i.test(isi)) continue;
                const buangan = sisaKetikanPenanda(isi, 'dst');
                if (!buangan) continue;
                simpul = n;
                sisa = buangan;
                break;
            }
            if (!simpul) return false;
            const isian =
                state.dstDi > 0
                    ? td.querySelector(SEL_ISIAN_TABEL)
                    : baris.querySelector(SEL_ISIAN_TABEL);
            if (!isian) return false;
            const sel = window.getSelection();
            const kursorDiSel = !!(sel && sel.anchorNode && td.contains(sel.anchorNode));
            const isiLama = (isian.textContent || '').replace(/\s+/g, ' ').trim();
            isian.textContent = isiLama ? isiLama + ' ' + sisa : sisa;
            simpul.nodeValue = 'dst';
            if (kursorDiSel) {
                try {
                    const rentang = document.createRange();
                    rentang.selectNodeContents(isian);
                    rentang.collapse(false);
                    sel.removeAllRanges();
                    sel.addRange(rentang);
                } catch (_e) {
                }
            }
            return true;
        }
        function materikanBarisTabel(baris, state) {
            if (!baris || !baris.cells || !baris.cells.length) return [];
            if (state.dstDi === 0) {
                let nomor = 1;
                const rows = baris.parentNode.rows;
                for (let i = 0; i < rows.length; i++) {
                    if (rows[i] === baris) break;
                    if (/^\d+$/.test(teksSelTabel(rows[i].cells[0]))) nomor++;
                }
                baris.cells[0].textContent = String(nomor);
                return [];
            }
            if (state.dstDi > 0) lepasDstDiSel(baris.cells[state.dstDi]);
            const dilepas = [];
            const tetap = state.tetap || [];
            for (let i = 0; i < baris.cells.length; i++) {
                const td = baris.cells[i];
                if (td.matches(SEL_ISIAN_TABEL) || td.querySelector(SEL_ISIAN_TABEL)) continue;
                const teks = teksSelTabel(td);
                if (!teks || !POLA_SEL_FILLER.test(teks)) continue;
                if (tetap[i] === teks) continue;
                dilepas.push({ index: i, teks: teks });
                td.textContent = '';
            }
            return dilepas;
        }
        function salinBarisTabel(table, state, barisTerakhir) {
            const tampung = document.createElement('tbody');
            tampung.innerHTML = state.pristin;
            const salinan = tampung.firstElementChild;
            if (!salinan || !salinan.cells) return null;
            salinan.querySelectorAll(SEL_ISIAN_TABEL).forEach(k => {
                k.innerHTML = '';
                k.removeAttribute('data-field');
                k.removeAttribute('data-kosong');
                k.removeAttribute('data-pspp-bound');
                k.removeAttribute('tabindex');
            });
            if (state.dstDi !== 0) {
                const berikut = naikkanLabel(teksSelTabel(barisTerakhir.cells[0]));
                if (berikut !== null) salinan.cells[0].textContent = berikut;
            }
            const tetap = state.tetap || [];
            if (salinan.cells) {
                for (let i = 0; i < salinan.cells.length; i++) {
                    const td = salinan.cells[i];
                    if (td.matches(SEL_ISIAN_TABEL) || td.querySelector(SEL_ISIAN_TABEL)) continue;
                    const teks = teksSelTabel(td);
                    if (!teks || !POLA_SEL_FILLER.test(teks)) continue;
                    if (tetap[i] === teks) continue;
                    td.textContent = '';
                }
            }
            const tbody = table.tBodies[0];
            if (!tbody) return null;
            tbody.appendChild(salinan);
            salinan.setAttribute('data-tabel-auto', 'tabel-' + (++tabelAutoSeq));
            tambahTombolHapusBaris(salinan);
            return salinan;
        }
        function batalkanBarisTabel(table, state, baris) {
            const entri = state.induk.get(baris);
            if (!entri) return false;
            if (!barisTabelKosong(baris, state)) return false;
            const tbody = table.tBodies[0];
            const salinan = entri.salinan;
            if (!tbody || !salinan || !salinan.parentNode) return false;
            if (tbody.rows[tbody.rows.length - 1] !== salinan) return false;
            if (!barisTabelKosong(salinan, state)) return false;
            tbody.removeChild(salinan);
            if (state.dstDi === 0 && entri.dstAsli) {
                baris.cells[0].textContent = entri.dstAsli;
            } else if (state.dstDi > 0) {
                const td = baris.cells[state.dstDi];
                if (td && !/dst/i.test(td.textContent || '')) {
                    td.insertBefore(document.createTextNode('dst'), td.firstChild);
                }
            }
            (entri.fillerAsli || []).forEach(({ index, teks }) => {
                const td = baris.cells[index];
                if (td && !teksSelTabel(td)) td.textContent = teks;
            });
            state.induk.delete(baris);
            return true;
        }
        function attachTabelAutoBehavior(container) {
            if (!container || container.dataset.tabelAutoBound === '1') return;
            container.dataset.tabelAutoBound = '1';
            container.addEventListener('mousedown', (event) => {
                if (event.button !== 0) return;
                if (event.target.closest && event.target.closest(SEL_ISIAN_TABEL)) return;
                const td = event.target.closest ? event.target.closest('td, th') : null;
                if (!td) return;
                const table = td.closest('table');
                if (!table || !container.contains(table)) return;
                if (!tabelAutoState.has(table)) return;
                const baris = td.parentElement;
                if (!baris || baris.tagName !== 'TR') return;
                const tbody = table.tBodies[0];
                if (!tbody || tbody.rows[tbody.rows.length - 1] !== baris) return;
                const kolomNomor = td.cellIndex === 0;
                const adaDst = /dst/i.test(td.textContent || '');
                if (!kolomNomor && !adaDst) return;
                const isian = td.querySelector(SEL_ISIAN_TABEL) ||
                    baris.querySelector(SEL_ISIAN_TABEL);
                if (!isian) return;
                event.preventDefault();
                pasangKursorDiIsian(isian, { x: event.clientX, diAkhir: false });
            });
            container.addEventListener('keydown', (event) => {
                if (event.ctrlKey || event.metaKey || event.altKey) return;
                const kunci = event.key;
                if (typeof kunci !== 'string' || kunci.length !== 1) return;
                const sel = window.getSelection();
                if (!sel || !sel.rangeCount || !sel.isCollapsed) return;
                const simpul = sel.anchorNode;
                if (!simpul || simpul.nodeType !== 3) return;
                if (!/dst/i.test(simpul.nodeValue)) return;
                const td = simpul.parentElement && simpul.parentElement.closest
                    ? simpul.parentElement.closest('td, th')
                    : null;
                if (!td) return;
                const table = td.closest('table');
                if (!table || !container.contains(table)) return;
                if (!tabelAutoState.has(table)) return;
                const cocok = /dst/i.exec(simpul.nodeValue);
                if (!cocok) return;
                if (sel.anchorOffset <= cocok.index) return;
                if (sel.anchorOffset >= cocok.index + 3) return;
                const isian = td.querySelector(SEL_ISIAN_TABEL);
                const rentang = document.createRange();
                if (isian) {
                    rentang.selectNodeContents(isian);
                    rentang.collapse(true);
                } else {
                    rentang.setStart(simpul, cocok.index);
                    rentang.collapse(true);
                }
                sel.removeAllRanges();
                sel.addRange(rentang);
            });
            container.addEventListener('input', () => {
                const sel = window.getSelection();
                if (!sel || !sel.anchorNode) return;
                let simpul = sel.anchorNode;
                if (simpul.nodeType === 3) simpul = simpul.parentElement;
                if (!simpul || !simpul.closest) return;
                const td = simpul.closest('td, th');
                if (!td) return;
                const table = td.closest('table');
                if (!table || !container.contains(table)) return;
                const state = tabelAutoState.get(table);
                if (!state) return;
                const tbody = table.tBodies[0];
                if (!tbody || !tbody.rows.length) return;
                const baris = td.parentElement;
                if (!baris || baris.tagName !== 'TR') return;
                if (state.dstDi >= 0 && baris.cells && baris.cells[state.dstDi] === td) {
                    rapikanKetikanDiPenanda(baris, state);
                }
                if (state.induk.has(baris)) {
                    batalkanBarisTabel(table, state, baris);
                    return;
                }
                if (baris !== tbody.rows[tbody.rows.length - 1]) return;
                if (barisTabelKosong(baris, state)) return;
                const dstAsli = state.dstDi === 0 ? teksSelTabel(baris.cells[0]) : '';
                const fillerAsli = materikanBarisTabel(baris, state);
                const salinan = salinBarisTabel(table, state, baris);
                if (!salinan) return;
                state.induk.set(baris, {
                    salinan: salinan,
                    dstAsli: dstAsli,
                    fillerAsli: fillerAsli
                });
            });
        }
        function tambahTombolHapusBaris(baris) {
            if (!baris || baris.tagName !== 'TR' || !baris.cells || !baris.cells.length) return;
            const td = baris.cells[baris.cells.length - 1];
            if (!td || td.querySelector('.' + KELAS_TOMBOL_HAPUS_BARIS)) return;
            const tombol = document.createElement('button');
            tombol.type = 'button';
            tombol.className = KELAS_TOMBOL_HAPUS_BARIS + ' no-print';
            tombol.contentEditable = 'false';
            tombol.setAttribute('title', 'Hapus baris ini');
            tombol.setAttribute('aria-label', 'Hapus baris ini');
            tombol.dataset.hapusBaris = '1';
            let sedangHapus = false;
            tombol.addEventListener('mousedown', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                if (sedangHapus) return;
                sedangHapus = true;
                setTimeout(function () { sedangHapus = false; }, 0);
                const b = tombol.closest('tr');
                const t = tombol.closest('table');
                if (b && t) hapusBarisTabel(t, b);
            });
            tombol.addEventListener('click', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                if (sedangHapus) return;
                const b = tombol.closest('tr');
                const t = tombol.closest('table');
                if (b && t) hapusBarisTabel(t, b);
            });
            td.appendChild(tombol);
            td.style.position = 'relative';
        }
        function adalahBarisPenutup(baris, state) {
            if (!baris) return false;
            if (state && state.dstDi >= 0) {
                const td = baris.cells[state.dstDi];
                return !!td && /dst/i.test(td.textContent || '');
            }
            return /dan seterusnya/i.test(baris.textContent || '');
        }
        function kembalikanBarisPenutup(table, state) {
            const tbody = table.tBodies && table.tBodies[0];
            if (!tbody || !state || !state.pristin) return;
            const tampung = document.createElement('tbody');
            tampung.innerHTML = state.pristin;
            const penutup = tampung.firstElementChild;
            if (!penutup) return;
            penutup.querySelectorAll(SEL_ISIAN_TABEL).forEach(k => {
                k.innerHTML = '';
                k.removeAttribute('data-field');
                k.removeAttribute('data-kosong');
                k.removeAttribute('data-pspp-bound');
                k.removeAttribute('tabindex');
            });
            tbody.appendChild(penutup);
            tambahTombolHapusBaris(penutup);
        }
        function hapusBarisTabel(table, baris) {
            const tbody = table.tBodies && table.tBodies[0];
            if (!tbody || !baris || baris.parentNode !== tbody) return;
            if (tbody.rows.length <= 1) {
                showToast('Minimal satu baris harus tetap ada.');
                return;
            }
            const state = tabelAutoState.get(table);
            const autoDihapus = baris.hasAttribute('data-tabel-auto');
            tbody.removeChild(baris);
            if (state) {
                Array.from(state.induk.keys()).forEach(induk => {
                    const entri = state.induk.get(induk);
                    if (!induk.isConnected || !entri || !entri.salinan || !entri.salinan.isConnected) {
                        state.induk.delete(induk);
                    }
                });
                if (autoDihapus && !adalahBarisPenutup(tbody.rows[tbody.rows.length - 1], state)) {
                    kembalikanBarisPenutup(table, state);
                }
            }
            showToast('Baris tabel dihapus.');
        }
        function pasangTombolHapusBaris(container) {
            if (!container) return;
            container.querySelectorAll('table').forEach(table => {
                if (!table.tHead || !table.tHead.querySelector('th')) return;
                const tbody = table.tBodies && table.tBodies[0];
                if (!tbody || !tbody.rows.length) return;
                Array.from(tbody.rows).forEach(tambahTombolHapusBaris);
            });
        }
        function attachHapusBarisBehavior(container) {
            if (!container || container.dataset.hapusBarisBound === '1') return;
            container.dataset.hapusBarisBound = '1';
            container.addEventListener('click', (event) => {
                const tombol = event.target.closest
                    ? event.target.closest('.' + KELAS_TOMBOL_HAPUS_BARIS)
                    : null;
                if (!tombol || !container.contains(tombol)) return;
                event.preventDefault();
                event.stopPropagation();
                const baris = tombol.closest('tr');
                const table = tombol.closest('table');
                if (baris && table) hapusBarisTabel(table, baris);
            });
        }
        function hapusTombolHapusDariHTML(html) {
            if (!html || html.indexOf(KELAS_TOMBOL_HAPUS_BARIS) === -1) return html;
            const wadah = document.createElement('div');
            wadah.innerHTML = html;
            wadah.querySelectorAll('.' + KELAS_TOMBOL_HAPUS_BARIS).forEach(el => el.remove());
            return wadah.innerHTML;
        }

export {
  SEL_ISIAN_TABEL, POLA_PENANDA_SEL, POLA_SEL_FILLER, tabelAutoSeq,
  teksSelTabel, naikkanLabel, bacaTabelDaftar, simpanPristinBarisTabel,
  teksLuarIsian, barisTabelKosong, lepasDstDiSel, sisaKetikanPenanda,
  rapikanKetikanDiPenanda, materikanBarisTabel, salinBarisTabel,
  batalkanBarisTabel, attachTabelAutoBehavior, tambahTombolHapusBaris,
  adalahBarisPenutup, kembalikanBarisPenutup, hapusBarisTabel,
  pasangTombolHapusBaris, attachHapusBarisBehavior, hapusTombolHapusDariHTML,
};
