/* Renderer dokumen F4 resmi (B.1, B.3, B.3.1, B.4), mandiri tanpa core lama. */

export interface PaperMargins {
  top: string;
  right: string;
  bottom: string;
  left: string;
}

export interface PaperTemplateOption {
  code?: string;
  htmlContent?: string;
  fileName?: string;
  margins?: PaperMargins;
}

export interface PaperRenderOptions {
  replacedForms?: Record<string, PaperTemplateOption>;
  customTemplates?: PaperTemplateOption[];
}

export const KOP_LOGO_SRC = "/sentra/logo-bawaslu.png";
export const KOP_LOGO_LEBAR = "41mm";

function escapeHtmlText(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getBawasluHeaderLogoHTML() {
  return `<img src="${KOP_LOGO_SRC}" alt="Bawaslu Kota Pasuruan" style="width:${KOP_LOGO_LEBAR};height:auto;display:block;">`;
}

function getTemplateMarginStyle(
  model: string,
  d: Record<string, any> = {},
  options: PaperRenderOptions = {},
) {
  if (d && d.margins) {
    return `--tpl-margin-top:${d.margins.top}; --tpl-margin-right:${d.margins.right}; --tpl-margin-bottom:${d.margins.bottom}; --tpl-margin-left:${d.margins.left};`;
  }
  const tplObj =
    (options.replacedForms || {})[model] ||
    (options.customTemplates || []).find((t) => t.code === model);
  if (tplObj && tplObj.margins) {
    return `--tpl-margin-top:${tplObj.margins.top}; --tpl-margin-right:${tplObj.margins.right}; --tpl-margin-bottom:${tplObj.margins.bottom}; --tpl-margin-left:${tplObj.margins.left};`;
  }
  const nativeDocxMargins: Record<string, string> = {
    B1: "--tpl-margin-top:18mm; --tpl-margin-right:18mm; --tpl-margin-bottom:15mm; --tpl-margin-left:20mm;",
    B3: "--tpl-margin-top:18mm; --tpl-margin-right:20mm; --tpl-margin-bottom:18mm; --tpl-margin-left:22mm;",
    B3_1: "--tpl-margin-top:18mm; --tpl-margin-right:20mm; --tpl-margin-bottom:18mm; --tpl-margin-left:22mm;",
    B4: "--tpl-margin-top:18mm; --tpl-margin-right:22mm; --tpl-margin-bottom:20mm; --tpl-margin-left:25mm;",
  };
  return (
    nativeDocxMargins[model] ||
    "--tpl-margin-top:18mm; --tpl-margin-right:20mm; --tpl-margin-bottom:18mm; --tpl-margin-left:22mm;"
  );
}

export function bersihkanKataSimulasi(html: string) {
  if (typeof html !== "string" || html.indexOf("SIMULASI") === -1) return html;
  return html
    .replace(/<div[^>]*>\s*SIMULASI\s*<\/div>/gi, "")
    .replace(/\s*SIMULASI\s*/g, " ");
}

        export function generateOfficialDocumentHTML(model: string, d: Record<string, any> = {}, options: PaperRenderOptions = {}) {
            const marginStyle = getTemplateMarginStyle(model, d, options);

            // 0a. Sudah pernah disimpan: pakai snapshot apa adanya supaya
            //     ketikan manual petugas tidak hilang.
            if (d && d.directSheetHTML) {
                return bersihkanKataSimulasi(d.directSheetHTML);
            }

            // 1. Jika sudah ada hasil ketikan langsung di wadah F4

            // 2. Jika menggunakan file .docx yang diunggah/ditempelkan (mempertahankan gambar & tabel asli 100%)
            const uploadedTpl = (options.replacedForms || {})[model] || (options.customTemplates || []).find(t => t.code === model);
            if (uploadedTpl && uploadedTpl.htmlContent) {
                return `
                    <div class="f4-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 — Sesuai Template File (${uploadedTpl.fileName || model})</span>
                        <div style="font-family: Arial, Helvetica, sans-serif; font-size: 12pt; line-height: 1.45; color:#000;">
                            ${uploadedTpl.htmlContent}
                        </div>
                    </div>
                `;
            }

            if (model === 'B1') {
                // Isian bertitik: titik-titik hanya tampil selama kosong (lihat CSS
                // .b1-dot-field), sehingga mengetik langsung menimpanya dan
                // menghapus isi akan memunculkan titik kembali.
                const dot = (key: string, extraClass = '', fallback = ''): string => {
                    const value = d?.[key] ?? fallback;
                    return `<span data-field="${key}" class="b1-dot-field ${extraClass}">${escapeHtmlText(value)}</span>`;
                };
                const subRow = (letter: string, label: string, key: string): string => `
                    <div class="b1-sub">
                        <div class="b1-letter">${letter}</div>
                        <div class="b1-label">${label}</div>
                        <div class="b1-colon">:</div>
                        ${dot(key)}
                    </div>`;
                const saksiGroup = (num: number | string, prefix: string): string => `
                    <div class="b1-saksi-group">
                        <div class="b1-saksi-row">
                            <div class="b1-saksi-num">${num}.</div>
                            <div class="b1-saksi-label">Nama</div>
                            <div class="b1-colon">:</div>
                            ${dot(`${prefix}_nama`, 'b1-saksi-dots')}
                        </div>
                        <div class="b1-saksi-row">
                            <div class="b1-saksi-num"></div>
                            <div class="b1-saksi-label">Alamat</div>
                            <div class="b1-colon">:</div>
                            ${dot(`${prefix}_alamat`, 'b1-saksi-dots')}
                        </div>
                        <div class="b1-saksi-row">
                            <div class="b1-saksi-num"></div>
                            <div class="b1-saksi-label">No.Telp/Hp</div>
                            <div class="b1-colon">:</div>
                            ${dot(`${prefix}_hp`, 'b1-saksi-dots')}
                        </div>
                    </div>`;

                return `
                    <!-- KERTAS F4 HALAMAN 1 -->
                    <div class="f4-sheet b1-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 — Halaman 1</span>

                        <div class="b1-header">
                            <div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>
                            <div class="b1-model-box">FORMULIR MODEL B.1</div>
                        </div>

                        <div class="b1-title">
                            <div>FORMULIR LAPORAN</div>
                            <div style="margin-top:3px;">Nomor :${dot('nomor')}*</div>
                        </div>

                        <div class="b1-section">
                            <div class="b1-row">
                                <div class="b1-num">1.</div>
                                <div>Identitas Pelapor</div>
                            </div>
                            ${subRow('a.', 'Nama', 'pelapor_nama')}
                            ${subRow('b.', 'Tempat/Tgl Lahir', 'pelapor_ttl')}
                            ${subRow('c.', 'Jenis Kelamin', 'pelapor_jk')}
                            ${subRow('d.', 'Pekerjaan', 'pelapor_pekerjaan')}
                            ${subRow('e.', 'Kewarganegaraan', 'pelapor_wni')}
                            ${subRow('f.', 'Alamat', 'pelapor_alamat')}
                            ${subRow('g.', 'No.Telp/HP', 'pelapor_hp')}
                            ${subRow('h.', 'E-Mail**', 'pelapor_email')}
                        </div>

                        <div class="b1-section">
                            <div class="b1-row">
                                <div class="b1-num">2.</div>
                                <div>Identitas Terlapor</div>
                            </div>
                            ${subRow('a.', 'Nama', 'terlapor_nama')}
                            ${subRow('b.', 'Alamat', 'terlapor_alamat')}
                            ${subRow('c.', 'No. Telp/HP***', 'terlapor_hp')}
                        </div>

                        <div class="b1-section">
                            <div class="b1-row" style="margin-bottom:3px;">
                                <div class="b1-num">3.</div>
                                <div>Peristiwa yang dilaporkan:</div>
                            </div>
                            ${subRow('a.', 'Peristiwa', 'peristiwa_nama')}
                            ${subRow('b.', 'Tempat Kejadian', 'peristiwa_tempat')}
                            ${subRow('c.', 'Hari dan Tanggal Kejadian', 'peristiwa_tgl_kejadian')}
                            ${subRow('g.', 'Hari dan Tanggal diketahui', 'peristiwa_tgl_diketahui')}
                        </div>

                        <div class="b1-section">
                            <div class="b1-row" style="margin-bottom:5px;">
                                <div class="b1-num">4.</div>
                                <div>Saksi-saksi.***</div>
                            </div>
                            ${saksiGroup(1, 'saksi1')}
                            ${saksiGroup(2, 'saksi2')}
                            ${saksiGroup(3, 'saksi3')}
                        </div>

                        <div class="b1-section" style="margin-bottom:0;">
                            <div class="b1-row" style="margin-bottom:4px;">
                                <div class="b1-num">5.</div>
                                <div style="width:150px; flex-shrink:0;">Bukti-Bukti</div>
                                <div>:</div>
                            </div>
                            <div class="b1-sub" style="margin-right:0;">
                                <div class="b1-letter">a.</div>
                                ${dot('bukti_a', 'b1-bukti-dots')}
                            </div>
                            <div class="b1-sub" style="margin-right:0;">
                                <div class="b1-letter">b.</div>
                                ${dot('bukti_b', 'b1-bukti-dots')}
                            </div>
                        </div>
                    </div>

                    <!-- KERTAS F4 HALAMAN 2 -->
                    <div class="f4-sheet b1-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 — Halaman 2</span>

                        <div class="b1-sub" style="margin-left:0; margin-bottom:10px;">
                            <div class="b1-letter">c.</div>
                            <div>dst</div>
                        </div>

                        <div class="b1-section">
                            <div class="b1-row" style="margin-bottom:3px;">
                                <div class="b1-num">6.</div>
                                <div>Uraian singkat kejadian:</div>
                            </div>
                            <div class="b1-uraian">
                                <div>(diuraikan secara kronologis peristiwa apa yang dianggap sebagai dugaan</div>
                                <div>pelanggaran pemilu, di mana, kapan, dan bagaimana peristiwa tersebut</div>
                                <div>terjadi)</div>
                            </div>
                            <div class="b1-uraian" data-field="uraian" style="min-height:130px; text-align:justify;">${escapeHtmlText(d?.uraian || '')}</div>
                        </div>

                        <div class="b1-dilaporkan">
                            <div class="b1-row">
                                <div style="width:170px; flex-shrink:0;">Dilaporkan di</div>
                                <div class="b1-colon">:</div>
                                ${dot('dilaporkan_di', '', 'Kota Pasuruan')}
                            </div>
                            <div class="b1-row">
                                <div style="width:170px; flex-shrink:0;">Hari dan Tanggal</div>
                                <div class="b1-colon">:</div>
                                <span data-field="tanggal" class="b1-dot-field">${escapeHtmlText(d?.dilaporkan_tgl || '')}</span>
                            </div>
                            <div class="b1-row">
                                <div style="width:170px; flex-shrink:0;">Pukul</div>
                                <div class="b1-colon">:</div>
                                ${dot('dilaporkan_pukul', '', '')}
                            </div>
                        </div>

                        <div class="b1-pernyataan">
                            <div>Saya menyatakan bahwa isi laporan ini adalah yang sebenar-benarnya dan saya bersedia</div>
                            <div>mempertanggungjawabkannya di hadapan hukum.</div>
                        </div>

                        <div class="b1-signature">
                            <div class="b1-sig-left">
                                <div class="b1-sig-title-left">Penerima Laporan</div>
                                <div class="b1-dot-field" data-field="penerima" style="margin-left:2px; text-align:center;">${escapeHtmlText(d?.ttd_penerima || '')}</div>
                            </div>
                            <div class="b1-sig-right">
                                <div class="b1-sig-title-right">Pelapor</div>
                                <div class="b1-dot-field" data-field="pelapor_ttd" style="text-align:center;">${escapeHtmlText(d?.ttd_pelapor || d?.pelapor_nama || '')}</div>
                            </div>
                        </div>

                        <div class="b1-keterangan">
                            <div>Keterangan:</div>
                            <div class="b1-ket-row">
                                <div class="b1-ket-star">*</div>
                                <div>diberi nomor penyampaian laporan</div>
                            </div>
                            <div class="b1-ket-row">
                                <div class="b1-ket-star">**</div>
                                <div>
                                    <div>jika alamat tempat tinggal Terlapor tidak lengkap/tidak diketahui, cukup</div>
                                    <div>disebutkan dusun/desa/kelurahan</div>
                                </div>
                            </div>
                            <div class="b1-ket-row">
                                <div class="b1-ket-star">***</div>
                                <div>tidak wajib diisi</div>
                            </div>
                        </div>
                    </div>
                `;
            } else if (model === 'B3' || model === 'B3_1') {
                const docTitle = model === 'B3' ? 'TANDA BUKTI PENYAMPAIAN LAPORAN' : 'TANDA BUKTI PERBAIKAN LAPORAN';
                const pemiluText = model === 'B3'
                    ? 'Terkait dengan Laporan dugaan pelanggaran Pemilu DPR/DPD/DPRD Provinsi/DPRD Kabupaten/Kota atau Pemilu Presiden dan Wakil Presiden.**'
                    : 'Terkait dengan Laporan dugaan pelanggaran Pemilu DPR/ DPD/ DPRD Provinsi/ DPRD Kabupaten/ Kota atau Pemilu Presiden dan Wakil Presiden.**';
                return `
                    <div class="f4-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 — Halaman 1</span>
                        <div class="b1-header">
                            <div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>
                            <div style="font-weight:bold; font-size:10.5pt; border:1px solid #000; padding:2px 10px;">FORMULIR MODEL B.3</div>
                        </div>
                        <div style="text-align:center; margin-bottom:14px;">
                            <div style="font-weight:bold; font-size:12pt;">${docTitle}</div>
                            <div style="font-weight:bold; font-size:12pt; margin-top:2px;">
                                NOMOR: <span data-field="nomor" class="doc-clean-field">${d?.nomor || ''}</span>*
                            </div>
                        </div>
                        <table style="width:100%; border:none; margin-bottom:14px; line-height:1.55; font-size:12pt;">
                            <tr><td colspan="3" style="padding-bottom:2px;">Telah diterima dari</td></tr>
                            <tr><td style="width:195px;">Nama</td><td style="width:14px; text-align:center;">:</td><td><span data-field="pelapor" class="doc-clean-row-field">${d?.nama || d?.pelapor_nama || ''}</span></td></tr>
                            <tr><td>Tempat Tanggal Lahir</td><td style="text-align:center;">:</td><td><span data-field="ttl" class="doc-clean-row-field">${d?.ttl || ''}</span></td></tr>
                            <tr><td>Alamat</td><td style="text-align:center;">:</td><td><span data-field="alamat" class="doc-clean-row-field">${d?.alamat || ''}</span></td></tr>
                            <tr><td>No.Telp/HP</td><td style="text-align:center;">:</td><td><span data-field="hp" class="doc-clean-row-field">${d?.hp || ''}</span></td></tr>
                            <tr><td>Hari dan Tanggal</td><td style="text-align:center;">:</td><td><span data-field="tanggal" class="doc-clean-row-field">${d?.haritgl || d?.tanggal || ''}</span></td></tr>
                            <tr><td>Waktu</td><td style="text-align:center;">:</td><td><span data-field="waktu" class="doc-clean-row-field">${d?.waktu || ''}</span></td></tr>
                        </table>
                        <div style="margin-bottom:6px;">Dokumen:</div>
                        <table class="doc-table" style="margin-bottom:14px; font-size:12pt;">
                            <thead><tr style="text-align:center; font-weight:normal;"><th style="width:45px;">No.</th><th>Bentuk Dokumen</th><th style="width:140px;">Jumlah</th></tr></thead>
                            <tbody>
                                <tr><td style="text-align:center; height:24px;">1.</td><td><span data-field="dok1">${d?.dok1_bentuk || 'Formulir Laporan Model B.1'}</span></td><td style="text-align:center;"><span data-field="dok1_jml">${d?.dok1_jml || '1 Rangkap'}</span></td></tr>
                                <tr><td style="text-align:center; height:24px;">2.</td><td><span data-field="bukti_a">${d?.dok2_bentuk || ''}</span></td><td style="text-align:center;"><span data-field="dok2_jml">${d?.dok2_jml || ''}</span></td></tr>
                                <tr><td style="text-align:center; height:24px;">3.</td><td><span data-field="bukti_b">${d?.dok3_bentuk || ''}</span></td><td style="text-align:center;"><span data-field="dok3_jml">${d?.dok3_jml || ''}</span></td></tr>
                            </tbody>
                        </table>
                        <p style="margin-bottom:18px; text-align:justify;">${pemiluText}</p>
                        <div style="text-align:right; margin-bottom:8px;"><span data-field="tempat_tgl_ttd" class="doc-clean-field">${d?.tempat_tgl_ttd || ''}</span>***</div>
                        <div style="margin-bottom:4px;">Diterima oleh,</div>
                        <table style="width:100%; border:none; text-align:center; margin-top:4px; font-size:12pt;">
                            <tr>
                                <td style="width:50%; vertical-align:bottom;">
                                    <div class="stamp-slot" data-stamp-slot="penerima" style="height:48px; display:flex; align-items:center; justify-content:center;"></div>
                                    <div data-field="penerima" style="font-weight:bold;">${escapeHtmlText(d?.ttd_penerima || '')}</div>
                                    <div>Penerima Laporan</div>
                                </td>
                                <td style="width:50%; vertical-align:bottom;">
                                    <div style="height:48px;"></div>
                                    <div data-field="pelapor_ttd" style="font-weight:bold;">${d?.ttd_pelapor || d?.pelapor_nama || 'Nama'}</div>
                                    <div>Pelapor</div>
                                </td>
                            </tr>
                        </table>
                        <div style="margin-top:20px; font-size:11pt; line-height:1.45;">
                            <div>Keterangan:</div>
                            <div>* &nbsp;diberi nomor penyampaian laporan</div>
                            <div>** &nbsp;&nbsp;diisi sesuai dengan jenis pemilunya</div>
                            <div>** &nbsp;diisi tempat, tanggal, bulan dan tahun</div>
                        </div>
                    </div>
                `;
            } else if (model === 'B4') {
                return `
                    <div class="f4-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 — Halaman 1</span>
                        <div class="b1-header">
                            <div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>
                            <div class="b1-model-box">FORMULIR MODEL B.4</div>
                        </div>
                        <div style="margin-bottom:16px;"><span>Hal: Pencabutan Laporan</span></div>
                        <div style="margin-bottom:20px; line-height:1.5;">
                            <div>Kepada Yth.</div>
                            <div>Ketua Bawaslu/Bawaslu Provinsi/Bawaslu Kabupaten/Bawaslu</div>
                            <div>Kabupaten/Kota/Panwaslu Kecamatan/Panwaslu LN*</div>
                            <div>di -</div>
                            <div style="padding-left:16px;"><span data-field="di_tempat" class="doc-clean-field">${d?.di_tempat || ''}</span></div>
                        </div>
                        <p style="text-align:justify; line-height:1.75; margin-bottom:16px;">
                            Sehubungan dengan laporan yang telah saya sampaikan pada hari <span data-field="hari_lapor" class="doc-clean-field" style="min-width:70px;">${d?.hari_lapor || ''}</span> tanggal <span data-field="tanggal" class="doc-clean-field" style="min-width:120px;">${d?.tgl_lapor || d?.tanggal || ''}</span> sebagaimana dimaksud Tanda Bukti Penyampaian Laporan Nomor: <span data-field="nomor" class="doc-clean-field">${d?.nomor_tbpl || d?.nomor || ''}</span>** dengan ini saya sebagai Pelapor menyatakan mencabut laporan dimaksud dengan alasan <span data-field="alasan" class="doc-clean-field">${d?.alasan || ''}</span>
                        </p>
                        <p style="margin-bottom:26px;">Demikian pencabutan ini disampaikan.</p>
                        <div style="width:280px; margin-left:auto; text-align:center;">
                            <div style="margin-bottom:8px;"><span data-field="tempat_tgl_ttd" class="doc-clean-field" style="min-width:190px;">${d?.tempat_tgl_ttd || ''}</span>***</div>
                            <div style="margin-bottom:10px;">Pelapor</div>
                            <div style="border:1px solid #000; width:105px; height:50px; margin:0 auto 10px auto; display:flex; align-items:center; justify-content:center; font-size:10pt;">Materai 10.000</div>
                            <div>(<span data-field="pelapor">${d?.ttd_pelapor || d?.pelapor_nama || ''}</span>)</div>
                        </div>
                        <div style="margin-top:28px; font-size:11pt; line-height:1.45;">
                            <div>Keterangan:</div>
                            <div>* &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;diisi sesuai dengan nama lembaganya.</div>
                            <div>** &nbsp;&nbsp;&nbsp;&nbsp;diisi dengan nomor yang ada pada Tanda Bukti Penyampaian Laporan</div>
                            <div>*** &nbsp;&nbsp;&nbsp;diisi tempat, tanggal, bulan, dan tahun</div>
                        </div>
                    </div>
                `;
            }
            return '';
        }
