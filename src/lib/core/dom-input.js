/* Perilaku input/kursor lembar. Bergantung pada state.js dan evidence-stamp.js. */

import { appState, KELAS_TOMBOL_HAPUS_BARIS } from "./state.js";
import { lepaskanStempelDariHTML } from "./evidence-stamp.js";

        /* Penanda kursor: zero-width space.
           Chrome TIDAK bisa menaruh kursor di dalam elemen yang benar-benar
           kosong (tidak punya simpul teks), sehingga klik pada isian kosong
           menjatuhkan kursor ke paragraf induk dan ketikan tumpah ke luar
           isian. Menyisipkan satu karakter tak terlihat membuat isian punya
           tempat kursor, tanpa mengubah lebar maupun tampilan blangko. */
        const PENANDA_KURSOR = '\u200B';

        /** Isian tidak berisi teks nyata (hanya penanda kursor / sisa spasi). */
        function isianKosong(el) {
            if (!el) return true;
            const teks = (el.textContent || '').replace(/[\u200B\u00a0\s]+/g, '');
            return teks === '';
        }

        /** Beri penanda kursor pada isian yang kosong supaya bisa diketik.
         *
         *  Berlaku untuk semua bentuk isian — <span> bertitik, kolom identitas
         *  (<div>), dan sel tabel (<td>). Semuanya punya masalah yang sama:
         *  elemen kosong tidak punya simpul teks, sehingga Chrome tidak bisa
         *  menaruh kursor di dalamnya. */
        function siapkanIsianUntukKursor(el) {
            if (!el) return;
            if (!isianKosong(el)) return;
            if (el.textContent !== PENANDA_KURSOR) el.textContent = PENANDA_KURSOR;
            el.setAttribute('data-kosong', '1');
        }

        /**
         * Elemen yang benar-benar menjadi "editing host" (pemegang fokus).
         *
         * Isian bertitik adalah <span contenteditable="true"> yang berada DI
         * DALAM wadah contenteditable lain. Chrome hanya memberi fokus kepada
         * elemen terluar; memanggil focus() pada span-nya tidak berpengaruh
         * (fokus tetap pindah ke wadah) sehingga kursor tidak pernah masuk ke
         * isian. Karena itu kursor harus dipasang lewat wadah ini.
         */
        function cariEditingHost(el) {
            let simpul = el;
            while (simpul && simpul.parentElement && simpul.parentElement.isContentEditable) {
                simpul = simpul.parentElement;
            }
            return simpul;
        }

        /** Letakkan kursor di ujung isi isian. */
        function letakkanKursorDiAkhir(el) {
            const sel = window.getSelection();
            if (!sel) return;
            const rentang = document.createRange();
            rentang.selectNodeContents(el);
            rentang.collapse(false);
            sel.removeAllRanges();
            sel.addRange(rentang);
        }

        /**
         * Sisipkan baris baru (<br>) di dalam isian, di posisi kursor.
         *
         * `document.execCommand('insertLineBreak')` tidak bisa diandalkan:
         * hasilnya bergantung pada editing host dan bisa menyisipkan karakter
         * baris biasa, bukan <br>. Penyisipan manual membuat perilakunya pasti.
         *
         * Catatan penting: setelah <br>, kursor TIDAK bisa diletakkan langsung
         * dengan setStartAfter(br) — Chrome mengabaikannya dan ketikan
         * berikutnya hilang. Yang bekerja adalah menyediakan simpul teks
         * penanda kursor tepat setelah <br> lalu menaruh kursor di awal simpul
         * itu. Penanda tidak terlihat dan dibuang saat disimpan/dicetak.
         */
        function sisipkanBarisBaruDiIsian(isian) {
            if (!isian) return;
            const sel = window.getSelection();
            if (!sel || !sel.rangeCount) {
                letakkanKursorDiAkhir(isian);
                return;
            }

            let rentang = sel.getRangeAt(0);
            if (!isian.contains(rentang.startContainer)) {
                letakkanKursorDiAkhir(isian);
                rentang = sel.getRangeAt(0);
            }

            // Buang teks yang sedang terpilih, seperti Enter di Word.
            if (!rentang.collapsed) rentang.deleteContents();

            const br = document.createElement('br');
            rentang.insertNode(br);

            // Simpul teks penanda kursor sebagai tempat kursor di baris baru.
            const penanda = document.createTextNode(PENANDA_KURSOR);
            if (br.nextSibling) {
                br.parentNode.insertBefore(penanda, br.nextSibling);
            } else {
                br.parentNode.appendChild(penanda);
            }

            const baru = document.createRange();
            baru.setStart(penanda, 0);
            baru.collapse(true);
            sel.removeAllRanges();
            sel.addRange(baru);
        }

        /**
         * Pasang kursor di dalam isian dengan benar.
         *
         * Isian adalah <span> di dalam wadah contenteditable. Chrome TIDAK
         * memberikan fokus kepada span seperti itu — fokus selalu naik ke
         * wadah, dan isian tanpa isi tidak punya simpul teks untuk ditempati
         * kursor. Akibatnya klik pada isian kosong menjatuhkan kursor ke
         * paragraf induk dan ketikan tumpah ke tengah kalimat.
         *
         * Dua hal yang dilakukan di sini:
         *   1. fokuskan wadah (editing host) lebih dulu,
         *   2. beri isian penanda kursor bila kosong, lalu pasang Range di
         *      dalamnya — sehingga ketikan pasti masuk ke isian.
         */
        function pasangKursorDiIsian(el, opsi) {
            if (!el) return;
            const diAkhir = !opsi || opsi.diAkhir !== false;
            const posisiX = opsi && typeof opsi.x === 'number' ? opsi.x : null;

            const host = cariEditingHost(el);
            if (host && document.activeElement !== host) {
                if (!host.hasAttribute('tabindex')) host.setAttribute('tabindex', '-1');
                host.focus({ preventScroll: true });
            }

            if (isianKosong(el)) siapkanIsianUntukKursor(el);

            const sel = window.getSelection();
            if (!sel) return;

            const rentang = document.createRange();
            rentang.selectNodeContents(el);
            rentang.collapse(!diAkhir);

            // Isian berisi + klik di tengah teks: hormati posisi klik.
            if (!diAkhir && posisiX != null && !isianKosong(el)) {
                const simpulTeks = el.firstChild;
                if (simpulTeks && simpulTeks.nodeType === 3) {
                    try {
                        const r = el.getBoundingClientRect();
                        const klik = document.caretRangeFromPoint(posisiX, r.top + r.height / 2);
                        if (klik && el.contains(klik.startContainer)) {
                            rentang.setStart(klik.startContainer, klik.startOffset);
                            rentang.collapse(true);
                        }
                    } catch (_e) {
                        /* tetap di ujung isi */
                    }
                }
            }

            sel.removeAllRanges();
            sel.addRange(rentang);
        }

        /**
         * Buang penanda kursor begitu isian benar-benar berisi teks.
         *
         * Penanda hanya diperlukan saat isian kosong (supaya kursor punya
         * tempat). Kalau dibiarkan, penanda ikut terbaca sebagai isi isian —
         * misalnya saat menyimpan arsip atau memeriksa nilai isian. Karena
         * penanda selalu disisipkan sebagai karakter PERTAMA, pembersihannya
         * cukup memotong satu karakter di depan dan menggeser posisi kursor.
         */
        function rapikanPenandaKursor(el) {
            const anak = el.firstChild;
            if (!anak || anak.nodeType !== 3) return;
            if (anak.nodeValue.charAt(0) !== PENANDA_KURSOR) return;
            if (anak.nodeValue.length <= 1) return; // masih kosong

            const sel = window.getSelection();
            const kena = sel && sel.rangeCount > 0 && sel.anchorNode === anak;
            const offset = kena ? sel.anchorOffset : 0;

            anak.nodeValue = anak.nodeValue.slice(1);

            if (kena) {
                try {
                    const rentang = document.createRange();
                    rentang.setStart(anak, Math.max(0, offset - 1));
                    rentang.collapse(true);
                    sel.removeAllRanges();
                    sel.addRange(rentang);
                } catch (_e) {
                    /* biarkan posisi kursor apa adanya */
                }
            }
        }

        /** Jaga isian tetap punya tempat kursor selama dipakai mengetik. */
        function jagaPenandaKursor(el) {
            if (!el) return;
            rapikanPenandaKursor(el);
            if (isianKosong(el)) {
                // Semua isi dihapus: pasang lagi penanda agar ketikan
                // berikutnya tidak tumpah ke luar isian.
                siapkanIsianUntukKursor(el);
                pasangKursorDiIsian(el);
            } else {
                el.removeAttribute('data-kosong');
            }
        }

        function normalizeDotField(el) {
            if (!el) return;
            if (isianKosong(el)) {
                if (el.innerHTML !== '') el.innerHTML = '';
                el.removeAttribute('data-kosong');
            } else {
                el.removeAttribute('data-kosong');
            }
        }

        function attachDotFieldBehavior(root) {
            const scope = root || document;
            // Satu-satunya penanganan isian untuk SEMUA formulir — baik
            // penanganan pelanggaran (.b1-dot-field) maupun penyelesaian
            // sengketa (.pspp-field / .pspp-blank). Tidak ada lagi jalur
            // khusus yang berbeda perilakunya saat diketik.
            const FIELD_SEL = '.b1-dot-field, .pspp-doc .pspp-field, .pspp-doc .pspp-blank';
            scope.querySelectorAll(FIELD_SEL).forEach(el => {
                el.setAttribute('contenteditable', 'true');
            });

            // Event dari contenteditable sampai ke editing host (wadah), bukan
            // ke <span> isiannya. Jadi semuanya ditangani lewat delegasi.
            // Event input/klik dari isian sampai ke EDITING HOST (elemen
            // terluar yang memegang contenteditable), yaitu container lembar.
            // Memasang delegasi di `.f4-sheet` (anaknya) salah: ketikan
            // tidak pernah sampai ke sana karena event naik ke host.
            const wadah = cariEditingHost(scope) || scope;
            if (!wadah || !wadah.dataset || wadah.dataset.dotDelegasi === '1') return;
            wadah.dataset.dotDelegasi = '1';

            const isianDari = (event) => {
                const langsung =
                    event.target && event.target.closest
                        ? event.target.closest(FIELD_SEL)
                        : null;
                if (langsung) return langsung;

                // Event keyboard bisa dikirim ke editing host, bukan ke isian.
                const sel = window.getSelection();
                if (!sel || !sel.anchorNode) return null;
                let simpul = sel.anchorNode;
                if (simpul.nodeType === 3) simpul = simpul.parentElement;
                if (!simpul || !simpul.closest) return null;
                const isian = simpul.closest(FIELD_SEL);
                return isian && wadah.contains(isian) ? isian : null;
            };

            wadah.addEventListener('input', (event) => {
                const isian = isianDari(event);
                if (isian) jagaPenandaKursor(isian);

                // Event input dari contenteditable kadang sampai ke wadah
                // (editing host) tanpa isian yang bisa dikenali, sehingga
                // atribut data-kosong bisa tertinggal walau isian sudah
                // berisi — akibatnya titik tetap tampil dan teks terdorong
                // ke bawah. Sapu semua isian: yang sudah ada teks aslinya
                // pasti kehilangan atribut kosong, titik pun langsung hilang.
                wadah.querySelectorAll(FIELD_SEL).forEach(field => {
                    if (!isianKosong(field)) field.removeAttribute('data-kosong');
                });
            });

            wadah.addEventListener('paste', (event) => {
                const isian = isianDari(event);
                if (!isian) return;
                // Tempel sebagai teks biasa agar tidak membawa markup asing.
                event.preventDefault();
                const text = (event.clipboardData || window.clipboardData)?.getData('text') || '';
                document.execCommand('insertText', false, text);
            });

            wadah.addEventListener('keydown', (event) => {
                const isian = isianDari(event);
                if (!isian) return;

                // Enter menyisipkan <br> di dalam isian, bukan memecah
                // elemennya — sama seperti blok PSPP. Lihat catatan pada
                // attachPsppFieldBehavior.
                if (event.key === 'Enter') {
                    event.preventDefault();
                    sisipkanBarisBaruDiIsian(isian);
                    return;
                }

                // Backspace/Delete pada karakter terakhir: jaga kursor tetap di
                // dalam isian (lihat catatan pada attachPsppFieldBehavior).
                if (event.key !== 'Backspace' && event.key !== 'Delete') return;

                const sel = window.getSelection();
                if (!sel || !sel.rangeCount) return;
                const rentang = sel.getRangeAt(0);
                if (!isian.contains(rentang.startContainer)) return;
                if (!rentang.collapsed) return;

                const terlihat = (isian.textContent || '').replace(/\u200B/g, '');
                if (terlihat.length > 1) return;

                event.preventDefault();
                isian.innerHTML = '';
                siapkanIsianUntukKursor(isian);
                pasangKursorDiIsian(isian);
                isian.dispatchEvent(new Event('input', { bubbles: true }));
            });

            wadah.addEventListener('focusout', (event) => {
                const isian = isianDari(event);
                if (!isian) return;
                if (isianKosong(isian)) isian.innerHTML = '';
                isian.removeAttribute('data-kosong');
            });

            // Klik pada isian kosong harus menaruh kursor DI DALAM isian.
            // Alasannya sama dengan blangko PSPP: elemen kosong tidak punya
            // simpul teks, sehingga Chrome menjatuhkan kursor ke paragraf
            // induk dan ketikan tumpah ke kalimat.
            wadah.addEventListener('mousedown', (event) => {
                if (event.button !== 0) return;
                let isian =
                    event.target && event.target.closest
                        ? event.target.closest(FIELD_SEL)
                        : null;
                // Toleransi beberapa piksel juga berlaku untuk semua isian,
                // termasuk blangko sengketa, supaya klik yang meleset tetap
                // masuk ke kolom yang dimaksud.
                if (!isian) {
                    wadah.querySelectorAll(FIELD_SEL).forEach((k) => {
                        if (isian) return;
                        const r = k.getBoundingClientRect();
                        if (
                            event.clientX >= r.left - 4 &&
                            event.clientX <= r.right + 4 &&
                            event.clientY >= r.top - 4 &&
                            event.clientY <= r.bottom + 4
                        ) isian = k;
                    });
                }
                if (!isian) return;
                if (!isianKosong(isian)) return;
                event.preventDefault();
                pasangKursorDiIsian(isian, { x: event.clientX });
            });
        }

        function attachPsppFieldBehavior(root) {
            const scope = root || document;
            // 1. Kunci lebar isian dari panjang titik blangko
            //    (data-placeholder) — dilakukan sebelum penanganan ketikan.
            window.kunciLebarFieldPspp(scope);
            // 2. Seluruh perilaku mengetik (Enter, Backspace, paste, input,
            //    focusout, klik) memakai attachDotFieldBehavior — fungsi
            //    yang SAMA PERSIS dengan penanganan pelanggaran
            //    (.b1-dot-field, .pspp-field, .pspp-blank). Callers
            //    (loadSheetIntoDirectWorkspace, aktifkanLembarEditable)
            //    selalu panggil attachDotFieldBehavior lebih dulu; di sini
            //    juga dipanggil agar jalan satu pemanggil tetap sama.
            return attachDotFieldBehavior(scope);
        }

        /**
         * Bersihkan paste di luar isian (di badan lembar) agar lembar tetap
         * bisa diedit bebas tanpa merusak tata letak.
         *
         * Saat lembar bisa diketik seperti Word, pengguna bisa menempel teks
         * dari Word/WhatsApp. Tanpa pembersihan, markup asing (font, warna,
         * tabel, style) ikut masuk dan mengacaukan blangko. Yang diizinkan
         * hanya teks biasa + baris baru.
         */
        function attachSheetPasteCleanup(container) {
            if (!container || container.dataset.pasteBersih === '1') return;
            container.dataset.pasteBersih = '1';

            container.addEventListener('paste', (event) => {
                // Isian punya penanganannya sendiri (lihat
                // attachPsppFieldBehavior / attachDotFieldBehavior).
                if (event.target.closest && event.target.closest('.pspp-field, .pspp-blank, .b1-dot-field')) {
                    return;
                }

                const teks = (event.clipboardData || window.clipboardData)?.getData('text/plain');
                if (teks == null) return;

                event.preventDefault();
                // Sisipkan sebagai teks biasa; baris baru jadi <br> supaya
                // tidak memecah elemen di sekitarnya.
                const bagian = teks.split(/\r?\n/);
                bagian.forEach((baris, i) => {
                    if (i > 0) document.execCommand('insertLineBreak');
                    if (baris) document.execCommand('insertText', false, baris);
                });
            });
        }

        /**
         * Ambil HTML bersih dari sebuah lembar (dipakai pratinjau Cetak &
         * Arsip). Sama seperti getCurrentDirectWorkspaceSnapshotHTML:
         * tombol bantu, penanda kursor, dan atribut bantu dibuang supaya
         * hasil cetak/simpan tetap bersih.
         */
        function snapshotHTMLDariLembar(container) {
            if (!container) return '';
            const salinan = container.cloneNode(true);
            salinan.querySelectorAll('.' + KELAS_TOMBOL_HAPUS_BARIS).forEach(el => el.remove());
            return salinan.innerHTML
                .replace(/\u200B/g, '')
                .replace(/\s+data-kosong="1"/g, '')
                .replace(/\s+tabindex="-1"/g, '');
        }

        /**
         * Aktifkan lembar pratinjau (Cetak Laporan & Arsip Dokumen) supaya
         * bisa langsung diketik.
         *
         * Penanganannya SAMA PERSIS dengan menu Input Laporan — memakai
         * attachDotFieldBehavior + attachPsppFieldBehavior yang juga dipakai
         * penanganan pelanggaran. Jadi tidak ada lagi lembar yang tampak
         * seperti formulir tetapi tidak bisa diketik.
         */
        function aktifkanLembarEditable(container) {
            if (!container) return;
            container.contentEditable = 'true';
            container.setAttribute('spellcheck', 'false');

            attachDotFieldBehavior(container);
            attachPsppFieldBehavior(container);
            attachSheetPasteCleanup(container);

            if (container.dataset.simpanKetikPratinjau === '1') return;
            container.dataset.simpanKetikPratinjau = '1';

            let timer = null;
            container.addEventListener('input', () => {
                clearTimeout(timer);
                timer = setTimeout(() => {
                    const rec = container.id === 'archivePreviewSheet'
                        ? appState.archives.find(r => r.id === appState.previewRecordId)
                        : (appState.archives.find(r => r.id === appState.selectedPrintRecordId)
                            || appState.archives.filter(r => r.model === appState.activePrintModel)[0]);
                    if (!rec) return;
                    if (!rec.data) rec.data = {};
                    // Simpan hasil ketikan ke record (di memori) supaya ikut
                    // tercetak/terunduh dan tidak hilang saat pratinjau
                    // digambar ulang. Stempel tidak ikut dibekukan.
                    rec.data.directSheetHTML = lepaskanStempelDariHTML(
                        snapshotHTMLDariLembar(container)
                    );
                }, 250);
            });
        }

        /**
         * Simpan ketikan pada lembar pratinjau yang sedang terbuka SEBELUM
         * dicetak/diunduh. Dipanggil langsung oleh tombol Cetak/Unduh supaya
         * tidak ada ketikan terakhir yang tertinggal karena jeda debounce.
         */
        function simpanKetikkanPratinjauSekarang() {
            const pasangan = [
                {
                    id: 'a4DocumentCanvas',
                    ambil: () => appState.archives.find(r => r.id === appState.selectedPrintRecordId)
                        || appState.archives.filter(r => r.model === appState.activePrintModel)[0]
                },
                {
                    id: 'archivePreviewSheet',
                    ambil: () => appState.archives.find(r => r.id === appState.previewRecordId)
                }
            ];

            pasangan.forEach(({ id, ambil }) => {
                const el = document.getElementById(id);
                if (!el || !el.innerHTML.trim()) return;
                const rec = ambil();
                if (!rec) return;
                if (!rec.data) rec.data = {};
                rec.data.directSheetHTML = lepaskanStempelDariHTML(
                    snapshotHTMLDariLembar(el)
                );
            });
        }

export {
  PENANDA_KURSOR,
  isianKosong,
  siapkanIsianUntukKursor,
  cariEditingHost,
  letakkanKursorDiAkhir,
  sisipkanBarisBaruDiIsian,
  pasangKursorDiIsian,
  rapikanPenandaKursor,
  jagaPenandaKursor,
  normalizeDotField,
  attachDotFieldBehavior,
  attachPsppFieldBehavior,
  attachSheetPasteCleanup,
  snapshotHTMLDariLembar,
  aktifkanLembarEditable,
  simpanKetikkanPratinjauSekarang,
};
