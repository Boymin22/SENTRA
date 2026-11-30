/**
 * Deklarasi tipe untuk fungsi global milik kode aplikasi lama
 * (public/sentra/app-core.js). Fungsi-fungsi ini sengaja tetap global
 * karena dipanggil langsung dari atribut `onclick` di markup.
 *
 * Catatan: file ini TIDAK memakai `export {}` supaya tetap berupa
 * script global (bukan modul), sehingga `interface Window` di bawah
 * otomatis di-merge ke tipe global Window.
 */

interface SentraAppState {
  colorTheme?: string;
  currentMenu?: string;
  activeLaporanCategory?: string;
  activeFormModel?: string;
  activePrintCategory?: string;
  activePrintModel?: string;
  activeArchiveTab?: string;
  archiveSubFilter?: string;
  settingsActiveCategory?: string;
  selectedPrintRecordId?: string | null;
  stampMode?: string;
  customStampDataUrl?: string | null;
  evidenceImages?: Array<{ name: string; dataUrl: string }>;
  evidenceVideoDriveLink?: string;
  staffSigners?: Array<{ nama: string; jabatan?: string }>;
  replacedForms?: Record<string, unknown>;
  customTemplates?: Array<{ code: string; category: string; label?: string }>;
  /** Identitas resmi (Instagram / YouTube / website) di bawah login. */
  loginIdentity?: { instagram?: string; youtube?: string; website?: string };
  /** Teks sambutan halaman login. */
  loginContent?: { heading?: string; desc?: string };
  archives?: Array<Record<string, unknown>>;
  [key: string]: unknown;
}

interface Window {
  /** State utama aplikasi (didefinisikan di app-core.js) */
  appState: SentraAppState;

  /** Lapisan integrasi database */
  sentraApi: Record<string, unknown>;

  /** Penanda apakah aplikasi sudah siap (sudah login) */
  __sentraReady?: boolean;

  /**
   * Blangko PSPP (sengketa) yang diambil dari /api/pspp sebelum
   * app-core.js dijalankan. Lihat src/lib/pspp/pspp-templates.ts
   */
  __SENTRA_PSPP__?: {
    PSPP_TEMPLATES: Array<{
      code: string;
      label: string;
      short: string;
      css: string;
      html: string;
    }>;
    PSPP_SHARED_CSS: string;
    /** Versi isi blangko dari server; berubah saat markup/CSS berubah. */
    PSPP_VERSION?: string;
  };

  /** Fungsi inisialisasi & data */
  __sentraInit?: () => Promise<void>;
  __sentraOriginalOnload?: () => void;
  refreshArchivesFromD1?: () => Promise<void>;

  /** Autentikasi & penyimpanan (ditimpa sentra-bridge agar memakai D1) */
  handleLogin: (event: Event) => Promise<void>;
  saveDirectWorkspaceSheetToArchive: (options?: { silent?: boolean; auto?: boolean; stayOnPage?: boolean }) => Promise<unknown>;
  scheduleSentraArchiveAutosave?: () => void;
  __sentraLastEditorSnapshot?: unknown;
  __sentraResetActiveEditor?: () => void;

  /** Navigasi & UI */
  switchMenu?: (menu: string) => void;
  showToast?: (message: string) => void;
  updateLiveClock?: () => void;
  togglePasswordVisibility?: (id: string) => void;

  /** Dashboard & arsip */
  renderDashboardData?: () => void;
  renderArchiveTables?: () => void;
  populateArchiveFilterDropdown?: () => void;
  populateAllStaffSignerDropdowns?: () => void;
  populateDashboardQuickSelects?: () => void;
  populateLaporanFormDropdown?: (category: string) => void;
  refreshPelaporStatus?: () => void;
  populateSettingsFormDropdown?: () => void;
  renderPrintPersonTable?: () => void;
  selectPrintRecordForPerson?: (recordId: string) => void;
  openArchiveTab?: (category: string) => void;
  openFormFromDashboard?: (category: string) => void;
  openLaporanCategory?: (category: string) => void;
  openSpecificForm?: (model: string) => void;
  openArchivePerson?: (category: string, personKey: string) => void;
  openLaporanForPerson?: (category: string, personKey: string) => void;
  openSelectedFormFromSettings?: () => void;

  /** Pratinjau dokumen arsip ("Lihat" file) */
  openArchivePreview?: (recordId: string) => void;
  closeArchivePreview?: () => void;
  switchArchivePreview?: (recordId: string) => void;
  printFromPreview?: () => void;
  downloadFromPreview?: () => void;
  continueFormFromPreview?: () => void;

  /** Saran nama pelapor/pemohon di menu Input Laporan */
  handlePelaporInput?: (value: string) => void;
  showPelaporSuggestions?: (keyword: string) => void;
  hidePelaporSuggestions?: () => void;
  pickPelaporSuggestion?: (event: Event, personKey: string) => void;
  handlePelaporKeydown?: (event: KeyboardEvent) => void;

  /** Pusat cetak */
  openPrintCategory?: (category: string) => void;
  openPrintForRecord?: (id: string, model: string, category: string) => void;
  setPrintModelTab?: (model: string) => void;
  renderSelectedPrintDocument?: () => void;
  downloadSelectedDocumentAsPDF?: () => void;
  downloadCurrentWorkspaceSheetAsPDF?: () => void;
  downloadArchiveRecordAsPDF?: (id: string) => void;
  /** Validasi field wajib laporan (Nomor Formulir & Nama Pelapor). */
  validasiLaporanWajib?: (
    sumber?: Record<string, unknown> | null,
    konteks?: "simpan" | "cetak",
    senyap?: boolean,
  ) => boolean;
  /** Cetak berkas aktif di Pusat Cetak setelah validasi field wajib. */
  cetakPrinterTerpilih?: () => void;
  getCurrentDirectWorkspaceSnapshotHTML?: () => string;
  loadSheetIntoDirectWorkspace?: (model: string) => void;
  restoreDefaultFormTemplate?: () => void;
  resetCurrentSheetToTemplate?: () => void;
  insertDriveLinkIntoActiveSheet?: () => void;
  applyQuickPrintOverrides?: () => void;

  /**
   * Stempel pada lembar cetak. Pilihan stempel disimpan di pengaturan
   * (`stamp_mode`, `stamp_custom`) dan diterapkan SAAT MENCETAK, bukan
   * saat menyimpan — lihat `generateOfficialPrintHTML` di app-core.js.
   */
  handleStampModeChange?: (mode: string) => void;
  handleCustomStampUpload?: (event: Event) => void;
  muatPengaturanStempel?: () => Promise<void>;
  muatDaftarPegawai?: () => Promise<void>;
  sinkronkanPilihanStempel?: () => void;
  generateOfficialPrintHTML?: (
    model: string,
    data: Record<string, unknown>,
  ) => string;
  terapkanStempelPadaHTML?: (html: string) => string;
  lepaskanStempelDariHTML?: (html: string) => string;

  /** Formulir & lembar kerja */
  getFormDataFromDOM?: (model: string) => Record<string, unknown>;
  generateOfficialDocumentHTML?: (
    model: string,
    data: Record<string, unknown>,
  ) => string;
  getModelLabelByCode?: (code: string) => string;
  /** Kategori (pelanggaran/sengketa) untuk sebuah kode formulir. */
  getCategoryForModel?: (code: string) => "pelanggaran" | "sengketa";
  syncPelaporSign?: (model: string) => void;
  updateLivePreview?: () => void;

  /** Navigasi alur formulir (dua arah) */
  jumpToFormStep?: (targetCode: string) => void;
  goToNextFormStep?: () => void;
  goToPreviousFormStep?: () => void;
  finishFormFlow?: () => void;

  /** Panel "Lanjutkan Pengisian" — satu nama, satu berkas */
  renderFormStepFlow?: () => void;
  lanjutkanKeFormulirTerpilih?: () => void;
  getOwnedFormsForActivePerson?: () => {
    nama: string;
    models: string[];
    total: number;
  };

  /** Bukti & lampiran (R2) */
  renderEvidenceImageThumbnails?: () => void;
  syncEvidenceImagesToFields?: () => void;
  removeEvidenceImage?: (index: number) => void;
  syncVideoDriveLinkToForms?: () => void;

  /** Modal */
  openLogoutModal?: () => void;
  closeLogoutModal?: () => void;
  confirmLogout?: () => void;
  openFilePickerModal?: () => void;
  closeFilePickerModal?: () => void;

  /** Pengaturan */
  setColorTheme?: (theme: string) => void;
  saveCredentialsSettings?: () => void;
  saveLoginTextSettings?: () => void;

  /** Foto latar halaman login (slide otomatis, 1-10 foto) */
  renderLoginBackgroundSettings?: () => void;
  handleLoginBackgroundUpload?: (event: Event) => void;
  hapusLoginBackground?: (id: string) => void;
  initLoginBackgroundSlideshow?: () => Promise<void>;

  /** Identitas resmi pada halaman login */
  renderLoginIdentity?: () => void;
  isiFormIdentitasLogin?: () => void;
  saveLoginIdentitySettings?: (event: Event) => void;

  /** Penghapusan arsip */
  deleteArchiveRecord?: (id: string) => void;
  /** Hapus semua berkas milik satu orang (kategori + nama pelapor/pemohon). */
  deletePersonArchives?: (category: string, nama: string) => Promise<void>;

  /** Upload bukti */
  handleEvidenceImageUpload?: (event: Event) => void;
}
