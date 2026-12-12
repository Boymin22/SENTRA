/* Helper label dan ringkasan isian blangko PSPP. */

        function teksRingkasPspp(el) {
            return (el?.textContent || '').replace(/\s+/g, ' ').trim();
        }

        function cariJudulBagianPspp(field) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            let halaman = null;
            let node = field;
            while (node && node !== document.body) {
                if (node.classList && node.classList.contains('page')) {
                    halaman = node;
                    break;
                }
                node = node.parentElement;
            }
            const scope = halaman || container || document;
            const kandidat = Array.from(scope.querySelectorAll(
                '.roman-title, .main-heading, .sub-heading, .section-title, .title-underline, h1, h2, h3, h4'
            ));
            let judul = '';
            kandidat.forEach((el) => {
                if (el.contains(field)) return;
                if (el.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING) {
                    const teks = teksRingkasPspp(el);
                    if (teks && teks.length > 2) judul = teks;
                }
            });
            if (judul) return judul.slice(0, 90);

            // Blangko hasil konversi PDF tidak memakai kelas judul. Kop dan
            // header tabelnya adalah span absolut di bagian atas halaman.
            if (halaman) {
                let fieldTop = 0;
                let penelusur = field;
                while (penelusur && penelusur !== halaman && fieldTop === 0) {
                    const top = parseFloat((penelusur.style?.top || '').replace('pt', ''));
                    if (Number.isFinite(top) && top > 0) fieldTop = top;
                    penelusur = penelusur.parentElement;
                }
                const spans = Array.from(halaman.querySelectorAll('span')).map((el) => ({
                    teks: teksRingkasPspp(el),
                    top: parseFloat((el.style?.top || '').replace('pt', '')) || 0,
                    left: parseFloat((el.style?.left || '').replace('pt', '')) || 0,
                })).filter((s) => s.teks
                    && s.top < fieldTop - 8
                    && !/^[\s\d.*/)\-]+$/i.test(s.teks)
                    && !/^(no|dst)$/i.test(s.teks));
                spans.sort((a, b) => a.top - b.top || a.left - b.left);
                // Kop surat berada pada satu baris yang sama; header tabel
                // di bawahnya bukan judul bagian.
                const topPertama = spans.length ? spans[0].top : 0;
                const dariSpans = spans
                    .filter((s) => s.top - topPertama <= 4)
                    .slice(0, 8)
                    .map((s) => s.teks).join(' ')
                    .replace(/\s+/g, ' ').trim();
                if (dariSpans.length > 3) return dariSpans.slice(0, 90);

                const pages = Array.from((container || document).querySelectorAll('.page'));
                const indeks = pages.indexOf(halaman);
                if (indeks >= 0) return `Halaman ${indeks + 1}`;
            }
            return 'Isian Blangko';
        }

        /** Judul cadangan untuk tabel yang tidak punya judul bagian eksplisit. */
        function judulTabelFallback(table) {
            const teks = (table.querySelector('thead')?.textContent || '')
                .replace(/\s+/g, ' ')
                .toLowerCase();
            if (/jenis dokumen/.test(teks)) return 'KELENGKAPAN DOKUMEN';
            if (/alat bukti/.test(teks)) return 'DAFTAR ALAT BUKTI';
            if (/nama bukti/.test(teks)) return 'DAFTAR BUKTI';
            if (/hari\/tanggal|pimpinan mediasi/.test(teks)) return 'JADWAL PERSIDANGAN';
            return 'Tabel Isian';
        }

        /** Teks yang berada tepat sebelum isian di dalam induk yang sama. */
        function teksSebelumFieldPspp(field) {
            const dilewati = new Set(['STYLE', 'SCRIPT', 'NOSCRIPT', 'TEMPLATE']);
            let node = field;
            for (let naik = 0; naik < 4 && node && node !== document.body; naik++) {
                // Jangan pernah menaik ke luar lembar: di atasnya ada teks
                // petunjuk pratinjau dan CSS yang bukan label isian.
                if (node.classList
                    && (node.classList.contains('page') || node.classList.contains('pspp-doc'))) break;
                let teks = '';
                let prev = node.previousSibling;
                while (prev) {
                    if (prev.nodeType === 3) {
                        teks = prev.textContent + teks;
                    } else if (prev.nodeType === 1 && !dilewati.has(prev.tagName)) {
                        // Jangan menyeberang ke isian lain: teks setelah isian
                        // sebelumnya adalah bagian kalimat yang sedang dicari.
                        if (prev.matches('[data-field]') || prev.querySelector('[data-field]')) break;
                        teks = (prev.textContent || '') + teks;
                    }
                    prev = prev.previousSibling;
                }
                teks = teks.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
                if (teks && !/^[\s.,:;*)+/\-]*$/.test(teks)) return teks;
                node = node.parentElement;
            }
            return '';
        }

        /** Ringkas teks menjadi label pendek sesuai gaya formulir B1. */
        function ringkasLabelFieldPspp(teks) {
            let t = String(teks || '')
                .replace(/\u00a0/g, ' ')
                .replace(/\*+\)?/g, ' ')
                .replace(/[.,;:]+$/g, '')
                .replace(/\s+/g, ' ')
                .trim();
            if (!t) return '';

            t = t.replace(/^[\s/)\-]+/, '').trim();
            const bagian = t.split(/(?:[.;:]\s+|,\s+)/).filter(Boolean);
            if (bagian.length > 1 && bagian[bagian.length - 1].length >= 3) {
                t = bagian[bagian.length - 1].trim();
            }
            t = t.replace(/\s+(?:sesuai|berdasarkan)\s+dengan\s+.*$/i, '').trim();

            let kata = t.split(' ').filter(Boolean);
            const buang = new Set([
                'pada', 'di', 'ke', 'dari', 'untuk', 'bagi', 'dengan', 'dan', 'atau',
                'serta', 'ini', 'itu', 'tersebut', 'wajib', 'bahwa', 'yaitu', 'yakni',
                'a.', 'b.', 'c.', 'd.', 'e.', 'f.', 'g.', 'h.', '1.', '2.', '3.', '4.', '5.',
            ]);
            while (kata.length > 1 && buang.has(kata[0].toLowerCase())) kata.shift();
            if (kata.length > 6) kata = kata.slice(-6);

            t = kata.join(' ').trim();
            if (t.length > 52) t = t.slice(0, 52).replace(/\s+\S*$/, '').trim();
            return t;
        }

        /** Label cadangan dari nama field, mis. pspp4_tanggal_penyerahan. */
        function labelDariKunciFieldPspp(key) {
            return String(key || '')
                .replace(/^pspp\d+_/i, '')
                .replace(/_sel_\d+$/i, '')
                .replace(/_?\d+$/i, '')
                .replace(/_/g, ' ')
                .replace(/\b\w/g, (c) => c.toUpperCase())
                .trim();
        }

        function cariLabelFieldPspp(field) {
            const rawKey = field.getAttribute('data-field') || '';
            const kunci = labelDariKunciFieldPspp(rawKey);
            const labelBuruk = (teks) => !teks
                || /^\d+[.)]?$/i.test(teks)
                || /pratinjau|panel kiri|langsung tampil/i.test(teks);
            // Nama field asli (bukan field otomatis) lebih rapi daripada
            // potongan kalimat panjang di sekitar isian.
            const kunciBaik = kunci
                && kunci.split(' ').length >= 2
                && !/^(?:Auto|Baris|Kolom)\s+\d+$/i.test(kunci)
                && !/^pspp\d+_/i.test(rawKey);

            // 0) Label eksplisit dari generator (paling dekat dengan blangko).
            //    Untuk isian tabel, pertahankan nama kolomnya: "Baris 1 —
            //    Nomor Register" jauh lebih jelas daripada hanya "Baris 1".
            const eksplisit = field.getAttribute('data-label') || '';
            if (/^Baris\s+\d+/i.test(eksplisit)) return eksplisit.trim();
            if (eksplisit) {
                const dariEksplisit = ringkasLabelFieldPspp(eksplisit);
                if (dariEksplisit && !labelBuruk(dariEksplisit)
                    && dariEksplisit.split(' ').length <= 6) return dariEksplisit;
            }

            // 1) Baris formulir: label di kiri (mis. "Nama", "Alamat").
            const baris = field.closest('.meta-row, .id-row, .pemberi-row, .row, tr');
            if (baris) {
                const label = baris.querySelector('.meta-label, .id-label, .pemberi-label, .label, th');
                if (label && !label.contains(field)) {
                    const teks = teksRingkasPspp(label);
                    if (teks) return teks;
                }
                if (baris.tagName === 'TR') {
                    const sel = field.closest('td');
                    if (sel) {
                        const idx = Array.from(baris.children).indexOf(sel);
                        const tabel = baris.closest('table');
                        const header = tabel?.querySelector('thead tr');
                        if (header && header.children[idx]) {
                            const teks = teksRingkasPspp(header.children[idx]);
                            if (teks) return teks;
                        }
                        const pertama = baris.children[0];
                        if (pertama && pertama !== sel) {
                            const teks = teksRingkasPspp(pertama);
                            if (teks) return teks;
                        }
                    }
                }
            }

            // 2) Teks tepat sebelum isian, kecuali nama field asli sudah jelas.
            const label = ringkasLabelFieldPspp(teksSebelumFieldPspp(field));
            const umum = /^(hari|hari ini|tanggal|bulan|tahun|pukul|berupa)$/i;
            if (kunciBaik && !umum.test(kunci)) return kunci;
            if (!labelBuruk(label) && !umum.test(label)) return label;
            if (kunci) {
                if (/^perbaikan$/i.test(kunci)) return 'Dokumen Perbaikan';
                if (/^nomor terima$/i.test(kunci)) return 'Nomor Tanda Terima';
                return kunci;
            }
            if (!labelBuruk(label)) return label;

            // 3) Placeholder yang deskriptif (bila bukan titik-titik).
            const ph = field.getAttribute('data-placeholder') || '';
            if (ph && !/^[.\s…]+$/.test(ph)) return ringkasLabelFieldPspp(ph);

            return kunci;
        }

        /* Panel kiri PSPP memakai section + grid seperti formulir B.1:
           satu label dan satu input per isian, tanpa blok kalimat inline. */

        function labelKolomTabel(table) {
            const rows = Array.from(table.querySelectorAll('thead tr'));
            if (!rows.length) return [];
            const grid = [];
            rows.forEach((tr, r) => {
                if (!grid[r]) grid[r] = [];
                let c = 0;
                Array.from(tr.children).forEach((cell) => {
                    while (grid[r][c] !== undefined) c++;
                    const rowspan = Math.max(1, parseInt(cell.getAttribute('rowspan') || '1', 10));
                    const colspan = Math.max(1, parseInt(cell.getAttribute('colspan') || '1', 10));
                    const teks = (cell.innerHTML || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').replace(/\*+/g, '').trim();
                    for (let dr = 0; dr < rowspan; dr++) {
                        if (!grid[r + dr]) grid[r + dr] = [];
                        for (let dc = 0; dc < colspan; dc++) grid[r + dr][c + dc] = teks;
                    }
                    c += colspan;
                });
            });
            const lebar = Math.max(0, ...grid.map((row) => row.length));
            const labels = [];
            for (let c = 0; c < lebar; c++) {
                let label = '';
                for (let r = grid.length - 1; r >= 0; r--) {
                    const teks = (grid[r] && grid[r][c]) || '';
                    if (teks && !/^jumlah$/i.test(teks)) {
                        label = teks;
                        break;
                    }
                }
                labels.push(label);
            }
            return labels;
        }

        /** Label pendek untuk kolom isian. */
        function ringkasLabelIsian(label, key) {
            const teks = String(label || '').replace(/\s+/g, ' ').trim();
            if (/cetak/i.test(teks)) return 'Cetak';
            if (/digital/i.test(teks)) return 'Digital';
            if (/jenis dokumen/i.test(teks)) return 'Dokumen';
            if (/^no$/i.test(teks)) return 'No';
            return teks || String(key || '');
        }

        /** Ambil sel (td/th) langsung dari satu baris tabel. */
        function selBarisTabel(tr) {
            return Array.from(tr ? tr.children : []).filter((el) => el.tagName === 'TD' || el.tagName === 'TH');
        }

        /** Cari isian [data-field] pada sel, termasuk bila sel itu sendiri isian. */
        function fieldDalamSel(sel) {
            if (!sel) return null;
            if (sel.matches && sel.matches('[data-field]')) return sel;
            return sel.querySelector('[data-field]');
        }

export {
  teksRingkasPspp, cariJudulBagianPspp, judulTabelFallback,
  teksSebelumFieldPspp, ringkasLabelFieldPspp, labelDariKunciFieldPspp,
  cariLabelFieldPspp, labelKolomTabel, ringkasLabelIsian,
  selBarisTabel, fieldDalamSel,
};
