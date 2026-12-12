/* Host editor PSPP: state field, pemetaan sheet, dan pesan editor. */

import { appState } from "./state.js";
import { v } from "./utils.js";
import {
  PSPP_EDITOR_FORMS,
  PSPP_SHEET_KEYS,
  PSPP_SHEET_LABELS,
  PSPP_SHEET_KEY_MAP,
} from "./pspp-data.js";

        const psppEditorState = {};

        function psppEditorPaths(d) {
            const out = [];
            function walk(obj, prefix) {
                for (const k of Object.keys(obj)) {
                    const v = obj[k];
                    if (Array.isArray(v)) {
                        v.forEach((item, i) => {
                            if (item && typeof item === 'object') walk(item, prefix + k + '[' + i + '].');
                            else out.push({ path: prefix + k + '[' + i + ']', value: item });
                        });
                    } else if (v && typeof v === 'object') {
                        walk(v, prefix + k + '.');
                    } else {
                        out.push({ path: prefix + k, value: v });
                    }
                }
            }
            walk(d || {}, '');
            return out;
        }

        function pathEditorDariInput(input) {
            if (!input) return '';
            if (input.dataset.field) return input.dataset.field;
            if (input.dataset.rowField) return 'rows[' + Number(input.dataset.idx) + '].' + input.dataset.rowField;
            if (input.dataset.list) return input.dataset.list + '[' + Number(input.dataset.idx) + ']';
            if (input.dataset.namedRow) return input.dataset.namedRow + '[' + Number(input.dataset.idx) + '].' + (input.dataset.fieldName || '');
            if (input.dataset.check) return input.dataset.check;
            if (input.dataset.alasan !== undefined) return 'alasan[' + Number(input.dataset.alasan) + ']';
            return '';
        }

        function sheetKeyUntukPath(modelCode, path) {
            const keys = PSPP_SHEET_KEYS[modelCode] || [];
            if (!path) return '';
            // Peta pasti (hasil generator offline) — mencegah kunci ganda yg menimpa isi.
            const petaPasti = (typeof PSPP_SHEET_KEY_MAP !== 'undefined' && PSPP_SHEET_KEY_MAP[modelCode]) || null;
            if (petaPasti) {
                if (Object.prototype.hasOwnProperty.call(petaPasti, path)) return petaPasti[path] || '';
                // path baru/tak dikenal: jangan tebak (lebih aman kosong daripada salah sasaran)
                return '';
            }
            const labelMap = PSPP_SHEET_LABELS[modelCode] || {};
            const short = path.split(/[.\[\]]/).filter(Boolean).pop().toLowerCase();
            const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
            const score = (a, b) => {
                const na = norm(a), nb = norm(b);
                if (!na || !nb) return 0;
                if (na === nb) return 100;
                if (na.includes(nb) || nb.includes(na)) return 80;
                const ta = new Set(na.split(' ').filter(Boolean));
                const tb = new Set(nb.split(' ').filter(Boolean));
                let inter = 0;
                for (const x of ta) if (tb.has(x)) inter++;
                return inter * 10 / Math.min(ta.size, tb.size);
            };
            let best = '', bestScore = -1;
            for (const k of keys) {
                const suffix = k.replace(/^pspp\d+_/, '').replace(/_/g, ' ');
                let sc = Math.max(score(short, suffix), score(short, labelMap[k] || ''));
                const idxMatch = path.match(/\[(\d+)\]/);
                if (idxMatch) {
                    const no = Number(idxMatch[1]) + 1;
                    if (('pspp' + path.split(/[.\[\]]/)[0].slice(4) + '_r' + no + '_').length && k.includes('_r' + no + '_')) sc = Math.max(sc, 70);
                    if ((labelMap[k] || '').includes('Baris ' + no)) sc = Math.max(sc, score(short, labelMap[k]));
                }
                if (sc > bestScore) { bestScore = sc; best = k; }
            }
            if (best && bestScore >= 30) return best;
            const found = keys.find(k => k.toLowerCase().endsWith('_' + short));
            if (found) return found;
            const d = psppEditorState[modelCode] || {};
            const idx = psppEditorPaths(d).findIndex(p => p.path === path);
            return idx >= 0 ? (keys[idx] || '') : '';
        }

        function simpanPsppEditorKeLembar(modelCode, d, input) {
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) return;
            const keys = PSPP_SHEET_KEYS[modelCode] || [];
            const paths = psppEditorPaths(d);
            const hanyaPath = input ? pathEditorDariInput(input) : '';
            const petaPasti = (typeof PSPP_SHEET_KEY_MAP !== 'undefined' && PSPP_SHEET_KEY_MAP[modelCode]) || null;
            // dedupe per kunci: bila dua path (anehnya) memetakan kunci sama, utamakan nilai non-kosong
            const tulis = new Map();
            paths.forEach((p, i) => {
                if (hanyaPath && p.path !== hanyaPath) return;
                let key = sheetKeyUntukPath(modelCode, p.path);
                if (!key && !petaPasti) key = keys[i] || '';
                if (!key) return; // '' = tidak ada slot lembar / jangan tebak
                const nilai = Array.isArray(p.value) ? p.value.join(', ') : String(p.value == null ? '' : p.value);
                const prev = tulis.get(key);
                if (prev === undefined || (prev === '' && nilai !== '')) tulis.set(key, nilai);
            });
            tulis.forEach((nilai, key) => {
                container.querySelectorAll('[data-field="' + key + '"]').forEach((el) => window.tulisIsian(el, nilai));
            });
            if (typeof window.autoSaveForm === 'function' && appState.activeFormModel) {
                window.autoSaveForm(appState.activeFormModel);
            }
            if (typeof window.scheduleSentraArchiveAutosave === 'function') {
                window.scheduleSentraArchiveAutosave();
            }
        }

        let psppEditorListenerPasang = false;
        function cariSheetKeyDariLabelEditor(code, label) {
            const peta = PSPP_SHEET_LABELS[code] || {};
            const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
            const nl = norm(label);
            if (!nl) return '';
            let terbaik = '', skorTerbaik = 0;
            for (const k of Object.keys(peta)) {
                const nk = norm(peta[k]);
                if (!nk) continue;
                let skor = 0;
                if (nk === nl) skor = 100;
                else if (nk.includes(nl) || nl.includes(nk)) skor = 80;
                else {
                    const a = new Set(nl.split(' ').filter(Boolean));
                    const b = new Set(nk.split(' ').filter(Boolean));
                    let inter = 0;
                    for (const x of a) if (b.has(x)) inter++;
                    skor = inter * 10 / Math.min(a.size, b.size);
                }
                if (skor > skorTerbaik) { skorTerbaik = skor; terbaik = k; }
            }
            return skorTerbaik >= 40 ? terbaik : '';
        }

        function pasangDengarPsppEditor() {
            if (psppEditorListenerPasang) return;
            psppEditorListenerPasang = true;
            window.addEventListener('message', function (e) {
                const d = e && e.data;
                if (!d) return;
                const code = String(d.form || '').toUpperCase();
                if (!PSPP_EDITOR_FORMS.includes(code)) return;

                if (d.type === 'SENTRA_PSPP_EDITOR_INPUT') {
                    const container = document.getElementById('directDocumentWorkspaceContainer');
                    if (!container) return;
                    let key = '';
                    if (d.rowField && d.idx !== '') {
                        key = sheetKeyUntukPath(code, 'rows[' + Number(d.idx) + '].' + d.rowField);
                    } else if (d.list && d.idx !== '') {
                        key = sheetKeyUntukPath(code, d.list + '[' + Number(d.idx) + ']');
                    } else if (d.field) {
                        key = sheetKeyUntukPath(code, d.field);
                    }
                    if (!key && !(typeof PSPP_SHEET_KEY_MAP !== 'undefined' && PSPP_SHEET_KEY_MAP[code])) {
                        key = cariSheetKeyDariLabelEditor(code, d.label || d.placeholder);
                    }
                    if (key) {
                        container.querySelectorAll('[data-field="' + key + '"]').forEach((el) => window.tulisIsian(el, String(d.value || '')));
                    }
                    return;
                }

                if (d.type === 'SENTRA_PSPP_EDITOR_STATE') {
                    psppEditorState[code] = d.data || {};
                    simpanPsppEditorKeLembar(code, psppEditorState[code]);
                }
            });
        }








        function getPsppInputOverride(modelCode) {
            const S = (title, fields) => ({ title, fields });
            const T = (key, label, span, placeholder, rows) => ({ key, label, type: rows ? 'textarea' : 'text', rows, span: span || 1, placeholder: placeholder || '' });
            const TA = (key, label, span, rows) => T(key, label, span || 2, '', rows || 3);
            const schemas = {
                PSPP2: [S("Informasi Surat Kuasa",[T("pspp2_nomor","Nomor Surat Kuasa",1),T("pspp2_val_1","Tanggal (Pasuruan, ...)",1)]),S("Pemberi Kuasa",[T("pspp2_jabatan","Nama",1),T("pspp2_jabatan_2","Jabatan",1),T("pspp2_val_2","Tempat/Tgl Lahir",1),T("pspp2_val_3","Warga Negara",1),T("pspp2_val_4","Pekerjaan",1),T("pspp2_alamat_kantor","Alamat",1),T("pspp2_val_5","Nama",1),T("pspp2_val_6","Jabatan",1),T("pspp2_val_7","Tempat/Tgl Lahir",1),T("pspp2_val_8","Warga Negara",1),T("pspp2_val_9","Pekerjaan",1),T("pspp2_val_10","Alamat",1)]),S("Daftar Penerima Kuasa (Advokat / Konsultan Hukum)",[T("pspp2_penerima_kuasa","Alamat Kantor Advokat/Konsultan Hukum",2)]),S("Penandatangan (Halaman 2)",[T("pspp2_penerima_kuasa_2","Nama Pemberi Kuasa",1),T("pspp2_penerima_kuasa_3","Nama Penerima Kuasa",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp2_kota_tanggal","kota tanggal",1)])],
                PSPP3: [S("Informasi Tanda Terima",[T("pspp3_nomor","Nomor Tanda Terima",1),T("pspp3_hari","Hari",1),T("pspp3_tanggal","Tanggal",1),T("pspp3_bulan","Bulan",1),T("pspp3_tahun","Tahun",1),T("pspp3_pukul","Pukul",1),T("pspp3_identitas","Diserahkan Oleh",1),T("pspp3_penyerah","Jenis Dokumen Diterima",1),T("pspp3_sel_1","Sebagai",1),T("pspp3_sel_2","Cara Penyerahan",1)]),S("Penandatangan (Halaman 2)",[T("pspp3_sel_3","Yang Menyerahkan",1),T("pspp3_sel_4","Petugas Penerima",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp3_sel_5","sel 5",1),T("pspp3_sel_6","sel 6",1),T("pspp3_sel_7","sel 7",1),T("pspp3_sel_8","sel 8",1),T("pspp3_sel_9","sel 9",1),T("pspp3_sel_10","sel 10",1),T("pspp3_sel_11","sel 11",1),T("pspp3_sel_12","sel 12",1),T("pspp3_sel_13","sel 13",1),T("pspp3_sel_14","sel 14",1),T("pspp3_sel_15","sel 15",1),T("pspp3_sel_16","sel 16",1),T("pspp3_sel_17","sel 17",1),T("pspp3_sel_18","sel 18",1),T("pspp3_sel_19","sel 19",1),T("pspp3_sel_20","sel 20",1),T("pspp3_sel_21","sel 21",1),T("pspp3_sel_22","sel 22",1),T("pspp3_sel_23","sel 23",1),T("pspp3_sel_24","sel 24",1),T("pspp3_sel_25","sel 25",1),T("pspp3_sel_26","sel 26",1),T("pspp3_sel_27","sel 27",1),T("pspp3_sel_28","sel 28",1),T("pspp3_sel_29","sel 29",1),T("pspp3_sel_30","sel 30",1),T("pspp3_sel_31","sel 31",1),T("pspp3_sel_32","sel 32",1)])],
                PSPP4: [S("Informasi Verifikasi",[T("pspp4_hari","Hari",1),T("pspp4_tanggal","Tanggal",1),T("pspp4_bulan","Bulan",1),T("pspp4_tahun","Tahun",1),T("pspp4_pukul","Pukul",1),T("pspp4_provinsi","Instansi Bawaslu",1),T("pspp4_kabupaten","Nomor Tanda Terima",1)]),S("Hasil Verifikasi & Penandatangan",[T("pspp4_tanggal_penyerahan","Batas Tanggal Penyerahan",1),T("pspp4_perbaikan","Perbaikan Hasil Verifikasi Materiel",2),T("pspp4_nomor_terima","Jabatan Penandatangan",1),T("pspp4_sel_1","Nama Penandatangan",1),T("pspp4_sel_2","Status Permohonan",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp4_sel_3","sel 3",1),T("pspp4_sel_4","sel 4",1),T("pspp4_sel_5","sel 5",1),T("pspp4_sel_6","sel 6",1),T("pspp4_sel_7","sel 7",1),T("pspp4_sel_8","sel 8",1),T("pspp4_sel_9","sel 9",1),T("pspp4_sel_10","sel 10",1),T("pspp4_sel_11","sel 11",1),T("pspp4_sel_12","sel 12",1),T("pspp4_sel_13","sel 13",1),T("pspp4_sel_14","sel 14",1),T("pspp4_sel_15","sel 15",1),T("pspp4_sel_16","sel 16",1),T("pspp4_sel_17","sel 17",1),T("pspp4_sel_18","sel 18",1),T("pspp4_sel_19","sel 19",1),T("pspp4_sel_20","sel 20",1),T("pspp4_provinsi_2","provinsi 2",1),T("pspp4_kabupaten_2","kabupaten 2",1)])],
                PSPP5: [S("Informasi Verifikasi Hasil Perbaikan",[T("pspp5_hari","Hari",1),T("pspp5_tanggal","Tanggal",1),T("pspp5_bulan","Bulan",1),T("pspp5_tahun","Tahun",1),T("pspp5_pukul","Pukul",1),T("pspp5_provinsi","Instansi Bawaslu",1),T("pspp5_kabupaten","Nomor Tanda Terima",1)]),S("Kesimpulan Pleno & Penandatangan",[T("pspp5_catatan","Catatan Pleno",1),T("pspp5_nomor_terima","Jabatan",1),T("pspp5_sel_1","Nama Jelas (Halaman 2)",1),T("pspp5_sel_2","Syarat Formal & Materil",1),T("pspp5_sel_3","Status Registrasi",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp5_sel_4","sel 4",1),T("pspp5_sel_5","sel 5",1),T("pspp5_sel_6","sel 6",1),T("pspp5_sel_7","sel 7",1),T("pspp5_sel_8","sel 8",1),T("pspp5_sel_9","sel 9",1),T("pspp5_sel_10","sel 10",1),T("pspp5_sel_11","sel 11",1),T("pspp5_sel_12","sel 12",1),T("pspp5_sel_13","sel 13",1),T("pspp5_sel_14","sel 14",1),T("pspp5_sel_15","sel 15",1),T("pspp5_sel_16","sel 16",1),T("pspp5_sel_17","sel 17",1),T("pspp5_sel_18","sel 18",1),T("pspp5_sel_19","sel 19",1),T("pspp5_sel_20","sel 20",1)])],
                PSPP6: [S("Dasar Berita Acara & Tanda Terima",[T("pspp6_auto_1","Berita Acara Verifikasi",1),T("pspp6_auto_7","Nomor Tanda Terima",1),T("pspp6_auto_2","Tanggal",1),T("pspp6_auto_3","Bulan",1),T("pspp6_auto_4","Tahun",1)]),S("Identitas Pemohon",[T("pspp6_kolom_1","Nama & Pekerjaan",1),T("pspp6_kolom_2","Kewarganegaraan",1),T("pspp6_kolom_4","Nomor Telepon/HP",1),T("pspp6_kolom_5","Alamat Email",1),T("pspp6_kolom_3","Alamat",1),T("pspp6_kolom_6","Nama & Pekerjaan",1),T("pspp6_kolom_7","Kewarganegaraan",1),T("pspp6_kolom_9","Nomor Telepon/HP",1),T("pspp6_kolom_10","Alamat Email",1),T("pspp6_kolom_8","Alamat",1)]),S("Status Registrasi & Penandatangan",[T("pspp6_auto_5","Instansi",1),T("pspp6_auto_8","Nomor Register",1),T("pspp6_auto_6","Pasal Perbawaslu",1),T("pspp6_auto_9","Nomor Perbawaslu",1)])],
                PSPP7: [S("Informasi Verifikasi",[T("pspp7_auto_1","Tanggal",1),T("pspp7_auto_2","Bulan",1),T("pspp7_auto_3","Tahun",1),T("pspp7_auto_4","Nomor Tanda Terima Permohonan",2)]),S("Identitas Pemohon",[T("pspp7_kolom_1","Nama & Pekerjaan",1),T("pspp7_kolom_2","Kewarganegaraan",1),T("pspp7_kolom_4","Nomor Telepon/HP",1),T("pspp7_kolom_5","Alamat Email",1),T("pspp7_kolom_3","Alamat",1),T("pspp7_kolom_6","Nama & Pekerjaan",1),T("pspp7_kolom_7","Kewarganegaraan",1),T("pspp7_kolom_9","Nomor Telepon/HP",1),T("pspp7_kolom_10","Alamat Email",1),T("pspp7_kolom_8","Alamat",1)]),S("Penandatangan",[T("pspp7_auto_5","Tanggal (Pasuruan, ...)",1)])],
                PSPP10: [S("Informasi Daftar Alat Bukti",[T("pspp10_auto_1","Nomor Register",1),T("pspp10_auto_2","Kota Tujuan (di...)",1),T("pspp10_auto_3","Tanggal (Pasuruan, ...)",1),T("pspp10_r1_no","Pihak Pengaju",1)]),S("Penandatangan",[T("pspp10_r1_nama_bukti","Nama Jelas",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp10_r1_keterangan","Baris 1 — Keterangan",1),T("pspp10_r2_no","Baris 2 — No",1),T("pspp10_r2_nama_bukti","Baris 2 — Nama Alat Bukti",1),T("pspp10_r2_keterangan","Baris 2 — Keterangan",1),T("pspp10_r3_no","Baris 3 — No",1),T("pspp10_r3_nama_bukti","Baris 3 — Nama Alat Bukti",1),T("pspp10_r3_keterangan","Baris 3 — Keterangan",1),T("pspp10_r4_no","Baris 4 — No",1),T("pspp10_r4_nama_bukti","Baris 4 — Nama Alat Bukti",1),T("pspp10_r4_keterangan","Baris 4 — Keterangan",1),T("pspp10_r5_no","Baris 5 — No",1),T("pspp10_r5_nama_bukti","Baris 5 — Nama Alat Bukti",1),T("pspp10_r5_keterangan","Baris 5 — Keterangan",1)])],
PSPP11: [S("Nomor Register & Pihak Terkait",[T("pspp11_auto_1","Nomor Register",1),T("pspp11_kolom_1","Nama & Pekerjaan",1),T("pspp11_kolom_2","Kewarganegaraan",1),T("pspp11_kolom_4","Nomor Telepon/HP",1),T("pspp11_kolom_5","Alamat e-mail",1),T("pspp11_kolom_3","Alamat",1),T("pspp11_auto_2","Tgl Permohonan Pihak Terkait",1),T("pspp11_auto_5","Memberikan Kuasa Kepada",1)]),S("Pemanggilan & Dasar Hukum (Halaman 2)",[T("pspp11_auto_7","Nomor Surat Panggilan",1),T("pspp11_auto_4","Tanggal Surat Panggilan",1),T("pspp11_auto_9","Nomor Tanda Terima Surat",1),T("pspp11_auto_8","Tanggal Tanda Terima Surat",1),T("pspp11_auto_3","Pasal",1),T("pspp11_kolom_6","Perbawaslu No",1),T("pspp11_auto_18","Tahun",1)]),S("Rapat Pleno, Majelis & Sekretaris (Hal. 3–4)",[T("pspp11_kolom_7","Instansi Bawaslu",1),T("pspp11_auto_15","Hari Pleno",1),T("pspp11_auto_16","Tanggal Pleno",1),T("pspp11_auto_17","Bulan Pleno",1),T("pspp11_auto_25","Tahun Pleno",1),T("pspp11_auto_22","Hari Pembacaan",1),T("pspp11_auto_23","Tanggal Pembacaan",1),T("pspp11_auto_36","Bulan Pembacaan",1),T("pspp11_auto_37","Tahun Pembacaan",1),T("pspp11_kolom_8","Anggota Majelis 1",1),T("pspp11_kolom_9","Ketua Majelis",1),T("pspp11_auto_20","Anggota Majelis 2",1),T("pspp11_auto_6","Nama Majelis Pengganti",1),T("pspp11_auto_10","Nama Sekretaris",1),T("pspp11_auto_11","NIP Sekretaris",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp11_auto_12","Register",1),T("pspp11_auto_13","Provinsi",1),T("pspp11_auto_14","Kabupaten/Kota",1),T("pspp11_auto_19","Tahun *****) yang Dihadiri oleh 1",2),T("pspp11_auto_21","3",1),T("pspp11_auto_24","Tanggal",1),T("pspp11_auto_26","Tanggal Bulan Tahun *******) oleh 1",2),T("pspp11_auto_27","2",1),T("pspp11_auto_28","3",1),T("pspp11_auto_29","Provinsi",1),T("pspp11_auto_30","Kabupaten/Kota",1),T("pspp11_auto_31","/Bawaslu Kabupaten/Kota *) dan Dibantu oleh",2),T("pspp11_auto_32","Provinsi",1),T("pspp11_auto_33","Kabupaten/Kota",1),T("pspp11_auto_34","Hari",1),T("pspp11_auto_35","Tanggal",1),T("pspp11_auto_38","Tahun *****) yang Dihadiri oleh 1",2),T("pspp11_auto_39","2",1),T("pspp11_auto_40","3",1),T("pspp11_auto_41","Hari",1),T("pspp11_auto_42","Tanggal",1),T("pspp11_auto_43","Tanggal",1),T("pspp11_auto_44","Tahun",1),T("pspp11_auto_45","Tanggal Bulan Tahun *******) oleh 1",2),T("pspp11_auto_46","2",1),T("pspp11_auto_47","3",1),T("pspp11_auto_48","Provinsi",1),T("pspp11_auto_49","Kabupaten",1),T("pspp11_auto_50","Kabupaten",1),T("pspp11_auto_51","/ Bawaslu Kabupaten /Kota *) dan",2),T("pspp11_auto_52","Sebagai Majelis Pengganti serta Dibantu oleh",2)])],
PSPP12: [S("Informasi Pemeriksaan Pihak Terkait",[T("pspp12_auto_1","Instansi Bawaslu",1),T("pspp12_auto_6","Nomor Register",1),T("pspp12_auto_3","Tanggal",1),T("pspp12_auto_4","Bulan",1),T("pspp12_auto_5","Tahun",1)]),S("Identitas Pihak Terkait",[T("pspp12_kolom_1","Nama & Pekerjaan",1),T("pspp12_kolom_2","Kewarganegaraan",1),T("pspp12_kolom_4","Nomor Telepon/HP",1),T("pspp12_kolom_5","Alamat e-mail",1),T("pspp12_kolom_3","Alamat",1),T("pspp12_kolom_6","Nama & Pekerjaan",1),T("pspp12_kolom_7","Kewarganegaraan",1),T("pspp12_kolom_9","Nomor Telepon/HP",1),T("pspp12_kolom_10","Alamat e-mail",1),T("pspp12_kolom_8","Alamat",1)]),S("Status & Penandatangan",[T("pspp12_auto_7","Tanggal (Pasuruan, ...)",1),T("pspp12_auto_2","Perbawaslu Nomor",1)])],
PSPP13: [S("Kepala Surat Panggilan",[T("pspp13_kolom_1","Nomor Surat",1),T("pspp13_kolom_2","Lampiran",1),T("pspp13_auto_1","Perihal",1),T("pspp13_auto_2","Kepada Yth.",1),T("pspp13_auto_3","Di",1)]),S("Isi Panggilan & Jadwal",[T("pspp13_auto_4","Instansi Pemanggil",1),T("pspp13_auto_5","Memanggil",1),T("pspp13_auto_6","Nomor Register",1)])],
PSPP14: [S("Informasi Jadwal",[T("pspp14_auto_1","Nomor Register",1),T("pspp14_r1_hari_tanggal","Tanggal (Pasuruan, ...)",1)]),S("Penandatangan",[T("pspp14_r1_jam","Jabatan",1),T("pspp14_r1_pimpinan","Nama Lengkap",1),T("pspp14_r1_agenda","NIP",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp14_r1_tempat","Baris 1 — Tempat",1),T("pspp14_r2_hari_tanggal","Baris 2 — Hari/Tanggal",1),T("pspp14_r2_jam","Baris 2 — Jam",1),T("pspp14_r2_pimpinan","Baris 2 — Pimpinan Mediasi/Majelis Adjudikasi",2),T("pspp14_r2_agenda","Baris 2 — Agenda",1),T("pspp14_r2_tempat","Baris 2 — Tempat",1),T("pspp14_r3_hari_tanggal","Baris 3 — Hari/Tanggal",1),T("pspp14_r3_jam","Baris 3 — Jam",1),T("pspp14_r3_pimpinan","Baris 3 — Pimpinan Mediasi/Majelis Adjudikasi",2),T("pspp14_r3_agenda","Baris 3 — Agenda",1),T("pspp14_r3_tempat","Baris 3 — Tempat",1)])],
PSPP15: [S("Waktu Pelaksanaan Sumpah/Janji",[T("pspp15_auto_1","Hari",1),T("pspp15_auto_3","Tanggal",1),T("pspp15_auto_4","Bulan",1),T("pspp15_auto_2","Tahun",1),T("pspp15_auto_5","Sekitar Pukul",1)]),S("Identitas  & Sumpah",[T("pspp15_auto_7","Agama",1),T("pspp15_auto_8","Nomor Register Permohonan",1),T("pspp15_auto_6","Sumpah / Janji",1)])],
PSPP16: [S("Waktu Pelaksanaan Sumpah/Janji",[T("pspp16_auto_1","Hari",1),T("pspp16_auto_3","Tanggal",1),T("pspp16_auto_4","Bulan",1),T("pspp16_auto_2","Tahun",1),T("pspp16_auto_5","Sekitar Pukul",1)]),S("Identitas  & Sumpah",[T("pspp16_auto_7","Agama",1),T("pspp16_auto_8","Nomor Register Permohonan",1),T("pspp16_auto_6","Sumpah / Janji",1)])],
PSPP17: [S("Informasi Mediasi",[T("pspp17_kolom_1","Nomor Register",1),T("pspp17_auto_1","Hari",1),T("pspp17_auto_4","Tanggal",1),T("pspp17_auto_5","Bulan",1),T("pspp17_auto_2","Tahun",1),T("pspp17_kolom_2","Pimpinan Mediasi 1",1),T("pspp17_kolom_3","Pimpinan Mediasi 2",1),T("pspp17_kolom_4","Pimpinan Mediasi 3",1)]),S("Hasil Mediasi",[T("pspp17_auto_3","Status Kesepakatan",1)]),S("Penandatangan (Halaman 2)",[T("pspp17_auto_6","Pimpinan Mediasi",1),T("pspp17_auto_7","Sekretaris",1),T("pspp17_auto_8","NIP Sekretaris",1),T("pspp17_auto_9","Pemohon",1)])],
PSPP18: [S("Informasi Adjudikasi",[T("pspp18_kolom_1","Nomor Register",1),T("pspp18_auto_1","Hari",1),T("pspp18_auto_2","Tanggal",1),T("pspp18_kolom_2","Bulan",1),T("pspp18_kolom_3","Tahun",1),T("pspp18_kolom_4","Ketua Majelis",1)])],
PSPP19: [S("Putusan Kesepakatan & Pemohon",[T("pspp19_auto_1","Nomor Register",1),T("pspp19_auto_2","Nama Pemohon 1",1),T("pspp19_auto_3","Pekerjaan",1),T("pspp19_auto_4","Kewarganegaraan",1),T("pspp19_auto_14","Alamat",1),T("pspp19_auto_5","Nomor SK/BA KPU",1),T("pspp19_auto_8","Tentang",1),T("pspp19_auto_28","Tanggal SK/BA",1),T("pspp19_auto_35","Tanggal BA Mediasi",1)]),S("Rapat Pleno & Majelis Adjudikasi",[T("pspp19_auto_27","Hari Pleno",1),T("pspp19_auto_36","Tanggal Pleno",1),T("pspp19_auto_29","Bulan Pleno",1),T("pspp19_auto_22","Tahun Pleno",1),T("pspp19_auto_6","Anggota Majelis 1",1),T("pspp19_auto_7","Ketua Majelis",1),T("pspp19_auto_32","Anggota Majelis 2",1),T("pspp19_auto_9","Sekretaris",1),T("pspp19_auto_10","NIP Sekretaris",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp19_auto_11","Kabupaten/Kota",1),T("pspp19_auto_12","Berkedudukan di",1),T("pspp19_auto_13","Hukum",1),T("pspp19_auto_15","Nomor",1),T("pspp19_auto_16","Nomor",1),T("pspp19_auto_17","Provinsi",1),T("pspp19_auto_18","Kabupaten/Kota",1),T("pspp19_auto_19","Register",1),T("pspp19_auto_20","Register",1),T("pspp19_auto_21","Nomor",1),T("pspp19_auto_23","Provinsi",1),T("pspp19_auto_24","Kabupaten/Kota",1),T("pspp19_auto_25","Provinsi",1),T("pspp19_auto_26","Kabupaten/Kota",1),T("pspp19_auto_30","Tahun",1),T("pspp19_auto_31","Tahun ****) yang Dihadiri oleh 1",2),T("pspp19_auto_33","3",1),T("pspp19_auto_34","Hari",1),T("pspp19_auto_37","Tahun",1),T("pspp19_auto_38","Tanggal Bulan Tahun ******) oleh 1",2),T("pspp19_auto_39","2",1),T("pspp19_auto_40","3",1),T("pspp19_auto_41","Provinsi",1),T("pspp19_auto_42","Kabupaten/Kota",1),T("pspp19_auto_43","/Bawaslu Kabupaten/Kota *) dan Dibantu oleh",2),T("pspp19_auto_44","Provinsi",1),T("pspp19_auto_45","Kabupaten/Kota",1),T("pspp19_auto_46","Hari",1),T("pspp19_auto_47","Tanggal",1),T("pspp19_auto_48","Bulan",1),T("pspp19_auto_49","Tahun",1),T("pspp19_auto_50","Tahun *****) yang Dihadiri oleh 1",2),T("pspp19_auto_51","2",1),T("pspp19_auto_52","3",1),T("pspp19_auto_53","Hari",1),T("pspp19_auto_54","Tanggal",1),T("pspp19_auto_55","Tanggal",1),T("pspp19_auto_56","Tahun",1),T("pspp19_auto_57","Tanggal Bulan Tahun *******) oleh 1",2),T("pspp19_auto_58","2",1),T("pspp19_auto_59","3",1),T("pspp19_auto_60","Provinsi",1),T("pspp19_auto_61","Kabupaten",1),T("pspp19_auto_62","Kabupaten",1),T("pspp19_auto_63","/ Bawaslu Kabupaten /Kota *) dan",2),T("pspp19_auto_64","Sebagai Majelis Pengganti serta Dibantu oleh",2),T("pspp19_auto_65","Provinsi",1),T("pspp19_auto_66","Kab…./Kota",1)])],
PSPP20: [S("Putusan Gugur & Pemohon",[T("pspp20_kolom_1","Nomor Register",1),T("pspp20_kolom_2","Instansi Bawaslu",1),T("pspp20_kolom_5","Nama Pemohon",1),T("pspp20_kolom_6","Pekerjaan",1),T("pspp20_kolom_3","Kewarganegaraan",1),T("pspp20_kolom_4","Alamat",1),T("pspp20_kolom_7","Nomor Surat Panggilan",1),T("pspp20_kolom_8","Nomor Tanda Terima Surat",1)]),S("Majelis Adjudikasi & Sekretaris",[T("pspp20_auto_1","Anggota Majelis 1",1)])],
PSPP21: [S("Informasi Putusan & Pihak",[T("pspp21_auto_4","Nomor Register",1),T("pspp21_auto_1","Instansi Bawaslu",1),T("pspp21_auto_2","Nama Pemohon",1),T("pspp21_auto_5","Partai Politik",1),T("pspp21_auto_10","Nomor SK/BA KPU",1),T("pspp21_auto_18","Tentang",1),TA("pspp21_auto_3","Pokok Permohonan Pemohon",2,3),TA("pspp21_auto_6","Jawaban Termohon",2,3)]),S("Pendapat Hukum & Amar Putusan",[T("pspp21_auto_7","Isi Perintah Penerbitan Keputusan",2),T("pspp21_auto_8","Anggota Majelis 1",1),T("pspp21_auto_9","Ketua Majelis",1),T("pspp21_auto_58","Anggota Majelis 2",1),T("pspp21_auto_11","Sekretaris",1),T("pspp21_auto_12","NIP Sekretaris",1),T("pspp21_auto_13","Pilihan Amar Putusan",1),TA("pspp21_auto_14","Pendapat Hukum Majelis",2,3)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp21_auto_15","Kabupaten/Kota",1),T("pspp21_auto_16","Kabupaten/Kota",1),T("pspp21_auto_17","Nomor",1),T("pspp21_auto_19","Provinsi",1),T("pspp21_auto_20","Kabupaten/Kota",1),T("pspp21_auto_21","Berkedudukan Jika Menggunakan di",2),T("pspp21_auto_22","Berkedudukan di",1),T("pspp21_auto_23","Alamat",1),T("pspp21_auto_24","Tanggal",1),T("pspp21_auto_25","Provinsi",1),T("pspp21_auto_26","Kabupaten/Kota",1),T("pspp21_auto_27","Tanggal",1),T("pspp21_auto_28","Register",1),T("pspp21_auto_29","Provinsi",1),T("pspp21_auto_30","Kabupaten/Kota",1),T("pspp21_auto_31","Register",1),T("pspp21_auto_32","Register",1),T("pspp21_auto_33","Tanggal",1),T("pspp21_auto_34","Tahun",1),T("pspp21_auto_35","Telah Dileges dan Diberi Tanda P",2),T("pspp21_auto_36","Dst",1),T("pspp21_auto_37","Telah Dileges serta Diberi Tanda T",2),T("pspp21_auto_38","Telah Dileges serta Diberi Tanda T",2),T("pspp21_auto_39","Dst",1),T("pspp21_auto_40","Telah Dileges dan Diberi Tanda PT",2),T("pspp21_auto_41","Telah Dileges dan Diberi Tanda PT",2),T("pspp21_auto_42","Dst",1),T("pspp21_auto_43","Kab/Kota",1),T("pspp21_auto_44","Tanggal",1),T("pspp21_auto_45","KEWENANGAN BAWASLU/BAWASLU PROVINSI",2),T("pspp21_auto_46","KEWENANGAN BAWASLU/BAWASLU PROVINSI /BAWASLU KABUPATEN/KOTA",2),T("pspp21_auto_47","Tanggal",1),T("pspp21_auto_48","Nomor",1),T("pspp21_auto_49","Nomor",1),T("pspp21_auto_50","Kab/Kota",1),T("pspp21_auto_51","Memuat",1),T("pspp21_auto_52","auto 52",1),T("pspp21_auto_53","Provinsi",1),T("pspp21_auto_54","Kabupaten…./Kota",1),T("pspp21_auto_55","Tanggal….bulan",1),T("pspp21_auto_56","Tahun",1),T("pspp21_auto_57","Tahun *******) yang Dihadiri oleh 1",2),T("pspp21_auto_59","3",1),T("pspp21_auto_60","Tanggal….bulan",1),T("pspp21_auto_61","Tahun",1),T("pspp21_auto_62","Hari… Tanggal….bulan Tahun *********) oleh 1",2),T("pspp21_auto_63","2",1),T("pspp21_auto_64","3",1),T("pspp21_auto_65","Provinsi",1),T("pspp21_auto_66","Kabupaten",1),T("pspp21_auto_67","Kabupaten",1),T("pspp21_auto_68","Provinsi",1),T("pspp21_auto_69","Kabupaten…./Kota",1),T("pspp21_auto_70","Tanggal….bulan",1),T("pspp21_auto_71","Tahun",1),T("pspp21_auto_72","Tahun *******) yang Dihadiri oleh 1",2),T("pspp21_auto_73","2",1),T("pspp21_auto_74","3",1),T("pspp21_auto_75","Tanggal….bulan",1),T("pspp21_auto_76","Tahun",1),T("pspp21_auto_77","Hari… Tanggal….bulan Tahun *********) oleh 1",2),T("pspp21_auto_78","2",1),T("pspp21_auto_79","3",1),T("pspp21_auto_80","Provinsi",1),T("pspp21_auto_81","Kabupaten",1),T("pspp21_auto_82","Kabupaten",1),T("pspp21_auto_83","/ Bawaslu Kabupaten /Kota *) dan",2),T("pspp21_auto_84","Provinsi",1),T("pspp21_auto_85","Kab…./Kota",1)])],
PSPP22: [S("Data Sengketa Antarpeserta",[T("pspp22_tanggal","Tanggal (dd/mm/yyyy)",1),T("pspp22_kolom_1","Tempat Kejadian",1),T("pspp22_kolom_2","Nama",1),T("pspp22_kolom_3","Nama",1),T("pspp22_ktp_pemohon","KTP",1),T("pspp22_surat_kuasa_pemohon","Surat Kuasa",1),T("pspp22_ktp_termohon","KTP",1),T("pspp22_surat_kuasa_termohon","Surat Kuasa",1)]),S("Hasil Penyelesaian Sengketa (Halaman 2)",[T("pspp22_hasil","Hasil Mediasi",1)]),S("Penandatangan",[T("pspp22_permasalahan_1","Pemohon",1),T("pspp22_tanggapan_1","Termohon",1),T("pspp22_permasalahan_2","Ketua/Anggota",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp22_permasalahan_3","Permasalahan 3",1),T("pspp22_permasalahan_4","Permasalahan 4",1),T("pspp22_permasalahan_5","Permasalahan 5",1),T("pspp22_tanggapan_2","Tanggapan Termohon 2",1),T("pspp22_tanggapan_3","Tanggapan Termohon 3",1),T("pspp22_tanggapan_4","Tanggapan Termohon 4",1),T("pspp22_tanggapan_5","Tanggapan Termohon 5",1),T("pspp22_bukti_1","Bukti 1",1),T("pspp22_bukti_2","Bukti 2",1),T("pspp22_bukti_3","Bukti 3",1),T("pspp22_bukti_4","Bukti 4",1),T("pspp22_bukti_5","Bukti 5",1),T("pspp22_putusan_pengawas","Putusan Pengawas Pemilu",1),T("pspp22_putusan_1","Putusan Pengawas Pemilu 1",1),T("pspp22_disepakati_1","Hal yang Disepakati 1",1),T("pspp22_putusan_2","Putusan Pengawas Pemilu 2",1),T("pspp22_disepakati_2","Hal yang Disepakati 2",1),T("pspp22_putusan_3","Putusan Pengawas Pemilu 3",1),T("pspp22_disepakati_3","Hal yang Disepakati 3",1),T("pspp22_putusan_4","Putusan Pengawas Pemilu 4",1),T("pspp22_disepakati_4","Hal yang Disepakati 4",1),T("pspp22_putusan_5","Putusan Pengawas Pemilu 5",1),T("pspp22_disepakati_5","Hal yang Disepakati 5",1),T("pspp22_auto_1","(",1),T("pspp22_auto_2","( ) (",1)])],
PSPP23: [S("Petikan Putusan & Pemohon",[T("pspp23_auto_4","Nomor Register",1),T("pspp23_auto_1","Instansi Bawaslu",1),T("pspp23_auto_2","Nama Pemohon",1),T("pspp23_auto_3","Pekerjaan",1),T("pspp23_auto_5","Kewarganegaraan",1),T("pspp23_auto_6","Alamat",1),T("pspp23_auto_7","Termohon (KPU)",1),T("pspp23_auto_8","Nomor SK/BA",1),T("pspp23_auto_9","Tentang",1),T("pspp23_auto_10","Tanggal SK/BA",1)]),S("Amar Petikan Putusan",[T("pspp23_auto_11","Isi Perintah (Jika Dikabulkan)",2),T("pspp23_auto_12","Pilihan Amar",1)]),S("Rapat Pleno & Majelis Adjudikasi",[T("pspp23_auto_13","Hari Pleno",1),T("pspp23_auto_14","Tanggal Pleno",1),T("pspp23_auto_15","Bulan Pleno",1),T("pspp23_auto_18","Tahun Pleno",1),T("pspp23_auto_16","Anggota Majelis 1",1),T("pspp23_auto_17","Ketua Majelis",1),T("pspp23_auto_20","Anggota Majelis 2",1),T("pspp23_auto_19","Sekretaris",1),T("pspp23_auto_21","NIP Sekretaris",1)]),S("Isian Tambahan (Sinkron Sheet)",[T("pspp23_auto_22","Tanggal….bulan",1),T("pspp23_auto_23","Tahun",1),T("pspp23_auto_24","Hari… Tanggal….bulan Tahun ******) oleh 1",2),T("pspp23_auto_25","2",1),T("pspp23_auto_26","3",1),T("pspp23_auto_27","Provinsi",1),T("pspp23_auto_28","Kabupaten",1),T("pspp23_auto_29","Kabupaten",1),T("pspp23_auto_30","Provinsi",1),T("pspp23_auto_31","Kabupaten…./Kota",1),T("pspp23_auto_32","Tanggal….bulan",1),T("pspp23_auto_33","Tahun",1),T("pspp23_auto_34","Tahun ****) yang Dihadiri oleh 1",2),T("pspp23_auto_35","2",1),T("pspp23_auto_36","3",1),T("pspp23_auto_37","Tanggal….bulan",1),T("pspp23_auto_38","Tahun",1),T("pspp23_auto_39","Hari… Tanggal….bulan Tahun ******) oleh 1",2),T("pspp23_auto_40","2",1),T("pspp23_auto_41","3",1),T("pspp23_auto_42","Provinsi",1),T("pspp23_auto_43","Kabupaten",1),T("pspp23_auto_44","Kabupaten",1),T("pspp23_auto_45","/ Bawaslu Kabupaten /Kota *) dan",2)])],
            };
            return schemas[modelCode] || null;
        }

        function renderLaporanStructuredFormPspp(host, modelCode) {
            modelCode = String(modelCode || '').trim().toUpperCase();
            const container = document.getElementById('directDocumentWorkspaceContainer');
            if (!container) {
                host.innerHTML = '';
                return;
            }

            if (PSPP_EDITOR_FORMS.includes(modelCode)) {
                pasangDengarPsppEditor();
                const form = String(modelCode).toLowerCase();
                const src = '/sentra/pspp-editor.html?form=' + encodeURIComponent(form);
                const existing = host.querySelector('iframe#psppEditorFrame');
                if (!existing || existing.getAttribute('src') !== src) {
                    host.innerHTML = '<iframe id="psppEditorFrame" title="Editor PSPP" src="' + src + '" style="display:block;width:100%;min-height:1100px;border:0;background:#fff;"></iframe>';
                }
                return;
            }
            const override = getPsppInputOverride(modelCode);
            if (override) {
                host.innerHTML = override.map((section) => `<section class="sentra-form-section">
                        <h4 class="sentra-form-section-title">${window.escapeHtmlText(section.title)}</h4>
                        <div class="sentra-form-grid">
                            ${section.fields.map(window.renderLaporanFormField).join('')}
                        </div>
                    </section>`).join('');
                host.querySelectorAll('[data-form-field]').forEach((input) => {
                    const key = input.getAttribute('data-form-field');
                    input.value = window.ambilNilaiFieldLembar(key);
                });
                return;
            }

            // Urutan elemen mengikuti pratinjau kanan.
            const orderMap = new Map();
            let order = 0;
            container.querySelectorAll('*').forEach((el) => orderMap.set(el, order++));

            // Tabel tetap dirender sebagai tabel seperti formulir B.1. Field di
            // dalamnya tidak boleh muncul lagi sebagai input datar.
            const tableFields = new Set();
            const tableSections = [];
            container.querySelectorAll('table').forEach((t) => {
                if (!t.querySelector('[data-field]')) return;
                const html = window.renderTableKiriHtml(t);
                if (!html) return;
                t.querySelectorAll('[data-field]').forEach((el) => {
                    const k = el.getAttribute('data-field');
                    if (k) tableFields.add(k);
                });
                tableSections.push({
                    jenis: 'tabel',
                    order: orderMap.get(t) ?? 0,
                    title: window.cariJudulBagianPspp(t) || window.judulTabelFallback(t),
                    html,
                });
            });

            // Semua isian non-tabel menjadi satu kolom label + input, persis
            // seperti susunan section/grid pada formulir penanganan pelanggaran.
            const sudah = new Set();
            const fieldSections = [];
            container.querySelectorAll('[data-field]').forEach((el) => {
                const key = el.getAttribute('data-field');
                if (!key || sudah.has(key) || tableFields.has(key)) return;
                sudah.add(key);

                const label = window.cariLabelFieldPspp(el) || window.labelDariKunciFieldPspp(key) || key;
                const ph = el.getAttribute('data-placeholder') || '';
                // Daftar bernomor (permasalahan, tanggapan, bukti, hal yang
                // disepakati) bisa berisi kalimat panjang; tampilkan sebagai
                // textarea agar petugas tidak mengetik di kolom satu baris.
                const multiline = el.getAttribute('data-input') === 'textarea';
                fieldSections.push({
                    jenis: 'field',
                    order: orderMap.get(el) ?? 0,
                    title: window.cariJudulBagianPspp(el) || 'Isian Blangko',
                    fields: [{
                        key,
                        label,
                        type: multiline ? 'textarea' : 'text',
                        rows: multiline ? 3 : undefined,
                        span: multiline || label.length > 28 ? 2 : 1,
                        placeholder: ph && !/^[.\s…]+$/.test(ph) ? ph : '',
                    }],
                });
            });

            const semua = [...fieldSections, ...tableSections].sort((a, b) => a.order - b.order);

            // Satukan bagian field yang bersebelahan dan berjudul sama.
            const bagian = [];
            semua.forEach((item) => {
                const prev = bagian[bagian.length - 1];
                if (item.jenis === 'field' && prev && prev.jenis === 'field' && prev.title === item.title) {
                    prev.fields.push(...item.fields);
                } else {
                    bagian.push(item);
                }
            });

            if (!bagian.length) {
                host.innerHTML = `
                    <div class="sentra-form-empty">
                        <i class="fa-solid fa-circle-info"></i>
                        <p>Blangko ini tidak memiliki isian yang bisa dipetakan. Silakan isi langsung pada pratinjau.</p>
                    </div>`;
                return;
            }

            host.innerHTML = bagian.map((item) => {
                if (item.jenis === 'field') {
                    return `<section class="sentra-form-section">
                        <h4 class="sentra-form-section-title">${window.escapeHtmlText(item.title)}</h4>
                        <div class="sentra-form-grid">
                            ${item.fields.map(window.renderLaporanFormField).join('')}
                        </div>
                    </section>`;
                }
                return `<section class="sentra-form-section sentra-table-section">
                    <h4 class="sentra-form-section-title">${window.escapeHtmlText(item.title)}</h4>
                    ${item.html}
                </section>`;
            }).join('');

            host.querySelectorAll('[data-form-field]').forEach((input) => {
                const key = input.getAttribute('data-form-field');
                input.value = window.ambilNilaiFieldLembar(key);
            });
        }

export {
  psppEditorState, psppEditorPaths, pathEditorDariInput,
  sheetKeyUntukPath, simpanPsppEditorKeLembar,
  psppEditorListenerPasang, cariSheetKeyDariLabelEditor,
  pasangDengarPsppEditor, getPsppInputOverride,
  renderLaporanStructuredFormPspp,
};
