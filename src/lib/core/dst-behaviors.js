/* Perilaku baris daftar berakhiran "dst" pada lembar F4/PSPP. */

import { dstAutoState } from "./state.js";

        /* =================================================================
           BARIS "dst" YANG TURUN SENDIRI (DAFTAR BERURUT)

           Blangko resmi menutup daftar berurut dengan baris "dst", mis.:

               3. ……………… dst

           Begitu baris itu diisi petugas, "dst" pindah ke baris berikutnya
           menjadi "4. dst" — tanpa menyalin format manual dan tanpa merusak
           tata letak blangko.

           Cara kerjanya:
             1. Saat lembar dimuat, bentuk ASLI setiap baris "… dst" disimpan
                (`dstPristin`). Ini bentuk pristin, bukan hasil ketikan.
             2. Saat petugas mengetik pada baris "… dst", baris baru dibuat
                dari bentuk pristin itu — bukan dari baris yang sedang
                diketik — sehingga kelas, margin, penanda nomor, dan
                titik-titik isian sama persis dengan aslinya, dan ketikan
                baris sebelumnya tidak ikut terbawa.
             3. Nomor penanda dinaikkan (3. -> 4., 9. -> 10., c. -> d.) dan
                kata "dst" dilepas dari baris yang sudah terisi.
             4. Baris baru ikut terdaftar sebagai baris "dst", jadi bila
                petugas mengisinya, "dst" turun lagi (4. -> 5. -> 6. …).
             5. Bila isi baris induknya dihapus sampai kosong, baris baru
                ditarik kembali dan "dst" dipulihkan seperti semula.

           Dua penjagaan penting:
             - Pembungkus daftar (mis. `<div class="kuasa-list">` berisi
               "1. … 2. … 3. … dst") teksnya juga berpola baris "dst".
               `membungkusBarisDst` menolaknya supaya seluruh daftar tidak
               tersalin sebagai satu baris baru.
             - Kursor yang jatuh di dalam penanda nomor ("3|. dst") atau di
               dalam kata "dst" dipindahkan lebih dulu, supaya nomornya tidak
               ikut berubah dan "dst" tetap utuh.
           ================================================================= */
        const dstPristin = new WeakMap();   // baris "… dst" -> outerHTML aslinya
        let dstAutoSeq = 0;

        // Kelompok: 1 penanda nomor, 2 spasi, 3 isi, 4 "dst", 5 catatan kaki
        // (mis. "***"), 6 sisa ketikan yang jatuh SETELAH kata "dst".
        const POLA_BARIS_DST = /^(\d{1,3}|[A-Za-z])\.(\s*)([\s\S]*?)(dst)([\s*]*)([\s\S]*)$/i;
        const BATAS_TEKS_BARIS_DST = 300;

        /** Penanda nomor berikutnya: 3 -> 4, 9 -> 10, c -> d, C -> D. */
        function nomorBarisBerikutnya(tanda) {
            if (/^\d+$/.test(tanda)) return String(parseInt(tanda, 10) + 1);
            return String.fromCharCode(tanda.charCodeAt(0) + 1);
        }

        /**
         * Elemen ini MEMBUNGKUS baris "… dst" lain?
         *
         * Penting: daftar seperti
         *
         *      <div class="kuasa-list">
         *          <div>1. …</div>
         *          <div>2. …</div>
         *          <div>3. … dst</div>
         *      </div>
         *
         * teksnya juga berbentuk "1. 2. 3. … dst" sehingga lolos pola baris
         * "dst". Tanpa penjagaan ini pembungkusnya ikut dianggap baris, lalu
         * SELURUH daftar tersalin sebagai baris baru.
         */
        function membungkusBarisDst(el) {
            // Penjagaan murah: baris tunggal hampir selalu hanya punya 0–1
            // anak elemen, sedangkan pembungkus daftar punya beberapa. Baris
            // yang benar sudah ditemukan lebih dulu saat penelusuran naik dari
            // simpul kursor, jadi syarat ini tidak menghalangi kasus normal.
            if (el.children.length < 2) return false;

            const anak = el.querySelectorAll('div, p, li, tr, td');
            for (let i = 0; i < anak.length; i++) {
                const t = (anak[i].textContent || '').replace(/[\u200B\u00A0]/g, ' ').trim();
                if (!t || t.length > BATAS_TEKS_BARIS_DST) continue;
                const c = POLA_BARIS_DST.exec(t);
                if (c && !/dst/i.test(c[3]) && !/dst/i.test(c[6])) return true;
            }
            return false;
        }

        /**
         * Baca satu baris daftar: penanda nomor + isi + kata "dst"
         * (+ catatan kaki seperti "***"). Null bila bukan baris "dst".
         */
        function bacaBarisDst(el) {
            if (!el || el.nodeType !== 1 || !el.textContent) return null;

            const teks = el.textContent.replace(/[\u200B\u00A0]/g, ' ').trim();
            if (!teks || teks.length > BATAS_TEKS_BARIS_DST) return null;

            const cocok = POLA_BARIS_DST.exec(teks);
            if (!cocok) return null;

            // "dst" lain di dalam kalimat: bukan penutup daftar.
            if (/dst/i.test(cocok[3]) || /dst/i.test(cocok[6])) return null;

            // Pembungkus daftar (bukan baris tunggal): jangan dianggap baris.
            if (membungkusBarisDst(el)) return null;

            const sisaKetik = (cocok[6] || '').trim();

            return {
                tanda: cocok[1],
                ekor: cocok[5] || '',
                // Isi baris = bagian antara nomor dan "dst", ditambah ketikan
                // yang jatuh setelah "dst" (bila petugas mengklik ujung baris).
                isi: (cocok[3] + ' ' + sisaKetik).replace(/[.\s]/g, '')
            };
        }

        /** Simpan bentuk asli semua baris "… dst" pada lembar yang baru dimuat. */
        function simpanPristinBarisDst(container) {
            if (!container) return;
            container.querySelectorAll('div, p, li, tr').forEach(el => {
                if (dstPristin.has(el)) return;
                if (!bacaBarisDst(el)) return;
                dstPristin.set(el, el.outerHTML);
            });
        }

        /** Baris "dst" tempat kursor berada sekarang (null bila tidak ada). */
        function barisDstDiKursor(container) {
            const sel = window.getSelection();
            const simpul = sel && sel.anchorNode ? sel.anchorNode : null;
            if (!simpul || !container.contains(simpul)) return null;

            let el = simpul.nodeType === 3 ? simpul.parentElement : simpul;
            let naik = 0;
            while (el && el !== container && container.contains(el) && naik < 8) {
                const info = bacaBarisDst(el);
                if (info) return { baris: el, info: info };
                el = el.parentElement;
                naik++;
            }
            return null;
        }

        /** Baris hanya berisi penanda nomor + titik-titik kosong? */
        function barisDstKosong(el) {
            const teks = (el.textContent || '').replace(/[\u200B\u00A0]/g, ' ').trim();
            return teks.replace(/^(\d{1,3}|[A-Za-z])\./, '').replace(/[.\s*]/g, '') === '';
        }

        /**
         * Kosongkan semua isian pada salinan baris.
         *
         * `data-field` sengaja dilepas: baris baru adalah isian bebas, bukan
         * duplikat field arsip — supaya nilai formulir tidak tertulis ganda.
         */
        function bersihkanIsianBaris(el) {
            el.querySelectorAll('[contenteditable], .pspp-field, .pspp-blank, .b1-dot-field').forEach(k => {
                k.innerHTML = '';
                k.removeAttribute('data-kosong');
                k.removeAttribute('data-pspp-bound');
                k.removeAttribute('data-field');
                k.removeAttribute('tabindex');
            });
        }

        /** Ganti penanda nomor pada baris baru: "3." -> "4.", "c." -> "d.". */
        function naikkanNomorBaris(el, tanda) {
            const berikut = nomorBarisBerikutnya(tanda);
            const penelusur = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
            let n;
            while ((n = penelusur.nextNode())) {
                if (!/^\s*(\d{1,3}|[A-Za-z])\./.test(n.nodeValue)) continue;
                n.nodeValue = n.nodeValue.replace(/^(\s*)(\d{1,3}|[A-Za-z])\./, `$1${berikut}.`);
                return true;
            }
            return false;
        }

        /**
         * Lepas kata "dst" dari baris asli.
         *
         * Simpul teksnya TIDAK dibuang, hanya diubah isinya (mis. "dst***"
         * menjadi "***"), sehingga posisinya tetap ada dan "dst" bisa
         * dipulihkan persis seperti semula bila isian dikosongkan lagi.
         */
        function lepasKataDst(el) {
            const simpulTeks = [];
            const penelusur = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
            let n;
            while ((n = penelusur.nextNode())) simpulTeks.push(n);

            for (let i = simpulTeks.length - 1; i >= 0; i--) {
                const simpul = simpulTeks[i];
                const asli = simpul.nodeValue;

                // Kemunculan "dst" TERAKHIR di simpul ini.
                let terakhir = null;
                const pencari = /dst/gi;
                let m;
                while ((m = pencari.exec(asli))) terakhir = m;
                if (!terakhir) continue;

                // Tidak boleh ada "dst" lain sesudah simpul ini.
                const teksSesudah = simpulTeks.slice(i + 1).map(t => t.nodeValue).join('');
                if (/dst/i.test(teksSesudah)) continue;

                const sebelum = asli.slice(0, terakhir.index);
                const sesudah = asli.slice(terakhir.index + 3);

                // Deretan titik/spasi pengisi dibuang. Bila simpul ini juga
                // memuat penanda nomor ("3. ..dst"), penanda itu dipertahankan
                // utuh beserta satu spasi — supaya jarak ke isian tidak berubah.
                const adaTeksSebelumnya = simpulTeks.slice(0, i).some(t => t.nodeValue.trim());
                let bersih;

                if (/^[.\s]*$/.test(sebelum)) {
                    bersih = '';
                } else {
                    bersih = sebelum.replace(/[.\s]+$/, ' ');
                    if (!adaTeksSebelumnya) {
                        const penanda = /^\s*(\d{1,3}|[A-Za-z])\.\s*$/.exec(bersih);
                        if (penanda) bersih = penanda[1] + '. ';
                    }
                }

                const baru = bersih + sesudah;
                simpul.nodeValue = baru;

                // Mengubah nodeValue milik simpul tempat kursor berada membuat
                // Chrome melempar kursor ke awal simpul. Kursor dikembalikan ke
                // ujung isi supaya ketikan berikutnya menyambung, bukan
                // menumpuk terbalik ("uratS").
                const sel = window.getSelection();
                if (sel && sel.anchorNode === simpul) {
                    try {
                        const rentang = document.createRange();
                        rentang.setStart(simpul, baru.length);
                        rentang.collapse(true);
                        sel.removeAllRanges();
                        sel.addRange(rentang);
                    } catch (_e) {
                        /* posisi kursor dibiarkan apa adanya */
                    }
                }

                return {
                    simpul: simpul,
                    // Posisi kata "dst" di dalam simpul ini sesudah dilepas.
                    // Dipakai saat pembatalan untuk menaruh "dst" kembali di
                    // tempat semula.
                    posisi: bersih.length
                };
            }
            return null;
        }

        /**
         * Turunkan "dst" ke baris berikutnya saat baris ini mulai diisi.
         * Baris baru disalin dari bentuk pristin, jadi tata letak blangko
         * tidak berubah sedikit pun.
         */
        function pindahkanDstKeBarisBerikut(baris, info) {
            if (!baris || !baris.parentNode) return null;
            if (dstAutoState.has(baris)) return null;

            // 1. Baris baru dari bentuk asli (tanpa ketikan petugas).
            const pristin = dstPristin.get(baris);
            let salinan = null;

            if (pristin) {
                const tampung = document.createElement('div');
                tampung.innerHTML = pristin;
                salinan = tampung.firstElementChild;
            }

            if (!salinan) {
                salinan = baris.cloneNode(true);
                bersihkanIsianBaris(salinan);
            } else {
                // Isian pada baris baru adalah isian bebas: lepaskan kaitan
                // field arsipnya supaya nilai formulir tidak tertulis ganda.
                salinan.querySelectorAll('[data-field]').forEach(k => k.removeAttribute('data-field'));
                salinan.querySelectorAll('[data-kosong]').forEach(k => k.removeAttribute('data-kosong'));
            }

            naikkanNomorBaris(salinan, info.tanda);

            // 2. Lepas "dst" dari baris yang sedang diisi.
            const ekor = lepasKataDst(baris);
            if (!ekor) return null;

            // 3. Sisipkan baris baru tepat di bawahnya (format asli).
            baris.parentNode.insertBefore(salinan, baris.nextSibling);
            salinan.setAttribute('data-dst-auto-id', 'dst-' + (++dstAutoSeq));

            // 4. Baris baru juga baris "dst": bila diisi, "dst" turun lagi.
            if (!dstPristin.has(salinan)) dstPristin.set(salinan, salinan.outerHTML);

            dstAutoState.set(baris, { salinan: salinan, ekor: ekor });
            return ekor;
        }

        /**
         * Pastikan kursor masih berada di baris yang sedang diisi.
         *
         * Saat "dst" dilepas dari sel/simpulnya sendiri (mis. baris tabel
         * "c. | dst" pada Model B.1), simpul tempat kursor bisa ikut kosong
         * sehingga kursor hilang dan huruf berikutnya tumpah ke tempat lain.
         * Di sini kursor dikembalikan ke tempat isian baris itu.
         */
        function jagaKursorDiBaris(baris, ekor) {
            const sel = window.getSelection();
            if (!sel) return;

            const simpulKursor = sel.anchorNode;
            const masihDiBaris =
                simpulKursor &&
                (baris.contains(simpulKursor) || simpulKursor === baris);

            if (masihDiBaris && simpulKursor.nodeType === 3) return;

            const sasaran =
                (baris.querySelector && baris.querySelector('.pspp-field, .pspp-blank, .b1-dot-field')) ||
                (ekor && ekor.simpul && ekor.simpul.isConnected ? ekor.simpul : null) ||
                baris;

            const rentang = document.createRange();
            if (sasaran.nodeType === 3) {
                rentang.setStart(sasaran, Math.min(1, sasaran.nodeValue.length));
            } else {
                rentang.selectNodeContents(sasaran);
                rentang.collapse(false);
            }
            rentang.collapse(true);
            sel.removeAllRanges();
            sel.addRange(rentang);
        }

        /**
         * Batalkan baris otomatis: dipakai bila isian baris induknya
         * dikosongkan lagi, supaya blangko kembali seperti semula.
         */
        function batalkanDstOtomatis(baris) {
            const state = dstAutoState.get(baris);
            if (!state) return false;
            if (!barisDstKosong(baris)) return false;

            // Baris baru hanya ditarik bila masih utuh ("4. dst" kosong).
            const info = bacaBarisDst(state.salinan);
            if (!info || info.isi) return false;

            if (state.salinan.parentNode) state.salinan.parentNode.removeChild(state.salinan);

            // Pulihkan "dst" pada simpul teks yang sama seperti semula.
            //
            // Kata "dst" disisipkan kembali pada posisi asalnya di dalam isi
            // simpul SEKARANG — bukan dengan menulis ulang teks asli, karena
            // teks asli masih memuat huruf pertama ketikan petugas
            // ("3.  Bdst" -> "3.  B"). Dengan cara ini isi yang sudah
            // dikosongkan kembali menjadi "3.  dst" persis seperti blangko.
            if (state.ekor && state.ekor.simpul && state.ekor.simpul.isConnected) {
                try {
                    const simpul = state.ekor.simpul;
                    const isi = simpul.nodeValue || '';
                    if (!/dst/i.test(isi)) {
                        const posisi = Math.max(0, Math.min(state.ekor.posisi, isi.length));
                        simpul.nodeValue = isi.slice(0, posisi) + 'dst' + isi.slice(posisi);

                        // Mengubah nodeValue melempar kursor ke awal baris.
                        // Kursor dikembalikan ke tempat isian baris ini —
                        // bukan ke depan penanda nomor — supaya ketikan (atau
                        // Backspace) berikutnya tetap di dalam isian.
                        const sel = window.getSelection();
                        if (sel) {
                            const isian = baris.querySelector &&
                                baris.querySelector('.pspp-field, .pspp-blank, .b1-dot-field');
                            const rentang = document.createRange();
                            if (isian) {
                                rentang.selectNodeContents(isian);
                                rentang.collapse(false);
                            } else {
                                rentang.setStart(simpul, posisi);
                                rentang.collapse(true);
                            }
                            sel.removeAllRanges();
                            sel.addRange(rentang);
                        }
                    }
                } catch (_e) {
                    /* simpul sudah tidak terpakai — biarkan apa adanya */
                }
            }

            dstAutoState.delete(baris);
            return true;
        }

        function attachDstAutoBehavior(container) {
            if (!container || container.dataset.dstAutoBound === '1') return;
            container.dataset.dstAutoBound = '1';

            /**
             * Kursor yang jatuh DI DALAM atau SESUDAH kata "dst" dipindahkan
             * ke tepat sebelum kata itu. Tanpa ini, klik pada baris "3. dst"
             * lalu mengetik akan menyisip di tengah kata ("dKTPst") sehingga
             * "dst" tidak lagi dikenali dan baris baru tak pernah turun.
             *
             * Ketikan TIDAK dicegat: huruf masuk seperti biasa, lalu
             * penanganan `input` di bawah yang menurunkan "dst" ke baris
             * berikutnya. Dengan begitu perilaku mengetik tetap wajar
             * (termasuk IME, undo, dan penghapusan).
             */
            container.addEventListener('keydown', (event) => {
                if (event.ctrlKey || event.metaKey || event.altKey) return;
                const kunci = event.key;
                if (typeof kunci !== 'string' || kunci.length !== 1) return;

                const sel = window.getSelection();
                if (!sel || !sel.rangeCount || !sel.isCollapsed) return;

                const simpul = sel.anchorNode;
                if (!simpul || simpul.nodeType !== 3) return;

                if (!barisDstDiKursor(container)) return;

                const teks = simpul.nodeValue;
                const cocok = /dst/i.exec(teks);
                if (!cocok) return;

                // Awal daerah isian = tepat sesudah penanda nomor ("3. " /
                // "c. ") bila penanda itu berada di simpul yang sama, seperti
                // pada baris "3. &nbsp;dst" (PSPP 1/19/21) yang tidak punya
                // isian bertitik.
                const penanda = /^\s*(\d{1,3}|[A-Za-z])\.\s*/.exec(teks);
                const awalIsian = penanda ? penanda[0].length : 0;

                let tujuan = null;
                if (sel.anchorOffset > cocok.index) {
                    // Kursor di dalam/sesudah "dst": majukan ke sebelum kata itu.
                    tujuan = cocok.index;
                } else if (sel.anchorOffset < awalIsian) {
                    // Kursor jatuh di dalam penanda nomor ("3|. dst"): pindahkan
                    // ke awal isian supaya nomornya tidak ikut berubah ("3B. dst").
                    tujuan = Math.min(awalIsian, cocok.index);
                }
                if (tujuan === null) return;

                const rentang = document.createRange();
                rentang.setStart(simpul, tujuan);
                rentang.collapse(true);
                sel.removeAllRanges();
                sel.addRange(rentang);
            });

            container.addEventListener('input', () => {
                const kena = barisDstDiKursor(container);

                // Baris "… dst" yang sudah terisi: turunkan "dst" ke bawah.
                if (kena) {
                    if (kena.info.isi) {
                        const ekor = pindahkanDstKeBarisBerikut(kena.baris, kena.info);
                        if (ekor) jagaKursorDiBaris(kena.baris, ekor);
                    }
                    return;
                }

                // Baris yang "dst"-nya sudah turun lalu dikosongkan lagi.
                const sel = window.getSelection();
                let el = sel && sel.anchorNode
                    ? (sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode)
                    : null;
                let naik = 0;
                while (el && el !== container && container.contains(el) && naik < 8) {
                    if (dstAutoState.has(el)) {
                        batalkanDstOtomatis(el);
                        return;
                    }
                    el = el.parentElement;
                    naik++;
                }
            });
        }

export {
  BATAS_TEKS_BARIS_DST, POLA_BARIS_DST, dstAutoSeq, dstPristin,
  nomorBarisBerikutnya, membungkusBarisDst, bacaBarisDst,
  simpanPristinBarisDst, barisDstDiKursor, barisDstKosong,
  bersihkanIsianBaris, naikkanNomorBaris, lepasKataDst,
  pindahkanDstKeBarisBerikut, jagaKursorDiBaris,
  batalkanDstOtomatis, attachDstAutoBehavior,
};
