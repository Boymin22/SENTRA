/**
 * ---------------------------------------------------------------------
 * Integrasi SENTRA dengan Cloudflare (D1 + R2)
 * ---------------------------------------------------------------------
 * File ini dimuat SETELAH kode aplikasi asli (yang masih memakai fungsi
 * global dan manipulasi DOM). Tugasnya hanya "menyambung ulang" fungsi
 * yang dulu memakai localStorage / kredensial hardcoded agar sekarang
 * membaca & menulis ke database D1 dan storage R2 lewat route handler.
 *
 * Semua fungsi asli dipertahankan apa adanya supaya tampilan dan alur
 * kerja (lembar F4, cetak PDF, preview dokumen) tidak berubah.
 */

/* eslint-disable */

type ArchiveRecord = {
  id: string;
  category: string;
  model: string;
  modelLabel: string;
  nomor: string;
  pelapor: string;
  tanggal: string;
  penerima: string;
  data: any;
  status?: string;
  snapshotHtml?: string | null;
};

type ApiDocument = {
  id: string;
  category: string;
  model: string;
  modelLabel: string;
  nomor: string;
  pelapor: string;
  penerima: string;
  tanggal: string;
  status: string;
  data: Record<string, unknown>;
  snapshotHtml: string | null;
};

// Tipe untuk properti global tambahan dideklarasikan di
// src/types/sentra-globals.d.ts agar satu sumber.

const api = {
  /** GET JSON dengan penanganan error yang seragam. */
  async json(url: string, options: RequestInit = {}) {
    const response = await fetch(url, {
      credentials: "same-origin",
      ...options,
      headers: {
        ...(options.body instanceof FormData
          ? {}
          : { "Content-Type": "application/json" }),
        ...(options.headers ?? {}),
      },
    });

    let payload: any = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok || !payload?.ok) {
      // Sesi habis / dicabut saat aplikasi sedang dipakai: jangan biarkan
      // petugas menatap dashboard yang datanya gagal dimuat. Kembalikan ke
      // halaman login dengan penjelasan yang jelas.
      //
      // Endpoint auth sendiri dikecualikan: /api/auth/session memang
      // menjawab 401 ketika belum ada sesi (itu normal saat halaman dibuka),
      // dan /api/auth/login menjawab 401 untuk password yang salah (pesannya
      // harus tampil di form login, bukan memicu pengalihan).
      const bukanEndpointAuth = !url.startsWith("/api/auth/");
      if (response.status === 401 && bukanEndpointAuth) {
        const paksa = (window as any).__sentraPaksaKeLogin;
        if (typeof paksa === "function") {
          // Pesan dari API sering terlalu teknis ("Belum login."). Yang
          // penting bagi petugas: sesinya habis dan harus masuk lagi.
          paksa("Sesi Anda berakhir. Silakan login kembali untuk melanjutkan.");
        }
      }

      const message = payload?.message ?? `Permintaan gagal (${response.status})`;
      throw new Error(message);
    }
    return payload;
  },

  login: (username: string, password: string) =>
    api.json("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  logout: () => api.json("/api/auth/logout", { method: "POST" }),

  session: () => api.json("/api/auth/session"),

  /** Ganti username & password petugas yang sedang login. */
  changeCredentials: (payload: {
    username: string;
    email?: string;
    passwordLama: string;
    passwordBaru: string;
  }) =>
    api.json("/api/auth/credentials", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listDocuments: () => api.json("/api/documents"),

  saveDocument: (doc: Partial<ArchiveRecord>) =>
    api.json("/api/documents", {
      method: "POST",
      body: JSON.stringify(doc),
    }),

  updateDocument: (id: string, patch: Record<string, unknown>) =>
    api.json(`/api/documents/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),

  deleteDocument: (id: string) =>
    api.json(`/api/documents/${encodeURIComponent(id)}`, { method: "DELETE" }),

  uploadFile: (documentId: string, file: File, jenis = "bukti") => {
    const form = new FormData();
    form.append("file", file);
    form.append("documentId", documentId);
    form.append("jenis", jenis);
    return api.json("/api/upload", { method: "POST", body: form });
  },
  uploadStamp: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api.json("/api/stamp", { method: "POST", body: form });
  },

  getSettings: () => api.json("/api/settings"),

  /** Daftar pegawai penerima laporan (tersimpan di tabel staff_signers). */
  listStaffSigners: () =>
    api
      .json("/api/staff-signers")
      .then((payload: { signers?: Array<{ nama: string; jabatan?: string }> }) => payload.signers ?? []),

  /** Tambah nama pegawai penerima laporan. */
  addStaffSigner: (nama: string, jabatan = "") =>
    api.json("/api/staff-signers", {
      method: "POST",
      body: JSON.stringify({ nama, jabatan }),
    }),

  /** Hapus (nonaktifkan) nama pegawai penerima laporan. */
  removeStaffSigner: (nama: string) =>
    api.json(`/api/staff-signers?nama=${encodeURIComponent(nama)}`, { method: "DELETE" }),


  /** Tampilan halaman login (publik — dibutuhkan sebelum petugas masuk). */
  getLoginAppearance: () =>
    api.json("/api/login-appearance").then(
      (payload: { appearance?: Record<string, string> }) => payload.appearance ?? {},
    ),

  saveSettings: (settings: Record<string, unknown>) =>
    api.json("/api/settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    }),

  /** Foto latar halaman login (publik untuk dibaca, login untuk diubah). */
  listLoginBackgrounds: () =>
    api.json("/api/login-background").then(
      (payload: { photos?: Array<{ id: string; name: string; url: string }> }) =>
        payload.photos ?? [],
    ),

  uploadLoginBackgrounds: (files: File[]) => {
    const form = new FormData();
    files.forEach((file) => form.append("files", file));
    return api.json("/api/login-background", { method: "POST", body: form });
  },

  deleteLoginBackground: (id: string) =>
    api.json("/api/login-background", {
      method: "DELETE",
      body: JSON.stringify({ id }),
    }),
};

window.sentraApi = api;

/* =====================================================================
   0. AKSES STATE APLIKASI
   =====================================================================
   `appState` dideklarasikan sebagai `const` di app-core.js. Pada skrip
   klasik, `const` hanya membuat binding leksikal global dan TIDAK menjadi
   properti `window`, sehingga `window.appState` bisa undefined. app-core.js
   sekarang juga menetapkan `window.appState = appState`; helper di bawah
   tetap dipakai sebagai jaring pengaman agar tidak melempar TypeError. */
function getAppState(): any {
  if (!window.appState) {
    throw new Error(
      "State aplikasi belum siap (app-core.js belum selesai dimuat).",
    );
  }
  return window.appState;
}

/* =====================================================================
   1. SINKRONISASI DATA ARSIP  (D1 <-> appState.archives)
   ===================================================================== */

/** Ubah baris API menjadi bentuk yang dipahami renderer lama. */
function toArchiveRecord(doc: ApiDocument): ArchiveRecord {
  return {
    id: doc.id,
    category: doc.category,
    model: doc.model,
    modelLabel: doc.modelLabel || doc.model,
    nomor: doc.nomor || "-",
    pelapor: doc.pelapor || "-",
    tanggal: doc.tanggal || "-",
    penerima: doc.penerima || "-",
    status: doc.status || "DRAF",
    data: doc.data ?? null,
    snapshotHtml: doc.snapshotHtml ?? null,
  };
}

/** Muat semua arsip dari D1 ke state aplikasi lalu render ulang tabel. */
function setSentraAutosaveStatus(text: string, color = "#94a3b8") {
  let el = document.getElementById("sentraAutosaveStatus") as HTMLElement | null;
  if (!el) {
    const btn = document.querySelector('button[onclick*="saveDirectWorkspaceSheetToArchive"]') as HTMLElement | null;
    if (btn && btn.parentElement) {
      el = document.createElement("span");
      el.id = "sentraAutosaveStatus";
      el.className = "text-[10px] font-semibold min-h-[14px]";
      el.style.display = "block";
      el.style.marginTop = "2px";
      btn.parentElement.appendChild(el);
    }
  }
  if (el) {
    el.textContent = text;
    el.style.color = color;
    el.style.fontWeight = "600";
  }
  // mirror to toast only for errors/success to be visible
  if (/Gagal|wajib/i.test(text) && typeof window.showToast === 'function') window.showToast(text);
}

async function refreshArchivesFromD1() {
  try {
    const { documents } = await api.listDocuments();
    const records: ArchiveRecord[] = (documents as ApiDocument[]).map(
      toArchiveRecord,
    );

    getAppState().archives = records;

    if (typeof window.renderDashboardData === "function") {
      window.renderDashboardData();
    }
    if (typeof window.renderArchiveTables === "function") {
      window.renderArchiveTables();
    }
    if (typeof window.populateArchiveFilterDropdown === "function") {
      window.populateArchiveFilterDropdown();
    }
    if (typeof window.populateAllStaffSignerDropdowns === "function") {
      window.populateAllStaffSignerDropdowns();
    }
    if (typeof window.refreshPelaporStatus === "function") {
      window.refreshPelaporStatus();
    }
    if (typeof window.muatDaftarPegawai === "function") {
      await window.muatDaftarPegawai();
    }
  } catch (error) {
    if (window.__sentraReady === false) return;

    console.error("[sentra] gagal memuat arsip:", error);
    if (typeof window.showToast === "function") {
      window.showToast(
        "Gagal memuat arsip dari database. Pastikan database sudah disiapkan.",
      );
    }
  }
}

window.refreshArchivesFromD1 = refreshArchivesFromD1;

/* =====================================================================
   2. LOGIN — verifikasi ke tabel users di D1
   ===================================================================== */

window.handleLogin = async function handleLogin(event: Event) {
  event.preventDefault();

  const usernameInput = document.getElementById(
    "loginUsername",
  ) as HTMLInputElement | null;
  const passwordInput = document.getElementById(
    "loginPassword",
  ) as HTMLInputElement | null;
  const alertBox = document.getElementById("loginAlert");
  const alertText = document.getElementById("loginAlertText");

  const username = usernameInput?.value.trim() ?? "";
  const password = passwordInput?.value ?? "";

  const showError = (message: string) => {
    alertBox?.classList.remove("hidden");
    if (alertText) alertText.textContent = message;
  };

  // Periksa di browser dulu supaya tidak ada permintaan sia-sia ke server.
  if (!username || !password) {
    showError("Username dan password wajib diisi.");
    (username ? passwordInput : usernameInput)?.focus();
    return;
  }

  // Tombol diberi status selama proses berjalan: mencegah klik ganda dan
  // membuat jelas bahwa sistem sedang memeriksa, bukan diam saja.
  const tombol = document.querySelector<HTMLButtonElement>(
    "#loginScreen form button[type='submit']",
  );
  const labelAsli = tombol?.innerHTML;
  if (tombol) {
    tombol.disabled = true;
    tombol.classList.add("opacity-70", "cursor-wait");
    tombol.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin mr-2"></i>Memeriksa…';
  }
  const pulihkanTombol = () => {
    if (!tombol) return;
    tombol.disabled = false;
    tombol.classList.remove("opacity-70", "cursor-wait");
    if (labelAsli !== undefined) tombol.innerHTML = labelAsli;
  };

  try {
    await api.login(username, password);

    alertBox?.classList.add("hidden");
    window.__sentraReady = true;
    tandaiLogin();

    if (typeof window.switchMenu === "function") window.switchMenu("dashboard");
    if (typeof window.showToast === "function") {
      window.showToast(`Selamat datang, ${username}.`);
    }

    // Tampilkan data asli dari database setelah berhasil masuk
    await refreshArchivesFromD1();

    // Pilihan stempel (kosong / Bawaslu / hasil pindaian) tersimpan di
    // database. Endpoint /api/settings butuh sesi, jadi dimuat di sini —
    // bukan saat bootstrap halaman login.
    if (typeof window.muatPengaturanStempel === "function") {
      await window.muatPengaturanStempel();
    }
    if (typeof window.muatDaftarPegawai === "function") {
      await window.muatDaftarPegawai();
    }
  } catch (error) {
    showError((error as Error).message || "Username atau password tidak sesuai.");
    passwordInput?.focus();
    passwordInput?.select();
  } finally {
    pulihkanTombol();
  }
};

/* ---------------------------------------------------------------------
   Auto-save formulir ke localStorage - mencegah kehilangan data saat
   halaman direfresh atau internet mati. Data disimpan lokal (tidak butuh
   internet) dan dipulihkan otomatis saat formulir dibuka kembali.
   --------------------------------------------------------------------- */

const KEY_AUTOSAVE_PREFIX = 'sentra_autosave_';

let autoSaveTimer: any = null;
function autoSaveForm(modelCode: string) {
  if (autoSaveTimer) clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(function() {
    try {
      const host = document.getElementById('laporanStructuredForm');
      if (!host) return;
      const data: Record<string, string> = {};
      host.querySelectorAll('[data-form-field]').forEach(function(el: any) {
        const key = el.getAttribute('data-form-field');
        if (key) data[key] = el.value || '';
      });
      const wadahKeys = ['wadah_nomor', 'wadah_pelapor', 'wadah_tanggal', 'wadah_penerima'];
      wadahKeys.forEach(function(k) {
        const el = document.getElementById(k) as HTMLInputElement | null;
        if (el) data['wadah_' + k] = el.value || '';
      });
      if (Object.keys(data).length > 0) {
        localStorage.setItem(KEY_AUTOSAVE_PREFIX + modelCode, JSON.stringify(data));
      }
    } catch (e) {
      /* abaikan */
    }
  }, 800);
}

function restoreAutoSaveForm(modelCode: string) {
  try {
    const raw = localStorage.getItem(KEY_AUTOSAVE_PREFIX + modelCode);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object') return false;
    const host = document.getElementById('laporanStructuredForm');
    if (host) {
      host.querySelectorAll('[data-form-field]').forEach(function(el: any) {
        const key = el.getAttribute('data-form-field');
        if (key && data[key] !== undefined) {
          el.value = data[key];
          if (typeof (window as any).syncStructuredFieldToSheet === 'function') {
            (window as any).syncStructuredFieldToSheet(el);
          }
        }
      });
    }
    const wadahKeys = ['wadah_nomor', 'wadah_pelapor', 'wadah_tanggal', 'wadah_penerima'];
    wadahKeys.forEach(function(k) {
      const el = document.getElementById(k) as HTMLInputElement | null;
      if (el && data['wadah_' + k] !== undefined) {
        el.value = data['wadah_' + k];
      }
    });
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * Setelah dokumen BERHASIL disimpan ke arsip, kosongkan formulir untuk
 * pemohon/pelapor berikutnya.
 *
 * - Autosave lokal untuk formulir ini dihapus supaya tidak pulih lagi.
 * - Isian panel kiri dan area `data-field` di pratinjau dibersihkan.
 * - Kolom indeks (nomor/nama/tanggal/penerima) dikosongkan.
 * - Foto bukti di memori dikosongkan; fitur 2 foto per folio tetap ada
 *   dan snapshot yang tersimpan tidak berubah.
 */
function bersihkanFormulirSetelahSimpan(modelCode?: string | null) {
  try {
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = null;
    }
    const kunci = KEY_AUTOSAVE_PREFIX + (modelCode ?? '');
    try { localStorage.removeItem(kunci); } catch { /* abaikan */ }

    const host = document.getElementById('laporanStructuredForm');
    host?.querySelectorAll('[data-form-field]').forEach(function(el: any) {
      if (el.type === 'checkbox' || el.type === 'radio') {
        el.checked = false;
      } else if (el.tagName === 'SELECT') {
        el.value = '';
        if (el.selectedIndex < 0) el.selectedIndex = 0;
      } else {
        el.value = '';
      }
    });

    const container = document.getElementById('directDocumentWorkspaceContainer');
    container?.querySelectorAll('[data-field]').forEach(function(el: Element) {
      el.innerHTML = '';
      el.removeAttribute('data-kosong');
      el.classList.remove('data-kosong');
    });

    // Editor PSPP di Input Laporan berjalan di iframe; kosongkan juga state-nya.
    const editorFrame = document.getElementById('psppEditorFrame') as HTMLIFrameElement | null;
    editorFrame?.contentWindow?.postMessage({ type: 'SENTRA_PSPP_EDITOR_CLEAR' }, '*');

    ['wadah_nomor', 'wadah_pelapor', 'wadah_tanggal', 'wadah_penerima'].forEach(function(id) {
      const el = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null;
      if (!el) return;
      el.value = '';
    });

    // Bersihkan input file dan status kelengkapan tabel PSPP3/4/5.
    document.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach(function(el) { el.value = ''; });
    document.querySelectorAll('[data-sentra-status]').forEach(function(el) { el.removeAttribute('data-sentra-status'); });
    host?.querySelectorAll('.sentra-status-btn').forEach(function(el) {
      el.classList.remove('aktif');
      el.setAttribute('aria-pressed', 'false');
    });

    const state = getAppState();
    if (state) {
      state.evidenceImages = [];
      state.evidenceVideoDriveLink = '';
      const evidenceVideo = document.getElementById('evidence_video_drive_link') as HTMLInputElement | null;
      if (evidenceVideo) evidenceVideo.value = '';
      const preview = document.getElementById('evidenceImagesPreviewList');
      if (preview) preview.innerHTML = '';
    }

    if (typeof (window as any).renderEvidenceImageThumbnails === 'function') {
      (window as any).renderEvidenceImageThumbnails();
    }
    if (typeof window.refreshPelaporStatus === 'function') {
      window.refreshPelaporStatus();
    }
    if (typeof window.renderFormStepFlow === 'function') {
      window.renderFormStepFlow();
    }

    // Jangan biarkan autoSave yang sedang dijadwalkan menulis balik nilai lama.
    try { localStorage.removeItem(kunci); } catch { /* abaikan */ }
  } catch {
    /* pembersihan tidak boleh menggagalkan penyimpanan yang sudah berhasil */
  }
}

/* ---------------------------------------------------------------------
   Sesi & idle timeout.

   Halaman dibuka/refresh selalu kembali ke login (lihat bootstrap).
   Saat sudah login, sesi server tetap dipantau: setelah 10 menit tidak
   ada interaksi (klik, ketik, scroll), sesi diakhiri dan halaman login
   ditampilkan kembali — aman untuk komputer yang mungkin ditinggalkan.
   --------------------------------------------------------------------- */

const IDLE_TIMEOUT_MS = 10 * 60 * 1000; // 10 menit
const KEY_LAST_ACTIVITY = "sentra_last_activity";
const KEY_SESSION_ACTIVE = "sentra_session_active";

/** Catat waktu aktivitas terakhir pengguna (epoch ms). */
function simpanAktivitasTerakhir() {
  try {
    localStorage.setItem(KEY_LAST_ACTIVITY, String(Date.now()));
  } catch {
    /* localStorage mungkin tidak tersedia; abaikan */
  }
}

/** Waktu aktivitas terakhir (epoch ms), atau null jika belum ada. */
function dapatkanWaktuAktivitasTerakhir(): number | null {
  try {
    const v = localStorage.getItem(KEY_LAST_ACTIVITY);
    if (!v) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

/** true jika tidak ada aktivitas selama >= 10 menit. */
function sudahIdleLebihDari10Menit(): boolean {
  const terakhir = dapatkanWaktuAktivitasTerakhir();
  if (terakhir === null) return true; // belum pernah ada aktivitas tercatat
  return Date.now() - terakhir >= IDLE_TIMEOUT_MS;
}

/** Tandai petugas sudah login & catat aktivitas awal. */
function tandaiLogin() {
  try {
    localStorage.setItem(KEY_SESSION_ACTIVE, "1");
  } catch {
    /* abaikan */
  }
  simpanAktivitasTerakhir();
}

/** Tandai petugas sudah logout & bersihkan aktivitas. */
function tandaiLogout() {
  try {
    localStorage.removeItem(KEY_SESSION_ACTIVE);
    localStorage.removeItem(KEY_LAST_ACTIVITY);
  } catch {
    /* abaikan */
  }
}

/* =====================================================================
   3. LOGOUT — hapus sesi di server
   ===================================================================== */

/**
 * Kembalikan aplikasi ke halaman login.
 *
 * Dipakai oleh logout biasa maupun saat sesi habis di tengah pemakaian,
 * supaya jalannya selalu sama: dashboard disembunyikan, form login muncul,
 * isian dikosongkan, dan data arsip di memori dibuang.
 */
function tampilkanLogin(pesan?: string) {
  window.__sentraReady = false;
  tandaiLogout();

  if (typeof window.closeLogoutModal === "function") window.closeLogoutModal();

  document.getElementById("mainAppLayout")?.classList.add("hidden");
  const loginScreen = document.getElementById("loginScreen");
  loginScreen?.classList.remove("hidden");
  loginScreen?.classList.add("flex");

  // Form login selalu dikosongkan agar tidak ada isian yang tertinggal.
  const loginUser = document.getElementById("loginUsername") as HTMLInputElement | null;
  const loginPass = document.getElementById("loginPassword") as HTMLInputElement | null;
  if (loginUser) loginUser.value = "";
  if (loginPass) loginPass.value = "";

  // Kosongkan isi arsip di memori supaya data lama tidak terlihat.
  const state = window.appState;
  if (state) state.archives = [];

  if (pesan) {
    const alertBox = document.getElementById("loginAlert");
    const alertText = document.getElementById("loginAlertText");
    alertBox?.classList.remove("hidden");
    if (alertText) alertText.textContent = pesan;
  } else {
    document.getElementById("loginAlert")?.classList.add("hidden");
  }

  // Kembalikan fokus ke kolom username supaya petugas langsung bisa mengetik.
  window.setTimeout(() => loginUser?.focus(), 120);

  if (typeof window.showToast === "function") {
    window.showToast(pesan ?? "Anda telah keluar dari aplikasi.");
  }
}

/** Dipanggil api.json saat endpoint menjawab 401 (sesi habis/dicabut). */
(window as any).__sentraPaksaKeLogin = (pesan: string) => {
  // Cukup sekali; permintaan lain yang juga gagal tidak perlu mengulang.
  if (window.__sentraReady === false) return;
  tampilkanLogin(pesan);
};

window.confirmLogout = async function confirmLogout() {
  try {
    // Pastikan data form terakhir tersimpan ke D1 sebelum sesi ditutup.
    if (typeof (window as any).saveDirectWorkspaceSheetToArchive === 'function') {
      await (window as any).saveDirectWorkspaceSheetToArchive({ silent: true, auto: true });
    }
  } catch (e) {
    console.error('[sentra] simpan sebelum logout gagal:', e);
  }
  try {
    await api.logout();
  } catch (error) {
    console.error("[sentra] logout gagal:", error);
  }

  tampilkanLogin();
};

/* =====================================================================
   4. SIMPAN LEMBAR KERJA KE D1
   ===================================================================== */

let __sentraAutoSaveTimer: any = null;
let __sentraAutoSaveInFlight = false;
let __sentraAutoSavePending = false;

async function __jalankanSimpanArsipInternal(options?: { silent?: boolean; auto?: boolean }) {
  const silent = options?.silent === true;
  const auto = options?.auto === true;
  const modelCode = getAppState().activeFormModel;
  const nilai = (id: string) =>
    (document.getElementById(id) as HTMLInputElement | null)?.value.trim() || "";

  /* FIELD WAJIB - auto-save mengisi fallback agar tetap tersimpan ke D1. */
  let nomorW = nilai("wadah_nomor");
  let pelaporW = nilai("wadah_pelapor");
  if (auto) {
    const snap = (window as any).__sentraLastEditorSnapshot;
    const d = snap && typeof snap.data === 'object' ? snap.data : {};
    if (!nomorW || nomorW === '-') {
      nomorW = String(d.nomor || d.nomor_reg || d.nomor_tbpl || d.nomor_tt || d.reg_1 || d.no_registrasi || ((modelCode||'DOC') + '/AUTO/' + new Date().toISOString().slice(0,10))).trim();
      const ne = document.getElementById('wadah_nomor') as HTMLInputElement | null;
      if (ne && !ne.value.trim()) ne.value = nomorW;
    }
    if (!pelaporW || pelaporW === '-') {
      pelaporW = String(d.pelapor_nama || d.nama || d.p1_nama || d.nama_pemohon || d.nama_pelapor || d.yang_menerima || 'Belum diisi').trim();
      const pe = document.getElementById('wadah_pelapor') as HTMLInputElement | null;
      if (pe && !pe.value.trim()) pe.value = pelaporW;
    }
  }
  const fieldKosong = [["Nomor Formulir / Surat", nomorW],["Nama Pelapor / Pemohon", pelaporW]]
    .filter(([,v]) => !v || v === '-').map(([k]) => k);
  if (fieldKosong.length > 0) {
    if (auto) setSentraAutosaveStatus(`Isi ${fieldKosong.join(" & ")} untuk simpan otomatis`, '#f59e0b');
    if (!auto && !silent && typeof window.showToast === 'function') window.showToast(`${fieldKosong.join(' dan ')} wajib diisi sebelum dokumen disimpan.`);
    return undefined;
  }

const nomor = nilai("wadah_nomor") || nomorW || "-";
  const pelapor = nilai("wadah_pelapor") || pelaporW || "-";
  const tanggal = nilai("wadah_tanggal") || "-";
  const penerima = nilai("wadah_penerima") || "-";

  const editorSnapshot = (window as any).__sentraLastEditorSnapshot;
  const editorSnapshotCocok =
    editorSnapshot &&
    String(editorSnapshot.form || "").toUpperCase() === String(modelCode ?? "").toUpperCase() &&
    typeof editorSnapshot.html === "string" &&
    editorSnapshot.html.trim() !== "";

  const snapshotHTML = editorSnapshotCocok
    ? editorSnapshot.html
    : typeof window.getCurrentDirectWorkspaceSnapshotHTML === "function"
      ? window.getCurrentDirectWorkspaceSnapshotHTML()
      : null;

  const dataEditor = editorSnapshotCocok && editorSnapshot.data && typeof editorSnapshot.data === "object"
    ? editorSnapshot.data
    : {};

  const category =
    typeof window.getCategoryForModel === "function"
      ? window.getCategoryForModel(modelCode ?? "")
      : "pelanggaran";

  const payload: Partial<ArchiveRecord> = {
    category,
    model: modelCode,
    modelLabel:
      typeof window.getModelLabelByCode === "function"
        ? window.getModelLabelByCode(modelCode ?? "")
        : (modelCode ?? ""),
    nomor,
    pelapor,
    tanggal,
    penerima,
    status: "DRAF",
    data: {
      ...dataEditor,
      nomor,
      nomor_tbpl: nomor,
      pelapor_nama: pelapor,
      ttd_penerima: penerima,
      ttd_pelapor: pelapor,
      tanggal,
      directSheetHTML: snapshotHTML,
    },
    snapshotHtml: snapshotHTML,
  };

  /* -------------------------------------------------------------------
     SATU NAMA, SATU BERKAS
     -------------------------------------------------------------------
     Sebelumnya setiap penekanan "Simpan" membuat baris arsip baru, sehingga
     satu pelapor bisa muncul berkali-kali untuk formulir yang sama (B.1
     tiga kali, dan seterusnya) — daftar arsip jadi berantakan dan berkas
     mudah tertukar.

     Sekarang berkas dicari lebih dulu: bila orang yang sama sudah punya
     formulir dengan model DAN nomor yang sama, baris itu DIPERBARUI.
     Menyimpan ulang formulir yang sudah ada = memperbaiki isinya, bukan
     menambah berkas baru.
     ------------------------------------------------------------------- */
  const orangSama = (a: ArchiveRecord, b: ArchiveRecord) => {
    const rapikan = (v: unknown) =>
      String(v ?? "").toLowerCase().replace(/\s+/g, " ").trim();
    return (
      rapikan(a.category) === rapikan(b.category) &&
      rapikan(a.pelapor) === rapikan(b.pelapor)
    );
  };

  // Nama & nomor wajib terisi sebelum boleh mencocokkan berkas lama.
  // Tanpa ini, semua berkas tanpa nama ("-") akan saling menimpa.
  const bolehCocokkan =
    pelapor !== "-" && pelapor.trim() !== "" &&
    nomor !== "-" && nomor.trim() !== "";

  const targetUpdate = bolehCocokkan
    ? getAppState().archives.find(
        (rec: ArchiveRecord) =>
          orangSama(rec, payload as ArchiveRecord) &&
          String(rec.model) === String(modelCode) &&
          String(rec.nomor || "") === String(nomor),
      )
    : undefined;

  try {
    let saved: any = null;

    if (targetUpdate?.id) {
      // Berkas sudah ada → perbarui isinya (nomor tetap sama).
      const { document: updated } = await api.updateDocument(targetUpdate.id, {
        ...payload,
      });
      saved = updated ?? { ...targetUpdate, ...payload };
    } else {
      const { document: created } = await api.saveDocument(payload);
      saved = created;
    }

    await refreshArchivesFromD1();

    if (saved?.id) {
      const state = getAppState();
      state.selectedPrintRecordId = saved.id;
      state.activePrintCategory = category;
      state.activePrintModel = modelCode;
    }

    const diperbarui = !!targetUpdate?.id;

    // Auto-save: simpan senyap ke D1 tanpa reset form/pindah menu.
    if (auto) {
      setSentraAutosaveStatus(`Tersimpan otomatis ke Arsip ${new Date().toLocaleTimeString("id-ID", {hour:"2-digit",minute:"2-digit"})}`, "#16a34a");
      if (typeof window.renderFormStepFlow === "function") window.renderFormStepFlow();
      return saved;
    }

    // Sudah tersimpan: kosongkan formulir untuk pemohon berikutnya.
    bersihkanFormulirSetelahSimpan(modelCode ?? "");

    if (!silent && typeof window.showToast === "function") {
      const label = payload.modelLabel;
      window.showToast(`Formulir "${label}" ${diperbarui ? "diperbarui" : "tersimpan"}. Formulir dikosongkan untuk pemohon berikutnya.`);
    }
    if (!silent) {
      if (typeof window.switchMenu === "function") window.switchMenu("cetak");
      if (typeof window.openPrintCategory === "function") window.openPrintCategory(category);
      if (typeof window.setPrintModelTab === "function") window.setPrintModelTab(modelCode ?? "");
    }
    if (typeof window.renderFormStepFlow === "function") window.renderFormStepFlow();
    return saved;
  } catch (error) {
    console.error("[sentra] simpan ke D1 gagal:", error);
    if (auto) setSentraAutosaveStatus("Gagal simpan otomatis ke Arsip", "#dc2626");
    if (!auto && !silent && typeof window.showToast === "function") {
      window.showToast(`Gagal menyimpan: ${(error as Error).message}`);
    }
    return undefined;
  }
}

window.saveDirectWorkspaceSheetToArchive = async function saveDirectWorkspaceSheetToArchive(
  options?: { silent?: boolean; auto?: boolean },
) {
  const auto = options?.auto === true;
  if (auto) {
    if (__sentraAutoSaveInFlight) { __sentraAutoSavePending = true; return undefined; }
    __sentraAutoSaveInFlight = true;
    try {
      const res = await __jalankanSimpanArsipInternal({ silent: true, auto: true });
      return res;
    } finally {
      __sentraAutoSaveInFlight = false;
      if (__sentraAutoSavePending) { __sentraAutoSavePending = false; void (window as any).saveDirectWorkspaceSheetToArchive?.({ silent: true, auto: true }); }
    }
  }
  return __jalankanSimpanArsipInternal({ silent: options?.silent === true, auto: false });
};

(window as any).scheduleSentraArchiveAutosave = function scheduleSentraArchiveAutosave() {
  if (__sentraAutoSaveTimer) clearTimeout(__sentraAutoSaveTimer);
  __sentraAutoSaveTimer = setTimeout(() => {
    __sentraAutoSaveTimer = null;
    setSentraAutosaveStatus('Menyimpan otomatis ke Arsip...', '#64748b');
    void (window as any).saveDirectWorkspaceSheetToArchive?.({ silent: true, auto: true });
  }, 2500);
};

/* =====================================================================
   5. HAPUS ARSIP — hapus dari D1 (sekaligus berkas R2 terkait)
   ===================================================================== */

window.deleteArchiveRecord = async function deleteArchiveRecord(id: string) {
  try {
    await api.deleteDocument(id);
    await refreshArchivesFromD1();
    if (typeof window.showToast === "function") {
      window.showToast("Arsip berhasil dihapus.");
    }
  } catch (error) {
    if (typeof window.showToast === "function") {
      window.showToast(`Gagal menghapus: ${(error as Error).message}`);
    }
  }
};

/**
 * Hapus SEMUA berkas milik satu orang (satu kategori register).
 *
 * Dipakai tombol Hapus pada baris nama di menu Arsip: pelapor/pemohon
 * biasanya punya beberapa formulir sekaligus, dan menghapusnya satu per
 * satu melelahkan. Penghapusan satu per satu tetap tersedia di dalam
 * daftar formulir (baris yang dibuka lewat tombol "N Berkas").
 */
window.deletePersonArchives = async function deletePersonArchives(
  category: string,
  nama: string,
) {
  const rapikan = (nilai: unknown) => {
    const teks = String(nilai ?? "").trim();
    const tampil = !teks || teks === "-" ? "Tanpa Nama Pelapor" : teks;
    return tampil.toLowerCase().replace(/\s+/g, " ");
  };
  const sasaran = rapikan(nama);
  const ids = (getAppState().archives ?? [])
    .filter(
      (r: { category?: string; pelapor?: string }) =>
        String(r.category ?? "") === String(category ?? "") &&
        rapikan(r.pelapor) === sasaran,
    )
    .map((r: { id: string }) => r.id);
  if (ids.length === 0) {
    if (typeof window.showToast === "function") {
      window.showToast("Tidak ada berkas milik orang ini.");
    }
    return;
  }
  try {
    for (const id of ids) {
      await api.deleteDocument(id);
    }
    await refreshArchivesFromD1();
    if (typeof window.showToast === "function") {
      window.showToast(
        ids.length > 1
          ? `${ids.length} berkas milik ${nama} berhasil dihapus.`
          : `Berkas milik ${nama} berhasil dihapus.`,
      );
    }
  } catch (error) {
    console.error("[sentra] hapus semua berkas orang gagal:", error);
    await refreshArchivesFromD1();
    if (typeof window.showToast === "function") {
      window.showToast(`Gagal menghapus: ${(error as Error).message}`);
    }
  }
};

/* =====================================================================
   6. SIMPAN PENGATURAN — teks login & kredensial ke D1
   ===================================================================== */

window.saveLoginTextSettings = async function saveLoginTextSettings() {
  // ID di markup adalah `settingLoginHeading` / `settingLoginDesc` (tanpa "s").
  // Versi lama membaca `settingsLoginHeading`, sehingga yang tersimpan justru
  // string kosong dan judul halaman login ikut terhapus. Keduanya diterima
  // agar tidak ada pemanggil lama yang rusak.
  const get = (...ids: string[]) => {
    for (const id of ids) {
      const el = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null;
      if (el && typeof el.value === "string") return el.value;
    }
    return "";
  };

  const headingBaru = get("settingLoginHeading", "settingsLoginHeading");
  const descBaru = get("settingLoginDesc", "settingsLoginDesc");

  try {
    await api.saveSettings({
      login_heading: headingBaru,
      login_desc: descBaru,
    });

    const heading = document.getElementById("displayLoginHeading");
    const desc = document.getElementById("displayLoginDesc");
    if (heading && headingBaru) heading.textContent = headingBaru;
    if (desc && descBaru) desc.textContent = descBaru;

    if (typeof window.showToast === "function") {
      window.showToast("Teks halaman login berhasil disimpan ke database.");
    }
  } catch (error) {
    if (typeof window.showToast === "function") {
      window.showToast(`Gagal menyimpan: ${(error as Error).message}`);
    }
  }
};

/* =====================================================================
   6b. FOTO LATAR HALAMAN LOGIN — slide otomatis (1-10 foto)
   ===================================================================== */

let LOGIN_SLIDE_TIMER: ReturnType<typeof setInterval> | null = null;

function escapeAtribut(nilai: string) {
  return String(nilai)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

window.renderLoginBackgroundSettings = async function renderLoginBackgroundSettings() {
  const list = document.getElementById("loginBgSettingsList") as HTMLElement | null;
  const count = document.getElementById("loginBgCount") as HTMLElement | null;
  if (!list) return;
  try {
    const photos = (await api.listLoginBackgrounds()) as Array<{
      id: string;
      name: string;
      url: string;
    }>;
    if (count) count.textContent = `${photos.length} / 10 foto`;
    if (photos.length === 0) {
      list.innerHTML =
        '<p class="text-xs text-slate-400 md:col-span-5">Belum ada foto. Tambahkan 1-10 foto untuk ditampilkan bergantian di halaman login.</p>';
      return;
    }
    list.innerHTML = photos
      .map(
        (f) => `
        <div class="relative rounded border border-slate-300 overflow-hidden bg-slate-100">
          <img src="${escapeAtribut(f.url)}" alt="${escapeAtribut(f.name)}" class="w-full h-28 object-cover">
          <button type="button" onclick="hapusLoginBackground('${escapeAtribut(f.id)}')"
            class="absolute top-1 right-1 w-6 h-6 rounded bg-red-600 text-white text-xs font-bold hover:bg-red-700"
            title="Hapus foto">&times;</button>
          <div class="px-2 py-1 text-[10px] text-slate-600 truncate" title="${escapeAtribut(f.name)}">${escapeAtribut(f.name)}</div>
        </div>`,
      )
      .join("");
  } catch (error) {
    list.innerHTML = `<p class="text-xs text-red-500 md:col-span-5">Gagal memuat foto: ${escapeAtribut((error as Error).message)}</p>`;
  }
};

window.handleLoginBackgroundUpload = async function handleLoginBackgroundUpload(event: Event) {
  const button = (event?.target as HTMLElement | null)?.closest("button");
  const input =
    (document.getElementById("settingLoginBgFiles") as HTMLInputElement | null) ??
    null;
  const files = Array.from(input?.files ?? []);
  if (files.length === 0) {
    if (typeof window.showToast === "function") {
      window.showToast("Pilih foto terlebih dahulu.");
    }
    return;
  }
  if (button) {
    button.setAttribute("disabled", "true");
  }
  try {
    const hasil = (await api.uploadLoginBackgrounds(files)) as { count?: number };
    if (input) input.value = "";
    if (typeof window.showToast === "function") {
      window.showToast(`${hasil.count ?? files.length} foto latar login berhasil ditambahkan.`);
    }
    await window.renderLoginBackgroundSettings?.();
    await window.initLoginBackgroundSlideshow?.();
  } catch (error) {
    if (typeof window.showToast === "function") {
      window.showToast(`Gagal menambah foto: ${(error as Error).message}`);
    }
  } finally {
    button?.removeAttribute("disabled");
  }
};

window.hapusLoginBackground = async function hapusLoginBackground(id: string) {
  if (!window.confirm("Hapus foto latar login ini?")) return;
  try {
    await api.deleteLoginBackground(id);
    if (typeof window.showToast === "function") {
      window.showToast("Foto latar login dihapus.");
    }
    await window.renderLoginBackgroundSettings?.();
    await window.initLoginBackgroundSlideshow?.();
  } catch (error) {
    if (typeof window.showToast === "function") {
      window.showToast(`Gagal menghapus: ${(error as Error).message}`);
    }
  }
};

window.initLoginBackgroundSlideshow = async function initLoginBackgroundSlideshow() {
  const layer = document.getElementById("loginSlideLayer");
  if (!layer) return;
  if (LOGIN_SLIDE_TIMER) {
    clearInterval(LOGIN_SLIDE_TIMER);
    LOGIN_SLIDE_TIMER = null;
  }
  let photos: Array<{ id: string; url: string }> = [];
  try {
    photos = (await api.listLoginBackgrounds()) as Array<{ id: string; url: string }>;
  } catch {
    photos = [];
  }
  const state = getAppState();
  state.loginBackgrounds = photos;
  layer.innerHTML = photos
    .map(
      (f, i) =>
        `<img src="${escapeAtribut(f.url)}" alt="" class="${i === 0 ? "aktif" : ""}">`,
    )
    .join("");
  const gambar = Array.from(layer.querySelectorAll("img"));
  if (gambar.length <= 1) return;
  let aktif = 0;
  LOGIN_SLIDE_TIMER = setInterval(() => {
    gambar[aktif]?.classList.remove("aktif");
    aktif = (aktif + 1) % gambar.length;
    gambar[aktif]?.classList.add("aktif");
  }, 5000);
};

/* =====================================================================
   7. UPLOAD GAMBAR BUKTI — ke R2 (bukan base64 di memori lagi)
   ===================================================================== */

window.handleEvidenceImageUpload = async function handleEvidenceImageUpload(
  event: Event,
) {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  if (files.length === 0) return;

  const state = getAppState();
  if (!state.evidenceImages) {
    state.evidenceImages = [];
  }

  // Simpan gambar sebagai data URL (base64) langsung di memori, supaya
  // bukti foto bisa ditambahkan tanpa harus menyimpan dokumen terlebih
  // dahulu. Gambar tetap ikut tersimpan ke snapshot arsip saat Simpan.
  let selesai = 0;
  for (const file of files) {
    const reader = new FileReader();
    reader.onload = function (e) {
      state.evidenceImages.push({
        name: file.name,
        dataUrl: String(e.target?.result ?? ""),
      });
      selesai += 1;
      if (typeof window.renderEvidenceImageThumbnails === "function") {
        window.renderEvidenceImageThumbnails();
      }
      if (typeof window.syncEvidenceImagesToFields === "function") {
        window.syncEvidenceImagesToFields();
      }
      if (selesai === files.length && typeof window.showToast === "function") {
        window.showToast(`${files.length} gambar bukti berhasil diunggah!`);
      }
    };
    reader.onerror = function () {
      if (typeof window.showToast === "function") {
        window.showToast(`Upload gagal: ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  }

  input.value = "";
};

/* =====================================================================
   8. PEMUAT AWAL — cek sesi, muat pengaturan, lalu inisialisasi UI
   ===================================================================== */

// Penanda bahwa petugas sudah mengetik di halaman login.
//
// Blangko PSPP diambil dari /api/pspp (sekitar 1,7 MB) sebelum aplikasi
// siap, jadi ada jeda beberapa detik antara kolom login tampil dan
// bootstrap selesai. Tanpa penanda ini, isian yang diketik pada jeda
// tersebut ikut terhapus saat bootstrap mengosongkan form login.
(window as any).__sentraInputPengguna = false;
document.addEventListener(
  "input",
  () => {
    (window as any).__sentraInputPengguna = true;
  },
  true,
);

/* ---------------------------------------------------------------------
   Idle tracking — reset penghitung 10 menit pada setiap interaksi pengguna.

   Menggunakan throttle singkat agar tidak menulis ke localStorage terlalu
   sering (mousemove/scroll menembak sangat cepat).
   --------------------------------------------------------------------- */

function setupIdleTracking() {
  if ((window as any).__sentraIdleTracking === true) return;
  (window as any).__sentraIdleTracking = true;

  let terakhirDicatat = 0;
  const THROTTLE_MS = 1000; // tulis maks sekali/detik

  const reset = () => {
    if (!window.__sentraReady) return; // hanya lacak saat login
    const now = Date.now();
    if (now - terakhirDicatat < THROTTLE_MS) return;
    terakhirDicatat = now;
    simpanAktivitasTerakhir();
  };

  const events = ["click", "keydown", "keyup", "input", "scroll", "mousemove", "touchstart", "mousedown", "wheel"];
  events.forEach((ev) => {
    try {
      window.addEventListener(ev, reset, { passive: true });
      document.addEventListener(ev, reset, { passive: true });
    } catch {
      /* abaikan */
    }
  });

  // Saat kembali ke tab, segarkan aktivitas.
  try {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") reset();
    });
  } catch {
    /* abaikan */
  }
}

async function bootstrap() {
  setupIdleTracking();
  const originalOnload = window.__sentraOriginalOnload;

  // Selalu jalankan inisialisasi UI asli (jam, dropdown, lembar kerja).
  if (typeof originalOnload === "function") {
    try {
      originalOnload();
    } catch (error) {
      console.error("[sentra] inisialisasi UI gagal:", error);
    }
  }

  let sessionUser: any = null;
  // Cookie sesi `sentra_session` bersifat HttpOnly: tidak terlihat oleh
  // JavaScript (document.cookie), jadi pemeriksaan cookie di klien tidak dapat
  // dipakai untuk menentukan ada-tidaknya sesi. Selalu tanyakan ke server.
  // /api/auth/session menjawab 401 kalau tidak ada sesi (ditangani sebagai
  // sessionUser = null) dan tidak memicu pengalihan login.
  try {
    const result = await api.session();
    sessionUser = result.user;
  } catch {
    sessionUser = null;
  }

  // Muat tampilan halaman login (judul, deskripsi, identitas resmi).
  // Dipakai endpoint publik karena halaman login dibuka SEBELUM ada sesi.
  // Foto latar belakang halaman login diatur terpisah lewat endpoint publik
  // /api/login-background (lihat initLoginBackgroundSlideshow di bawah).
  try {
    const appearance = await api.getLoginAppearance();
    const heading = document.getElementById("displayLoginHeading");
    const desc = document.getElementById("displayLoginDesc");
    if (heading && appearance.login_heading) heading.textContent = appearance.login_heading;
    if (desc && appearance.login_desc) desc.textContent = appearance.login_desc;

    const state = window.appState;
    if (state) {
      state.loginIdentity = {
        instagram: appearance.login_instagram || "",
        youtube: appearance.login_youtube || "",
        website: appearance.login_website || "",
      };
    }

    if (typeof window.renderLoginIdentity === "function") window.renderLoginIdentity();
    if (typeof window.isiFormIdentitasLogin === "function") window.isiFormIdentitasLogin();

    // Foto latar login dipakai sebelum petugas masuk, jadi dimuat di sini
    // (endpoint publik) dan slideshow langsung berjalan di halaman login.
    await window.initLoginBackgroundSlideshow?.();
  } catch (error) {
    console.warn("[sentra] tampilan login belum tersedia (mungkin DB belum di-seed)");
  }

  const loginScreen = document.getElementById("loginScreen");
  const mainLayout = document.getElementById("mainAppLayout");

  // Refresh/halaman dibuka ulang TIDAK memulihkan sesi otomatis.
  //
  // Kalau server masih punya cookie sesi, akhiri sesi itu dan paksa
  // pengguna login ulang. Jadi refresh selalu kembali ke halaman login,
  // tidak langsung berada di dalam dashboard. (Penyimpanan autosave form
  // tetap dipakai untuk data isian, terpisah dari sesi login.)
  if (sessionUser) {
    try {
      await api.logout();
    } catch {
      /* sesi mungkin sudah berakhir; tetap tampilkan login */
    }
  }
  tandaiLogout();

  // Tidak ada session atau session ditutup karena refresh — tampilkan login.
  window.__sentraReady = false;
  mainLayout?.classList.add("hidden");
  loginScreen?.classList.remove("hidden");
  loginScreen?.classList.add("flex");

  // Form login selalu kosong dan tanpa pesan error saat aplikasi dibuka.
  //
  // Pengecualian: bila petugas sudah mulai mengetik sebelum pemuat awal
  // selesai (blangko PSPP masih diunduh), isiannya TIDAK dihapus supaya
  // tidak ada ketikan yang hilang.
  const loginUser = document.getElementById("loginUsername") as HTMLInputElement | null;
  const loginPass = document.getElementById("loginPassword") as HTMLInputElement | null;
  const sudahMengetik = (window as any).__sentraInputPengguna === true;
  if (loginUser && !sudahMengetik) loginUser.value = "";
  if (loginPass && !sudahMengetik) loginPass.value = "";
  document.getElementById("loginAlert")?.classList.add("hidden");

  // Kursor langsung siap di kolom username: alur pertama selalu login.
  window.setTimeout(() => loginUser?.focus(), 120);

  // Penanda untuk pengujian: pemuat awal benar-benar sudah selesai.
  (window as any).__sentraBootstrapSelesai = true;
}

/** Dipanggil oleh komponen React setelah markup terpasang di DOM. */
window.autoSaveForm = autoSaveForm;
window.restoreAutoSaveForm = restoreAutoSaveForm;
window.__sentraInit = bootstrap;
