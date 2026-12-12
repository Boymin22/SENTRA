/* Unduhan massal PDF: gabungan berkas, per orang, dan seluruh arsip. */

import { appState, unduhanMassalAktif, setUnduhanMassalAktif } from "./state.js";
import { showToast } from "./utils.js";
import { getPersonDisplayName, groupArchivesByPerson } from "./archive.js";
import { getModelShortLabel } from "./forms-flow.js";
import { daftarFieldWajibLaporanKosong } from "./sheet-workspace.js";
import { simpanKetikkanPratinjauSekarang } from "./dom-input.js";
import {
  generateOfficialDocumentHTML,
  generateOfficialPrintHTML,
} from "./forms-model-b.js";
import { susunHalamanPdf, simpanHalamanSebagaiPdf } from "./pdf-export.js";
import {
  getPrintCategoryRecords,
  getPrintRecordsSesuaiPencarian,
} from "./print-preview.js";

        const __SENTRA_SHARED_F4_CSS__ = "\n/* === GAYA DOKUMEN F4 TERPADU (CETAK LAPORAN, ARSIP LIHAT, & UNDUH MASSAL) === */\n#a4DocumentCanvas .a4-page,\n#archivePreviewSheet .a4-page,\n.bulk-doc-block .a4-page {\n  width: 215mm !important;\n  max-width: 100% !important;\n  min-height: 330mm !important;\n  height: auto !important;\n  background: #ffffff !important;\n  color: #000000 !important;\n  border: 1px solid #cbd5e1;\n  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.14);\n  margin: 0 auto 18px !important;\n  position: relative;\n  box-sizing: border-box !important;\n  overflow-x: hidden !important;\n  font-family: \"Bookman Old Style\", \"URW Bookman\", Georgia, \"Times New Roman\", serif;\n  page-break-after: always;\n  break-after: page;\n}\n#a4DocumentCanvas .a4-page.model-b-page,\n#archivePreviewSheet .a4-page.model-b-page,\n.bulk-doc-block .a4-page.model-b-page {\n  font-family: Arial, Helvetica, sans-serif !important;\n}\n#a4DocumentCanvas .a4-page.landscape,\n#archivePreviewSheet .a4-page.landscape,\n.bulk-doc-block .a4-page.landscape {\n  width: 330mm !important;\n  max-width: 100% !important;\n  min-height: 215mm !important;\n}\n#a4DocumentCanvas .a4-inner,\n#archivePreviewSheet .a4-inner,\n.bulk-doc-block .a4-inner {\n  width: 100% !important;\n  height: auto !important;\n  min-height: 100% !important;\n  padding: 15mm 18mm 15mm 20mm !important;\n  font-size: 11.5pt !important;\n  line-height: 1.38 !important;\n  color: #000000 !important;\n  box-sizing: border-box !important;\n  word-break: break-word;\n  overflow-wrap: anywhere;\n}\n#a4DocumentCanvas .a4-page.landscape .a4-inner,\n#archivePreviewSheet .a4-page.landscape .a4-inner,\n.bulk-doc-block .a4-page.landscape .a4-inner {\n  padding: 12mm 14mm 12mm 14mm !important;\n  font-size: 10pt !important;\n}\n\n/* Kop & judul Model B dan PSPP */\n.b-top-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px; }\n.b-kop-img, .doc-kop img { width: 58mm !important; max-width: 210px !important; min-width: 130px !important; height: auto !important; object-fit: contain !important; display: block !important; }\n.doc-kop { margin-bottom: 10px; }\n.b-model-box { border: 2px solid #000000; padding: 4px 14px; font-weight: 700; font-size: 11pt; white-space: nowrap; flex-shrink: 0; }\n.b-title { text-align: center; font-weight: 700; text-decoration: underline; margin-bottom: 3px; font-size: 12pt; }\n.b-nomor { text-align: center; margin-bottom: 14px; }\n.b-sec-row { display: flex; gap: 10px; margin-top: 8px; margin-bottom: 3px; }\n.b-sec-num { width: 24px; flex-shrink: 0; }\n.b-kv-list { padding-left: 26px; margin-bottom: 5px; }\n.b-kv { display: flex; align-items: flex-start; margin-bottom: 2px; line-height: 1.35; }\n.b-kv-sub { width: 20px; flex-shrink: 0; }\n.b-kv-label { width: 32%; flex-shrink: 0; }\n.b-kv-colon { width: 12px; flex-shrink: 0; }\n.b-kv-val { flex: 1; min-width: 0; word-break: break-word; overflow-wrap: anywhere; }\n.b-uraian-box { min-height: 110px; padding: 4px 0; text-align: justify; line-height: 1.55; white-space: pre-line; word-break: break-word; overflow-wrap: anywhere; }\n.b-materai-box { width: 78px; height: 40px; border: 1.2px solid #000; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 700; font-size: 9.5pt; margin: 10px auto; line-height: 1.15; }\n.b-ket { margin-top: 14px; font-size: 10.5pt; line-height: 1.35; }\n.b-ket-row { display: flex; gap: 10px; }\n.b-ket-star { width: 24px; flex-shrink: 0; }\n\n/* Komponen PSPP */\n.doc-center { text-align: center; }\n.doc-justify { text-align: justify; }\n.doc-underline { text-decoration: underline; }\n.doc-kv-row { display: flex; align-items: flex-start; margin-bottom: 2px; line-height: 1.35; }\n.doc-kv-label { width: 32%; flex-shrink: 0; }\n.doc-kv-colon { width: 12px; flex-shrink: 0; }\n.doc-kv-val { flex: 1; min-width: 0; word-break: break-word; overflow-wrap: anywhere; }\n.doc-table, .box-table { width: 100%; border-collapse: collapse; table-layout: fixed; margin: 8px 0 10px; font-size: 10pt; line-height: 1.28; }\n.doc-table th, .doc-table td, .box-table th, .box-table td { border: 0.85px solid #000000; padding: 4px 6px; vertical-align: top; word-break: break-word; overflow-wrap: anywhere; }\n.doc-table thead th { background-color: #b6dde8; text-align: center; font-weight: 700; }\n.doc-table td.c { text-align: center; }\n.doc-table td.l { text-align: left; }\n.doc-sig-grid { display: flex !important; justify-content: space-around !important; align-items: flex-start !important; gap: 24px; width: 100%; margin-top: 20px; }\n.doc-sig-box { flex: 1; max-width: 46%; display: flex; flex-direction: column; align-items: center; text-align: center; }\n.doc-sig-box > div { text-align: center; width: 100%; }\n.doc-meterai { width: 72px; height: 42px; border: 1px solid #000; margin: 10px auto; }\n.pspp1-roman-row { display: flex; gap: 12px; margin-bottom: 2px; line-height: 1.4; }\n.pspp1-roman-num { width: 34px; flex-shrink: 0; }\n.hl { background: transparent !important; color: #000000 !important; padding: 0 !important; margin: 0 !important; white-space: pre-line; }\n\n/* Lembaran Lampiran Foto Bukti F4 (maks 2 foto atas-bawah, judul rata tengah) */\n.evidence-f4-page .a4-inner { display: flex !important; flex-direction: column !important; }\n.evidence-sheet-title { font-family: Arial, Helvetica, sans-serif; font-weight: 700; font-size: 11.5pt; text-transform: uppercase; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 1.5px solid #000; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 2px; }\n.evidence-sheet-sub { font-weight: 400; font-size: 9.5pt; text-transform: none; color: #334155; }\n.evidence-stack { display: flex; flex-direction: column; gap: 14px; flex: 1; }\n.evidence-slot { border: 1px solid #1e293b; padding: 8px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; background: #fff; break-inside: avoid; }\n.evidence-img-wrap { width: 100%; height: 122mm; display: flex; align-items: center; justify-content: center; overflow: hidden; }\n.evidence-img-wrap img { width: 100%; height: 100%; object-fit: contain; display: block; }\n.evidence-caption { font-family: Arial, Helvetica, sans-serif; font-size: 10pt; font-weight: 600; color: #000; text-align: center; margin-top: 6px; }\n";

        /* =================================================================
           UNDUH BEBERAPA BERKAS SEKALIGUS — DIGABUNG JADI SATU PDF

           Satu orang biasanya punya beberapa formulir (B.1, B.3, B.3.1,
           B.4 — atau PSPP 1…27). Sebelumnya petugas harus memilih satu per
           satu lewat menu Cetak, padahal yang dibutuhkan sering seluruh
           berkas orang itu.

           CATATAN PENTING: Chrome membatasi unduhan otomatis beruntun
           (hanya sekitar 5 berkas yang benar-benar sampai ke folder
           Unduhan; sisanya diabaikan tanpa pesan). Karena itu semua
           halaman dari semua berkas digabung menjadi SATU berkas PDF —
           satu permintaan unduhan, tidak ada yang hilang.

           Penyusunan halaman memakai susunHalamanPdf* (tidak menyimpan
           berkas); penyimpanan dilakukan sekali di akhir lewat
           simpanHalamanSebagaiPdf.
           ================================================================= */

        /** Sedang ada unduhan massal berjalan? Mencegah klik ganda. */

        /** Ubah label bebas menjadi potongan nama berkas yang aman. */
        function jadikanNamaBerkasAman(teks) {
            return String(teks || '')
                .replace(/[\\/:*?"<>|]+/g, ' ')
                // Koma & titik bukan karakter terlarang di nama berkas, tapi
                // membuat nama seperti "Budi_Santoso,_S.Sos.pdf" sulit dibaca.
                .replace(/[,]+/g, ' ')
                .replace(/\.(?=\s|$)/g, ' ')
                .replace(/\s+/g, '_')
                .replace(/^[._-]+|[._-]+$/g, '')
                .slice(0, 80)
                .replace(/[._-]+$/g, '') || 'SENTRA';
        }

        /**
         * Unduh beberapa berkas arsip sebagai SATU PDF gabungan.
         *
         * `daftar` = array record arsip. `label` dipakai pada nama berkas
         * dan pesan kemajuan (mis. nama orang atau nama kategori).
         * Mengembalikan Promise yang selesai setelah berkas tersimpan.
         */
        async function downloadArchiveRecordsAsPDF(daftar, label) {
            simpanKetikkanPratinjauSekarang();
            const semuaBerkas = (daftar || []).filter(Boolean);
            // Berkas tanpa field wajib tidak ikut dicetak/unduh.
            const berkas = semuaBerkas.filter(rec => daftarFieldWajibLaporanKosong(rec).length === 0);
            const dilewati = semuaBerkas.length - berkas.length;
            if (berkas.length === 0) {
                showToast(dilewati > 0
                    ? 'Tidak ada berkas yang bisa diunduh. Nomor Formulir dan Nama Pelapor wajib diisi.'
                    : 'Tidak ada berkas untuk diunduh.');
                return;
            }
            if (dilewati > 0) {
                showToast(`${dilewati} berkas dilewati karena field wajib belum diisi.`);
            }
            if (unduhanMassalAktif) {
                showToast('Unduhan sebelumnya masih diproses. Mohon tunggu sebentar.');
                return;
            }
            if (typeof html2pdf === 'undefined') {
                showToast('Pembuat PDF belum siap. Silakan gunakan tombol Cetak.');
                return;
            }

            setUnduhanMassalAktif(true);
            setTombolUnduhMassalSibuk(true, 0, berkas.length);

            try {
                const semuaHalaman = [];

                for (let i = 0; i < berkas.length; i++) {
                    const rec = berkas[i];
                    setTombolUnduhMassalSibuk(true, i, berkas.length);
                    showToast(
                        `Menyiapkan halaman ${i + 1}/${berkas.length} — ` +
                        `${getModelShortLabel(rec.model)} ${getPersonDisplayName(rec)}...`
                    );

                    try {
                        const html = generateOfficialPrintHTML(rec.model, rec.data);
                        const halaman = await susunHalamanPdf(html);
                        if (halaman && halaman.length) {
                            semuaHalaman.push(...halaman);
                        }
                    } catch (err) {
                        console.error('[SENTRA] Gagal menyusun halaman berkas', rec.id, err);
                    }
                }

                if (semuaHalaman.length === 0) {
                    showToast('Gagal menyiapkan halaman PDF. Silakan gunakan tombol Cetak.');
                    return;
                }

                const namaBerkas = `SENTRA_GABUNGAN_${jadikanNamaBerkasAman(label)}.pdf`;
                showToast(`Menggabungkan ${semuaHalaman.length} halaman menjadi satu PDF...`);
                await simpanHalamanSebagaiPdf(semuaHalaman, namaBerkas);
                showToast(
                    `${berkas.length} berkas (${semuaHalaman.length} halaman) ` +
                    `berhasil diunduh sebagai satu PDF.`
                );
            } catch (error) {
                console.error('[SENTRA] Gagal membuat PDF gabungan:', error);
                showToast('Gagal membuat PDF gabungan. Silakan gunakan tombol Cetak.');
            } finally {
                setUnduhanMassalAktif(false);
                setTombolUnduhMassalSibuk(false, 0, 0);
            }
        }

        /** Unduh SEMUA berkas milik satu orang (satu nama). */
        function downloadPersonRecordsAsPDF(personKey) {
            const kelompok = groupArchivesByPerson(appState.archives)
                .find(g => g.key === personKey);
            if (!kelompok) {
                showToast('Berkas orang tersebut tidak ditemukan.');
                return;
            }
            return downloadArchiveRecordsAsPDF(kelompok.items, kelompok.nama);
        }

        /** Unduh SEMUA berkas pada kategori cetak yang sedang aktif. */
        function downloadAllPrintRecordsAsPDF() {
            const daftar = getPrintCategoryRecords();
            if (daftar.length === 0) {
                showToast('Belum ada berkas pada kategori ini.');
                return;
            }
            const namaKategori = appState.activePrintCategory === 'sengketa'
                ? 'Penyelesaian Sengketa'
                : 'Penanganan Pelanggaran';
            return downloadArchiveRecordsAsPDF(daftar, namaKategori);
        }

        /** Unduh semua berkas hasil pencarian pada daftar pelapor/pemohon. */
        function downloadFilteredPrintRecordsAsPDF() {
            const daftar = getPrintRecordsSesuaiPencarian();
            if (daftar.length === 0) {
                showToast('Tidak ada berkas yang cocok dengan pencarian.');
                return;
            }
            const q = String(
                (document.getElementById('printPersonSearchInput') || {}).value || ''
            ).trim();
            return downloadArchiveRecordsAsPDF(
                daftar,
                q ? `Pencarian ${q}` : 'Hasil Pencarian'
            );
        }

        /**
         * Kunci tombol unduh massal selama antrean berjalan, sambil
         * menampilkan kemajuan pada labelnya.
         */
        function setTombolUnduhMassalSibuk(sibuk, selesai, total) {
            document.querySelectorAll('[data-unduh-massal]').forEach(btn => {
                btn.disabled = sibuk;
                btn.classList.toggle('opacity-50', sibuk);
                btn.classList.toggle('cursor-not-allowed', sibuk);
                const label = btn.querySelector('[data-unduh-label]');
                if (!label) return;
                if (!btn.dataset.labelAsli) btn.dataset.labelAsli = label.textContent;
                label.textContent = sibuk
                    ? `Menyiapkan ${selesai + 1}/${total}...`
                    : btn.dataset.labelAsli;
            });
        }

        // === REVISI SENTRA: UNDUH SEMUA DOKUMEN (F4) & TATAAN SIMPEL CETAK + ARSIP ===
        function buildSingleRecordF4Html(rec) {
            if (!rec) return '';
            if (rec.data && rec.data.directSheetHTML) {
                return `<div class="bulk-doc-block">${rec.data.directSheetHTML}</div>`;
            }
            if (typeof generateOfficialDocumentHTML === 'function') {
                return `<div class="bulk-doc-block">${generateOfficialDocumentHTML(rec.model, rec.data || {})}</div>`;
            }
            return `<div class="bulk-doc-block" style="padding:20mm;"><h3>${window.escapeHtmlText(rec.model || 'Dokumen')}</h3><p>Pelapor/Pemohon: ${window.escapeHtmlText(rec.pelapor || '-')}</p><p>Nomor: ${window.escapeHtmlText(rec.nomor || '-')}</p></div>`;
        }

        function downloadBulkDocumentsF4(records, judul) {
            const list = Array.isArray(records) ? records.filter(Boolean) : [];
            if (list.length === 0) {
                if (typeof showToast === 'function') showToast('Belum ada dokumen pada pilihan ini.');
                return;
            }

            const combinedBody = list.map(function (rec) {
                return window.buildSingleRecordF4Html(rec);
            }).join('\n');

            const printWin = window.open('', '_blank');
            const docHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${window.escapeHtmlText(judul || 'Dokumen SENTRA (F4)')}</title>
  <style>
    @page { size: 215mm 330mm; margin: 0; }
    @page f4-landscape { size: 330mm 215mm; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 12px; background: #e2e8f0; font-family: Arial, Helvetica, sans-serif; color: #000; }
    .bulk-toolbar {
      position: sticky; top: 0; z-index: 20;
      background: #0f172a; color: #fff; padding: 10px 16px; margin: -12px -12px 16px;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      font-size: 13px;
    }
    .bulk-toolbar button {
      background: #9c1c22; color: #fff; border: 0; border-radius: 5px;
      padding: 7px 14px; font-weight: 700; cursor: pointer; font-size: 12px;
    }
    .bulk-doc-block { margin: 0 auto 18px; page-break-after: always; break-after: page; }
    .bulk-doc-block:last-child { page-break-after: auto; break-after: auto; }
    .f4-sheet {
      width: 215mm !important; min-height: 330mm !important; height: auto !important;
      margin: 0 auto !important; padding: 15mm 18mm 15mm 20mm !important;
      background: #fff !important; color: #000 !important;
    }
    .no-print, .f4-sheet-badge { display: none !important; }
    ${window.__SENTRA_SHARED_F4_CSS__}
    @media print {
      body { background: #fff; padding: 0; }
      .bulk-toolbar { display: none !important; }
      .bulk-doc-block { margin: 0; }
      .bulk-doc-block .a4-page { border: none !important; box-shadow: none !important; margin: 0 !important; }
      .bulk-doc-block .a4-page.landscape { page: f4-landscape; }
    }
  </style>
</head>
<body>
  <div class="bulk-toolbar">
    <span><strong>${window.escapeHtmlText(judul || 'Dokumen SENTRA')}</strong> — ${list.length} berkas (Format Kertas F4)</span>
    <button type="button" onclick="window.print()">Cetak / Simpan PDF (F4)</button>
  </div>
  ${combinedBody}
  <script>setTimeout(function () { window.print(); }, 350);<\/script>
</body>
</html>`;

            if (printWin) {
                printWin.document.open();
                printWin.document.write(docHtml);
                printWin.document.close();
            } else {
                const blob = new Blob([docHtml], { type: 'text/html;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = (judul || 'Dokumen_SENTRA_F4').replace(/[^a-zA-Z0-9_-]+/g, '_') + '.html';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            }
        }

export {
  jadikanNamaBerkasAman, downloadArchiveRecordsAsPDF,
  downloadPersonRecordsAsPDF, downloadAllPrintRecordsAsPDF,
  downloadFilteredPrintRecordsAsPDF, setTombolUnduhMassalSibuk,
  buildSingleRecordF4Html, downloadBulkDocumentsF4,
  __SENTRA_SHARED_F4_CSS__,
};
