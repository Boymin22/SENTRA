/* Nilai field PSPP, ukuran kertas, dan render blangko PSPP. */

        // =====================================================================
        // BLANGKO PSPP (PENYELESAIAN SENGKETA PROSES PEMILU)
        //
        // Markup & CSS blangko berasal dari berkas resmi Bawaslu dan
        // dipertahankan apa adanya (hanya di-scope ke .pspp-doc). Tugas di
        // sini: menyuntikkan nilai dari wadah/arsip ke span[data-field] dan
        // menempelkan perilaku isian langsung.
        // =====================================================================

        /** Peta field PSPP -> nilai dari data arsip/wadah. */
        function buildPsppFieldValues(model, d) {
            const data = d || {};
            const nomor = document.getElementById('wadah_nomor')?.value || data.nomor || '';
            const pemohon = document.getElementById('wadah_pelapor')?.value || data.pemohon || data.pelapor_nama || '';
            const tanggal = document.getElementById('wadah_tanggal')?.value || data.tanggal || '';
            const penerima = document.getElementById('wadah_penerima')?.value || data.ttd_penerima || '';
            const termohon = data.termohon || 'KPU Kota Pasuruan';
            const objek = data.objek || '';

            return {
                // ---- PSPP 1: Permohonan Penyelesaian Sengketa ----
                nomor: nomor,
                lampiran: data.lampiran || '',
                // Identitas pemohon (1.a Nama) diisi dari nama pelapor, sama
                // seperti kolom tanda tangannya — lihat GRUP_NAMA.
                pspp1_id_1: pemohon,
                pspp2_val_1: pemohon,
                pemohon_mediasi_a: pemohon,
                pspp19_h1_label0: pemohon,
                pspp21_h1_label0: pemohon,
                pspp1_partai: data.partai || '',
                pspp1_surat_kuasa_nomor: data.surat_kuasa_nomor || '',
                pspp1_surat_kuasa_tanggal: data.surat_kuasa_tanggal || '',
                pspp1_kuasa_1: data.kuasa_1 || '',
                pspp1_kuasa_2: data.kuasa_2 || '',
                pspp1_advokat_kedudukan: data.advokat_kedudukan || '',
                pspp1_advokat_alamat: data.advokat_alamat || '',
                pspp1_advokat_telp: data.advokat_telp || '',
                pspp1_advokat_nomor: data.advokat_nomor || '',
                pspp1_advokat_email: data.advokat_email || '',
                pspp1_objek_nomor: data.objek_nomor || '',
                pspp1_objek_tahun: data.objek_tahun || '',
                pspp1_objek_tentang: objek,
                pspp1_objek_tanggal: data.objek_tanggal || '',
                pspp1_termohon_kedudukan: data.termohon_kedudukan || 'Kota Pasuruan',
                pspp1_termohon_alamat: data.termohon_alamat || '',
                pspp1_termohon_telp: data.termohon_telp || '',
                pspp1_kota_tanggal: data.kota_tanggal || tanggal,

                // ---- PSPP 2: Surat Kuasa Khusus ----
                pspp2_nomor: data.nomor_pspp2 || nomor,
                pspp2_jabatan: data.jabatan || '',
                pspp2_jabatan_2: data.jabatan_2 || data.jabatan || '',
                pspp2_penerima_kuasa: data.penerima_kuasa || '',
                pspp2_penerima_kuasa_2: data.penerima_kuasa_2 || '',
                pspp2_penerima_kuasa_3: data.penerima_kuasa_3 || '',
                pspp2_alamat_kantor: data.alamat_kantor || '',
                pspp2_kota_tanggal: data.kota_tanggal || tanggal,

                // ---- PSPP 17: Berita Acara Mediasi ----
                pspp17_auto_1: data.nomor_reg || data.nomor_pspp17 || nomor,
                pspp17_kolom_1: data.nomor_reg || data.nomor_pspp17 || nomor,
                pspp17_auto_2: data.hari || '',
                pspp17_auto_3: data.tanggal || data.tanggal_angka || '',
                pspp17_auto_4: data.bulan || '',
                pspp17_auto_5: data.tahun || '',
                pspp17_kolom_2: data.pimpinan1 || '',
                pspp17_kolom_3: data.pimpinan2 || '',
                pspp17_kolom_4: data.pimpinan3 || '',
                pemohon_mediasi_a: (data.pemohon_hadir&&data.pemohon_hadir[0]) || pemohon || '',
                pemohon_mediasi_b: (data.pemohon_hadir&&data.pemohon_hadir[1]) || '',
                pspp17_auto_6: (data.pemohon_hadir&&data.pemohon_hadir.slice(2).filter(Boolean).join('; ')) || '',
                termohon_mediasi_a: (data.termohon_hadir&&data.termohon_hadir[0]) || termohon || '',
                termohon_mediasi_b: (data.termohon_hadir&&data.termohon_hadir[1]) || '',
                pspp17_auto_7: (data.termohon_hadir&&data.termohon_hadir.slice(2).filter(Boolean).join('; ')) || '',
                catatan_proses_mediasi: Array.isArray(data.catatan_tidak) ? data.catatan_tidak.filter(Boolean).join('; ') : (data.catatan_tidak || ''),
                pspp17_auto_8: '',
                hasil_kesepakatan: Array.isArray(data.hasil_sepakat) ? data.hasil_sepakat.filter(Boolean).join('; ') : (data.hasil_sepakat || ''),
                pspp17_auto_9: '',

                // ---- PSPP 3: Tanda Terima Dokumen ----
                pspp3_nomor: data.nomor_pspp3 || nomor,
                pspp3_hari: data.hari || '',
                pspp3_tanggal: data.tanggal_angka || '',
                pspp3_bulan: data.bulan || '',
                pspp3_tahun: data.tahun || '',
                pspp3_pukul: data.pukul || '',
                pspp3_identitas: pemohon,
                pspp3_penyerah: pemohon,

                // ---- PSPP 4: Berita Acara Verifikasi Permohonan ----
                pspp4_hari: data.hari || '',
                pspp4_tanggal: data.tanggal_angka || '',
                pspp4_bulan: data.bulan || '',
                pspp4_tahun: data.tahun || '',
                pspp4_pukul: data.pukul || '',
                pspp4_provinsi: data.provinsi || '',
                pspp4_kabupaten: data.kabupaten || '',
                pspp4_nomor_terima: data.nomor_tanda_terima || data.nomor_pspp3 || nomor,
                pspp4_perbaikan: data.perbaikan_dokumen || '',
                pspp4_provinsi_2: data.provinsi || '',
                pspp4_kabupaten_2: data.kabupaten || '',
                pspp4_tanggal_penyerahan: data.tanggal_penyerahan || '',

                // ---- PSPP 5: Berita Acara Verifikasi Hasil Perbaikan ----
                pspp5_hari: data.hari || '',
                pspp5_tanggal: data.tanggal_angka || '',
                pspp5_bulan: data.bulan || '',
                pspp5_tahun: data.tahun || '',
                pspp5_pukul: data.pukul || '',
                pspp5_provinsi: data.provinsi || '',
                pspp5_kabupaten: data.kabupaten || '',
                pspp5_nomor_terima: data.nomor_tanda_terima || data.nomor_pspp3 || nomor,
                pspp5_catatan: data.catatan_verifikasi || ''
            };
        }

        /**
         * Ukuran kertas cetak blangko PSPP, dalam milimeter.
         *
         * Seluruh dokumen SENTRA dicetak di kertas F4 / Folio 215 x 330 mm —
         * termasuk blangko PSPP. Blangko mendatar (PSPP 22, 24, 25) memakai
         * F4 dengan sisi panjang mendatar (330 x 215 mm).
         */
        const KERTAS_CETAK = { w: 215, h: 330 };

        function kertasCetakPspp(orientasi) {
            return orientasi === 'landscape'
                ? { w: KERTAS_CETAK.h, h: KERTAS_CETAK.w }
                : { w: KERTAS_CETAK.w, h: KERTAS_CETAK.h };
        }

        /** Render satu blangko PSPP menjadi HTML siap tampil/cetak. */
        function renderPsppDocument(model, d) {
            const tpl = window.getPsppTemplate(model);
            if (!tpl) return '';

            const values = buildPsppFieldValues(model, d);

            // Isi tiap span[data-field]. Titik-titik asli TIDAK ditulis ke
            // dalam elemen — dibiarkan sebagai data-placeholder agar CSS bisa
            // menampilkannya hanya saat isian kosong. Dengan begitu lebar
            // baris saat kosong sama persis dengan blangko aslinya.
            let html = tpl.html;
            html = html.replace(
                /<span class="pspp-field" data-field="([^"]+)" data-placeholder="([^"]*)" contenteditable="true"><\/span>/g,
                (_m, field, placeholder) => {
                    const value = window.escapeHtmlText(values[field] || '');
                    return `<span class="pspp-field" data-field="${field}" data-placeholder="${placeholder}" contenteditable="true">${value}</span>`;
                }
            );

            // Blangko PSPP berasal dari dokumen A4, tetapi SENTRA mencetaknya
            // di kertas F4 (215 x 330 mm) seperti seluruh dokumen lain.
            //
            // Susunan isi TIDAK diubah: seluruh halaman diperbesar seragam
            // (skala = sisi pendek F4 / sisi pendek blangko) lalu diletakkan
            // di atas kertas F4. Karena semua blangko bersisi pendek 210 mm,
            // skalanya selalu 215/210 = 1,0238x — cukup untuk memenuhi lebar
            // F4, dan tingginya (maks 304 mm) tetap di bawah 330 mm. Sisa
            // kertas menjadi margin putih, bukan isi yang terpotong.
            //
            // Pembesaran memakai `zoom` (bukan menaikkan ukuran huruf):
            // sebagian ukuran huruf di CSS blangko memakai `clamp()` dengan
            // batas atas px, sehingga melebarkan halaman saja tidak ikut
            // membesarkan teks. `zoom` membesarkan semuanya seragam.
            //
            // Blangko mendatar (PSPP 22, 24, 25) memakai kertas F4 mendatar
            // (330 x 215 mm); isinya diskalakan dengan aturan yang sama.
            const ukuran = tpl.ukuran || { w: 210, h: 297 };
            const orientasi = tpl.orientasi === 'landscape' ? 'landscape' : 'portrait';
            const kelas = orientasi === 'landscape' ? ' pspp-landscape' : '';
            const kertas = kertasCetakPspp(orientasi);
            const skala = Math.min(kertas.w / ukuran.w, kertas.h / ukuran.h);
            // --pspp-w / --pspp-h : ukuran halaman isi APA ADANYA (mm).
            // --pspp-zoom         : faktor pembesar agar memenuhi lebar F4.
            // --pspp-kertas-*     : ukuran kertas cetak (F4).
            // --pspp-lbh          : tinggi/lebar halaman isi, untuk min-height
            //                       di layar supaya bentuknya tetap seperti
            //                       kertas.
            const gaya =
                `--pspp-w:${ukuran.w}mm;--pspp-h:${ukuran.h}mm;` +
                `--pspp-zoom:${skala.toFixed(5)};` +
                `--pspp-kertas-w:${kertas.w}mm;--pspp-kertas-h:${kertas.h}mm;` +
                `--pspp-lbh:${(ukuran.h / ukuran.w).toFixed(4)};`;

            return `
                <style>${tpl.css}${window.PSPP_SHARED_CSS}</style>
                <div class="pspp-doc${kelas}" data-pspp-model="${model}"
                     data-orientasi="${orientasi}"
                     data-lebar-mm="${ukuran.w}" data-tinggi-mm="${ukuran.h}"
                     data-kertas-lebar-mm="${kertas.w}" data-kertas-tinggi-mm="${kertas.h}"
                     data-zoom="${skala.toFixed(5)}"
                     style="${gaya}">
                    ${html}                </div>
            `;
        }

        /** Isi satu field PSPP di lembar aktif (dipakai saat mengetik di wadah). */
        function syncPsppFieldValue(field, value) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;
            container.querySelectorAll(`.pspp-doc [data-field="${field}"]`).forEach(el => {
                el.innerHTML = window.escapeHtmlText(value || '');
            });
        }

        /**
         * Kunci lebar isian sengketa mengikuti panjang titik blangko aslinya.
         *
         * Ini penyebab utama "teks lompat/ke bawah": pada blangko sengketa,
         * deretan titik hanya bayangan CSS. Begitu diketik, bayangan itu
         * hilang sehingga isian menyusut dan seluruh kalimat ikut bergeser.
         * Formulir pelanggaran tidak mengalami ini karena isiannya flex:1
         * (lebarnya tetap). Di sini lebar diukur sekali dari data-placeholder
         * lalu dipasang sebagai min-width — hasilnya identik: tidak ada
         * pergeseran sedikit pun saat mengetik.
         */
         function kunciLebarFieldPspp(root) {
            const scope = root || document;
            if (!scope.querySelectorAll) return;
            scope.querySelectorAll('.pspp-doc .pspp-field').forEach((el) => {
                const placeholder = el.getAttribute('data-placeholder') || '';
                if (!placeholder) return;
                const penggaris = document.createElement('span');
                penggaris.setAttribute('aria-hidden','true');
                penggaris.style.cssText='position:absolute;left:-99999px;top:0;visibility:hidden;white-space:pre;pointer-events:none;';
                const hitung = window.getComputedStyle ? window.getComputedStyle(el) : null;
                if (hitung) {
                    penggaris.style.fontFamily=hitung.fontFamily;
                    penggaris.style.fontSize=hitung.fontSize;
                    penggaris.style.fontWeight=hitung.fontWeight;
                    penggaris.style.fontStyle=hitung.fontStyle;
                    penggaris.style.letterSpacing=hitung.letterSpacing;
                    penggaris.style.wordSpacing=hitung.wordSpacing;
                }
                penggaris.textContent=placeholder;
                document.body.appendChild(penggaris);
                const lebar=penggaris.getBoundingClientRect().width;
                penggaris.remove();
                if (lebar>0) {
                    el.style.minWidth=Math.ceil(lebar)+'px';
                    el.style.verticalAlign='top';
                    el.dataset.lebarTerkunci='1';
                }
            });
        }

export {
  KERTAS_CETAK, buildPsppFieldValues, kertasCetakPspp,
  renderPsppDocument, syncPsppFieldValue, kunciLebarFieldPspp,
};
