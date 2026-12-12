/* Mesin ekspor PDF F4: susun halaman dan unduh berkas tunggal. */

import { appState } from "./state.js";
import { showToast } from "./utils.js";
import {
  getCurrentDirectWorkspaceSnapshotHTML,
  validasiLaporanWajib,
} from "./sheet-workspace.js";
import { simpanKetikkanPratinjauSekarang } from "./dom-input.js";
import { generateOfficialPrintHTML } from "./forms-model-b.js";

        function downloadCurrentWorkspaceSheetAsPDF() {
            const edFrame = document.getElementById('psppEditorFrame');
            const wsGrid = document.getElementById('laporanWorkspaceGrid');
            if (edFrame && wsGrid && wsGrid.classList.contains('pspp-full-mode')) {
                try { edFrame.contentWindow.postMessage({ type: 'SENTRA_EDITOR_PRINT' }, '*'); } catch (e) {}
                return;
            }
            if (!validasiLaporanWajib(null, 'cetak')) return;
            const model = appState.activeFormModel;
            const nomorRaw = (document.getElementById('wadah_nomor')?.value || '').trim();
            const nomor = (nomorRaw && nomorRaw !== '-') ? nomorRaw : model;
            const safeNomor = String(nomor).replace(/[^a-zA-Z0-9-_]/g, '_');
            const html = getCurrentDirectWorkspaceSnapshotHTML();
            triggerHtml2PdfDownload(html, `SENTRA_${model}_${safeNomor}.pdf`);
        }

        /**
         * Unduh blangko PSPP sebagai PDF di kertas F4.
         *
         * Berbeda dari lembar F4: blangko PSPP sudah berbentuk halaman penuh
         * (.page) dengan CSS-nya sendiri. Jadi tiap .page dirender terpisah
         * lalu ditempatkan pas pada halaman PDF.
         *
         * Kertas selalu F4 (215 x 330 mm); blangko mendatar (PSPP 22, 24, 25)
         * memakai F4 mendatar (330 x 215 mm). Isi blangko yang aslinya A4
         * dirender pada ukuran aslinya, lalu diperbesar SERAGAM saat
         * ditempatkan di halaman PDF (skala = sisi F4 / sisi isi) dan
         * diletakkan di tengah. Tidak ada peregangan, jadi isi tidak
         * terpotong; sisa kertas menjadi margin putih.
         *
         * Ukuran kertas dibaca dari data-kertas-lebar-mm / data-kertas-tinggi-mm,
         * ukuran isi dari data-lebar-mm / data-tinggi-mm — semuanya ditulis
         * renderPsppDocument.
         */
        function downloadPsppDocumentAsPDF(psppDoc, filename) {
            const namaKertas = (() => {
                const mendatar = psppDoc.dataset.orientasi === 'landscape'
                    || psppDoc.classList.contains('pspp-landscape');
                const w = parseFloat(psppDoc.dataset.kertasLebarMm) || (mendatar ? 330 : 215);
                const h = parseFloat(psppDoc.dataset.kertasTinggiMm) || (mendatar ? 215 : 330);
                return `F4 ${w.toFixed(0)}x${h.toFixed(0)}mm${mendatar ? ' mendatar' : ''}`;
            })();

            showToast(`Membuat PDF ${namaKertas}: ${filename}...`);

            return (async () => {
                try {
                    const halaman = await susunHalamanPdfPspp(psppDoc);
                    if (halaman.length === 0) {
                        showToast('Blangko PSPP tidak memiliki halaman untuk dicetak.');
                        return;
                    }
                    await simpanHalamanSebagaiPdf(halaman, filename);
                    showToast(`File ${filename} berhasil diunduh!`);
                } catch (error) {
                    console.error('[SENTRA] Gagal membuat PDF PSPP:', error);
                    showToast('Gagal membuat PDF. Silakan gunakan tombol Cetak.');
                }
            })();
        }

        /**
         * Susun daftar halaman PDF dari satu dokumen PSPP.
         *
         * Tidak menyimpan berkas — halaman dikembalikan sebagai deskriptor
         * agar beberapa blangko bisa digabung menjadi SATU PDF.
         */
        async function susunHalamanPdfPspp(psppDoc) {
            // Blangko mendatar (PSPP 22, 24, 25) memakai kertas dengan sisi
            // panjang di atas. Ukurannya ditukar, bukan isinya yang diputar.
            const mendatar = psppDoc.dataset.orientasi === 'landscape'
                || psppDoc.classList.contains('pspp-landscape');

            const MM_W = parseFloat(psppDoc.dataset.kertasLebarMm) || (mendatar ? 330 : 215);
            const MM_H = parseFloat(psppDoc.dataset.kertasTinggiMm) || (mendatar ? 215 : 330);

            // Ukuran halaman isi apa adanya (sebelum diperbesar).
            const isiW = parseFloat(psppDoc.dataset.lebarMm) || (mendatar ? 297 : 210);
            const isiH = parseFloat(psppDoc.dataset.tinggiMm) || (mendatar ? 210 : 297);

            const pages = Array.from(psppDoc.querySelectorAll('.page'));
            if (pages.length === 0) return [];

            // CSS blangko di-scope ke `.pspp-doc`, jadi tiap halaman yang
            // dirender harus tetap berada di dalam induk berkelas itu —
            // kalau clone .page ditaruh langsung di <body>, seluruh gaya
            // (garis tabel, huruf Bookman, ukuran) hilang dan PDF keluar
            // sebagai teks polos.
            //
            // Elemen <style> blangko berada DI LUAR .pspp-doc (dikembalikan
            // renderPsppDocument sebagai saudara kandungnya). Saat blangko
            // diekspor tanpa membuka lembarnya di layar, tidak ada satu pun
            // aturan gaya di dokumen — jadi <style> itu harus ikut disalin
            // ke wadah render.
            const stage = document.createElement('div');
            stage.style.cssText =
                `position:fixed;left:-100000px;top:0;width:${MM_W}mm;background:#ffffff;z-index:-1;`;
            document.body.appendChild(stage);

            // Salin hanya stylesheet blangko (yang menyebut `.pspp-doc`);
            // stylesheet aplikasi tidak perlu dan bisa merusak tata letak.
            const sumberGaya = psppDoc.parentElement || document;
            Array.from(sumberGaya.querySelectorAll('style'))
                .filter(el => /\.pspp-doc/.test(el.textContent || ''))
                .forEach(el => stage.appendChild(el.cloneNode(true)));

            const renderPage = (pageEl) => {
                // Hanya isi wadah yang dibersihkan; <style> hasil salinan
                // di atas harus tetap tinggal.
                stage.querySelectorAll(':scope > div.pspp-render').forEach(el => el.remove());

                const induk = document.createElement('div');
                induk.className = 'pspp-render pspp-doc' +
                    (mendatar ? ' pspp-landscape' : '');
                // Halaman dirender pada UKURAN ASLINYA (210mm dsb), bukan
                // diperbesar lebih dulu. Pembesaran ke F4 dilakukan saat
                // menempatkan hasil render ke halaman PDF (lihat di bawah).
                // Dengan begitu tidak bergantung pada dukungan `zoom` di
                // html2canvas, dan isi tidak pernah terpotong.
                //
                // Variabel --pspp-* WAJIB ikut disalin: CSS blangko memakai
                // --pspp-lbh untuk min-height .page-inner. Tanpa itu nilainya
                // jatuh ke rasio A4 potret (1,4143) dan halaman mendatar
                // menjadi dua kali lipat lebih tinggi dari seharusnya.
                induk.style.cssText =
                    `--pspp-w:${isiW}mm;--pspp-h:${isiH}mm;` +
                    `--pspp-lbh:${(isiH / isiW).toFixed(4)};` +
                    `width:${isiW}mm;max-width:none;margin:0;padding:0;` +
                    `background:#ffffff;box-sizing:border-box;`;

                const clone = pageEl.cloneNode(true);
                clone.style.width = `${isiW}mm`;
                clone.style.maxWidth = `${isiW}mm`;
                clone.style.height = 'auto';
                clone.style.minHeight = `${isiH}mm`;
                clone.style.aspectRatio = 'auto';
                clone.style.margin = '0';
                clone.style.boxShadow = 'none';

                induk.appendChild(clone);
                stage.appendChild(induk);

                const pxIsiW = Math.round(isiW * (96 / 25.4));

                return html2pdf()
                    .set({
                        // PENTING: html2pdf membungkus sumber dalam wadah
                        // selebar halaman jsPDF sebelum menangkapnya. Tanpa
                        // ukuran di sini, bawaannya A4 potret (210 mm) —
                        // halaman mendatar (294 mm) akan terpotong di sisi
                        // kanan. Jadi ukuran halaman disetel ke ukuran ISI
                        // blangko, sama seperti elemen yang dirender.
                        jsPDF: {
                            unit: 'mm',
                            format: [isiW, isiH],
                            orientation: mendatar ? 'landscape' : 'portrait'
                        },
                        html2canvas: {
                            scale: 2,
                            useCORS: true,
                            backgroundColor: '#ffffff',
                            scrollY: 0,
                            x: 0,
                            y: 0,
                            windowWidth: pxIsiW
                        }
                    })
                    .from(induk)
                    .toCanvas()
                    .get('canvas');
            };

            return (async () => {
                try {
                    const rendered = [];
                    for (const pageEl of pages) {
                        rendered.push(await renderPage(pageEl));
                    }

                    // Skala seragam: isi blangko (lebar asli) diperbesar
                    // sampai memenuhi salah satu sisi kertas F4. Skala yang
                    // sama dipakai untuk lebar DAN tinggi, jadi tidak ada
                    // peregangan/penyimpitan.
                    const skala = Math.min(MM_W / isiW, MM_H / isiH);
                    const drawW = isiW * skala;

                    const halaman = [];

                    rendered.forEach((canvas) => {
                        // Tinggi isi setelah diskalakan (mm).
                        const drawH = drawW * (canvas.height / canvas.width);

                        // Satu halaman F4 menampung setinggi MM_H. Bila isi
                        // lebih tinggi (teks panjang), gambar dipotong per
                        // halaman — sama seperti mencetak biasa: isi
                        // melanjutkan ke halaman berikutnya, tidak diperkecil
                        // sampai tak terbaca dan tidak dipotong mentah.
                        const pxPerPage = Math.max(
                            1,
                            Math.floor(canvas.width * (MM_H / drawW))
                        );
                        const jumlahHalaman = Math.max(1, Math.ceil(canvas.height / pxPerPage));

                        for (let h = 0; h < jumlahHalaman; h++) {
                            const yAwal = h * pxPerPage;
                            const tinggiPotong = Math.min(pxPerPage, canvas.height - yAwal);

                            let sumber = canvas;
                            if (jumlahHalaman > 1) {
                                const potong = document.createElement('canvas');
                                potong.width = canvas.width;
                                potong.height = tinggiPotong;
                                potong
                                    .getContext('2d')
                                    .drawImage(
                                        canvas,
                                        0, yAwal, canvas.width, tinggiPotong,
                                        0, 0, canvas.width, tinggiPotong
                                    );
                                sumber = potong;
                            }

                            // Halaman tunggal: isi diletakkan di tengah
                            // (sisa kertas menjadi margin atas-bawah).
                            // Halaman lanjutan: menempel di atas, seperti
                            // aliran teks.
                            const posY = jumlahHalaman === 1
                                ? Math.max(0, (MM_H - drawH) / 2)
                                : 0;
                            const tinggiGambar = jumlahHalaman === 1
                                ? drawH
                                : drawW * (tinggiPotong / canvas.width);

                            halaman.push({
                                imgData: sumber.toDataURL('image/jpeg', 0.98),
                                pageW: MM_W,
                                pageH: MM_H,
                                x: (MM_W - drawW) / 2,
                                y: posY,
                                w: drawW,
                                h: tinggiGambar,
                                orientasi: mendatar ? 'landscape' : 'portrait'
                            });
                        }
                    });

                    return halaman;
                } finally {
                    stage.remove();
                }
            })();
        }

        /**
         * Buat PDF dari HTML dokumen lalu unduh.
         *
         * Mengembalikan Promise yang selesai SETELAH berkas benar-benar
         * diserahkan ke pengunduh. Diperlukan oleh unduhan berkas ganda
         * (downloadArchiveRecordsAsPDF): tanpa menunggu, semua permintaan
         * dibuat serentak dan sebagian diabaikan browser.
         */
        /**
         * Susun daftar halaman PDF dari HTML dokumen F4 biasa (Model B).
         *
         * Tidak menyimpan berkas — hanya mengembalikan deskriptor halaman
         * supaya beberapa dokumen bisa digabung menjadi SATU PDF
         * (lihat downloadArchiveRecordsAsPDF).
         */
        async function susunHalamanPdfF4(htmlContent) {
            // Wadah sumber — hanya untuk membaca daftar lembar.
            const source = document.createElement('div');
            source.innerHTML = htmlContent;
            source.querySelectorAll('.no-print').forEach(el => el.remove());

            const sheets = Array.from(source.querySelectorAll('.f4-sheet'));
            const MM_W = 215;
            const MM_H = 330;

            // Siapkan satu lembar di wadah terpisah agar bisa dirender
            // sendiri-sendiri tanpa terpengaruh flex/gap daftar lembar.
            const stage = document.createElement('div');
            stage.style.cssText = 'position:fixed;left:-100000px;top:0;width:215mm;background:#ffffff;z-index:-1;';
            document.body.appendChild(stage);

            const renderSheet = (sheetEl) => {
                stage.innerHTML = '';
                const clone = sheetEl.cloneNode(true);
                clone.querySelectorAll('.no-print').forEach(el => el.remove());
                // Hanya atribut tampilan layar yang dilepas; geometri
                // lembar (lebar/tinggi/padding/border) dibiarkan apa adanya.
                clone.style.boxShadow = 'none';
                clone.style.margin = '0';
                stage.appendChild(clone);

                // Ukuran render dikunci ke ukuran F4 sebenarnya. Tanpa ini
                // html2canvas mengikuti lebar wadah induk (lebih sempit),
                // sehingga lembar ikut menyusut dan tata letaknya bergeser.
                const pxW = Math.round(MM_W * (96 / 25.4));
                const pxH = Math.round(MM_H * (96 / 25.4));

                return html2pdf()
                    .set({
                        html2canvas: {
                            scale: 2,
                            useCORS: true,
                            backgroundColor: '#ffffff',
                            scrollY: 0,
                            x: 0,
                            y: 0,
                            width: pxW,
                            height: pxH,
                            windowWidth: pxW,
                            windowHeight: pxH
                        }
                    })
                    .from(clone)
                    .toCanvas()
                    .get('canvas');
            };

            try {
                const halaman = [];
                for (const sheetEl of sheets) {
                    const canvas = await renderSheet(sheetEl);
                    // Skala agar pas selebar halaman; jika sedikit lebih
                    // tinggi, perkecil supaya tetap utuh di satu halaman.
                    let drawW = MM_W;
                    let drawH = drawW * canvas.height / canvas.width;
                    if (drawH > MM_H) {
                        drawH = MM_H;
                        drawW = drawH * canvas.width / canvas.height;
                    }
                    halaman.push({
                        imgData: canvas.toDataURL('image/jpeg', 0.98),
                        pageW: MM_W,
                        pageH: MM_H,
                        x: (MM_W - drawW) / 2,
                        y: 0,
                        w: drawW,
                        h: drawH,
                        orientasi: 'portrait'
                    });
                }
                return halaman;
            } finally {
                stage.remove();
            }
        }

        /**
         * Susun daftar halaman PDF dari HTML dokumen F4.
         *
         * Blangko PSPP ditangani terpisah (lihat susunHalamanPdfPspp).
         */
        function susunHalamanPdf(htmlContent) {
            const source = document.createElement('div');
            source.innerHTML = htmlContent;
            const psppDoc = source.querySelector('.pspp-doc');
            if (psppDoc) return susunHalamanPdfPspp(psppDoc);
            return susunHalamanPdfF4(htmlContent);
        }

        function triggerHtml2PdfDownload(htmlContent, filename) {
            if (typeof html2pdf === 'undefined') {
                window.print();
                return Promise.resolve();
            }

            showToast(`Membuat PDF F4: ${filename}...`);

            return (async () => {
                try {
                    const halaman = await susunHalamanPdf(htmlContent);
                    await simpanHalamanSebagaiPdf(halaman, filename);
                    showToast(`File ${filename} berhasil diunduh!`);
                } catch (error) {
                    console.error('[SENTRA] Gagal membuat PDF:', error);
                    showToast('Gagal membuat PDF. Silakan gunakan tombol Cetak.');
                }
            })();
        }

        /** Tulis daftar halaman hasil susunHalamanPdf* menjadi satu berkas PDF. */
        async function simpanHalamanSebagaiPdf(halaman, filename) {
            const blank = document.createElement('div');
            const pdf = await html2pdf()
                .set({ jsPDF: { unit: 'mm', format: [215, 330], orientation: 'portrait' } })
                .from(blank)
                .toPdf()
                .get('pdf');

            // Buang halaman yang dibuat html2pdf untuk elemen kosong.
            for (let i = pdf.internal.getNumberOfPages(); i >= 1; i--) {
                pdf.deletePage(i);
            }

            halaman.forEach((h) => {
                pdf.addPage([h.pageW, h.pageH], h.orientasi || 'portrait');
                pdf.addImage(
                    h.imgData, 'JPEG',
                    h.x, h.y, h.w, h.h,
                    undefined, 'FAST'
                );
            });

            pdf.save(filename);
        }

        function downloadSelectedDocumentAsPDF() {
            simpanKetikkanPratinjauSekarang();
            const rec = appState.archives.find(r => r.id === appState.selectedPrintRecordId) || appState.archives.filter(r => r.model === appState.activePrintModel)[0] || appState.archives[0];
            if (!rec) return;
            if (!validasiLaporanWajib(rec, 'cetak')) return;
            const html = generateOfficialPrintHTML(rec.model, rec.data);
            const safeNomor = String((rec.nomor && rec.nomor !== '-' ? rec.nomor : rec.model) || rec.model).replace(/[^a-zA-Z0-9-_]/g, '_');
            triggerHtml2PdfDownload(html, `SENTRA_${rec.model}_${safeNomor}.pdf`);
        }

        function downloadArchiveRecordAsPDF(recordId) {
            simpanKetikkanPratinjauSekarang();
            const rec = appState.archives.find(r => r.id === recordId);
            if (!rec) return Promise.resolve();
            if (!validasiLaporanWajib(rec, 'cetak')) return Promise.resolve();
            const html = generateOfficialPrintHTML(rec.model, rec.data);
            const safeNomor = String((rec.nomor && rec.nomor !== '-' ? rec.nomor : rec.model) || rec.model).replace(/[^a-zA-Z0-9-_]/g, '_');
            return triggerHtml2PdfDownload(html, `SENTRA_${rec.model}_${safeNomor}.pdf`);
        }

export {
  downloadCurrentWorkspaceSheetAsPDF, downloadPsppDocumentAsPDF,
  susunHalamanPdfPspp, susunHalamanPdfF4, susunHalamanPdf,
  triggerHtml2PdfDownload, simpanHalamanSebagaiPdf,
  downloadSelectedDocumentAsPDF, downloadArchiveRecordAsPDF,
};
