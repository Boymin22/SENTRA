"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/lib/core/legacy-monolith.js
  var legacy_monolith_exports = {};
  __export(legacy_monolith_exports, {
    PSPP_SHARED_CSS: () => PSPP_SHARED_CSS,
    PSPP_TEMPLATES: () => PSPP_TEMPLATES,
    __PSPP__: () => __PSPP__,
    applyQuickPrintOverrides: () => applyQuickPrintOverrides,
    cetakPrinterTerpilih: () => cetakPrinterTerpilih,
    closeLogoutModal: () => closeLogoutModal,
    confirmLogout: () => confirmLogout,
    downloadAllPrintRecordsAsPDF: () => downloadAllPrintRecordsAsPDF,
    downloadArchiveRecordAsPDF: () => downloadArchiveRecordAsPDF,
    downloadArchiveRecordsAsPDF: () => downloadArchiveRecordsAsPDF,
    downloadCheckedPrintRecordsAsPDF: () => downloadCheckedPrintRecordsAsPDF,
    downloadCurrentWorkspaceSheetAsPDF: () => downloadCurrentWorkspaceSheetAsPDF,
    downloadFilteredPrintRecordsAsPDF: () => downloadFilteredPrintRecordsAsPDF,
    downloadPersonRecordsAsPDF: () => downloadPersonRecordsAsPDF,
    downloadPsppDocumentAsPDF: () => downloadPsppDocumentAsPDF,
    downloadSelectedDocumentAsPDF: () => downloadSelectedDocumentAsPDF,
    escapeHtmlText: () => escapeHtmlText,
    getAllModelsByCategory: () => getAllModelsByCategory,
    getCategoryForModel: () => getCategoryForModel,
    getModelLabelByCode: () => getModelLabelByCode,
    getPrintCategoryRecords: () => getPrintCategoryRecords,
    getPrintRecordsSesuaiPencarian: () => getPrintRecordsSesuaiPencarian,
    getPsppTemplate: () => getPsppTemplate,
    handleAddStaffSigner: () => handleAddStaffSigner,
    handleLogin: () => handleLogin,
    handleSettingsFormSelectionChange: () => handleSettingsFormSelectionChange,
    isPsppModel: () => isPsppModel,
    isiFormIdentitasLogin: () => isiFormIdentitasLogin,
    jadikanNamaBerkasAman: () => jadikanNamaBerkasAman,
    labelTautan: () => labelTautan,
    muatDaftarPegawai: () => muatDaftarPegawai,
    muatPengaturanStempel: () => muatPengaturanStempel,
    normalkanTautan: () => normalkanTautan,
    openLogoutModal: () => openLogoutModal,
    openPrintCategory: () => openPrintCategory,
    openPrintForRecord: () => openPrintForRecord,
    perbaruiPilihanBerkas: () => perbaruiPilihanBerkas,
    populateAllStaffSignerDropdowns: () => populateAllStaffSignerDropdowns,
    populateSettingsFormDropdown: () => populateSettingsFormDropdown,
    removeStaffSigner: () => removeStaffSigner,
    renderLoginIdentity: () => renderLoginIdentity,
    renderPrintPersonTable: () => renderPrintPersonTable,
    renderSelectedPrintDocument: () => renderSelectedPrintDocument,
    renderStaffSignersSettingsList: () => renderStaffSignersSettingsList,
    saveCredentialsSettings: () => saveCredentialsSettings,
    saveDirectWorkspaceSheetToArchive: () => saveDirectWorkspaceSheetToArchive,
    saveLoginIdentitySettings: () => saveLoginIdentitySettings,
    saveLoginTextSettings: () => saveLoginTextSettings,
    selectPrintRecordForPerson: () => selectPrintRecordForPerson,
    setColorTheme: () => setColorTheme,
    setPrintModelTab: () => setPrintModelTab,
    setTombolUnduhMassalSibuk: () => setTombolUnduhMassalSibuk,
    simpanHalamanSebagaiPdf: () => simpanHalamanSebagaiPdf,
    susunHalamanPdf: () => susunHalamanPdf,
    susunHalamanPdfF4: () => susunHalamanPdfF4,
    susunHalamanPdfPspp: () => susunHalamanPdfPspp,
    switchMenu: () => switchMenu,
    switchSettingsFormCategory: () => switchSettingsFormCategory,
    togglePasswordVisibility: () => togglePasswordVisibility,
    togglePilihSemuaBerkas: () => togglePilihSemuaBerkas,
    togglePrintPerson: () => togglePrintPerson,
    triggerHtml2PdfDownload: () => triggerHtml2PdfDownload
  });

  // src/lib/core/utils.js
  function esc(str) {
    return String(str == null ? "" : str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function v(val, fallback) {
    const s = (val == null ? "" : String(val)).trim();
    if (!s) return esc(fallback);
    return `<span class="hl">${esc(s)}</span>`;
  }
  function showToast(msg) {
    const toast = document.getElementById("toastNotification");
    document.getElementById("toastMessageText").innerText = msg;
    toast.classList.remove("hidden");
    clearTimeout(window._t);
    window._t = setTimeout(() => toast.classList.add("hidden"), 3500);
  }

  // src/lib/core/state.js
  var state_exports = {};
  __export(state_exports, {
    BUILTIN_MODELS: () => BUILTIN_MODELS,
    FORM_FLOW_ORDER: () => FORM_FLOW_ORDER,
    GRUP_DARI_FIELD: () => GRUP_DARI_FIELD,
    GRUP_KEMBAR: () => GRUP_KEMBAR,
    GRUP_NAMA: () => GRUP_NAMA,
    KELAS_TOMBOL_HAPUS_BARIS: () => KELAS_TOMBOL_HAPUS_BARIS,
    KEMBAR_DARI_FIELD: () => KEMBAR_DARI_FIELD,
    LABEL_FIELD_WAJIB_LAPORAN: () => LABEL_FIELD_WAJIB_LAPORAN,
    WADAH_DARI_GRUP: () => WADAH_DARI_GRUP,
    appState: () => appState,
    dstAutoState: () => dstAutoState,
    setUnduhanMassalAktif: () => setUnduhanMassalAktif,
    tabelAutoState: () => tabelAutoState,
    unduhanMassalAktif: () => unduhanMassalAktif
  });
  var BUILTIN_MODELS = [
    { code: "B1", category: "pelanggaran", label: "Formulir Model B.1 \u2014 Formulir Laporan", builtin: true },
    { code: "B3", category: "pelanggaran", label: "Formulir Model B.3 \u2014 Tanda Bukti Penyampaian Laporan", builtin: true },
    { code: "B3_1", category: "pelanggaran", label: "Formulir Model B.3.1 \u2014 Tanda Bukti Perbaikan Laporan", builtin: true },
    { code: "B4", category: "pelanggaran", label: "Formulir Model B.4 \u2014 Pencabutan Laporan", builtin: true },
    // Blangko resmi PSPP (dari berkas Bawaslu) — markup & CSS asli
    // dipertahankan, lihat src/lib/pspp/pspp-templates.ts
    // Seluruh menu Penyelesaian Sengketa memakai blangko resmi PSPP.
    // PSPP 8, 9 belum tersedia sebagai HTML.
    { code: "PSPP1", category: "sengketa", label: "Formulir PSPP 1 \u2014 Permohonan Penyelesaian Sengketa Proses Pemilu", builtin: true },
    { code: "PSPP2", category: "sengketa", label: "Formulir PSPP 2 \u2014 Surat Kuasa Khusus", builtin: true },
    { code: "PSPP3", category: "sengketa", label: "Formulir PSPP 3 \u2014 Tanda Terima Dokumen", builtin: true },
    { code: "PSPP4", category: "sengketa", label: "Formulir PSPP 4 \u2014 Berita Acara Verifikasi Permohonan Penyelesaian Sengketa Proses Pemilu", builtin: true },
    { code: "PSPP5", category: "sengketa", label: "Formulir PSPP 5 \u2014 Berita Acara Verifikasi Hasil Perbaikan Permohonan Penyelesaian Sengketa Proses Pemilu", builtin: true },
    { code: "PSPP6", category: "sengketa", label: "Formulir PSPP 6 \u2014 Pemberitahuan Registrasi Permohonan Penyelesaian Sengketa Proses Pemilu", builtin: true },
    { code: "PSPP7", category: "sengketa", label: "Formulir PSPP 7 \u2014 Pemberitahuan Permohonan Tidak Dapat Diterima", builtin: true },
    { code: "PSPP10", category: "sengketa", label: "Formulir PSPP 10 \u2014 Daftar Alat Bukti Pemohon/Termohon/Pihak Terkait", builtin: true },
    { code: "PSPP11", category: "sengketa", label: "Formulir PSPP 11 \u2014 Putusan Gugur Permohonan Pihak Terkait", builtin: true },
    { code: "PSPP12", category: "sengketa", label: "Formulir PSPP 12 \u2014 Pemberitahuan Status Permohonan Pihak Terkait", builtin: true },
    { code: "PSPP13", category: "sengketa", label: "Formulir PSPP 13 \u2014 Panggilan Mediasi/Adjudikasi", builtin: true },
    { code: "PSPP14", category: "sengketa", label: "Formulir PSPP 14 \u2014 Jadwal Pelaksanaan Penyelesaian Sengketa Proses Pemilu", builtin: true },
    { code: "PSPP15", category: "sengketa", label: "Formulir PSPP 15 \u2014 Berita Acara Keterangan Ahli di Bawah Sumpah/Janji", builtin: true },
    { code: "PSPP16", category: "sengketa", label: "Formulir PSPP 16 \u2014 Berita Acara Keterangan Saksi di Bawah Sumpah/Janji", builtin: true },
    { code: "PSPP17", category: "sengketa", label: "Formulir PSPP 17 \u2014 Berita Acara Mediasi", builtin: true },
    { code: "PSPP18", category: "sengketa", label: "Formulir PSPP 18 \u2014 Berita Acara Adjudikasi", builtin: true },
    { code: "PSPP19", category: "sengketa", label: "Formulir PSPP 19 \u2014 Putusan Terjadinya Kesepakatan Penyelesaian Sengketa", builtin: true },
    { code: "PSPP20", category: "sengketa", label: "Formulir PSPP 20 \u2014 Putusan Gugur Penyelesaian Sengketa Proses Pemilu", builtin: true },
    { code: "PSPP21", category: "sengketa", label: "Formulir PSPP 21 \u2014 Putusan Penyelesaian Sengketa Proses Pemilu", builtin: true },
    { code: "PSPP22", category: "sengketa", label: "Formulir PSPP 22 \u2014 Formulir Penyelesaian Sengketa Antarpeserta Pemilu", builtin: true },
    { code: "PSPP23", category: "sengketa", label: "Formulir PSPP 23 \u2014 Petikan Putusan", builtin: true },
    { code: "PSPP24", category: "sengketa", label: "Formulir PSPP 24 \u2014 Buku Penerimaan Permohonan", builtin: true },
    { code: "PSPP25", category: "sengketa", label: "Formulir PSPP 25 \u2014 Buku Register Permohonan Penyelesaian Sengketa", builtin: true },
    { code: "PSPP26", category: "sengketa", label: "Formulir PSPP 26 \u2014 Tanda Terima Salinan Putusan", builtin: true },
    { code: "PSPP27", category: "sengketa", label: "Formulir PSPP 27 \u2014 Buku Pencatatan Penyelesaian Sengketa Antarpeserta Pemilu", builtin: true }
  ];
  var appState = {
    colorTheme: "light",
    currentMenu: "dashboard",
    activeLaporanCategory: "pelanggaran",
    activeFormModel: "B1",
    activePrintCategory: "pelanggaran",
    activePrintModel: "B1",
    activeArchiveTab: "pelanggaran",
    archiveSubFilter: "ALL",
    // Orang (pelapor/pemohon) yang daftar formulirnya sedang dibuka
    expandedArchivePersons: {},
    // Orang yang daftar berkasnya dibuka di menu Cetak Laporan
    // (untuk memilih berkas mana yang diunduh).
    expandedPrintPersons: {},
    // Berkas yang dicentang untuk diunduh. Disimpan di state supaya
    // centang tidak hilang saat tabel digambar ulang (mis. setelah
    // menekan "Muat" atau memakai kotak pencarian).
    checkedPrintRecords: {},
    settingsActiveCategory: "pelanggaran",
    selectedPrintRecordId: "rec_b1_default",
    stampMode: "box",
    customStampDataUrl: null,
    evidenceImages: [],
    evidenceVideoDriveLink: "https://drive.google.com/drive/folders/1BawasluPasuruanBuktiVideo",
    staffSigners: [],
    deletedStaffNames: [],
    replacedForms: {},
    customTemplates: [],
    credentials: {
      username: "",
      password: ""
    },
    loginContent: {
      heading: "Pelayanan Administrasi Penanganan Pelanggaran dan Penyelesaian Sengketa Pemilu",
      desc: "Portal internal petugas Bawaslu Kota Pasuruan untuk pencatatan laporan, pembuatan tanda bukti penyampaian maupun perbaikan laporan (Model B.1, B.3, B.3.1, B.4), registrasi sengketa, serta pengelolaan arsip dokumen secara terstruktur."
    },
    // Foto pimpinan pada halaman login dan pengaturannya dihapus.
    // Identitas resmi lembaga (Instagram, YouTube, website) yang
    // tampil di bagian bawah halaman login.
    loginIdentity: {
      instagram: "",
      youtube: "",
      website: ""
    },
    archives: [
      {
        id: "rec_b1_default",
        category: "pelanggaran",
        model: "B1",
        modelLabel: "Formulir Model B.1 (Laporan)",
        nomor: "001/LP/PL/Kota-Pasuruan/16.05/XI/2026",
        pelapor: "Budi Santoso, S.Sos.",
        tanggal: "Senin, 2 November 2026",
        penerima: "",
        data: null
      },
      {
        id: "rec_b3_default",
        category: "pelanggaran",
        model: "B3",
        modelLabel: "Formulir Model B.3 (Bukti Penyampaian)",
        nomor: "001/TBPL/PL/Kota-Pasuruan/16.05/XI/2026",
        pelapor: "Budi Santoso, S.Sos.",
        tanggal: "Senin, 2 November 2026",
        penerima: "",
        data: null
      },
      {
        id: "rec_b31_default",
        category: "pelanggaran",
        model: "B3_1",
        modelLabel: "Formulir Model B.3.1 (Perbaikan)",
        nomor: "001/TBPL-P/PL/Kota-Pasuruan/16.05/XI/2026",
        pelapor: "Budi Santoso, S.Sos.",
        tanggal: "Senin, 2 November 2026",
        penerima: "",
        data: null
      },
      {
        id: "rec_b4_default",
        category: "pelanggaran",
        model: "B4",
        modelLabel: "Formulir Model B.4 (Pencabutan)",
        nomor: "001/TBPL/PL/Kota-Pasuruan/16.05/XI/2026",
        pelapor: "Budi Santoso, S.Sos.",
        tanggal: "Pasuruan, 2 November 2026",
        penerima: "-",
        data: null
      }
    ]
  };
  window.appState = appState;
  var dstAutoState = /* @__PURE__ */ new WeakMap();
  var tabelAutoState = /* @__PURE__ */ new WeakMap();
  var KELAS_TOMBOL_HAPUS_BARIS = "hapus-baris-tabel";
  var GRUP_NAMA = {
    pelapor: [
      // Blangko F4 (penanganan pelanggaran)
      "pelapor_nama",
      "pelapor_ttd",
      "pelapor",
      // PSPP 1: identitas pemohon (1.a Nama)
      "pspp1_id_1",
      // PSPP 2: pemberi kuasa pertama (pemohon). Pemberi kuasa kedua
      // (pspp2_val_6) sengaja tidak digabung: orangnya bisa berbeda.
      "pspp2_val_1",
      // PSPP 3: atas nama + yang menyerahkan dokumen
      "pspp3_identitas",
      "pspp3_penyerah",
      // PSPP 17 & 18: pemohon pada berita acara
      "pemohon_mediasi_a",
      // PSPP 19 & 21: "1. a. Nama" pada putusan
      "pspp19_h1_label0",
      "pspp21_h1_label0"
    ],
    penerima: ["penerima"]
  };
  var GRUP_DARI_FIELD = /* @__PURE__ */ new Map();
  Object.entries(GRUP_NAMA).forEach(([grup, daftar]) => {
    daftar.forEach((field) => GRUP_DARI_FIELD.set(field, grup));
  });
  var GRUP_KEMBAR = [
    ["pspp4_provinsi", "pspp4_provinsi_2"],
    ["pspp4_kabupaten", "pspp4_kabupaten_2"]
  ];
  var KEMBAR_DARI_FIELD = /* @__PURE__ */ new Map();
  GRUP_KEMBAR.forEach((daftar) => {
    daftar.forEach((field) => {
      KEMBAR_DARI_FIELD.set(field, daftar.filter((f) => f !== field));
    });
  });
  var WADAH_DARI_GRUP = { pelapor: "wadah_pelapor", penerima: "wadah_penerima" };
  var LABEL_FIELD_WAJIB_LAPORAN = {
    nomor: "Nomor Formulir / Surat",
    pelapor: "Nama Pelapor / Pemohon"
  };
  var FORM_FLOW_ORDER = ["B1", "B3", "B3_1", "B4"];
  var unduhanMassalAktif = false;
  function setUnduhanMassalAktif(nilai) {
    unduhanMassalAktif = Boolean(nilai);
  }

  // src/lib/core/pspp-data.js
  var pspp_data_exports = {};
  __export(pspp_data_exports, {
    PSPP_EDITOR_FORMS: () => PSPP_EDITOR_FORMS,
    PSPP_SHEET_KEYS: () => PSPP_SHEET_KEYS,
    PSPP_SHEET_KEY_MAP: () => PSPP_SHEET_KEY_MAP,
    PSPP_SHEET_LABELS: () => PSPP_SHEET_LABELS
  });
  var PSPP_EDITOR_FORMS = ["PSPP2", "PSPP3", "PSPP4", "PSPP5", "PSPP6", "PSPP7", "PSPP10", "PSPP11", "PSPP12", "PSPP13", "PSPP14", "PSPP15", "PSPP16", "PSPP17", "PSPP18", "PSPP19", "PSPP20", "PSPP21", "PSPP22", "PSPP23"];
  var PSPP_SHEET_KEYS = { "PSPP2": ["pspp2_nomor", "pspp2_val_1", "pspp2_jabatan", "pspp2_val_2", "pspp2_val_3", "pspp2_val_4", "pspp2_val_5", "pspp2_val_6", "pspp2_jabatan_2", "pspp2_val_7", "pspp2_val_8", "pspp2_val_9", "pspp2_val_10", "pspp2_penerima_kuasa", "pspp2_penerima_kuasa_2", "pspp2_penerima_kuasa_3", "pspp2_alamat_kantor", "pspp2_kota_tanggal"], "PSPP3": ["pspp3_nomor", "pspp3_hari", "pspp3_tanggal", "pspp3_bulan", "pspp3_tahun", "pspp3_pukul", "pspp3_identitas", "pspp3_penyerah", "pspp3_sel_1", "pspp3_sel_2", "pspp3_sel_3", "pspp3_sel_4", "pspp3_sel_5", "pspp3_sel_6", "pspp3_sel_7", "pspp3_sel_8", "pspp3_sel_9", "pspp3_sel_10", "pspp3_sel_11", "pspp3_sel_12", "pspp3_sel_13", "pspp3_sel_14", "pspp3_sel_15", "pspp3_sel_16", "pspp3_sel_17", "pspp3_sel_18", "pspp3_sel_19", "pspp3_sel_20", "pspp3_sel_21", "pspp3_sel_22", "pspp3_sel_23", "pspp3_sel_24", "pspp3_sel_25", "pspp3_sel_26", "pspp3_sel_27", "pspp3_sel_28", "pspp3_sel_29", "pspp3_sel_30", "pspp3_sel_31", "pspp3_sel_32"], "PSPP4": ["pspp4_hari", "pspp4_tanggal", "pspp4_bulan", "pspp4_tahun", "pspp4_pukul", "pspp4_provinsi", "pspp4_kabupaten", "pspp4_nomor_terima", "pspp4_sel_1", "pspp4_sel_2", "pspp4_sel_3", "pspp4_sel_4", "pspp4_sel_5", "pspp4_sel_6", "pspp4_sel_7", "pspp4_sel_8", "pspp4_sel_9", "pspp4_sel_10", "pspp4_sel_11", "pspp4_sel_12", "pspp4_sel_13", "pspp4_sel_14", "pspp4_sel_15", "pspp4_sel_16", "pspp4_sel_17", "pspp4_sel_18", "pspp4_sel_19", "pspp4_sel_20", "pspp4_perbaikan", "pspp4_tanggal_penyerahan", "pspp4_provinsi_2", "pspp4_kabupaten_2"], "PSPP5": ["pspp5_hari", "pspp5_tanggal", "pspp5_bulan", "pspp5_tahun", "pspp5_pukul", "pspp5_provinsi", "pspp5_kabupaten", "pspp5_nomor_terima", "pspp5_sel_1", "pspp5_sel_2", "pspp5_sel_3", "pspp5_sel_4", "pspp5_sel_5", "pspp5_sel_6", "pspp5_sel_7", "pspp5_sel_8", "pspp5_sel_9", "pspp5_sel_10", "pspp5_sel_11", "pspp5_sel_12", "pspp5_sel_13", "pspp5_sel_14", "pspp5_sel_15", "pspp5_sel_16", "pspp5_sel_17", "pspp5_sel_18", "pspp5_sel_19", "pspp5_sel_20", "pspp5_catatan"], "PSPP6": ["pspp6_auto_1", "pspp6_auto_2", "pspp6_auto_3", "pspp6_auto_4", "pspp6_kolom_1", "pspp6_kolom_2", "pspp6_kolom_3", "pspp6_kolom_4", "pspp6_kolom_5", "pspp6_kolom_6", "pspp6_kolom_7", "pspp6_kolom_8", "pspp6_kolom_9", "pspp6_kolom_10", "pspp6_auto_5", "pspp6_auto_6", "pspp6_auto_7", "pspp6_auto_8", "pspp6_auto_9"], "PSPP7": ["pspp7_auto_1", "pspp7_auto_2", "pspp7_auto_3", "pspp7_auto_4", "pspp7_kolom_1", "pspp7_kolom_2", "pspp7_kolom_3", "pspp7_kolom_4", "pspp7_kolom_5", "pspp7_kolom_6", "pspp7_kolom_7", "pspp7_kolom_8", "pspp7_kolom_9", "pspp7_kolom_10", "pspp7_auto_5"], "PSPP10": ["pspp10_auto_1", "pspp10_auto_2", "pspp10_r1_no", "pspp10_r1_nama_bukti", "pspp10_r1_keterangan", "pspp10_r2_no", "pspp10_r2_nama_bukti", "pspp10_r2_keterangan", "pspp10_r3_no", "pspp10_r3_nama_bukti", "pspp10_r3_keterangan", "pspp10_r4_no", "pspp10_r4_nama_bukti", "pspp10_r4_keterangan", "pspp10_r5_no", "pspp10_r5_nama_bukti", "pspp10_r5_keterangan", "pspp10_auto_3"], "PSPP11": ["pspp11_auto_1", "pspp11_auto_2", "pspp11_auto_3", "pspp11_kolom_1", "pspp11_kolom_2", "pspp11_kolom_3", "pspp11_kolom_4", "pspp11_kolom_5", "pspp11_kolom_6", "pspp11_kolom_7", "pspp11_kolom_8", "pspp11_kolom_9", "pspp11_auto_4", "pspp11_auto_5", "pspp11_auto_6", "pspp11_auto_7", "pspp11_auto_8", "pspp11_auto_9", "pspp11_auto_10", "pspp11_auto_11", "pspp11_auto_12", "pspp11_auto_13", "pspp11_auto_14", "pspp11_auto_15", "pspp11_auto_16", "pspp11_auto_17", "pspp11_auto_18", "pspp11_auto_19", "pspp11_auto_20", "pspp11_auto_21", "pspp11_auto_22", "pspp11_auto_23", "pspp11_auto_24", "pspp11_auto_25", "pspp11_auto_26", "pspp11_auto_27", "pspp11_auto_28", "pspp11_auto_29", "pspp11_auto_30", "pspp11_auto_31", "pspp11_auto_32", "pspp11_auto_33", "pspp11_auto_34", "pspp11_auto_35", "pspp11_auto_36", "pspp11_auto_37", "pspp11_auto_38", "pspp11_auto_39", "pspp11_auto_40", "pspp11_auto_41", "pspp11_auto_42", "pspp11_auto_43", "pspp11_auto_44", "pspp11_auto_45", "pspp11_auto_46", "pspp11_auto_47", "pspp11_auto_48", "pspp11_auto_49", "pspp11_auto_50", "pspp11_auto_51", "pspp11_auto_52"], "PSPP12": ["pspp12_auto_1", "pspp12_auto_2", "pspp12_auto_3", "pspp12_auto_4", "pspp12_auto_5", "pspp12_auto_6", "pspp12_kolom_1", "pspp12_kolom_2", "pspp12_kolom_3", "pspp12_kolom_4", "pspp12_kolom_5", "pspp12_kolom_6", "pspp12_kolom_7", "pspp12_kolom_8", "pspp12_kolom_9", "pspp12_kolom_10", "pspp12_auto_7"], "PSPP13": ["pspp13_kolom_1", "pspp13_kolom_2", "pspp13_auto_1", "pspp13_auto_2", "pspp13_auto_3", "pspp13_auto_4", "pspp13_auto_5", "pspp13_auto_6"], "PSPP14": ["pspp14_auto_1", "pspp14_r1_hari_tanggal", "pspp14_r1_jam", "pspp14_r1_pimpinan", "pspp14_r1_agenda", "pspp14_r1_tempat", "pspp14_r2_hari_tanggal", "pspp14_r2_jam", "pspp14_r2_pimpinan", "pspp14_r2_agenda", "pspp14_r2_tempat", "pspp14_r3_hari_tanggal", "pspp14_r3_jam", "pspp14_r3_pimpinan", "pspp14_r3_agenda", "pspp14_r3_tempat"], "PSPP15": ["pspp15_auto_1", "pspp15_auto_2", "pspp15_auto_3", "pspp15_auto_4", "pspp15_auto_5", "pspp15_auto_6", "pspp15_auto_7", "pspp15_auto_8"], "PSPP16": ["pspp16_auto_1", "pspp16_auto_2", "pspp16_auto_3", "pspp16_auto_4", "pspp16_auto_5", "pspp16_auto_6", "pspp16_auto_7", "pspp16_auto_8"], "PSPP17": ["pspp17_auto_1", "pspp17_kolom_1", "pspp17_auto_2", "pspp17_auto_3", "pspp17_auto_4", "pspp17_auto_5", "pspp17_kolom_2", "pspp17_kolom_3", "pspp17_kolom_4", "pspp17_auto_6", "pspp17_auto_7", "pspp17_auto_8", "pspp17_auto_9"], "PSPP18": ["pspp18_auto_1", "pspp18_kolom_1", "pspp18_auto_2", "pspp18_kolom_2", "pspp18_kolom_3", "pspp18_kolom_4"], "PSPP19": ["pspp19_auto_1", "pspp19_auto_2", "pspp19_auto_3", "pspp19_auto_4", "pspp19_auto_5", "pspp19_auto_6", "pspp19_auto_7", "pspp19_auto_8", "pspp19_auto_9", "pspp19_auto_10", "pspp19_auto_11", "pspp19_auto_12", "pspp19_auto_13", "pspp19_auto_14", "pspp19_auto_15", "pspp19_auto_16", "pspp19_auto_17", "pspp19_auto_18", "pspp19_auto_19", "pspp19_auto_20", "pspp19_auto_21", "pspp19_auto_22", "pspp19_auto_23", "pspp19_auto_24", "pspp19_auto_25", "pspp19_auto_26", "pspp19_auto_27", "pspp19_auto_28", "pspp19_auto_29", "pspp19_auto_30", "pspp19_auto_31", "pspp19_auto_32", "pspp19_auto_33", "pspp19_auto_34", "pspp19_auto_35", "pspp19_auto_36", "pspp19_auto_37", "pspp19_auto_38", "pspp19_auto_39", "pspp19_auto_40", "pspp19_auto_41", "pspp19_auto_42", "pspp19_auto_43", "pspp19_auto_44", "pspp19_auto_45", "pspp19_auto_46", "pspp19_auto_47", "pspp19_auto_48", "pspp19_auto_49", "pspp19_auto_50", "pspp19_auto_51", "pspp19_auto_52", "pspp19_auto_53", "pspp19_auto_54", "pspp19_auto_55", "pspp19_auto_56", "pspp19_auto_57", "pspp19_auto_58", "pspp19_auto_59", "pspp19_auto_60", "pspp19_auto_61", "pspp19_auto_62", "pspp19_auto_63", "pspp19_auto_64", "pspp19_auto_65", "pspp19_auto_66"], "PSPP20": ["pspp20_kolom_1", "pspp20_kolom_2", "pspp20_kolom_3", "pspp20_kolom_4", "pspp20_kolom_5", "pspp20_kolom_6", "pspp20_kolom_7", "pspp20_kolom_8", "pspp20_auto_1"], "PSPP21": ["pspp21_auto_1", "pspp21_auto_2", "pspp21_auto_3", "pspp21_auto_4", "pspp21_auto_5", "pspp21_auto_6", "pspp21_auto_7", "pspp21_auto_8", "pspp21_auto_9", "pspp21_auto_10", "pspp21_auto_11", "pspp21_auto_12", "pspp21_auto_13", "pspp21_auto_14", "pspp21_auto_15", "pspp21_auto_16", "pspp21_auto_17", "pspp21_auto_18", "pspp21_auto_19", "pspp21_auto_20", "pspp21_auto_21", "pspp21_auto_22", "pspp21_auto_23", "pspp21_auto_24", "pspp21_auto_25", "pspp21_auto_26", "pspp21_auto_27", "pspp21_auto_28", "pspp21_auto_29", "pspp21_auto_30", "pspp21_auto_31", "pspp21_auto_32", "pspp21_auto_33", "pspp21_auto_34", "pspp21_auto_35", "pspp21_auto_36", "pspp21_auto_37", "pspp21_auto_38", "pspp21_auto_39", "pspp21_auto_40", "pspp21_auto_41", "pspp21_auto_42", "pspp21_auto_43", "pspp21_auto_44", "pspp21_auto_45", "pspp21_auto_46", "pspp21_auto_47", "pspp21_auto_48", "pspp21_auto_49", "pspp21_auto_50", "pspp21_auto_51", "pspp21_auto_52", "pspp21_auto_53", "pspp21_auto_54", "pspp21_auto_55", "pspp21_auto_56", "pspp21_auto_57", "pspp21_auto_58", "pspp21_auto_59", "pspp21_auto_60", "pspp21_auto_61", "pspp21_auto_62", "pspp21_auto_63", "pspp21_auto_64", "pspp21_auto_65", "pspp21_auto_66", "pspp21_auto_67", "pspp21_auto_68", "pspp21_auto_69", "pspp21_auto_70", "pspp21_auto_71", "pspp21_auto_72", "pspp21_auto_73", "pspp21_auto_74", "pspp21_auto_75", "pspp21_auto_76", "pspp21_auto_77", "pspp21_auto_78", "pspp21_auto_79", "pspp21_auto_80", "pspp21_auto_81", "pspp21_auto_82", "pspp21_auto_83", "pspp21_auto_84", "pspp21_auto_85"], "PSPP22": ["pspp22_tanggal", "pspp22_kolom_1", "pspp22_kolom_2", "pspp22_ktp_pemohon", "pspp22_surat_kuasa_pemohon", "pspp22_kolom_3", "pspp22_ktp_termohon", "pspp22_surat_kuasa_termohon", "pspp22_permasalahan_1", "pspp22_permasalahan_2", "pspp22_permasalahan_3", "pspp22_permasalahan_4", "pspp22_permasalahan_5", "pspp22_tanggapan_1", "pspp22_tanggapan_2", "pspp22_tanggapan_3", "pspp22_tanggapan_4", "pspp22_tanggapan_5", "pspp22_bukti_1", "pspp22_bukti_2", "pspp22_bukti_3", "pspp22_bukti_4", "pspp22_bukti_5", "pspp22_hasil", "pspp22_putusan_pengawas", "pspp22_putusan_1", "pspp22_disepakati_1", "pspp22_putusan_2", "pspp22_disepakati_2", "pspp22_putusan_3", "pspp22_disepakati_3", "pspp22_putusan_4", "pspp22_disepakati_4", "pspp22_putusan_5", "pspp22_disepakati_5", "pspp22_auto_1", "pspp22_auto_2"], "PSPP23": ["pspp23_auto_1", "pspp23_auto_2", "pspp23_auto_3", "pspp23_auto_4", "pspp23_auto_5", "pspp23_auto_6", "pspp23_auto_7", "pspp23_auto_8", "pspp23_auto_9", "pspp23_auto_10", "pspp23_auto_11", "pspp23_auto_12", "pspp23_auto_13", "pspp23_auto_14", "pspp23_auto_15", "pspp23_auto_16", "pspp23_auto_17", "pspp23_auto_18", "pspp23_auto_19", "pspp23_auto_20", "pspp23_auto_21", "pspp23_auto_22", "pspp23_auto_23", "pspp23_auto_24", "pspp23_auto_25", "pspp23_auto_26", "pspp23_auto_27", "pspp23_auto_28", "pspp23_auto_29", "pspp23_auto_30", "pspp23_auto_31", "pspp23_auto_32", "pspp23_auto_33", "pspp23_auto_34", "pspp23_auto_35", "pspp23_auto_36", "pspp23_auto_37", "pspp23_auto_38", "pspp23_auto_39", "pspp23_auto_40", "pspp23_auto_41", "pspp23_auto_42", "pspp23_auto_43", "pspp23_auto_44", "pspp23_auto_45"] };
  var PSPP_SHEET_LABELS = { "PSPP2": { "pspp2_nomor": '-block\\"> SURAT KUASA KHUSUS Nomor<span class=\\"pspp-field\\"', "pspp2_val_1": 'emberi-label\\">Nama : <span class=\\"pemberi-val pspp-blank\\"', "pspp2_jabatan": ': Ketua Umum/Ketua Partai Politik<span class=\\"pspp-field\\"', "pspp2_val_2": '\\">Tempat/Tgl Lahir : <span class=\\"pemberi-val pspp-blank\\"', "pspp2_val_3": 'abel\\">Warga Negara : <span class=\\"pemberi-val pspp-blank\\"', "pspp2_val_4": 'i-label\\">Pekerjaan : <span class=\\"pemberi-val pspp-blank\\"', "pspp2_val_5": 'beri-label\\">Alamat : <span class=\\"pemberi-val pspp-blank\\"', "pspp2_val_6": 'emberi-label\\">Nama : <span class=\\"pemberi-val pspp-blank\\"', "pspp2_jabatan_2": ': Ketua Umum/Ketua Partai Politik<span class=\\"pspp-field\\"', "pspp2_val_7": '\\">Tempat/Tgl Lahir : <span class=\\"pemberi-val pspp-blank\\"', "pspp2_val_8": 'abel\\">Warga Negara : <span class=\\"pemberi-val pspp-blank\\"', "pspp2_val_9": 'i-label\\">Pekerjaan : <span class=\\"pemberi-val pspp-blank\\"', "pspp2_val_10": 'beri-label\\">Alamat : <span class=\\"pemberi-val pspp-blank\\"', "pspp2_penerima_kuasa": 'class=\\"penerima-numbered\\"> 1. <span class=\\"pspp-field\\"', "pspp2_penerima_kuasa_2": '\\"true\\"> 2. <span class=\\"pspp-field\\"', "pspp2_penerima_kuasa_3": '\\"true\\"> 3. <span class=\\"pspp-field\\"', "pspp2_alamat_kantor": 'nsultan Hukum beralamat kantor di <span class=\\"pspp-field\\"', "pspp2_kota_tanggal": 'ila sedang berhalangan. Pasuruan, <span class=\\"pspp-field\\"' }, "PSPP3": { "pspp3_nomor": 'k\\"> TANDA TERIMA DOKUMEN Nomor : <span class=\\"pspp-field\\"', "pspp3_hari": '=\\"text-indented\\"> Pada hari ini,<span class=\\"pspp-field\\"', "pspp3_tanggal": ' contenteditable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp3_bulan": '\\" contenteditable=\\"true\\"> bulan<span class=\\"pspp-field\\"', "pspp3_tahun": '\\" contenteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp3_pukul": '\\" contenteditable=\\"true\\"> pukul<span class=\\"pspp-field\\"', "pspp3_identitas": 'a-list\\"> 1. <span class=\\"pspp-field\\"', "pspp3_penyerah": 'Proses Pemilu yang diserahkan oleh<span class=\\"pspp-field\\"', "pspp3_sel_1": 'Termohon / Permohonan Pihak terkait <td class=\\"pspp-blank\\"', "pspp3_sel_2": '<td class=\\"pspp-blank\\"', "pspp3_sel_3": '2 Kartu Tanda Penduduk Pemohon <td class=\\"pspp-blank\\"', "pspp3_sel_4": '<td class=\\"pspp-blank\\"', "pspp3_sel_5": '<td class=\\"pspp-blank\\"', "pspp3_sel_6": 'td\\"> 3 Objek Sengketa <td class=\\"pspp-blank\\"', "pspp3_sel_7": '<td class=\\"pspp-blank\\"', "pspp3_sel_8": '<td class=\\"pspp-blank\\"', "pspp3_sel_9": 'ow-std\\"> 4 Alat Bukti <td class=\\"pspp-blank\\"', "pspp3_sel_10": '<td class=\\"pspp-blank\\"', "pspp3_sel_11": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_12": '"> 5 Daftar Alat Bukti <td class=\\"pspp-blank\\"', "pspp3_sel_13": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_14": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_15": '6 Surat Kuasa Khusus ****) <td class=\\"pspp-blank\\"', "pspp3_sel_16": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_17": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_18": 'tu Tanda Penduduk Kuasa Hukum ****) <td class=\\"pspp-blank\\"', "pspp3_sel_19": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_20": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_21": '8 Kartu Advokat ****) <td class=\\"pspp-blank\\"', "pspp3_sel_22": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_23": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_24": 'dvokat/SuratKeterangan Sumpah ****) <td class=\\"pspp-blank\\"', "pspp3_sel_25": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_26": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_27": 'n 10 dan seterusnya..... <td class=\\"pspp-blank\\"', "pspp3_sel_28": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_29": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_30": 'class=\\"row-std\\"> 11 <td class=\\"pspp-blank\\"', "pspp3_sel_31": '/td> <td class=\\"pspp-blank\\"', "pspp3_sel_32": '/td> <td class=\\"pspp-blank\\"' }, "PSPP4": { "pspp4_hari": ' &nbsp;&nbsp;hari &nbsp;&nbsp;ini,<span class=\\"pspp-field\\"', "pspp4_tanggal": 'able=\\"true\\"> &nbsp;&nbsp;tanggal<span class=\\"pspp-field\\"', "pspp4_bulan": 'itable=\\"true\\"> &nbsp;&nbsp;bulan<span class=\\"pspp-field\\"', "pspp4_tahun": 'itable=\\"true\\"> &nbsp;&nbsp;tahun<span class=\\"pspp-field\\"', "pspp4_pukul": 'itable=\\"true\\"> &nbsp;&nbsp;pukul<span class=\\"pspp-field\\"', "pspp4_provinsi": '*), Bawaslu/Bawaslu &nbsp;Provinsi<span class=\\"pspp-field\\"', "pspp4_kabupaten": 'e\\"> /Bawaslu &nbsp;Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp4_nomor_terima": 's Pemilu dengan Nomor Tanda Terima<span class=\\"pspp-field\\"', "pspp4_sel_1": '> 1 Permohonan Pemohon <td class=\\"pspp-blank\\"', "pspp4_sel_2": '<td class=\\"pspp-blank\\"', "pspp4_sel_3": '2 Kartu Tanda Penduduk Pemohon <td class=\\"pspp-blank\\"', "pspp4_sel_4": '<td class=\\"pspp-blank\\"', "pspp4_sel_5": 'td\\"> 3 Objek Sengketa <td class=\\"pspp-blank\\"', "pspp4_sel_6": '<td class=\\"pspp-blank\\"', "pspp4_sel_7": 'ow-std\\"> 4 Alat Bukti <td class=\\"pspp-blank\\"', "pspp4_sel_8": '<td class=\\"pspp-blank\\"', "pspp4_sel_9": '"> 5 Daftar Alat Bukti <td class=\\"pspp-blank\\"', "pspp4_sel_10": '<td class=\\"pspp-blank\\"', "pspp4_sel_11": '6 Surat Kuasa Khusus *****) <td class=\\"pspp-blank\\"', "pspp4_sel_12": '/td> <td class=\\"pspp-blank\\"', "pspp4_sel_13": 'u Tanda Penduduk Kuasa Hukum *****) <td class=\\"pspp-blank\\"', "pspp4_sel_14": '/td> <td class=\\"pspp-blank\\"', "pspp4_sel_15": 'n 8 Kartu Advokat *****) <td class=\\"pspp-blank\\"', "pspp4_sel_16": '/td> <td class=\\"pspp-blank\\"', "pspp4_sel_17": '/div> Keterangan Sumpah *****) <td class=\\"pspp-blank\\"', "pspp4_sel_18": '/td> <td class=\\"pspp-blank\\"', "pspp4_sel_19": 'n 10 dan seterusnya..... <td class=\\"pspp-blank\\"', "pspp4_sel_20": '/td> <td class=\\"pspp-blank\\"', "pspp4_perbaikan": 'nbsp;&nbsp;&nbsp;permohonan berupa<span class=\\"pspp-field\\"', "pspp4_tanggal_penyerahan": 'p;tanggal &nbsp;&nbsp;&nbsp;&nbsp;<span class=\\"pspp-field\\"', "pspp4_provinsi_2": 'bsp;Bawaslu/Bawaslu &nbsp;Provinsi<span class=\\"pspp-field\\"', "pspp4_kabupaten_2": '=\\"true\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"' }, "PSPP5": { "pspp5_hari": '"> Pada &nbsp;hari &nbsp;ini,<span class=\\"pspp-field\\"', "pspp5_tanggal": 'nteditable=\\"true\\"> &nbsp;tanggal<span class=\\"pspp-field\\"', "pspp5_bulan": 'tenteditable=\\"true\\"> &nbsp;bulan<span class=\\"pspp-field\\"', "pspp5_tahun": 'tenteditable=\\"true\\"> &nbsp;tahun<span class=\\"pspp-field\\"', "pspp5_pukul": 'tenteditable=\\"true\\"> &nbsp;pukul<span class=\\"pspp-field\\"', "pspp5_provinsi": 'waslu/Bawaslu &nbsp;&nbsp;Provinsi<span class=\\"pspp-field\\"', "pspp5_kabupaten": 'Bawaslu &nbsp;&nbsp;Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp5_nomor_terima": 's Pemilu dengan Nomor Tanda Terima<span class=\\"pspp-field\\"', "pspp5_sel_1": '> 1 Permohonan Pemohon <td class=\\"pspp-blank\\"', "pspp5_sel_2": '<td class=\\"pspp-blank\\"', "pspp5_sel_3": '2 Kartu Tanda Penduduk Pemohon <td class=\\"pspp-blank\\"', "pspp5_sel_4": '<td class=\\"pspp-blank\\"', "pspp5_sel_5": 'td\\"> 3 Objek Sengketa <td class=\\"pspp-blank\\"', "pspp5_sel_6": '<td class=\\"pspp-blank\\"', "pspp5_sel_7": 'ow-std\\"> 4 Alat Bukti <td class=\\"pspp-blank\\"', "pspp5_sel_8": '<td class=\\"pspp-blank\\"', "pspp5_sel_9": '"> 5 Daftar Alat Bukti <td class=\\"pspp-blank\\"', "pspp5_sel_10": '<td class=\\"pspp-blank\\"', "pspp5_sel_11": '6 Surat Kuasa Khusus *****) <td class=\\"pspp-blank\\"', "pspp5_sel_12": '/td> <td class=\\"pspp-blank\\"', "pspp5_sel_13": 'u Tanda Penduduk Kuasa Hukum *****) <td class=\\"pspp-blank\\"', "pspp5_sel_14": '/td> <td class=\\"pspp-blank\\"', "pspp5_sel_15": 'n 8 Kartu Advokat *****) <td class=\\"pspp-blank\\"', "pspp5_sel_16": '/td> <td class=\\"pspp-blank\\"', "pspp5_sel_17": '/div> Keterangan Sumpah *****) <td class=\\"pspp-blank\\"', "pspp5_sel_18": '/td> <td class=\\"pspp-blank\\"', "pspp5_sel_19": 'n 10 dan seterusnya..... <td class=\\"pspp-blank\\"', "pspp5_sel_20": '/td> <td class=\\"pspp-blank\\"', "pspp5_catatan": 'ister*) &nbsp;dengan &nbsp;catatan<span class=\\"pspp-field\\"' }, "PSPP6": { "pspp6_auto_1": 't-size:12.00pt\\">Acara Verifikasi<span class=\\"pspp-field\\"', "pspp6_auto_2": 'table=\\"true\\"> *), tanggal<span class=\\"pspp-field\\"', "pspp6_auto_3": 'font-size:12.00pt\\">bulan\u2026, tahun<span class=\\"pspp-field\\"', "pspp6_auto_4": '-size:12.00pt\\">terima permohonan<span class=\\"pspp-field\\"', "pspp6_kolom_1": 'kerjaan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp6_kolom_2": 'egaraan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp6_kolom_3": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp6_kolom_4": 'epon/HP : <span class=\\"pspp-field pspp-colon-field\\"', "pspp6_kolom_5": '">Email : <span class=\\"pspp-field pspp-colon-field\\"', "pspp6_kolom_6": 'kerjaan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp6_kolom_7": 'egaraan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp6_kolom_8": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp6_kolom_9": 'epon/HP : <span class=\\"pspp-field pspp-colon-field\\"', "pspp6_kolom_10": '">Email : <span class=\\"pspp-field pspp-colon-field\\"', "pspp6_auto_5": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp6_auto_6": '\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp6_auto_7": 't-size:12.00pt\\">Perbawaslu Nomor<span class=\\"pspp-field\\"', "pspp6_auto_8": 'font-size:12.00pt\\">Tahun Register<span class=\\"pspp-field\\"', "pspp6_auto_9": '.30pt;height:833.50pt\\"> Pasuruan,<span class=\\"pspp-field\\"' }, "PSPP7": { "pspp7_auto_1": 'ize:12.00pt\\">Verifikasi, tanggal<span class=\\"pspp-field\\"', "pspp7_auto_2": 'teditable=\\"true\\"> , bulan<span class=\\"pspp-field\\"', "pspp7_auto_3": 't-size:12.00pt\\">Berdasarkan tahun<span class=\\"pspp-field\\"', "pspp7_auto_4": 't-size:12.00pt\\">terima permohonan<span class=\\"pspp-field\\"', "pspp7_kolom_1": 'kerjaan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp7_kolom_2": 'egaraan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp7_kolom_3": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp7_kolom_4": 'epon/HP : <span class=\\"pspp-field pspp-colon-field\\"', "pspp7_kolom_5": '">Email : <span class=\\"pspp-field pspp-colon-field\\"', "pspp7_kolom_6": 'kerjaan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp7_kolom_7": 'egaraan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp7_kolom_8": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp7_kolom_9": 'epon/HP : <span class=\\"pspp-field pspp-colon-field\\"', "pspp7_kolom_10": '">Email : <span class=\\"pspp-field pspp-colon-field\\"', "pspp7_auto_5": 'size:12.00pt\\">Politik; Pasuruan,<span class=\\"pspp-field\\"' }, "PSPP10": { "pspp10_auto_1": 'ont-size:12.00pt\\">NOMOR REGISTER<span class=\\"pspp-field\\"', "pspp10_auto_2": 't;font-size:12.00pt\\">Pasuruan di<span class=\\"pspp-field\\"', "pspp10_r1_no": 'n> KETERANGAN <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r1_nama_bukti": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r1_keterangan": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r2_no": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r2_nama_bukti": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r2_keterangan": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r3_no": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r3_nama_bukti": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r3_keterangan": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r4_no": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r4_nama_bukti": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r4_keterangan": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r5_no": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r5_nama_bukti": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_r5_keterangan": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp10_auto_3": 't-size:12.00pt\\">kasih. Pasuruan,<span class=\\"pspp-field\\"' }, "PSPP11": { "pspp11_auto_1": 'nt-size:12.00pt\\">Nomor Register:<span class=\\"pspp-field\\"', "pspp11_auto_2": 'font-size:12.00pt\\">Nomor Register<span class=\\"pspp-field\\"', "pspp11_auto_3": 'ont-size:12.00pt\\">Nomor Register<span class=\\"pspp-field\\"', "pspp11_kolom_1": 'kerjaan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp11_kolom_2": 'egaraan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp11_kolom_3": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp11_kolom_4": 'epon/HP : <span class=\\"pspp-field pspp-colon-field\\"', "pspp11_kolom_5": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp11_kolom_6": '\\">Nama : <span class=\\"pspp-field pspp-colon-field\\"', "pspp11_kolom_7": 'egaraan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp11_kolom_8": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp11_kolom_9": 'epon/HP : <span class=\\"pspp-field pspp-colon-field\\"', "pspp11_auto_4": 'nt-size:12.00pt\\">Terkait tanggal<span class=\\"pspp-field\\"', "pspp11_auto_5": ';font-size:12.00pt\\">kuasa kepada<span class=\\"pspp-field\\"', "pspp11_auto_6": 'ont-size:12.00pt\\">Nomor Register<span class=\\"pspp-field\\"', "pspp11_auto_7": 'nt-size:12.00pt\\">Panggilan Nomor<span class=\\"pspp-field\\"', "pspp11_auto_8": 'editable=\\"true\\"> Tanggal<span class=\\"pspp-field\\"', "pspp11_auto_9": 'pt;font-size:12.00pt\\">surat nomor<span class=\\"pspp-field\\"', "pspp11_auto_10": ' contenteditable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp11_auto_11": '1.74pt;font-size:12.00pt\\">Tahun <span class=\\"pspp-field\\"', "pspp11_auto_12": 'font-size:12.00pt\\">Nomor Register<span class=\\"pspp-field\\"', "pspp11_auto_13": '12.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp11_auto_14": 'e\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp11_auto_15": '34pt;font-size:12.00pt\\">pada hari<span class=\\"pspp-field\\"', "pspp11_auto_16": 'teditable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp11_auto_17": 'enteditable=\\"true\\"> bulan<span class=\\"pspp-field\\"', "pspp11_auto_18": 'nteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp11_auto_19": '.94pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp11_auto_20": 'tenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp11_auto_21": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp11_auto_22": '4pt;font-size:12.00pt\\">pada hari<span class=\\"pspp-field\\"', "pspp11_auto_23": 'editable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp11_auto_24": '\\" contenteditable=\\"true\\"> bulan<span class=\\"pspp-field\\"', "pspp11_auto_25": 'nteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp11_auto_26": 'p:182.74pt;font-size:12.00pt\\">1) <span class=\\"pspp-field\\"', "pspp11_auto_27": 'tenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp11_auto_28": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp11_auto_29": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp11_auto_30": '\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp11_auto_31": ';font-size:12.00pt\\">dibantu oleh<span class=\\"pspp-field\\"', "pspp11_auto_32": '12.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp11_auto_33": '\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp11_auto_34": '4pt;font-size:12.00pt\\">pada hari<span class=\\"pspp-field\\"', "pspp11_auto_35": 'editable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp11_auto_36": 'enteditable=\\"true\\"> bulan<span class=\\"pspp-field\\"', "pspp11_auto_37": 'nteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp11_auto_38": '.44pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp11_auto_39": 'tenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp11_auto_40": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp11_auto_41": '4pt;font-size:12.00pt\\">pada hari<span class=\\"pspp-field\\"', "pspp11_auto_42": 'editable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp11_auto_43": '\\" contenteditable=\\"true\\"> bulan<span class=\\"pspp-field\\"', "pspp11_auto_44": 'nteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp11_auto_45": '.24pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp11_auto_46": 'ntenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp11_auto_47": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp11_auto_48": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp11_auto_49": '-size:12.00pt\\">Bawaslu Kabupaten<span class=\\"pspp-field\\"', "pspp11_auto_50": '\\" contenteditable=\\"true\\"> /Kota<span class=\\"pspp-field\\"', "pspp11_auto_51": 'enteditable=\\"true\\"> *) dan<span class=\\"pspp-field\\"', "pspp11_auto_52": ';font-size:12.00pt\\">dibantu oleh<span class=\\"pspp-field\\"' }, "PSPP12": { "pspp12_auto_1": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp12_auto_2": 'e\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp12_auto_3": 'le=\\"true\\"> *)pada tanggal<span class=\\"pspp-field\\"', "pspp12_auto_4": 'teditable=\\"true\\"> , bulan<span class=\\"pspp-field\\"', "pspp12_auto_5": 'teditable=\\"true\\"> , tahun<span class=\\"pspp-field\\"', "pspp12_auto_6": 'ont-size:12.00pt\\">Nomor Register<span class=\\"pspp-field\\"', "pspp12_kolom_1": 'kerjaan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp12_kolom_2": 'egaraan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp12_kolom_3": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp12_kolom_4": 'epon/HP : <span class=\\"pspp-field pspp-colon-field\\"', "pspp12_kolom_5": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp12_kolom_6": 'kerjaan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp12_kolom_7": 'egaraan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp12_kolom_8": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp12_kolom_9": 'epon/HP : <span class=\\"pspp-field pspp-colon-field\\"', "pspp12_kolom_10": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp12_auto_7": '-size:12.00pt\\">Pemilu. Pasuruan,<span class=\\"pspp-field\\"' }, "PSPP13": { "pspp13_kolom_1": '">Nomor : <span class=\\"pspp-field pspp-colon-field\\"', "pspp13_kolom_2": 'Perihal : <span class=\\"pspp-field pspp-colon-field\\"', "pspp13_auto_1": '.04pt;font-size:12.00pt\\">Yht\u2026 Di<span class=\\"pspp-field\\"', "pspp13_auto_2": 'font-size:12.00pt\\">Umum Provinsi<span class=\\"pspp-field\\"', "pspp13_auto_3": 'ont-size:12.00pt\\">Umum Kabupaten<span class=\\"pspp-field\\"', "pspp13_auto_4": '\\" contenteditable=\\"true\\"> /Kota<span class=\\"pspp-field\\"', "pspp13_auto_5": 'font-size:12.00pt\\">ini memanggil<span class=\\"pspp-field\\"', "pspp13_auto_6": '4pt;font-size:12.00pt\\">Register <span class=\\"pspp-field\\"' }, "PSPP14": { "pspp14_auto_1": 'pt;font-size:12.00pt\\">Register :<span class=\\"pspp-field\\"', "pspp14_r1_hari_tanggal": 'n> ADJUDIKASI <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r1_jam": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r1_pimpinan": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r1_agenda": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r1_tempat": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r2_hari_tanggal": 'dden\\"> 1 <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r2_jam": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r2_pimpinan": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r2_agenda": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r2_tempat": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r3_hari_tanggal": 'dden\\"> 2 <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r3_jam": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r3_pimpinan": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r3_agenda": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp14_r3_tempat": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"' }, "PSPP15": { "pspp15_auto_1": '24pt;font-size:12.00pt\\">hari ini<span class=\\"pspp-field\\"', "pspp15_auto_2": 'contenteditable=\\"true\\"> ,tanggal<span class=\\"pspp-field\\"', "pspp15_auto_3": '" contenteditable=\\"true\\"> ,bulan<span class=\\"pspp-field\\"', "pspp15_auto_4": '" contenteditable=\\"true\\"> ,tahun<span class=\\"pspp-field\\"', "pspp15_auto_5": 'le=\\"true\\"> ,sekitar pukul<span class=\\"pspp-field\\"', "pspp15_auto_6": 'teditable=\\"true\\"> ,*) Saya<span class=\\"pspp-field\\"', "pspp15_auto_7": 't;font-size:12.00pt\\">yakni agama<span class=\\"pspp-field\\"', "pspp15_auto_8": 'ont-size:12.00pt\\">Nomor Register<span class=\\"pspp-field\\"' }, "PSPP16": { "pspp16_auto_1": '44pt;font-size:12.00pt\\">hari ini<span class=\\"pspp-field\\"', "pspp16_auto_2": 'contenteditable=\\"true\\"> ,tanggal<span class=\\"pspp-field\\"', "pspp16_auto_3": '" contenteditable=\\"true\\"> ,bulan<span class=\\"pspp-field\\"', "pspp16_auto_4": '" contenteditable=\\"true\\"> ,tahun<span class=\\"pspp-field\\"', "pspp16_auto_5": 'le=\\"true\\"> ,sekitar pukul<span class=\\"pspp-field\\"', "pspp16_auto_6": 'editable=\\"true\\"> ,*) Saya<span class=\\"pspp-field\\"', "pspp16_auto_7": 't;font-size:12.00pt\\">yakni agama<span class=\\"pspp-field\\"', "pspp16_auto_8": 'ont-size:12.00pt\\">Nomor Register<span class=\\"pspp-field\\"' }, "PSPP17": { "pspp17_auto_1": 'pt;font-size:12.00pt\\">Register :<span class=\\"pspp-field\\"', "pspp17_kolom_1": 'itable=\\"true\\"> <span class=\\"pspp-field pspp-colon-field\\"', "pspp17_auto_2": '44pt;font-size:12.00pt\\">hari ini<span class=\\"pspp-field\\"', "pspp17_auto_3": ' contenteditable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp17_auto_4": '\\" contenteditable=\\"true\\"> bulan<span class=\\"pspp-field\\"', "pspp17_auto_5": '\\" contenteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp17_kolom_2": 'Mediasi : <span class=\\"pspp-field pspp-colon-field\\"', "pspp17_kolom_3": 'Mediasi : <span class=\\"pspp-field pspp-colon-field\\"', "pspp17_kolom_4": 'Mediasi : <span class=\\"pspp-field pspp-colon-field\\"', "pspp17_auto_6": ':443.74pt;font-size:12.00pt\\">c. <span class=\\"pspp-field\\"', "pspp17_auto_7": ':530.14pt;font-size:12.00pt\\">c. <span class=\\"pspp-field\\"', "pspp17_auto_8": ':644.34pt;font-size:12.00pt\\">2. <span class=\\"pspp-field\\"', "pspp17_auto_9": ':725.94pt;font-size:12.00pt\\">2. <span class=\\"pspp-field\\"' }, "PSPP18": { "pspp18_auto_1": 'pt;font-size:12.00pt\\">Register :<span class=\\"pspp-field\\"', "pspp18_kolom_1": 'itable=\\"true\\"> <span class=\\"pspp-field pspp-colon-field\\"', "pspp18_auto_2": ':24.00pt;overflow:hidden\\"> bulan<span class=\\"pspp-field\\"', "pspp18_kolom_2": 'Majelis : <span class=\\"pspp-field pspp-colon-field\\"', "pspp18_kolom_3": 'Majelis : <span class=\\"pspp-field pspp-colon-field\\"', "pspp18_kolom_4": 'Majelis : <span class=\\"pspp-field pspp-colon-field\\"' }, "PSPP19": { "pspp19_auto_1": 'nt-size:12.00pt\\">Nomor Register:<span class=\\"pspp-field\\"', "pspp19_auto_2": ';font-size:12.00pt\\">kantor hukum<span class=\\"pspp-field\\"', "pspp19_auto_3": 'table=\\"true\\"> beralamat di<span class=\\"pspp-field\\"', "pspp19_auto_4": ';font-size:12.00pt\\">khusus Nomor<span class=\\"pspp-field\\"', "pspp19_auto_5": 'tenteditable=\\"true\\"> ,tertanggal<span class=\\"pspp-field\\"', "pspp19_auto_6": '00pt\\">Provinsi/KPU Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp19_auto_7": 'teditable=\\"true\\"> *) Nomor<span class=\\"pspp-field\\"', "pspp19_auto_8": 'teditable=\\"true\\"> tentang<span class=\\"pspp-field\\"', "pspp19_auto_9": ' contenteditable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp19_auto_10": 't-size:12.00pt\\">KPU/KPU Provinsi<span class=\\"pspp-field\\"', "pspp19_auto_11": 'true\\"> /KPU Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp19_auto_12": 'ont-size:12.00pt\\">berkedudukan di<span class=\\"pspp-field\\"', "pspp19_auto_13": ';font-size:12.00pt\\">Kantor Hukum<span class=\\"pspp-field\\"', "pspp19_auto_14": ';font-size:12.00pt\\">beralamat di<span class=\\"pspp-field\\"', "pspp19_auto_15": ';font-size:12.00pt\\">khusus Nomor<span class=\\"pspp-field\\"', "pspp19_auto_16": ' contenteditable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp19_auto_17": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp19_auto_18": '\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp19_auto_19": 'ont-size:12.00pt\\">Nomor Register<span class=\\"pspp-field\\"', "pspp19_auto_20": ' contenteditable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp19_auto_21": 'font-size:12.00pt\\">Bawaslu Nomor<span class=\\"pspp-field\\"', "pspp19_auto_22": 'nteditable=\\"true\\"> Tahun<span class=\\"pspp-field\\"', "pspp19_auto_23": 't-size:12.00pt\\">KPU/KPU Provinsi<span class=\\"pspp-field\\"', "pspp19_auto_24": 'true\\"> /KPU Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp19_auto_25": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp19_auto_26": '\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp19_auto_27": '84pt;font-size:12.00pt\\">pada hari<span class=\\"pspp-field\\"', "pspp19_auto_28": 'editable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp19_auto_29": 'nteditable=\\"true\\"> bulan<span class=\\"pspp-field\\"', "pspp19_auto_30": 'nteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp19_auto_31": '.34pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp19_auto_32": 'p:235.34pt;font-size:12.00pt\\">2) <span class=\\"pspp-field\\"', "pspp19_auto_33": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp19_auto_34": '4pt;font-size:12.00pt\\">pada hari<span class=\\"pspp-field\\"', "pspp19_auto_35": 'editable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp19_auto_36": '\\" contenteditable=\\"true\\"> bulan<span class=\\"pspp-field\\"', "pspp19_auto_37": 'enteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp19_auto_38": '.14pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp19_auto_39": 'tenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp19_auto_40": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp19_auto_41": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp19_auto_42": 'e\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp19_auto_43": ';font-size:12.00pt\\">dibantu oleh<span class=\\"pspp-field\\"', "pspp19_auto_44": '12.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp19_auto_45": '\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp19_auto_46": '4pt;font-size:12.00pt\\">pada hari<span class=\\"pspp-field\\"', "pspp19_auto_47": 'editable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp19_auto_48": 'enteditable=\\"true\\"> bulan<span class=\\"pspp-field\\"', "pspp19_auto_49": 'nteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp19_auto_50": '.74pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp19_auto_51": 'tenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp19_auto_52": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp19_auto_53": '4pt;font-size:12.00pt\\">pada hari<span class=\\"pspp-field\\"', "pspp19_auto_54": 'editable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp19_auto_55": '\\" contenteditable=\\"true\\"> bulan<span class=\\"pspp-field\\"', "pspp19_auto_56": 'nteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp19_auto_57": 'p:574.54pt;font-size:12.00pt\\">1) <span class=\\"pspp-field\\"', "pspp19_auto_58": 'tenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp19_auto_59": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp19_auto_60": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp19_auto_61": '-size:12.00pt\\">Bawaslu Kabupaten<span class=\\"pspp-field\\"', "pspp19_auto_62": '\\" contenteditable=\\"true\\"> /Kota<span class=\\"pspp-field\\"', "pspp19_auto_63": 'enteditable=\\"true\\"> *) dan<span class=\\"pspp-field\\"', "pspp19_auto_64": ';font-size:12.00pt\\">dibantu oleh<span class=\\"pspp-field\\"', "pspp19_auto_65": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp19_auto_66": 'true\\"> /Bawaslu Kab\u2026./Kota<span class=\\"pspp-field\\"' }, "PSPP20": { "pspp20_kolom_1": '\\">Nama : <span class=\\"pspp-field pspp-colon-field\\"', "pspp20_kolom_2": 'kerjaan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp20_kolom_3": 'egaraan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp20_kolom_4": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp20_kolom_5": '\\">Nama : <span class=\\"pspp-field pspp-colon-field\\"', "pspp20_kolom_6": 'kerjaan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp20_kolom_7": 'egaraan : <span class=\\"pspp-field pspp-colon-field\\"', "pspp20_kolom_8": '>Alamat : <span class=\\"pspp-field pspp-colon-field\\"', "pspp20_auto_1": ':37.35pt;overflow:hidden\\"> Bulan<span class=\\"pspp-field\\"' }, "PSPP21": { "pspp21_auto_1": 'font-size:12.00pt\\">UMUM PROVINSI<span class=\\"pspp-field\\"', "pspp21_auto_2": 'ont-size:12.00pt\\">UMUM KABUPATEN<span class=\\"pspp-field\\"', "pspp21_auto_3": '\\" contenteditable=\\"true\\"> /KOTA<span class=\\"pspp-field\\"', "pspp21_auto_4": 'nt-size:12.00pt\\">Nomor Register:<span class=\\"pspp-field\\"', "pspp21_auto_5": 'e:12.00pt\\">sendiri/Partai Politik<span class=\\"pspp-field\\"', "pspp21_auto_6": 't-size:12.00pt\\">KPU/KPU Provinsi<span class=\\"pspp-field\\"', "pspp21_auto_7": 'ize:12.00pt\\">(jika Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp21_auto_8": ';font-size:12.00pt\\">kantor hukum<span class=\\"pspp-field\\"', "pspp21_auto_9": 'table=\\"true\\"> beralamat di<span class=\\"pspp-field\\"', "pspp21_auto_10": ';font-size:12.00pt\\">khusus Nomor<span class=\\"pspp-field\\"', "pspp21_auto_11": 'ntenteditable=\\"true\\"> tertanggal<span class=\\"pspp-field\\"', "pspp21_auto_12": 't-size:12.00pt\\">KPU/KPU Provinsi<span class=\\"pspp-field\\"', "pspp21_auto_13": '"true\\"> /KPU Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp21_auto_14": 't-size:12.00pt\\">KPU/KPU Provinsi<span class=\\"pspp-field\\"', "pspp21_auto_15": '"true\\"> /KPU Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp21_auto_16": ' contenteditable=\\"true\\"> *)Nomor<span class=\\"pspp-field\\"', "pspp21_auto_17": ' contenteditable=\\"true\\"> tentang<span class=\\"pspp-field\\"', "pspp21_auto_18": ' contenteditable=\\"true\\"> Tanggal<span class=\\"pspp-field\\"', "pspp21_auto_19": 't-size:12.00pt\\">KPU/KPU Provinsi<span class=\\"pspp-field\\"', "pspp21_auto_20": 'true\\"> /KPU Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp21_auto_21": 'font-size:12.00pt\\">menggunakan di<span class=\\"pspp-field\\"', "pspp21_auto_22": 'nt-size:12.00pt\\">berkedudukan di<span class=\\"pspp-field\\"', "pspp21_auto_23": 'able=\\"true\\"> dengan alamat<span class=\\"pspp-field\\"', "pspp21_auto_24": ';font-size:12.00pt\\">pada tanggal<span class=\\"pspp-field\\"', "pspp21_auto_25": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp21_auto_26": '\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp21_auto_27": ';font-size:12.00pt\\">pada tanggal<span class=\\"pspp-field\\"', "pspp21_auto_28": 'ont-size:12.00pt\\">Nomor Register<span class=\\"pspp-field\\"', "pspp21_auto_29": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp21_auto_30": '\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp21_auto_31": 'ont-size:12.00pt\\">Nomor Register<span class=\\"pspp-field\\"', "pspp21_auto_32": ' contenteditable=\\"true\\"> tanggal<span class=\\"pspp-field\\"', "pspp21_auto_33": '\\" contenteditable=\\"true\\"> bulan<span class=\\"pspp-field\\"', "pspp21_auto_34": 'enteditable=\\"true\\"> Tahun<span class=\\"pspp-field\\"', "pspp21_auto_35": '.44pt;font-size:12.00pt\\">tanda P<span class=\\"pspp-field\\"', "pspp21_auto_36": '.94pt;font-size:12.00pt\\">P-3 dst<span class=\\"pspp-field\\"', "pspp21_auto_37": '5.24pt;font-size:12.00pt\\">tanda T<span class=\\"pspp-field\\"', "pspp21_auto_38": '\u2026..\\" contenteditable=\\"true\\"> -T<span class=\\"pspp-field\\"', "pspp21_auto_39": '.94pt;font-size:12.00pt\\">P-3 dst<span class=\\"pspp-field\\"', "pspp21_auto_40": '74pt;font-size:12.00pt\\">tanda PT<span class=\\"pspp-field\\"', "pspp21_auto_41": '..\\" contenteditable=\\"true\\"> -PT<span class=\\"pspp-field\\"', "pspp21_auto_42": '.24pt;font-size:12.00pt\\">P-3 dst<span class=\\"pspp-field\\"', "pspp21_auto_43": '0pt\\">Provinsi\u2026./Bawaslu Kab/Kota<span class=\\"pspp-field\\"', "pspp21_auto_44": ';font-size:12.00pt\\">pada tanggal<span class=\\"pspp-field\\"', "pspp21_auto_45": '4pt;font-size:12.00pt\\">PROVINSI <span class=\\"pspp-field\\"', "pspp21_auto_46": 'nt-size:12.00pt\\">KABUPATEN/KOTA <span class=\\"pspp-field\\"', "pspp21_auto_47": ';font-size:12.00pt\\">pada Tanggal<span class=\\"pspp-field\\"', "pspp21_auto_48": 'font-size:12.00pt\\">Bawaslu Nomor<span class=\\"pspp-field\\"', "pspp21_auto_49": '\\" contenteditable=\\"true\\"> Tahun<span class=\\"pspp-field\\"', "pspp21_auto_50": 'e:12.00pt\\">Provinsi/KPU Kab/Kota<span class=\\"pspp-field\\"', "pspp21_auto_51": 't;font-size:12.00pt\\">yang memuat<span class=\\"pspp-field\\"', "pspp21_auto_52": ':559.84pt;font-size:12.00pt\\">2. <span class=\\"pspp-field\\"', "pspp21_auto_53": '12.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp21_auto_54": '> /Bawaslu Kabupaten\u2026./Kota<span class=\\"pspp-field\\"', "pspp21_auto_55": 'ize:12.00pt\\">hari\u2026 tanggal\u2026.bulan<span class=\\"pspp-field\\"', "pspp21_auto_56": 'nteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp21_auto_57": '.64pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp21_auto_58": 'p:683.64pt;font-size:12.00pt\\">2) <span class=\\"pspp-field\\"', "pspp21_auto_59": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp21_auto_60": 'ze:12.00pt\\">hari\u2026 tanggal\u2026.bulan<span class=\\"pspp-field\\"', "pspp21_auto_61": ':595.30pt;height:833.50pt\\"> tahun<span class=\\"pspp-field\\"', "pspp21_auto_62": '4.74pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp21_auto_63": 'ntenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp21_auto_64": 'ntenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp21_auto_65": '12.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp21_auto_66": '-size:12.00pt\\">Bawaslu Kabupaten<span class=\\"pspp-field\\"', "pspp21_auto_67": '\\" contenteditable=\\"true\\"> /Kota<span class=\\"pspp-field\\"', "pspp21_auto_68": '12.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp21_auto_69": '> /Bawaslu Kabupaten\u2026./Kota<span class=\\"pspp-field\\"', "pspp21_auto_70": 'ize:12.00pt\\">hari\u2026 tanggal\u2026.bulan<span class=\\"pspp-field\\"', "pspp21_auto_71": 'nteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp21_auto_72": '.44pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp21_auto_73": 'p:261.44pt;font-size:12.00pt\\">2) <span class=\\"pspp-field\\"', "pspp21_auto_74": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp21_auto_75": 'ze:12.00pt\\">hari\u2026 tanggal\u2026.bulan<span class=\\"pspp-field\\"', "pspp21_auto_76": 'enteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp21_auto_77": '.24pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp21_auto_78": 'tenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp21_auto_79": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp21_auto_80": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp21_auto_81": '-size:12.00pt\\">Bawaslu Kabupaten<span class=\\"pspp-field\\"', "pspp21_auto_82": '\\" contenteditable=\\"true\\"> /Kota<span class=\\"pspp-field\\"', "pspp21_auto_83": 'nteditable=\\"true\\"> *) dan<span class=\\"pspp-field\\"', "pspp21_auto_84": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp21_auto_85": 'true\\"> /Bawaslu Kab\u2026./Kota<span class=\\"pspp-field\\"' }, "PSPP22": { "pspp22_tanggal": 'an> \u2026/\u2026./20.. <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_kolom_1": 'ejadian : <span class=\\"pspp-field pspp-colon-field\\"', "pspp22_kolom_2": '\\">Nama : <span class=\\"pspp-field pspp-colon-field\\"', "pspp22_ktp_pemohon": 'a..) Di <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_surat_kuasa_pemohon": 'tempat <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_kolom_3": '\\">Nama : <span class=\\"pspp-field pspp-colon-field\\"', "pspp22_ktp_termohon": '/span> ada..) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_surat_kuasa_termohon": '/span> ada..) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_permasalahan_1": 'kan (1) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_permasalahan_2": 'en\\"> (2) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_permasalahan_3": 'en\\"> (3) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_permasalahan_4": 'en\\"> (4) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_permasalahan_5": 'en\\"> (5) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_tanggapan_1": 'hon (1) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_tanggapan_2": 'en\\"> (2) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_tanggapan_3": 'en\\"> (3) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_tanggapan_4": 'en\\"> (4) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_tanggapan_5": '\\"> (5) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_bukti_1": 'ukti (1) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_bukti_2": 'den\\"> (2) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_bukti_3": 'en\\"> (3) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_bukti_4": 'en\\"> (4) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_bukti_5": 'en\\"> (5) <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_hasil": 'milu ( <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_putusan_pengawas": 'ff;z-index:4\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_putusan_1": 'ti: 1. <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_disepakati_1": '>1. 2. <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_putusan_2": 'rflow:hidden\\"> <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_disepakati_2": 'den\\"> 2. <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_putusan_3": 'en\\"> 3. <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_disepakati_3": 'den\\"> 3. <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_putusan_4": 'en\\"> 4. <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_disepakati_4": 'den\\"> 4. <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_putusan_5": 'en\\"> 5. <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_disepakati_5": 'den\\"> 5. <span class=\\"pspp-field pspp-manual-field\\"', "pspp22_auto_1": 'font-size:11.50pt\\">Memutus***), (<span class=\\"pspp-field\\"', "pspp22_auto_2": 'ntenteditable=\\"true\\"> ) (<span class=\\"pspp-field\\"' }, "PSPP23": { "pspp23_auto_1": '2.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp23_auto_2": '\\"> /Bawaslu Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp23_auto_3": 'nt-size:12.00pt\\">Kabupaten/Kota <span class=\\"pspp-field\\"', "pspp23_auto_4": 'editable=\\"true\\"> *) Nomor<span class=\\"pspp-field\\"', "pspp23_auto_5": ' contenteditable=\\"true\\"> tentang<span class=\\"pspp-field\\"', "pspp23_auto_6": ' contenteditable=\\"true\\"> Tanggal<span class=\\"pspp-field\\"', "pspp23_auto_7": 't-size:12.00pt\\">KPU/KPU Provinsi<span class=\\"pspp-field\\"', "pspp23_auto_8": 'true\\"> /KPU Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp23_auto_9": 'nt-size:12.00pt\\">berkedudukan di<span class=\\"pspp-field\\"', "pspp23_auto_10": 't-size:12.00pt\\">KPU/KPU Provinsi<span class=\\"pspp-field\\"', "pspp23_auto_11": 'true\\"> /KPU Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp23_auto_12": 't-size:12.00pt\\">KPU/KPU Provinsi<span class=\\"pspp-field\\"', "pspp23_auto_13": 'true\\"> /KPU Kabupaten/Kota<span class=\\"pspp-field\\"', "pspp23_auto_14": 't;font-size:12.00pt\\">yang memuat<span class=\\"pspp-field\\"', "pspp23_auto_15": '12.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp23_auto_16": '> /Bawaslu Kabupaten\u2026./Kota<span class=\\"pspp-field\\"', "pspp23_auto_17": 'ize:12.00pt\\">hari\u2026 tanggal\u2026.bulan<span class=\\"pspp-field\\"', "pspp23_auto_18": 'nteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp23_auto_19": '.54pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp23_auto_20": 'tenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp23_auto_21": 'width:595.30pt;height:833.50pt\\"> <span class=\\"pspp-field\\"', "pspp23_auto_22": 'ze:12.00pt\\">hari\u2026 tanggal\u2026.bulan<span class=\\"pspp-field\\"', "pspp23_auto_23": 'enteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp23_auto_24": '.54pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp23_auto_25": 'tenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp23_auto_26": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp23_auto_27": 't-size:12.00pt\\">Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp23_auto_28": '-size:12.00pt\\">Bawaslu Kabupaten<span class=\\"pspp-field\\"', "pspp23_auto_29": '\\" contenteditable=\\"true\\"> /Kota<span class=\\"pspp-field\\"', "pspp23_auto_30": '12.00pt\\">Bawaslu/Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp23_auto_31": '> /Bawaslu Kabupaten\u2026./Kota<span class=\\"pspp-field\\"', "pspp23_auto_32": 'ize:12.00pt\\">hari\u2026 tanggal\u2026.bulan<span class=\\"pspp-field\\"', "pspp23_auto_33": 'nteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp23_auto_34": '.84pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp23_auto_35": 'tenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp23_auto_36": 'p:348.84pt;font-size:12.00pt\\">3) <span class=\\"pspp-field\\"', "pspp23_auto_37": 'ze:12.00pt\\">hari\u2026 tanggal\u2026.bulan<span class=\\"pspp-field\\"', "pspp23_auto_38": 'enteditable=\\"true\\"> tahun<span class=\\"pspp-field\\"', "pspp23_auto_39": '.24pt;font-size:12.00pt\\">oleh 1)<span class=\\"pspp-field\\"', "pspp23_auto_40": 'tenteditable=\\"true\\"> , 2)<span class=\\"pspp-field\\"', "pspp23_auto_41": 'tenteditable=\\"true\\"> , 3)<span class=\\"pspp-field\\"', "pspp23_auto_42": 't-size:12.00pt\\">Bawaslu Provinsi<span class=\\"pspp-field\\"', "pspp23_auto_43": '-size:12.00pt\\">Bawaslu Kabupaten<span class=\\"pspp-field\\"', "pspp23_auto_44": '\\" contenteditable=\\"true\\"> /Kota<span class=\\"pspp-field\\"', "pspp23_auto_45": 'nteditable=\\"true\\"> *) dan<span class=\\"pspp-field\\"' } };
  var PSPP_SHEET_KEY_MAP = { "PSPP2": { "nomor": "pspp2_nomor", "p1_nama": "pspp2_val_1", "p1_jabatan": "pspp2_jabatan", "p1_ttl": "pspp2_val_2", "p1_wn": "pspp2_val_3", "p1_pekerjaan": "pspp2_val_4", "p1_alamat": "pspp2_val_5", "p2_nama": "pspp2_val_6", "p2_jabatan": "pspp2_jabatan_2", "p2_ttl": "pspp2_val_7", "p2_wn": "pspp2_val_8", "p2_pekerjaan": "pspp2_val_9", "p2_alamat": "pspp2_val_10", "kuasa[0]": "pspp2_penerima_kuasa", "kuasa[1]": "pspp2_penerima_kuasa_2", "kuasa[2]": "pspp2_penerima_kuasa_3", "alamat_kantor": "pspp2_alamat_kantor", "tanggal_ttd": "pspp2_kota_tanggal", "ttd_pemberi": "", "ttd_penerima": "" }, "PSPP3": { "rows[0].cetak": "pspp3_sel_1", "rows[0].digital": "pspp3_sel_2", "rows[1].cetak": "pspp3_sel_3", "rows[1].digital": "pspp3_sel_4", "rows[1].ket": "pspp3_sel_5", "rows[2].cetak": "pspp3_sel_6", "rows[2].digital": "pspp3_sel_7", "rows[2].ket": "pspp3_sel_8", "rows[3].cetak": "pspp3_sel_9", "rows[3].digital": "pspp3_sel_10", "rows[3].ket": "pspp3_sel_11", "rows[4].cetak": "pspp3_sel_12", "rows[4].digital": "pspp3_sel_13", "rows[4].ket": "pspp3_sel_14", "rows[5].cetak": "pspp3_sel_15", "rows[5].digital": "pspp3_sel_16", "rows[5].ket": "pspp3_sel_17", "rows[6].cetak": "pspp3_sel_18", "rows[6].digital": "pspp3_sel_19", "rows[6].ket": "pspp3_sel_20", "rows[7].cetak": "pspp3_sel_21", "rows[7].digital": "pspp3_sel_22", "rows[7].ket": "pspp3_sel_23", "rows[8].cetak": "pspp3_sel_24", "rows[8].digital": "pspp3_sel_25", "rows[8].ket": "pspp3_sel_26", "rows[9].cetak": "pspp3_sel_27", "rows[9].digital": "pspp3_sel_28", "rows[9].ket": "pspp3_sel_29", "nomor": "pspp3_nomor", "hari": "pspp3_hari", "tanggal": "pspp3_tanggal", "bulan": "pspp3_bulan", "tahun": "pspp3_tahun", "pukul": "pspp3_pukul", "jenis_dok": "pspp3_identitas", "sebagai": "pspp3_penyerah", "nama_list[0]": "", "diserahkan_oleh": "", "rows[0].jenis": "", "rows[0].ket": "", "rows[1].jenis": "", "rows[2].jenis": "", "rows[3].jenis": "", "rows[4].jenis": "", "rows[5].jenis": "", "rows[6].jenis": "", "rows[7].jenis": "pspp3_sel_31", "rows[8].jenis": "", "rows[9].jenis": "", "cara_serah": "", "menyerahkan_nama": "", "petugas_nama": "" }, "PSPP4": { "rows[0].cetak": "pspp4_sel_1", "rows[0].digital": "pspp4_sel_2", "rows[1].cetak": "pspp4_sel_3", "rows[1].digital": "pspp4_sel_4", "rows[2].cetak": "pspp4_sel_5", "rows[2].digital": "pspp4_sel_6", "rows[3].cetak": "pspp4_sel_7", "rows[3].digital": "pspp4_sel_8", "rows[4].cetak": "pspp4_sel_9", "rows[4].digital": "pspp4_sel_10", "rows[5].cetak": "pspp4_sel_11", "rows[5].digital": "pspp4_sel_12", "rows[6].cetak": "pspp4_sel_13", "rows[6].digital": "pspp4_sel_14", "rows[7].cetak": "pspp4_sel_15", "rows[7].digital": "pspp4_sel_16", "rows[8].cetak": "pspp4_sel_17", "rows[8].digital": "pspp4_sel_18", "hari": "pspp4_hari", "tanggal": "pspp4_tanggal", "bulan": "pspp4_bulan", "tahun": "pspp4_tahun", "pukul": "pspp4_pukul", "nomor_tt": "pspp4_nomor_terima", "status_hasil": "pspp4_perbaikan", "tanggal_batas": "pspp4_tanggal_penyerahan", "instansi": "pspp4_provinsi_2", "rows[0].jenis": "", "rows[0].status": "", "rows[1].jenis": "", "rows[1].status": "", "rows[2].jenis": "", "rows[2].status": "", "rows[3].jenis": "", "rows[3].status": "", "rows[4].jenis": "", "rows[4].status": "pspp4_sel_19", "rows[5].jenis": "pspp4_sel_20", "rows[5].status": "", "rows[6].jenis": "pspp4_kabupaten_2", "rows[6].status": "", "rows[7].jenis": "", "rows[7].status": "", "rows[8].jenis": "", "rows[8].status": "", "perbaikan_materiel": "", "jabatan_ttd": "", "nama_ttd": "" }, "PSPP5": { "rows[0].cetak": "pspp5_sel_1", "rows[0].digital": "pspp5_sel_2", "rows[1].cetak": "pspp5_sel_3", "rows[1].digital": "pspp5_sel_4", "rows[2].cetak": "pspp5_sel_5", "rows[2].digital": "pspp5_sel_6", "rows[3].cetak": "pspp5_sel_7", "rows[3].digital": "pspp5_sel_8", "rows[4].cetak": "pspp5_sel_9", "rows[4].digital": "pspp5_sel_10", "rows[5].cetak": "pspp5_sel_11", "rows[5].digital": "pspp5_sel_12", "rows[6].cetak": "pspp5_sel_13", "rows[6].digital": "pspp5_sel_14", "rows[7].cetak": "pspp5_sel_15", "rows[7].digital": "pspp5_sel_16", "rows[8].cetak": "pspp5_sel_17", "rows[8].digital": "pspp5_sel_18", "hari": "pspp5_hari", "tanggal": "pspp5_tanggal", "bulan": "pspp5_bulan", "tahun": "pspp5_tahun", "pukul": "pspp5_pukul", "nomor_tt": "pspp5_nomor_terima", "memenuhi": "pspp5_catatan", "instansi": "pspp5_provinsi", "rows[0].jenis": "", "rows[0].status": "", "rows[1].jenis": "", "rows[1].status": "", "rows[2].jenis": "", "rows[2].status": "", "rows[3].jenis": "", "rows[3].status": "", "rows[4].jenis": "", "rows[4].status": "pspp5_sel_19", "rows[5].jenis": "pspp5_sel_20", "rows[5].status": "", "rows[6].jenis": "", "rows[6].status": "", "rows[7].jenis": "", "rows[7].status": "", "rows[8].jenis": "", "rows[8].status": "", "register": "", "catatan": "", "jabatan_ttd": "", "nama_ttd": "" }, "PSPP6": { "tanggal": "pspp6_auto_2", "tahun": "tahun_perbawaslu", "tanggal_ttd": "pspp6_auto_9", "ba_verif": "pspp6_auto_1", "bulan": "pspp6_auto_3", "nomor_tt": "pspp6_kolom_1", "p1_nama": "pspp6_kolom_2", "p1_wn": "pspp6_kolom_3", "p1_alamat": "pspp6_kolom_4", "p1_telp": "pspp6_kolom_5", "p1_email": "pspp6_kolom_6", "p2_nama": "pspp6_kolom_7", "p2_wn": "pspp6_kolom_8", "p2_alamat": "pspp6_kolom_9", "p2_telp": "pspp6_kolom_10", "p2_email": "pspp6_auto_5", "syarat": "pspp6_auto_6", "status_reg": "pspp6_auto_7", "instansi": "pspp6_auto_8", "pasal": "", "perbawaslu_no": "", "perbawaslu_tahun": "", "nomor_reg": "", "nama_ttd": "" }, "PSPP7": { "bulan": "pspp7_auto_2", "nomor_tt": "pspp7_auto_4", "p1_nama": "pspp7_kolom_1", "p1_wn": "pspp7_kolom_2", "p1_alamat": "pspp7_kolom_3", "p1_telp": "pspp7_kolom_4", "p1_email": "pspp7_kolom_5", "p2_nama": "pspp7_kolom_6", "p2_wn": "pspp7_kolom_7", "p2_alamat": "pspp7_kolom_8", "p2_telp": "pspp7_kolom_9", "p2_email": "pspp7_kolom_10", "tanggal_ttd": "pspp7_auto_5", "tanggal": "pspp7_auto_1", "tahun": "pspp7_auto_3", "nama_ttd": "" }, "PSPP10": { "nomor_reg": "pspp10_r1_no", "kota": "pspp10_auto_2", "pihak": "pspp10_auto_3", "rows[0].nama": "pspp10_r1_nama_bukti", "rows[0].ket": "pspp10_r2_nama_bukti", "rows[1].nama": "pspp10_r2_keterangan", "rows[1].ket": "pspp10_r3_no", "rows[2].nama": "pspp10_r3_nama_bukti", "rows[2].ket": "pspp10_r3_keterangan", "tanggal_ttd": "pspp10_r4_keterangan", "nama_ttd": "pspp10_r5_no" }, "PSPP11": { "nomor_reg": "pspp11_auto_12", "p1_nama": "pspp11_kolom_1", "p1_wn": "pspp11_kolom_2", "p1_alamat": "pspp11_kolom_3", "p1_telp": "pspp11_kolom_4", "p2_nama": "pspp11_kolom_6", "p2_wn": "pspp11_kolom_7", "p2_alamat": "pspp11_kolom_8", "p2_telp": "pspp11_kolom_9", "tgl_permohonan_pt": "pspp11_auto_4", "kuasa_kepada": "pspp11_auto_5", "no_panggilan": "pspp11_auto_7", "tgl_panggilan": "pspp11_auto_8", "no_tt_surat": "pspp11_auto_9", "tgl_tt_surat": "pspp11_auto_10", "pasal": "nomor_perbawaslu", "perbawaslu_tahun": "pspp11_auto_11", "kesimpulan[0]": "kesimpulan_1", "kesimpulan[1]": "pspp11_auto_20", "anggota_3": "pspp11_auto_40", "instansi": "pspp11_auto_48", "hari_baca": "pspp11_auto_34", "tgl_baca": "pspp11_auto_35", "bln_baca": "pspp11_auto_36", "thn_baca": "pspp11_auto_37", "anggota_1": "pspp11_auto_38", "anggota_2": "pspp11_auto_39", "majelis_pengganti": "pspp11_auto_51", "sekretaris": "pspp11_auto_52", "p1_email": "pspp11_kolom_5", "p2_email": "", "perbawaslu_no": "pspp11_auto_13", "hari_pleno": "", "tgl_pleno": "", "bln_pleno": "pspp11_auto_23", "thn_pleno": "pspp11_auto_24", "nip_sekretaris": "pspp11_auto_43" }, "PSPP12": { "tanggal": "pspp12_auto_3", "bulan": "pspp12_auto_4", "tahun": "pspp12_auto_5", "nomor_reg": "pspp12_auto_6", "p1_nama": "pspp12_kolom_1", "p1_wn": "pspp12_kolom_2", "p1_alamat": "pspp12_kolom_3", "p1_telp": "pspp12_kolom_4", "p2_nama": "pspp12_kolom_6", "p2_wn": "pspp12_kolom_7", "p2_alamat": "pspp12_kolom_8", "p2_telp": "pspp12_kolom_9", "status": "nomor_perbawaslu", "perbawaslu_tahun": "tahun_perbawaslu", "tanggal_ttd": "pspp12_auto_7", "instansi": "pspp12_auto_1", "p1_email": "", "p2_email": "", "perbawaslu_no": "", "nama_ttd": "" }, "PSPP13": { "lampiran": "pspp13_kolom_2", "kepada": "pspp13_auto_1", "memanggil": "pspp13_auto_5", "sebagai": "pspp13_auto_6", "acara": "hari_tanggal", "waktu": "waktu", "tempat": "tempat", "agenda": "agenda", "nomor": "pspp13_kolom_1", "perihal": "", "di": "pspp13_auto_3", "instansi": "pspp13_auto_4", "nomor_reg": "", "hari_tgl": "", "jabatan_ttd": "", "nama_ttd": "", "nip_ttd": "" }, "PSPP14": { "nomor_reg": "pspp14_auto_1", "rows[1].hari_tgl": "pspp14_r3_hari_tanggal", "rows[0].hari_tgl": "pspp14_r1_hari_tanggal", "rows[0].jam": "pspp14_r1_jam", "rows[0].pimpinan": "pspp14_r1_pimpinan", "rows[0].agenda": "pspp14_r1_agenda", "rows[0].tempat": "pspp14_r1_tempat", "rows[1].jam": "pspp14_r2_jam", "rows[1].pimpinan": "pspp14_r2_pimpinan", "rows[1].agenda": "pspp14_r2_agenda", "rows[1].tempat": "pspp14_r2_tempat", "tanggal_ttd": "", "jabatan_ttd": "pspp14_r3_jam", "nama_ttd": "pspp14_r3_pimpinan", "nip_ttd": "pspp14_r3_agenda" }, "PSPP15": { "hari": "pspp15_auto_1", "tanggal": "pspp15_auto_2", "bulan": "pspp15_auto_3", "tahun": "pspp15_auto_4", "pukul": "pspp15_auto_5", "nama_ahli": "pspp15_auto_6", "agama": "pspp15_auto_7", "nomor_reg": "pspp15_auto_8", "jenis_sumpah": "" }, "PSPP16": { "hari": "pspp16_auto_1", "tanggal": "pspp16_auto_2", "bulan": "pspp16_auto_3", "tahun": "pspp16_auto_4", "pukul": "pspp16_auto_5", "nama_saksi": "pspp16_auto_6", "agama": "pspp16_auto_7", "nomor_reg": "pspp16_auto_8", "jenis_sumpah": "" }, "PSPP17": { "nomor_reg": "pspp17_auto_1", "hari": "pspp17_auto_2", "tanggal": "pspp17_auto_3", "bulan": "pspp17_auto_4", "tahun": "pspp17_auto_5", "pimpinan1": "pspp17_kolom_2", "pimpinan2": "pspp17_kolom_3", "pimpinan3": "pspp17_kolom_4", "pemohon_hadir[0]": "pemohon_mediasi_a", "pemohon_hadir[1]": "pemohon_mediasi_b", "termohon_hadir[0]": "termohon_mediasi_a", "termohon_hadir[1]": "termohon_mediasi_b", "status_sepakat": "catatan_proses_mediasi", "hasil_sepakat[1]": "pspp17_auto_8", "hasil_sepakat[0]": "", "ttd_pimpinan": "", "ttd_sekretaris": "", "nip_sekretaris": "", "ttd_pemohon": "", "ttd_termohon": "" }, "PSPP18": { "nomor_reg": "pspp18_auto_1", "hari": "hari_tanggal_mediasi", "bulan": "pspp18_auto_2", "ketua_majelis": "pspp18_kolom_2", "anggota1": "pspp18_kolom_3", "anggota2": "pspp18_kolom_4", "pemohon_hadir[0]": "pemohon_mediasi_a", "pemohon_hadir[1]": "pemohon_mediasi_b", "termohon_hadir[0]": "termohon_mediasi_a", "saksi_pemohon[0]": "saksi_pemohon_a", "saksi_pemohon[1]": "saksi_pemohon_b", "saksi_termohon[0]": "saksi_termohon_a", "saksi_pt[0]": "saksi_pihak_terkait_a", "tanggal": "", "tahun": "", "ttd_sekretaris": "", "nip_sekretaris": "" }, "PSPP19": { "nomor_reg": "pspp19_auto_1", "p1_pek": "penerima_kuasa_pemohon_1", "kesepakatan[1]": "penerima_kuasa_pemohon_2", "perbawaslu_no": "pspp19_auto_8", "perbawaslu_tahun": "pspp19_auto_22", "kpu_nama": "pspp19_auto_23", "hari_pleno": "pspp19_auto_27", "tgl_pleno": "pspp19_auto_28", "bln_pleno": "pspp19_auto_29", "thn_pleno": "pspp19_auto_30", "anggota1": "pspp19_auto_50", "ketua": "pspp19_auto_51", "anggota2": "pspp19_auto_52", "hari_baca": "pspp19_auto_46", "tgl_baca": "pspp19_auto_47", "bln_baca": "pspp19_auto_48", "thn_baca": "pspp19_auto_49", "sekretaris": "pspp19_auto_65", "p1_nama": "pspp19_auto_2", "p1_wn": "pspp19_auto_4", "p1_alamat": "pspp19_auto_5", "kuasa_pemohon[0]": "pspp19_auto_6", "kantor_pemohon": "pspp19_auto_7", "alamat_kantor_p": "", "skk_p_no": "pspp19_auto_9", "skk_p_tgl": "pspp19_auto_10", "sk_kpu_no": "pspp19_auto_12", "sk_kpu_tentang": "pspp19_auto_13", "sk_kpu_tgl": "pspp19_auto_14", "kpu_kedudukan": "pspp19_auto_16", "kuasa_termohon[0]": "pspp19_auto_17", "kantor_termohon": "pspp19_auto_18", "alamat_kantor_t": "pspp19_auto_19", "skk_t_no": "pspp19_auto_20", "skk_t_tgl": "pspp19_auto_21", "ba_mediasi_tgl": "", "kesepakatan[0]": "pspp19_auto_24", "nip_sekretaris": "" }, "PSPP20": { "instansi": "pspp20_kolom_1", "p1_pek": "pspp20_kolom_2", "p1_wn": "pspp20_kolom_3", "p1_alamat": "pspp20_kolom_4", "no_panggilan": "nomor_surat_panggilan", "tgl_panggilan": "tanggal_surat_panggilan", "bln_panggilan": "pspp20_auto_1", "thn_panggilan": "bulan_tahun_surat_panggilan", "no_tt_surat": "nomor_surat_tanda_terima", "tgl_tt_surat": "tanggal_tanda_terima", "bln_tt_surat": "bulan_tanda_terima", "thn_tt_surat": "tahun_tanda_terima", "ketua": "alasan_gugur_2", "anggota2": "kesimpulan_3", "nomor_reg": "", "p1_nama": "pspp20_kolom_6", "alasan_gugur[0]": "", "kesimpulan[0]": "", "hari_pleno": "", "tgl_pleno": "", "bln_pleno": "", "thn_pleno": "", "anggota1": "", "sekretaris": "", "nip_sekretaris": "" }, "PSPP21": { "nomor_reg": "pspp21_auto_4", "instansi": "pspp21_auto_84", "status_pemohon": "pspp21_auto_6", "sk_kpu_no": "pspp21_auto_16", "sk_kpu_tentang": "pspp21_auto_17", "sk_kpu_tgl": "pspp21_auto_18", "tgl_pengajuan": "pspp21_auto_24", "tgl_register": "pspp21_auto_32", "bln_pleno": "pspp21_auto_33", "thn_pleno": "pspp21_auto_34", "anggota1": "nama_anggota_majelis_1", "ketua": "pspp21_auto_58", "anggota2": "pspp21_auto_59", "tgl_baca": "pspp21_auto_60", "thn_baca": "pspp21_auto_61", "sekretaris": "nama_sekretaris_ttd", "p1_nama": "", "p1_pek": "", "p1_wn": "", "p1_alamat": "pspp21_auto_7", "partai": "pspp21_auto_8", "kpu_nama": "pspp21_auto_10", "pokok_pemohon": "", "jawaban_termohon": "", "bukti_p[0].nama": "pspp21_auto_19", "bukti_p[0].ket": "pspp21_auto_20", "bukti_t[0].nama": "pspp21_auto_21", "bukti_t[0].ket": "pspp21_auto_22", "bukti_pt[0].nama": "pspp21_auto_23", "bukti_pt[0].ket": "", "tgl_kesimpulan": "pspp21_auto_25", "lama_mediasi": "pspp21_auto_27", "tgl_mediasi": "pspp21_auto_28", "pendapat_majelis": "pspp21_auto_29", "perbawaslu_no": "pspp21_auto_30", "perbawaslu_tahun": "pspp21_auto_31", "perintah_petitum": "", "hari_pleno": "pspp21_auto_36", "tgl_pleno": "pspp21_auto_37", "hari_baca": "pspp21_auto_43", "bln_baca": "pspp21_auto_45", "nip_sekretaris": "pspp21_auto_53" }, "PSPP22": { "tempat_kejadian": "pspp22_kolom_1", "ttd_pemohon": "pspp22_kolom_2", "ttd_termohon": "pspp22_kolom_3", "tanggal": "pspp22_tanggal", "p_nama": "", "p_ktp": "pspp22_ktp_pemohon", "p_skk": "pspp22_surat_kuasa_pemohon", "t_nama": "", "t_ktp": "pspp22_ktp_termohon", "t_skk": "pspp22_surat_kuasa_termohon", "masalah[0]": "pspp22_permasalahan_1", "tanggapan[0]": "pspp22_permasalahan_2", "bukti[0]": "pspp22_permasalahan_3", "status_hasil": "pspp22_hasil", "disepakati[0]": "pspp22_permasalahan_5", "putusan_pengawas[0]": "pspp22_tanggapan_1", "ttd_ketua": "pspp22_tanggapan_4" }, "PSPP23": { "instansi": "pspp23_auto_1", "p1_nama": "pspp23_auto_3", "sk_kpu_no": "pspp23_auto_4", "tgl_pleno": "pspp23_auto_6", "thn_pleno": "pspp23_auto_18", "anggota1": "pspp23_auto_24", "ketua": "pspp23_auto_25", "anggota2": "pspp23_auto_26", "tgl_baca": "pspp23_auto_22", "thn_baca": "pspp23_auto_23", "sekretaris": "pspp23_auto_30", "nomor_reg": "", "p1_pek": "", "p1_wn": "pspp23_auto_5", "p1_alamat": "", "kpu_nama": "pspp23_auto_7", "sk_kpu_tentang": "pspp23_auto_9", "sk_kpu_tgl": "pspp23_auto_10", "kpu_kedudukan": "pspp23_auto_12", "perintah_petitum": "pspp23_auto_15", "hari_pleno": "pspp23_auto_17", "bln_pleno": "", "hari_baca": "", "bln_baca": "", "nip_sekretaris": "pspp23_auto_36" } };

  // src/lib/core/dom-input.js
  var dom_input_exports = {};
  __export(dom_input_exports, {
    PENANDA_KURSOR: () => PENANDA_KURSOR,
    aktifkanLembarEditable: () => aktifkanLembarEditable,
    attachDotFieldBehavior: () => attachDotFieldBehavior,
    attachPsppFieldBehavior: () => attachPsppFieldBehavior,
    attachSheetPasteCleanup: () => attachSheetPasteCleanup,
    cariEditingHost: () => cariEditingHost,
    isianKosong: () => isianKosong,
    jagaPenandaKursor: () => jagaPenandaKursor,
    letakkanKursorDiAkhir: () => letakkanKursorDiAkhir,
    normalizeDotField: () => normalizeDotField,
    pasangKursorDiIsian: () => pasangKursorDiIsian,
    rapikanPenandaKursor: () => rapikanPenandaKursor,
    siapkanIsianUntukKursor: () => siapkanIsianUntukKursor,
    simpanKetikkanPratinjauSekarang: () => simpanKetikkanPratinjauSekarang,
    sisipkanBarisBaruDiIsian: () => sisipkanBarisBaruDiIsian,
    snapshotHTMLDariLembar: () => snapshotHTMLDariLembar
  });

  // src/lib/core/evidence-stamp.js
  var evidence_stamp_exports = {};
  __export(evidence_stamp_exports, {
    STEMPEL_SVG_HTML: () => STEMPEL_SVG_HTML,
    cariSlotStempel: () => cariSlotStempel,
    getGambarStempelHTML: () => getGambarStempelHTML,
    handleCustomStampUpload: () => handleCustomStampUpload,
    handleEvidenceImageUpload: () => handleEvidenceImageUpload,
    handleStampModeChange: () => handleStampModeChange,
    insertDriveLinkIntoActiveSheet: () => insertDriveLinkIntoActiveSheet,
    lepaskanStempelDariHTML: () => lepaskanStempelDariHTML,
    removeEvidenceImage: () => removeEvidenceImage,
    renderEvidenceImageThumbnails: () => renderEvidenceImageThumbnails,
    setSyncEvidenceImagesToFields: () => setSyncEvidenceImagesToFields,
    setToggleAttachedImagesOnSheet: () => setToggleAttachedImagesOnSheet,
    sinkronkanPilihanStempel: () => sinkronkanPilihanStempel,
    syncEvidenceImagesToFields: () => syncEvidenceImagesToFields,
    syncVideoDriveLinkToForms: () => syncVideoDriveLinkToForms,
    terapkanStempelPadaHTML: () => terapkanStempelPadaHTML,
    toggleAttachedImagesOnSheet: () => toggleAttachedImagesOnSheet
  });
  var STEMPEL_SVG_HTML = `
            <svg width="86" height="86" viewBox="0 0 120 120" style="opacity:0.88;" xmlns="http://www.w3.org/2000/svg">
                <circle cx="60" cy="60" r="57" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>
                <circle cx="60" cy="60" r="52" fill="none" stroke="#1d4ed8" stroke-width="1"/>
                <text x="60" y="34" font-family="Arial, sans-serif" font-size="6.2" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="0.3">BADAN PENGAWAS PEMILU</text>
                <line x1="14" y1="45" x2="106" y2="45" stroke="#1d4ed8" stroke-width="1.2"/>
                <text x="60" y="66" font-family="Arial, sans-serif" font-size="13" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="1">BAWASLU</text>
                <line x1="14" y1="75" x2="106" y2="75" stroke="#1d4ed8" stroke-width="1.2"/>
                <text x="60" y="97" font-family="Arial, sans-serif" font-size="6.2" font-weight="bold" fill="#1d4ed8" text-anchor="middle" letter-spacing="0.3">KOTA PASURUAN</text>
            </svg>
        `;
  function getGambarStempelHTML() {
    const mode = appState.stampMode || "box";
    if (mode === "official") return STEMPEL_SVG_HTML;
    if (mode === "custom" && appState.customStampDataUrl) {
      return `<img src="${appState.customStampDataUrl}" alt="Stempel" style="opacity:0.9;" />`;
    }
    return "";
  }
  function terapkanStempelPadaHTML(html) {
    if (!html) return html;
    if (!/data-stamp-slot|b1-cap-circle|>CAP<|height:48px/.test(html)) return html;
    const wadah = document.createElement("div");
    wadah.innerHTML = html;
    const slot = cariSlotStempel(wadah);
    if (slot.length === 0) return html;
    const mode = appState.stampMode || "box";
    const gambar = getGambarStempelHTML();
    slot.forEach((el) => {
      el.classList.remove("stamp-terisi", "stamp-disembunyikan");
      el.innerHTML = "";
      if (mode === "none") {
        el.classList.add("stamp-disembunyikan");
      } else if (gambar) {
        el.innerHTML = gambar;
        el.classList.add("stamp-terisi");
      }
    });
    return wadah.innerHTML;
  }
  function cariSlotStempel(wadah) {
    const slot = Array.from(wadah.querySelectorAll("[data-stamp-slot], .b1-cap-circle"));
    wadah.querySelectorAll("div").forEach((el) => {
      if (el.children.length === 0 && el.textContent.trim() === "CAP") {
        el.classList.add("stamp-slot");
        slot.push(el);
      }
    });
    wadah.querySelectorAll('[data-field="penerima"]').forEach((nama) => {
      const kakak = nama.previousElementSibling;
      if (!kakak || slot.includes(kakak)) return;
      const gaya = kakak.getAttribute("style") || "";
      if (kakak.tagName === "DIV" && !kakak.textContent.trim() && /height:\s*48px/.test(gaya)) {
        kakak.classList.add("stamp-slot");
        slot.push(kakak);
      }
    });
    return slot;
  }
  function lepaskanStempelDariHTML(html) {
    if (!html) return html;
    const bersih = window.bersihkanGayaLama(html);
    if (!/stamp-terisi|stamp-disembunyikan|Stempel|>CAP<|height:48px/.test(bersih)) return bersih;
    const wadah = document.createElement("div");
    wadah.innerHTML = bersih;
    cariSlotStempel(wadah).forEach((el) => {
      el.classList.remove("stamp-terisi", "stamp-disembunyikan");
      el.innerHTML = "";
    });
    return wadah.innerHTML;
  }
  function sinkronkanPilihanStempel() {
    const mode = appState.stampMode || "box";
    const sel = document.getElementById("printStampModeSelector");
    if (sel && sel.value !== mode) sel.value = mode;
    const uploadBtn = document.getElementById("customStampUploadBtn");
    if (uploadBtn) {
      if (mode === "custom") uploadBtn.classList.remove("hidden");
      else uploadBtn.classList.add("hidden");
    }
  }
  function handleStampModeChange(modeValue) {
    appState.stampMode = modeValue;
    sinkronkanPilihanStempel();
    window.renderSelectedPrintDocument();
    const api = window.sentraApi;
    if (api && typeof api.saveSettings === "function") {
      api.saveSettings({ stamp_mode: modeValue }).catch((err) => {
        console.error("[SENTRA] gagal menyimpan pilihan stempel:", err);
      });
    }
  }
  function handleCustomStampUpload(event) {
    const input = event.target;
    const file = input && input.files ? input.files[0] : null;
    if (!file) return;
    const api = window.sentraApi;
    if (!api || typeof api.uploadStamp !== "function") {
      const reader = new FileReader();
      reader.onload = function(e) {
        appState.customStampDataUrl = e.target.result;
        appState.stampMode = "custom";
        sinkronkanPilihanStempel();
        window.renderSelectedPrintDocument();
        showToast("Gambar stempel berhasil dipasang pada dokumen.");
        if (api && typeof api.saveSettings === "function") {
          api.saveSettings({ stamp_mode: "custom", stamp_custom: appState.customStampDataUrl }).catch((err) => showToast("Gagal menyimpan stempel: " + err.message));
        }
        if (input) input.value = "";
      };
      reader.onerror = function() {
        showToast("Gagal membaca berkas stempel.");
        if (input) input.value = "";
      };
      reader.readAsDataURL(file);
      return;
    }
    showToast("Mengunggah stempel...");
    api.uploadStamp(file).then(function(res) {
      if (!res || !res.ok || !res.url) {
        throw new Error(res && res.message || "Upload gagal.");
      }
      appState.customStampDataUrl = res.url;
      appState.stampMode = "custom";
      sinkronkanPilihanStempel();
      window.renderSelectedPrintDocument();
      showToast("Gambar stempel berhasil dipasang pada dokumen.");
    }).catch(function(err) {
      showToast("Gagal mengunggah stempel: " + (err && err.message ? err.message : err));
    }).finally(function() {
      if (input) input.value = "";
    });
  }
  function toggleAttachedImagesOnSheet() {
    let photoBox = document.getElementById("directWorkspaceAttachedPhotos");
    if (!photoBox) {
      const container = document.getElementById("directDocumentWorkspaceContainer");
      photoBox = document.createElement("div");
      photoBox.id = "directWorkspaceAttachedPhotos";
      photoBox.className = "hidden";
      if (container && container.parentNode) container.parentNode.insertBefore(photoBox, container.nextSibling);
      else if (container) container.appendChild(photoBox);
      else document.body.appendChild(photoBox);
    }
    const tampilkan = appState.evidenceImages.length > 0;
    if (tampilkan) {
      const chunks = [];
      for (let i = 0; i < appState.evidenceImages.length; i += 2) {
        chunks.push(appState.evidenceImages.slice(i, i + 2));
      }
      photoBox.classList.remove("hidden");
      photoBox.innerHTML = chunks.map((pasangan, sheetIdx) => `
                    <div class="f4-sheet mx-auto">
                        <span class="f4-sheet-badge no-print">Lampiran Foto Bukti (F4)</span>
                        <div style="font-weight:bold; font-size:12pt; margin-bottom:12px;">LAMPIRAN DOKUMENTASI GAMBAR BUKTI:</div>
                        <div style="display:grid; grid-template-columns:1fr; gap:8px;">
                            ${pasangan.map((img, i) => {
        const nomor = sheetIdx * 2 + i + 1;
        return `
                                <div style="border:1px solid #000; padding:6px; text-align:center; break-inside:avoid;">
                                    <img src="${img.dataUrl}" style="width:100%; height:130mm; max-height:130mm; object-fit:contain; margin:0 auto;" />
                                    <div style="font-size:10.5pt; margin-top:4px;">Bukti Gambar ${nomor}: ${img.name}</div>
                                </div>`;
      }).join("")}
                        </div>
                    </div>
                `).join("");
    } else {
      photoBox.classList.add("hidden");
      photoBox.innerHTML = "";
    }
    window.renderLanjutSimpanPanel();
  }
  function insertDriveLinkIntoActiveSheet() {
    const link = document.getElementById("evidence_video_drive_link")?.value.trim();
    if (!link) {
      showToast("Masukkan link Google Drive terlebih dahulu.");
      return;
    }
    appState.evidenceVideoDriveLink = link;
    const container = document.getElementById("directDocumentWorkspaceContainer");
    if (container) {
      const targetB = container.querySelector('[data-field="bukti_b"]');
      if (targetB) {
        targetB.innerText = `Video Dokumentasi (Link Google Drive: ${link})`;
      } else {
        const p = document.createElement("p");
        p.style.fontSize = "12pt";
        p.style.marginTop = "8px";
        p.innerHTML = `<strong>Bukti Video (Google Drive):</strong> ${link}`;
        const lastSheet = container.querySelector(".f4-sheet:last-child") || container;
        lastSheet.appendChild(p);
      }
    }
    showToast("Link Google Drive Video berhasil ditempelkan ke lembar formulir!");
  }
  function handleEvidenceImageUpload(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = function(e) {
        appState.evidenceImages.push({
          name: file.name,
          dataUrl: e.target.result
        });
        renderEvidenceImageThumbnails();
        syncEvidenceImagesToFields();
      };
      reader.readAsDataURL(file);
    });
    showToast(`${files.length} gambar bukti berhasil diunggah!`);
  }
  function renderEvidenceImageThumbnails() {
    const container = document.getElementById("evidenceImagesPreviewList");
    if (!container) return;
    container.innerHTML = "";
    appState.evidenceImages.forEach((img, idx) => {
      const badge = document.createElement("div");
      badge.className = "relative group w-14 h-14 rounded border border-slate-300 overflow-hidden bg-slate-100";
      badge.innerHTML = `
                    <img src="${img.dataUrl}" alt="${img.name}" class="w-full h-full object-cover">
                    <button type="button" onclick="removeEvidenceImage(${idx})" class="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] flex items-center justify-center">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                `;
      container.appendChild(badge);
    });
  }
  function removeEvidenceImage(index) {
    appState.evidenceImages.splice(index, 1);
    renderEvidenceImageThumbnails();
    syncEvidenceImagesToFields();
  }
  function syncEvidenceImagesToFields() {
    const count = appState.evidenceImages.length;
    if (count > 0) {
      const names = appState.evidenceImages.map((i) => i.name).join(", ");
      const container = document.getElementById("directDocumentWorkspaceContainer");
      if (container) {
        const targetA = container.querySelector('[data-field="bukti_a"]');
        if (targetA) targetA.innerText = `Foto Dokumentasi Bukti (${count} Lembar: ${names})`;
      }
      toggleAttachedImagesOnSheet();
    }
  }
  function syncVideoDriveLinkToForms(linkValue) {
    appState.evidenceVideoDriveLink = linkValue.trim();
  }
  function setToggleAttachedImagesOnSheet(fn) {
    if (typeof fn === "function") toggleAttachedImagesOnSheet = fn;
  }
  function setSyncEvidenceImagesToFields(fn) {
    if (typeof fn === "function") syncEvidenceImagesToFields = fn;
  }

  // src/lib/core/dom-input.js
  var PENANDA_KURSOR = "\u200B";
  function isianKosong(el) {
    if (!el) return true;
    const teks = (el.textContent || "").replace(/[\u200B\u00a0\s]+/g, "");
    return teks === "";
  }
  function siapkanIsianUntukKursor(el) {
    if (!el) return;
    if (!isianKosong(el)) return;
    if (el.textContent !== PENANDA_KURSOR) el.textContent = PENANDA_KURSOR;
    el.setAttribute("data-kosong", "1");
  }
  function cariEditingHost(el) {
    let simpul = el;
    while (simpul && simpul.parentElement && simpul.parentElement.isContentEditable) {
      simpul = simpul.parentElement;
    }
    return simpul;
  }
  function letakkanKursorDiAkhir(el) {
    const sel = window.getSelection();
    if (!sel) return;
    const rentang = document.createRange();
    rentang.selectNodeContents(el);
    rentang.collapse(false);
    sel.removeAllRanges();
    sel.addRange(rentang);
  }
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
    if (!rentang.collapsed) rentang.deleteContents();
    const br = document.createElement("br");
    rentang.insertNode(br);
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
  function pasangKursorDiIsian(el, opsi) {
    if (!el) return;
    const diAkhir = !opsi || opsi.diAkhir !== false;
    const posisiX = opsi && typeof opsi.x === "number" ? opsi.x : null;
    const host = cariEditingHost(el);
    if (host && document.activeElement !== host) {
      if (!host.hasAttribute("tabindex")) host.setAttribute("tabindex", "-1");
      host.focus({ preventScroll: true });
    }
    if (isianKosong(el)) siapkanIsianUntukKursor(el);
    const sel = window.getSelection();
    if (!sel) return;
    const rentang = document.createRange();
    rentang.selectNodeContents(el);
    rentang.collapse(!diAkhir);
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
        }
      }
    }
    sel.removeAllRanges();
    sel.addRange(rentang);
  }
  function rapikanPenandaKursor(el) {
    const anak = el.firstChild;
    if (!anak || anak.nodeType !== 3) return;
    if (anak.nodeValue.charAt(0) !== PENANDA_KURSOR) return;
    if (anak.nodeValue.length <= 1) return;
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
      }
    }
  }
  function jagaPenandaKursor(el) {
    if (!el) return;
    rapikanPenandaKursor(el);
    if (isianKosong(el)) {
      siapkanIsianUntukKursor(el);
      pasangKursorDiIsian(el);
    } else {
      el.removeAttribute("data-kosong");
    }
  }
  function normalizeDotField(el) {
    if (!el) return;
    if (isianKosong(el)) {
      if (el.innerHTML !== "") el.innerHTML = "";
      el.removeAttribute("data-kosong");
    } else {
      el.removeAttribute("data-kosong");
    }
  }
  function attachDotFieldBehavior(root) {
    const scope = root || document;
    const FIELD_SEL = ".b1-dot-field, .pspp-doc .pspp-field, .pspp-doc .pspp-blank";
    scope.querySelectorAll(FIELD_SEL).forEach((el) => {
      el.setAttribute("contenteditable", "true");
    });
    const wadah = cariEditingHost(scope) || scope;
    if (!wadah || !wadah.dataset || wadah.dataset.dotDelegasi === "1") return;
    wadah.dataset.dotDelegasi = "1";
    const isianDari = (event) => {
      const langsung = event.target && event.target.closest ? event.target.closest(FIELD_SEL) : null;
      if (langsung) return langsung;
      const sel = window.getSelection();
      if (!sel || !sel.anchorNode) return null;
      let simpul = sel.anchorNode;
      if (simpul.nodeType === 3) simpul = simpul.parentElement;
      if (!simpul || !simpul.closest) return null;
      const isian = simpul.closest(FIELD_SEL);
      return isian && wadah.contains(isian) ? isian : null;
    };
    wadah.addEventListener("input", (event) => {
      const isian = isianDari(event);
      if (isian) jagaPenandaKursor(isian);
      wadah.querySelectorAll(FIELD_SEL).forEach((field) => {
        if (!isianKosong(field)) field.removeAttribute("data-kosong");
      });
    });
    wadah.addEventListener("paste", (event) => {
      const isian = isianDari(event);
      if (!isian) return;
      event.preventDefault();
      const text = (event.clipboardData || window.clipboardData)?.getData("text") || "";
      document.execCommand("insertText", false, text);
    });
    wadah.addEventListener("keydown", (event) => {
      const isian = isianDari(event);
      if (!isian) return;
      if (event.key === "Enter") {
        event.preventDefault();
        sisipkanBarisBaruDiIsian(isian);
        return;
      }
      if (event.key !== "Backspace" && event.key !== "Delete") return;
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;
      const rentang = sel.getRangeAt(0);
      if (!isian.contains(rentang.startContainer)) return;
      if (!rentang.collapsed) return;
      const terlihat = (isian.textContent || "").replace(/\u200B/g, "");
      if (terlihat.length > 1) return;
      event.preventDefault();
      isian.innerHTML = "";
      siapkanIsianUntukKursor(isian);
      pasangKursorDiIsian(isian);
      isian.dispatchEvent(new Event("input", { bubbles: true }));
    });
    wadah.addEventListener("focusout", (event) => {
      const isian = isianDari(event);
      if (!isian) return;
      if (isianKosong(isian)) isian.innerHTML = "";
      isian.removeAttribute("data-kosong");
    });
    wadah.addEventListener("mousedown", (event) => {
      if (event.button !== 0) return;
      let isian = event.target && event.target.closest ? event.target.closest(FIELD_SEL) : null;
      if (!isian) {
        wadah.querySelectorAll(FIELD_SEL).forEach((k) => {
          if (isian) return;
          const r = k.getBoundingClientRect();
          if (event.clientX >= r.left - 4 && event.clientX <= r.right + 4 && event.clientY >= r.top - 4 && event.clientY <= r.bottom + 4) isian = k;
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
    window.kunciLebarFieldPspp(scope);
    return attachDotFieldBehavior(scope);
  }
  function attachSheetPasteCleanup(container) {
    if (!container || container.dataset.pasteBersih === "1") return;
    container.dataset.pasteBersih = "1";
    container.addEventListener("paste", (event) => {
      if (event.target.closest && event.target.closest(".pspp-field, .pspp-blank, .b1-dot-field")) {
        return;
      }
      const teks = (event.clipboardData || window.clipboardData)?.getData("text/plain");
      if (teks == null) return;
      event.preventDefault();
      const bagian = teks.split(/\r?\n/);
      bagian.forEach((baris, i) => {
        if (i > 0) document.execCommand("insertLineBreak");
        if (baris) document.execCommand("insertText", false, baris);
      });
    });
  }
  function snapshotHTMLDariLembar(container) {
    if (!container) return "";
    const salinan = container.cloneNode(true);
    salinan.querySelectorAll("." + KELAS_TOMBOL_HAPUS_BARIS).forEach((el) => el.remove());
    return salinan.innerHTML.replace(/\u200B/g, "").replace(/\s+data-kosong="1"/g, "").replace(/\s+tabindex="-1"/g, "");
  }
  function aktifkanLembarEditable(container) {
    if (!container) return;
    container.contentEditable = "true";
    container.setAttribute("spellcheck", "false");
    attachDotFieldBehavior(container);
    attachPsppFieldBehavior(container);
    attachSheetPasteCleanup(container);
    if (container.dataset.simpanKetikPratinjau === "1") return;
    container.dataset.simpanKetikPratinjau = "1";
    let timer = null;
    container.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const rec = container.id === "archivePreviewSheet" ? appState.archives.find((r) => r.id === appState.previewRecordId) : appState.archives.find((r) => r.id === appState.selectedPrintRecordId) || appState.archives.filter((r) => r.model === appState.activePrintModel)[0];
        if (!rec) return;
        if (!rec.data) rec.data = {};
        rec.data.directSheetHTML = lepaskanStempelDariHTML(
          snapshotHTMLDariLembar(container)
        );
      }, 250);
    });
  }
  function simpanKetikkanPratinjauSekarang() {
    const pasangan = [
      {
        id: "a4DocumentCanvas",
        ambil: () => appState.archives.find((r) => r.id === appState.selectedPrintRecordId) || appState.archives.filter((r) => r.model === appState.activePrintModel)[0]
      },
      {
        id: "archivePreviewSheet",
        ambil: () => appState.archives.find((r) => r.id === appState.previewRecordId)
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

  // src/lib/core/dst-behaviors.js
  var dst_behaviors_exports = {};
  __export(dst_behaviors_exports, {
    BATAS_TEKS_BARIS_DST: () => BATAS_TEKS_BARIS_DST,
    POLA_BARIS_DST: () => POLA_BARIS_DST,
    attachDstAutoBehavior: () => attachDstAutoBehavior,
    bacaBarisDst: () => bacaBarisDst,
    barisDstDiKursor: () => barisDstDiKursor,
    barisDstKosong: () => barisDstKosong,
    batalkanDstOtomatis: () => batalkanDstOtomatis,
    bersihkanIsianBaris: () => bersihkanIsianBaris,
    dstAutoSeq: () => dstAutoSeq,
    dstPristin: () => dstPristin,
    jagaKursorDiBaris: () => jagaKursorDiBaris,
    lepasKataDst: () => lepasKataDst,
    membungkusBarisDst: () => membungkusBarisDst,
    naikkanNomorBaris: () => naikkanNomorBaris,
    nomorBarisBerikutnya: () => nomorBarisBerikutnya,
    pindahkanDstKeBarisBerikut: () => pindahkanDstKeBarisBerikut,
    simpanPristinBarisDst: () => simpanPristinBarisDst
  });
  var dstPristin = /* @__PURE__ */ new WeakMap();
  var dstAutoSeq = 0;
  var POLA_BARIS_DST = /^(\d{1,3}|[A-Za-z])\.(\s*)([\s\S]*?)(dst)([\s*]*)([\s\S]*)$/i;
  var BATAS_TEKS_BARIS_DST = 300;
  function nomorBarisBerikutnya(tanda) {
    if (/^\d+$/.test(tanda)) return String(parseInt(tanda, 10) + 1);
    return String.fromCharCode(tanda.charCodeAt(0) + 1);
  }
  function membungkusBarisDst(el) {
    if (el.children.length < 2) return false;
    const anak = el.querySelectorAll("div, p, li, tr, td");
    for (let i = 0; i < anak.length; i++) {
      const t = (anak[i].textContent || "").replace(/[\u200B\u00A0]/g, " ").trim();
      if (!t || t.length > BATAS_TEKS_BARIS_DST) continue;
      const c = POLA_BARIS_DST.exec(t);
      if (c && !/dst/i.test(c[3]) && !/dst/i.test(c[6])) return true;
    }
    return false;
  }
  function bacaBarisDst(el) {
    if (!el || el.nodeType !== 1 || !el.textContent) return null;
    const teks = el.textContent.replace(/[\u200B\u00A0]/g, " ").trim();
    if (!teks || teks.length > BATAS_TEKS_BARIS_DST) return null;
    const cocok = POLA_BARIS_DST.exec(teks);
    if (!cocok) return null;
    if (/dst/i.test(cocok[3]) || /dst/i.test(cocok[6])) return null;
    if (membungkusBarisDst(el)) return null;
    const sisaKetik = (cocok[6] || "").trim();
    return {
      tanda: cocok[1],
      ekor: cocok[5] || "",
      // Isi baris = bagian antara nomor dan "dst", ditambah ketikan
      // yang jatuh setelah "dst" (bila petugas mengklik ujung baris).
      isi: (cocok[3] + " " + sisaKetik).replace(/[.\s]/g, "")
    };
  }
  function simpanPristinBarisDst(container) {
    if (!container) return;
    container.querySelectorAll("div, p, li, tr").forEach((el) => {
      if (dstPristin.has(el)) return;
      if (!bacaBarisDst(el)) return;
      dstPristin.set(el, el.outerHTML);
    });
  }
  function barisDstDiKursor(container) {
    const sel = window.getSelection();
    const simpul = sel && sel.anchorNode ? sel.anchorNode : null;
    if (!simpul || !container.contains(simpul)) return null;
    let el = simpul.nodeType === 3 ? simpul.parentElement : simpul;
    let naik = 0;
    while (el && el !== container && container.contains(el) && naik < 8) {
      const info = bacaBarisDst(el);
      if (info) return { baris: el, info };
      el = el.parentElement;
      naik++;
    }
    return null;
  }
  function barisDstKosong(el) {
    const teks = (el.textContent || "").replace(/[\u200B\u00A0]/g, " ").trim();
    return teks.replace(/^(\d{1,3}|[A-Za-z])\./, "").replace(/[.\s*]/g, "") === "";
  }
  function bersihkanIsianBaris(el) {
    el.querySelectorAll("[contenteditable], .pspp-field, .pspp-blank, .b1-dot-field").forEach((k) => {
      k.innerHTML = "";
      k.removeAttribute("data-kosong");
      k.removeAttribute("data-pspp-bound");
      k.removeAttribute("data-field");
      k.removeAttribute("tabindex");
    });
  }
  function naikkanNomorBaris(el, tanda) {
    const berikut = nomorBarisBerikutnya(tanda);
    const penelusur = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    let n;
    while (n = penelusur.nextNode()) {
      if (!/^\s*(\d{1,3}|[A-Za-z])\./.test(n.nodeValue)) continue;
      n.nodeValue = n.nodeValue.replace(/^(\s*)(\d{1,3}|[A-Za-z])\./, `$1${berikut}.`);
      return true;
    }
    return false;
  }
  function lepasKataDst(el) {
    const simpulTeks = [];
    const penelusur = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    let n;
    while (n = penelusur.nextNode()) simpulTeks.push(n);
    for (let i = simpulTeks.length - 1; i >= 0; i--) {
      const simpul = simpulTeks[i];
      const asli = simpul.nodeValue;
      let terakhir = null;
      const pencari = /dst/gi;
      let m;
      while (m = pencari.exec(asli)) terakhir = m;
      if (!terakhir) continue;
      const teksSesudah = simpulTeks.slice(i + 1).map((t) => t.nodeValue).join("");
      if (/dst/i.test(teksSesudah)) continue;
      const sebelum = asli.slice(0, terakhir.index);
      const sesudah = asli.slice(terakhir.index + 3);
      const adaTeksSebelumnya = simpulTeks.slice(0, i).some((t) => t.nodeValue.trim());
      let bersih;
      if (/^[.\s]*$/.test(sebelum)) {
        bersih = "";
      } else {
        bersih = sebelum.replace(/[.\s]+$/, " ");
        if (!adaTeksSebelumnya) {
          const penanda = /^\s*(\d{1,3}|[A-Za-z])\.\s*$/.exec(bersih);
          if (penanda) bersih = penanda[1] + ". ";
        }
      }
      const baru = bersih + sesudah;
      simpul.nodeValue = baru;
      const sel = window.getSelection();
      if (sel && sel.anchorNode === simpul) {
        try {
          const rentang = document.createRange();
          rentang.setStart(simpul, baru.length);
          rentang.collapse(true);
          sel.removeAllRanges();
          sel.addRange(rentang);
        } catch (_e) {
        }
      }
      return {
        simpul,
        // Posisi kata "dst" di dalam simpul ini sesudah dilepas.
        // Dipakai saat pembatalan untuk menaruh "dst" kembali di
        // tempat semula.
        posisi: bersih.length
      };
    }
    return null;
  }
  function pindahkanDstKeBarisBerikut(baris, info) {
    if (!baris || !baris.parentNode) return null;
    if (dstAutoState.has(baris)) return null;
    const pristin = dstPristin.get(baris);
    let salinan = null;
    if (pristin) {
      const tampung = document.createElement("div");
      tampung.innerHTML = pristin;
      salinan = tampung.firstElementChild;
    }
    if (!salinan) {
      salinan = baris.cloneNode(true);
      bersihkanIsianBaris(salinan);
    } else {
      salinan.querySelectorAll("[data-field]").forEach((k) => k.removeAttribute("data-field"));
      salinan.querySelectorAll("[data-kosong]").forEach((k) => k.removeAttribute("data-kosong"));
    }
    naikkanNomorBaris(salinan, info.tanda);
    const ekor = lepasKataDst(baris);
    if (!ekor) return null;
    baris.parentNode.insertBefore(salinan, baris.nextSibling);
    salinan.setAttribute("data-dst-auto-id", "dst-" + ++dstAutoSeq);
    if (!dstPristin.has(salinan)) dstPristin.set(salinan, salinan.outerHTML);
    dstAutoState.set(baris, { salinan, ekor });
    return ekor;
  }
  function jagaKursorDiBaris(baris, ekor) {
    const sel = window.getSelection();
    if (!sel) return;
    const simpulKursor = sel.anchorNode;
    const masihDiBaris = simpulKursor && (baris.contains(simpulKursor) || simpulKursor === baris);
    if (masihDiBaris && simpulKursor.nodeType === 3) return;
    const sasaran = baris.querySelector && baris.querySelector(".pspp-field, .pspp-blank, .b1-dot-field") || (ekor && ekor.simpul && ekor.simpul.isConnected ? ekor.simpul : null) || baris;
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
  function batalkanDstOtomatis(baris) {
    const state = dstAutoState.get(baris);
    if (!state) return false;
    if (!barisDstKosong(baris)) return false;
    const info = bacaBarisDst(state.salinan);
    if (!info || info.isi) return false;
    if (state.salinan.parentNode) state.salinan.parentNode.removeChild(state.salinan);
    if (state.ekor && state.ekor.simpul && state.ekor.simpul.isConnected) {
      try {
        const simpul = state.ekor.simpul;
        const isi = simpul.nodeValue || "";
        if (!/dst/i.test(isi)) {
          const posisi = Math.max(0, Math.min(state.ekor.posisi, isi.length));
          simpul.nodeValue = isi.slice(0, posisi) + "dst" + isi.slice(posisi);
          const sel = window.getSelection();
          if (sel) {
            const isian = baris.querySelector && baris.querySelector(".pspp-field, .pspp-blank, .b1-dot-field");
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
      }
    }
    dstAutoState.delete(baris);
    return true;
  }
  function attachDstAutoBehavior(container) {
    if (!container || container.dataset.dstAutoBound === "1") return;
    container.dataset.dstAutoBound = "1";
    container.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const kunci = event.key;
      if (typeof kunci !== "string" || kunci.length !== 1) return;
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount || !sel.isCollapsed) return;
      const simpul = sel.anchorNode;
      if (!simpul || simpul.nodeType !== 3) return;
      if (!barisDstDiKursor(container)) return;
      const teks = simpul.nodeValue;
      const cocok = /dst/i.exec(teks);
      if (!cocok) return;
      const penanda = /^\s*(\d{1,3}|[A-Za-z])\.\s*/.exec(teks);
      const awalIsian = penanda ? penanda[0].length : 0;
      let tujuan = null;
      if (sel.anchorOffset > cocok.index) {
        tujuan = cocok.index;
      } else if (sel.anchorOffset < awalIsian) {
        tujuan = Math.min(awalIsian, cocok.index);
      }
      if (tujuan === null) return;
      const rentang = document.createRange();
      rentang.setStart(simpul, tujuan);
      rentang.collapse(true);
      sel.removeAllRanges();
      sel.addRange(rentang);
    });
    container.addEventListener("input", () => {
      const kena = barisDstDiKursor(container);
      if (kena) {
        if (kena.info.isi) {
          const ekor = pindahkanDstKeBarisBerikut(kena.baris, kena.info);
          if (ekor) jagaKursorDiBaris(kena.baris, ekor);
        }
        return;
      }
      const sel = window.getSelection();
      let el = sel && sel.anchorNode ? sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode : null;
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

  // src/lib/core/table-behaviors.js
  var table_behaviors_exports = {};
  __export(table_behaviors_exports, {
    POLA_PENANDA_SEL: () => POLA_PENANDA_SEL,
    POLA_SEL_FILLER: () => POLA_SEL_FILLER,
    SEL_ISIAN_TABEL: () => SEL_ISIAN_TABEL,
    adalahBarisPenutup: () => adalahBarisPenutup,
    attachHapusBarisBehavior: () => attachHapusBarisBehavior,
    attachTabelAutoBehavior: () => attachTabelAutoBehavior,
    bacaTabelDaftar: () => bacaTabelDaftar,
    barisTabelKosong: () => barisTabelKosong,
    batalkanBarisTabel: () => batalkanBarisTabel,
    hapusBarisTabel: () => hapusBarisTabel,
    hapusTombolHapusDariHTML: () => hapusTombolHapusDariHTML,
    kembalikanBarisPenutup: () => kembalikanBarisPenutup,
    lepasDstDiSel: () => lepasDstDiSel,
    materikanBarisTabel: () => materikanBarisTabel,
    naikkanLabel: () => naikkanLabel,
    pasangTombolHapusBaris: () => pasangTombolHapusBaris,
    rapikanKetikanDiPenanda: () => rapikanKetikanDiPenanda,
    salinBarisTabel: () => salinBarisTabel,
    simpanPristinBarisTabel: () => simpanPristinBarisTabel,
    sisaKetikanPenanda: () => sisaKetikanPenanda,
    tabelAutoSeq: () => tabelAutoSeq,
    tambahTombolHapusBaris: () => tambahTombolHapusBaris,
    teksLuarIsian: () => teksLuarIsian,
    teksSelTabel: () => teksSelTabel
  });
  var SEL_ISIAN_TABEL = ".pspp-field, .pspp-blank, .b1-dot-field, [data-field]";
  var POLA_PENANDA_SEL = /^(dst|\d{1,3}|\d{1,3}\.|[A-Za-z]{1,3}[-.]?\d{1,3})$/i;
  var POLA_SEL_FILLER = /^dan seterusnya/i;
  var tabelAutoSeq = 0;
  function teksSelTabel(td) {
    if (!td) return "";
    return (td.textContent || "").replace(/[\u200B\u00A0]/g, " ").trim();
  }
  function naikkanLabel(teks) {
    const cocok = /^(\s*[^\d]{0,6}?)(\d{1,4})(\D{0,3})$/.exec(teks || "");
    if (!cocok) return null;
    const basis = parseInt(cocok[2], 10);
    if (isNaN(basis)) return null;
    const angka = String(basis + 1).padStart(cocok[2].length, "0");
    return cocok[1] + angka + cocok[3];
  }
  function bacaTabelDaftar(table) {
    if (!table || table.tagName !== "TABLE") return null;
    if (!table.tHead || !table.tHead.querySelector("th")) return null;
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
    return { baris, dstDi, pristin: baris.outerHTML, tetap };
  }
  function simpanPristinBarisTabel(container) {
    if (!container) return;
    container.querySelectorAll("table").forEach((table) => {
      if (tabelAutoState.has(table)) return;
      const info = bacaTabelDaftar(table);
      if (!info) return;
      tabelAutoState.set(table, {
        pristin: info.pristin,
        dstDi: info.dstDi,
        tetap: info.tetap || [],
        induk: /* @__PURE__ */ new Map()
      });
    });
  }
  function teksLuarIsian(td) {
    if (!td) return "";
    let hasil = "";
    const penelusur = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
    let n;
    while (n = penelusur.nextNode()) {
      const induk = n.parentElement;
      if (induk && induk.closest && induk.closest(SEL_ISIAN_TABEL)) continue;
      hasil += n.nodeValue || "";
    }
    return hasil.replace(/[\u200B\u00A0]/g, " ").replace(/\s+/g, " ").trim();
  }
  function barisTabelKosong(baris, state) {
    if (!baris || !baris.querySelectorAll) return true;
    const isian = baris.querySelectorAll(SEL_ISIAN_TABEL);
    for (let i = 0; i < isian.length; i++) {
      if (teksSelTabel(isian[i])) return false;
    }
    const tetap = state && state.tetap || [];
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
    while (n = penelusur.nextNode()) {
      if (!/dst/i.test(n.nodeValue)) continue;
      const induk = n.parentElement;
      if (induk && induk.closest && induk.closest(SEL_ISIAN_TABEL)) continue;
      const sel = window.getSelection();
      const diSimpulIni = sel && sel.anchorNode === n;
      n.nodeValue = n.nodeValue.replace(/\s*dst\s*/i, "");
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
    const asli = (teks || "").trim();
    if (!asli) return "";
    const langsung = new RegExp("\\s*" + penanda + "\\s*", "gi");
    if (langsung.test(asli)) {
      return asli.replace(langsung, " ").replace(/\s+/g, " ").trim();
    }
    const tengah = new RegExp("^" + penanda[0] + "([\\s\\S]*)" + penanda.slice(1) + "$", "i");
    const cocok = tengah.exec(asli);
    if (!cocok) return "";
    return cocok[1].replace(/\s+/g, " ").trim();
  }
  function rapikanKetikanDiPenanda(baris, state) {
    if (!baris || !state || !(state.dstDi >= 0) || !baris.cells) return false;
    const td = baris.cells[state.dstDi];
    if (!td) return false;
    const penelusur = document.createTreeWalker(td, NodeFilter.SHOW_TEXT, null);
    let n;
    let simpul = null;
    let sisa = "";
    while (n = penelusur.nextNode()) {
      const induk = n.parentElement;
      if (induk && induk.closest && induk.closest(SEL_ISIAN_TABEL)) continue;
      const isi = (n.nodeValue || "").trim();
      if (!isi || /^dst$/i.test(isi)) continue;
      const buangan = sisaKetikanPenanda(isi, "dst");
      if (!buangan) continue;
      simpul = n;
      sisa = buangan;
      break;
    }
    if (!simpul) return false;
    const isian = state.dstDi > 0 ? td.querySelector(SEL_ISIAN_TABEL) : baris.querySelector(SEL_ISIAN_TABEL);
    if (!isian) return false;
    const sel = window.getSelection();
    const kursorDiSel = !!(sel && sel.anchorNode && td.contains(sel.anchorNode));
    const isiLama = (isian.textContent || "").replace(/\s+/g, " ").trim();
    isian.textContent = isiLama ? isiLama + " " + sisa : sisa;
    simpul.nodeValue = "dst";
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
      dilepas.push({ index: i, teks });
      td.textContent = "";
    }
    return dilepas;
  }
  function salinBarisTabel(table, state, barisTerakhir) {
    const tampung = document.createElement("tbody");
    tampung.innerHTML = state.pristin;
    const salinan = tampung.firstElementChild;
    if (!salinan || !salinan.cells) return null;
    salinan.querySelectorAll(SEL_ISIAN_TABEL).forEach((k) => {
      k.innerHTML = "";
      k.removeAttribute("data-field");
      k.removeAttribute("data-kosong");
      k.removeAttribute("data-pspp-bound");
      k.removeAttribute("tabindex");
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
        td.textContent = "";
      }
    }
    const tbody = table.tBodies[0];
    if (!tbody) return null;
    tbody.appendChild(salinan);
    salinan.setAttribute("data-tabel-auto", "tabel-" + ++tabelAutoSeq);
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
      if (td && !/dst/i.test(td.textContent || "")) {
        td.insertBefore(document.createTextNode("dst"), td.firstChild);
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
    if (!container || container.dataset.tabelAutoBound === "1") return;
    container.dataset.tabelAutoBound = "1";
    container.addEventListener("mousedown", (event) => {
      if (event.button !== 0) return;
      if (event.target.closest && event.target.closest(SEL_ISIAN_TABEL)) return;
      const td = event.target.closest ? event.target.closest("td, th") : null;
      if (!td) return;
      const table = td.closest("table");
      if (!table || !container.contains(table)) return;
      if (!tabelAutoState.has(table)) return;
      const baris = td.parentElement;
      if (!baris || baris.tagName !== "TR") return;
      const tbody = table.tBodies[0];
      if (!tbody || tbody.rows[tbody.rows.length - 1] !== baris) return;
      const kolomNomor = td.cellIndex === 0;
      const adaDst = /dst/i.test(td.textContent || "");
      if (!kolomNomor && !adaDst) return;
      const isian = td.querySelector(SEL_ISIAN_TABEL) || baris.querySelector(SEL_ISIAN_TABEL);
      if (!isian) return;
      event.preventDefault();
      pasangKursorDiIsian(isian, { x: event.clientX, diAkhir: false });
    });
    container.addEventListener("keydown", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const kunci = event.key;
      if (typeof kunci !== "string" || kunci.length !== 1) return;
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount || !sel.isCollapsed) return;
      const simpul = sel.anchorNode;
      if (!simpul || simpul.nodeType !== 3) return;
      if (!/dst/i.test(simpul.nodeValue)) return;
      const td = simpul.parentElement && simpul.parentElement.closest ? simpul.parentElement.closest("td, th") : null;
      if (!td) return;
      const table = td.closest("table");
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
    container.addEventListener("input", () => {
      const sel = window.getSelection();
      if (!sel || !sel.anchorNode) return;
      let simpul = sel.anchorNode;
      if (simpul.nodeType === 3) simpul = simpul.parentElement;
      if (!simpul || !simpul.closest) return;
      const td = simpul.closest("td, th");
      if (!td) return;
      const table = td.closest("table");
      if (!table || !container.contains(table)) return;
      const state = tabelAutoState.get(table);
      if (!state) return;
      const tbody = table.tBodies[0];
      if (!tbody || !tbody.rows.length) return;
      const baris = td.parentElement;
      if (!baris || baris.tagName !== "TR") return;
      if (state.dstDi >= 0 && baris.cells && baris.cells[state.dstDi] === td) {
        rapikanKetikanDiPenanda(baris, state);
      }
      if (state.induk.has(baris)) {
        batalkanBarisTabel(table, state, baris);
        return;
      }
      if (baris !== tbody.rows[tbody.rows.length - 1]) return;
      if (barisTabelKosong(baris, state)) return;
      const dstAsli = state.dstDi === 0 ? teksSelTabel(baris.cells[0]) : "";
      const fillerAsli = materikanBarisTabel(baris, state);
      const salinan = salinBarisTabel(table, state, baris);
      if (!salinan) return;
      state.induk.set(baris, {
        salinan,
        dstAsli,
        fillerAsli
      });
    });
  }
  function tambahTombolHapusBaris(baris) {
    if (!baris || baris.tagName !== "TR" || !baris.cells || !baris.cells.length) return;
    const td = baris.cells[baris.cells.length - 1];
    if (!td || td.querySelector("." + KELAS_TOMBOL_HAPUS_BARIS)) return;
    const tombol = document.createElement("button");
    tombol.type = "button";
    tombol.className = KELAS_TOMBOL_HAPUS_BARIS + " no-print";
    tombol.contentEditable = "false";
    tombol.setAttribute("title", "Hapus baris ini");
    tombol.setAttribute("aria-label", "Hapus baris ini");
    tombol.dataset.hapusBaris = "1";
    let sedangHapus = false;
    tombol.addEventListener("mousedown", function(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (sedangHapus) return;
      sedangHapus = true;
      setTimeout(function() {
        sedangHapus = false;
      }, 0);
      const b = tombol.closest("tr");
      const t = tombol.closest("table");
      if (b && t) hapusBarisTabel(t, b);
    });
    tombol.addEventListener("click", function(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (sedangHapus) return;
      const b = tombol.closest("tr");
      const t = tombol.closest("table");
      if (b && t) hapusBarisTabel(t, b);
    });
    td.appendChild(tombol);
    td.style.position = "relative";
  }
  function adalahBarisPenutup(baris, state) {
    if (!baris) return false;
    if (state && state.dstDi >= 0) {
      const td = baris.cells[state.dstDi];
      return !!td && /dst/i.test(td.textContent || "");
    }
    return /dan seterusnya/i.test(baris.textContent || "");
  }
  function kembalikanBarisPenutup(table, state) {
    const tbody = table.tBodies && table.tBodies[0];
    if (!tbody || !state || !state.pristin) return;
    const tampung = document.createElement("tbody");
    tampung.innerHTML = state.pristin;
    const penutup = tampung.firstElementChild;
    if (!penutup) return;
    penutup.querySelectorAll(SEL_ISIAN_TABEL).forEach((k) => {
      k.innerHTML = "";
      k.removeAttribute("data-field");
      k.removeAttribute("data-kosong");
      k.removeAttribute("data-pspp-bound");
      k.removeAttribute("tabindex");
    });
    tbody.appendChild(penutup);
    tambahTombolHapusBaris(penutup);
  }
  function hapusBarisTabel(table, baris) {
    const tbody = table.tBodies && table.tBodies[0];
    if (!tbody || !baris || baris.parentNode !== tbody) return;
    if (tbody.rows.length <= 1) {
      showToast("Minimal satu baris harus tetap ada.");
      return;
    }
    const state = tabelAutoState.get(table);
    const autoDihapus = baris.hasAttribute("data-tabel-auto");
    tbody.removeChild(baris);
    if (state) {
      Array.from(state.induk.keys()).forEach((induk) => {
        const entri = state.induk.get(induk);
        if (!induk.isConnected || !entri || !entri.salinan || !entri.salinan.isConnected) {
          state.induk.delete(induk);
        }
      });
      if (autoDihapus && !adalahBarisPenutup(tbody.rows[tbody.rows.length - 1], state)) {
        kembalikanBarisPenutup(table, state);
      }
    }
    showToast("Baris tabel dihapus.");
  }
  function pasangTombolHapusBaris(container) {
    if (!container) return;
    container.querySelectorAll("table").forEach((table) => {
      if (!table.tHead || !table.tHead.querySelector("th")) return;
      const tbody = table.tBodies && table.tBodies[0];
      if (!tbody || !tbody.rows.length) return;
      Array.from(tbody.rows).forEach(tambahTombolHapusBaris);
    });
  }
  function attachHapusBarisBehavior(container) {
    if (!container || container.dataset.hapusBarisBound === "1") return;
    container.dataset.hapusBarisBound = "1";
    container.addEventListener("click", (event) => {
      const tombol = event.target.closest ? event.target.closest("." + KELAS_TOMBOL_HAPUS_BARIS) : null;
      if (!tombol || !container.contains(tombol)) return;
      event.preventDefault();
      event.stopPropagation();
      const baris = tombol.closest("tr");
      const table = tombol.closest("table");
      if (baris && table) hapusBarisTabel(table, baris);
    });
  }
  function hapusTombolHapusDariHTML(html) {
    if (!html || html.indexOf(KELAS_TOMBOL_HAPUS_BARIS) === -1) return html;
    const wadah = document.createElement("div");
    wadah.innerHTML = html;
    wadah.querySelectorAll("." + KELAS_TOMBOL_HAPUS_BARIS).forEach((el) => el.remove());
    return wadah.innerHTML;
  }

  // src/lib/core/forms-model-b.js
  var forms_model_b_exports = {};
  __export(forms_model_b_exports, {
    KOP_LOGO_LEBAR: () => KOP_LOGO_LEBAR,
    KOP_LOGO_SRC: () => KOP_LOGO_SRC,
    bersihkanGayaLama: () => bersihkanGayaLama,
    bersihkanKataSimulasi: () => bersihkanKataSimulasi,
    generateOfficialDocumentHTML: () => generateOfficialDocumentHTML,
    generateOfficialPrintHTML: () => generateOfficialPrintHTML,
    getBawasluHeaderLogoHTML: () => getBawasluHeaderLogoHTML,
    getTemplateMarginStyle: () => getTemplateMarginStyle,
    rapikanKopSnapshot: () => rapikanKopSnapshot
  });

  // src/lib/core/pspp-render.js
  var pspp_render_exports = {};
  __export(pspp_render_exports, {
    KERTAS_CETAK: () => KERTAS_CETAK,
    buildPsppFieldValues: () => buildPsppFieldValues,
    kertasCetakPspp: () => kertasCetakPspp,
    kunciLebarFieldPspp: () => kunciLebarFieldPspp,
    renderPsppDocument: () => renderPsppDocument,
    syncPsppFieldValue: () => syncPsppFieldValue
  });
  function buildPsppFieldValues(model, d) {
    const data = d || {};
    const nomor = document.getElementById("wadah_nomor")?.value || data.nomor || "";
    const pemohon = document.getElementById("wadah_pelapor")?.value || data.pemohon || data.pelapor_nama || "";
    const tanggal = document.getElementById("wadah_tanggal")?.value || data.tanggal || "";
    const penerima = document.getElementById("wadah_penerima")?.value || data.ttd_penerima || "";
    const termohon = data.termohon || "KPU Kota Pasuruan";
    const objek = data.objek || "";
    return {
      // ---- PSPP 1: Permohonan Penyelesaian Sengketa ----
      nomor,
      lampiran: data.lampiran || "",
      // Identitas pemohon (1.a Nama) diisi dari nama pelapor, sama
      // seperti kolom tanda tangannya — lihat GRUP_NAMA.
      pspp1_id_1: pemohon,
      pspp2_val_1: pemohon,
      pemohon_mediasi_a: pemohon,
      pspp19_h1_label0: pemohon,
      pspp21_h1_label0: pemohon,
      pspp1_partai: data.partai || "",
      pspp1_surat_kuasa_nomor: data.surat_kuasa_nomor || "",
      pspp1_surat_kuasa_tanggal: data.surat_kuasa_tanggal || "",
      pspp1_kuasa_1: data.kuasa_1 || "",
      pspp1_kuasa_2: data.kuasa_2 || "",
      pspp1_advokat_kedudukan: data.advokat_kedudukan || "",
      pspp1_advokat_alamat: data.advokat_alamat || "",
      pspp1_advokat_telp: data.advokat_telp || "",
      pspp1_advokat_nomor: data.advokat_nomor || "",
      pspp1_advokat_email: data.advokat_email || "",
      pspp1_objek_nomor: data.objek_nomor || "",
      pspp1_objek_tahun: data.objek_tahun || "",
      pspp1_objek_tentang: objek,
      pspp1_objek_tanggal: data.objek_tanggal || "",
      pspp1_termohon_kedudukan: data.termohon_kedudukan || "Kota Pasuruan",
      pspp1_termohon_alamat: data.termohon_alamat || "",
      pspp1_termohon_telp: data.termohon_telp || "",
      pspp1_kota_tanggal: data.kota_tanggal || tanggal,
      // ---- PSPP 2: Surat Kuasa Khusus ----
      pspp2_nomor: data.nomor_pspp2 || nomor,
      pspp2_jabatan: data.jabatan || "",
      pspp2_jabatan_2: data.jabatan_2 || data.jabatan || "",
      pspp2_penerima_kuasa: data.penerima_kuasa || "",
      pspp2_penerima_kuasa_2: data.penerima_kuasa_2 || "",
      pspp2_penerima_kuasa_3: data.penerima_kuasa_3 || "",
      pspp2_alamat_kantor: data.alamat_kantor || "",
      pspp2_kota_tanggal: data.kota_tanggal || tanggal,
      // ---- PSPP 17: Berita Acara Mediasi ----
      pspp17_auto_1: data.nomor_reg || data.nomor_pspp17 || nomor,
      pspp17_kolom_1: data.nomor_reg || data.nomor_pspp17 || nomor,
      pspp17_auto_2: data.hari || "",
      pspp17_auto_3: data.tanggal || data.tanggal_angka || "",
      pspp17_auto_4: data.bulan || "",
      pspp17_auto_5: data.tahun || "",
      pspp17_kolom_2: data.pimpinan1 || "",
      pspp17_kolom_3: data.pimpinan2 || "",
      pspp17_kolom_4: data.pimpinan3 || "",
      pemohon_mediasi_a: data.pemohon_hadir && data.pemohon_hadir[0] || pemohon || "",
      pemohon_mediasi_b: data.pemohon_hadir && data.pemohon_hadir[1] || "",
      pspp17_auto_6: data.pemohon_hadir && data.pemohon_hadir.slice(2).filter(Boolean).join("; ") || "",
      termohon_mediasi_a: data.termohon_hadir && data.termohon_hadir[0] || termohon || "",
      termohon_mediasi_b: data.termohon_hadir && data.termohon_hadir[1] || "",
      pspp17_auto_7: data.termohon_hadir && data.termohon_hadir.slice(2).filter(Boolean).join("; ") || "",
      catatan_proses_mediasi: Array.isArray(data.catatan_tidak) ? data.catatan_tidak.filter(Boolean).join("; ") : data.catatan_tidak || "",
      pspp17_auto_8: "",
      hasil_kesepakatan: Array.isArray(data.hasil_sepakat) ? data.hasil_sepakat.filter(Boolean).join("; ") : data.hasil_sepakat || "",
      pspp17_auto_9: "",
      // ---- PSPP 3: Tanda Terima Dokumen ----
      pspp3_nomor: data.nomor_pspp3 || nomor,
      pspp3_hari: data.hari || "",
      pspp3_tanggal: data.tanggal_angka || "",
      pspp3_bulan: data.bulan || "",
      pspp3_tahun: data.tahun || "",
      pspp3_pukul: data.pukul || "",
      pspp3_identitas: pemohon,
      pspp3_penyerah: pemohon,
      // ---- PSPP 4: Berita Acara Verifikasi Permohonan ----
      pspp4_hari: data.hari || "",
      pspp4_tanggal: data.tanggal_angka || "",
      pspp4_bulan: data.bulan || "",
      pspp4_tahun: data.tahun || "",
      pspp4_pukul: data.pukul || "",
      pspp4_provinsi: data.provinsi || "",
      pspp4_kabupaten: data.kabupaten || "",
      pspp4_nomor_terima: data.nomor_tanda_terima || data.nomor_pspp3 || nomor,
      pspp4_perbaikan: data.perbaikan_dokumen || "",
      pspp4_provinsi_2: data.provinsi || "",
      pspp4_kabupaten_2: data.kabupaten || "",
      pspp4_tanggal_penyerahan: data.tanggal_penyerahan || "",
      // ---- PSPP 5: Berita Acara Verifikasi Hasil Perbaikan ----
      pspp5_hari: data.hari || "",
      pspp5_tanggal: data.tanggal_angka || "",
      pspp5_bulan: data.bulan || "",
      pspp5_tahun: data.tahun || "",
      pspp5_pukul: data.pukul || "",
      pspp5_provinsi: data.provinsi || "",
      pspp5_kabupaten: data.kabupaten || "",
      pspp5_nomor_terima: data.nomor_tanda_terima || data.nomor_pspp3 || nomor,
      pspp5_catatan: data.catatan_verifikasi || ""
    };
  }
  var KERTAS_CETAK = { w: 215, h: 330 };
  function kertasCetakPspp(orientasi) {
    return orientasi === "landscape" ? { w: KERTAS_CETAK.h, h: KERTAS_CETAK.w } : { w: KERTAS_CETAK.w, h: KERTAS_CETAK.h };
  }
  function renderPsppDocument(model, d) {
    const tpl = window.getPsppTemplate(model);
    if (!tpl) return "";
    const values = buildPsppFieldValues(model, d);
    let html = tpl.html;
    html = html.replace(
      /<span class="pspp-field" data-field="([^"]+)" data-placeholder="([^"]*)" contenteditable="true"><\/span>/g,
      (_m, field, placeholder) => {
        const value = window.escapeHtmlText(values[field] || "");
        return `<span class="pspp-field" data-field="${field}" data-placeholder="${placeholder}" contenteditable="true">${value}</span>`;
      }
    );
    const ukuran = tpl.ukuran || { w: 210, h: 297 };
    const orientasi = tpl.orientasi === "landscape" ? "landscape" : "portrait";
    const kelas = orientasi === "landscape" ? " pspp-landscape" : "";
    const kertas = kertasCetakPspp(orientasi);
    const skala = Math.min(kertas.w / ukuran.w, kertas.h / ukuran.h);
    const gaya = `--pspp-w:${ukuran.w}mm;--pspp-h:${ukuran.h}mm;--pspp-zoom:${skala.toFixed(5)};--pspp-kertas-w:${kertas.w}mm;--pspp-kertas-h:${kertas.h}mm;--pspp-lbh:${(ukuran.h / ukuran.w).toFixed(4)};`;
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
  function syncPsppFieldValue(field, value) {
    const container = document.getElementById("directDocumentWorkspaceContainer");
    if (!container) return;
    container.querySelectorAll(`.pspp-doc [data-field="${field}"]`).forEach((el) => {
      el.innerHTML = window.escapeHtmlText(value || "");
    });
  }
  function kunciLebarFieldPspp(root) {
    const scope = root || document;
    if (!scope.querySelectorAll) return;
    scope.querySelectorAll(".pspp-doc .pspp-field").forEach((el) => {
      const placeholder = el.getAttribute("data-placeholder") || "";
      if (!placeholder) return;
      const penggaris = document.createElement("span");
      penggaris.setAttribute("aria-hidden", "true");
      penggaris.style.cssText = "position:absolute;left:-99999px;top:0;visibility:hidden;white-space:pre;pointer-events:none;";
      const hitung = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (hitung) {
        penggaris.style.fontFamily = hitung.fontFamily;
        penggaris.style.fontSize = hitung.fontSize;
        penggaris.style.fontWeight = hitung.fontWeight;
        penggaris.style.fontStyle = hitung.fontStyle;
        penggaris.style.letterSpacing = hitung.letterSpacing;
        penggaris.style.wordSpacing = hitung.wordSpacing;
      }
      penggaris.textContent = placeholder;
      document.body.appendChild(penggaris);
      const lebar = penggaris.getBoundingClientRect().width;
      penggaris.remove();
      if (lebar > 0) {
        el.style.minWidth = Math.ceil(lebar) + "px";
        el.style.verticalAlign = "top";
        el.dataset.lebarTerkunci = "1";
      }
    });
  }

  // src/lib/core/forms-model-b.js
  var KOP_LOGO_SRC = "/sentra/logo-bawaslu.png";
  var KOP_LOGO_LEBAR = "41mm";
  function getBawasluHeaderLogoHTML() {
    return `<img src="${KOP_LOGO_SRC}" alt="Bawaslu Kota Pasuruan" style="width:${KOP_LOGO_LEBAR};height:auto;display:block;">`;
  }
  function getTemplateMarginStyle(model, d) {
    if (d && d.margins) {
      return `--tpl-margin-top:${d.margins.top}; --tpl-margin-right:${d.margins.right}; --tpl-margin-bottom:${d.margins.bottom}; --tpl-margin-left:${d.margins.left};`;
    }
    const tplObj = appState.replacedForms[model] || appState.customTemplates.find((t) => t.code === model);
    if (tplObj && tplObj.margins) {
      return `--tpl-margin-top:${tplObj.margins.top}; --tpl-margin-right:${tplObj.margins.right}; --tpl-margin-bottom:${tplObj.margins.bottom}; --tpl-margin-left:${tplObj.margins.left};`;
    }
    const nativeDocxMargins = {
      // Margin atas 18 mm untuk semua lembar B: kop tidak lagi
      // menempel tepi kertas (dulu B.1 hanya 15 mm) sehingga jarak
      // kop ke tepi atas sama dengan kop surat pada umumnya.
      B1: "--tpl-margin-top:18mm; --tpl-margin-right:18mm; --tpl-margin-bottom:15mm; --tpl-margin-left:20mm;",
      B3: "--tpl-margin-top:18mm; --tpl-margin-right:20mm; --tpl-margin-bottom:18mm; --tpl-margin-left:22mm;",
      B3_1: "--tpl-margin-top:18mm; --tpl-margin-right:20mm; --tpl-margin-bottom:18mm; --tpl-margin-left:22mm;",
      B4: "--tpl-margin-top:18mm; --tpl-margin-right:22mm; --tpl-margin-bottom:20mm; --tpl-margin-left:25mm;",
      // Blangko PSPP memakai margin internalnya sendiri (padding .page-inner).
      PSPP1: "",
      PSPP2: "",
      PSPP3: "",
      PSPP4: "",
      PSPP5: "",
      PSPP6: "",
      PSPP7: "",
      PSPP10: "",
      PSPP11: "",
      PSPP12: "",
      PSPP13: "",
      PSPP14: "",
      PSPP15: "",
      PSPP16: "",
      PSPP17: "",
      PSPP18: "",
      PSPP19: "",
      PSPP20: "",
      PSPP21: "",
      PSPP22: "",
      PSPP23: "",
      PSPP24: "",
      PSPP25: "",
      PSPP26: "",
      PSPP27: ""
    };
    return nativeDocxMargins[model] || "--tpl-margin-top:18mm; --tpl-margin-right:20mm; --tpl-margin-bottom:18mm; --tpl-margin-left:22mm;";
  }
  function bersihkanKataSimulasi(html) {
    if (typeof html !== "string" || html.indexOf("SIMULASI") === -1) return html;
    return html.replace(/<div[^>]*>\s*SIMULASI\s*<\/div>/gi, "").replace(/\s*SIMULASI\s*/g, " ");
  }
  function generateOfficialDocumentHTML(model, d) {
    const marginStyle = getTemplateMarginStyle(model, d);
    if (d && d.directSheetHTML) {
      return bersihkanKataSimulasi(d.directSheetHTML);
    }
    if (window.isPsppModel(model)) {
      return renderPsppDocument(model, d);
    }
    const uploadedTpl = appState.replacedForms[model] || appState.customTemplates.find((t) => t.code === model);
    if (uploadedTpl && uploadedTpl.htmlContent) {
      return `
                    <div class="f4-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 \u2014 Sesuai Template File (${uploadedTpl.fileName || model})</span>
                        <div style="font-family: Arial, Helvetica, sans-serif; font-size: 12pt; line-height: 1.45; color:#000;">
                            ${uploadedTpl.htmlContent}
                        </div>
                    </div>
                `;
    }
    if (model === "B1") {
      const dot = (key, extraClass = "", fallback = "") => {
        const value = d?.[key] ?? fallback;
        return `<span data-field="${key}" class="b1-dot-field ${extraClass}">${window.escapeHtmlText(value)}</span>`;
      };
      const subRow = (letter, label, key) => `
                    <div class="b1-sub">
                        <div class="b1-letter">${letter}</div>
                        <div class="b1-label">${label}</div>
                        <div class="b1-colon">:</div>
                        ${dot(key)}
                    </div>`;
      const saksiGroup = (num, prefix) => `
                    <div class="b1-saksi-group">
                        <div class="b1-saksi-row">
                            <div class="b1-saksi-num">${num}.</div>
                            <div class="b1-saksi-label">Nama</div>
                            <div class="b1-colon">:</div>
                            ${dot(`${prefix}_nama`, "b1-saksi-dots")}
                        </div>
                        <div class="b1-saksi-row">
                            <div class="b1-saksi-num"></div>
                            <div class="b1-saksi-label">Alamat</div>
                            <div class="b1-colon">:</div>
                            ${dot(`${prefix}_alamat`, "b1-saksi-dots")}
                        </div>
                        <div class="b1-saksi-row">
                            <div class="b1-saksi-num"></div>
                            <div class="b1-saksi-label">No.Telp/Hp</div>
                            <div class="b1-colon">:</div>
                            ${dot(`${prefix}_hp`, "b1-saksi-dots")}
                        </div>
                    </div>`;
      return `
                    <!-- KERTAS F4 HALAMAN 1 -->
                    <div class="f4-sheet b1-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 \u2014 Halaman 1</span>

                        <div class="b1-header">
                            <div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>
                            <div class="b1-model-box">FORMULIR MODEL B.1</div>
                        </div>

                        <div class="b1-title">
                            <div>FORMULIR LAPORAN</div>
                            <div style="margin-top:3px;">Nomor :${dot("nomor")}*</div>
                        </div>

                        <div class="b1-section">
                            <div class="b1-row">
                                <div class="b1-num">1.</div>
                                <div>Identitas Pelapor</div>
                            </div>
                            ${subRow("a.", "Nama", "pelapor_nama")}
                            ${subRow("b.", "Tempat/Tgl Lahir", "pelapor_ttl")}
                            ${subRow("c.", "Jenis Kelamin", "pelapor_jk")}
                            ${subRow("d.", "Pekerjaan", "pelapor_pekerjaan")}
                            ${subRow("e.", "Kewarganegaraan", "pelapor_wni")}
                            ${subRow("f.", "Alamat", "pelapor_alamat")}
                            ${subRow("g.", "No.Telp/HP", "pelapor_hp")}
                            ${subRow("h.", "E-Mail**", "pelapor_email")}
                        </div>

                        <div class="b1-section">
                            <div class="b1-row">
                                <div class="b1-num">2.</div>
                                <div>Identitas Terlapor</div>
                            </div>
                            ${subRow("a.", "Nama", "terlapor_nama")}
                            ${subRow("b.", "Alamat", "terlapor_alamat")}
                            ${subRow("c.", "No. Telp/HP***", "terlapor_hp")}
                        </div>

                        <div class="b1-section">
                            <div class="b1-row" style="margin-bottom:3px;">
                                <div class="b1-num">3.</div>
                                <div>Peristiwa yang dilaporkan:</div>
                            </div>
                            ${subRow("a.", "Peristiwa", "peristiwa_nama")}
                            ${subRow("b.", "Tempat Kejadian", "peristiwa_tempat")}
                            ${subRow("c.", "Hari dan Tanggal Kejadian", "peristiwa_tgl_kejadian")}
                            ${subRow("g.", "Hari dan Tanggal diketahui", "peristiwa_tgl_diketahui")}
                        </div>

                        <div class="b1-section">
                            <div class="b1-row" style="margin-bottom:5px;">
                                <div class="b1-num">4.</div>
                                <div>Saksi-saksi.***</div>
                            </div>
                            ${saksiGroup(1, "saksi1")}
                            ${saksiGroup(2, "saksi2")}
                            ${saksiGroup(3, "saksi3")}
                        </div>

                        <div class="b1-section" style="margin-bottom:0;">
                            <div class="b1-row" style="margin-bottom:4px;">
                                <div class="b1-num">5.</div>
                                <div style="width:150px; flex-shrink:0;">Bukti-Bukti</div>
                                <div>:</div>
                            </div>
                            <div class="b1-sub" style="margin-right:0;">
                                <div class="b1-letter">a.</div>
                                ${dot("bukti_a", "b1-bukti-dots")}
                            </div>
                            <div class="b1-sub" style="margin-right:0;">
                                <div class="b1-letter">b.</div>
                                ${dot("bukti_b", "b1-bukti-dots")}
                            </div>
                        </div>
                    </div>

                    <!-- KERTAS F4 HALAMAN 2 -->
                    <div class="f4-sheet b1-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 \u2014 Halaman 2</span>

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
                            <div class="b1-uraian" data-field="uraian" style="min-height:130px; text-align:justify;">${window.escapeHtmlText(d?.uraian || "")}</div>
                        </div>

                        <div class="b1-dilaporkan">
                            <div class="b1-row">
                                <div style="width:170px; flex-shrink:0;">Dilaporkan di</div>
                                <div class="b1-colon">:</div>
                                ${dot("dilaporkan_di", "", "Kota Pasuruan")}
                            </div>
                            <div class="b1-row">
                                <div style="width:170px; flex-shrink:0;">Hari dan Tanggal</div>
                                <div class="b1-colon">:</div>
                                <span data-field="tanggal" class="b1-dot-field">${window.escapeHtmlText(d?.dilaporkan_tgl || "")}</span>
                            </div>
                            <div class="b1-row">
                                <div style="width:170px; flex-shrink:0;">Pukul</div>
                                <div class="b1-colon">:</div>
                                ${dot("dilaporkan_pukul", "", "")}
                            </div>
                        </div>

                        <div class="b1-pernyataan">
                            <div>Saya menyatakan bahwa isi laporan ini adalah yang sebenar-benarnya dan saya bersedia</div>
                            <div>mempertanggungjawabkannya di hadapan hukum.</div>
                        </div>

                        <div class="b1-signature">
                            <div class="b1-sig-left">
                                <div class="b1-sig-title-left">Penerima Laporan</div>
                                <div class="b1-dot-field" data-field="penerima" style="margin-left:2px; text-align:center;">${window.escapeHtmlText(d?.ttd_penerima || "")}</div>
                            </div>
                            <div class="b1-sig-right">
                                <div class="b1-sig-title-right">Pelapor</div>
                                <div class="b1-dot-field" data-field="pelapor_ttd" style="text-align:center;">${window.escapeHtmlText(d?.ttd_pelapor || d?.pelapor_nama || "")}</div>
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
    } else if (model === "B3" || model === "B3_1") {
      const docTitle = model === "B3" ? "TANDA BUKTI PENYAMPAIAN LAPORAN" : "TANDA BUKTI PERBAIKAN LAPORAN";
      const pemiluText = model === "B3" ? "Terkait dengan Laporan dugaan pelanggaran Pemilu DPR/DPD/DPRD Provinsi/DPRD Kabupaten/Kota atau Pemilu Presiden dan Wakil Presiden.**" : "Terkait dengan Laporan dugaan pelanggaran Pemilu DPR/ DPD/ DPRD Provinsi/ DPRD Kabupaten/ Kota atau Pemilu Presiden dan Wakil Presiden.**";
      return `
                    <div class="f4-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 \u2014 Halaman 1</span>
                        <div class="b1-header">
                            <div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>
                            <div style="font-weight:bold; font-size:10.5pt; border:1px solid #000; padding:2px 10px;">FORMULIR MODEL B.3</div>
                        </div>
                        <div style="text-align:center; margin-bottom:14px;">
                            <div style="font-weight:bold; font-size:12pt;">${docTitle}</div>
                            <div style="font-weight:bold; font-size:12pt; margin-top:2px;">
                                NOMOR: <span data-field="nomor" class="doc-clean-field">${d?.nomor || ""}</span>*
                            </div>
                        </div>
                        <table style="width:100%; border:none; margin-bottom:14px; line-height:1.55; font-size:12pt;">
                            <tr><td colspan="3" style="padding-bottom:2px;">Telah diterima dari</td></tr>
                            <tr><td style="width:195px;">Nama</td><td style="width:14px; text-align:center;">:</td><td><span data-field="pelapor" class="doc-clean-row-field">${d?.nama || d?.pelapor_nama || ""}</span></td></tr>
                            <tr><td>Tempat Tanggal Lahir</td><td style="text-align:center;">:</td><td><span data-field="ttl" class="doc-clean-row-field">${d?.ttl || ""}</span></td></tr>
                            <tr><td>Alamat</td><td style="text-align:center;">:</td><td><span data-field="alamat" class="doc-clean-row-field">${d?.alamat || ""}</span></td></tr>
                            <tr><td>No.Telp/HP</td><td style="text-align:center;">:</td><td><span data-field="hp" class="doc-clean-row-field">${d?.hp || ""}</span></td></tr>
                            <tr><td>Hari dan Tanggal</td><td style="text-align:center;">:</td><td><span data-field="tanggal" class="doc-clean-row-field">${d?.haritgl || d?.tanggal || ""}</span></td></tr>
                            <tr><td>Waktu</td><td style="text-align:center;">:</td><td><span data-field="waktu" class="doc-clean-row-field">${d?.waktu || ""}</span></td></tr>
                        </table>
                        <div style="margin-bottom:6px;">Dokumen:</div>
                        <table class="doc-table" style="margin-bottom:14px; font-size:12pt;">
                            <thead><tr style="text-align:center; font-weight:normal;"><th style="width:45px;">No.</th><th>Bentuk Dokumen</th><th style="width:140px;">Jumlah</th></tr></thead>
                            <tbody>
                                <tr><td style="text-align:center; height:24px;">1.</td><td><span data-field="dok1">${d?.dok1_bentuk || "Formulir Laporan Model B.1"}</span></td><td style="text-align:center;"><span data-field="dok1_jml">${d?.dok1_jml || "1 Rangkap"}</span></td></tr>
                                <tr><td style="text-align:center; height:24px;">2.</td><td><span data-field="bukti_a">${d?.dok2_bentuk || ""}</span></td><td style="text-align:center;"><span data-field="dok2_jml">${d?.dok2_jml || ""}</span></td></tr>
                                <tr><td style="text-align:center; height:24px;">3.</td><td><span data-field="bukti_b">${d?.dok3_bentuk || ""}</span></td><td style="text-align:center;"><span data-field="dok3_jml">${d?.dok3_jml || ""}</span></td></tr>
                            </tbody>
                        </table>
                        <p style="margin-bottom:18px; text-align:justify;">${pemiluText}</p>
                        <div style="text-align:right; margin-bottom:8px;"><span data-field="tempat_tgl_ttd" class="doc-clean-field">${d?.tempat_tgl_ttd || ""}</span>***</div>
                        <div style="margin-bottom:4px;">Diterima oleh,</div>
                        <table style="width:100%; border:none; text-align:center; margin-top:4px; font-size:12pt;">
                            <tr>
                                <td style="width:50%; vertical-align:bottom;">
                                    <div class="stamp-slot" data-stamp-slot="penerima" style="height:48px; display:flex; align-items:center; justify-content:center;"></div>
                                    <div data-field="penerima" style="font-weight:bold;">${window.escapeHtmlText(d?.ttd_penerima || "")}</div>
                                    <div>Penerima Laporan</div>
                                </td>
                                <td style="width:50%; vertical-align:bottom;">
                                    <div style="height:48px;"></div>
                                    <div data-field="pelapor_ttd" style="font-weight:bold;">${d?.ttd_pelapor || d?.pelapor_nama || "Nama"}</div>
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
    } else if (model === "B4") {
      return `
                    <div class="f4-sheet" style="${marginStyle}">
                        <span class="f4-sheet-badge no-print">Kertas F4 \u2014 Halaman 1</span>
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
                            <div style="padding-left:16px;"><span data-field="di_tempat" class="doc-clean-field">${d?.di_tempat || ""}</span></div>
                        </div>
                        <p style="text-align:justify; line-height:1.75; margin-bottom:16px;">
                            Sehubungan dengan laporan yang telah saya sampaikan pada hari <span data-field="hari_lapor" class="doc-clean-field" style="min-width:70px;">${d?.hari_lapor || ""}</span> tanggal <span data-field="tanggal" class="doc-clean-field" style="min-width:120px;">${d?.tgl_lapor || d?.tanggal || ""}</span> sebagaimana dimaksud Tanda Bukti Penyampaian Laporan Nomor: <span data-field="nomor" class="doc-clean-field">${d?.nomor_tbpl || d?.nomor || ""}</span>** dengan ini saya sebagai Pelapor menyatakan mencabut laporan dimaksud dengan alasan <span data-field="alasan" class="doc-clean-field">${d?.alasan || ""}</span>
                        </p>
                        <p style="margin-bottom:26px;">Demikian pencabutan ini disampaikan.</p>
                        <div style="width:280px; margin-left:auto; text-align:center;">
                            <div style="margin-bottom:8px;"><span data-field="tempat_tgl_ttd" class="doc-clean-field" style="min-width:190px;">${d?.tempat_tgl_ttd || ""}</span>***</div>
                            <div style="margin-bottom:10px;">Pelapor</div>
                            <div style="border:1px solid #000; width:105px; height:50px; margin:0 auto 10px auto; display:flex; align-items:center; justify-content:center; font-size:10pt;">Materai 10.000</div>
                            <div>(<span data-field="pelapor">${d?.ttd_pelapor || d?.pelapor_nama || ""}</span>)</div>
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
    return "";
  }
  function bersihkanGayaLama(html) {
    if (!html || html.indexOf("underline") === -1) return html;
    return html.replace(/\s*text-decoration\s*:\s*underline\s*;?/gi, "");
  }
  function rapikanKopSnapshot(html) {
    if (!html || html.indexOf("f4-sheet") === -1) return html;
    let out = html;
    if (out.indexOf("<svg") !== -1 && out.indexOf("b1-logo") !== -1) {
      out = out.replace(
        /<div class="b1-logo">[\s\S]*?(?=<div class="b1-model-box">)/g,
        `<div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>
                            `
      );
    }
    out = out.replace(
      /<div style="display:flex;\s*justify-content:space-between;\s*align-items:flex-start;\s*margin-bottom:8px;">[\s\S]*?(<div style="font-weight:bold;\s*font-size:10\.5pt;\s*border:1px solid #000;\s*padding:2px 10px;">[\s\S]*?<\/div>)\s*<\/div>/g,
      (_utuh, kotak) => `<div class="b1-header"><div class="b1-logo">${getBawasluHeaderLogoHTML()}</div>${kotak}</div>`
    );
    out = out.replace(
      /--tpl-margin-top:15mm;\s*--tpl-margin-right:18mm;/g,
      "--tpl-margin-top:18mm; --tpl-margin-right:18mm;"
    );
    out = out.replace(
      /--tpl-margin-top:22mm;\s*--tpl-margin-right:22mm;/g,
      "--tpl-margin-top:18mm; --tpl-margin-right:22mm;"
    );
    return out;
  }
  function generateOfficialPrintHTML(model, d) {
    return terapkanStempelPadaHTML(
      hapusTombolHapusDariHTML(
        bersihkanGayaLama(rapikanKopSnapshot(generateOfficialDocumentHTML(model, d)))
      )
    );
  }

  // src/lib/core/pspp-host.js
  var pspp_host_exports = {};
  __export(pspp_host_exports, {
    cariSheetKeyDariLabelEditor: () => cariSheetKeyDariLabelEditor,
    getPsppInputOverride: () => getPsppInputOverride,
    pasangDengarPsppEditor: () => pasangDengarPsppEditor,
    pathEditorDariInput: () => pathEditorDariInput,
    psppEditorListenerPasang: () => psppEditorListenerPasang,
    psppEditorPaths: () => psppEditorPaths,
    psppEditorState: () => psppEditorState,
    renderLaporanStructuredFormPspp: () => renderLaporanStructuredFormPspp,
    sheetKeyUntukPath: () => sheetKeyUntukPath,
    simpanPsppEditorKeLembar: () => simpanPsppEditorKeLembar
  });
  var psppEditorState = {};
  function psppEditorPaths(d) {
    const out = [];
    function walk(obj, prefix) {
      for (const k of Object.keys(obj)) {
        const v2 = obj[k];
        if (Array.isArray(v2)) {
          v2.forEach((item, i) => {
            if (item && typeof item === "object") walk(item, prefix + k + "[" + i + "].");
            else out.push({ path: prefix + k + "[" + i + "]", value: item });
          });
        } else if (v2 && typeof v2 === "object") {
          walk(v2, prefix + k + ".");
        } else {
          out.push({ path: prefix + k, value: v2 });
        }
      }
    }
    walk(d || {}, "");
    return out;
  }
  function pathEditorDariInput(input) {
    if (!input) return "";
    if (input.dataset.field) return input.dataset.field;
    if (input.dataset.rowField) return "rows[" + Number(input.dataset.idx) + "]." + input.dataset.rowField;
    if (input.dataset.list) return input.dataset.list + "[" + Number(input.dataset.idx) + "]";
    if (input.dataset.namedRow) return input.dataset.namedRow + "[" + Number(input.dataset.idx) + "]." + (input.dataset.fieldName || "");
    if (input.dataset.check) return input.dataset.check;
    if (input.dataset.alasan !== void 0) return "alasan[" + Number(input.dataset.alasan) + "]";
    return "";
  }
  function sheetKeyUntukPath(modelCode, path) {
    const keys = PSPP_SHEET_KEYS[modelCode] || [];
    if (!path) return "";
    const petaPasti = typeof PSPP_SHEET_KEY_MAP !== "undefined" && PSPP_SHEET_KEY_MAP[modelCode] || null;
    if (petaPasti) {
      if (Object.prototype.hasOwnProperty.call(petaPasti, path)) return petaPasti[path] || "";
      return "";
    }
    const labelMap = PSPP_SHEET_LABELS[modelCode] || {};
    const short = path.split(/[.\[\]]/).filter(Boolean).pop().toLowerCase();
    const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const score = (a, b) => {
      const na = norm(a), nb = norm(b);
      if (!na || !nb) return 0;
      if (na === nb) return 100;
      if (na.includes(nb) || nb.includes(na)) return 80;
      const ta = new Set(na.split(" ").filter(Boolean));
      const tb = new Set(nb.split(" ").filter(Boolean));
      let inter = 0;
      for (const x of ta) if (tb.has(x)) inter++;
      return inter * 10 / Math.min(ta.size, tb.size);
    };
    let best = "", bestScore = -1;
    for (const k of keys) {
      const suffix = k.replace(/^pspp\d+_/, "").replace(/_/g, " ");
      let sc = Math.max(score(short, suffix), score(short, labelMap[k] || ""));
      const idxMatch = path.match(/\[(\d+)\]/);
      if (idxMatch) {
        const no = Number(idxMatch[1]) + 1;
        if (("pspp" + path.split(/[.\[\]]/)[0].slice(4) + "_r" + no + "_").length && k.includes("_r" + no + "_")) sc = Math.max(sc, 70);
        if ((labelMap[k] || "").includes("Baris " + no)) sc = Math.max(sc, score(short, labelMap[k]));
      }
      if (sc > bestScore) {
        bestScore = sc;
        best = k;
      }
    }
    if (best && bestScore >= 30) return best;
    const found = keys.find((k) => k.toLowerCase().endsWith("_" + short));
    if (found) return found;
    const d = psppEditorState[modelCode] || {};
    const idx = psppEditorPaths(d).findIndex((p) => p.path === path);
    return idx >= 0 ? keys[idx] || "" : "";
  }
  function simpanPsppEditorKeLembar(modelCode, d, input) {
    const container = document.getElementById("directDocumentWorkspaceContainer");
    if (!container) return;
    const keys = PSPP_SHEET_KEYS[modelCode] || [];
    const paths = psppEditorPaths(d);
    const hanyaPath = input ? pathEditorDariInput(input) : "";
    const petaPasti = typeof PSPP_SHEET_KEY_MAP !== "undefined" && PSPP_SHEET_KEY_MAP[modelCode] || null;
    const tulis = /* @__PURE__ */ new Map();
    paths.forEach((p, i) => {
      if (hanyaPath && p.path !== hanyaPath) return;
      let key = sheetKeyUntukPath(modelCode, p.path);
      if (!key && !petaPasti) key = keys[i] || "";
      if (!key) return;
      const nilai = Array.isArray(p.value) ? p.value.join(", ") : String(p.value == null ? "" : p.value);
      const prev = tulis.get(key);
      if (prev === void 0 || prev === "" && nilai !== "") tulis.set(key, nilai);
    });
    tulis.forEach((nilai, key) => {
      container.querySelectorAll('[data-field="' + key + '"]').forEach((el) => window.tulisIsian(el, nilai));
    });
    if (typeof window.autoSaveForm === "function" && appState.activeFormModel) {
      window.autoSaveForm(appState.activeFormModel);
    }
    if (typeof window.scheduleSentraArchiveAutosave === "function") {
      window.scheduleSentraArchiveAutosave();
    }
  }
  var psppEditorListenerPasang = false;
  function cariSheetKeyDariLabelEditor(code, label) {
    const peta = PSPP_SHEET_LABELS[code] || {};
    const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const nl = norm(label);
    if (!nl) return "";
    let terbaik = "", skorTerbaik = 0;
    for (const k of Object.keys(peta)) {
      const nk = norm(peta[k]);
      if (!nk) continue;
      let skor = 0;
      if (nk === nl) skor = 100;
      else if (nk.includes(nl) || nl.includes(nk)) skor = 80;
      else {
        const a = new Set(nl.split(" ").filter(Boolean));
        const b = new Set(nk.split(" ").filter(Boolean));
        let inter = 0;
        for (const x of a) if (b.has(x)) inter++;
        skor = inter * 10 / Math.min(a.size, b.size);
      }
      if (skor > skorTerbaik) {
        skorTerbaik = skor;
        terbaik = k;
      }
    }
    return skorTerbaik >= 40 ? terbaik : "";
  }
  function pasangDengarPsppEditor() {
    if (psppEditorListenerPasang) return;
    psppEditorListenerPasang = true;
    window.addEventListener("message", function(e) {
      const d = e && e.data;
      if (!d) return;
      const code = String(d.form || "").toUpperCase();
      if (!PSPP_EDITOR_FORMS.includes(code)) return;
      if (d.type === "SENTRA_PSPP_EDITOR_INPUT") {
        const container = document.getElementById("directDocumentWorkspaceContainer");
        if (!container) return;
        let key = "";
        if (d.rowField && d.idx !== "") {
          key = sheetKeyUntukPath(code, "rows[" + Number(d.idx) + "]." + d.rowField);
        } else if (d.list && d.idx !== "") {
          key = sheetKeyUntukPath(code, d.list + "[" + Number(d.idx) + "]");
        } else if (d.field) {
          key = sheetKeyUntukPath(code, d.field);
        }
        if (!key && !(typeof PSPP_SHEET_KEY_MAP !== "undefined" && PSPP_SHEET_KEY_MAP[code])) {
          key = cariSheetKeyDariLabelEditor(code, d.label || d.placeholder);
        }
        if (key) {
          container.querySelectorAll('[data-field="' + key + '"]').forEach((el) => window.tulisIsian(el, String(d.value || "")));
        }
        return;
      }
      if (d.type === "SENTRA_PSPP_EDITOR_STATE") {
        psppEditorState[code] = d.data || {};
        simpanPsppEditorKeLembar(code, psppEditorState[code]);
      }
    });
  }
  function getPsppInputOverride(modelCode) {
    const S = (title, fields) => ({ title, fields });
    const T = (key, label, span, placeholder, rows) => ({ key, label, type: rows ? "textarea" : "text", rows, span: span || 1, placeholder: placeholder || "" });
    const TA = (key, label, span, rows) => T(key, label, span || 2, "", rows || 3);
    const schemas = {
      PSPP2: [S("Informasi Surat Kuasa", [T("pspp2_nomor", "Nomor Surat Kuasa", 1), T("pspp2_val_1", "Tanggal (Pasuruan, ...)", 1)]), S("Pemberi Kuasa", [T("pspp2_jabatan", "Nama", 1), T("pspp2_jabatan_2", "Jabatan", 1), T("pspp2_val_2", "Tempat/Tgl Lahir", 1), T("pspp2_val_3", "Warga Negara", 1), T("pspp2_val_4", "Pekerjaan", 1), T("pspp2_alamat_kantor", "Alamat", 1), T("pspp2_val_5", "Nama", 1), T("pspp2_val_6", "Jabatan", 1), T("pspp2_val_7", "Tempat/Tgl Lahir", 1), T("pspp2_val_8", "Warga Negara", 1), T("pspp2_val_9", "Pekerjaan", 1), T("pspp2_val_10", "Alamat", 1)]), S("Daftar Penerima Kuasa (Advokat / Konsultan Hukum)", [T("pspp2_penerima_kuasa", "Alamat Kantor Advokat/Konsultan Hukum", 2)]), S("Penandatangan (Halaman 2)", [T("pspp2_penerima_kuasa_2", "Nama Pemberi Kuasa", 1), T("pspp2_penerima_kuasa_3", "Nama Penerima Kuasa", 1)]), S("Isian Tambahan (Sinkron Sheet)", [T("pspp2_kota_tanggal", "kota tanggal", 1)])],
      PSPP3: [S("Informasi Tanda Terima", [T("pspp3_nomor", "Nomor Tanda Terima", 1), T("pspp3_hari", "Hari", 1), T("pspp3_tanggal", "Tanggal", 1), T("pspp3_bulan", "Bulan", 1), T("pspp3_tahun", "Tahun", 1), T("pspp3_pukul", "Pukul", 1), T("pspp3_identitas", "Diserahkan Oleh", 1), T("pspp3_penyerah", "Jenis Dokumen Diterima", 1), T("pspp3_sel_1", "Sebagai", 1), T("pspp3_sel_2", "Cara Penyerahan", 1)]), S("Penandatangan (Halaman 2)", [T("pspp3_sel_3", "Yang Menyerahkan", 1), T("pspp3_sel_4", "Petugas Penerima", 1)]), S("Isian Tambahan (Sinkron Sheet)", [T("pspp3_sel_5", "sel 5", 1), T("pspp3_sel_6", "sel 6", 1), T("pspp3_sel_7", "sel 7", 1), T("pspp3_sel_8", "sel 8", 1), T("pspp3_sel_9", "sel 9", 1), T("pspp3_sel_10", "sel 10", 1), T("pspp3_sel_11", "sel 11", 1), T("pspp3_sel_12", "sel 12", 1), T("pspp3_sel_13", "sel 13", 1), T("pspp3_sel_14", "sel 14", 1), T("pspp3_sel_15", "sel 15", 1), T("pspp3_sel_16", "sel 16", 1), T("pspp3_sel_17", "sel 17", 1), T("pspp3_sel_18", "sel 18", 1), T("pspp3_sel_19", "sel 19", 1), T("pspp3_sel_20", "sel 20", 1), T("pspp3_sel_21", "sel 21", 1), T("pspp3_sel_22", "sel 22", 1), T("pspp3_sel_23", "sel 23", 1), T("pspp3_sel_24", "sel 24", 1), T("pspp3_sel_25", "sel 25", 1), T("pspp3_sel_26", "sel 26", 1), T("pspp3_sel_27", "sel 27", 1), T("pspp3_sel_28", "sel 28", 1), T("pspp3_sel_29", "sel 29", 1), T("pspp3_sel_30", "sel 30", 1), T("pspp3_sel_31", "sel 31", 1), T("pspp3_sel_32", "sel 32", 1)])],
      PSPP4: [S("Informasi Verifikasi", [T("pspp4_hari", "Hari", 1), T("pspp4_tanggal", "Tanggal", 1), T("pspp4_bulan", "Bulan", 1), T("pspp4_tahun", "Tahun", 1), T("pspp4_pukul", "Pukul", 1), T("pspp4_provinsi", "Instansi Bawaslu", 1), T("pspp4_kabupaten", "Nomor Tanda Terima", 1)]), S("Hasil Verifikasi & Penandatangan", [T("pspp4_tanggal_penyerahan", "Batas Tanggal Penyerahan", 1), T("pspp4_perbaikan", "Perbaikan Hasil Verifikasi Materiel", 2), T("pspp4_nomor_terima", "Jabatan Penandatangan", 1), T("pspp4_sel_1", "Nama Penandatangan", 1), T("pspp4_sel_2", "Status Permohonan", 1)]), S("Isian Tambahan (Sinkron Sheet)", [T("pspp4_sel_3", "sel 3", 1), T("pspp4_sel_4", "sel 4", 1), T("pspp4_sel_5", "sel 5", 1), T("pspp4_sel_6", "sel 6", 1), T("pspp4_sel_7", "sel 7", 1), T("pspp4_sel_8", "sel 8", 1), T("pspp4_sel_9", "sel 9", 1), T("pspp4_sel_10", "sel 10", 1), T("pspp4_sel_11", "sel 11", 1), T("pspp4_sel_12", "sel 12", 1), T("pspp4_sel_13", "sel 13", 1), T("pspp4_sel_14", "sel 14", 1), T("pspp4_sel_15", "sel 15", 1), T("pspp4_sel_16", "sel 16", 1), T("pspp4_sel_17", "sel 17", 1), T("pspp4_sel_18", "sel 18", 1), T("pspp4_sel_19", "sel 19", 1), T("pspp4_sel_20", "sel 20", 1), T("pspp4_provinsi_2", "provinsi 2", 1), T("pspp4_kabupaten_2", "kabupaten 2", 1)])],
      PSPP5: [S("Informasi Verifikasi Hasil Perbaikan", [T("pspp5_hari", "Hari", 1), T("pspp5_tanggal", "Tanggal", 1), T("pspp5_bulan", "Bulan", 1), T("pspp5_tahun", "Tahun", 1), T("pspp5_pukul", "Pukul", 1), T("pspp5_provinsi", "Instansi Bawaslu", 1), T("pspp5_kabupaten", "Nomor Tanda Terima", 1)]), S("Kesimpulan Pleno & Penandatangan", [T("pspp5_catatan", "Catatan Pleno", 1), T("pspp5_nomor_terima", "Jabatan", 1), T("pspp5_sel_1", "Nama Jelas (Halaman 2)", 1), T("pspp5_sel_2", "Syarat Formal & Materil", 1), T("pspp5_sel_3", "Status Registrasi", 1)]), S("Isian Tambahan (Sinkron Sheet)", [T("pspp5_sel_4", "sel 4", 1), T("pspp5_sel_5", "sel 5", 1), T("pspp5_sel_6", "sel 6", 1), T("pspp5_sel_7", "sel 7", 1), T("pspp5_sel_8", "sel 8", 1), T("pspp5_sel_9", "sel 9", 1), T("pspp5_sel_10", "sel 10", 1), T("pspp5_sel_11", "sel 11", 1), T("pspp5_sel_12", "sel 12", 1), T("pspp5_sel_13", "sel 13", 1), T("pspp5_sel_14", "sel 14", 1), T("pspp5_sel_15", "sel 15", 1), T("pspp5_sel_16", "sel 16", 1), T("pspp5_sel_17", "sel 17", 1), T("pspp5_sel_18", "sel 18", 1), T("pspp5_sel_19", "sel 19", 1), T("pspp5_sel_20", "sel 20", 1)])],
      PSPP6: [S("Dasar Berita Acara & Tanda Terima", [T("pspp6_auto_1", "Berita Acara Verifikasi", 1), T("pspp6_auto_7", "Nomor Tanda Terima", 1), T("pspp6_auto_2", "Tanggal", 1), T("pspp6_auto_3", "Bulan", 1), T("pspp6_auto_4", "Tahun", 1)]), S("Identitas Pemohon", [T("pspp6_kolom_1", "Nama & Pekerjaan", 1), T("pspp6_kolom_2", "Kewarganegaraan", 1), T("pspp6_kolom_4", "Nomor Telepon/HP", 1), T("pspp6_kolom_5", "Alamat Email", 1), T("pspp6_kolom_3", "Alamat", 1), T("pspp6_kolom_6", "Nama & Pekerjaan", 1), T("pspp6_kolom_7", "Kewarganegaraan", 1), T("pspp6_kolom_9", "Nomor Telepon/HP", 1), T("pspp6_kolom_10", "Alamat Email", 1), T("pspp6_kolom_8", "Alamat", 1)]), S("Status Registrasi & Penandatangan", [T("pspp6_auto_5", "Instansi", 1), T("pspp6_auto_8", "Nomor Register", 1), T("pspp6_auto_6", "Pasal Perbawaslu", 1), T("pspp6_auto_9", "Nomor Perbawaslu", 1)])],
      PSPP7: [S("Informasi Verifikasi", [T("pspp7_auto_1", "Tanggal", 1), T("pspp7_auto_2", "Bulan", 1), T("pspp7_auto_3", "Tahun", 1), T("pspp7_auto_4", "Nomor Tanda Terima Permohonan", 2)]), S("Identitas Pemohon", [T("pspp7_kolom_1", "Nama & Pekerjaan", 1), T("pspp7_kolom_2", "Kewarganegaraan", 1), T("pspp7_kolom_4", "Nomor Telepon/HP", 1), T("pspp7_kolom_5", "Alamat Email", 1), T("pspp7_kolom_3", "Alamat", 1), T("pspp7_kolom_6", "Nama & Pekerjaan", 1), T("pspp7_kolom_7", "Kewarganegaraan", 1), T("pspp7_kolom_9", "Nomor Telepon/HP", 1), T("pspp7_kolom_10", "Alamat Email", 1), T("pspp7_kolom_8", "Alamat", 1)]), S("Penandatangan", [T("pspp7_auto_5", "Tanggal (Pasuruan, ...)", 1)])],
      PSPP10: [S("Informasi Daftar Alat Bukti", [T("pspp10_auto_1", "Nomor Register", 1), T("pspp10_auto_2", "Kota Tujuan (di...)", 1), T("pspp10_auto_3", "Tanggal (Pasuruan, ...)", 1), T("pspp10_r1_no", "Pihak Pengaju", 1)]), S("Penandatangan", [T("pspp10_r1_nama_bukti", "Nama Jelas", 1)]), S("Isian Tambahan (Sinkron Sheet)", [T("pspp10_r1_keterangan", "Baris 1 \u2014 Keterangan", 1), T("pspp10_r2_no", "Baris 2 \u2014 No", 1), T("pspp10_r2_nama_bukti", "Baris 2 \u2014 Nama Alat Bukti", 1), T("pspp10_r2_keterangan", "Baris 2 \u2014 Keterangan", 1), T("pspp10_r3_no", "Baris 3 \u2014 No", 1), T("pspp10_r3_nama_bukti", "Baris 3 \u2014 Nama Alat Bukti", 1), T("pspp10_r3_keterangan", "Baris 3 \u2014 Keterangan", 1), T("pspp10_r4_no", "Baris 4 \u2014 No", 1), T("pspp10_r4_nama_bukti", "Baris 4 \u2014 Nama Alat Bukti", 1), T("pspp10_r4_keterangan", "Baris 4 \u2014 Keterangan", 1), T("pspp10_r5_no", "Baris 5 \u2014 No", 1), T("pspp10_r5_nama_bukti", "Baris 5 \u2014 Nama Alat Bukti", 1), T("pspp10_r5_keterangan", "Baris 5 \u2014 Keterangan", 1)])],
      PSPP11: [S("Nomor Register & Pihak Terkait", [T("pspp11_auto_1", "Nomor Register", 1), T("pspp11_kolom_1", "Nama & Pekerjaan", 1), T("pspp11_kolom_2", "Kewarganegaraan", 1), T("pspp11_kolom_4", "Nomor Telepon/HP", 1), T("pspp11_kolom_5", "Alamat e-mail", 1), T("pspp11_kolom_3", "Alamat", 1), T("pspp11_auto_2", "Tgl Permohonan Pihak Terkait", 1), T("pspp11_auto_5", "Memberikan Kuasa Kepada", 1)]), S("Pemanggilan & Dasar Hukum (Halaman 2)", [T("pspp11_auto_7", "Nomor Surat Panggilan", 1), T("pspp11_auto_4", "Tanggal Surat Panggilan", 1), T("pspp11_auto_9", "Nomor Tanda Terima Surat", 1), T("pspp11_auto_8", "Tanggal Tanda Terima Surat", 1), T("pspp11_auto_3", "Pasal", 1), T("pspp11_kolom_6", "Perbawaslu No", 1), T("pspp11_auto_18", "Tahun", 1)]), S("Rapat Pleno, Majelis & Sekretaris (Hal. 3\u20134)", [T("pspp11_kolom_7", "Instansi Bawaslu", 1), T("pspp11_auto_15", "Hari Pleno", 1), T("pspp11_auto_16", "Tanggal Pleno", 1), T("pspp11_auto_17", "Bulan Pleno", 1), T("pspp11_auto_25", "Tahun Pleno", 1), T("pspp11_auto_22", "Hari Pembacaan", 1), T("pspp11_auto_23", "Tanggal Pembacaan", 1), T("pspp11_auto_36", "Bulan Pembacaan", 1), T("pspp11_auto_37", "Tahun Pembacaan", 1), T("pspp11_kolom_8", "Anggota Majelis 1", 1), T("pspp11_kolom_9", "Ketua Majelis", 1), T("pspp11_auto_20", "Anggota Majelis 2", 1), T("pspp11_auto_6", "Nama Majelis Pengganti", 1), T("pspp11_auto_10", "Nama Sekretaris", 1), T("pspp11_auto_11", "NIP Sekretaris", 1)]), S("Isian Tambahan (Sinkron Sheet)", [T("pspp11_auto_12", "Register", 1), T("pspp11_auto_13", "Provinsi", 1), T("pspp11_auto_14", "Kabupaten/Kota", 1), T("pspp11_auto_19", "Tahun *****) yang Dihadiri oleh 1", 2), T("pspp11_auto_21", "3", 1), T("pspp11_auto_24", "Tanggal", 1), T("pspp11_auto_26", "Tanggal Bulan Tahun *******) oleh 1", 2), T("pspp11_auto_27", "2", 1), T("pspp11_auto_28", "3", 1), T("pspp11_auto_29", "Provinsi", 1), T("pspp11_auto_30", "Kabupaten/Kota", 1), T("pspp11_auto_31", "/Bawaslu Kabupaten/Kota *) dan Dibantu oleh", 2), T("pspp11_auto_32", "Provinsi", 1), T("pspp11_auto_33", "Kabupaten/Kota", 1), T("pspp11_auto_34", "Hari", 1), T("pspp11_auto_35", "Tanggal", 1), T("pspp11_auto_38", "Tahun *****) yang Dihadiri oleh 1", 2), T("pspp11_auto_39", "2", 1), T("pspp11_auto_40", "3", 1), T("pspp11_auto_41", "Hari", 1), T("pspp11_auto_42", "Tanggal", 1), T("pspp11_auto_43", "Tanggal", 1), T("pspp11_auto_44", "Tahun", 1), T("pspp11_auto_45", "Tanggal Bulan Tahun *******) oleh 1", 2), T("pspp11_auto_46", "2", 1), T("pspp11_auto_47", "3", 1), T("pspp11_auto_48", "Provinsi", 1), T("pspp11_auto_49", "Kabupaten", 1), T("pspp11_auto_50", "Kabupaten", 1), T("pspp11_auto_51", "/ Bawaslu Kabupaten /Kota *) dan", 2), T("pspp11_auto_52", "Sebagai Majelis Pengganti serta Dibantu oleh", 2)])],
      PSPP12: [S("Informasi Pemeriksaan Pihak Terkait", [T("pspp12_auto_1", "Instansi Bawaslu", 1), T("pspp12_auto_6", "Nomor Register", 1), T("pspp12_auto_3", "Tanggal", 1), T("pspp12_auto_4", "Bulan", 1), T("pspp12_auto_5", "Tahun", 1)]), S("Identitas Pihak Terkait", [T("pspp12_kolom_1", "Nama & Pekerjaan", 1), T("pspp12_kolom_2", "Kewarganegaraan", 1), T("pspp12_kolom_4", "Nomor Telepon/HP", 1), T("pspp12_kolom_5", "Alamat e-mail", 1), T("pspp12_kolom_3", "Alamat", 1), T("pspp12_kolom_6", "Nama & Pekerjaan", 1), T("pspp12_kolom_7", "Kewarganegaraan", 1), T("pspp12_kolom_9", "Nomor Telepon/HP", 1), T("pspp12_kolom_10", "Alamat e-mail", 1), T("pspp12_kolom_8", "Alamat", 1)]), S("Status & Penandatangan", [T("pspp12_auto_7", "Tanggal (Pasuruan, ...)", 1), T("pspp12_auto_2", "Perbawaslu Nomor", 1)])],
      PSPP13: [S("Kepala Surat Panggilan", [T("pspp13_kolom_1", "Nomor Surat", 1), T("pspp13_kolom_2", "Lampiran", 1), T("pspp13_auto_1", "Perihal", 1), T("pspp13_auto_2", "Kepada Yth.", 1), T("pspp13_auto_3", "Di", 1)]), S("Isi Panggilan & Jadwal", [T("pspp13_auto_4", "Instansi Pemanggil", 1), T("pspp13_auto_5", "Memanggil", 1), T("pspp13_auto_6", "Nomor Register", 1)])],
      PSPP14: [S("Informasi Jadwal", [T("pspp14_auto_1", "Nomor Register", 1), T("pspp14_r1_hari_tanggal", "Tanggal (Pasuruan, ...)", 1)]), S("Penandatangan", [T("pspp14_r1_jam", "Jabatan", 1), T("pspp14_r1_pimpinan", "Nama Lengkap", 1), T("pspp14_r1_agenda", "NIP", 1)]), S("Isian Tambahan (Sinkron Sheet)", [T("pspp14_r1_tempat", "Baris 1 \u2014 Tempat", 1), T("pspp14_r2_hari_tanggal", "Baris 2 \u2014 Hari/Tanggal", 1), T("pspp14_r2_jam", "Baris 2 \u2014 Jam", 1), T("pspp14_r2_pimpinan", "Baris 2 \u2014 Pimpinan Mediasi/Majelis Adjudikasi", 2), T("pspp14_r2_agenda", "Baris 2 \u2014 Agenda", 1), T("pspp14_r2_tempat", "Baris 2 \u2014 Tempat", 1), T("pspp14_r3_hari_tanggal", "Baris 3 \u2014 Hari/Tanggal", 1), T("pspp14_r3_jam", "Baris 3 \u2014 Jam", 1), T("pspp14_r3_pimpinan", "Baris 3 \u2014 Pimpinan Mediasi/Majelis Adjudikasi", 2), T("pspp14_r3_agenda", "Baris 3 \u2014 Agenda", 1), T("pspp14_r3_tempat", "Baris 3 \u2014 Tempat", 1)])],
      PSPP15: [S("Waktu Pelaksanaan Sumpah/Janji", [T("pspp15_auto_1", "Hari", 1), T("pspp15_auto_3", "Tanggal", 1), T("pspp15_auto_4", "Bulan", 1), T("pspp15_auto_2", "Tahun", 1), T("pspp15_auto_5", "Sekitar Pukul", 1)]), S("Identitas  & Sumpah", [T("pspp15_auto_7", "Agama", 1), T("pspp15_auto_8", "Nomor Register Permohonan", 1), T("pspp15_auto_6", "Sumpah / Janji", 1)])],
      PSPP16: [S("Waktu Pelaksanaan Sumpah/Janji", [T("pspp16_auto_1", "Hari", 1), T("pspp16_auto_3", "Tanggal", 1), T("pspp16_auto_4", "Bulan", 1), T("pspp16_auto_2", "Tahun", 1), T("pspp16_auto_5", "Sekitar Pukul", 1)]), S("Identitas  & Sumpah", [T("pspp16_auto_7", "Agama", 1), T("pspp16_auto_8", "Nomor Register Permohonan", 1), T("pspp16_auto_6", "Sumpah / Janji", 1)])],
      PSPP17: [S("Informasi Mediasi", [T("pspp17_kolom_1", "Nomor Register", 1), T("pspp17_auto_1", "Hari", 1), T("pspp17_auto_4", "Tanggal", 1), T("pspp17_auto_5", "Bulan", 1), T("pspp17_auto_2", "Tahun", 1), T("pspp17_kolom_2", "Pimpinan Mediasi 1", 1), T("pspp17_kolom_3", "Pimpinan Mediasi 2", 1), T("pspp17_kolom_4", "Pimpinan Mediasi 3", 1)]), S("Hasil Mediasi", [T("pspp17_auto_3", "Status Kesepakatan", 1)]), S("Penandatangan (Halaman 2)", [T("pspp17_auto_6", "Pimpinan Mediasi", 1), T("pspp17_auto_7", "Sekretaris", 1), T("pspp17_auto_8", "NIP Sekretaris", 1), T("pspp17_auto_9", "Pemohon", 1)])],
      PSPP18: [S("Informasi Adjudikasi", [T("pspp18_kolom_1", "Nomor Register", 1), T("pspp18_auto_1", "Hari", 1), T("pspp18_auto_2", "Tanggal", 1), T("pspp18_kolom_2", "Bulan", 1), T("pspp18_kolom_3", "Tahun", 1), T("pspp18_kolom_4", "Ketua Majelis", 1)])],
      PSPP19: [S("Putusan Kesepakatan & Pemohon", [T("pspp19_auto_1", "Nomor Register", 1), T("pspp19_auto_2", "Nama Pemohon 1", 1), T("pspp19_auto_3", "Pekerjaan", 1), T("pspp19_auto_4", "Kewarganegaraan", 1), T("pspp19_auto_14", "Alamat", 1), T("pspp19_auto_5", "Nomor SK/BA KPU", 1), T("pspp19_auto_8", "Tentang", 1), T("pspp19_auto_28", "Tanggal SK/BA", 1), T("pspp19_auto_35", "Tanggal BA Mediasi", 1)]), S("Rapat Pleno & Majelis Adjudikasi", [T("pspp19_auto_27", "Hari Pleno", 1), T("pspp19_auto_36", "Tanggal Pleno", 1), T("pspp19_auto_29", "Bulan Pleno", 1), T("pspp19_auto_22", "Tahun Pleno", 1), T("pspp19_auto_6", "Anggota Majelis 1", 1), T("pspp19_auto_7", "Ketua Majelis", 1), T("pspp19_auto_32", "Anggota Majelis 2", 1), T("pspp19_auto_9", "Sekretaris", 1), T("pspp19_auto_10", "NIP Sekretaris", 1)]), S("Isian Tambahan (Sinkron Sheet)", [T("pspp19_auto_11", "Kabupaten/Kota", 1), T("pspp19_auto_12", "Berkedudukan di", 1), T("pspp19_auto_13", "Hukum", 1), T("pspp19_auto_15", "Nomor", 1), T("pspp19_auto_16", "Nomor", 1), T("pspp19_auto_17", "Provinsi", 1), T("pspp19_auto_18", "Kabupaten/Kota", 1), T("pspp19_auto_19", "Register", 1), T("pspp19_auto_20", "Register", 1), T("pspp19_auto_21", "Nomor", 1), T("pspp19_auto_23", "Provinsi", 1), T("pspp19_auto_24", "Kabupaten/Kota", 1), T("pspp19_auto_25", "Provinsi", 1), T("pspp19_auto_26", "Kabupaten/Kota", 1), T("pspp19_auto_30", "Tahun", 1), T("pspp19_auto_31", "Tahun ****) yang Dihadiri oleh 1", 2), T("pspp19_auto_33", "3", 1), T("pspp19_auto_34", "Hari", 1), T("pspp19_auto_37", "Tahun", 1), T("pspp19_auto_38", "Tanggal Bulan Tahun ******) oleh 1", 2), T("pspp19_auto_39", "2", 1), T("pspp19_auto_40", "3", 1), T("pspp19_auto_41", "Provinsi", 1), T("pspp19_auto_42", "Kabupaten/Kota", 1), T("pspp19_auto_43", "/Bawaslu Kabupaten/Kota *) dan Dibantu oleh", 2), T("pspp19_auto_44", "Provinsi", 1), T("pspp19_auto_45", "Kabupaten/Kota", 1), T("pspp19_auto_46", "Hari", 1), T("pspp19_auto_47", "Tanggal", 1), T("pspp19_auto_48", "Bulan", 1), T("pspp19_auto_49", "Tahun", 1), T("pspp19_auto_50", "Tahun *****) yang Dihadiri oleh 1", 2), T("pspp19_auto_51", "2", 1), T("pspp19_auto_52", "3", 1), T("pspp19_auto_53", "Hari", 1), T("pspp19_auto_54", "Tanggal", 1), T("pspp19_auto_55", "Tanggal", 1), T("pspp19_auto_56", "Tahun", 1), T("pspp19_auto_57", "Tanggal Bulan Tahun *******) oleh 1", 2), T("pspp19_auto_58", "2", 1), T("pspp19_auto_59", "3", 1), T("pspp19_auto_60", "Provinsi", 1), T("pspp19_auto_61", "Kabupaten", 1), T("pspp19_auto_62", "Kabupaten", 1), T("pspp19_auto_63", "/ Bawaslu Kabupaten /Kota *) dan", 2), T("pspp19_auto_64", "Sebagai Majelis Pengganti serta Dibantu oleh", 2), T("pspp19_auto_65", "Provinsi", 1), T("pspp19_auto_66", "Kab\u2026./Kota", 1)])],
      PSPP20: [S("Putusan Gugur & Pemohon", [T("pspp20_kolom_1", "Nomor Register", 1), T("pspp20_kolom_2", "Instansi Bawaslu", 1), T("pspp20_kolom_5", "Nama Pemohon", 1), T("pspp20_kolom_6", "Pekerjaan", 1), T("pspp20_kolom_3", "Kewarganegaraan", 1), T("pspp20_kolom_4", "Alamat", 1), T("pspp20_kolom_7", "Nomor Surat Panggilan", 1), T("pspp20_kolom_8", "Nomor Tanda Terima Surat", 1)]), S("Majelis Adjudikasi & Sekretaris", [T("pspp20_auto_1", "Anggota Majelis 1", 1)])],
      PSPP21: [S("Informasi Putusan & Pihak", [T("pspp21_auto_4", "Nomor Register", 1), T("pspp21_auto_1", "Instansi Bawaslu", 1), T("pspp21_auto_2", "Nama Pemohon", 1), T("pspp21_auto_5", "Partai Politik", 1), T("pspp21_auto_10", "Nomor SK/BA KPU", 1), T("pspp21_auto_18", "Tentang", 1), TA("pspp21_auto_3", "Pokok Permohonan Pemohon", 2, 3), TA("pspp21_auto_6", "Jawaban Termohon", 2, 3)]), S("Pendapat Hukum & Amar Putusan", [T("pspp21_auto_7", "Isi Perintah Penerbitan Keputusan", 2), T("pspp21_auto_8", "Anggota Majelis 1", 1), T("pspp21_auto_9", "Ketua Majelis", 1), T("pspp21_auto_58", "Anggota Majelis 2", 1), T("pspp21_auto_11", "Sekretaris", 1), T("pspp21_auto_12", "NIP Sekretaris", 1), T("pspp21_auto_13", "Pilihan Amar Putusan", 1), TA("pspp21_auto_14", "Pendapat Hukum Majelis", 2, 3)]), S("Isian Tambahan (Sinkron Sheet)", [T("pspp21_auto_15", "Kabupaten/Kota", 1), T("pspp21_auto_16", "Kabupaten/Kota", 1), T("pspp21_auto_17", "Nomor", 1), T("pspp21_auto_19", "Provinsi", 1), T("pspp21_auto_20", "Kabupaten/Kota", 1), T("pspp21_auto_21", "Berkedudukan Jika Menggunakan di", 2), T("pspp21_auto_22", "Berkedudukan di", 1), T("pspp21_auto_23", "Alamat", 1), T("pspp21_auto_24", "Tanggal", 1), T("pspp21_auto_25", "Provinsi", 1), T("pspp21_auto_26", "Kabupaten/Kota", 1), T("pspp21_auto_27", "Tanggal", 1), T("pspp21_auto_28", "Register", 1), T("pspp21_auto_29", "Provinsi", 1), T("pspp21_auto_30", "Kabupaten/Kota", 1), T("pspp21_auto_31", "Register", 1), T("pspp21_auto_32", "Register", 1), T("pspp21_auto_33", "Tanggal", 1), T("pspp21_auto_34", "Tahun", 1), T("pspp21_auto_35", "Telah Dileges dan Diberi Tanda P", 2), T("pspp21_auto_36", "Dst", 1), T("pspp21_auto_37", "Telah Dileges serta Diberi Tanda T", 2), T("pspp21_auto_38", "Telah Dileges serta Diberi Tanda T", 2), T("pspp21_auto_39", "Dst", 1), T("pspp21_auto_40", "Telah Dileges dan Diberi Tanda PT", 2), T("pspp21_auto_41", "Telah Dileges dan Diberi Tanda PT", 2), T("pspp21_auto_42", "Dst", 1), T("pspp21_auto_43", "Kab/Kota", 1), T("pspp21_auto_44", "Tanggal", 1), T("pspp21_auto_45", "KEWENANGAN BAWASLU/BAWASLU PROVINSI", 2), T("pspp21_auto_46", "KEWENANGAN BAWASLU/BAWASLU PROVINSI /BAWASLU KABUPATEN/KOTA", 2), T("pspp21_auto_47", "Tanggal", 1), T("pspp21_auto_48", "Nomor", 1), T("pspp21_auto_49", "Nomor", 1), T("pspp21_auto_50", "Kab/Kota", 1), T("pspp21_auto_51", "Memuat", 1), T("pspp21_auto_52", "auto 52", 1), T("pspp21_auto_53", "Provinsi", 1), T("pspp21_auto_54", "Kabupaten\u2026./Kota", 1), T("pspp21_auto_55", "Tanggal\u2026.bulan", 1), T("pspp21_auto_56", "Tahun", 1), T("pspp21_auto_57", "Tahun *******) yang Dihadiri oleh 1", 2), T("pspp21_auto_59", "3", 1), T("pspp21_auto_60", "Tanggal\u2026.bulan", 1), T("pspp21_auto_61", "Tahun", 1), T("pspp21_auto_62", "Hari\u2026 Tanggal\u2026.bulan Tahun *********) oleh 1", 2), T("pspp21_auto_63", "2", 1), T("pspp21_auto_64", "3", 1), T("pspp21_auto_65", "Provinsi", 1), T("pspp21_auto_66", "Kabupaten", 1), T("pspp21_auto_67", "Kabupaten", 1), T("pspp21_auto_68", "Provinsi", 1), T("pspp21_auto_69", "Kabupaten\u2026./Kota", 1), T("pspp21_auto_70", "Tanggal\u2026.bulan", 1), T("pspp21_auto_71", "Tahun", 1), T("pspp21_auto_72", "Tahun *******) yang Dihadiri oleh 1", 2), T("pspp21_auto_73", "2", 1), T("pspp21_auto_74", "3", 1), T("pspp21_auto_75", "Tanggal\u2026.bulan", 1), T("pspp21_auto_76", "Tahun", 1), T("pspp21_auto_77", "Hari\u2026 Tanggal\u2026.bulan Tahun *********) oleh 1", 2), T("pspp21_auto_78", "2", 1), T("pspp21_auto_79", "3", 1), T("pspp21_auto_80", "Provinsi", 1), T("pspp21_auto_81", "Kabupaten", 1), T("pspp21_auto_82", "Kabupaten", 1), T("pspp21_auto_83", "/ Bawaslu Kabupaten /Kota *) dan", 2), T("pspp21_auto_84", "Provinsi", 1), T("pspp21_auto_85", "Kab\u2026./Kota", 1)])],
      PSPP22: [S("Data Sengketa Antarpeserta", [T("pspp22_tanggal", "Tanggal (dd/mm/yyyy)", 1), T("pspp22_kolom_1", "Tempat Kejadian", 1), T("pspp22_kolom_2", "Nama", 1), T("pspp22_kolom_3", "Nama", 1), T("pspp22_ktp_pemohon", "KTP", 1), T("pspp22_surat_kuasa_pemohon", "Surat Kuasa", 1), T("pspp22_ktp_termohon", "KTP", 1), T("pspp22_surat_kuasa_termohon", "Surat Kuasa", 1)]), S("Hasil Penyelesaian Sengketa (Halaman 2)", [T("pspp22_hasil", "Hasil Mediasi", 1)]), S("Penandatangan", [T("pspp22_permasalahan_1", "Pemohon", 1), T("pspp22_tanggapan_1", "Termohon", 1), T("pspp22_permasalahan_2", "Ketua/Anggota", 1)]), S("Isian Tambahan (Sinkron Sheet)", [T("pspp22_permasalahan_3", "Permasalahan 3", 1), T("pspp22_permasalahan_4", "Permasalahan 4", 1), T("pspp22_permasalahan_5", "Permasalahan 5", 1), T("pspp22_tanggapan_2", "Tanggapan Termohon 2", 1), T("pspp22_tanggapan_3", "Tanggapan Termohon 3", 1), T("pspp22_tanggapan_4", "Tanggapan Termohon 4", 1), T("pspp22_tanggapan_5", "Tanggapan Termohon 5", 1), T("pspp22_bukti_1", "Bukti 1", 1), T("pspp22_bukti_2", "Bukti 2", 1), T("pspp22_bukti_3", "Bukti 3", 1), T("pspp22_bukti_4", "Bukti 4", 1), T("pspp22_bukti_5", "Bukti 5", 1), T("pspp22_putusan_pengawas", "Putusan Pengawas Pemilu", 1), T("pspp22_putusan_1", "Putusan Pengawas Pemilu 1", 1), T("pspp22_disepakati_1", "Hal yang Disepakati 1", 1), T("pspp22_putusan_2", "Putusan Pengawas Pemilu 2", 1), T("pspp22_disepakati_2", "Hal yang Disepakati 2", 1), T("pspp22_putusan_3", "Putusan Pengawas Pemilu 3", 1), T("pspp22_disepakati_3", "Hal yang Disepakati 3", 1), T("pspp22_putusan_4", "Putusan Pengawas Pemilu 4", 1), T("pspp22_disepakati_4", "Hal yang Disepakati 4", 1), T("pspp22_putusan_5", "Putusan Pengawas Pemilu 5", 1), T("pspp22_disepakati_5", "Hal yang Disepakati 5", 1), T("pspp22_auto_1", "(", 1), T("pspp22_auto_2", "( ) (", 1)])],
      PSPP23: [S("Petikan Putusan & Pemohon", [T("pspp23_auto_4", "Nomor Register", 1), T("pspp23_auto_1", "Instansi Bawaslu", 1), T("pspp23_auto_2", "Nama Pemohon", 1), T("pspp23_auto_3", "Pekerjaan", 1), T("pspp23_auto_5", "Kewarganegaraan", 1), T("pspp23_auto_6", "Alamat", 1), T("pspp23_auto_7", "Termohon (KPU)", 1), T("pspp23_auto_8", "Nomor SK/BA", 1), T("pspp23_auto_9", "Tentang", 1), T("pspp23_auto_10", "Tanggal SK/BA", 1)]), S("Amar Petikan Putusan", [T("pspp23_auto_11", "Isi Perintah (Jika Dikabulkan)", 2), T("pspp23_auto_12", "Pilihan Amar", 1)]), S("Rapat Pleno & Majelis Adjudikasi", [T("pspp23_auto_13", "Hari Pleno", 1), T("pspp23_auto_14", "Tanggal Pleno", 1), T("pspp23_auto_15", "Bulan Pleno", 1), T("pspp23_auto_18", "Tahun Pleno", 1), T("pspp23_auto_16", "Anggota Majelis 1", 1), T("pspp23_auto_17", "Ketua Majelis", 1), T("pspp23_auto_20", "Anggota Majelis 2", 1), T("pspp23_auto_19", "Sekretaris", 1), T("pspp23_auto_21", "NIP Sekretaris", 1)]), S("Isian Tambahan (Sinkron Sheet)", [T("pspp23_auto_22", "Tanggal\u2026.bulan", 1), T("pspp23_auto_23", "Tahun", 1), T("pspp23_auto_24", "Hari\u2026 Tanggal\u2026.bulan Tahun ******) oleh 1", 2), T("pspp23_auto_25", "2", 1), T("pspp23_auto_26", "3", 1), T("pspp23_auto_27", "Provinsi", 1), T("pspp23_auto_28", "Kabupaten", 1), T("pspp23_auto_29", "Kabupaten", 1), T("pspp23_auto_30", "Provinsi", 1), T("pspp23_auto_31", "Kabupaten\u2026./Kota", 1), T("pspp23_auto_32", "Tanggal\u2026.bulan", 1), T("pspp23_auto_33", "Tahun", 1), T("pspp23_auto_34", "Tahun ****) yang Dihadiri oleh 1", 2), T("pspp23_auto_35", "2", 1), T("pspp23_auto_36", "3", 1), T("pspp23_auto_37", "Tanggal\u2026.bulan", 1), T("pspp23_auto_38", "Tahun", 1), T("pspp23_auto_39", "Hari\u2026 Tanggal\u2026.bulan Tahun ******) oleh 1", 2), T("pspp23_auto_40", "2", 1), T("pspp23_auto_41", "3", 1), T("pspp23_auto_42", "Provinsi", 1), T("pspp23_auto_43", "Kabupaten", 1), T("pspp23_auto_44", "Kabupaten", 1), T("pspp23_auto_45", "/ Bawaslu Kabupaten /Kota *) dan", 2)])]
    };
    return schemas[modelCode] || null;
  }
  function renderLaporanStructuredFormPspp(host, modelCode) {
    modelCode = String(modelCode || "").trim().toUpperCase();
    const container = document.getElementById("directDocumentWorkspaceContainer");
    if (!container) {
      host.innerHTML = "";
      return;
    }
    if (PSPP_EDITOR_FORMS.includes(modelCode)) {
      pasangDengarPsppEditor();
      const form = String(modelCode).toLowerCase();
      const src = "/sentra/pspp-editor.html?form=" + encodeURIComponent(form);
      const existing = host.querySelector("iframe#psppEditorFrame");
      if (!existing || existing.getAttribute("src") !== src) {
        host.innerHTML = '<iframe id="psppEditorFrame" title="Editor PSPP" src="' + src + '" style="display:block;width:100%;min-height:1100px;border:0;background:#fff;"></iframe>';
      }
      return;
    }
    const override = getPsppInputOverride(modelCode);
    if (override) {
      host.innerHTML = override.map((section) => `<section class="sentra-form-section">
                        <h4 class="sentra-form-section-title">${window.escapeHtmlText(section.title)}</h4>
                        <div class="sentra-form-grid">
                            ${section.fields.map(window.renderLaporanFormField).join("")}
                        </div>
                    </section>`).join("");
      host.querySelectorAll("[data-form-field]").forEach((input) => {
        const key = input.getAttribute("data-form-field");
        input.value = window.ambilNilaiFieldLembar(key);
      });
      return;
    }
    const orderMap = /* @__PURE__ */ new Map();
    let order = 0;
    container.querySelectorAll("*").forEach((el) => orderMap.set(el, order++));
    const tableFields = /* @__PURE__ */ new Set();
    const tableSections = [];
    container.querySelectorAll("table").forEach((t) => {
      if (!t.querySelector("[data-field]")) return;
      const html = window.renderTableKiriHtml(t);
      if (!html) return;
      t.querySelectorAll("[data-field]").forEach((el) => {
        const k = el.getAttribute("data-field");
        if (k) tableFields.add(k);
      });
      tableSections.push({
        jenis: "tabel",
        order: orderMap.get(t) ?? 0,
        title: window.cariJudulBagianPspp(t) || window.judulTabelFallback(t),
        html
      });
    });
    const sudah = /* @__PURE__ */ new Set();
    const fieldSections = [];
    container.querySelectorAll("[data-field]").forEach((el) => {
      const key = el.getAttribute("data-field");
      if (!key || sudah.has(key) || tableFields.has(key)) return;
      sudah.add(key);
      const label = window.cariLabelFieldPspp(el) || window.labelDariKunciFieldPspp(key) || key;
      const ph = el.getAttribute("data-placeholder") || "";
      const multiline = el.getAttribute("data-input") === "textarea";
      fieldSections.push({
        jenis: "field",
        order: orderMap.get(el) ?? 0,
        title: window.cariJudulBagianPspp(el) || "Isian Blangko",
        fields: [{
          key,
          label,
          type: multiline ? "textarea" : "text",
          rows: multiline ? 3 : void 0,
          span: multiline || label.length > 28 ? 2 : 1,
          placeholder: ph && !/^[.\s…]+$/.test(ph) ? ph : ""
        }]
      });
    });
    const semua = [...fieldSections, ...tableSections].sort((a, b) => a.order - b.order);
    const bagian = [];
    semua.forEach((item) => {
      const prev = bagian[bagian.length - 1];
      if (item.jenis === "field" && prev && prev.jenis === "field" && prev.title === item.title) {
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
      if (item.jenis === "field") {
        return `<section class="sentra-form-section">
                        <h4 class="sentra-form-section-title">${window.escapeHtmlText(item.title)}</h4>
                        <div class="sentra-form-grid">
                            ${item.fields.map(window.renderLaporanFormField).join("")}
                        </div>
                    </section>`;
      }
      return `<section class="sentra-form-section sentra-table-section">
                    <h4 class="sentra-form-section-title">${window.escapeHtmlText(item.title)}</h4>
                    ${item.html}
                </section>`;
    }).join("");
    host.querySelectorAll("[data-form-field]").forEach((input) => {
      const key = input.getAttribute("data-form-field");
      input.value = window.ambilNilaiFieldLembar(key);
    });
  }

  // src/lib/core/sheet-workspace.js
  var sheet_workspace_exports = {};
  __export(sheet_workspace_exports, {
    ambilNilaiFieldLembar: () => ambilNilaiFieldLembar,
    applyWadahMetadataToCurrentSheet: () => applyWadahMetadataToCurrentSheet,
    attachNamaTerkonek: () => attachNamaTerkonek,
    daftarFieldWajibLaporanKosong: () => daftarFieldWajibLaporanKosong,
    getCurrentDirectWorkspaceSnapshotHTML: () => getCurrentDirectWorkspaceSnapshotHTML,
    getNilaiFieldWajibLaporan: () => getNilaiFieldWajibLaporan,
    loadSheetIntoDirectWorkspace: () => loadSheetIntoDirectWorkspace,
    renderLanjutSimpanPanel: () => renderLanjutSimpanPanel,
    resetCurrentSheetToTemplate: () => resetCurrentSheetToTemplate,
    setNilaiWadahNama: () => setNilaiWadahNama,
    syncWadahMetadataToSheet: () => syncWadahMetadataToSheet,
    tulisIsian: () => tulisIsian,
    tulisNamaKeGrup: () => tulisNamaKeGrup,
    validasiLaporanWajib: () => validasiLaporanWajib
  });
  function loadSheetIntoDirectWorkspace(modelCode) {
    const container = document.getElementById("directDocumentWorkspaceContainer");
    if (!container) return;
    const templateKustom = !!appState.replacedForms[modelCode] || appState.customTemplates.some((t) => t.code === modelCode);
    const pakaiFormTerstruktur = !templateKustom && (!!window.LAPORAN_FORM_SCHEMAS[modelCode] || window.isPsppModel(modelCode));
    container.contentEditable = pakaiFormTerstruktur ? "false" : "true";
    const wadah = (id) => document.getElementById(id)?.value || "";
    const defaultData = {
      nomor: wadah("wadah_nomor"),
      nomor_tbpl: wadah("wadah_nomor"),
      pelapor_nama: wadah("wadah_pelapor"),
      nama: wadah("wadah_pelapor"),
      pemohon: wadah("wadah_pelapor"),
      ttd_pelapor: wadah("wadah_pelapor"),
      ttd_pemohon: wadah("wadah_pelapor"),
      dilaporkan_tgl: wadah("wadah_tanggal"),
      haritgl: wadah("wadah_tanggal"),
      tgl_lapor: wadah("wadah_tanggal"),
      tanggal: wadah("wadah_tanggal"),
      ttd_penerima: wadah("wadah_penerima")
    };
    const htmlPspp = window.isPsppModel(modelCode) ? renderPsppDocument(modelCode, defaultData) : "";
    const html = generateOfficialDocumentHTML(modelCode, defaultData);
    container.innerHTML = html && html.trim() ? html : htmlPspp;
    if (window.isPsppModel(modelCode)) container.classList.add("pspp-active");
    else container.classList.remove("pspp-active");
    if (pakaiFormTerstruktur) {
      container.querySelectorAll("[contenteditable]").forEach((el) => {
        el.removeAttribute("contenteditable");
      });
    }
    if (!pakaiFormTerstruktur) {
      attachDotFieldBehavior(container);
      attachPsppFieldBehavior(container);
      attachSheetPasteCleanup(container);
      attachNamaTerkonek(container);
      simpanPristinBarisDst(container);
      attachDstAutoBehavior(container);
      simpanPristinBarisTabel(container);
      attachTabelAutoBehavior(container);
      pasangTombolHapusBaris(container);
      attachHapusBarisBehavior(container);
    }
    toggleAttachedImagesOnSheet();
    applyWadahMetadataToCurrentSheet();
    window.renderLaporanStructuredForm(modelCode);
    if (typeof window.restoreAutoSaveForm === "function") {
      window.restoreAutoSaveForm(modelCode);
    }
  }
  function resetCurrentSheetToTemplate() {
    if (typeof window.__sentraResetActiveEditor === "function") window.__sentraResetActiveEditor();
    try {
      localStorage.removeItem("sentra_autosave_" + (appState && appState.activeFormModel ? appState.activeFormModel : ""));
    } catch (e) {
    }
    const hostReset = document.getElementById("laporanStructuredForm");
    if (hostReset) {
      hostReset.querySelectorAll("[data-form-field]").forEach(function(el) {
        if (el.type === "checkbox" || el.type === "radio") {
          el.checked = false;
        } else if (el.tagName === "SELECT") {
          el.value = "";
          if (el.selectedIndex < 0) el.selectedIndex = 0;
        } else {
          el.value = "";
        }
      });
    }
    const containerReset = document.getElementById("directDocumentWorkspaceContainer");
    if (containerReset) {
      containerReset.querySelectorAll("[data-field]").forEach(function(el) {
        el.innerHTML = "";
        el.removeAttribute("data-kosong");
        el.classList.remove("data-kosong");
      });
    }
    document.querySelectorAll('input[type="file"]').forEach(function(el) {
      el.value = "";
    });
    if (appState) {
      appState.evidenceImages = [];
      appState.evidenceVideoDriveLink = "";
    }
    const evidencePreviewReset = document.getElementById("evidenceImagesPreviewList");
    if (evidencePreviewReset) evidencePreviewReset.innerHTML = "";
    const evidenceVideoReset = document.getElementById("evidence_video_drive_link");
    if (evidenceVideoReset) evidenceVideoReset.value = "";
    const editorFrameReset = document.getElementById("psppEditorFrame");
    if (editorFrameReset && editorFrameReset.contentWindow) {
      editorFrameReset.contentWindow.postMessage({ type: "SENTRA_PSPP_EDITOR_CLEAR" }, "*");
    }
    ["wadah_nomor", "wadah_pelapor", "wadah_tanggal", "wadah_penerima"].forEach(function(id) {
      const el = document.getElementById(id);
      if (!el) return;
      el.value = "";
    });
    document.querySelectorAll("[data-sentra-status]").forEach(function(el) {
      el.removeAttribute("data-sentra-status");
    });
    const hostReset2 = document.getElementById("laporanStructuredForm");
    if (hostReset2) hostReset2.querySelectorAll(".sentra-status-btn").forEach(function(el) {
      el.classList.remove("aktif");
      el.setAttribute("aria-pressed", "false");
    });
    if (typeof window.renderEvidenceImageThumbnails === "function") {
      window.renderEvidenceImageThumbnails();
    }
    if (typeof window.refreshPelaporStatus === "function") {
      window.refreshPelaporStatus();
    }
    if (typeof window.renderFormStepFlow === "function") {
      window.renderFormStepFlow();
    }
    loadSheetIntoDirectWorkspace(appState.activeFormModel);
    showToast("Lembar formulir direset ke tampilan awal template.");
  }
  function tulisIsian(el, teks) {
    if (!el) return;
    el.innerText = teks ?? "";
    normalizeDotField(el);
  }
  function tulisNamaKeGrup(grup, nilai, kecuali) {
    const container = document.getElementById("directDocumentWorkspaceContainer");
    if (!container) return;
    (GRUP_NAMA[grup] || []).forEach((field) => {
      container.querySelectorAll(`[data-field="${field}"]`).forEach((el) => {
        if (kecuali && el === kecuali) return;
        if ((el.innerText || "").trim() === String(nilai ?? "").trim()) return;
        tulisIsian(el, nilai);
      });
    });
  }
  function syncWadahMetadataToSheet(fieldType, value) {
    const container = document.getElementById("directDocumentWorkspaceContainer");
    if (!container) return;
    const write = (selector, text) => {
      container.querySelectorAll(selector).forEach((el) => tulisIsian(el, text));
    };
    if (fieldType === "nomor") {
      write('[data-field="nomor"]', value);
      write('[data-field="pspp3_nomor"]', value);
    } else if (fieldType === "pelapor" || fieldType === "penerima") {
      tulisNamaKeGrup(fieldType, value);
    } else if (fieldType === "tanggal") {
      write('[data-field="tanggal"]', value);
      write('[data-field="pspp1_kota_tanggal"], [data-field="pspp2_kota_tanggal"]', value);
    }
    if (typeof refreshStructuredFormValues === "function") window.refreshStructuredFormValues();
    if (typeof window.autoSaveForm === "function" && appState.activeFormModel) {
      window.autoSaveForm(appState.activeFormModel);
    }
    if (typeof window.scheduleSentraArchiveAutosave === "function") {
      window.scheduleSentraArchiveAutosave();
    }
  }
  function attachNamaTerkonek(container) {
    if (!container || container.dataset.namaTerkonek === "1") return;
    container.dataset.namaTerkonek = "1";
    const kolomDiKursor = (event) => {
      const langsung = event.target && event.target.closest ? event.target.closest("[data-field]") : null;
      if (langsung && container.contains(langsung)) return langsung;
      const sel = window.getSelection();
      if (!sel || !sel.anchorNode) return null;
      let simpul = sel.anchorNode;
      if (simpul.nodeType === 3) simpul = simpul.parentElement;
      if (!simpul || !simpul.closest) return null;
      const el = simpul.closest("[data-field]");
      return el && container.contains(el) ? el : null;
    };
    container.addEventListener("input", (event) => {
      const kolom = kolomDiKursor(event);
      if (!kolom) return;
      const field = kolom.getAttribute("data-field");
      const nilai = (kolom.innerText || "").replace(/\u200B/g, "").trim();
      const kembar = KEMBAR_DARI_FIELD.get(field);
      if (kembar) {
        kembar.forEach((lain) => {
          container.querySelectorAll(`[data-field="${lain}"]`).forEach((el) => {
            if ((el.innerText || "").trim() === nilai) return;
            tulisIsian(el, nilai);
          });
        });
        return;
      }
      const grup = GRUP_DARI_FIELD.get(field);
      if (!grup) return;
      tulisNamaKeGrup(grup, nilai, kolom);
      setNilaiWadahNama(grup, nilai);
    });
  }
  function setNilaiWadahNama(grup, nilai) {
    const bar = document.getElementById(WADAH_DARI_GRUP[grup]);
    if (!bar || bar.value === nilai) return;
    if (bar.tagName === "SELECT") {
      if (!nilai) {
        bar.value = "";
        return;
      }
      const ada = Array.from(bar.options).some((o) => o.value === nilai);
      if (!ada) {
        const opt = document.createElement("option");
        opt.value = nilai;
        opt.textContent = nilai;
        opt.dataset.sementara = "1";
        bar.appendChild(opt);
      }
      bar.value = nilai;
      return;
    }
    bar.value = nilai;
    if (grup === "pelapor") window.updatePelaporStatus(nilai);
  }
  function applyWadahMetadataToCurrentSheet() {
    const nomor = document.getElementById("wadah_nomor")?.value || "";
    const pelapor = document.getElementById("wadah_pelapor")?.value || "";
    const tanggal = document.getElementById("wadah_tanggal")?.value || "";
    const penerima = document.getElementById("wadah_penerima")?.value || "";
    syncWadahMetadataToSheet("nomor", nomor);
    syncWadahMetadataToSheet("pelapor", pelapor);
    syncWadahMetadataToSheet("tanggal", tanggal);
    if (penerima) syncWadahMetadataToSheet("penerima", penerima);
  }
  function renderLanjutSimpanPanel() {
    const container = document.getElementById("directDocumentWorkspaceContainer");
    if (!container) return;
    let panel = document.getElementById("sentraLanjutSimpanPanel");
    if (!panel) {
      panel = document.createElement("div");
      panel.id = "sentraLanjutSimpanPanel";
      panel.className = "no-print";
      panel.style.cssText = "margin:16px auto;max-width:215mm;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;padding:12px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-family:Arial,Helvetica,sans-serif;";
      if (container.parentNode) container.parentNode.insertBefore(panel, container.nextSibling);
      else container.appendChild(panel);
    }
    const kategori = appState.activeLaporanCategory || "pelanggaran";
    const daftar = window.getAllModelsByCategory(kategori);
    const aktif = appState.activeFormModel || "";
    const options = daftar.map(
      (m) => `<option value="${m.code}"${m.code === aktif ? " selected" : ""}>${m.label}${m.builtin ? "" : " (kustom)"}</option>`
    ).join("");
    panel.innerHTML = `
                <span style="font-size:11px;font-weight:600;color:#334155;">Setelah mengisi formulir:</span>
                <button type="button"
                    onclick="window.saveDirectWorkspaceSheetToArchive({silent:false})"
                    style="padding:7px 12px;border-radius:5px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:11px;font-weight:600;cursor:pointer;">
                    Simpan formulir ini
                </button>
                <span style="font-size:11px;color:#64748b;">atau</span>
                <label style="font-size:11px;color:#334155;">Lanjut ke formulir berikutnya (pilih sendiri):</label>
                <select id="sentraLanjutFormSelect"
                    style="padding:6px 8px;border-radius:5px;border:1px solid #cbd5e1;background:#fff;font-size:11px;max-width:260px;">
                    ${options}
                </select>
                <button type="button"
                    onclick="var s=document.getElementById('sentraLanjutFormSelect'); if(s && typeof window.openSpecificForm==='function') window.openSpecificForm(s.value);"
                    style="padding:7px 12px;border-radius:5px;border:1px solid #b91c1c;background:#b91c1c;color:#fff;font-size:11px;font-weight:600;cursor:pointer;">
                    Lanjut
                </button>
                <button type="button"
                    onclick="window.saveDirectWorkspaceSheetToArchive({silent:false}); var s=document.getElementById('sentraLanjutFormSelect'); if(s && typeof window.openSpecificForm==='function') window.openSpecificForm(s.value);"
                    style="padding:7px 12px;border-radius:5px;border:1px solid #0f766e;background:#0f766e;color:#fff;font-size:11px;font-weight:600;cursor:pointer;">
                    Simpan &amp; Lanjut
                </button>
            `;
  }
  function getCurrentDirectWorkspaceSnapshotHTML() {
    const container = document.getElementById("directDocumentWorkspaceContainer");
    const photoBox = document.getElementById("directWorkspaceAttachedPhotos");
    const salinan = container ? container.cloneNode(true) : null;
    if (salinan) salinan.querySelectorAll("." + KELAS_TOMBOL_HAPUS_BARIS).forEach((el) => el.remove());
    let mainHTML = salinan ? salinan.innerHTML : "";
    const photoHTML = photoBox && !photoBox.classList.contains("hidden") ? photoBox.innerHTML : "";
    mainHTML = mainHTML.replace(/\u200B/g, "").replace(/\s+data-kosong="1"/g, "").replace(/\s+tabindex="-1"/g, "");
    return mainHTML + photoHTML;
  }
  function getNilaiFieldWajibLaporan(sumber) {
    if (!sumber) {
      return {
        nomor: document.getElementById("wadah_nomor")?.value ?? "",
        pelapor: document.getElementById("wadah_pelapor")?.value ?? ""
      };
    }
    return {
      nomor: sumber.data?.nomor || sumber.nomor || "",
      pelapor: sumber.data?.pelapor_nama || sumber.pelapor || ""
    };
  }
  function daftarFieldWajibLaporanKosong(sumber) {
    const nilai = getNilaiFieldWajibLaporan(sumber);
    const bersihkan = (v2) => String(v2 ?? "").replace(/\s+/g, " ").trim();
    const kosong = [];
    if (!bersihkan(nilai.nomor) || bersihkan(nilai.nomor) === "-") {
      kosong.push(LABEL_FIELD_WAJIB_LAPORAN.nomor);
    }
    if (!bersihkan(nilai.pelapor) || bersihkan(nilai.pelapor) === "-") {
      kosong.push(LABEL_FIELD_WAJIB_LAPORAN.pelapor);
    }
    return kosong;
  }
  function validasiLaporanWajib(sumber, konteks, senyap) {
    const kosong = daftarFieldWajibLaporanKosong(sumber);
    if (kosong.length === 0) return true;
    if (!senyap && typeof showToast === "function") {
      const kata = konteks === "cetak" ? "dicetak" : "disimpan";
      showToast(`${kosong.join(" dan ")} wajib diisi sebelum dokumen ${kata}.`);
    }
    if (!sumber) {
      const id = kosong.includes(LABEL_FIELD_WAJIB_LAPORAN.pelapor) ? "wadah_pelapor" : "wadah_nomor";
      document.getElementById(id)?.focus();
    }
    return false;
  }
  function ambilNilaiFieldLembar(key) {
    const container = document.getElementById("directDocumentWorkspaceContainer");
    if (!container) return "";
    const el = container.querySelector(`[data-field="${key}"]`);
    return el ? (el.innerText || "").replace(/\s+/g, " ").trim() : "";
  }

  // src/lib/core/forms-input.js
  var forms_input_exports = {};
  __export(forms_input_exports, {
    LAPORAN_FORM_SCHEMAS: () => LAPORAN_FORM_SCHEMAS,
    SENTRA_UNIFIED_F4_FORMS: () => SENTRA_UNIFIED_F4_FORMS,
    openLaporanCategory: () => openLaporanCategory,
    openSpecificForm: () => openSpecificForm,
    pasangNilaiSelectWadah: () => pasangNilaiSelectWadah,
    populateLaporanFormDropdown: () => populateLaporanFormDropdown,
    refreshStructuredFormValues: () => refreshStructuredFormValues2,
    renderLaporanFormField: () => renderLaporanFormField,
    renderLaporanStructuredForm: () => renderLaporanStructuredForm,
    syncStructuredFieldToSheet: () => syncStructuredFieldToSheet,
    toggleLaporanPreview: () => toggleLaporanPreview
  });
  function populateLaporanFormDropdown(category) {
    const select = document.getElementById("modelBSelectDropdown");
    const label = document.getElementById("labelDropdownFormSelect");
    if (!select) return;
    select.innerHTML = "";
    if (label) {
      label.innerText = category === "pelanggaran" ? "Pilih Format Formulir Penanganan Pelanggaran:" : "Pilih Format Formulir Penyelesaian Sengketa:";
    }
    const models = window.getAllModelsByCategory(category);
    models.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.code;
      opt.textContent = m.label;
      if (m.code === appState.activeFormModel) opt.selected = true;
      select.appendChild(opt);
    });
  }
  function openLaporanCategory(category) {
    appState.activeLaporanCategory = category;
    window.switchMenu("laporan");
    const btnPel = document.getElementById("btnCatPelanggaran");
    const btnSgk = document.getElementById("btnCatSengketa");
    const iconPel = document.getElementById("iconCatPelanggaran");
    const iconSgk = document.getElementById("iconCatSengketa");
    if (category === "pelanggaran") {
      if (btnPel) btnPel.className = "p-3.5 rounded border-2 border-sentra-red bg-red-50/40 text-left transition flex items-center justify-between";
      if (btnSgk) btnSgk.className = "p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between";
      if (iconPel) iconPel.className = "fa-solid fa-circle-check text-sentra-red text-base";
      if (iconSgk) iconSgk.className = "fa-regular fa-circle text-slate-400 text-base";
    } else {
      if (btnSgk) btnSgk.className = "p-3.5 rounded border-2 border-sentra-gold bg-amber-50/40 text-left transition flex items-center justify-between";
      if (btnPel) btnPel.className = "p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between";
      if (iconSgk) iconSgk.className = "fa-solid fa-circle-check text-sentra-gold text-base";
      if (iconPel) iconPel.className = "fa-regular fa-circle text-slate-400 text-base";
    }
    const models = window.getAllModelsByCategory(category);
    const currentValid = models.some((m) => m.code === appState.activeFormModel);
    const targetModel = currentValid ? appState.activeFormModel : models[0]?.code || "B1";
    populateLaporanFormDropdown(category);
    window.refreshPelaporStatus();
    openSpecificForm(targetModel);
  }
  function openSpecificForm(modelCode) {
    appState.activeFormModel = modelCode;
    const dropdown = document.getElementById("modelBSelectDropdown");
    if (dropdown) dropdown.value = modelCode;
    const titleEl = document.getElementById("activeFormHeaderTitle");
    if (titleEl) {
      titleEl.innerText = window.getModelLabelByCode(modelCode);
    }
    const pdfLabel = document.getElementById("btnUnduhPdfLabel");
    if (pdfLabel) {
      pdfLabel.innerText = "Unduh PDF (F4)";
    }
    window.loadSheetIntoDirectWorkspace(modelCode);
    window.renderFormStepFlow();
    window.applyWadahMetadataToCurrentSheet();
  }
  var LAPORAN_FORM_SCHEMAS = {
    B1: [
      {
        title: "Identitas Laporan",
        fields: [
          { key: "nomor", label: "Nomor Laporan", type: "text", span: 2, placeholder: "Contoh: 001/LP/PL/Kota-Pasuruan/\u2026" }
        ]
      },
      {
        title: "1. Identitas Pelapor",
        fields: [
          { key: "pelapor_nama", label: "Nama", type: "text", placeholder: "Nama lengkap pelapor" },
          { key: "pelapor_ttl", label: "Tempat / Tanggal Lahir", type: "text", placeholder: "Contoh: Pasuruan, 1 Januari 1990" },
          { key: "pelapor_jk", label: "Jenis Kelamin", type: "select", options: ["Laki-laki", "Perempuan"] },
          { key: "pelapor_pekerjaan", label: "Pekerjaan", type: "text" },
          { key: "pelapor_wni", label: "Kewarganegaraan", type: "text", placeholder: "WNI / WNA" },
          { key: "pelapor_alamat", label: "Alamat", type: "textarea", span: 2 },
          { key: "pelapor_hp", label: "No. Telp / HP", type: "text" },
          { key: "pelapor_email", label: "E-Mail", type: "text" }
        ]
      },
      {
        title: "2. Identitas Terlapor",
        fields: [
          { key: "terlapor_nama", label: "Nama", type: "text" },
          { key: "terlapor_hp", label: "No. Telp / HP", type: "text" },
          { key: "terlapor_alamat", label: "Alamat", type: "textarea", span: 2 }
        ]
      },
      {
        title: "3. Peristiwa yang Dilaporkan",
        fields: [
          { key: "peristiwa_nama", label: "Peristiwa", type: "text", span: 2 },
          { key: "peristiwa_tempat", label: "Tempat Kejadian", type: "text", span: 2 },
          { key: "peristiwa_tgl_kejadian", label: "Hari & Tanggal Kejadian", type: "text" },
          { key: "peristiwa_tgl_diketahui", label: "Hari & Tanggal Diketahui", type: "text" }
        ]
      },
      {
        title: "4. Saksi-saksi",
        fields: [
          { key: "saksi1_nama", label: "Saksi 1 \u2014 Nama", type: "text" },
          { key: "saksi1_hp", label: "Saksi 1 \u2014 No. Telp / HP", type: "text" },
          { key: "saksi1_alamat", label: "Saksi 1 \u2014 Alamat", type: "text", span: 2 },
          { key: "saksi2_nama", label: "Saksi 2 \u2014 Nama", type: "text" },
          { key: "saksi2_hp", label: "Saksi 2 \u2014 No. Telp / HP", type: "text" },
          { key: "saksi2_alamat", label: "Saksi 2 \u2014 Alamat", type: "text", span: 2 },
          { key: "saksi3_nama", label: "Saksi 3 \u2014 Nama", type: "text" },
          { key: "saksi3_hp", label: "Saksi 3 \u2014 No. Telp / HP", type: "text" },
          { key: "saksi3_alamat", label: "Saksi 3 \u2014 Alamat", type: "text", span: 2 }
        ]
      },
      {
        title: "5. Bukti-Bukti",
        fields: [
          { key: "bukti_a", label: "Bukti a", type: "text", span: 2 },
          { key: "bukti_b", label: "Bukti b", type: "text", span: 2 }
        ]
      },
      {
        title: "6. Uraian Singkat Kejadian",
        fields: [
          { key: "uraian", label: "Uraian kronologis", type: "textarea", span: 2, rows: 6 }
        ]
      },
      {
        title: "7. Tempat, Tanggal & Tanda Tangan",
        fields: [
          { key: "dilaporkan_di", label: "Dilaporkan di", type: "text" },
          { key: "dilaporkan_pukul", label: "Pukul", type: "text" },
          { key: "tanggal", label: "Hari & Tanggal Laporan", type: "text", span: 2 },
          { key: "penerima", label: "Nama Penerima Laporan", type: "text" }
        ]
      }
    ],
    B3: [
      {
        title: "Identitas Penerima Laporan",
        fields: [
          { key: "nomor", label: "Nomor Tanda Bukti", type: "text", span: 2 },
          { key: "pelapor", label: "Nama", type: "text" },
          { key: "ttl", label: "Tempat / Tanggal Lahir", type: "text" },
          { key: "hp", label: "No. Telp / HP", type: "text" },
          { key: "waktu", label: "Waktu", type: "text" },
          { key: "alamat", label: "Alamat", type: "textarea", span: 2 },
          { key: "tanggal", label: "Hari & Tanggal", type: "text" }
        ]
      },
      {
        title: "Dokumen yang Disampaikan",
        fields: [
          { key: "dok1", label: "Dokumen 1 \u2014 Bentuk", type: "text", span: 2 },
          { key: "dok1_jml", label: "Dokumen 1 \u2014 Jumlah", type: "text" },
          { key: "bukti_a", label: "Dokumen 2 \u2014 Bentuk", type: "text", span: 2 },
          { key: "dok2_jml", label: "Dokumen 2 \u2014 Jumlah", type: "text" },
          { key: "bukti_b", label: "Dokumen 3 \u2014 Bentuk", type: "text", span: 2 },
          { key: "dok3_jml", label: "Dokumen 3 \u2014 Jumlah", type: "text" }
        ]
      },
      {
        title: "Tempat, Tanggal & Tanda Tangan",
        fields: [
          { key: "tempat_tgl_ttd", label: "Tempat & Tanggal", type: "text", span: 2 },
          { key: "penerima", label: "Nama Penerima Laporan", type: "text" }
        ]
      }
    ],
    B4: [
      {
        title: "Tujuan Pencabutan",
        fields: [
          { key: "di_tempat", label: "Ditujukan ke (di)", type: "text", span: 2 }
        ]
      },
      {
        title: "Isi Pencabutan Laporan",
        fields: [
          { key: "hari_lapor", label: "Hari Laporan", type: "text" },
          { key: "tanggal", label: "Tanggal Laporan", type: "text" },
          { key: "nomor", label: "Nomor Tanda Bukti Penyampaian Laporan", type: "text", span: 2 },
          { key: "alasan", label: "Alasan Pencabutan", type: "textarea", span: 2, rows: 4 }
        ]
      },
      {
        title: "Tanda Tangan",
        fields: [
          { key: "tempat_tgl_ttd", label: "Tempat & Tanggal", type: "text", span: 2 },
          { key: "pelapor", label: "Nama Pelapor", type: "text" }
        ]
      }
    ]
  };
  function renderLaporanFormField(field) {
    const id = `laporanField_${field.key}`;
    const full = field.span === 2 ? " sentra-form-field--full" : "";
    const attr = `id="${window.escapeHtmlText(id)}" data-form-field="${window.escapeHtmlText(field.key)}" oninput="syncStructuredFieldToSheet(this)"`;
    let control = "";
    if (field.type === "textarea") {
      control = `<textarea ${attr} rows="${Number(field.rows) || 3}" class="sentra-form-input" placeholder="${window.escapeHtmlText(field.placeholder || "")}"></textarea>`;
    } else if (field.type === "select") {
      control = `<select ${attr} class="sentra-form-input">
                    <option value="">\u2014 Pilih \u2014</option>
                    ${(field.options || []).map((opt) => `<option value="${window.escapeHtmlText(opt)}">${window.escapeHtmlText(opt)}</option>`).join("")}
                </select>`;
    } else {
      control = `<input type="text" ${attr} class="sentra-form-input" placeholder="${window.escapeHtmlText(field.placeholder || "")}">`;
    }
    const numHtml = "";
    const numbered = "";
    return `<div class="sentra-form-field${full}${numbered}">
                ${numHtml}
                <label for="${window.escapeHtmlText(id)}" class="sentra-form-label">${window.escapeHtmlText(field.label)}</label>
                ${control}
            </div>`;
  }
  var SENTRA_UNIFIED_F4_FORMS = ["B1", "B3", "B3_1", "B4", "PSPP1", "PSPP2", "PSPP3", "PSPP4", "PSPP5", "PSPP6", "PSPP7", "PSPP10", "PSPP11", "PSPP12", "PSPP13", "PSPP14", "PSPP15", "PSPP16", "PSPP17", "PSPP18", "PSPP19", "PSPP20", "PSPP21", "PSPP22", "PSPP23", "PSPP24", "PSPP25", "PSPP26", "PSPP27"];
  function renderLaporanStructuredForm(modelCode) {
    const host = document.getElementById("laporanStructuredForm");
    if (!host) return;
    const wsGrid = document.getElementById("laporanWorkspaceGrid");
    const badge = document.getElementById("laporanFormModelBadge");
    if (badge) {
      badge.innerText = modelCode === "B3_1" ? "B.3.1" : String(modelCode || "").replace("UPLOAD_", "UPLOAD");
    }
    const kustom = !!appState.replacedForms[modelCode] || appState.customTemplates.some((t) => t.code === modelCode);
    if (kustom) {
      if (wsGrid) wsGrid.classList.remove("pspp-full-mode");
      host.innerHTML = `
                    <div class="sentra-form-empty">
                        <i class="fa-solid fa-circle-info"></i>
                        <p>Template kustom ini tidak memiliki skema isian terstruktur. Silakan isi langsung pada pratinjau di sebelah kanan.</p>
                    </div>`;
      return;
    }
    const normCode = String(modelCode || "").trim().toUpperCase();
    if (SENTRA_UNIFIED_F4_FORMS.includes(normCode)) {
      pasangDengarPsppEditor();
      if (wsGrid) wsGrid.classList.add("pspp-full-mode");
      const formKey = normCode.toLowerCase();
      const src = "/sentra/pspp-editor.html?form=" + encodeURIComponent(formKey);
      const existing = host.querySelector("iframe#psppEditorFrame");
      if (window.__SENTRA_PSPP_EDITOR_HTML__) {
        if (!existing) {
          const fr = document.createElement("iframe");
          fr.id = "psppEditorFrame";
          fr.title = "Editor Input Laporan SENTRA F4";
          fr.style.cssText = "display:block;width:100%;height:82vh;min-height:760px;border:0;background:#fff;";
          fr.srcdoc = window.__SENTRA_PSPP_EDITOR_HTML__;
          fr.addEventListener("load", function() {
            try {
              fr.contentWindow.postMessage({ type: "SENTRA_EDITOR_SELECT_FORM", form: formKey }, "*");
            } catch (e) {
            }
          });
          host.innerHTML = "";
          host.appendChild(fr);
        } else {
          try {
            existing.contentWindow.postMessage({ type: "SENTRA_EDITOR_SELECT_FORM", form: formKey }, "*");
          } catch (e) {
          }
        }
      } else if (!existing) {
        const fr = document.createElement("iframe");
        fr.id = "psppEditorFrame";
        fr.title = "Editor Input Laporan SENTRA F4";
        fr.src = src;
        fr.style.cssText = "display:block;width:100%;height:82vh;min-height:760px;border:0;background:#fff;";
        fr.addEventListener("load", function() {
          try {
            fr.contentWindow.postMessage({ type: "SENTRA_EDITOR_SELECT_FORM", form: formKey }, "*");
          } catch (e) {
          }
        });
        host.innerHTML = "";
        host.appendChild(fr);
      } else {
        try {
          existing.contentWindow.postMessage({ type: "SENTRA_EDITOR_SELECT_FORM", form: formKey }, "*");
        } catch (e) {
        }
      }
      return;
    }
    if (wsGrid) wsGrid.classList.remove("pspp-full-mode");
    const schema = LAPORAN_FORM_SCHEMAS[modelCode];
    if (!schema) {
      if (window.isPsppModel(modelCode)) {
        renderLaporanStructuredFormPspp(host, modelCode);
      } else {
        host.innerHTML = `
                        <div class="sentra-form-empty">
                            <i class="fa-solid fa-circle-info"></i>
                            <p>Formulir ini belum memiliki skema isian. Silakan isi langsung pada pratinjau di sebelah kanan.</p>
                        </div>`;
      }
      return;
    }
    host.innerHTML = schema.map((section) => `
                <section class="sentra-form-section">
                    <h4 class="sentra-form-section-title">${window.escapeHtmlText(section.title)}</h4>
                    <div class="sentra-form-grid">
                        ${section.fields.map(renderLaporanFormField).join("")}
                    </div>
                </section>
            `).join("");
    host.querySelectorAll("[data-form-field]").forEach((input) => {
      const key = input.getAttribute("data-form-field");
      const value = window.ambilNilaiFieldLembar(key);
      if (input.tagName === "SELECT") {
        if (value && !Array.from(input.options).some((opt) => opt.value === value)) {
          const opt = document.createElement("option");
          opt.value = value;
          opt.textContent = value;
          input.appendChild(opt);
        }
      }
      input.value = value;
    });
  }
  function pasangNilaiSelectWadah(select, value) {
    if (!select) return;
    if (value && !Array.from(select.options).some((opt) => opt.value === value)) {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = value;
      select.appendChild(opt);
    }
    select.value = value;
  }
  function syncStructuredFieldToSheet(input) {
    const key = input?.getAttribute("data-form-field");
    if (!key) return;
    const value = input.value;
    const container = document.getElementById("directDocumentWorkspaceContainer");
    if (!container) return;
    container.querySelectorAll(`[data-field="${key}"]`).forEach((el) => window.tulisIsian(el, value));
    const grup = GRUP_DARI_FIELD.get(key);
    if (grup) {
      window.tulisNamaKeGrup(grup, value);
      const host = document.getElementById("laporanStructuredForm");
      if (host) {
        (GRUP_NAMA[grup] || []).forEach((fieldKey) => {
          if (fieldKey === key) return;
          host.querySelectorAll(`[data-form-field="${fieldKey}"]`).forEach((lain) => {
            if (lain.value !== value) lain.value = value;
          });
        });
      }
      if (grup === "pelapor") {
        const w = document.getElementById("wadah_pelapor");
        if (w && w.value !== value) w.value = value;
        if (typeof refreshPelaporStatus === "function") window.refreshPelaporStatus();
        if (typeof renderFormStepFlow === "function") window.renderFormStepFlow();
      } else if (grup === "penerima") {
        pasangNilaiSelectWadah(document.getElementById("wadah_penerima"), value);
      }
    }
    if (key === "nomor") {
      const w = document.getElementById("wadah_nomor");
      if (w && w.value !== value) w.value = value;
    } else if (key === "tanggal") {
      const w = document.getElementById("wadah_tanggal");
      if (w && w.value !== value) w.value = value;
    }
    if (typeof window.autoSaveForm === "function" && appState.activeFormModel) {
      window.autoSaveForm(appState.activeFormModel);
    }
    if (typeof window.scheduleSentraArchiveAutosave === "function") {
      window.scheduleSentraArchiveAutosave();
    }
  }
  function refreshStructuredFormValues2() {
    const host = document.getElementById("laporanStructuredForm");
    if (!host) return;
    host.querySelectorAll("[data-form-field]").forEach((input) => {
      const key = input.getAttribute("data-form-field");
      const value = window.ambilNilaiFieldLembar(key);
      if (input.tagName === "SELECT") {
        if (value && !Array.from(input.options).some((opt) => opt.value === value)) {
          const opt = document.createElement("option");
          opt.value = value;
          opt.textContent = value;
          input.appendChild(opt);
        }
      }
      if (input.value !== value) input.value = value;
    });
  }
  function toggleLaporanPreview(force) {
    const body = document.getElementById("laporanPreviewBody");
    const panel = document.getElementById("laporanPreviewPanel");
    const form = document.getElementById("laporanFormPanel");
    const label = document.getElementById("laporanPreviewToggleLabel");
    const icon = document.querySelector("#laporanPreviewToggle i");
    if (!body) return;
    const buka = typeof force === "boolean" ? force : body.classList.contains("hidden");
    body.classList.toggle("hidden", !buka);
    if (panel) {
      panel.classList.toggle("col-span-12", !buka);
      panel.classList.toggle("col-span-7", buka);
    }
    if (form) {
      form.classList.toggle("col-span-12", !buka);
      form.classList.toggle("col-span-5", buka);
    }
    if (label) label.textContent = buka ? "Tutup" : "Lihat";
    if (icon) icon.className = buka ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
  }

  // src/lib/core/forms-table-editor.js
  var forms_table_editor_exports = {};
  __export(forms_table_editor_exports, {
    barisAdalahDst: () => barisAdalahDst,
    hapusBarisTabelKiri: () => hapusBarisTabelKiri,
    pilihStatusBarisTabelKiri: () => pilihStatusBarisTabelKiri,
    renderTableKiriHtml: () => renderTableKiriHtml,
    setStatusBarisTabelKiri: () => setStatusBarisTabelKiri,
    tabelPratinjauDariTombol: () => tabelPratinjauDariTombol,
    tambahBarisTabelKiri: () => tambahBarisTabelKiri,
    ubahStatusBarisTabelKiri: () => ubahStatusBarisTabelKiri
  });
  function renderTableKiriHtml(table) {
    const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector("tbody");
    if (!tbody) return "";
    const bodyRows = Array.from(tbody.querySelectorAll("tr")).filter((tr) => window.selBarisTabel(tr).length >= 2);
    if (!bodyRows.length) return "";
    const lebar = Math.max(...bodyRows.map((tr) => window.selBarisTabel(tr).length));
    if (lebar < 3) return "";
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
    if (!kolomIsian.length) return "";
    const barisPertama = bodyRows[0];
    const selPertama = window.selBarisTabel(barisPertama)[0];
    let kolomNomor = -1;
    if (selPertama && !window.fieldDalamSel(selPertama) && (/^no$/i.test(labels[0] || "") || /^\d+$/.test((selPertama.textContent || "").trim()) || selPertama.classList.contains("td-no"))) {
      kolomNomor = 0;
    }
    let kolomLabel = -1;
    const kandidatLabel = kolomNomor === 0 ? 1 : 0;
    const selLabel = window.selBarisTabel(barisPertama)[kandidatLabel];
    if (selLabel && !window.fieldDalamSel(selLabel) && (selLabel.classList.contains("td-jenis") || /jenis dokumen/i.test(labels[kandidatLabel] || ""))) {
      kolomLabel = kandidatLabel;
    }
    let kolomStatus = -1;
    for (let c = lebar - 1; c >= 0; c--) {
      if (c === kolomNomor || c === kolomLabel || kolomIsian.includes(c)) continue;
      const sel = window.selBarisTabel(barisPertama)[c];
      if (!sel) break;
      const teks = (sel.textContent || "").replace(/\s+/g, " ").trim();
      if (/^(lengkap|tidak lengkap)(\s*\/\s*(lengkap|tidak lengkap))?\*?\)?$/i.test(teks) || sel.hasAttribute("data-sentra-status")) {
        kolomStatus = c;
      }
      break;
    }
    let catatan = "";
    if (kolomStatus < 0) {
      for (let c = lebar - 1; c >= 0; c--) {
        if (c === kolomNomor || c === kolomLabel || kolomIsian.includes(c)) continue;
        const teks = (window.selBarisTabel(barisPertama)[c]?.textContent || "").replace(/\s+/g, " ").trim();
        if (teks) catatan = teks;
        break;
      }
    }
    let tableId = table.getAttribute("data-sentra-table-id");
    if (!tableId) {
      tableId = "pspp-tbl-" + Math.random().toString(36).slice(2, 9);
      table.setAttribute("data-sentra-table-id", tableId);
    }
    const kolomTampil = [];
    if (kolomLabel >= 0) {
      kolomTampil.push({ jenis: "dokumen", label: "Dokumen" });
    } else if (kolomNomor >= 0) {
      kolomTampil.push({ jenis: "nomor", label: "No" });
    }
    kolomIsian.forEach((c) => {
      kolomTampil.push({ jenis: "isian", kolom: c, label: window.ringkasLabelIsian(labels[c], "") });
    });
    if (kolomStatus >= 0) {
      kolomTampil.push({ jenis: "status", label: "Status" });
    }
    const headHtml = `<tr>${kolomTampil.map((k) => `<th>${window.escapeHtmlText(k.label)}</th>`).join("")}<th class="sentra-col-aksi" aria-label="Aksi"></th></tr>`;
    const bodyHtml = bodyRows.map((tr) => {
      const selBaris = window.selBarisTabel(tr);
      const selHtml = kolomTampil.map((k) => {
        if (k.jenis === "dokumen") {
          const no = kolomNomor >= 0 ? (selBaris[kolomNomor]?.textContent || "").trim() : "";
          const teks = (selBaris[kolomLabel]?.textContent || "").replace(/\s+/g, " ").trim();
          return `<td class="sentra-td-dokumen">${window.escapeHtmlText((no ? no + ". " : "") + teks)}</td>`;
        }
        if (k.jenis === "nomor") {
          return `<td class="sentra-td-nomor">${window.escapeHtmlText((selBaris[kolomNomor]?.textContent || "").trim())}</td>`;
        }
        if (k.jenis === "isian") {
          const sel = selBaris[k.kolom];
          const fieldEl = window.fieldDalamSel(sel);
          if (!fieldEl) {
            const teks = (sel?.textContent || "").replace(/\s+/g, " ").trim();
            return teks ? `<td class="sentra-cell-static">${window.escapeHtmlText(teks)}</td>` : "<td></td>";
          }
          const key = fieldEl.getAttribute("data-field") || "";
          const nilai = window.ambilNilaiFieldLembar(key);
          const lebarInput = /uraian|keterangan|nama|alamat|agenda|tempat|pimpinan|dokumen|hari|tanggal/i.test(k.label);
          return `<td class="sentra-cell-fill"><input type="text" class="sentra-form-input${lebarInput ? " sentra-form-input--wide" : ""}" data-form-field="${window.escapeHtmlText(key)}" oninput="syncStructuredFieldToSheet(this)" placeholder="isi" value="${window.escapeHtmlText(nilai)}" aria-label="${window.escapeHtmlText(k.label)}" title="${window.escapeHtmlText(k.label)}"></td>`;
        }
        if (k.jenis === "status") {
          const sel = selBaris[kolomStatus];
          if (sel && !sel.hasAttribute("data-sentra-ket-asli")) {
            sel.setAttribute("data-sentra-ket-asli", (sel.textContent || "").replace(/\s+/g, " ").trim());
          }
          const teks = (sel?.textContent || "").replace(/\s+/g, " ").trim();
          const attr = (sel?.getAttribute("data-sentra-status") || "").trim();
          let status = "";
          if (attr === "Lengkap" || attr === "Tidak Lengkap") {
            status = attr;
          } else if (/^tidak lengkap\*?\)?$/i.test(teks)) {
            status = "Tidak Lengkap";
          } else if (/^lengkap\*?\)?$/i.test(teks)) {
            status = "Lengkap";
          }
          return `<td class="sentra-cell-status">
                            <div class="sentra-status-pilih" role="group" aria-label="Status kelengkapan">
                                <button type="button" class="sentra-status-btn is-lengkap${status === "Lengkap" ? " aktif" : ""}" data-status="Lengkap" onclick="pilihStatusBarisTabelKiri(this, 'Lengkap')" aria-pressed="${status === "Lengkap" ? "true" : "false"}">Lengkap</button>
                                <button type="button" class="sentra-status-btn is-tidak${status === "Tidak Lengkap" ? " aktif" : ""}" data-status="Tidak Lengkap" onclick="pilihStatusBarisTabelKiri(this, 'Tidak Lengkap')" aria-pressed="${status === "Tidak Lengkap" ? "true" : "false"}">Tidak Lengkap</button>
                            </div>
                        </td>`;
        }
        return "<td></td>";
      }).join("");
      return `<tr>${selHtml}<td class="sentra-col-aksi"><button type="button" class="sentra-row-delete" onclick="hapusBarisTabelKiri(this)" title="Hapus baris ini" aria-label="Hapus baris"><i class="fa-solid fa-trash"></i></button></td></tr>`;
    }).join("");
    const minWidth = Math.max(360, kolomTampil.length * 96 + 44);
    return `<div class="sentra-table-wrap" data-sentra-table-id="${window.escapeHtmlText(tableId)}">
                <div class="sentra-table-scroll">
                    <table class="sentra-table sentra-table--form" style="min-width:${minWidth}px">
                        <thead>${headHtml}</thead>
                        <tbody>${bodyHtml}</tbody>
                    </table>
                </div>
                ${catatan ? `<p class="sentra-table-note">Keterangan: ${window.escapeHtmlText(catatan)}</p>` : ""}
                <button type="button" class="sentra-add-row" onclick="tambahBarisTabelKiri(this)"><i class="fa-solid fa-plus"></i> Tambah Baris</button>
            </div>`;
  }
  function tabelPratinjauDariTombol(tombol) {
    const wrap = tombol ? tombol.closest(".sentra-table-wrap") : null;
    const id = wrap ? wrap.getAttribute("data-sentra-table-id") : "";
    const container = document.getElementById("directDocumentWorkspaceContainer");
    if (!id || !container) return { wrap, table: null };
    return { wrap, table: container.querySelector(`table[data-sentra-table-id="${id}"]`) };
  }
  function barisAdalahDst(baris) {
    const selSel = baris.querySelectorAll("td");
    for (let j = 0; j < selSel.length; j++) {
      if (/dan seterusnya|^dst\b/i.test((selSel[j].textContent || "").trim())) return true;
    }
    return false;
  }
  function tambahBarisTabelKiri(tombol) {
    const { wrap, table } = tabelPratinjauDariTombol(tombol);
    if (!wrap || !table) return;
    const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector("tbody");
    if (!tbody) return;
    const daftarBaris = Array.from(tbody.querySelectorAll("tr"));
    let indeksDst = -1;
    for (let i = daftarBaris.length - 1; i >= 0; i--) {
      if (barisAdalahDst(daftarBaris[i])) {
        indeksDst = i;
        break;
      }
    }
    let sumber = null;
    if (indeksDst > 0) {
      for (let i = indeksDst - 1; i >= 0; i--) {
        if (!barisAdalahDst(daftarBaris[i])) {
          sumber = daftarBaris[i];
          break;
        }
      }
      if (!sumber) sumber = daftarBaris[indeksDst - 1];
    } else {
      for (let i = daftarBaris.length - 1; i >= 0; i--) {
        if (!barisAdalahDst(daftarBaris[i]) && daftarBaris[i].querySelector("[data-field]")) {
          sumber = daftarBaris[i];
          break;
        }
      }
    }
    if (!sumber) return;
    let labelBaru = "";
    if (sumber.querySelector("td.td-jenis")) {
      const jawab = window.prompt("Nama dokumen untuk baris baru:", "");
      if (jawab === null) return;
      labelBaru = jawab.trim();
      if (!labelBaru) {
        if (typeof window.showToast === "function") window.showToast("Nama dokumen belum diisi.");
        return;
      }
    }
    const salinan = sumber.cloneNode(true);
    const cap = Date.now().toString(36);
    let urut = 1;
    salinan.querySelectorAll("[data-field]").forEach((el) => {
      const lama = el.getAttribute("data-field") || "tambahan";
      let key = `${lama}_t${cap}_${urut++}`;
      while (document.querySelector(`[data-field="${key}"]`)) key += "x";
      el.setAttribute("data-field", key);
      el.removeAttribute("contenteditable");
      el.textContent = "";
    });
    salinan.querySelectorAll("td.td-ket").forEach((el) => {
      el.removeAttribute("data-sentra-status");
      const asli = el.getAttribute("data-sentra-ket-asli");
      if (asli) el.textContent = asli;
      el.classList.remove("sentra-ket-tidak-lengkap");
    });
    if (labelBaru) {
      const selJenis = salinan.querySelector("td.td-jenis");
      if (selJenis) selJenis.textContent = labelBaru;
    }
    const barisDst = indeksDst >= 0 ? daftarBaris[indeksDst] : null;
    if (barisDst && barisDst.parentNode === tbody) {
      barisDst.parentNode.insertBefore(salinan, barisDst);
    } else {
      tbody.appendChild(salinan);
    }
    Array.from(tbody.querySelectorAll("tr")).forEach((baris, i) => {
      if (barisAdalahDst(baris)) return;
      const no = baris.querySelector("td.td-no");
      if (no) {
        no.textContent = String(i + 1);
        return;
      }
      const selPertamaBaris = window.selBarisTabel(baris)[0];
      if (selPertamaBaris && !window.fieldDalamSel(selPertamaBaris) && /^\d+$/.test((selPertamaBaris.textContent || "").trim())) {
        selPertamaBaris.textContent = String(i + 1);
      }
    });
    wrap.outerHTML = renderTableKiriHtml(table);
  }
  function hapusBarisTabelKiri(tombol) {
    const { wrap, table } = tabelPratinjauDariTombol(tombol);
    const barisKiri = tombol ? tombol.closest("tr") : null;
    if (!wrap || !table || !barisKiri) return;
    const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector("tbody");
    if (!tbody) return;
    const kunci = barisKiri.querySelector("[data-form-field]")?.getAttribute("data-form-field") || "";
    let barisPratinjau = null;
    if (kunci) {
      const sel = table.querySelector(`[data-field="${kunci}"]`);
      barisPratinjau = sel ? sel.closest("tr") : null;
    }
    if (!barisPratinjau) {
      const idx = Array.from(barisKiri.parentElement.children).indexOf(barisKiri);
      barisPratinjau = tbody.querySelectorAll("tr")[idx] || null;
    }
    if (!barisPratinjau) return;
    if (tbody.querySelectorAll("tr").length <= 1) {
      if (typeof window.showToast === "function") window.showToast("Minimal satu baris harus ada.");
      return;
    }
    if (!window.confirm("Hapus baris ini? Isian pada baris tersebut ikut hilang.")) return;
    barisPratinjau.remove();
    Array.from(tbody.querySelectorAll("tr")).forEach((baris, i) => {
      const no = baris.querySelector("td.td-no");
      if (no) {
        no.textContent = String(i + 1);
        return;
      }
      const selPertamaBaris = window.selBarisTabel(baris)[0];
      if (selPertamaBaris && !window.fieldDalamSel(selPertamaBaris) && /^\d+$/.test((selPertamaBaris.textContent || "").trim())) {
        selPertamaBaris.textContent = String(i + 1);
      }
    });
    wrap.outerHTML = renderTableKiriHtml(table);
  }
  function setStatusBarisTabelKiri(el, nilai, bolehBatal) {
    const { table } = tabelPratinjauDariTombol(el);
    const barisKiri = el ? el.closest("tr") : null;
    if (!table || !barisKiri) return;
    const tbody = table.tBodies && table.tBodies[0] ? table.tBodies[0] : table.querySelector("tbody");
    if (!tbody) return;
    const kunci = barisKiri.querySelector("[data-form-field]")?.getAttribute("data-form-field") || "";
    let baris = null;
    if (kunci) {
      const sel = table.querySelector(`[data-field="${kunci}"]`);
      baris = sel ? sel.closest("tr") : null;
    }
    if (!baris) {
      const idx = Array.from(barisKiri.parentElement.children).indexOf(barisKiri);
      baris = tbody.querySelectorAll("tr")[idx] || null;
    }
    if (!baris) return;
    let selKet = baris.querySelector("td.td-ket");
    if (!selKet) {
      const selBaris = window.selBarisTabel(baris);
      selKet = selBaris[selBaris.length - 1];
    }
    if (!selKet) return;
    const statusSekarang = (selKet.getAttribute("data-sentra-status") || "").trim();
    const nilaiBaru = bolehBatal && nilai === statusSekarang ? "" : nilai;
    const asli = (selKet.getAttribute("data-sentra-ket-asli") || "Lengkap/Tidak Lengkap*)").replace(/\s+/g, " ").trim();
    const bisaPilih = /^(lengkap\s*\/\s*tidak lengkap|lengkap|tidak lengkap)\*?\)?$/i.test(asli);
    if (bisaPilih) {
      if (!nilaiBaru) {
        selKet.removeAttribute("data-sentra-status");
        selKet.textContent = asli;
        selKet.classList.remove("sentra-ket-tidak-lengkap");
      } else {
        selKet.setAttribute("data-sentra-status", nilaiBaru);
        const lengkapCoret = nilaiBaru === "Tidak Lengkap" ? " dicoret" : "";
        const tidakCoret = nilaiBaru === "Lengkap" ? " dicoret" : "";
        selKet.innerHTML = `<span class="sentra-status-opsi sentra-status-lengkap${lengkapCoret}">Lengkap</span><span class="sentra-status-pemisah"> / </span><span class="sentra-status-opsi sentra-status-tidak${tidakCoret}">Tidak Lengkap</span>*)`;
        selKet.classList.toggle("sentra-ket-tidak-lengkap", nilaiBaru === "Tidak Lengkap");
      }
    } else if (nilaiBaru) {
      selKet.setAttribute("data-sentra-status", nilaiBaru);
    } else {
      selKet.removeAttribute("data-sentra-status");
    }
    barisKiri.querySelectorAll(".sentra-status-btn").forEach((btn) => {
      const aktif = btn.getAttribute("data-status") === nilaiBaru;
      btn.classList.toggle("aktif", aktif);
      btn.setAttribute("aria-pressed", aktif ? "true" : "false");
    });
    if (el.tagName === "SELECT") {
      el.classList.toggle("is-lengkap", nilaiBaru === "Lengkap");
      el.classList.toggle("is-tidak", nilaiBaru === "Tidak Lengkap");
    }
  }
  function pilihStatusBarisTabelKiri(tombol, nilai) {
    setStatusBarisTabelKiri(tombol, nilai, true);
  }
  function ubahStatusBarisTabelKiri(select) {
    if (!select) return;
    setStatusBarisTabelKiri(select, select.value, false);
  }

  // src/lib/core/pspp-labels.js
  var pspp_labels_exports = {};
  __export(pspp_labels_exports, {
    cariJudulBagianPspp: () => cariJudulBagianPspp,
    cariLabelFieldPspp: () => cariLabelFieldPspp,
    fieldDalamSel: () => fieldDalamSel,
    judulTabelFallback: () => judulTabelFallback,
    labelDariKunciFieldPspp: () => labelDariKunciFieldPspp,
    labelKolomTabel: () => labelKolomTabel,
    ringkasLabelFieldPspp: () => ringkasLabelFieldPspp,
    ringkasLabelIsian: () => ringkasLabelIsian,
    selBarisTabel: () => selBarisTabel,
    teksRingkasPspp: () => teksRingkasPspp,
    teksSebelumFieldPspp: () => teksSebelumFieldPspp
  });
  function teksRingkasPspp(el) {
    return (el?.textContent || "").replace(/\s+/g, " ").trim();
  }
  function cariJudulBagianPspp(field) {
    const container = document.getElementById("directDocumentWorkspaceContainer");
    let halaman = null;
    let node = field;
    while (node && node !== document.body) {
      if (node.classList && node.classList.contains("page")) {
        halaman = node;
        break;
      }
      node = node.parentElement;
    }
    const scope = halaman || container || document;
    const kandidat = Array.from(scope.querySelectorAll(
      ".roman-title, .main-heading, .sub-heading, .section-title, .title-underline, h1, h2, h3, h4"
    ));
    let judul = "";
    kandidat.forEach((el) => {
      if (el.contains(field)) return;
      if (el.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING) {
        const teks = teksRingkasPspp(el);
        if (teks && teks.length > 2) judul = teks;
      }
    });
    if (judul) return judul.slice(0, 90);
    if (halaman) {
      let fieldTop = 0;
      let penelusur = field;
      while (penelusur && penelusur !== halaman && fieldTop === 0) {
        const top = parseFloat((penelusur.style?.top || "").replace("pt", ""));
        if (Number.isFinite(top) && top > 0) fieldTop = top;
        penelusur = penelusur.parentElement;
      }
      const spans = Array.from(halaman.querySelectorAll("span")).map((el) => ({
        teks: teksRingkasPspp(el),
        top: parseFloat((el.style?.top || "").replace("pt", "")) || 0,
        left: parseFloat((el.style?.left || "").replace("pt", "")) || 0
      })).filter((s) => s.teks && s.top < fieldTop - 8 && !/^[\s\d.*/)\-]+$/i.test(s.teks) && !/^(no|dst)$/i.test(s.teks));
      spans.sort((a, b) => a.top - b.top || a.left - b.left);
      const topPertama = spans.length ? spans[0].top : 0;
      const dariSpans = spans.filter((s) => s.top - topPertama <= 4).slice(0, 8).map((s) => s.teks).join(" ").replace(/\s+/g, " ").trim();
      if (dariSpans.length > 3) return dariSpans.slice(0, 90);
      const pages = Array.from((container || document).querySelectorAll(".page"));
      const indeks = pages.indexOf(halaman);
      if (indeks >= 0) return `Halaman ${indeks + 1}`;
    }
    return "Isian Blangko";
  }
  function judulTabelFallback(table) {
    const teks = (table.querySelector("thead")?.textContent || "").replace(/\s+/g, " ").toLowerCase();
    if (/jenis dokumen/.test(teks)) return "KELENGKAPAN DOKUMEN";
    if (/alat bukti/.test(teks)) return "DAFTAR ALAT BUKTI";
    if (/nama bukti/.test(teks)) return "DAFTAR BUKTI";
    if (/hari\/tanggal|pimpinan mediasi/.test(teks)) return "JADWAL PERSIDANGAN";
    return "Tabel Isian";
  }
  function teksSebelumFieldPspp(field) {
    const dilewati = /* @__PURE__ */ new Set(["STYLE", "SCRIPT", "NOSCRIPT", "TEMPLATE"]);
    let node = field;
    for (let naik = 0; naik < 4 && node && node !== document.body; naik++) {
      if (node.classList && (node.classList.contains("page") || node.classList.contains("pspp-doc"))) break;
      let teks = "";
      let prev = node.previousSibling;
      while (prev) {
        if (prev.nodeType === 3) {
          teks = prev.textContent + teks;
        } else if (prev.nodeType === 1 && !dilewati.has(prev.tagName)) {
          if (prev.matches("[data-field]") || prev.querySelector("[data-field]")) break;
          teks = (prev.textContent || "") + teks;
        }
        prev = prev.previousSibling;
      }
      teks = teks.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
      if (teks && !/^[\s.,:;*)+/\-]*$/.test(teks)) return teks;
      node = node.parentElement;
    }
    return "";
  }
  function ringkasLabelFieldPspp(teks) {
    let t = String(teks || "").replace(/\u00a0/g, " ").replace(/\*+\)?/g, " ").replace(/[.,;:]+$/g, "").replace(/\s+/g, " ").trim();
    if (!t) return "";
    t = t.replace(/^[\s/)\-]+/, "").trim();
    const bagian = t.split(/(?:[.;:]\s+|,\s+)/).filter(Boolean);
    if (bagian.length > 1 && bagian[bagian.length - 1].length >= 3) {
      t = bagian[bagian.length - 1].trim();
    }
    t = t.replace(/\s+(?:sesuai|berdasarkan)\s+dengan\s+.*$/i, "").trim();
    let kata = t.split(" ").filter(Boolean);
    const buang = /* @__PURE__ */ new Set([
      "pada",
      "di",
      "ke",
      "dari",
      "untuk",
      "bagi",
      "dengan",
      "dan",
      "atau",
      "serta",
      "ini",
      "itu",
      "tersebut",
      "wajib",
      "bahwa",
      "yaitu",
      "yakni",
      "a.",
      "b.",
      "c.",
      "d.",
      "e.",
      "f.",
      "g.",
      "h.",
      "1.",
      "2.",
      "3.",
      "4.",
      "5."
    ]);
    while (kata.length > 1 && buang.has(kata[0].toLowerCase())) kata.shift();
    if (kata.length > 6) kata = kata.slice(-6);
    t = kata.join(" ").trim();
    if (t.length > 52) t = t.slice(0, 52).replace(/\s+\S*$/, "").trim();
    return t;
  }
  function labelDariKunciFieldPspp(key) {
    return String(key || "").replace(/^pspp\d+_/i, "").replace(/_sel_\d+$/i, "").replace(/_?\d+$/i, "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).trim();
  }
  function cariLabelFieldPspp(field) {
    const rawKey = field.getAttribute("data-field") || "";
    const kunci = labelDariKunciFieldPspp(rawKey);
    const labelBuruk = (teks) => !teks || /^\d+[.)]?$/i.test(teks) || /pratinjau|panel kiri|langsung tampil/i.test(teks);
    const kunciBaik = kunci && kunci.split(" ").length >= 2 && !/^(?:Auto|Baris|Kolom)\s+\d+$/i.test(kunci) && !/^pspp\d+_/i.test(rawKey);
    const eksplisit = field.getAttribute("data-label") || "";
    if (/^Baris\s+\d+/i.test(eksplisit)) return eksplisit.trim();
    if (eksplisit) {
      const dariEksplisit = ringkasLabelFieldPspp(eksplisit);
      if (dariEksplisit && !labelBuruk(dariEksplisit) && dariEksplisit.split(" ").length <= 6) return dariEksplisit;
    }
    const baris = field.closest(".meta-row, .id-row, .pemberi-row, .row, tr");
    if (baris) {
      const label2 = baris.querySelector(".meta-label, .id-label, .pemberi-label, .label, th");
      if (label2 && !label2.contains(field)) {
        const teks = teksRingkasPspp(label2);
        if (teks) return teks;
      }
      if (baris.tagName === "TR") {
        const sel = field.closest("td");
        if (sel) {
          const idx = Array.from(baris.children).indexOf(sel);
          const tabel = baris.closest("table");
          const header = tabel?.querySelector("thead tr");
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
    const label = ringkasLabelFieldPspp(teksSebelumFieldPspp(field));
    const umum = /^(hari|hari ini|tanggal|bulan|tahun|pukul|berupa)$/i;
    if (kunciBaik && !umum.test(kunci)) return kunci;
    if (!labelBuruk(label) && !umum.test(label)) return label;
    if (kunci) {
      if (/^perbaikan$/i.test(kunci)) return "Dokumen Perbaikan";
      if (/^nomor terima$/i.test(kunci)) return "Nomor Tanda Terima";
      return kunci;
    }
    if (!labelBuruk(label)) return label;
    const ph = field.getAttribute("data-placeholder") || "";
    if (ph && !/^[.\s…]+$/.test(ph)) return ringkasLabelFieldPspp(ph);
    return kunci;
  }
  function labelKolomTabel(table) {
    const rows = Array.from(table.querySelectorAll("thead tr"));
    if (!rows.length) return [];
    const grid = [];
    rows.forEach((tr, r) => {
      if (!grid[r]) grid[r] = [];
      let c = 0;
      Array.from(tr.children).forEach((cell) => {
        while (grid[r][c] !== void 0) c++;
        const rowspan = Math.max(1, parseInt(cell.getAttribute("rowspan") || "1", 10));
        const colspan = Math.max(1, parseInt(cell.getAttribute("colspan") || "1", 10));
        const teks = (cell.innerHTML || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").replace(/\*+/g, "").trim();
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
      let label = "";
      for (let r = grid.length - 1; r >= 0; r--) {
        const teks = grid[r] && grid[r][c] || "";
        if (teks && !/^jumlah$/i.test(teks)) {
          label = teks;
          break;
        }
      }
      labels.push(label);
    }
    return labels;
  }
  function ringkasLabelIsian(label, key) {
    const teks = String(label || "").replace(/\s+/g, " ").trim();
    if (/cetak/i.test(teks)) return "Cetak";
    if (/digital/i.test(teks)) return "Digital";
    if (/jenis dokumen/i.test(teks)) return "Dokumen";
    if (/^no$/i.test(teks)) return "No";
    return teks || String(key || "");
  }
  function selBarisTabel(tr) {
    return Array.from(tr ? tr.children : []).filter((el) => el.tagName === "TD" || el.tagName === "TH");
  }
  function fieldDalamSel(sel) {
    if (!sel) return null;
    if (sel.matches && sel.matches("[data-field]")) return sel;
    return sel.querySelector("[data-field]");
  }

  // src/lib/core/forms-flow.js
  var forms_flow_exports = {};
  __export(forms_flow_exports, {
    filterPersonGroups: () => filterPersonGroups,
    finishFormFlow: () => finishFormFlow,
    getFormFlowIndex: () => getFormFlowIndex,
    getLaporanPersonGroups: () => getLaporanPersonGroups,
    getModelShortLabel: () => getModelShortLabel,
    getOwnedFormsForActivePerson: () => getOwnedFormsForActivePerson,
    goToNextFormStep: () => goToNextFormStep,
    goToPreviousFormStep: () => goToPreviousFormStep,
    handlePelaporInput: () => handlePelaporInput,
    handlePelaporKeydown: () => handlePelaporKeydown,
    hidePelaporSuggestions: () => hidePelaporSuggestions,
    jumpToFormStep: () => jumpToFormStep,
    lanjutkanKeFormulirTerpilih: () => lanjutkanKeFormulirTerpilih,
    pickPelaporSuggestion: () => pickPelaporSuggestion,
    refreshPelaporStatus: () => refreshPelaporStatus2,
    renderContinueFormSelect: () => renderContinueFormSelect,
    renderFormStepFlow: () => renderFormStepFlow2,
    showPelaporSuggestions: () => showPelaporSuggestions,
    updatePelaporStatus: () => updatePelaporStatus
  });
  function getLaporanPersonGroups() {
    const category = appState.activeLaporanCategory || "pelanggaran";
    return window.groupArchivesByPerson(
      appState.archives.filter((item) => item.category === category)
    );
  }
  function filterPersonGroups(keyword) {
    const q = String(keyword || "").toLowerCase().replace(/\s+/g, " ").trim();
    const groups = getLaporanPersonGroups();
    if (!q) return groups.slice(0, 6);
    return groups.filter((g) => g.nama.toLowerCase().indexOf(q) !== -1).slice(0, 6);
  }
  function showPelaporSuggestions(keyword) {
    const box = document.getElementById("pelaporSuggestions");
    if (!box) return;
    const groups = filterPersonGroups(keyword);
    if (groups.length === 0) {
      hidePelaporSuggestions();
      return;
    }
    appState.pelaporSuggestionIndex = -1;
    box.innerHTML = groups.map((group, i) => {
      const next = window.getNextModelForPerson(group.category, group.key);
      const info = next ? `lanjut ${getModelShortLabel(next)}` : "formulir lengkap";
      const tone = next ? "text-slate-500" : "text-emerald-700";
      return `<button type="button" data-index="${i}"
                    onmousedown="pickPelaporSuggestion(event, '${window.escapeJsAttr(group.key)}')"
                    class="w-full text-left px-2.5 py-1.5 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition">
                    <div class="text-[11px] font-semibold text-slate-800 truncate">${window.escapeHtmlText(group.nama)}</div>
                    <div class="text-[10px] ${tone}">${group.items.length} berkas \u2022 ${window.escapeHtmlText(group.modelCodes.map(getModelShortLabel).join(", "))} \u2022 ${window.escapeHtmlText(info)}</div>
                </button>`;
    }).join("");
    box.classList.remove("hidden");
  }
  function hidePelaporSuggestions() {
    const box = document.getElementById("pelaporSuggestions");
    if (box) box.classList.add("hidden");
  }
  function pickPelaporSuggestion(event, personKey) {
    if (event) event.preventDefault();
    hidePelaporSuggestions();
    const group = window.getPersonGroupByKey(appState.activeLaporanCategory || "pelanggaran", personKey);
    if (!group) return;
    const input = document.getElementById("wadah_pelapor");
    if (input) input.value = group.nama;
    const tanggal = document.getElementById("wadah_tanggal");
    if (tanggal && group.latest.tanggal) tanggal.value = group.latest.tanggal;
    window.syncWadahMetadataToSheet("pelapor", group.nama);
    if (group.latest.tanggal) window.syncWadahMetadataToSheet("tanggal", group.latest.tanggal);
    const nextModel = window.getNextModelForPerson(group.category, group.key);
    if (nextModel) window.openSpecificForm(nextModel);
    updatePelaporStatus(group.nama);
    showToast(nextModel ? `Nama ${group.nama} terisi \u2014 formulir ${getModelShortLabel(nextModel)} siap diisi.` : `${group.nama} sudah memiliki semua formulir.`);
  }
  function handlePelaporKeydown(event) {
    const box = document.getElementById("pelaporSuggestions");
    const isOpen = box && !box.classList.contains("hidden");
    if (event.key === "Escape") {
      hidePelaporSuggestions();
      return;
    }
    if (!isOpen) {
      if (event.key === "ArrowDown") showPelaporSuggestions(event.target.value);
      return;
    }
    const items = Array.from(box.querySelectorAll("button[data-index]"));
    if (items.length === 0) return;
    let index = typeof appState.pelaporSuggestionIndex === "number" ? appState.pelaporSuggestionIndex : -1;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      index = (index + 1) % items.length;
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      index = index <= 0 ? items.length - 1 : index - 1;
    } else if (event.key === "Enter") {
      if (index >= 0 && items[index]) {
        event.preventDefault();
        items[index].dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
      }
      return;
    } else {
      return;
    }
    appState.pelaporSuggestionIndex = index;
    items.forEach((el, i) => {
      el.className = i === index ? "w-full text-left px-2.5 py-1.5 bg-slate-100 border-b border-slate-100 last:border-0 transition" : "w-full text-left px-2.5 py-1.5 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition";
    });
  }
  function handlePelaporInput(value) {
    window.syncWadahMetadataToSheet("pelapor", value);
    showPelaporSuggestions(value);
    updatePelaporStatus(value);
    if (typeof renderFormStepFlow2 === "function") renderFormStepFlow2();
  }
  function updatePelaporStatus(nama) {
    const el = document.getElementById("laporanPersonStatus");
    if (!el) return;
    const q = String(nama || "").toLowerCase().replace(/\s+/g, " ").trim();
    if (!q) {
      el.className = "text-[10px] font-semibold text-slate-400";
      el.textContent = "";
      return;
    }
    const groups = getLaporanPersonGroups();
    const found = groups.find((g) => g.nama.toLowerCase().replace(/\s+/g, " ").trim() === q);
    if (found) {
      el.className = "text-[10px] font-semibold text-emerald-700";
      el.textContent = `${found.items.length} formulir \u2022 1 berkas`;
    } else {
      el.className = "text-[10px] font-semibold text-amber-700";
      el.textContent = "Nama baru";
    }
  }
  function refreshPelaporStatus2() {
    const input = document.getElementById("wadah_pelapor");
    updatePelaporStatus(input ? input.value : "");
  }
  function getFormFlowIndex(modelCode) {
    return FORM_FLOW_ORDER.indexOf(modelCode);
  }
  function getOwnedFormsForActivePerson() {
    const category = appState.activeLaporanCategory || "pelanggaran";
    const nama = (document.getElementById("wadah_pelapor")?.value || "").trim();
    if (!nama || nama === "-") return { nama: "", models: [], total: 0 };
    const kunci = `${category}|${nama.toLowerCase().replace(/\s+/g, " ").trim()}`;
    const models = [];
    let total = 0;
    appState.archives.forEach((item) => {
      if (window.getPersonKey(item) !== kunci) return;
      total++;
      if (models.indexOf(item.model) === -1) models.push(item.model);
    });
    return { nama, models, total };
  }
  function renderContinueFormSelect(ownedModels) {
    const select = document.getElementById("continueFormSelect");
    if (!select) return;
    const category = appState.activeLaporanCategory || "pelanggaran";
    const models = window.getAllModelsByCategory(category);
    const aktif = appState.activeFormModel;
    const dipilihSebelumnya = select.value;
    const bolehPertahankan = dipilihSebelumnya && dipilihSebelumnya !== aktif && models.some((m) => m.code === dipilihSebelumnya);
    select.innerHTML = "";
    models.forEach((m) => {
      const sudah = ownedModels.indexOf(m.code) !== -1;
      const tanda = m.code === aktif ? "\u25CF " : sudah ? "\u2713 " : "";
      const judul = String(m.label || "").split("\u2014").slice(1).join("\u2014").trim() || m.label;
      const opt = document.createElement("option");
      opt.value = m.code;
      opt.textContent = `${tanda}${getModelShortLabel(m.code)} \u2014 ${judul}`;
      select.appendChild(opt);
    });
    select.value = bolehPertahankan ? dipilihSebelumnya : aktif;
    if (!select.value) select.value = aktif;
  }
  function renderFormStepFlow2() {
    const panel = document.getElementById("nextFormStepPanel");
    if (!panel) return;
    const isPelanggaran = appState.activeLaporanCategory !== "sengketa";
    const current = appState.activeFormModel;
    const idx = getFormFlowIndex(current);
    const isLast = idx === FORM_FLOW_ORDER.length - 1;
    const owned = getOwnedFormsForActivePerson();
    renderContinueFormSelect(owned.models);
    const badge = document.getElementById("nextFormStepBadge");
    if (badge) {
      if (isPelanggaran && idx >= 0) {
        badge.innerText = `Langkah ${idx + 1} dari ${FORM_FLOW_ORDER.length}`;
      } else if (owned.total > 0) {
        badge.innerText = `${owned.total} formulir tersimpan`;
      } else {
        badge.innerText = "Berkas baru";
      }
    }
    const status = document.getElementById("personFormStatus");
    if (status) {
      if (!owned.nama) {
        status.innerHTML = '<i class="fa-solid fa-circle-info text-slate-400 mr-1"></i> Ketik <strong>nama pelapor/pemohon</strong> lebih dulu \u2014 semua formulir dengan nama yang sama akan tersimpan dalam satu berkas.';
      } else if (owned.total === 0) {
        status.innerHTML = `<i class="fa-solid fa-folder-plus text-slate-400 mr-1"></i> Belum ada formulir tersimpan untuk <strong>${window.escapeHtmlText(owned.nama)}</strong>. Formulir pertama yang disimpan menjadi berkas nama ini.`;
      } else {
        const semua = owned.models.map((c) => getModelShortLabel(c));
        const tampil = semua.slice(0, 6).join(", ");
        const sisa = semua.length > 6 ? ` +${semua.length - 6} lainnya` : "";
        status.innerHTML = `<i class="fa-solid fa-folder-open text-emerald-600 mr-1"></i> Berkas <strong>${window.escapeHtmlText(owned.nama)}</strong>: ${owned.total} formulir tersimpan (${window.escapeHtmlText(tampil)}${sisa}). Menyimpan formulir yang sama akan <strong>memperbarui</strong> berkas itu, bukan menambah baris baru.`;
      }
    }
    const tools = document.getElementById("pelanggaranFlowTools");
    if (tools) tools.classList.toggle("hidden", !isPelanggaran);
    const btnNext = document.getElementById("btnNextFormStep");
    const btnLabel = document.getElementById("btnNextFormStepLabel");
    const btnPrev = document.getElementById("btnPrevFormStep");
    const btnFinish = document.getElementById("btnFinishFormFlow");
    const hint = document.getElementById("nextFormStepHint");
    if (!isPelanggaran) {
      if (btnNext) btnNext.classList.add("hidden");
      if (btnPrev) btnPrev.classList.add("hidden");
      if (btnFinish) btnFinish.classList.remove("hidden");
      if (hint) {
        hint.innerText = `Formulir aktif: ${getModelShortLabel(current)}. Pilih blangko lain yang diinginkan, atau tutup berkas dengan "Selesai & Buka Cetak".`;
      }
    } else if (isLast) {
      if (btnNext) btnNext.classList.add("hidden");
      if (btnFinish) btnFinish.classList.remove("hidden");
      if (hint) hint.innerText = "Semua formulir pada alur ini sudah selesai. Buka pusat cetak untuk mengunduh atau mencetak.";
    } else {
      if (btnNext) btnNext.classList.remove("hidden");
      if (btnFinish) btnFinish.classList.add("hidden");
      const nextCode = FORM_FLOW_ORDER[idx + 1];
      if (btnLabel) {
        btnLabel.innerText = `Lanjut ke Formulir ${getModelShortLabel(nextCode)}`;
      }
      if (hint) {
        hint.innerText = `Formulir aktif: ${getModelShortLabel(current)}. Simpan dulu, lalu lanjut ke ${getModelShortLabel(nextCode)} atau kembali untuk memperbaiki.`;
      }
    }
    if (btnPrev) {
      if (!isPelanggaran || idx <= 0) {
        btnPrev.classList.add("hidden");
      } else {
        btnPrev.classList.remove("hidden");
        const prevCode = FORM_FLOW_ORDER[idx - 1];
        const prevLabel = document.getElementById("btnPrevFormStepLabel");
        if (prevLabel) prevLabel.innerText = `Kembali ke Formulir ${getModelShortLabel(prevCode)}`;
      }
    }
    panel.querySelectorAll("#formStepTrail [data-step-code]").forEach((el) => {
      const code = el.getAttribute("data-step-code");
      const pos = getFormFlowIndex(code);
      if (pos < idx) {
        el.className = "px-2.5 py-1 rounded border border-emerald-200 bg-emerald-50 text-emerald-700";
      } else if (pos === idx) {
        el.className = "px-2.5 py-1 rounded border-2 border-sentra-red bg-red-50/40 text-sentra-red";
      } else {
        el.className = "px-2.5 py-1 rounded border border-slate-200 bg-white text-slate-400";
      }
    });
  }
  function lanjutkanKeFormulirTerpilih() {
    const select = document.getElementById("continueFormSelect");
    const target = select ? select.value : "";
    if (!target) return;
    if (target === appState.activeFormModel) {
      showToast(`Formulir ${getModelShortLabel(target)} sudah terbuka.`);
      return;
    }
    jumpToFormStep(target);
  }
  function getModelShortLabel(code) {
    const label = {
      B1: "B.1",
      B3: "B.3",
      B3_1: "B.3.1",
      B4: "B.4",
      PSPP1: "PSPP 1",
      PSPP2: "PSPP 2",
      PSPP3: "PSPP 3"
    }[code];
    if (label) return label;
    const cocok = /^PSPP(\d+)$/.exec(String(code || ""));
    if (cocok) return `PSPP ${cocok[1]}`;
    return code;
  }
  async function jumpToFormStep(targetCode) {
    if (!targetCode || targetCode === appState.activeFormModel) return;
    const kategoriAktif = appState.activeLaporanCategory || "pelanggaran";
    if (window.getCategoryForModel(targetCode) !== kategoriAktif) return;
    const idx = getFormFlowIndex(appState.activeFormModel);
    const targetIdx = getFormFlowIndex(targetCode);
    const carriedNomor = document.getElementById("wadah_nomor")?.value || "";
    const carriedPelapor = document.getElementById("wadah_pelapor")?.value || "";
    const carriedTanggal = document.getElementById("wadah_tanggal")?.value || "";
    const carriedPenerima = document.getElementById("wadah_penerima")?.value || "";
    const sudahDiisi = !!(carriedPelapor.trim() && carriedPelapor.trim() !== "-");
    if (sudahDiisi) {
      const saved = await window.saveDirectWorkspaceSheetToArchive({ silent: true });
      if (!saved) return;
    }
    window.openSpecificForm(targetCode);
    const setValue = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    setValue("wadah_nomor", carriedNomor);
    setValue("wadah_pelapor", carriedPelapor);
    setValue("wadah_tanggal", carriedTanggal);
    setValue("wadah_penerima", carriedPenerima);
    window.syncWadahMetadataToSheet("nomor", carriedNomor);
    window.syncWadahMetadataToSheet("pelapor", carriedPelapor);
    window.syncWadahMetadataToSheet("tanggal", carriedTanggal);
    if (carriedPenerima) window.syncWadahMetadataToSheet("penerima", carriedPenerima);
    refreshPelaporStatus2();
    renderFormStepFlow2();
    const arah = targetIdx > idx && targetIdx >= 0 ? "Lanjut ke" : "Pindah ke";
    showToast(`${arah} ${getModelShortLabel(targetCode)}. Identitas pelapor ikut dibawa \u2014 periksa kembali sebelum menyimpan.`);
    const workspace = document.getElementById("directDocumentWorkspaceContainer");
    if (workspace && workspace.scrollIntoView) {
      workspace.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  function goToNextFormStep() {
    const idx = getFormFlowIndex(appState.activeFormModel);
    if (idx < 0 || idx >= FORM_FLOW_ORDER.length - 1) return;
    jumpToFormStep(FORM_FLOW_ORDER[idx + 1]);
  }
  function goToPreviousFormStep() {
    const idx = getFormFlowIndex(appState.activeFormModel);
    if (idx <= 0) return;
    jumpToFormStep(FORM_FLOW_ORDER[idx - 1]);
  }
  async function finishFormFlow() {
    const kategori = appState.activeLaporanCategory || "pelanggaran";
    const model = appState.activeFormModel;
    const pelapor = (document.getElementById("wadah_pelapor")?.value || "").trim();
    if (pelapor && pelapor !== "-") {
      await window.saveDirectWorkspaceSheetToArchive({ silent: true });
    }
    showToast("Berkas selesai. Membuka pusat cetak...");
    window.switchMenu("cetak");
    window.openPrintCategory(kategori);
    window.setPrintModelTab(model);
  }

  // src/lib/core/archive.js
  var archive_exports = {};
  __export(archive_exports, {
    confirmDeleteAllForPerson: () => confirmDeleteAllForPerson,
    confirmDeleteArchive: () => confirmDeleteArchive,
    deleteArchiveRecord: () => deleteArchiveRecord,
    deletePersonArchives: () => deletePersonArchives,
    ensureArchiveBulkDownloadButton: () => ensureArchiveBulkDownloadButton,
    escapeJsAttr: () => escapeJsAttr,
    getCategoryPersonLabel: () => getCategoryPersonLabel,
    getModelOrderIndex: () => getModelOrderIndex,
    getNextModelForPerson: () => getNextModelForPerson,
    getPersonDisplayName: () => getPersonDisplayName,
    getPersonGroupByKey: () => getPersonGroupByKey,
    getPersonKey: () => getPersonKey,
    groupArchivesByPerson: () => groupArchivesByPerson,
    openArchiveTab: () => openArchiveTab,
    openLaporanForPerson: () => openLaporanForPerson,
    populateArchiveFilterDropdown: () => populateArchiveFilterDropdown,
    renderArchiveActions: () => renderArchiveActions,
    renderArchiveTables: () => renderArchiveTables,
    renderModelChips: () => renderModelChips,
    setArchiveSubFilter: () => setArchiveSubFilter,
    toggleArchivePerson: () => toggleArchivePerson
  });
  function openArchiveTab(tabName) {
    appState.activeArchiveTab = tabName;
    appState.archiveSubFilter = "ALL";
    window.switchMenu("arsip");
    const btnPel = document.getElementById("btnArchiveTabPelanggaran");
    const btnSgk = document.getElementById("btnArchiveTabSengketa");
    const heading = document.getElementById("archiveTableHeading");
    if (tabName === "pelanggaran") {
      btnPel.className = "p-3.5 rounded border-2 border-sentra-red bg-red-50/40 text-left transition flex items-center justify-between";
      btnSgk.className = "p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between";
      heading.innerText = "Daftar Pelapor \u2014 Arsip Penanganan Pelanggaran";
    } else {
      btnSgk.className = "p-3.5 rounded border-2 border-sentra-gold bg-amber-50/40 text-left transition flex items-center justify-between";
      btnPel.className = "p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between";
      heading.innerText = "Daftar Pemohon \u2014 Arsip Penyelesaian Sengketa";
    }
    populateArchiveFilterDropdown();
    renderArchiveTables();
  }
  function populateArchiveFilterDropdown() {
    const select = document.getElementById("archiveSubFilterDropdown");
    if (!select) return;
    select.innerHTML = '<option value="ALL">Semua Berkas Formulir</option>';
    const models = window.getAllModelsByCategory(appState.activeArchiveTab);
    models.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.code;
      opt.textContent = m.label;
      if (m.code === appState.archiveSubFilter) opt.selected = true;
      select.appendChild(opt);
    });
  }
  function setArchiveSubFilter(filterCode) {
    appState.archiveSubFilter = filterCode;
    renderArchiveTables();
  }
  function getPersonDisplayName(item) {
    const nama = String(item && item.pelapor || "").trim();
    return !nama || nama === "-" ? "Tanpa Nama Pelapor" : nama;
  }
  function getPersonKey(item) {
    const nama = getPersonDisplayName(item).toLowerCase().replace(/\s+/g, " ").trim();
    return `${item.category}|${nama}`;
  }
  function getCategoryPersonLabel(category) {
    return category === "sengketa" ? "Pemohon" : "Pelapor";
  }
  function getModelOrderIndex(category, modelCode) {
    const idx = window.getAllModelsByCategory(category).findIndex((m) => m.code === modelCode);
    return idx === -1 ? 99 : idx;
  }
  function groupArchivesByPerson(records) {
    const groups = /* @__PURE__ */ new Map();
    (records || []).forEach((item) => {
      const key = getPersonKey(item);
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          nama: getPersonDisplayName(item),
          category: item.category,
          latest: item,
          items: []
        });
      }
      groups.get(key).items.push(item);
    });
    return Array.from(groups.values()).map((group) => {
      group.items.sort((a, b) => {
        const oa = getModelOrderIndex(a.category, a.model);
        const ob = getModelOrderIndex(b.category, b.model);
        if (oa !== ob) return oa - ob;
        return String(a.nomor || "").localeCompare(String(b.nomor || ""));
      });
      group.modelCodes = [];
      group.items.forEach((item) => {
        if (group.modelCodes.indexOf(item.model) === -1) group.modelCodes.push(item.model);
      });
      return group;
    });
  }
  function renderModelChips(group) {
    return group.modelCodes.map(
      (code) => `<span class="inline-block px-1.5 py-0.5 rounded border border-slate-200 bg-slate-100 text-[10px] font-semibold text-slate-700">${window.escapeHtmlText(getModelShortLabel(code))}</span>`
    ).join(" ");
  }
  function escapeJsAttr(value) {
    return window.escapeHtmlText(String(value ?? "").replace(/\\/g, "\\\\").replace(/'/g, "\\'"));
  }
  function renderArchiveActions(item) {
    return `<button onclick="openArchivePreview('${escapeJsAttr(item.id)}')" title="Lihat isi dokumen" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-medium transition inline-flex items-center gap-1"><i class="fa-solid fa-eye text-[10px]"></i> Lihat</button>
                    <button onclick="editArchiveRecord('${escapeJsAttr(item.id)}')" title="Edit isi formulir" class="px-2.5 py-1 rounded border border-slate-400 bg-white hover:bg-slate-100 text-slate-800 text-[11px] font-semibold transition inline-flex items-center gap-1"><i class="fa-solid fa-pen-to-square text-[10px]"></i> Edit</button>
                    <button onclick="downloadArchiveRecordAsPDF('${escapeJsAttr(item.id)}')" class="px-2.5 py-1 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-[11px] font-medium transition">Unduh PDF</button>
                    <button onclick="openPrintForRecord('${escapeJsAttr(item.id)}', '${escapeJsAttr(item.model)}', '${escapeJsAttr(item.category)}')" class="px-2 py-1 rounded border border-slate-300 hover:bg-slate-50 text-slate-700 text-[11px] transition">Buka Cetak</button>
                    <button onclick="confirmDeleteArchive('${escapeJsAttr(item.id)}', '${escapeJsAttr(item.nomor || "-")}', 1)" title="Hapus berkas ${window.escapeHtmlText(item.nomor || "-")}" class="px-2 py-1 rounded border border-red-200 hover:bg-red-50 text-red-600 text-[11px] transition"><i class="fa-solid fa-trash-can text-[10px]"></i></button>`;
  }
  function toggleArchivePerson(personKey) {
    if (!appState.expandedArchivePersons) appState.expandedArchivePersons = {};
    appState.expandedArchivePersons[personKey] = !appState.expandedArchivePersons[personKey];
    renderArchiveTables();
  }
  function getNextModelForPerson(category, personKey) {
    const models = window.getAllModelsByCategory(category);
    const owned = {};
    appState.archives.forEach((item) => {
      if (item.category === category && getPersonKey(item) === personKey) {
        owned[item.model] = true;
      }
    });
    const next = models.find((m) => !owned[m.code]);
    return next ? next.code : null;
  }
  function getPersonGroupByKey(category, personKey) {
    const records = appState.archives.filter((item) => item.category === category);
    const groups = groupArchivesByPerson(records);
    return groups.find((g) => g.key === personKey) || null;
  }
  function openLaporanForPerson(category, personKey) {
    const group = getPersonGroupByKey(category, personKey);
    if (!group) return;
    const nextModel = getNextModelForPerson(category, personKey);
    const targetModel = nextModel || group.items[0].model;
    appState.activeLaporanCategory = category;
    appState.activeFormModel = targetModel;
    openLaporanCategory(category);
    openSpecificForm(targetModel);
    const setValue = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    setValue("wadah_pelapor", group.nama);
    setValue("wadah_tanggal", group.latest.tanggal || "");
    syncWadahMetadataToSheet("pelapor", group.nama);
    if (group.latest.tanggal) syncWadahMetadataToSheet("tanggal", group.latest.tanggal);
    updatePelaporStatus(group.nama);
    if (typeof renderFormStepFlow2 === "function") renderFormStepFlow2();
    if (typeof showToast === "function") {
      if (nextModel) {
        showToast(`Melanjutkan berkas ${group.nama} \u2014 formulir ${getModelShortLabel(nextModel)} siap diisi.`);
      } else {
        showToast(`Semua formulir ${group.nama} sudah lengkap. Membuka ${getModelShortLabel(targetModel)} untuk diperiksa.`);
      }
    }
    const workspace = document.getElementById("directDocumentWorkspaceContainer");
    if (workspace && workspace.scrollIntoView) {
      workspace.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  function renderArchiveTables() {
    const searchVal = (document.getElementById("archiveSearchInput")?.value || "").toLowerCase().trim();
    const category = appState.activeArchiveTab;
    const byCategory = (cat) => appState.archives.filter((a) => a.category === cat);
    const badgePel = document.getElementById("badgeCountPelanggaran");
    const badgeSgk = document.getElementById("badgeCountSengketa");
    const sidebarCount = document.getElementById("sidebarArchiveCount");
    if (badgePel) badgePel.innerText = `${groupArchivesByPerson(byCategory("pelanggaran")).length} Pelapor`;
    if (badgeSgk) badgeSgk.innerText = `${groupArchivesByPerson(byCategory("sengketa")).length} Pemohon`;
    if (sidebarCount) sidebarCount.innerText = groupArchivesByPerson(appState.archives).length;
    const groups = groupArchivesByPerson(byCategory(category).filter((item) => {
      if (appState.archiveSubFilter !== "ALL" && item.model !== appState.archiveSubFilter) return false;
      return true;
    })).filter((group) => {
      if (!searchVal) return true;
      const hay = [group.nama].concat(group.items.map((i) => `${i.nomor} ${i.modelLabel}`)).join(" ").toLowerCase();
      return hay.includes(searchVal);
    });
    const tbody = document.getElementById("archiveTableBody");
    if (!tbody) return;
    tbody.innerHTML = "";
    if (groups.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-400 text-xs">Belum ada ${getCategoryPersonLabel(category).toLowerCase()} yang cocok dengan pencarian.</td></tr>`;
      return;
    }
    groups.forEach((group, idx) => {
      const isOpen = !!(appState.expandedArchivePersons && appState.expandedArchivePersons[group.key]);
      const multi = group.items.length > 1;
      const viewBtn = `<button onclick="openArchivePreview('${escapeJsAttr(group.latest.id)}')" title="Lihat dokumen" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-semibold transition inline-flex items-center gap-1"><i class="fa-solid fa-eye text-[10px]"></i> Lihat</button>`;
      const detailBtn = multi ? `<button data-person-key="${window.escapeHtmlText(group.key)}" onclick="toggleArchivePerson(this.getAttribute('data-person-key'))" title="${isOpen ? "Tutup daftar formulir" : "Lihat daftar formulir"}" class="px-2.5 py-1 rounded border text-[11px] font-semibold transition inline-flex items-center gap-1 ${isOpen ? "border-slate-800 bg-slate-800 text-white hover:bg-slate-700" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}"><i class="fa-solid ${isOpen ? "fa-chevron-up" : "fa-list"} text-[10px]"></i> ${isOpen ? "Tutup" : group.items.length + " Berkas"}</button>` : "";
      const deleteBtn = `<button onclick="confirmDeleteAllForPerson('${escapeJsAttr(group.category)}', '${escapeJsAttr(group.nama)}', ${group.items.length})" title="Hapus semua berkas milik ${window.escapeHtmlText(group.nama)}" class="px-2 py-1 rounded border border-red-200 hover:bg-red-50 text-red-600 text-[11px] font-semibold transition inline-flex items-center gap-1"><i class="fa-solid fa-trash-can text-[10px]"></i> Hapus</button>`;
      const actions = `${viewBtn} ${detailBtn} ${deleteBtn}`.trim();
      const tr = document.createElement("tr");
      tr.className = "hover:bg-slate-50 transition";
      tr.setAttribute("data-person-key", group.key);
      tr.innerHTML = `
                    <td class="py-3 px-4 text-slate-500 align-top">${idx + 1}</td>
                    <td class="py-3 px-4 align-top">
                        <div class="font-semibold text-slate-800">${window.escapeHtmlText(group.nama)}</div>
                        <div class="text-[11px] text-slate-500 mt-0.5">${group.items.length} formulir tersimpan</div>
                    </td>
                    <td class="py-3 px-4 align-top"><div class="flex flex-wrap items-center gap-1">${renderModelChips(group)}</div></td>
                    <td class="py-3 px-4 align-top text-slate-600">${window.escapeHtmlText(group.latest.tanggal || "-")}</td>
                    <td class="py-3 px-4 align-top">
                        <div class="flex flex-wrap items-center justify-end gap-1">${actions}</div>
                    </td>
                `;
      tbody.appendChild(tr);
      if (isOpen) {
        const detail = document.createElement("tr");
        detail.className = "bg-slate-50";
        detail.innerHTML = `
                        <td colspan="5" class="px-4 pb-3 pt-0">
                            <div class="rounded border border-slate-200 bg-white overflow-hidden">
                                <table class="w-full text-left border-collapse">
                                    <thead>
                                        <tr class="bg-slate-100 text-[10px] font-semibold text-slate-600 uppercase border-b border-slate-200">
                                            <th class="py-2 px-3">Formulir</th>
                                            <th class="py-2 px-3">Nomor Dokumen</th>
                                            <th class="py-2 px-3">Tanggal</th>
                                            <th class="py-2 px-3">TTD Penerima</th>
                                            <th class="py-2 px-3 text-right">Tindakan</th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-slate-100">
                                        ${group.items.map((item) => `
                                            <tr>
                                                <td class="py-2 px-3 font-medium text-slate-800">${window.escapeHtmlText(getModelShortLabel(item.model))}</td>
                                                <td class="py-2 px-3 font-mono text-[11px] text-slate-700">${window.escapeHtmlText(item.nomor || "-")}</td>
                                                <td class="py-2 px-3 text-slate-600">${window.escapeHtmlText(item.tanggal || "-")}</td>
                                                <td class="py-2 px-3 text-slate-700">${window.escapeHtmlText(item.penerima || "-")}</td>
                                                <td class="py-2 px-3 align-top">
                                                    <div class="flex flex-wrap items-center justify-end gap-1">${renderArchiveActions(item)}</div>
                                                </td>
                                            </tr>
                                        `).join("")}
                                    </tbody>
                                </table>
                                <div class="px-3 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                                    <span class="text-[11px] text-slate-500">Klik <strong>Lihat</strong> pada salah satu baris untuk membuka isi dokumennya.</span>
                                    <button data-person-key="${window.escapeHtmlText(group.key)}" onclick="openLaporanForPerson('${escapeJsAttr(group.category)}', this.getAttribute('data-person-key'))" class="px-2.5 py-1 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-[11px] font-semibold transition inline-flex items-center gap-1.5">
                                        <i class="fa-solid fa-pen-nib text-[10px]"></i> Isi Formulir Lanjutan
                                    </button>
                                </div>
                            </div>
                        </td>
                    `;
        tbody.appendChild(detail);
      }
    });
  }
  function confirmDeleteArchive(recordId, label, totalOwned) {
    const pesan = totalOwned > 1 ? `Yakin menghapus berkas "${label}"?

Orang ini memiliki ${totalOwned} formulir. Data yang dihapus tidak dapat dikembalikan.` : `Yakin ingin menghapus berkas "${label}"?

Data yang dihapus tidak dapat dikembalikan.`;
    if (!window.confirm(pesan)) return;
    deleteArchiveRecord(recordId);
  }
  function confirmDeleteAllForPerson(category, nama, jumlah) {
    const pesan = jumlah > 1 ? `Yakin menghapus SEMUA ${jumlah} berkas milik "${nama}"?

Semua formulir orang ini akan terhapus sekaligus dan tidak dapat dikembalikan.` : `Yakin menghapus berkas milik "${nama}"?

Data yang dihapus tidak dapat dikembalikan.`;
    if (!window.confirm(pesan)) return;
    deletePersonArchives(category, nama);
  }
  function deletePersonArchives(category, nama) {
    const rapikan = (nilai) => {
      const teks = String(nilai || "").trim();
      const tampil = !teks || teks === "-" ? "Tanpa Nama Pelapor" : teks;
      return tampil.toLowerCase().replace(/\s+/g, " ");
    };
    const sasaran = rapikan(nama);
    const terkait = appState.archives.filter(
      (r) => String(r.category || "") === String(category || "") && rapikan(r.pelapor) === sasaran
    );
    for (const r of terkait) {
      if (appState.selectedPrintRecordId === r.id) appState.selectedPrintRecordId = null;
    }
    appState.archives = appState.archives.filter((r) => !terkait.includes(r));
    renderArchiveTables();
    window.renderPrintPersonTable();
    showToast(terkait.length > 1 ? `${terkait.length} berkas milik ${nama} dihapus dari arsip.` : "Dokumen dihapus dari arsip.");
  }
  function deleteArchiveRecord(recordId) {
    if (appState.archives.length <= 1) {
      showToast("Minimal harus ada 1 dokumen.");
      return;
    }
    if (appState.selectedPrintRecordId === recordId) appState.selectedPrintRecordId = null;
    appState.archives = appState.archives.filter((r) => r.id !== recordId);
    renderArchiveTables();
    window.renderPrintPersonTable();
    showToast("Dokumen dihapus dari arsip.");
  }
  function ensureArchiveBulkDownloadButton() {
    const heading = document.getElementById("archiveTableHeading");
    if (!heading || !heading.parentElement) return;
    if (document.getElementById("btnArsipUnduhSemua")) return;
    const btnGroup = document.createElement("div");
    btnGroup.className = "flex flex-wrap items-center gap-2";
    btnGroup.innerHTML = `
                <button type="button" id="btnArsipUnduhKategori" class="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-layer-group"></i> Unduh per Kategori
                </button>
                <button type="button" id="btnArsipUnduhSemua" class="px-3 py-1.5 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-download"></i> Unduh Seluruh Arsip
                </button>
            `;
    heading.parentElement.appendChild(btnGroup);
    btnGroup.querySelector("#btnArsipUnduhKategori").addEventListener("click", function() {
      const cat = appState.activeArchiveTab || "pelanggaran";
      const docs = (appState.archives || []).filter((r) => r.category === cat);
      const label = cat === "sengketa" ? "Arsip Penyelesaian Sengketa" : "Arsip Penanganan Pelanggaran";
      window.downloadBulkDocumentsF4(docs, label);
    });
    btnGroup.querySelector("#btnArsipUnduhSemua").addEventListener("click", function() {
      window.downloadBulkDocumentsF4(appState.archives || [], "Semua Dokumen Arsip SENTRA");
    });
  }

  // src/lib/core/archive-file-picker.js
  var archive_file_picker_exports = {};
  __export(archive_file_picker_exports, {
    closeFilePickerModal: () => closeFilePickerModal,
    handleExternalFilePrint: () => handleExternalFilePrint,
    openFilePickerModal: () => openFilePickerModal,
    renderFilePickerList: () => renderFilePickerList,
    resetExternalFilePrint: () => resetExternalFilePrint,
    selectArchiveFileFromModal: () => selectArchiveFileFromModal
  });
  function openFilePickerModal() {
    document.getElementById("filePickerModal").classList.remove("hidden");
    renderFilePickerList();
  }
  function closeFilePickerModal() {
    document.getElementById("filePickerModal").classList.add("hidden");
  }
  function renderFilePickerList() {
    const q = (document.getElementById("modalFileSearch")?.value || "").toLowerCase();
    const tbody = document.getElementById("modalFilePickerTableBody");
    if (!tbody) return;
    tbody.innerHTML = "";
    const list = appState.archives.filter((item) => {
      if (!q) return true;
      return `${item.nomor} ${item.pelapor} ${item.modelLabel}`.toLowerCase().includes(q);
    });
    const groups = groupArchivesByPerson(list);
    if (groups.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="py-6 text-center text-slate-400">Tidak ada berkas yang cocok.</td></tr>';
      return;
    }
    groups.forEach((group) => {
      const modelCount = {};
      group.items.forEach((item) => {
        modelCount[item.model] = (modelCount[item.model] || 0) + 1;
      });
      const buttons = group.items.map((item) => {
        let label = getModelShortLabel(item.model);
        if (modelCount[item.model] > 1) {
          const nomorShort = String(item.nomor || "").split("/")[0];
          if (nomorShort) label += ` \xB7 ${nomorShort}`;
        }
        return `
                    <button onclick="selectArchiveFileFromModal('${escapeJsAttr(item.id)}', '${escapeJsAttr(item.model)}', '${escapeJsAttr(item.category)}')" title="${window.escapeHtmlText(item.nomor)}" class="px-2 py-0.5 rounded bg-sentra-red text-white font-semibold text-[11px] hover:bg-sentra-redDark">${window.escapeHtmlText(label)}</button>
                `;
      }).join(" ");
      const tr = document.createElement("tr");
      tr.className = "hover:bg-slate-50";
      tr.innerHTML = `
                    <td class="py-2.5 px-3 font-medium text-slate-900">${window.escapeHtmlText(group.nama)}</td>
                    <td class="py-2.5 px-3"><div class="flex flex-wrap items-center gap-1">${renderModelChips(group)}</div></td>
                    <td class="py-2.5 px-3 text-slate-500">${window.escapeHtmlText(group.latest.tanggal || "-")}</td>
                    <td class="py-2.5 px-3 text-right space-x-1">${buttons}</td>
                `;
      tbody.appendChild(tr);
    });
  }
  function selectArchiveFileFromModal(recordId, modelCode, category) {
    closeFilePickerModal();
    resetExternalFilePrint();
    window.openPrintForRecord(recordId, modelCode, category);
    showToast("File berhasil dimuat ke lembar cetak.");
  }
  function handleExternalFilePrint(event) {
    const file = event.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const extArea = document.getElementById("externalFilePreviewArea");
    const extBox = document.getElementById("externalFileContentBox");
    const extTitle = document.getElementById("externalFileTitle");
    const printableArea = document.getElementById("printableArea");
    const btnReset = document.getElementById("btnResetExternalFile");
    document.getElementById("activePrintFileNameLabel").innerText = file.name;
    extTitle.innerText = `File Terpilih: ${file.name}`;
    extArea.classList.remove("hidden");
    printableArea.classList.add("hidden");
    btnReset.classList.remove("hidden");
    if (file.type === "application/pdf") {
      extBox.innerHTML = `<iframe src="${url}" class="w-full h-[750px] border-0 rounded"></iframe>`;
    } else if (file.type.startsWith("image/")) {
      extBox.innerHTML = `<img src="${url}" class="max-w-full max-h-[750px] mx-auto object-contain" />`;
    } else {
      extBox.innerHTML = `<div class="p-6 text-center text-xs text-slate-600">File <strong>${file.name}</strong> siap dicetak.</div>`;
    }
    showToast(`File "${file.name}" berhasil dipilih.`);
  }
  function resetExternalFilePrint() {
    const extArea = document.getElementById("externalFilePreviewArea");
    const printableArea = document.getElementById("printableArea");
    const btnReset = document.getElementById("btnResetExternalFile");
    const fileInput = document.getElementById("externalPrintFileInput");
    if (extArea) extArea.classList.add("hidden");
    if (printableArea) printableArea.classList.remove("hidden");
    if (btnReset) btnReset.classList.add("hidden");
    if (fileInput) fileInput.value = "";
  }

  // src/lib/core/dashboard.js
  var dashboard_exports = {};
  __export(dashboard_exports, {
    openFormFromDashboard: () => openFormFromDashboard,
    populateDashboardQuickSelects: () => populateDashboardQuickSelects,
    renderDashboardData: () => renderDashboardData,
    updateLiveClock: () => updateLiveClock
  });
  function updateLiveClock() {
    const now = /* @__PURE__ */ new Date();
    const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    const dateStr = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    const pad = (n) => String(n).padStart(2, "0");
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())} WIB`;
    const dateEl = document.getElementById("headerLiveDate");
    const clockEl = document.getElementById("headerLiveClock");
    if (dateEl) dateEl.innerText = dateStr;
    if (clockEl) clockEl.innerText = timeStr;
  }
  setInterval(updateLiveClock, 1e3);
  function populateDashboardQuickSelects() {
    const pelSelect = document.getElementById("dashQuickPelanggaranSelect");
    const sgkSelect = document.getElementById("dashQuickSengketaSelect");
    if (pelSelect) {
      pelSelect.innerHTML = "";
      window.getAllModelsByCategory("pelanggaran").forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.code;
        opt.textContent = m.label;
        pelSelect.appendChild(opt);
      });
    }
    if (sgkSelect) {
      sgkSelect.innerHTML = "";
      window.getAllModelsByCategory("sengketa").forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.code;
        opt.textContent = m.label;
        sgkSelect.appendChild(opt);
      });
    }
  }
  function openFormFromDashboard(category) {
    const selectId = category === "pelanggaran" ? "dashQuickPelanggaranSelect" : "dashQuickSengketaSelect";
    const modelCode = document.getElementById(selectId)?.value;
    openLaporanCategory(category);
    if (modelCode) openSpecificForm(modelCode);
  }
  function renderDashboardData() {
    const elPel = document.getElementById("statPelanggaranCount");
    const elSgk = document.getElementById("statSengketaCount");
    const elReady = document.getElementById("statReadyPrint");
    if (elPel) elPel.innerText = groupArchivesByPerson(appState.archives.filter((a) => a.category === "pelanggaran")).length;
    if (elSgk) elSgk.innerText = groupArchivesByPerson(appState.archives.filter((a) => a.category === "sengketa")).length;
    if (elReady) elReady.innerText = appState.archives.length;
    const tbody = document.getElementById("dashboardRecentTableBody");
    if (!tbody) return;
    tbody.innerHTML = "";
    const groups = groupArchivesByPerson(appState.archives).slice(0, 5);
    if (groups.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-400 text-xs">Belum ada dokumen yang diinput.</td></tr>`;
      return;
    }
    groups.forEach((group) => {
      const tr = document.createElement("tr");
      tr.className = "hover:bg-slate-50 transition";
      tr.innerHTML = `
                    <td class="py-3 px-4 font-semibold text-slate-800">${window.escapeHtmlText(group.nama)}</td>
                    <td class="py-3 px-4">
                        <span class="font-bold text-[10px] uppercase px-1.5 py-0.5 rounded ${group.category === "sengketa" ? "bg-amber-50 text-sentra-gold border border-amber-200" : "bg-red-50 text-sentra-red border border-red-200"}">${window.escapeHtmlText(group.category)}</span>
                    </td>
                    <td class="py-3 px-4"><div class="flex flex-wrap items-center gap-1">${renderModelChips(group)}</div></td>
                    <td class="py-3 px-4 text-slate-600">${window.escapeHtmlText(group.latest.tanggal || "-")}</td>
                    <td class="py-3 px-4 text-right space-x-1">
                        <button onclick="openArchivePreview('${escapeJsAttr(group.latest.id)}')" class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold text-[11px] transition"><i class="fa-solid fa-eye text-[10px] mr-1"></i>Lihat Berkas</button>
                        <button onclick="openPrintForRecord('${escapeJsAttr(group.latest.id)}', '${escapeJsAttr(group.latest.model)}', '${escapeJsAttr(group.latest.category)}')" class="px-2.5 py-1 rounded bg-sentra-red text-white font-bold text-[11px]">Cetak</button>
                    </td>
                `;
      tbody.appendChild(tr);
    });
  }

  // src/lib/core/legacy-monolith.js
  var __PSPP__ = window.__SENTRA_PSPP__ || { PSPP_TEMPLATES: [], PSPP_SHARED_CSS: "" };
  var PSPP_TEMPLATES = __PSPP__.PSPP_TEMPLATES;
  var PSPP_SHARED_CSS = __PSPP__.PSPP_SHARED_CSS;
  var getPsppTemplate = (code) => PSPP_TEMPLATES.find((t) => t.code === code);
  var isPsppModel = (code) => PSPP_TEMPLATES.some((t) => t.code === code);
  function escapeHtmlText(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function getAllModelsByCategory(category) {
    const builtins = BUILTIN_MODELS.filter((m) => m.category === category);
    const customs = appState.customTemplates.filter((t) => t.category === category).map((t) => ({
      code: t.code,
      category: t.category,
      label: t.label,
      builtin: false
    }));
    return [...builtins, ...customs];
  }
  function getModelLabelByCode(code) {
    const b = BUILTIN_MODELS.find((m) => m.code === code);
    if (b) return b.label;
    const c = appState.customTemplates.find((t) => t.code === code);
    if (c) return c.label;
    return code;
  }
  function getCategoryForModel(code) {
    const builtin = BUILTIN_MODELS.find((m) => m.code === code);
    if (builtin) return builtin.category;
    const custom = appState.customTemplates.find((t) => t.code === code);
    if (custom) return custom.category;
    return isPsppModel(code) ? "sengketa" : "pelanggaran";
  }
  function switchSettingsFormCategory(category) {
    appState.settingsActiveCategory = category;
    const btnPel = document.getElementById("btnSetCatPelanggaran");
    const btnSgk = document.getElementById("btnSetCatSengketa");
    const iconPel = document.getElementById("iconSetCatPelanggaran");
    const iconSgk = document.getElementById("iconSetCatSengketa");
    const label = document.getElementById("settingsFormSelectLabel");
    if (!btnPel || !btnSgk || !iconPel || !iconSgk || !label) {
      populateSettingsFormDropdown();
      return;
    }
    if (category === "pelanggaran") {
      btnPel.className = "p-3.5 rounded border-2 border-sentra-red bg-red-50/40 text-left transition flex items-center justify-between";
      btnSgk.className = "p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between";
      iconPel.className = "fa-solid fa-circle-check text-sentra-red text-base";
      iconSgk.className = "fa-regular fa-circle text-slate-400 text-base";
      label.innerText = "Pilih Opsi Formulir (Penanganan Pelanggaran):";
    } else {
      btnSgk.className = "p-3.5 rounded border-2 border-sentra-gold bg-amber-50/40 text-left transition flex items-center justify-between";
      btnPel.className = "p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between";
      iconSgk.className = "fa-solid fa-circle-check text-sentra-gold text-base";
      iconPel.className = "fa-regular fa-circle text-slate-400 text-base";
      label.innerText = "Pilih Opsi Formulir (Penyelesaian Sengketa):";
    }
    populateSettingsFormDropdown();
  }
  function populateSettingsFormDropdown() {
    const select = document.getElementById("settingsFormSelectDropdown");
    if (!select) return;
    select.innerHTML = "";
    const models = getAllModelsByCategory(appState.settingsActiveCategory);
    models.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.code;
      const isReplaced = Boolean(appState.replacedForms[m.code]);
      opt.textContent = isReplaced ? `${m.label} (File Diperbarui)` : m.label;
      select.appendChild(opt);
    });
    handleSettingsFormSelectionChange();
  }
  function handleSettingsFormSelectionChange() {
    const code = document.getElementById("settingsFormSelectDropdown")?.value;
    const statusText = document.getElementById("selectedFormStatusText");
    const btnRestore = document.getElementById("btnRestoreDefaultForm");
    if (!code || !statusText) return;
    if (appState.replacedForms[code]) {
      const m = appState.replacedForms[code].margins;
      const marginInfo = m ? ` [Margin Otomatis Template: Atas ${m.top}, Kanan ${m.right}, Bawah ${m.bottom}, Kiri ${m.left}]` : "";
      statusText.innerText = `Menggunakan File Template: ${appState.replacedForms[code].fileName}${marginInfo}`;
      btnRestore.classList.remove("hidden");
    } else if (code.startsWith("UPLOAD_")) {
      const custom = appState.customTemplates.find((t) => t.code === code);
      const m = custom?.margins;
      const marginInfo = m ? ` [Margin Otomatis Template: Atas ${m.top}, Kanan ${m.right}, Bawah ${m.bottom}, Kiri ${m.left}]` : "";
      statusText.innerText = custom ? `File Template: ${custom.fileName}${marginInfo}` : "File Formulir Tambahan";
      btnRestore.classList.add("hidden");
    } else {
      statusText.innerText = "Format Resmi Template Bawaslu Kota Pasuruan (F4 - Margin Otomatis Sesuai Template)";
      btnRestore.classList.add("hidden");
    }
  }
  function populateAllStaffSignerDropdowns() {
    const dropdowns = document.querySelectorAll(".signer-dropdown");
    dropdowns.forEach((select) => {
      const prevVal = select.value;
      select.innerHTML = "";
      if (appState.staffSigners.length === 0) {
        const emptyOpt = document.createElement("option");
        emptyOpt.value = "";
        emptyOpt.textContent = "-- Belum ada pegawai --";
        select.appendChild(emptyOpt);
      } else {
        appState.staffSigners.forEach((name) => {
          const opt = document.createElement("option");
          opt.value = name;
          opt.textContent = name;
          if (name === prevVal) opt.selected = true;
          select.appendChild(opt);
        });
      }
      if (prevVal && !appState.staffSigners.includes(prevVal) && !(appState.deletedStaffNames || []).includes(prevVal)) {
        const sementara = document.createElement("option");
        sementara.value = prevVal;
        sementara.textContent = prevVal;
        sementara.dataset.sementara = "1";
        sementara.selected = true;
        select.appendChild(sementara);
      }
    });
    const statSigner = document.getElementById("statDefaultSigner");
    if (statSigner) {
      statSigner.innerText = appState.staffSigners.length > 0 ? `${appState.staffSigners.length} Pegawai Terdaftar` : "Belum ada nama pegawai";
    }
    renderStaffSignersSettingsList();
  }
  function handleAddStaffSigner(event) {
    event.preventDefault();
    const input = document.getElementById("newStaffSignerName");
    const name = input.value.trim();
    if (!name) return;
    if (!appState.staffSigners.includes(name)) {
      appState.staffSigners.push(name);
    }
    if (appState.deletedStaffNames) {
      appState.deletedStaffNames = appState.deletedStaffNames.filter((n) => n !== name);
    }
    input.value = "";
    populateAllStaffSignerDropdowns();
    showToast(`Pegawai "${name}" berhasil ditambahkan ke opsi Penerima Laporan.`);
    const api = window.sentraApi;
    if (api && typeof api.addStaffSigner === "function") {
      api.addStaffSigner(name).then(() => {
        if (typeof muatDaftarPegawai === "function") muatDaftarPegawai();
      }).catch((err) => {
        showToast(`Gagal menyimpan pegawai: ${err.message}`);
      });
    }
  }
  function removeStaffSigner(index) {
    const nama = appState.staffSigners[index];
    if (!appState.deletedStaffNames) appState.deletedStaffNames = [];
    if (nama && !appState.deletedStaffNames.includes(nama)) {
      appState.deletedStaffNames.push(nama);
    }
    appState.staffSigners.splice(index, 1);
    document.querySelectorAll("select.signer-dropdown").forEach((select) => {
      Array.from(select.options).forEach((opt) => {
        if (opt.dataset && opt.dataset.sementara === "1" && opt.value === nama) {
          opt.remove();
        }
      });
      if (select.value === nama) select.value = "";
    });
    populateAllStaffSignerDropdowns();
    showToast("Nama pegawai dihapus.");
    const api = window.sentraApi;
    if (api && typeof api.removeStaffSigner === "function" && nama) {
      api.removeStaffSigner(nama).then(() => {
        if (typeof muatDaftarPegawai === "function") muatDaftarPegawai();
      }).catch((err) => {
        showToast(`Gagal menghapus pegawai: ${err.message}`);
      });
    }
  }
  function renderStaffSignersSettingsList() {
    const container = document.getElementById("staffSignersListContainer");
    if (!container) return;
    container.innerHTML = "";
    if (appState.staffSigners.length === 0) {
      container.innerHTML = `<div class="p-4 text-center text-xs text-slate-400">Belum ada nama pegawai. Silakan tambahkan melalui kolom di samping kiri.</div>`;
      return;
    }
    appState.staffSigners.forEach((name, idx) => {
      const row = document.createElement("div");
      row.className = "px-3.5 py-2 flex items-center justify-between text-xs bg-white";
      row.innerHTML = `
                    <span class="font-semibold text-slate-800">${idx + 1}. ${name}</span>
                    <button type="button" onclick="removeStaffSigner(${idx})" class="text-red-600 hover:underline text-[11px] font-medium">Hapus</button>
                `;
      container.appendChild(row);
    });
  }
  async function muatPengaturanStempel() {
    const api = window.sentraApi;
    if (!api || typeof api.getSettings !== "function") return;
    try {
      const hasil = await api.getSettings();
      const nilai = hasil && hasil.settings || {};
      if (nilai.stamp_mode) appState.stampMode = String(nilai.stamp_mode);
      if (nilai.stamp_custom) appState.customStampDataUrl = String(nilai.stamp_custom);
      sinkronkanPilihanStempel();
    } catch (err) {
      console.warn("[SENTRA] pengaturan stempel tidak terbaca:", err);
    }
  }
  async function muatDaftarPegawai() {
    const api = window.sentraApi;
    if (!api || typeof api.listStaffSigners !== "function") return;
    try {
      const daftar = await api.listStaffSigners();
      appState.staffSigners = (daftar || []).map((p) => String(p.nama || "").trim()).filter(Boolean);
      populateAllStaffSignerDropdowns();
    } catch (err) {
      console.warn("[SENTRA] daftar pegawai tidak terbaca:", err);
    }
  }
  if (!window.__hapusBarisPrintBound) {
    window.__hapusBarisPrintBound = true;
    window.addEventListener("beforeprint", function() {
      document.querySelectorAll("." + KELAS_TOMBOL_HAPUS_BARIS).forEach(function(el) {
        el.dataset.hapusSembunyi = "1";
        el.style.display = "none";
      });
    });
    window.addEventListener("afterprint", function() {
      document.querySelectorAll("." + KELAS_TOMBOL_HAPUS_BARIS).forEach(function(el) {
        if (el.dataset.hapusSembunyi === "1") {
          el.style.display = "";
          delete el.dataset.hapusSembunyi;
        }
      });
    });
  }
  function downloadCurrentWorkspaceSheetAsPDF() {
    const edFrame = document.getElementById("psppEditorFrame");
    const wsGrid = document.getElementById("laporanWorkspaceGrid");
    if (edFrame && wsGrid && wsGrid.classList.contains("pspp-full-mode")) {
      try {
        edFrame.contentWindow.postMessage({ type: "SENTRA_EDITOR_PRINT" }, "*");
      } catch (e) {
      }
      return;
    }
    if (!validasiLaporanWajib(null, "cetak")) return;
    const model = appState.activeFormModel;
    const nomorRaw = (document.getElementById("wadah_nomor")?.value || "").trim();
    const nomor = nomorRaw && nomorRaw !== "-" ? nomorRaw : model;
    const safeNomor = String(nomor).replace(/[^a-zA-Z0-9-_]/g, "_");
    const html = getCurrentDirectWorkspaceSnapshotHTML();
    triggerHtml2PdfDownload(html, `SENTRA_${model}_${safeNomor}.pdf`);
  }
  function saveDirectWorkspaceSheetToArchive(options) {
    const bridgeSave = window.saveDirectWorkspaceSheetToArchive;
    if (typeof bridgeSave === "function" && bridgeSave !== saveDirectWorkspaceSheetToArchive) {
      return bridgeSave(options);
    }
    if (!validasiLaporanWajib(null, "simpan", options?.silent)) return;
    showToast("Fungsi simpan belum siap. Muat ulang halaman lalu coba lagi.");
    return void 0;
  }
  function downloadPsppDocumentAsPDF(psppDoc, filename) {
    const namaKertas = (() => {
      const mendatar = psppDoc.dataset.orientasi === "landscape" || psppDoc.classList.contains("pspp-landscape");
      const w = parseFloat(psppDoc.dataset.kertasLebarMm) || (mendatar ? 330 : 215);
      const h = parseFloat(psppDoc.dataset.kertasTinggiMm) || (mendatar ? 215 : 330);
      return `F4 ${w.toFixed(0)}x${h.toFixed(0)}mm${mendatar ? " mendatar" : ""}`;
    })();
    showToast(`Membuat PDF ${namaKertas}: ${filename}...`);
    return (async () => {
      try {
        const halaman = await susunHalamanPdfPspp(psppDoc);
        if (halaman.length === 0) {
          showToast("Blangko PSPP tidak memiliki halaman untuk dicetak.");
          return;
        }
        await simpanHalamanSebagaiPdf(halaman, filename);
        showToast(`File ${filename} berhasil diunduh!`);
      } catch (error) {
        console.error("[SENTRA] Gagal membuat PDF PSPP:", error);
        showToast("Gagal membuat PDF. Silakan gunakan tombol Cetak.");
      }
    })();
  }
  async function susunHalamanPdfPspp(psppDoc) {
    const mendatar = psppDoc.dataset.orientasi === "landscape" || psppDoc.classList.contains("pspp-landscape");
    const MM_W = parseFloat(psppDoc.dataset.kertasLebarMm) || (mendatar ? 330 : 215);
    const MM_H = parseFloat(psppDoc.dataset.kertasTinggiMm) || (mendatar ? 215 : 330);
    const isiW = parseFloat(psppDoc.dataset.lebarMm) || (mendatar ? 297 : 210);
    const isiH = parseFloat(psppDoc.dataset.tinggiMm) || (mendatar ? 210 : 297);
    const pages = Array.from(psppDoc.querySelectorAll(".page"));
    if (pages.length === 0) return [];
    const stage = document.createElement("div");
    stage.style.cssText = `position:fixed;left:-100000px;top:0;width:${MM_W}mm;background:#ffffff;z-index:-1;`;
    document.body.appendChild(stage);
    const sumberGaya = psppDoc.parentElement || document;
    Array.from(sumberGaya.querySelectorAll("style")).filter((el) => /\.pspp-doc/.test(el.textContent || "")).forEach((el) => stage.appendChild(el.cloneNode(true)));
    const renderPage = (pageEl) => {
      stage.querySelectorAll(":scope > div.pspp-render").forEach((el) => el.remove());
      const induk = document.createElement("div");
      induk.className = "pspp-render pspp-doc" + (mendatar ? " pspp-landscape" : "");
      induk.style.cssText = `--pspp-w:${isiW}mm;--pspp-h:${isiH}mm;--pspp-lbh:${(isiH / isiW).toFixed(4)};width:${isiW}mm;max-width:none;margin:0;padding:0;background:#ffffff;box-sizing:border-box;`;
      const clone = pageEl.cloneNode(true);
      clone.style.width = `${isiW}mm`;
      clone.style.maxWidth = `${isiW}mm`;
      clone.style.height = "auto";
      clone.style.minHeight = `${isiH}mm`;
      clone.style.aspectRatio = "auto";
      clone.style.margin = "0";
      clone.style.boxShadow = "none";
      induk.appendChild(clone);
      stage.appendChild(induk);
      const pxIsiW = Math.round(isiW * (96 / 25.4));
      return html2pdf().set({
        // PENTING: html2pdf membungkus sumber dalam wadah
        // selebar halaman jsPDF sebelum menangkapnya. Tanpa
        // ukuran di sini, bawaannya A4 potret (210 mm) —
        // halaman mendatar (294 mm) akan terpotong di sisi
        // kanan. Jadi ukuran halaman disetel ke ukuran ISI
        // blangko, sama seperti elemen yang dirender.
        jsPDF: {
          unit: "mm",
          format: [isiW, isiH],
          orientation: mendatar ? "landscape" : "portrait"
        },
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          scrollY: 0,
          x: 0,
          y: 0,
          windowWidth: pxIsiW
        }
      }).from(induk).toCanvas().get("canvas");
    };
    return (async () => {
      try {
        const rendered = [];
        for (const pageEl of pages) {
          rendered.push(await renderPage(pageEl));
        }
        const skala = Math.min(MM_W / isiW, MM_H / isiH);
        const drawW = isiW * skala;
        const halaman = [];
        rendered.forEach((canvas) => {
          const drawH = drawW * (canvas.height / canvas.width);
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
              const potong = document.createElement("canvas");
              potong.width = canvas.width;
              potong.height = tinggiPotong;
              potong.getContext("2d").drawImage(
                canvas,
                0,
                yAwal,
                canvas.width,
                tinggiPotong,
                0,
                0,
                canvas.width,
                tinggiPotong
              );
              sumber = potong;
            }
            const posY = jumlahHalaman === 1 ? Math.max(0, (MM_H - drawH) / 2) : 0;
            const tinggiGambar = jumlahHalaman === 1 ? drawH : drawW * (tinggiPotong / canvas.width);
            halaman.push({
              imgData: sumber.toDataURL("image/jpeg", 0.98),
              pageW: MM_W,
              pageH: MM_H,
              x: (MM_W - drawW) / 2,
              y: posY,
              w: drawW,
              h: tinggiGambar,
              orientasi: mendatar ? "landscape" : "portrait"
            });
          }
        });
        return halaman;
      } finally {
        stage.remove();
      }
    })();
  }
  async function susunHalamanPdfF4(htmlContent) {
    const source = document.createElement("div");
    source.innerHTML = htmlContent;
    source.querySelectorAll(".no-print").forEach((el) => el.remove());
    const sheets = Array.from(source.querySelectorAll(".f4-sheet"));
    const MM_W = 215;
    const MM_H = 330;
    const stage = document.createElement("div");
    stage.style.cssText = "position:fixed;left:-100000px;top:0;width:215mm;background:#ffffff;z-index:-1;";
    document.body.appendChild(stage);
    const renderSheet = (sheetEl) => {
      stage.innerHTML = "";
      const clone = sheetEl.cloneNode(true);
      clone.querySelectorAll(".no-print").forEach((el) => el.remove());
      clone.style.boxShadow = "none";
      clone.style.margin = "0";
      stage.appendChild(clone);
      const pxW = Math.round(MM_W * (96 / 25.4));
      const pxH = Math.round(MM_H * (96 / 25.4));
      return html2pdf().set({
        html2canvas: {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          scrollY: 0,
          x: 0,
          y: 0,
          width: pxW,
          height: pxH,
          windowWidth: pxW,
          windowHeight: pxH
        }
      }).from(clone).toCanvas().get("canvas");
    };
    try {
      const halaman = [];
      for (const sheetEl of sheets) {
        const canvas = await renderSheet(sheetEl);
        let drawW = MM_W;
        let drawH = drawW * canvas.height / canvas.width;
        if (drawH > MM_H) {
          drawH = MM_H;
          drawW = drawH * canvas.width / canvas.height;
        }
        halaman.push({
          imgData: canvas.toDataURL("image/jpeg", 0.98),
          pageW: MM_W,
          pageH: MM_H,
          x: (MM_W - drawW) / 2,
          y: 0,
          w: drawW,
          h: drawH,
          orientasi: "portrait"
        });
      }
      return halaman;
    } finally {
      stage.remove();
    }
  }
  function susunHalamanPdf(htmlContent) {
    const source = document.createElement("div");
    source.innerHTML = htmlContent;
    const psppDoc = source.querySelector(".pspp-doc");
    if (psppDoc) return susunHalamanPdfPspp(psppDoc);
    return susunHalamanPdfF4(htmlContent);
  }
  function triggerHtml2PdfDownload(htmlContent, filename) {
    if (typeof html2pdf === "undefined") {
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
        console.error("[SENTRA] Gagal membuat PDF:", error);
        showToast("Gagal membuat PDF. Silakan gunakan tombol Cetak.");
      }
    })();
  }
  async function simpanHalamanSebagaiPdf(halaman, filename) {
    const blank = document.createElement("div");
    const pdf = await html2pdf().set({ jsPDF: { unit: "mm", format: [215, 330], orientation: "portrait" } }).from(blank).toPdf().get("pdf");
    for (let i = pdf.internal.getNumberOfPages(); i >= 1; i--) {
      pdf.deletePage(i);
    }
    halaman.forEach((h) => {
      pdf.addPage([h.pageW, h.pageH], h.orientasi || "portrait");
      pdf.addImage(
        h.imgData,
        "JPEG",
        h.x,
        h.y,
        h.w,
        h.h,
        void 0,
        "FAST"
      );
    });
    pdf.save(filename);
  }
  function downloadSelectedDocumentAsPDF() {
    simpanKetikkanPratinjauSekarang();
    const rec = appState.archives.find((r) => r.id === appState.selectedPrintRecordId) || appState.archives.filter((r) => r.model === appState.activePrintModel)[0] || appState.archives[0];
    if (!rec) return;
    if (!validasiLaporanWajib(rec, "cetak")) return;
    const html = generateOfficialPrintHTML(rec.model, rec.data);
    const safeNomor = String((rec.nomor && rec.nomor !== "-" ? rec.nomor : rec.model) || rec.model).replace(/[^a-zA-Z0-9-_]/g, "_");
    triggerHtml2PdfDownload(html, `SENTRA_${rec.model}_${safeNomor}.pdf`);
  }
  function cetakPrinterTerpilih() {
    simpanKetikkanPratinjauSekarang();
    const rec = appState.archives.find((r) => r.id === appState.selectedPrintRecordId) || appState.archives.filter((r) => r.model === appState.activePrintModel)[0] || appState.archives[0];
    if (!rec) {
      showToast("Belum ada berkas untuk dicetak. Isi laporan terlebih dahulu.");
      return;
    }
    if (!validasiLaporanWajib(rec, "cetak")) return;
    window.print();
  }
  function downloadArchiveRecordAsPDF(recordId) {
    simpanKetikkanPratinjauSekarang();
    const rec = appState.archives.find((r) => r.id === recordId);
    if (!rec) return Promise.resolve();
    if (!validasiLaporanWajib(rec, "cetak")) return Promise.resolve();
    const html = generateOfficialPrintHTML(rec.model, rec.data);
    const safeNomor = String((rec.nomor && rec.nomor !== "-" ? rec.nomor : rec.model) || rec.model).replace(/[^a-zA-Z0-9-_]/g, "_");
    return triggerHtml2PdfDownload(html, `SENTRA_${rec.model}_${safeNomor}.pdf`);
  }
  function jadikanNamaBerkasAman(teks) {
    return String(teks || "").replace(/[\\/:*?"<>|]+/g, " ").replace(/[,]+/g, " ").replace(/\.(?=\s|$)/g, " ").replace(/\s+/g, "_").replace(/^[._-]+|[._-]+$/g, "").slice(0, 80).replace(/[._-]+$/g, "") || "SENTRA";
  }
  async function downloadArchiveRecordsAsPDF(daftar, label) {
    simpanKetikkanPratinjauSekarang();
    const semuaBerkas = (daftar || []).filter(Boolean);
    const berkas = semuaBerkas.filter((rec) => daftarFieldWajibLaporanKosong(rec).length === 0);
    const dilewati = semuaBerkas.length - berkas.length;
    if (berkas.length === 0) {
      showToast(dilewati > 0 ? "Tidak ada berkas yang bisa diunduh. Nomor Formulir dan Nama Pelapor wajib diisi." : "Tidak ada berkas untuk diunduh.");
      return;
    }
    if (dilewati > 0) {
      showToast(`${dilewati} berkas dilewati karena field wajib belum diisi.`);
    }
    if (unduhanMassalAktif) {
      showToast("Unduhan sebelumnya masih diproses. Mohon tunggu sebentar.");
      return;
    }
    if (typeof html2pdf === "undefined") {
      showToast("Pembuat PDF belum siap. Silakan gunakan tombol Cetak.");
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
          `Menyiapkan halaman ${i + 1}/${berkas.length} \u2014 ${getModelShortLabel(rec.model)} ${getPersonDisplayName(rec)}...`
        );
        try {
          const html = generateOfficialPrintHTML(rec.model, rec.data);
          const halaman = await susunHalamanPdf(html);
          if (halaman && halaman.length) {
            semuaHalaman.push(...halaman);
          }
        } catch (err) {
          console.error("[SENTRA] Gagal menyusun halaman berkas", rec.id, err);
        }
      }
      if (semuaHalaman.length === 0) {
        showToast("Gagal menyiapkan halaman PDF. Silakan gunakan tombol Cetak.");
        return;
      }
      const namaBerkas = `SENTRA_GABUNGAN_${jadikanNamaBerkasAman(label)}.pdf`;
      showToast(`Menggabungkan ${semuaHalaman.length} halaman menjadi satu PDF...`);
      await simpanHalamanSebagaiPdf(semuaHalaman, namaBerkas);
      showToast(
        `${berkas.length} berkas (${semuaHalaman.length} halaman) berhasil diunduh sebagai satu PDF.`
      );
    } catch (error) {
      console.error("[SENTRA] Gagal membuat PDF gabungan:", error);
      showToast("Gagal membuat PDF gabungan. Silakan gunakan tombol Cetak.");
    } finally {
      setUnduhanMassalAktif(false);
      setTombolUnduhMassalSibuk(false, 0, 0);
    }
  }
  function downloadPersonRecordsAsPDF(personKey) {
    const kelompok = groupArchivesByPerson(appState.archives).find((g) => g.key === personKey);
    if (!kelompok) {
      showToast("Berkas orang tersebut tidak ditemukan.");
      return;
    }
    return downloadArchiveRecordsAsPDF(kelompok.items, kelompok.nama);
  }
  function downloadAllPrintRecordsAsPDF() {
    const daftar = getPrintCategoryRecords();
    if (daftar.length === 0) {
      showToast("Belum ada berkas pada kategori ini.");
      return;
    }
    const namaKategori = appState.activePrintCategory === "sengketa" ? "Penyelesaian Sengketa" : "Penanganan Pelanggaran";
    return downloadArchiveRecordsAsPDF(daftar, namaKategori);
  }
  function downloadFilteredPrintRecordsAsPDF() {
    const daftar = getPrintRecordsSesuaiPencarian();
    if (daftar.length === 0) {
      showToast("Tidak ada berkas yang cocok dengan pencarian.");
      return;
    }
    const q = String(
      (document.getElementById("printPersonSearchInput") || {}).value || ""
    ).trim();
    return downloadArchiveRecordsAsPDF(
      daftar,
      q ? `Pencarian ${q}` : "Hasil Pencarian"
    );
  }
  function setTombolUnduhMassalSibuk(sibuk, selesai, total) {
    document.querySelectorAll("[data-unduh-massal]").forEach((btn) => {
      btn.disabled = sibuk;
      btn.classList.toggle("opacity-50", sibuk);
      btn.classList.toggle("cursor-not-allowed", sibuk);
      const label = btn.querySelector("[data-unduh-label]");
      if (!label) return;
      if (!btn.dataset.labelAsli) btn.dataset.labelAsli = label.textContent;
      label.textContent = sibuk ? `Menyiapkan ${selesai + 1}/${total}...` : btn.dataset.labelAsli;
    });
  }
  function switchMenu(menuName) {
    appState.currentMenu = menuName;
    const loginScreen = document.getElementById("loginScreen");
    const mainApp = document.getElementById("mainAppLayout");
    if (loginScreen) {
      loginScreen.classList.add("hidden");
      loginScreen.classList.remove("flex");
    }
    if (mainApp) {
      mainApp.classList.remove("hidden");
    }
    ["dashboard", "laporan", "cetak", "arsip", "pengaturan"].forEach((v2) => {
      const el = document.getElementById("view-" + v2);
      if (el) el.classList.add("hidden");
    });
    const targetEl = document.getElementById("view-" + menuName);
    if (targetEl) {
      targetEl.classList.remove("hidden");
    }
    if (menuName === "laporan" && typeof renderFormStepFlow2 === "function") {
      renderFormStepFlow2();
    }
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.className = "nav-item w-full flex items-center justify-between px-3 py-2.5 rounded text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition";
    });
    const activeBtn = document.getElementById("nav-" + menuName);
    if (activeBtn) activeBtn.className = "nav-item w-full flex items-center justify-between px-3 py-2.5 rounded text-xs font-semibold transition bg-sentra-red text-white";
    const titles = {
      dashboard: ["Dashboard Pelayanan", "Rekapitulasi data penanganan pelanggaran dan penyelesaian sengketa"],
      laporan: ["Input Laporan & Sengketa", "Formulir Penanganan Pelanggaran dan Penyelesaian Sengketa Bawaslu Kota Pasuruan"],
      cetak: ["Cetak Laporan", "Pilih berkas dokumen dan nama penerima untuk dicetak atau diunduh ke PDF (F4)"],
      arsip: ["Arsip Dokumen", "Penyimpanan terpisah untuk dokumen Penanganan Pelanggaran dan Penyelesaian Sengketa"],
      pengaturan: ["Pengaturan Sistem", "Kelola file formulir, daftar pegawai penerima, tema tampilan, dan akun login"]
    };
    if (titles[menuName]) {
      document.getElementById("pageTitle").innerText = titles[menuName][0];
      document.getElementById("pageSubtitle").innerText = titles[menuName][1];
    }
    if (menuName === "laporan") {
      populateLaporanFormDropdown(appState.activeLaporanCategory);
      refreshPelaporStatus2();
    } else if (menuName === "cetak") {
      openPrintCategory(appState.activePrintCategory || "pelanggaran");
    } else if (menuName === "arsip") {
      populateArchiveFilterDropdown();
      renderArchiveTables();
    } else if (menuName === "dashboard") {
      populateDashboardQuickSelects();
      renderDashboardData();
    } else if (menuName === "pengaturan") {
      populateSettingsFormDropdown();
      renderStaffSignersSettingsList();
    }
  }
  LAPORAN_FORM_SCHEMAS.B3_1 = LAPORAN_FORM_SCHEMAS.B3;
  function openPrintCategory(category) {
    appState.activePrintCategory = category;
    resetExternalFilePrint();
    const btnPel = document.getElementById("btnPrintCatPelanggaran");
    const btnSgk = document.getElementById("btnPrintCatSengketa");
    const iconPel = document.getElementById("iconPrintCatPelanggaran");
    const iconSgk = document.getElementById("iconPrintCatSengketa");
    const modelBSelect = document.getElementById("printModelBSelectDropdown");
    if (category === "pelanggaran") {
      if (btnPel) btnPel.className = "p-3.5 rounded border-2 border-sentra-red bg-red-50/40 text-left transition flex items-center justify-between";
      if (btnSgk) btnSgk.className = "p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between";
      if (iconPel) iconPel.className = "fa-solid fa-circle-check text-sentra-red text-base";
      if (iconSgk) iconSgk.className = "fa-regular fa-circle text-slate-400 text-base";
    } else {
      if (btnSgk) btnSgk.className = "p-3.5 rounded border-2 border-sentra-gold bg-amber-50/40 text-left transition flex items-center justify-between";
      if (btnPel) btnPel.className = "p-3.5 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between";
      if (iconSgk) iconSgk.className = "fa-solid fa-circle-check text-sentra-gold text-base";
      if (iconPel) iconPel.className = "fa-regular fa-circle text-slate-400 text-base";
    }
    const models = getAllModelsByCategory(category);
    if (modelBSelect) {
      modelBSelect.innerHTML = "";
      models.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.code;
        opt.textContent = m.label;
        modelBSelect.appendChild(opt);
      });
    }
    const validModel = models.some((m) => m.code === appState.activePrintModel) ? appState.activePrintModel : models[0]?.code || "B1";
    setPrintModelTab(validModel);
  }
  function setPrintModelTab(modelCode) {
    appState.activePrintModel = modelCode;
    resetExternalFilePrint();
    const modelBSelect = document.getElementById("printModelBSelectDropdown");
    if (modelBSelect) modelBSelect.value = modelCode;
    const matching = getPrintCategoryRecords().filter((item) => item.model === modelCode);
    const current = appState.archives.find((r) => r.id === appState.selectedPrintRecordId);
    const samePerson = current ? matching.find((r) => getPersonKey(r) === getPersonKey(current)) : null;
    if (samePerson) {
      appState.selectedPrintRecordId = samePerson.id;
    } else if (matching.length > 0 && !matching.some((r) => r.id === appState.selectedPrintRecordId)) {
      appState.selectedPrintRecordId = matching[0].id;
    }
    renderPrintPersonTable();
    renderSelectedPrintDocument();
  }
  function getPrintCategoryRecords() {
    const category = appState.activePrintCategory || "pelanggaran";
    return appState.archives.filter((item) => item.category === category);
  }
  function renderPrintPersonTable() {
    const tbody = document.getElementById("printPersonTableBody");
    if (!tbody) return;
    const groups = groupArchivesByPerson(getPrintRecordsSesuaiPencarian());
    const q = String(
      (document.getElementById("printPersonSearchInput") || {}).value || ""
    ).trim();
    const totalTampil = groups.reduce((n, g) => n + g.items.length, 0);
    const ringkas = document.getElementById("printPersonCountLabel");
    if (ringkas) {
      ringkas.textContent = groups.length ? `${groups.length} nama \u2022 ${totalTampil} berkas` : "Belum ada berkas";
    }
    const btnSemua = document.getElementById("btnDownloadAllPrint");
    if (btnSemua) {
      btnSemua.disabled = totalTampil === 0;
      btnSemua.classList.toggle("opacity-50", totalTampil === 0);
      btnSemua.classList.toggle("cursor-not-allowed", totalTampil === 0);
    }
    const btnCari = document.getElementById("btnDownloadFilteredPrint");
    if (btnCari) {
      const adaPencarian = q.length > 0;
      btnCari.style.display = adaPencarian ? "inline-flex" : "none";
      btnCari.disabled = !adaPencarian || totalTampil === 0;
      btnCari.classList.toggle("opacity-50", !adaPencarian || totalTampil === 0);
      btnCari.classList.toggle("cursor-not-allowed", !adaPencarian || totalTampil === 0);
    }
    if (groups.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="py-6 text-center text-slate-400 text-[11px]">${q ? "Tidak ada berkas yang cocok dengan pencarian." : "Belum ada berkas pada kategori ini."}</td></tr>`;
      return;
    }
    const selected = appState.archives.find((r) => r.id === appState.selectedPrintRecordId);
    const selectedKey = selected ? getPersonKey(selected) : "";
    if (!appState.expandedPrintPersons) appState.expandedPrintPersons = {};
    if (!appState.checkedPrintRecords) appState.checkedPrintRecords = {};
    const kotakGulir = document.getElementById("printPersonScrollBox");
    if (kotakGulir) {
      const adaYangTerbuka = groups.some((g) => appState.expandedPrintPersons[g.key]);
      kotakGulir.classList.toggle("max-h-56", !adaYangTerbuka);
      kotakGulir.classList.toggle("overflow-y-auto", !adaYangTerbuka);
      kotakGulir.classList.toggle("max-h-none", adaYangTerbuka);
      kotakGulir.classList.toggle("overflow-visible", adaYangTerbuka);
    }
    tbody.innerHTML = groups.map((group) => {
      const isCurrent = group.key === selectedKey;
      const isOpen = !!appState.expandedPrintPersons[group.key];
      const multi = group.items.length > 1;
      const chips = group.items.map((item) => {
        const active = item.id === appState.selectedPrintRecordId;
        return `<button type="button" onclick="selectPrintRecordForPerson('${escapeJsAttr(item.id)}')" title="${escapeHtmlText(item.nomor || "")} \u2014 klik untuk memuat ke lembar cetak"
                        class="px-2 py-0.5 rounded border text-[11px] font-semibold transition ${active ? "bg-sentra-red text-white border-sentra-red" : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}">
                        ${escapeHtmlText(getModelShortLabel(item.model))}
                    </button>`;
      }).join(" ");
      const tombolRinci = multi ? `<button type="button" data-person-key="${escapeHtmlText(group.key)}" onclick="togglePrintPerson(this.getAttribute('data-person-key'))"
                            title="${isOpen ? "Tutup daftar berkas" : "Pilih berkas yang akan diunduh"}"
                            class="px-2 py-0.5 rounded border text-[11px] font-semibold transition ${isOpen ? "border-slate-800 bg-slate-800 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"}">
                            <i class="fa-solid ${isOpen ? "fa-chevron-up" : "fa-list"} text-[10px] mr-1"></i>${isOpen ? "Tutup" : group.items.length + " Berkas"}
                       </button>` : "";
      const tombolUnduhOrang = `<button type="button" data-unduh-massal onclick="downloadPersonRecordsAsPDF('${escapeJsAttr(group.key)}')"
                        title="Unduh semua berkas milik ${escapeHtmlText(group.nama)}"
                        class="px-2 py-0.5 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-[11px] font-semibold transition inline-flex items-center gap-1">
                        <i class="fa-solid fa-download text-[10px]"></i><span data-unduh-label>Unduh ${multi ? "Semua" : "PDF"}</span>
                    </button>`;
      const baris = `<tr class="${isCurrent ? "bg-red-50/50" : "hover:bg-slate-50"}">
                    <td class="py-2 px-3 font-medium text-slate-900">
                        ${escapeHtmlText(group.nama)}
                        <div class="text-[10px] text-slate-500 font-normal">${group.items.length} berkas</div>
                    </td>
                    <td class="py-2 px-3"><div class="flex flex-wrap items-center gap-1">${chips}</div></td>
                    <td class="py-2 px-3 text-slate-600">${escapeHtmlText(group.latest.tanggal || "-")}</td>
                    <td class="py-2 px-3">
                        <div class="flex flex-wrap items-center justify-end gap-1">
                            ${tombolUnduhOrang}
                            ${tombolRinci}
                            <button type="button" onclick="openArchivePreview('${escapeJsAttr(group.latest.id)}')" title="Lihat isi dokumen"
                                class="px-2 py-0.5 rounded border border-slate-300 hover:bg-slate-100 text-slate-700 text-[11px] font-semibold transition">
                                <i class="fa-solid fa-eye text-[10px] mr-1"></i>Lihat
                            </button>
                        </div>
                    </td>
                </tr>`;
      if (!isOpen) return baris;
      const rincian = group.items.map((item) => {
        const aktif = item.id === appState.selectedPrintRecordId;
        const dicentang = !!appState.checkedPrintRecords[item.id];
        return `<tr class="${aktif ? "bg-red-50/40" : ""}">
                        <td class="py-1.5 px-3">
                            <label class="inline-flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" data-pilih-berkas="${escapeHtmlText(item.id)}"
                                    ${dicentang ? "checked" : ""}
                                    onchange="perbaruiPilihanBerkas(this)"
                                    class="w-3 h-3 accent-red-600 cursor-pointer">
                                <span class="font-semibold text-slate-800">${escapeHtmlText(getModelShortLabel(item.model))}</span>
                            </label>
                        </td>
                        <td class="py-1.5 px-3 font-mono text-[10px] text-slate-600">${escapeHtmlText(item.nomor || "-")}</td>
                        <td class="py-1.5 px-3 text-slate-600">${escapeHtmlText(item.tanggal || "-")}</td>
                        <td class="py-1.5 px-3">
                            <div class="flex flex-wrap items-center justify-end gap-1">
                                <button type="button" onclick="selectPrintRecordForPerson('${escapeJsAttr(item.id)}')"
                                    title="Muat berkas ini ke lembar cetak"
                                    class="px-2 py-0.5 rounded border border-slate-300 hover:bg-slate-100 text-slate-700 text-[10px] font-semibold transition">
                                    Muat
                                </button>
                                <button type="button" onclick="downloadArchiveRecordAsPDF('${escapeJsAttr(item.id)}')"
                                    title="Unduh berkas ini saja"
                                    class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-semibold transition">
                                    <i class="fa-solid fa-download text-[9px] mr-1"></i>Unduh
                                </button>
                            </div>
                        </td>
                    </tr>`;
      }).join("");
      const rinci = `<tr class="bg-slate-50" data-rincian-orang="${escapeHtmlText(group.key)}">
                    <td colspan="4" class="px-3 pb-2.5 pt-0">
                        <div class="rounded border border-slate-200 bg-white overflow-hidden">
                            <table class="w-full text-left border-collapse text-[11px]">
                                <thead>
                                    <tr class="bg-slate-100 text-[10px] font-semibold text-slate-600 uppercase border-b border-slate-200">
                                        <th class="py-1.5 px-3">
                                            <label class="inline-flex items-center gap-2 cursor-pointer">
                                                <input type="checkbox" data-pilih-semua="${escapeHtmlText(group.key)}"
                                                    onchange="togglePilihSemuaBerkas(this)"
                                                    title="Centang / lepas semua berkas orang ini"
                                                    class="w-3 h-3 accent-red-600 cursor-pointer">
                                                <span>Formulir</span>
                                            </label>
                                        </th>
                                        <th class="py-1.5 px-3">Nomor Dokumen</th>
                                        <th class="py-1.5 px-3">Tanggal</th>
                                        <th class="py-1.5 px-3 text-right">Tindakan</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100">${rincian}</tbody>
                            </table>
                            <div class="px-3 py-1.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                                <span class="text-[10px] text-slate-500">Centang berkas yang ingin diunduh, lalu klik tombol di kanan.</span>
                                <div class="flex flex-wrap items-center gap-1">
                                    <button type="button" data-unduh-massal onclick="downloadCheckedPrintRecordsAsPDF('${escapeJsAttr(group.key)}')"
                                        class="px-2 py-0.5 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-[10px] font-semibold transition inline-flex items-center gap-1">
                                        <i class="fa-solid fa-download text-[9px]"></i><span data-unduh-label>Unduh yang Dicentang</span>
                                    </button>
                                    <button type="button" data-unduh-massal onclick="downloadPersonRecordsAsPDF('${escapeJsAttr(group.key)}')"
                                        title="Unduh seluruh berkas orang ini dalam satu PDF"
                                        class="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-900 text-white text-[10px] font-semibold transition inline-flex items-center gap-1">
                                        <i class="fa-solid fa-file-pdf text-[9px]"></i><span data-unduh-label>Unduh Semua Berkas</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </td>
                </tr>`;
      return baris + rinci;
    }).join("");
    tbody.querySelectorAll("[data-rincian-orang]").forEach((wadah) => {
      const semua = Array.from(wadah.querySelectorAll("[data-pilih-berkas]"));
      const tercentang = semua.filter((el) => el.checked).length;
      const induk = wadah.querySelector("[data-pilih-semua]");
      if (!induk) return;
      induk.checked = semua.length > 0 && tercentang === semua.length;
      induk.indeterminate = tercentang > 0 && tercentang < semua.length;
    });
  }
  function getPrintRecordsSesuaiPencarian() {
    const q = String(
      (document.getElementById("printPersonSearchInput") || {}).value || ""
    ).toLowerCase().replace(/\s+/g, " ").trim();
    const records = getPrintCategoryRecords();
    if (!q) return records;
    return records.filter((item) => {
      const haystack = [
        getPersonDisplayName(item),
        item.nomor || "",
        getModelShortLabel(item.model),
        getModelLabelByCode(item.model)
      ].join(" ").toLowerCase();
      return haystack.indexOf(q) !== -1;
    });
  }
  function togglePrintPerson(personKey) {
    if (!appState.expandedPrintPersons) appState.expandedPrintPersons = {};
    appState.expandedPrintPersons[personKey] = !appState.expandedPrintPersons[personKey];
    renderPrintPersonTable();
  }
  function downloadCheckedPrintRecordsAsPDF(personKey) {
    const kelompok = groupArchivesByPerson(appState.archives).find((g) => g.key === personKey);
    const daftar = kelompok ? kelompok.items.filter((item) => appState.checkedPrintRecords?.[item.id]) : [];
    if (daftar.length === 0) {
      showToast("Centang dulu berkas yang ingin diunduh.");
      return;
    }
    return downloadArchiveRecordsAsPDF(daftar, kelompok.nama);
  }
  function togglePilihSemuaBerkas(kotak) {
    const key = kotak.getAttribute("data-pilih-semua");
    const wadah = key ? document.querySelector(`[data-rincian-orang="${CSS.escape(key)}"]`) : kotak.closest("[data-rincian-orang]");
    if (!wadah) return;
    if (!appState.checkedPrintRecords) appState.checkedPrintRecords = {};
    wadah.querySelectorAll("[data-pilih-berkas]").forEach((el) => {
      el.checked = kotak.checked;
      const id = el.getAttribute("data-pilih-berkas");
      if (!id) return;
      if (kotak.checked) appState.checkedPrintRecords[id] = true;
      else delete appState.checkedPrintRecords[id];
    });
  }
  function perbaruiPilihanBerkas(kotak) {
    if (!appState.checkedPrintRecords) appState.checkedPrintRecords = {};
    const id = kotak.getAttribute("data-pilih-berkas");
    if (id) {
      if (kotak.checked) appState.checkedPrintRecords[id] = true;
      else delete appState.checkedPrintRecords[id];
    }
    const wadah = kotak.closest("[data-rincian-orang]");
    if (!wadah) return;
    const semua = Array.from(wadah.querySelectorAll("[data-pilih-berkas]"));
    const tercentang = semua.filter((el) => el.checked).length;
    const induk = wadah.querySelector("[data-pilih-semua]");
    if (!induk) return;
    induk.checked = tercentang === semua.length && semua.length > 0;
    induk.indeterminate = tercentang > 0 && tercentang < semua.length;
  }
  function selectPrintRecordForPerson(recordId) {
    const rec = appState.archives.find((r) => r.id === recordId);
    if (!rec) return;
    appState.selectedPrintRecordId = recordId;
    appState.activePrintCategory = rec.category;
    appState.activePrintModel = rec.model;
    const modelSelect = document.getElementById("printModelBSelectDropdown");
    if (modelSelect) modelSelect.value = rec.model;
    renderPrintPersonTable();
    renderSelectedPrintDocument();
    showToast(`Menampilkan ${getModelShortLabel(rec.model)} \u2014 ${getPersonDisplayName(rec)}`);
  }
  function renderSelectedPrintDocument() {
    sinkronkanPilihanStempel();
    const matching = getPrintCategoryRecords().filter((r) => r.model === appState.activePrintModel);
    let rec = matching.find((r) => r.id === appState.selectedPrintRecordId) || matching[0];
    if (!rec) {
      document.getElementById("a4DocumentCanvas").innerHTML = '<div class="p-8 bg-white rounded border border-slate-300 text-center text-slate-500 text-xs">Belum ada dokumen yang diinput untuk format ini. Silakan isi terlebih dahulu di menu Input Laporan.</div>';
      document.getElementById("quickPrintNomor").value = "";
      const emptyLabel = document.getElementById("printActiveRecordLabel");
      if (emptyLabel) emptyLabel.textContent = "Belum ada berkas pada kategori ini";
      return;
    }
    appState.selectedPrintRecordId = rec.id;
    const currentNomor = (rec.model === "B4" ? rec.data?.nomor_tbpl : rec.data?.nomor) || rec.nomor || "";
    document.getElementById("quickPrintNomor").value = currentNomor;
    const signerSelect = document.getElementById("quickPrintSignerPenerima");
    if (signerSelect && rec.data && rec.data.ttd_penerima) {
      signerSelect.value = rec.data.ttd_penerima;
    }
    const printCanvas = document.getElementById("a4DocumentCanvas");
    printCanvas.innerHTML = generateOfficialPrintHTML(rec.model, rec.data);
    if (printCanvas) {
      printCanvas.contentEditable = "false";
      printCanvas.querySelectorAll('[contenteditable="true"]').forEach((el) => {
        el.setAttribute("contenteditable", "false");
      });
    }
    const activeLabel = document.getElementById("printActiveRecordLabel");
    if (activeLabel) {
      activeLabel.textContent = `${getPersonDisplayName(rec)} \u2014 ${getModelShortLabel(rec.model)} \u2022 ${currentNomor || "tanpa nomor"}`;
    }
    const fileNameLabel = document.getElementById("activePrintFileNameLabel");
    if (fileNameLabel) fileNameLabel.innerText = `SENTRA_${rec.model}_${currentNomor.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;
  }
  function applyQuickPrintOverrides() {
    const rec = appState.archives.find((r) => r.id === appState.selectedPrintRecordId);
    if (!rec) return;
    const newNomor = document.getElementById("quickPrintNomor").value;
    const newPenerima = document.getElementById("quickPrintSignerPenerima").value;
    rec.nomor = newNomor;
    if (!rec.data) rec.data = {};
    if (rec.model === "B4") rec.data.nomor_tbpl = newNomor;
    else rec.data.nomor = newNomor;
    if (rec.model !== "B4") {
      rec.data.ttd_penerima = newPenerima;
      rec.penerima = newPenerima || "-";
    }
    const canvas = document.getElementById("a4DocumentCanvas");
    if (canvas && rec.data.directSheetHTML) {
      canvas.querySelectorAll('[data-field="nomor"]').forEach((el) => el.innerText = newNomor);
      canvas.querySelectorAll('[data-field="penerima"]').forEach((el) => el.innerText = newPenerima || "");
      rec.data.directSheetHTML = lepaskanStempelDariHTML(canvas.innerHTML);
    } else if (canvas) {
      canvas.innerHTML = generateOfficialPrintHTML(rec.model, rec.data);
      canvas.contentEditable = "false";
      canvas.querySelectorAll('[contenteditable="true"]').forEach((el) => el.setAttribute("contenteditable", "false"));
    }
  }
  function openPrintForRecord(recordId, modelCode, category) {
    appState.selectedPrintRecordId = recordId;
    appState.activePrintCategory = category || getCategoryForModel(modelCode);
    appState.activePrintModel = modelCode || "B1";
    switchMenu("cetak");
    openPrintCategory(appState.activePrintCategory);
    setPrintModelTab(appState.activePrintModel);
  }
  async function saveCredentialsSettings(event) {
    event.preventDefault();
    const usernameInput = document.getElementById("settingUsername");
    const lamaInput = document.getElementById("settingPasswordLama");
    const baruInput = document.getElementById("settingPassword");
    if (!usernameInput || !lamaInput || !baruInput) return;
    const username = usernameInput.value.trim();
    const passwordLama = lamaInput.value;
    const passwordBaru = baruInput.value;
    if (!username || !passwordLama || !passwordBaru) {
      showToast("Username, password lama, dan password baru wajib diisi.");
      return;
    }
    if (passwordBaru.length < 6) {
      showToast("Password baru minimal 6 karakter.");
      return;
    }
    const api = window.sentraApi;
    if (!api || typeof api.changeCredentials !== "function") {
      showToast("Sistem belum siap menyimpan. Muat ulang halaman (Ctrl+F5).");
      return;
    }
    try {
      const hasil = await api.changeCredentials({
        username,
        passwordLama,
        passwordBaru
      });
      const sidebarUser = document.getElementById("sidebarUsernameDisplay");
      if (sidebarUser && hasil && hasil.user && hasil.user.username) {
        sidebarUser.innerText = hasil.user.username;
      }
      lamaInput.value = "";
      baruInput.value = "";
      showToast("Username dan password berhasil diperbarui. Gunakan saat login berikutnya.");
    } catch (err) {
      showToast(err && err.message || "Gagal menyimpan kredensial baru.");
    }
  }
  function saveLoginTextSettings(event) {
    event.preventDefault();
    appState.loginContent.heading = document.getElementById("settingLoginHeading").value.trim();
    appState.loginContent.desc = document.getElementById("settingLoginDesc").value.trim();
    document.getElementById("displayLoginHeading").innerText = appState.loginContent.heading;
    document.getElementById("displayLoginDesc").innerText = appState.loginContent.desc;
    showToast("Teks halaman login berhasil disimpan.");
  }
  function setColorTheme(theme) {
    appState.colorTheme = theme;
    const cardLight = document.getElementById("cardThemeLight");
    const cardDark = document.getElementById("cardThemeDark");
    const checkLight = document.getElementById("checkThemeLight");
    const checkDark = document.getElementById("checkThemeDark");
    const badgeLabel = document.getElementById("activeThemeBadgeLabel");
    if (theme === "dark") {
      document.body.classList.add("theme-dark");
      if (cardDark) cardDark.className = "p-3.5 rounded border-2 border-sentra-gold bg-slate-800 text-left transition flex items-center justify-between";
      if (cardLight) cardLight.className = "p-3.5 rounded border border-slate-700 text-left transition flex items-center justify-between";
      if (checkDark) checkDark.className = "fa-solid fa-circle-check text-amber-400 text-base";
      if (checkLight) checkLight.className = "fa-regular fa-circle text-slate-500 text-base";
      if (badgeLabel) badgeLabel.innerText = "Tema Gelap";
    } else {
      document.body.classList.remove("theme-dark");
      if (cardLight) cardLight.className = "p-3.5 rounded border-2 border-sentra-red bg-red-50/20 text-left transition flex items-center justify-between";
      if (cardDark) cardDark.className = "p-3.5 rounded border border-slate-300 text-left transition flex items-center justify-between";
      if (checkLight) checkLight.className = "fa-solid fa-circle-check text-sentra-red text-base";
      if (checkDark) checkDark.className = "fa-regular fa-circle text-slate-400 text-base";
      if (badgeLabel) badgeLabel.innerText = "Tema Terang";
    }
  }
  function normalkanTautan(nilai, jenis) {
    const teks = String(nilai || "").trim();
    if (!teks) return "";
    if (/^https?:\/\//i.test(teks)) return teks;
    const bersih = teks.replace(/^@/, "").replace(/^\/+|\/+$/g, "");
    if (!bersih) return "";
    if (jenis === "instagram") return `https://instagram.com/${bersih}`;
    if (jenis === "youtube") {
      return /\s/.test(bersih) ? `https://www.youtube.com/results?search_query=${encodeURIComponent(bersih)}` : `https://www.youtube.com/@${bersih}`;
    }
    return `https://${bersih}`;
  }
  function labelTautan(nilai) {
    return String(nilai || "").replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  }
  function renderLoginIdentity() {
    const bar = document.getElementById("loginIdentityBar");
    const wadah = document.getElementById("loginIdentityLinks");
    if (!bar || !wadah) return;
    const identitas = appState.loginIdentity || {};
    const daftar = [
      {
        jenis: "instagram",
        nilai: identitas.instagram,
        label: "Instagram",
        ikon: "fa-brands fa-instagram",
        warna: "hover:bg-pink-600/20 hover:border-pink-500/60 hover:text-pink-300"
      },
      {
        jenis: "youtube",
        nilai: identitas.youtube,
        label: "YouTube",
        ikon: "fa-brands fa-youtube",
        warna: "hover:bg-red-600/20 hover:border-red-500/60 hover:text-red-300"
      },
      {
        jenis: "website",
        nilai: identitas.website,
        label: "Website",
        ikon: "fa-solid fa-globe",
        warna: "hover:bg-sky-600/20 hover:border-sky-500/60 hover:text-sky-300"
      }
    ].filter((x) => String(x.nilai || "").trim());
    if (daftar.length === 0) {
      bar.classList.add("hidden");
      wadah.innerHTML = "";
      return;
    }
    bar.classList.remove("hidden");
    wadah.innerHTML = daftar.map((x) => {
      const href = normalkanTautan(x.nilai, x.jenis);
      return `<a href="${escapeHtmlText(href)}" target="_blank" rel="noopener noreferrer"
                    title="${escapeHtmlText(x.label)} \u2014 ${escapeHtmlText(labelTautan(x.nilai))}"
                    class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-500/60 bg-slate-800/50 text-slate-200 text-[11px] font-medium transition ${x.warna}">
                    <i class="${x.ikon} text-sm"></i>
                    <span>${escapeHtmlText(x.label)}</span>
                    <span class="text-slate-400 hidden sm:inline">${escapeHtmlText(labelTautan(x.nilai))}</span>
                </a>`;
    }).join("");
  }
  function saveLoginIdentitySettings(event) {
    event.preventDefault();
    const ambil = (id) => {
      const el = document.getElementById(id);
      return el ? el.value.trim() : "";
    };
    appState.loginIdentity = {
      instagram: ambil("settingLoginInstagram"),
      youtube: ambil("settingLoginYoutube"),
      website: ambil("settingLoginWebsite")
    };
    renderLoginIdentity();
    const api = window.sentraApi;
    if (api && typeof api.saveSettings === "function") {
      api.saveSettings({
        login_instagram: appState.loginIdentity.instagram,
        login_youtube: appState.loginIdentity.youtube,
        login_website: appState.loginIdentity.website
      }).then(() => showToast("Identitas resmi halaman login tersimpan di database.")).catch((err) => {
        console.error("[SENTRA] gagal menyimpan identitas login:", err);
        showToast("Identitas tampil, tetapi gagal disimpan ke database.");
      });
      return;
    }
    showToast("Identitas resmi halaman login berhasil disimpan.");
  }
  function isiFormIdentitasLogin() {
    const identitas = appState.loginIdentity || {};
    const pasang = (id, nilai) => {
      const el = document.getElementById(id);
      if (el) el.value = nilai || "";
    };
    pasang("settingLoginInstagram", identitas.instagram);
    pasang("settingLoginYoutube", identitas.youtube);
    pasang("settingLoginWebsite", identitas.website);
  }
  function handleLogin(event) {
    event.preventDefault();
    const alertBox = document.getElementById("loginAlert");
    const alertText = document.getElementById("loginAlertText");
    if (alertBox) alertBox.classList.remove("hidden");
    if (alertText) {
      alertText.innerText = "Sistem belum siap memeriksa login. Muat ulang halaman ini (Ctrl+F5).";
    }
  }
  function openLogoutModal() {
    document.getElementById("logoutModal").classList.remove("hidden");
  }
  function closeLogoutModal() {
    document.getElementById("logoutModal").classList.add("hidden");
  }
  function confirmLogout() {
    closeLogoutModal();
    document.getElementById("mainAppLayout").classList.add("hidden");
    const loginScreen = document.getElementById("loginScreen");
    loginScreen.classList.remove("hidden");
    loginScreen.classList.add("flex");
    const loginUser = document.getElementById("loginUsername");
    const loginPass = document.getElementById("loginPassword");
    if (loginUser) loginUser.value = "";
    if (loginPass) loginPass.value = "";
    showToast("Anda telah keluar dari aplikasi.");
  }
  function togglePasswordVisibility(id) {
    const el = document.getElementById(id);
    el.type = el.type === "password" ? "text" : "password";
  }
  window.__sentraOriginalOnload = function() {
    updateLiveClock();
    populateAllStaffSignerDropdowns();
    populateDashboardQuickSelects();
    populateLaporanFormDropdown("pelanggaran");
    refreshPelaporStatus2();
    populateArchiveFilterDropdown();
    populateSettingsFormDropdown();
    loadSheetIntoDirectWorkspace("B1");
    if (typeof renderFormStepFlow2 === "function") renderFormStepFlow2();
    appState.archives[0].data = { nomor: appState.archives[0].nomor, pelapor_nama: appState.archives[0].pelapor, tanggal: appState.archives[0].tanggal, ttd_penerima: "", directSheetHTML: generateOfficialDocumentHTML("B1", { nomor: appState.archives[0].nomor, pelapor_nama: appState.archives[0].pelapor, dilaporkan_tgl: appState.archives[0].tanggal }) };
    appState.archives[1].data = { nomor: appState.archives[1].nomor, nama: appState.archives[1].pelapor, tanggal: appState.archives[1].tanggal, ttd_penerima: "", directSheetHTML: generateOfficialDocumentHTML("B3", { nomor: appState.archives[1].nomor, nama: appState.archives[1].pelapor, haritgl: appState.archives[1].tanggal }) };
    appState.archives[2].data = { nomor: appState.archives[2].nomor, nama: appState.archives[2].pelapor, tanggal: appState.archives[2].tanggal, ttd_penerima: "", directSheetHTML: generateOfficialDocumentHTML("B3_1", { nomor: appState.archives[2].nomor, nama: appState.archives[2].pelapor, haritgl: appState.archives[2].tanggal }) };
    appState.archives[3].data = { nomor_tbpl: appState.archives[3].nomor, ttd_pelapor: appState.archives[3].pelapor, tanggal: appState.archives[3].tanggal, directSheetHTML: generateOfficialDocumentHTML("B4", { nomor_tbpl: appState.archives[3].nomor, ttd_pelapor: appState.archives[3].pelapor, tempat_tgl_ttd: appState.archives[3].tanggal }) };
    renderDashboardData();
    renderLoginIdentity();
    isiFormIdentitasLogin();
    if (typeof window.renderLoginBackgroundSettings === "function") window.renderLoginBackgroundSettings();
  };
  window.__sentraResetActiveEditor = function() {
    const edFrame = document.getElementById("psppEditorFrame");
    if (edFrame && edFrame.contentWindow) {
      try {
        edFrame.contentWindow.postMessage({ type: "SENTRA_EDITOR_RESET" }, "*");
      } catch (e) {
      }
    }
    ["wadah_nomor", "wadah_pelapor", "wadah_tanggal"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });
  };
  window.__sentraLastEditorSnapshot = null;
  window.addEventListener("message", function(ev) {
    const d = ev && ev.data;
    if (!d || typeof d !== "object") return;
    if (d.type === "SENTRA_EDITOR_NAVIGATE" && d.form) {
      const code = String(d.form).trim().toUpperCase();
      const isPel = code === "B1" || code === "B3" || code === "B3_1" || code === "B4";
      if (typeof openLaporanCategory === "function") {
        openLaporanCategory(isPel ? "pelanggaran" : "sengketa");
      }
      if (typeof openSpecificForm === "function") {
        openSpecificForm(code);
      }
      const sel = document.getElementById("modelBSelectDropdown");
      if (sel) sel.value = code;
      const ws = document.getElementById("laporanWorkspaceGrid");
      if (ws) ws.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (d.type === "SENTRA_EDITOR_SAVE" || d.type === "SENTRA_EDITOR_AUTOSAVE") {
      const isAuto = d.type === "SENTRA_EDITOR_AUTOSAVE";
      window.__sentraLastEditorSnapshot = d;
      const dataObj = d.data || {};
      const nomorEl = document.getElementById("wadah_nomor");
      const pelaporEl = document.getElementById("wadah_pelapor");
      const tglEl = document.getElementById("wadah_tanggal");
      if (nomorEl && !nomorEl.value.trim()) {
        nomorEl.value = dataObj.nomor || dataObj.nomor_reg || dataObj.nomor_tbpl || dataObj.nomor_tt || dataObj.reg_1 || dataObj.no_registrasi || d.form + "/" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      }
      if (pelaporEl && !pelaporEl.value.trim()) {
        pelaporEl.value = dataObj.pelapor_nama || dataObj.nama || dataObj.p1_nama || dataObj.yang_menerima || dataObj.nama_pemohon || dataObj.nama_pelapor || "Pelapor / Pemohon";
      }
      if (tglEl && !tglEl.value.trim()) {
        tglEl.value = dataObj.hari_tgl_lapor || dataObj.hari_tgl || dataObj.tanggal || dataObj.tgl_ttd || (/* @__PURE__ */ new Date()).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
      }
      const bridgeSave = window.saveDirectWorkspaceSheetToArchive;
      if (typeof bridgeSave === "function" && bridgeSave !== saveDirectWorkspaceSheetToArchive) {
        Promise.resolve(bridgeSave({ silent: isAuto, auto: isAuto })).then(function(ok) {
          if (!isAuto && ok !== false) {
            window.__sentraResetActiveEditor();
          }
        });
      } else if (!isAuto) {
        const code = String(d.form || appState.activeFormModel || "B1").toUpperCase();
        const isPel = code === "B1" || code === "B3" || code === "B3_1" || code === "B4";
        const rec = {
          id: "rec_" + Date.now(),
          category: isPel ? "pelanggaran" : "sengketa",
          model: code,
          modelLabel: d.title || code,
          nomor: nomorEl && nomorEl.value.trim() || code,
          pelapor: pelaporEl && pelaporEl.value.trim() || "Pelapor / Pemohon",
          tanggal: tglEl && tglEl.value.trim() || (/* @__PURE__ */ new Date()).toLocaleDateString("id-ID"),
          data: Object.assign({}, dataObj, { directSheetHTML: d.html || "" })
        };
        if (typeof appState !== "undefined" && Array.isArray(appState.archives)) {
          appState.archives.unshift(rec);
          if (typeof renderDashboardData === "function") renderDashboardData();
          if (typeof renderArchiveTables === "function") renderArchiveTables();
        }
        window.__sentraResetActiveEditor();
        if (typeof switchMenu === "function") switchMenu("cetak");
        setTimeout(function() {
          if (typeof window.initCetakTwoStepSelector === "function") {
            window.initCetakTwoStepSelector(rec.pelapor, rec.id);
          }
        }, 60);
        if (typeof showToast === "function") showToast("Berkas tersimpan ke Arsip dan siap dicetak.");
      }
    }
  });
  window.initCetakTwoStepSelector = function(preselectName, preselectDocId) {
    const viewCetak = document.getElementById("view-cetak");
    if (!viewCetak) return;
    let card = document.getElementById("cetakTwoStepCard");
    if (!card) {
      card = document.createElement("div");
      card.id = "cetakTwoStepCard";
      card.className = "no-print bg-white p-4 rounded-md border border-slate-300 space-y-3";
      card.innerHTML = `
                    <div class="border-b border-slate-200 pb-2.5">
                        <h3 class="text-sm font-bold text-slate-900">Pilih Nama &amp; Laporan yang Akan Dicetak</h3>
                        <p class="text-xs text-slate-500 mt-0.5">Tentukan nama pelapor atau pemohon terlebih dahulu, lalu pilih laporan yang ingin dicetak.</p>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label for="cetakStep1Nama" class="block text-xs font-bold text-slate-700 mb-1">1. Pilih Nama Pelapor / Pemohon</label>
                            <select id="cetakStep1Nama" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                        <div>
                            <label for="cetakStep2Laporan" class="block text-xs font-bold text-slate-700 mb-1">2. Pilih Laporan yang Akan Dicetak</label>
                            <select id="cetakStep2Laporan" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                    </div>
                `;
      viewCetak.insertBefore(card, viewCetak.firstChild);
      const selNama = card.querySelector("#cetakStep1Nama");
      const selLap = card.querySelector("#cetakStep2Laporan");
      selNama.addEventListener("change", function() {
        window.populateCetakStep2Reports(this.value, null);
      });
      selLap.addEventListener("change", function() {
        window.loadCetakSelectedRecord(this.value);
      });
    }
    window.populateCetakStep1Names(preselectName, preselectDocId);
  };
  window.populateCetakStep1Names = function(preselectName, preselectDocId) {
    const selNama = document.getElementById("cetakStep1Nama");
    if (!selNama || typeof appState === "undefined" || !Array.isArray(appState.archives)) return;
    const prevNama = preselectName || selNama.value || "";
    const nameMap = /* @__PURE__ */ new Map();
    appState.archives.forEach((r) => {
      const nm = String(r.pelapor || "Tanpa Nama").trim() || "Tanpa Nama";
      nameMap.set(nm, (nameMap.get(nm) || 0) + 1);
    });
    const names = Array.from(nameMap.entries()).sort((a, b) => a[0].localeCompare(b[0], "id"));
    if (names.length === 0) {
      selNama.innerHTML = '<option value="">-- Belum ada data pelapor/pemohon --</option>';
      window.populateCetakStep2Reports("", null);
      return;
    }
    selNama.innerHTML = names.map(
      ([nm, cnt]) => `<option value="${escapeHtmlText(nm)}">${escapeHtmlText(nm)} (${cnt} laporan)</option>`
    ).join("");
    if (prevNama && nameMap.has(prevNama)) {
      selNama.value = prevNama;
    } else {
      selNama.value = names[0][0];
    }
    window.populateCetakStep2Reports(selNama.value, preselectDocId);
  };
  window.populateCetakStep2Reports = function(nama, preselectDocId) {
    const selLap = document.getElementById("cetakStep2Laporan");
    if (!selLap || typeof appState === "undefined" || !Array.isArray(appState.archives)) return;
    const docs = appState.archives.filter(
      (r) => (String(r.pelapor || "Tanpa Nama").trim() || "Tanpa Nama") === nama
    );
    if (docs.length === 0) {
      selLap.innerHTML = '<option value="">-- Tidak ada laporan --</option>';
      return;
    }
    selLap.innerHTML = docs.map((item) => {
      const code = item.model === "B3_1" ? "Model B.3.1" : item.model.startsWith("B") ? "Model " + item.model : item.model;
      const kat = item.category === "sengketa" ? "Sengketa" : "Pelanggaran";
      return `<option value="${escapeHtmlText(item.id)}">${escapeHtmlText(code)} (${kat}) \u2014 ${escapeHtmlText(item.nomor || "-")}</option>`;
    }).join("");
    if (preselectDocId && docs.some((d) => d.id === preselectDocId)) {
      selLap.value = preselectDocId;
    } else {
      selLap.value = docs[0].id;
    }
    window.loadCetakSelectedRecord(selLap.value);
  };
  window.loadCetakSelectedRecord = function(recordId) {
    if (!recordId || typeof appState === "undefined") return;
    const rec = appState.archives.find((r) => r.id === recordId);
    if (!rec) return;
    appState.selectedPrintRecordId = rec.id;
    appState.activePrintCategory = rec.category || "pelanggaran";
    appState.activePrintModel = rec.model || "B1";
    const docSel = document.getElementById("printDocSelector");
    if (docSel) {
      if (!Array.from(docSel.options).some((o) => o.value === rec.id)) {
        const opt = document.createElement("option");
        opt.value = rec.id;
        opt.textContent = `${rec.nomor || rec.model} \u2014 ${rec.pelapor || ""}`;
        docSel.appendChild(opt);
      }
      docSel.value = rec.id;
    }
    const fileLbl = document.getElementById("activePrintFileNameLabel");
    if (fileLbl) {
      const safeNama = String(rec.pelapor || "Dokumen").replace(/[^a-zA-Z0-9_-]+/g, "_");
      fileLbl.textContent = `SENTRA_${rec.model}_${safeNama}.pdf`;
    }
    const canvas = document.getElementById("a4DocumentCanvas");
    if (canvas && rec.data && rec.data.directSheetHTML) {
      canvas.innerHTML = rec.data.directSheetHTML;
    } else if (typeof renderSelectedPrintDocument === "function") {
      renderSelectedPrintDocument();
    }
  };
  (function() {
    if (typeof switchMenu === "function") {
      const _origSwitch = switchMenu;
      switchMenu = function(menu) {
        _origSwitch(menu);
        if (menu === "cetak") {
          setTimeout(function() {
            window.initCetakTwoStepSelector();
          }, 40);
        }
      };
    }
    window.addEventListener("DOMContentLoaded", function() {
      setTimeout(function() {
        window.initCetakTwoStepSelector();
      }, 120);
    });
  })();
  window.addEventListener("message", function(ev) {
    const d = ev && ev.data;
    if (!d || typeof d !== "object") return;
    if (d.type === "SENTRA_EDITOR_CANCEL_EDIT") {
      window.__sentraEditingArchiveId = null;
      return;
    }
    if (d.type === "SENTRA_EDITOR_SAVE" && (d.recordId || window.__sentraEditingArchiveId)) {
      const editId = d.recordId || window.__sentraEditingArchiveId;
      window.__sentraEditingArchiveId = null;
      if (typeof appState !== "undefined" && Array.isArray(appState.archives)) {
        const idxOrig = appState.archives.findIndex((r) => r.id === editId);
        if (idxOrig > 0 && appState.archives[0] && appState.archives[0].id !== editId && String(appState.archives[0].id).startsWith("rec_")) {
          const newest = appState.archives.shift();
          const target = appState.archives.find((r) => r.id === editId);
          if (target) {
            target.nomor = newest.nomor;
            target.pelapor = newest.pelapor;
            target.tanggal = newest.tanggal;
            target.data = newest.data;
            if (typeof renderDashboardData === "function") renderDashboardData();
            if (typeof renderArchiveTables === "function") renderArchiveTables();
            setTimeout(function() {
              if (typeof window.initCetakTwoStepSelector === "function") {
                window.initCetakTwoStepSelector(target.pelapor, target.id);
              }
            }, 80);
            if (typeof showToast === "function") {
              showToast("Perubahan berkas arsip berhasil disimpan.");
            }
          }
        }
      }
    }
  });
  window.syncEvidencePhotosToEditorFrame = function() {
    const fr = document.getElementById("psppEditorFrame");
    if (!fr || !fr.contentWindow) return;
    const cb = document.getElementById("b1_attach_images_pdf");
    const imgs = typeof appState !== "undefined" && Array.isArray(appState.evidenceImages) ? appState.evidenceImages : [];
    const show = cb ? cb.checked || imgs.length > 0 && cb.dataset.userUnchecked !== "1" : imgs.length > 0;
    try {
      fr.contentWindow.postMessage({
        type: "SENTRA_EDITOR_SET_EVIDENCE",
        images: show ? imgs : []
      }, "*");
    } catch (e) {
    }
  };
  (function() {
    if (typeof toggleAttachedImagesOnSheet === "function") {
      const _origToggle = toggleAttachedImagesOnSheet;
      setToggleAttachedImagesOnSheet(function() {
        const cb = document.getElementById("b1_attach_images_pdf");
        if (cb && !cb.checked && appState.evidenceImages.length > 0) {
          cb.dataset.userUnchecked = "1";
        } else if (cb && cb.checked) {
          cb.dataset.userUnchecked = "0";
        }
        _origToggle();
        window.syncEvidencePhotosToEditorFrame();
      });
    }
    if (typeof syncEvidenceImagesToFields === "function") {
      const _origSync = syncEvidenceImagesToFields;
      setSyncEvidenceImagesToFields(function() {
        const cb = document.getElementById("b1_attach_images_pdf");
        if (cb && appState.evidenceImages.length > 0 && cb.dataset.userUnchecked !== "1") {
          cb.checked = true;
        }
        _origSync();
        window.syncEvidencePhotosToEditorFrame();
      });
    }
    const _origResetEd = window.__sentraResetActiveEditor;
    window.__sentraResetActiveEditor = function() {
      if (typeof appState !== "undefined" && Array.isArray(appState.evidenceImages)) {
        appState.evidenceImages = [];
        if (typeof renderEvidenceImageThumbnails === "function") renderEvidenceImageThumbnails();
      }
      const fileIn = document.getElementById("b1_evidence_images_input");
      if (fileIn) fileIn.value = "";
      const cb = document.getElementById("b1_attach_images_pdf");
      if (cb) {
        cb.checked = false;
        cb.dataset.userUnchecked = "0";
      }
      if (typeof _origResetEd === "function") _origResetEd();
      window.syncEvidencePhotosToEditorFrame();
    };
  })();
  window.__sentraLoginBgPhotos = window.__sentraLoginBgPhotos || [];
  window.__sentraActiveLoginBgId = window.__sentraActiveLoginBgId || null;
  window.applyStaticLoginBackground = function(dataUrl) {
    const layer = document.getElementById("loginSlideLayer");
    if (!layer || !dataUrl) return;
    if (window.__sentraLoginBgTimer) {
      clearInterval(window.__sentraLoginBgTimer);
      window.__sentraLoginBgTimer = null;
    }
    layer.innerHTML = `<img src="${dataUrl}" alt="Foto Latar Halaman Login" class="aktif" style="opacity:1;transform:scale(1);transition:none;" />`;
  };
  window.initLoginBgEditorSection = function() {
    const fileInput = document.getElementById("settingLoginBgFiles");
    if (!fileInput) return;
    const card = fileInput.closest(".bg-white");
    if (!card) return;
    const h3 = card.querySelector("h3");
    if (h3) h3.textContent = "4. Foto Latar Halaman Login";
    const descP = card.querySelector("p");
    if (descP) {
      descP.textContent = "Pilih foto latar halaman login (tampil statis tanpa slide otomatis). Anda dapat mengatur zoom, posisi, rotasi, dan pencahayaan foto sebelum ditambahkan.";
    }
    fileInput.removeAttribute("multiple");
    const oldAddBtn = card.querySelector('button[onclick*="handleLoginBackgroundUpload"]');
    if (oldAddBtn) oldAddBtn.style.display = "none";
    if (!document.getElementById("loginBgEditorBox")) {
      let drawEditedPreview2 = function() {
        const canvas = document.getElementById("loginBgEditCanvas");
        if (!canvas || !editState.img) return;
        const ctx = canvas.getContext("2d");
        const cw = canvas.width;
        const ch = canvas.height;
        ctx.save();
        ctx.clearRect(0, 0, cw, ch);
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, cw, ch);
        ctx.filter = `brightness(${editState.bright}%) contrast(${editState.contrast}%)`;
        const rad = editState.rot * Math.PI / 180;
        const swapped = editState.rot % 180 !== 0;
        const iw = swapped ? editState.img.height : editState.img.width;
        const ih = swapped ? editState.img.width : editState.img.height;
        const baseScale = Math.max(cw / iw, ch / ih);
        const scale = baseScale * (editState.zoom / 100);
        const dx = editState.ox / 100 * cw;
        const dy = editState.oy / 100 * ch;
        ctx.translate(cw / 2 + dx, ch / 2 + dy);
        ctx.rotate(rad);
        ctx.drawImage(
          editState.img,
          -(editState.img.width * scale) / 2,
          -(editState.img.height * scale) / 2,
          editState.img.width * scale,
          editState.img.height * scale
        );
        ctx.restore();
      }, syncLabelsAndDraw2 = function() {
        document.getElementById("valBgZoom").textContent = editState.zoom + "%";
        document.getElementById("valBgOffsetX").textContent = editState.ox + "%";
        document.getElementById("valBgOffsetY").textContent = editState.oy + "%";
        document.getElementById("valBgBright").textContent = editState.bright + "%";
        document.getElementById("valBgContrast").textContent = editState.contrast + "%";
        drawEditedPreview2();
      }, resetSliders2 = function() {
        editState.zoom = 100;
        editState.ox = 0;
        editState.oy = 0;
        editState.bright = 100;
        editState.contrast = 100;
        editState.rot = 0;
        document.getElementById("rngBgZoom").value = 100;
        document.getElementById("rngBgOffsetX").value = 0;
        document.getElementById("rngBgOffsetY").value = 0;
        document.getElementById("rngBgBright").value = 100;
        document.getElementById("rngBgContrast").value = 100;
        syncLabelsAndDraw2();
      };
      var drawEditedPreview = drawEditedPreview2, syncLabelsAndDraw = syncLabelsAndDraw2, resetSliders = resetSliders2;
      const editorBox = document.createElement("div");
      editorBox.id = "loginBgEditorBox";
      editorBox.className = "hidden mt-4 p-4 rounded border border-slate-300 bg-slate-50 space-y-4";
      editorBox.innerHTML = `
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                        <div>
                            <div class="text-xs font-bold text-slate-900">Edit Foto Sebelum Ditambahkan</div>
                            <div class="text-[11px] text-slate-500">Atur posisi dan pencahayaan foto. Area gelap bawah menunjukkan perkiraan posisi panel login.</div>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" id="btnLoginBgRotate" class="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold">Putar 90\xB0</button>
                            <button type="button" id="btnLoginBgResetEdit" class="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold">Reset</button>
                            <button type="button" id="btnLoginBgCancelEdit" class="px-2.5 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-600 text-xs font-semibold">Batal</button>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                        <div class="lg:col-span-7">
                            <div class="relative w-full rounded border border-slate-300 overflow-hidden bg-slate-900" style="aspect-ratio: 16 / 9;">
                                <canvas id="loginBgEditCanvas" width="1280" height="720" class="w-full h-full block"></canvas>
                                <!-- Panduan posisi panel login bawah agar pengguna tahu bagian foto yang terlihat -->
                                <div class="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-slate-950/35 border-t border-dashed border-white/50 flex items-end justify-between px-4 pb-2 text-[10px] text-white/80 font-semibold">
                                    <span>Area Panel Sambutan</span>
                                    <span>Area Kartu Login</span>
                                </div>
                            </div>
                        </div>

                        <div class="lg:col-span-5 space-y-3 bg-white p-3.5 rounded border border-slate-200">
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Zoom / Perbesaran</span>
                                    <span id="valBgZoom">100%</span>
                                </div>
                                <input type="range" id="rngBgZoom" min="100" max="220" value="100" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Geser Kiri \u2013 Kanan</span>
                                    <span id="valBgOffsetX">0%</span>
                                </div>
                                <input type="range" id="rngBgOffsetX" min="-50" max="50" value="0" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Geser Atas \u2013 Bawah</span>
                                    <span id="valBgOffsetY">0%</span>
                                </div>
                                <input type="range" id="rngBgOffsetY" min="-50" max="50" value="0" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Kecerahan</span>
                                    <span id="valBgBright">100%</span>
                                </div>
                                <input type="range" id="rngBgBright" min="60" max="140" value="100" class="w-full accent-red-700 cursor-pointer">
                            </div>
                            <div>
                                <div class="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Kontras</span>
                                    <span id="valBgContrast">100%</span>
                                </div>
                                <input type="range" id="rngBgContrast" min="70" max="140" value="100" class="w-full accent-red-700 cursor-pointer">
                            </div>

                            <div class="pt-2 border-t border-slate-200">
                                <button type="button" id="btnLoginBgApplyAdd" class="w-full py-2 px-4 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-xs font-bold transition">
                                    Terapkan &amp; Tambahkan Foto
                                </button>
                            </div>
                        </div>
                    </div>
                `;
      const listEl = document.getElementById("loginBgSettingsList");
      if (listEl && listEl.parentNode) {
        listEl.parentNode.insertBefore(editorBox, listEl);
      } else {
        card.appendChild(editorBox);
      }
      const editState = { img: null, name: "foto-latar.jpg", zoom: 100, ox: 0, oy: 0, bright: 100, contrast: 100, rot: 0 };
      document.getElementById("rngBgZoom").addEventListener("input", function() {
        editState.zoom = Number(this.value);
        syncLabelsAndDraw2();
      });
      document.getElementById("rngBgOffsetX").addEventListener("input", function() {
        editState.ox = Number(this.value);
        syncLabelsAndDraw2();
      });
      document.getElementById("rngBgOffsetY").addEventListener("input", function() {
        editState.oy = Number(this.value);
        syncLabelsAndDraw2();
      });
      document.getElementById("rngBgBright").addEventListener("input", function() {
        editState.bright = Number(this.value);
        syncLabelsAndDraw2();
      });
      document.getElementById("rngBgContrast").addEventListener("input", function() {
        editState.contrast = Number(this.value);
        syncLabelsAndDraw2();
      });
      document.getElementById("btnLoginBgRotate").addEventListener("click", function() {
        editState.rot = (editState.rot + 90) % 360;
        syncLabelsAndDraw2();
      });
      document.getElementById("btnLoginBgResetEdit").addEventListener("click", resetSliders2);
      document.getElementById("btnLoginBgCancelEdit").addEventListener("click", function() {
        editorBox.classList.add("hidden");
        fileInput.value = "";
        editState.img = null;
      });
      document.getElementById("btnLoginBgApplyAdd").addEventListener("click", async function() {
        const canvas = document.getElementById("loginBgEditCanvas");
        if (!canvas || !editState.img) return;
        const btn = this;
        btn.disabled = true;
        btn.textContent = "Menyimpan...";
        try {
          const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
          const fname = (editState.name || "foto-latar.jpg").replace(/.[^.]+$/, "") + ".jpg";
          const file = new File([blob], fname, { type: "image/jpeg" });
          const api = window.sentraApi;
          if (api && typeof api.uploadLoginBackgrounds === "function") {
            await api.uploadLoginBackgrounds([file]);
          } else {
            const dataUrl = canvas.toDataURL("image/jpeg", 0.88);
            const id = "bg_" + Date.now();
            window.__sentraLoginBgPhotos.unshift({ id, name: editState.name, url: dataUrl });
            window.__sentraActiveLoginBgId = id;
            window.applyStaticLoginBackground(dataUrl);
          }
          editorBox.classList.add("hidden");
          fileInput.value = "";
          editState.img = null;
          if (typeof window.renderLoginBackgroundSettings === "function") await window.renderLoginBackgroundSettings();
          if (typeof window.initLoginBackgroundSlideshow === "function") await window.initLoginBackgroundSlideshow();
          if (typeof window.renderStaticLoginBgList === "function") window.renderStaticLoginBgList();
          if (typeof showToast === "function") showToast("Foto latar berhasil ditambahkan ke halaman login.");
        } catch (err) {
          if (typeof showToast === "function") showToast("Gagal menambah foto: " + (err && err.message ? err.message : err));
        } finally {
          btn.disabled = false;
          btn.textContent = "Terapkan & Tambahkan Foto";
        }
      });
      fileInput.addEventListener("change", function(ev) {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        editState.name = file.name || "foto-latar.jpg";
        const reader = new FileReader();
        reader.onload = function(e) {
          const img = new Image();
          img.onload = function() {
            editState.img = img;
            editorBox.classList.remove("hidden");
            resetSliders2();
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
      });
    }
    if (window.__sentraLoginBgPhotos.length === 0) {
      const existingImg = document.querySelector("#loginSlideLayer img");
      if (existingImg && existingImg.src) {
        window.__sentraLoginBgPhotos.push({
          id: "bg_default",
          name: "Foto Latar Bawaan",
          url: existingImg.src
        });
        window.__sentraActiveLoginBgId = "bg_default";
      }
    }
    window.renderStaticLoginBgList();
  };
  window.renderStaticLoginBgList = async function() {
    const listEl = document.getElementById("loginBgSettingsList");
    const countEl = document.getElementById("loginBgCount");
    let photos = window.__sentraLoginBgPhotos || [];
    const api = window.sentraApi;
    if (api && typeof api.listLoginBackgrounds === "function") {
      try {
        const remote = await api.listLoginBackgrounds();
        if (Array.isArray(remote) && remote.length > 0) {
          photos = remote;
          window.__sentraLoginBgPhotos = remote;
        }
      } catch {
      }
    }
    if (countEl) countEl.textContent = photos.length + " foto tersimpan";
    if (!listEl) return;
    if (photos.length === 0) {
      listEl.innerHTML = '<div class="col-span-full text-xs text-slate-400 py-3">Belum ada foto latar. Pilih file foto di atas untuk mengedit dan menambahkannya.</div>';
      return;
    }
    listEl.innerHTML = photos.map(function(p) {
      const aktif = p.id === window.__sentraActiveLoginBgId;
      return `
                    <div class="rounded border ${aktif ? "border-sentra-red ring-1 ring-sentra-red" : "border-slate-200"} bg-white overflow-hidden flex flex-col">
                        <div class="relative bg-slate-900" style="aspect-ratio:16/9;">
                            <img src="${p.url}" alt="${escapeHtmlText(p.name)}" class="w-full h-full object-cover" />
                            ${aktif ? '<span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-sentra-red text-white text-[10px] font-bold">Aktif</span>' : ""}
                        </div>
                        <div class="p-2 flex items-center justify-between gap-1.5">
                            <button type="button" onclick="selectStaticLoginBg('${escapeJsAttr(p.id)}')" class="flex-1 py-1 px-2 rounded ${aktif ? "bg-slate-100 text-slate-600" : "bg-slate-800 hover:bg-slate-900 text-white"} text-[10px] font-semibold">
                                ${aktif ? "Sedang Dipakai" : "Jadikan Latar"}
                            </button>
                            <button type="button" onclick="deleteStaticLoginBg('${escapeJsAttr(p.id)}')" class="py-1 px-2 rounded border border-red-200 hover:bg-red-50 text-red-600 text-[10px] font-semibold" title="Hapus foto">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                    </div>
                `;
    }).join("");
  };
  window.selectStaticLoginBg = async function(id) {
    const found = (window.__sentraLoginBgPhotos || []).find((p) => p.id === id);
    if (!found) return;
    window.__sentraActiveLoginBgId = found.id;
    window.applyStaticLoginBackground(found.url);
    try {
      localStorage.setItem("sentra_active_login_bg", id);
    } catch {
    }
    if (typeof window.renderStaticLoginBgList === "function") await window.renderStaticLoginBgList();
    if (typeof showToast === "function") showToast("Foto latar halaman login diperbarui.");
  };
  window.deleteStaticLoginBg = async function(id) {
    if (!confirm("Hapus foto latar ini?")) return;
    const api = window.sentraApi;
    try {
      if (api && typeof api.deleteLoginBackground === "function") await api.deleteLoginBackground(id);
    } catch (err) {
      console.warn(err);
    }
    window.__sentraLoginBgPhotos = (window.__sentraLoginBgPhotos || []).filter((p) => p.id !== id);
    if (window.__sentraActiveLoginBgId === id) {
      const first = window.__sentraLoginBgPhotos[0];
      window.__sentraActiveLoginBgId = first ? first.id : null;
    }
    if (typeof window.renderLoginBackgroundSettings === "function") await window.renderLoginBackgroundSettings();
    if (typeof window.initLoginBackgroundSlideshow === "function") await window.initLoginBackgroundSlideshow();
    if (typeof window.renderStaticLoginBgList === "function") await window.renderStaticLoginBgList();
    if (typeof showToast === "function") showToast("Foto latar dihapus.");
  };
  (function() {
    if (typeof switchMenu === "function") {
      const _origSwitchBg = switchMenu;
      switchMenu = function(menu) {
        _origSwitchBg(menu);
        if (menu === "pengaturan") {
          setTimeout(function() {
            window.initLoginBgEditorSection();
          }, 40);
        }
      };
    }
    window.addEventListener("DOMContentLoaded", function() {
      setTimeout(function() {
        window.initLoginBgEditorSection();
      }, 150);
    });
  })();
  window.buildSingleRecordF4Html = function(rec) {
    if (!rec) return "";
    if (rec.data && rec.data.directSheetHTML) {
      return `<div class="bulk-doc-block">${rec.data.directSheetHTML}</div>`;
    }
    if (typeof generateOfficialDocumentHTML === "function") {
      return `<div class="bulk-doc-block">${generateOfficialDocumentHTML(rec.model, rec.data || {})}</div>`;
    }
    return `<div class="bulk-doc-block" style="padding:20mm;"><h3>${escapeHtmlText(rec.model || "Dokumen")}</h3><p>Pelapor/Pemohon: ${escapeHtmlText(rec.pelapor || "-")}</p><p>Nomor: ${escapeHtmlText(rec.nomor || "-")}</p></div>`;
  };
  window.downloadBulkDocumentsF4 = function(records, judul) {
    const list = Array.isArray(records) ? records.filter(Boolean) : [];
    if (list.length === 0) {
      if (typeof showToast === "function") showToast("Belum ada dokumen untuk diunduh.");
      return;
    }
    const combinedBody = list.map(function(rec) {
      return window.buildSingleRecordF4Html(rec);
    }).join("\n");
    const printWin = window.open("", "_blank");
    const docHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtmlText(judul || "Semua Dokumen SENTRA (F4)")}</title>
  <style>
    @page { size: 215mm 330mm; margin: 0; }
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
    .bulk-doc-block {
      margin: 0 auto 18px;
      max-width: 215mm;
      background: #ffffff;
      box-shadow: 0 2px 10px rgba(0,0,0,0.14);
      page-break-after: always;
      break-after: page;
    }
    .bulk-doc-block:last-child { page-break-after: auto; break-after: auto; }
    .f4-sheet, .a4-page {
      width: 215mm !important;
      max-width: 215mm !important;
      min-height: 330mm !important;
      height: auto !important;
      margin: 0 auto !important;
      background: #fff !important;
      box-shadow: none !important;
      border: none !important;
    }
    .a4-inner { padding: 15mm 18mm 15mm 20mm !important; }
    .hl { background: transparent !important; color: #000 !important; padding: 0 !important; }
    .no-print, .f4-sheet-badge { display: none !important; }
    @media print {
      body { background: #fff; padding: 0; }
      .bulk-toolbar { display: none !important; }
      .bulk-doc-block { margin: 0; box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="bulk-toolbar">
    <span><strong>${escapeHtmlText(judul || "Unduh Seluruh Arsip")}</strong> \u2014 ${list.length} berkas siap cetak / simpan PDF (F4)</span>
    <button type="button" onclick="window.print()">Cetak / Simpan Semua ke PDF (F4)</button>
  </div>
  ${combinedBody}
  <script>setTimeout(function () { window.print(); }, 350);<\/script>
</body>
</html>`;
    if (printWin) {
      printWin.document.open();
      printWin.document.write(docHtml);
      printWin.document.close();
      if (typeof showToast === "function") {
        showToast(`Menyiapkan ${list.length} dokumen untuk diunduh/dicetak sekaligus (F4).`);
      }
    } else {
      const blob = new Blob([docHtml], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = (judul || "Semua_Dokumen_SENTRA_F4").replace(/[^a-zA-Z0-9_-]+/g, "_") + ".html";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
      if (typeof showToast === "function") {
        showToast(`${list.length} dokumen digabung & diunduh siap cetak F4.`);
      }
    }
  };
  window.initCetakTwoStepSelector = function(preselectName, preselectDocId) {
    const viewCetak = document.getElementById("view-cetak");
    if (!viewCetak) return;
    let card = document.getElementById("cetakTwoStepCard");
    if (!card) {
      card = document.createElement("div");
      card.id = "cetakTwoStepCard";
      card.className = "no-print bg-white p-5 rounded-md border border-slate-300 space-y-4";
      viewCetak.insertBefore(card, viewCetak.firstChild);
    }
    if (!card.dataset.upgradedClean) {
      card.dataset.upgradedClean = "1";
      card.innerHTML = `
                    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                        <div>
                            <h3 class="text-sm font-bold text-slate-900">Cetak &amp; Unduh Laporan (F4)</h3>
                            <p class="text-xs text-slate-500 mt-0.5">Pilih nama pelapor/pemohon lalu pilih laporan, atau langsung unduh semua dokumen sekaligus.</p>
                        </div>
                        <div class="flex flex-wrap items-center gap-2">
                            <button type="button" id="btnCetakUnduhNamaIni" class="px-3.5 py-2 rounded bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-layer-group"></i> Unduh Berkas Pelapor
                            </button>
                            <button type="button" id="btnCetakUnduhSemuaArsip" class="px-3.5 py-2 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-download"></i> Unduh Seluruh Arsip
                            </button>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        <div class="md:col-span-5">
                            <label for="cetakStep1Nama" class="block text-xs font-bold text-slate-700 mb-1">1. Pilih Nama Pelapor / Pemohon</label>
                            <select id="cetakStep1Nama" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                        <div class="md:col-span-5">
                            <label for="cetakStep2Laporan" class="block text-xs font-bold text-slate-700 mb-1">2. Pilih Laporan yang Akan Dicetak</label>
                            <select id="cetakStep2Laporan" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                        <div class="md:col-span-2">
                            <button type="button" id="btnCetakSatuIni" class="w-full py-2 px-3 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-900 text-xs font-bold transition inline-flex items-center justify-center gap-1.5">
                                <i class="fa-solid fa-print"></i> Cetak Dokumen
                            </button>
                        </div>
                    </div>
                `;
      const selNama = card.querySelector("#cetakStep1Nama");
      const selLap = card.querySelector("#cetakStep2Laporan");
      selNama.addEventListener("change", function() {
        window.populateCetakStep2Reports(this.value, null);
      });
      selLap.addEventListener("change", function() {
        window.loadCetakSelectedRecord(this.value);
      });
      card.querySelector("#btnCetakSatuIni").addEventListener("click", function() {
        const id = selLap.value;
        const rec = (appState.archives || []).find((r) => r.id === id);
        if (rec) window.downloadBulkDocumentsF4([rec], `${rec.pelapor || "Dokumen"} - ${rec.model}`);
      });
      card.querySelector("#btnCetakUnduhNamaIni").addEventListener("click", function() {
        const nama = selNama.value;
        const docs = (appState.archives || []).filter(
          (r) => (String(r.pelapor || "Tanpa Nama").trim() || "Tanpa Nama") === nama
        );
        window.downloadBulkDocumentsF4(docs, `Semua Dokumen - ${nama}`);
      });
      card.querySelector("#btnCetakUnduhSemuaArsip").addEventListener("click", function() {
        window.downloadBulkDocumentsF4(appState.archives || [], "Semua Dokumen Arsip SENTRA");
      });
    }
    window.populateCetakStep1Names(preselectName, preselectDocId);
  };
  (function() {
    if (typeof switchMenu === "function") {
      const _origSwBulk = switchMenu;
      switchMenu = function(menu) {
        _origSwBulk(menu);
        if (menu === "arsip") {
          setTimeout(function() {
            window.ensureArchiveBulkDownloadButton();
          }, 40);
        }
      };
    }
    window.addEventListener("DOMContentLoaded", function() {
      setTimeout(function() {
        window.ensureArchiveBulkDownloadButton();
      }, 180);
    });
  })();
  (function() {
    const _origSaveArchive = window.saveDirectWorkspaceSheetToArchive || (typeof saveDirectWorkspaceSheetToArchive === "function" ? saveDirectWorkspaceSheetToArchive : null);
    window.saveDirectWorkspaceSheetToArchive = function(options) {
      const edFrame = document.getElementById("psppEditorFrame");
      const wsGrid = document.getElementById("laporanWorkspaceGrid");
      if (edFrame && wsGrid && wsGrid.classList.contains("pspp-full-mode") && !options?.fromIframe) {
        try {
          edFrame.contentWindow.postMessage({ type: "SENTRA_EDITOR_TRIGGER_SAVE" }, "*");
          return;
        } catch (e) {
        }
      }
      if (typeof _origSaveArchive === "function") {
        return _origSaveArchive(options);
      }
    };
    if (typeof confirmLogout === "function") {
      const _origLogout = confirmLogout;
      confirmLogout = function() {
        window.__sentraEditingArchiveId = null;
        if (typeof window.closeArchivePreview === "function") window.closeArchivePreview();
        _origLogout();
        const activeBg = (window.__sentraLoginBgPhotos || []).find((p) => p.id === window.__sentraActiveLoginBgId);
        if (activeBg && typeof window.applyStaticLoginBackground === "function") {
          window.applyStaticLoginBackground(activeBg.url);
        }
        window.scrollTo({ top: 0, behavior: "instant" });
      };
    }
  })();
  window.__SENTRA_SHARED_F4_CSS__ = '\n/* === GAYA DOKUMEN F4 TERPADU (CETAK LAPORAN, ARSIP LIHAT, & UNDUH MASSAL) === */\n#a4DocumentCanvas .a4-page,\n#archivePreviewSheet .a4-page,\n.bulk-doc-block .a4-page {\n  width: 215mm !important;\n  max-width: 100% !important;\n  min-height: 330mm !important;\n  height: auto !important;\n  background: #ffffff !important;\n  color: #000000 !important;\n  border: 1px solid #cbd5e1;\n  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.14);\n  margin: 0 auto 18px !important;\n  position: relative;\n  box-sizing: border-box !important;\n  overflow-x: hidden !important;\n  font-family: "Bookman Old Style", "URW Bookman", Georgia, "Times New Roman", serif;\n  page-break-after: always;\n  break-after: page;\n}\n#a4DocumentCanvas .a4-page.model-b-page,\n#archivePreviewSheet .a4-page.model-b-page,\n.bulk-doc-block .a4-page.model-b-page {\n  font-family: Arial, Helvetica, sans-serif !important;\n}\n#a4DocumentCanvas .a4-page.landscape,\n#archivePreviewSheet .a4-page.landscape,\n.bulk-doc-block .a4-page.landscape {\n  width: 330mm !important;\n  max-width: 100% !important;\n  min-height: 215mm !important;\n}\n#a4DocumentCanvas .a4-inner,\n#archivePreviewSheet .a4-inner,\n.bulk-doc-block .a4-inner {\n  width: 100% !important;\n  height: auto !important;\n  min-height: 100% !important;\n  padding: 15mm 18mm 15mm 20mm !important;\n  font-size: 11.5pt !important;\n  line-height: 1.38 !important;\n  color: #000000 !important;\n  box-sizing: border-box !important;\n  word-break: break-word;\n  overflow-wrap: anywhere;\n}\n#a4DocumentCanvas .a4-page.landscape .a4-inner,\n#archivePreviewSheet .a4-page.landscape .a4-inner,\n.bulk-doc-block .a4-page.landscape .a4-inner {\n  padding: 12mm 14mm 12mm 14mm !important;\n  font-size: 10pt !important;\n}\n\n/* Kop & judul Model B dan PSPP */\n.b-top-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px; }\n.b-kop-img, .doc-kop img { width: 58mm !important; max-width: 210px !important; min-width: 130px !important; height: auto !important; object-fit: contain !important; display: block !important; }\n.doc-kop { margin-bottom: 10px; }\n.b-model-box { border: 2px solid #000000; padding: 4px 14px; font-weight: 700; font-size: 11pt; white-space: nowrap; flex-shrink: 0; }\n.b-title { text-align: center; font-weight: 700; text-decoration: underline; margin-bottom: 3px; font-size: 12pt; }\n.b-nomor { text-align: center; margin-bottom: 14px; }\n.b-sec-row { display: flex; gap: 10px; margin-top: 8px; margin-bottom: 3px; }\n.b-sec-num { width: 24px; flex-shrink: 0; }\n.b-kv-list { padding-left: 26px; margin-bottom: 5px; }\n.b-kv { display: flex; align-items: flex-start; margin-bottom: 2px; line-height: 1.35; }\n.b-kv-sub { width: 20px; flex-shrink: 0; }\n.b-kv-label { width: 32%; flex-shrink: 0; }\n.b-kv-colon { width: 12px; flex-shrink: 0; }\n.b-kv-val { flex: 1; min-width: 0; word-break: break-word; overflow-wrap: anywhere; }\n.b-uraian-box { min-height: 110px; padding: 4px 0; text-align: justify; line-height: 1.55; white-space: pre-line; word-break: break-word; overflow-wrap: anywhere; }\n.b-materai-box { width: 78px; height: 40px; border: 1.2px solid #000; display: flex; align-items: center; justify-content: center; text-align: center; font-weight: 700; font-size: 9.5pt; margin: 10px auto; line-height: 1.15; }\n.b-ket { margin-top: 14px; font-size: 10.5pt; line-height: 1.35; }\n.b-ket-row { display: flex; gap: 10px; }\n.b-ket-star { width: 24px; flex-shrink: 0; }\n\n/* Komponen PSPP */\n.doc-center { text-align: center; }\n.doc-justify { text-align: justify; }\n.doc-underline { text-decoration: underline; }\n.doc-kv-row { display: flex; align-items: flex-start; margin-bottom: 2px; line-height: 1.35; }\n.doc-kv-label { width: 32%; flex-shrink: 0; }\n.doc-kv-colon { width: 12px; flex-shrink: 0; }\n.doc-kv-val { flex: 1; min-width: 0; word-break: break-word; overflow-wrap: anywhere; }\n.doc-table, .box-table { width: 100%; border-collapse: collapse; table-layout: fixed; margin: 8px 0 10px; font-size: 10pt; line-height: 1.28; }\n.doc-table th, .doc-table td, .box-table th, .box-table td { border: 0.85px solid #000000; padding: 4px 6px; vertical-align: top; word-break: break-word; overflow-wrap: anywhere; }\n.doc-table thead th { background-color: #b6dde8; text-align: center; font-weight: 700; }\n.doc-table td.c { text-align: center; }\n.doc-table td.l { text-align: left; }\n.doc-sig-grid { display: flex !important; justify-content: space-around !important; align-items: flex-start !important; gap: 24px; width: 100%; margin-top: 20px; }\n.doc-sig-box { flex: 1; max-width: 46%; display: flex; flex-direction: column; align-items: center; text-align: center; }\n.doc-sig-box > div { text-align: center; width: 100%; }\n.doc-meterai { width: 72px; height: 42px; border: 1px solid #000; margin: 10px auto; }\n.pspp1-roman-row { display: flex; gap: 12px; margin-bottom: 2px; line-height: 1.4; }\n.pspp1-roman-num { width: 34px; flex-shrink: 0; }\n.hl { background: transparent !important; color: #000000 !important; padding: 0 !important; margin: 0 !important; white-space: pre-line; }\n\n/* Lembaran Lampiran Foto Bukti F4 (maks 2 foto atas-bawah, judul rata tengah) */\n.evidence-f4-page .a4-inner { display: flex !important; flex-direction: column !important; }\n.evidence-sheet-title { font-family: Arial, Helvetica, sans-serif; font-weight: 700; font-size: 11.5pt; text-transform: uppercase; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 1.5px solid #000; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 2px; }\n.evidence-sheet-sub { font-weight: 400; font-size: 9.5pt; text-transform: none; color: #334155; }\n.evidence-stack { display: flex; flex-direction: column; gap: 14px; flex: 1; }\n.evidence-slot { border: 1px solid #1e293b; padding: 8px; display: flex; flex-direction: column; align-items: center; justify-content: space-between; background: #fff; break-inside: avoid; }\n.evidence-img-wrap { width: 100%; height: 122mm; display: flex; align-items: center; justify-content: center; overflow: hidden; }\n.evidence-img-wrap img { width: 100%; height: 100%; object-fit: contain; display: block; }\n.evidence-caption { font-family: Arial, Helvetica, sans-serif; font-size: 10pt; font-weight: 600; color: #000; text-align: center; margin-top: 6px; }\n';
  window.__sentraCetakCategory = window.__sentraCetakCategory || "pelanggaran";
  window.downloadBulkDocumentsF4 = function(records, judul) {
    const list = Array.isArray(records) ? records.filter(Boolean) : [];
    if (list.length === 0) {
      if (typeof showToast === "function") showToast("Belum ada dokumen pada pilihan ini.");
      return;
    }
    const combinedBody = list.map(function(rec) {
      return window.buildSingleRecordF4Html(rec);
    }).join("\n");
    const printWin = window.open("", "_blank");
    const docHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtmlText(judul || "Dokumen SENTRA (F4)")}</title>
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
    <span><strong>${escapeHtmlText(judul || "Dokumen SENTRA")}</strong> \u2014 ${list.length} berkas (Format Kertas F4)</span>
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
      const blob = new Blob([docHtml], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = (judul || "Dokumen_SENTRA_F4").replace(/[^a-zA-Z0-9_-]+/g, "_") + ".html";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
    }
  };
  window.setCetakCategoryTab = function(cat, preselectName, preselectDocId) {
    window.__sentraCetakCategory = cat === "sengketa" ? "sengketa" : "pelanggaran";
    appState.activePrintCategory = window.__sentraCetakCategory;
    const btnP = document.getElementById("cetakTabPelanggaran");
    const btnS = document.getElementById("cetakTabSengketa");
    if (btnP && btnS) {
      if (window.__sentraCetakCategory === "pelanggaran") {
        btnP.className = "p-3 rounded border-2 border-sentra-red bg-red-50/50 text-left transition flex items-center justify-between";
        btnS.className = "p-3 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between";
      } else {
        btnS.className = "p-3 rounded border-2 border-sentra-gold bg-amber-50/50 text-left transition flex items-center justify-between";
        btnP.className = "p-3 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between";
      }
    }
    window.populateCetakStep1Names(preselectName, preselectDocId);
  };
  window.populateCetakStep1Names = function(preselectName, preselectDocId) {
    const selNama = document.getElementById("cetakStep1Nama");
    if (!selNama || typeof appState === "undefined" || !Array.isArray(appState.archives)) return;
    const cat = window.__sentraCetakCategory || "pelanggaran";
    const inCat = appState.archives.filter((r) => r.category === cat);
    const prevNama = preselectName || selNama.value || "";
    const nameMap = /* @__PURE__ */ new Map();
    inCat.forEach((r) => {
      const nm = String(r.pelapor || "Tanpa Nama").trim() || "Tanpa Nama";
      nameMap.set(nm, (nameMap.get(nm) || 0) + 1);
    });
    const names = Array.from(nameMap.entries()).sort((a, b) => a[0].localeCompare(b[0], "id"));
    if (names.length === 0) {
      selNama.innerHTML = '<option value="">-- Belum ada berkas pada kategori ini --</option>';
      window.populateCetakStep2Reports("", null);
      const canvas = document.getElementById("a4DocumentCanvas");
      if (canvas) {
        canvas.innerHTML = '<div class="bg-white border border-slate-300 rounded p-8 text-center text-sm text-slate-500 max-w-xl w-full">Belum ada dokumen tersimpan pada kategori ini.</div>';
      }
      return;
    }
    selNama.innerHTML = names.map(
      ([nm, cnt]) => `<option value="${escapeHtmlText(nm)}">${escapeHtmlText(nm)} (${cnt} laporan)</option>`
    ).join("");
    if (prevNama && nameMap.has(prevNama)) {
      selNama.value = prevNama;
    } else {
      selNama.value = names[0][0];
    }
    window.populateCetakStep2Reports(selNama.value, preselectDocId);
  };
  window.populateCetakStep2Reports = function(nama, preselectDocId) {
    const selLap = document.getElementById("cetakStep2Laporan");
    if (!selLap || typeof appState === "undefined" || !Array.isArray(appState.archives)) return;
    const cat = window.__sentraCetakCategory || "pelanggaran";
    const docs = appState.archives.filter(
      (r) => r.category === cat && (String(r.pelapor || "Tanpa Nama").trim() || "Tanpa Nama") === nama
    );
    if (docs.length === 0) {
      selLap.innerHTML = '<option value="">-- Tidak ada laporan --</option>';
      return;
    }
    selLap.innerHTML = docs.map((item) => {
      const code = item.model === "B3_1" ? "Model B.3.1" : item.model.startsWith("B") ? "Model " + item.model : item.model;
      return `<option value="${escapeHtmlText(item.id)}">${escapeHtmlText(code)} \u2014 ${escapeHtmlText(item.nomor || "-")}</option>`;
    }).join("");
    if (preselectDocId && docs.some((d) => d.id === preselectDocId)) {
      selLap.value = preselectDocId;
    } else {
      selLap.value = docs[0].id;
    }
    window.loadCetakSelectedRecord(selLap.value);
  };
  window.initCetakTwoStepSelector = function(preselectName, preselectDocId) {
    const viewCetak = document.getElementById("view-cetak");
    if (!viewCetak) return;
    if (preselectDocId && typeof appState !== "undefined" && Array.isArray(appState.archives)) {
      const found = appState.archives.find((r) => r.id === preselectDocId);
      if (found && found.category) window.__sentraCetakCategory = found.category;
    }
    let card = document.getElementById("cetakTwoStepCard");
    if (!card) {
      card = document.createElement("div");
      card.id = "cetakTwoStepCard";
      card.className = "no-print bg-white p-5 rounded-md border border-slate-300 space-y-4";
      viewCetak.insertBefore(card, viewCetak.firstChild);
    }
    if (!card.dataset.upgradedWithCategory) {
      card.dataset.upgradedWithCategory = "1";
      card.innerHTML = `
                    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                        <div>
                            <h3 class="text-sm font-bold text-slate-900">Cetak &amp; Unduh Laporan (Format F4)</h3>
                            <p class="text-xs text-slate-500 mt-0.5">Pilih kategori layanan, tentukan nama pelapor/pemohon, lalu pilih laporan yang akan dicetak.</p>
                        </div>
                        <div class="flex flex-wrap items-center gap-2">
                            <button type="button" id="btnCetakUnduhNamaIni" class="px-3.5 py-2 rounded bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-layer-group"></i> Unduh Berkas Pelapor
                            </button>
                            <button type="button" id="btnCetakUnduhSemuaArsip" class="px-3.5 py-2 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-download"></i> Unduh per Kategori
                            </button>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <button type="button" id="cetakTabPelanggaran" class="p-3 rounded border-2 border-sentra-red bg-red-50/50 text-left transition flex items-center justify-between">
                            <div>
                                <div class="text-xs font-bold text-slate-900">1. Penanganan Pelanggaran</div>
                                <div class="text-[11px] text-slate-600 mt-0.5">Formulir Model B.1, B.3, B.3.1, B.4</div>
                            </div>
                            <i class="fa-solid fa-file-lines text-sentra-red text-sm"></i>
                        </button>
                        <button type="button" id="cetakTabSengketa" class="p-3 rounded border border-slate-300 hover:border-slate-400 bg-white text-left transition flex items-center justify-between">
                            <div>
                                <div class="text-xs font-bold text-slate-900">2. Penyelesaian Sengketa</div>
                                <div class="text-[11px] text-slate-600 mt-0.5">Formulir PSPP 1\u20137 &amp; 10\u201327</div>
                            </div>
                            <i class="fa-solid fa-scale-balanced text-amber-700 text-sm"></i>
                        </button>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        <div class="md:col-span-5">
                            <label for="cetakStep1Nama" class="block text-xs font-bold text-slate-700 mb-1">1. Pilih Nama Pelapor / Pemohon</label>
                            <select id="cetakStep1Nama" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                        <div class="md:col-span-5">
                            <label for="cetakStep2Laporan" class="block text-xs font-bold text-slate-700 mb-1">2. Pilih Laporan yang Akan Dicetak</label>
                            <select id="cetakStep2Laporan" class="w-full px-3 py-2 text-xs font-semibold rounded border border-slate-300 bg-white outline-none focus:border-sentra-red"></select>
                        </div>
                        <div class="md:col-span-2">
                            <button type="button" id="btnCetakSatuIni" class="w-full py-2 px-3 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-900 text-xs font-bold transition inline-flex items-center justify-center gap-1.5">
                                <i class="fa-solid fa-print"></i> Cetak Dokumen
                            </button>
                        </div>
                    </div>
                `;
      card.querySelector("#cetakTabPelanggaran").addEventListener("click", function() {
        window.setCetakCategoryTab("pelanggaran");
      });
      card.querySelector("#cetakTabSengketa").addEventListener("click", function() {
        window.setCetakCategoryTab("sengketa");
      });
      const selNama = card.querySelector("#cetakStep1Nama");
      const selLap = card.querySelector("#cetakStep2Laporan");
      selNama.addEventListener("change", function() {
        window.populateCetakStep2Reports(this.value, null);
      });
      selLap.addEventListener("change", function() {
        window.loadCetakSelectedRecord(this.value);
      });
      card.querySelector("#btnCetakSatuIni").addEventListener("click", function() {
        const id = selLap.value;
        const rec = (appState.archives || []).find((r) => r.id === id);
        if (rec) window.downloadBulkDocumentsF4([rec], `${rec.pelapor || "Dokumen"} - ${rec.model}`);
      });
      card.querySelector("#btnCetakUnduhNamaIni").addEventListener("click", function() {
        const cat = window.__sentraCetakCategory || "pelanggaran";
        const nama = selNama.value;
        const docs = (appState.archives || []).filter(
          (r) => r.category === cat && (String(r.pelapor || "Tanpa Nama").trim() || "Tanpa Nama") === nama
        );
        window.downloadBulkDocumentsF4(docs, `Berkas_${nama}`);
      });
      card.querySelector("#btnCetakUnduhSemuaArsip").addEventListener("click", function() {
        const cat = window.__sentraCetakCategory || "pelanggaran";
        const docs = (appState.archives || []).filter((r) => r.category === cat);
        const lbl = cat === "sengketa" ? "Penyelesaian_Sengketa" : "Penanganan_Pelanggaran";
        window.downloadBulkDocumentsF4(docs, `Dokumen_${lbl}`);
      });
    }
    window.setCetakCategoryTab(window.__sentraCetakCategory || "pelanggaran", preselectName, preselectDocId);
  };
  window.addEventListener("message", function(ev) {
    const d = ev && ev.data;
    if (d && d.type === "SENTRA_EDITOR_MANUAL_RESET") {
      ["wadah_nomor", "wadah_pelapor", "wadah_tanggal"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.value = "";
      });
      if (typeof appState !== "undefined" && Array.isArray(appState.evidenceImages)) {
        appState.evidenceImages = [];
        if (typeof renderEvidenceImageThumbnails === "function") renderEvidenceImageThumbnails();
      }
      const fileIn = document.getElementById("b1_evidence_images_input");
      if (fileIn) fileIn.value = "";
      if (typeof showToast === "function") showToast("Formulir berhasil direset.");
    }
  });

  // src/lib/core/forms-docx-upload.js
  var forms_docx_upload_exports = {};
  __export(forms_docx_upload_exports, {
    extractDocxMarginsFromBuffer: () => extractDocxMarginsFromBuffer,
    handleDirectDocxLoadInWorkspace: () => handleDirectDocxLoadInWorkspace,
    handleReplaceSelectedFormFile: () => handleReplaceSelectedFormFile,
    openSelectedFormFromSettings: () => openSelectedFormFromSettings,
    parseUploadedFormFile: () => parseUploadedFormFile,
    restoreDefaultFormTemplate: () => restoreDefaultFormTemplate,
    submitNewUploadedFormFile: () => submitNewUploadedFormFile,
    toggleAddFormBox: () => toggleAddFormBox
  });
  async function extractDocxMarginsFromBuffer(arrayBuffer) {
    const defaultMargins = { top: "18mm", right: "20mm", bottom: "18mm", left: "22mm" };
    if (typeof JSZip === "undefined") return defaultMargins;
    try {
      const zip = await JSZip.loadAsync(arrayBuffer);
      const docXmlFile = zip.file("word/document.xml");
      if (!docXmlFile) return defaultMargins;
      const xmlText = await docXmlFile.async("string");
      const pgMarMatch = xmlText.match(/<w:pgMar[^>]*>/i);
      if (!pgMarMatch) return defaultMargins;
      const tag = pgMarMatch[0];
      const twipsToMm = (twips) => {
        const val = parseInt(twips, 10);
        if (isNaN(val) || val <= 0) return null;
        return (val * 25.4 / 1440).toFixed(1) + "mm";
      };
      const topMatch = tag.match(/w:top="(\d+)"/i);
      const rightMatch = tag.match(/w:right="(\d+)"/i);
      const bottomMatch = tag.match(/w:bottom="(\d+)"/i);
      const leftMatch = tag.match(/w:left="(\d+)"/i);
      return {
        top: topMatch && twipsToMm(topMatch[1]) || defaultMargins.top,
        right: rightMatch && twipsToMm(rightMatch[1]) || defaultMargins.right,
        bottom: bottomMatch && twipsToMm(bottomMatch[1]) || defaultMargins.bottom,
        left: leftMatch && twipsToMm(leftMatch[1]) || defaultMargins.left
      };
    } catch (e) {
      return defaultMargins;
    }
  }
  async function parseUploadedFormFile(file, callback) {
    const ext = file.name.split(".").pop().toLowerCase();
    if (ext === "docx") {
      const reader = new FileReader();
      reader.onload = async function(e) {
        const arrayBuffer = e.target.result;
        const extractedMargins = await extractDocxMarginsFromBuffer(arrayBuffer);
        if (typeof docx !== "undefined" && docx.renderAsync) {
          const tempContainer = document.createElement("div");
          try {
            await docx.renderAsync(arrayBuffer, tempContainer, null, {
              className: "docx",
              inWrapper: false,
              ignoreWidth: false,
              ignoreHeight: false,
              ignoreFonts: false,
              breakPages: true,
              useBase64URL: true
            });
            callback(tempContainer.innerHTML, extractedMargins, true);
            return;
          } catch (err) {
            console.warn("Fallback ke mammoth:", err);
          }
        }
        if (typeof mammoth !== "undefined") {
          mammoth.convertToHtml({ arrayBuffer }).then(function(result) {
            callback(result.value || `<p>${file.name}</p>`, extractedMargins, false);
          }).catch(function() {
            callback(`<p><strong>${file.name}</strong></p>`, extractedMargins, false);
          });
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      const defaultMargins = { top: "18mm", right: "20mm", bottom: "18mm", left: "22mm" };
      const reader = new FileReader();
      reader.onload = function(e) {
        callback(`<div style="white-space:pre-wrap;">${e.target.result}</div>`, defaultMargins, false);
      };
      reader.readAsText(file);
    }
  }
  function handleReplaceSelectedFormFile(event) {
    const file = event.target.files[0];
    const selectedCode = document.getElementById("settingsFormSelectDropdown")?.value;
    if (!file || !selectedCode) return;
    parseUploadedFormFile(file, function(extractedHtml, extractedMargins, isExactDocx) {
      if (selectedCode.startsWith("UPLOAD_")) {
        const custom = appState.customTemplates.find((t) => t.code === selectedCode);
        if (custom) {
          custom.fileName = file.name;
          custom.htmlContent = extractedHtml;
          custom.margins = extractedMargins;
          custom.isExactDocx = isExactDocx;
        }
      } else {
        appState.replacedForms[selectedCode] = {
          fileName: file.name,
          htmlContent: extractedHtml,
          margins: extractedMargins,
          isExactDocx
        };
      }
      event.target.value = "";
      window.populateSettingsFormDropdown();
      window.populateDashboardQuickSelects();
      if (appState.activeFormModel === selectedCode) {
        window.loadSheetIntoDirectWorkspace(selectedCode);
      }
      showToast(`File "${file.name}" berhasil dipasang 100% sesuai template asli!`);
    });
  }
  function handleDirectDocxLoadInWorkspace(event) {
    const file = event.target.files[0];
    if (!file) return;
    const currentModel = appState.activeFormModel;
    parseUploadedFormFile(file, function(extractedHtml, extractedMargins, isExactDocx) {
      appState.replacedForms[currentModel] = {
        fileName: file.name,
        htmlContent: extractedHtml,
        margins: extractedMargins,
        isExactDocx
      };
      event.target.value = "";
      window.loadSheetIntoDirectWorkspace(currentModel);
      window.populateSettingsFormDropdown();
      showToast(`File "${file.name}" dimuat langsung ke wadah F4 (100% sesuai file asli)!`);
    });
  }
  function restoreDefaultFormTemplate() {
    const selectedCode = document.getElementById("settingsFormSelectDropdown")?.value;
    if (!selectedCode) return;
    delete appState.replacedForms[selectedCode];
    window.populateSettingsFormDropdown();
    if (appState.activeFormModel === selectedCode) {
      window.loadSheetIntoDirectWorkspace(selectedCode);
    }
    showToast("Formulir dikembalikan ke format bawaan Bawaslu.");
  }
  function toggleAddFormBox() {
    const box = document.getElementById("addFormInlineBox");
    if (box) box.classList.toggle("hidden");
  }
  function submitNewUploadedFormFile() {
    const nameInput = document.getElementById("newUploadedFormName");
    const fileInput = document.getElementById("newUploadedFormFile");
    if (!nameInput || !fileInput) return;
    const label = nameInput.value.trim();
    const file = fileInput.files[0];
    if (!label || !file) {
      showToast("Masukkan nama formulir dan pilih file terlebih dahulu.");
      return;
    }
    parseUploadedFormFile(file, function(extractedHtml, extractedMargins, isExactDocx) {
      const newCode = "UPLOAD_" + Date.now();
      appState.customTemplates.push({
        code: newCode,
        category: appState.settingsActiveCategory,
        label,
        fileName: file.name,
        htmlContent: extractedHtml,
        margins: extractedMargins,
        isExactDocx
      });
      nameInput.value = "";
      fileInput.value = "";
      {
        const kotakTambah = document.getElementById("addFormInlineBox");
        if (kotakTambah) kotakTambah.classList.add("hidden");
      }
      window.populateSettingsFormDropdown();
      {
        const selBaru = document.getElementById("settingsFormSelectDropdown");
        if (selBaru) selBaru.value = newCode;
      }
      window.handleSettingsFormSelectionChange();
      window.populateDashboardQuickSelects();
      showToast(`Formulir baru "${label}" berhasil ditambahkan ke wadah!`);
    });
  }
  function openSelectedFormFromSettings() {
    const code = document.getElementById("settingsFormSelectDropdown")?.value;
    if (!code) return;
    window.openLaporanCategory(appState.settingsActiveCategory);
    window.openSpecificForm(code);
  }

  // src/lib/core/archive-preview.js
  var archive_preview_exports = {};
  __export(archive_preview_exports, {
    closeArchivePreview: () => closeArchivePreview,
    continueFormFromPreview: () => continueFormFromPreview,
    downloadFromPreview: () => downloadFromPreview,
    editArchiveRecord: () => editArchiveRecord,
    ensureArchivePreviewModal: () => ensureArchivePreviewModal,
    openArchivePerson: () => openArchivePerson,
    openArchivePreview: () => openArchivePreview,
    printFromPreview: () => printFromPreview,
    renderArchivePreview: () => renderArchivePreview,
    switchArchivePreview: () => switchArchivePreview
  });
  function openArchivePreviewLama(recordId) {
    const rec = appState.archives.find((r) => r.id === recordId);
    if (!rec) {
      showToast("Berkas tidak ditemukan.");
      return;
    }
    appState.previewRecordId = recordId;
    const modal = document.getElementById("archivePreviewModal");
    if (modal) modal.classList.remove("hidden");
    renderArchivePreview();
  }
  function renderArchivePreview() {
    const rec = appState.archives.find((r) => r.id === appState.previewRecordId);
    const sheet = document.getElementById("archivePreviewSheet");
    if (!rec || !sheet) return;
    const title = document.getElementById("archivePreviewTitle");
    const meta = document.getElementById("archivePreviewMeta");
    if (title) title.textContent = rec.pelapor && rec.pelapor !== "-" ? rec.pelapor : "Tanpa Nama Pelapor";
    if (meta) {
      meta.textContent = `${getModelShortLabel(rec.model)} \u2022 ${rec.nomor || "-"} \u2022 ${rec.tanggal || "-"}`;
    }
    const tabs = document.getElementById("archivePreviewTabs");
    if (tabs) {
      const group = getPersonGroupByKey(rec.category, getPersonKey(rec));
      if (group && group.items.length > 1) {
        tabs.classList.remove("hidden");
        tabs.innerHTML = `
                        <span class="text-[11px] text-slate-500 mr-1">Formulir:</span>
                        ${group.items.map((item) => {
          const active = item.id === rec.id;
          return `<button type="button" onclick="switchArchivePreview('${escapeJsAttr(item.id)}')" title="${window.escapeHtmlText(item.nomor)}"
                                class="px-2.5 py-1 rounded border text-[11px] font-semibold transition ${active ? "bg-sentra-red text-white border-sentra-red" : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}">
                                ${window.escapeHtmlText(getModelShortLabel(item.model))}
                            </button>`;
        }).join(" ")}
                    `;
      } else {
        tabs.classList.add("hidden");
        tabs.innerHTML = "";
      }
    }
    const html = bersihkanKataSimulasi(rec.data && rec.data.directSheetHTML ? rec.data.directSheetHTML : generateOfficialDocumentHTML(rec.model, rec.data || {}));
    sheet.innerHTML = terapkanStempelPadaHTML(html);
    aktifkanLembarEditable(sheet);
  }
  function switchArchivePreview(recordId) {
    appState.previewRecordId = recordId;
    renderArchivePreview();
  }
  function printFromPreview() {
    const rec = appState.archives.find((r) => r.id === appState.previewRecordId);
    if (!rec) return;
    closeArchivePreview();
    window.openPrintForRecord(rec.id, rec.model, rec.category);
  }
  function downloadFromPreview() {
    const rec = appState.archives.find((r) => r.id === appState.previewRecordId);
    if (!rec) return;
    window.downloadArchiveRecordAsPDF(rec.id);
  }
  function continueFormFromPreview() {
    const rec = appState.archives.find((r) => r.id === appState.previewRecordId);
    if (!rec) return;
    const personKey = getPersonKey(rec);
    const category = rec.category;
    closeArchivePreview();
    openLaporanForPerson(category, personKey);
  }
  function openArchivePerson(category, personKey) {
    const searchInput = document.getElementById("archiveSearchInput");
    if (searchInput) searchInput.value = "";
    openArchiveTab(category || "pelanggaran");
    const group = getPersonGroupByKey(category || "pelanggaran", personKey);
    if (group) {
      openArchivePreviewLama(group.latest.id);
      return;
    }
    const rows = document.querySelectorAll("#archiveTableBody tr[data-person-key]");
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].getAttribute("data-person-key") === personKey) {
        if (rows[i].scrollIntoView) rows[i].scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      }
    }
  }
  function ensureArchivePreviewModal() {
    let modal = document.getElementById("archivePreviewModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "archivePreviewModal";
    modal.className = "hidden fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4";
    modal.innerHTML = `
                <div class="bg-white rounded-md shadow-xl border border-slate-300 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden">
                    <div class="px-5 py-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
                        <div class="min-w-0">
                            <h3 id="archivePreviewTitle" class="text-sm font-bold truncate">Pratinjau Dokumen Arsip</h3>
                            <p id="archivePreviewMeta" class="text-[11px] text-slate-300 truncate"></p>
                        </div>
                        <div class="flex flex-wrap items-center gap-2">
                            <button type="button" id="btnArchivePreviewEdit" class="px-3 py-1.5 rounded bg-white text-slate-900 hover:bg-slate-100 text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-pen-to-square"></i> Edit Formulir
                            </button>
                            <button type="button" id="btnArchivePreviewPrint" class="px-3 py-1.5 rounded bg-sentra-red hover:bg-sentra-redDark text-white text-xs font-semibold transition inline-flex items-center gap-1.5">
                                <i class="fa-solid fa-print"></i> Buka Cetak
                            </button>
                            <button type="button" onclick="closeArchivePreview()" class="px-3 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold transition">
                                Tutup
                            </button>
                        </div>
                    </div>
                    <div id="archivePreviewTabs" class="px-5 py-2 bg-slate-100 border-b border-slate-200 flex flex-wrap gap-1.5 empty:hidden shrink-0"></div>
                    <div class="flex-1 overflow-auto bg-slate-200 p-5 flex justify-center">
                        <div id="archivePreviewSheet" class="archive-preview-sheet w-full max-w-[820px] flex flex-col items-center gap-4"></div>
                    </div>
                </div>
            `;
    modal.addEventListener("click", function(e) {
      if (e.target === modal) closeArchivePreview();
    });
    document.body.appendChild(modal);
    return modal;
  }
  function openArchivePreview(recordId) {
    const rec = typeof appState !== "undefined" && Array.isArray(appState.archives) ? appState.archives.find((r) => r.id === recordId) : null;
    if (!rec) {
      if (typeof showToast === "function") showToast("Berkas tidak ditemukan.");
      return;
    }
    appState.previewRecordId = recordId;
    const modal = ensureArchivePreviewModal();
    modal.classList.remove("hidden");
    const title = document.getElementById("archivePreviewTitle");
    const meta = document.getElementById("archivePreviewMeta");
    const sheet = document.getElementById("archivePreviewSheet");
    const btnEdit = document.getElementById("btnArchivePreviewEdit");
    const btnPrint = document.getElementById("btnArchivePreviewPrint");
    if (title) title.textContent = rec.pelapor && rec.pelapor !== "-" ? rec.pelapor : "Dokumen Arsip";
    if (meta) {
      const shortCode = typeof getModelShortLabel === "function" ? getModelShortLabel(rec.model) : rec.model;
      meta.textContent = `${shortCode} \u2022 ${rec.nomor || "-"} \u2022 ${rec.tanggal || "-"}`;
    }
    if (btnEdit) {
      btnEdit.onclick = function() {
        closeArchivePreview();
        editArchiveRecord(rec.id);
      };
    }
    if (btnPrint) {
      btnPrint.onclick = function() {
        closeArchivePreview();
        if (typeof window.switchMenu === "function") window.switchMenu("cetak");
        setTimeout(function() {
          if (typeof window.initCetakTwoStepSelector === "function") {
            window.initCetakTwoStepSelector(rec.pelapor, rec.id);
          }
        }, 50);
      };
    }
    if (sheet) {
      if (rec.data && rec.data.directSheetHTML) {
        sheet.innerHTML = `<div class="bg-white shadow border border-slate-300 p-6 w-full text-black" style="font-family: Arial, Helvetica, sans-serif; line-height: 1.45;">${rec.data.directSheetHTML}</div>`;
      } else if (typeof generateOfficialDocumentHTML === "function") {
        sheet.innerHTML = generateOfficialDocumentHTML(rec.model, rec.data || {});
      } else {
        sheet.innerHTML = '<div class="bg-white p-6 rounded border border-slate-300 text-sm text-slate-600">Pratinjau isi dokumen belum tersedia.</div>';
      }
    }
  }
  function closeArchivePreview() {
    const modal = document.getElementById("archivePreviewModal");
    if (modal) modal.classList.add("hidden");
    const sheet = document.getElementById("archivePreviewSheet");
    if (sheet) sheet.innerHTML = "";
  }
  function editArchiveRecord(recordId) {
    const rec = typeof appState !== "undefined" && Array.isArray(appState.archives) ? appState.archives.find((r) => r.id === recordId) : null;
    if (!rec) {
      if (typeof showToast === "function") showToast("Berkas tidak ditemukan.");
      return;
    }
    window.__sentraEditingArchiveId = rec.id;
    const code = String(rec.model || "B1").trim().toUpperCase();
    const isPel = code === "B1" || code === "B3" || code === "B3_1" || code === "B4";
    if (typeof window.switchMenu === "function") window.switchMenu("laporan");
    if (typeof openLaporanCategory === "function") openLaporanCategory(isPel ? "pelanggaran" : "sengketa");
    if (typeof openSpecificForm === "function") openSpecificForm(code);
    const sel = document.getElementById("modelBSelectDropdown");
    if (sel) sel.value = code;
    const nomorEl = document.getElementById("wadah_nomor");
    const pelaporEl = document.getElementById("wadah_pelapor");
    const tglEl = document.getElementById("wadah_tanggal");
    if (nomorEl) nomorEl.value = rec.nomor || "";
    if (pelaporEl) pelaporEl.value = rec.pelapor || "";
    if (tglEl) tglEl.value = rec.tanggal || "";
    const loadData = Object.assign({}, rec.data || {});
    if (!loadData.nomor && rec.nomor) loadData.nomor = rec.nomor;
    if (!loadData.pelapor_nama && rec.pelapor) loadData.pelapor_nama = rec.pelapor;
    if (!loadData.nama && rec.pelapor) loadData.nama = rec.pelapor;
    if (!loadData.p1_nama && rec.pelapor) loadData.p1_nama = rec.pelapor;
    if (!loadData.hari_tgl_lapor && rec.tanggal) loadData.hari_tgl_lapor = rec.tanggal;
    if (!loadData.hari_tgl && rec.tanggal) loadData.hari_tgl = rec.tanggal;
    const sendLoad = function() {
      const fr = document.getElementById("psppEditorFrame");
      if (fr && fr.contentWindow) {
        try {
          fr.contentWindow.postMessage({
            type: "SENTRA_EDITOR_LOAD_RECORD",
            recordId: rec.id,
            form: code.toLowerCase(),
            label: (rec.pelapor || "-") + " (" + code + ")",
            data: loadData
          }, "*");
        } catch (e) {
        }
      }
    };
    setTimeout(sendLoad, 120);
    setTimeout(sendLoad, 450);
    if (typeof showToast === "function") {
      showToast("Membuka berkas " + (rec.pelapor || code) + " untuk diedit.");
    }
  }

  // src/lib/core/index.js
  var RESERVED_WINDOW_KEYS = /* @__PURE__ */ new Set([
    "window",
    "document",
    "globalThis",
    "self",
    "top",
    "parent",
    "frames",
    "location",
    "history",
    "navigator",
    "screen",
    "name",
    "status",
    "length",
    "closed",
    "opener",
    "event",
    "external"
  ]);
  var LEGACY_WINDOW_ASSIGNMENTS = /* @__PURE__ */ new Set([
    "__SENTRA_SHARED_F4_CSS__",
    "__hapusBarisPrintBound",
    "__sentraActiveLoginBgId",
    "__sentraCetakCategory",
    "__sentraEditingArchiveId",
    "__sentraLastEditorSnapshot",
    "__sentraLoginBgPhotos",
    "__sentraLoginBgTimer",
    "__sentraOriginalOnload",
    "__sentraResetActiveEditor",
    "appState",
    "applyStaticLoginBackground",
    "buildSingleRecordF4Html",
    "deleteStaticLoginBg",
    "downloadBulkDocumentsF4",
    "initCetakTwoStepSelector",
    "initLoginBgEditorSection",
    "loadCetakSelectedRecord",
    "populateCetakStep1Names",
    "populateCetakStep2Reports",
    "renderStaticLoginBgList",
    "saveDirectWorkspaceSheetToArchive",
    "selectStaticLoginBg",
    "setCetakCategoryTab",
    "syncEvidencePhotosToEditorFrame"
  ]);
  var INTERNAL_EXPORTS = /* @__PURE__ */ new Set([
    "setUnduhanMassalAktif",
    "setToggleAttachedImagesOnSheet",
    "setSyncEvidenceImagesToFields"
  ]);
  var globals = {
    ...state_exports,
    ...pspp_data_exports,
    ...dom_input_exports,
    ...dst_behaviors_exports,
    ...table_behaviors_exports,
    ...evidence_stamp_exports,
    ...forms_model_b_exports,
    ...forms_docx_upload_exports,
    ...pspp_render_exports,
    ...pspp_host_exports,
    ...sheet_workspace_exports,
    ...forms_input_exports,
    ...forms_table_editor_exports,
    ...pspp_labels_exports,
    ...forms_flow_exports,
    ...archive_exports,
    ...archive_preview_exports,
    ...archive_file_picker_exports,
    ...dashboard_exports,
    ...legacy_monolith_exports,
    esc,
    v,
    showToast
  };
  for (const [name, value] of Object.entries(globals)) {
    if (!name || name === "default" || RESERVED_WINDOW_KEYS.has(name) || LEGACY_WINDOW_ASSIGNMENTS.has(name) || INTERNAL_EXPORTS.has(name)) {
      continue;
    }
    window[name] = value;
  }
})();
