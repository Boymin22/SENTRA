"use strict";
(() => {
  // src/lib/sentra-bridge.ts
  var api = {
    /** GET JSON dengan penanganan error yang seragam. */
    async json(url, options = {}) {
      const response = await fetch(url, {
        credentials: "same-origin",
        ...options,
        headers: {
          ...options.body instanceof FormData ? {} : { "Content-Type": "application/json" },
          ...options.headers ?? {}
        }
      });
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      if (!response.ok || !payload?.ok) {
        const bukanEndpointAuth = !url.startsWith("/api/auth/");
        if (response.status === 401 && bukanEndpointAuth) {
          const paksa = window.__sentraPaksaKeLogin;
          if (typeof paksa === "function") {
            paksa("Sesi Anda berakhir. Silakan login kembali untuk melanjutkan.");
          }
        }
        const message = payload?.message ?? `Permintaan gagal (${response.status})`;
        throw new Error(message);
      }
      return payload;
    },
    login: (username, password) => api.json("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password })
    }),
    logout: () => api.json("/api/auth/logout", { method: "POST" }),
    session: () => api.json("/api/auth/session"),
    /** Ganti username & password petugas yang sedang login. */
    changeCredentials: (payload) => api.json("/api/auth/credentials", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
    listDocuments: () => api.json("/api/documents"),
    saveDocument: (doc) => api.json("/api/documents", {
      method: "POST",
      body: JSON.stringify(doc)
    }),
    updateDocument: (id, patch) => api.json(`/api/documents/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch)
    }),
    deleteDocument: (id) => api.json(`/api/documents/${encodeURIComponent(id)}`, { method: "DELETE" }),
    uploadFile: (documentId, file, jenis = "bukti") => {
      const form = new FormData();
      form.append("file", file);
      form.append("documentId", documentId);
      form.append("jenis", jenis);
      return api.json("/api/upload", { method: "POST", body: form });
    },
    uploadStamp: (file) => {
      const form = new FormData();
      form.append("file", file);
      return api.json("/api/stamp", { method: "POST", body: form });
    },
    getSettings: () => api.json("/api/settings"),
    /** Daftar pegawai penerima laporan (tersimpan di tabel staff_signers). */
    listStaffSigners: () => api.json("/api/staff-signers").then((payload) => payload.signers ?? []),
    /** Tambah nama pegawai penerima laporan. */
    addStaffSigner: (nama, jabatan = "") => api.json("/api/staff-signers", {
      method: "POST",
      body: JSON.stringify({ nama, jabatan })
    }),
    /** Hapus (nonaktifkan) nama pegawai penerima laporan. */
    removeStaffSigner: (nama) => api.json(`/api/staff-signers?nama=${encodeURIComponent(nama)}`, { method: "DELETE" }),
    /** Tampilan halaman login (publik — dibutuhkan sebelum petugas masuk). */
    getLoginAppearance: () => api.json("/api/login-appearance").then(
      (payload) => payload.appearance ?? {}
    ),
    saveSettings: (settings) => api.json("/api/settings", {
      method: "PUT",
      body: JSON.stringify(settings)
    }),
    /** Foto latar halaman login (publik untuk dibaca, login untuk diubah). */
    listLoginBackgrounds: () => api.json("/api/login-background").then(
      (payload) => payload.photos ?? []
    ),
    uploadLoginBackgrounds: (files) => {
      const form = new FormData();
      files.forEach((file) => form.append("files", file));
      return api.json("/api/login-background", { method: "POST", body: form });
    },
    deleteLoginBackground: (id) => api.json("/api/login-background", {
      method: "DELETE",
      body: JSON.stringify({ id })
    })
  };
  window.sentraApi = api;
  function getAppState() {
    if (!window.appState) {
      throw new Error(
        "State aplikasi belum siap (app-core.js belum selesai dimuat)."
      );
    }
    return window.appState;
  }
  function toArchiveRecord(doc) {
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
      snapshotHtml: doc.snapshotHtml ?? null
    };
  }
  function setSentraAutosaveStatus(text, color = "#94a3b8") {
    let el = document.getElementById("sentraAutosaveStatus");
    if (!el) {
      const btn = document.querySelector('button[onclick*="saveDirectWorkspaceSheetToArchive"]');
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
    if (/Gagal|wajib/i.test(text) && typeof window.showToast === "function") window.showToast(text);
  }
  async function refreshArchivesFromD1() {
    try {
      const { documents } = await api.listDocuments();
      const records = documents.map(
        toArchiveRecord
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
          "Gagal memuat arsip dari database. Pastikan database sudah disiapkan."
        );
      }
    }
  }
  window.refreshArchivesFromD1 = refreshArchivesFromD1;
  window.handleLogin = async function handleLogin(event) {
    event.preventDefault();
    const usernameInput = document.getElementById(
      "loginUsername"
    );
    const passwordInput = document.getElementById(
      "loginPassword"
    );
    const alertBox = document.getElementById("loginAlert");
    const alertText = document.getElementById("loginAlertText");
    const username = usernameInput?.value.trim() ?? "";
    const password = passwordInput?.value ?? "";
    const showError = (message) => {
      alertBox?.classList.remove("hidden");
      if (alertText) alertText.textContent = message;
    };
    if (!username || !password) {
      showError("Username dan password wajib diisi.");
      (username ? passwordInput : usernameInput)?.focus();
      return;
    }
    const tombol = document.querySelector(
      "#loginScreen form button[type='submit']"
    );
    const labelAsli = tombol?.innerHTML;
    if (tombol) {
      tombol.disabled = true;
      tombol.classList.add("opacity-70", "cursor-wait");
      tombol.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin mr-2"></i>Memeriksa\u2026';
    }
    const pulihkanTombol = () => {
      if (!tombol) return;
      tombol.disabled = false;
      tombol.classList.remove("opacity-70", "cursor-wait");
      if (labelAsli !== void 0) tombol.innerHTML = labelAsli;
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
      await refreshArchivesFromD1();
      if (typeof window.muatPengaturanStempel === "function") {
        await window.muatPengaturanStempel();
      }
      if (typeof window.muatDaftarPegawai === "function") {
        await window.muatDaftarPegawai();
      }
    } catch (error) {
      showError(error.message || "Username atau password tidak sesuai.");
      passwordInput?.focus();
      passwordInput?.select();
    } finally {
      pulihkanTombol();
    }
  };
  var KEY_AUTOSAVE_PREFIX = "sentra_autosave_";
  var autoSaveTimer = null;
  function autoSaveForm(modelCode) {
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(function() {
      try {
        const host = document.getElementById("laporanStructuredForm");
        if (!host) return;
        const data = {};
        host.querySelectorAll("[data-form-field]").forEach(function(el) {
          const key = el.getAttribute("data-form-field");
          if (key) data[key] = el.value || "";
        });
        const wadahKeys = ["wadah_nomor", "wadah_pelapor", "wadah_tanggal", "wadah_penerima"];
        wadahKeys.forEach(function(k) {
          const el = document.getElementById(k);
          if (el) data["wadah_" + k] = el.value || "";
        });
        if (Object.keys(data).length > 0) {
          localStorage.setItem(KEY_AUTOSAVE_PREFIX + modelCode, JSON.stringify(data));
        }
      } catch (e) {
      }
    }, 800);
  }
  function restoreAutoSaveForm(modelCode) {
    try {
      const raw = localStorage.getItem(KEY_AUTOSAVE_PREFIX + modelCode);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object") return false;
      const host = document.getElementById("laporanStructuredForm");
      if (host) {
        host.querySelectorAll("[data-form-field]").forEach(function(el) {
          const key = el.getAttribute("data-form-field");
          if (key && data[key] !== void 0) {
            el.value = data[key];
            if (typeof window.syncStructuredFieldToSheet === "function") {
              window.syncStructuredFieldToSheet(el);
            }
          }
        });
      }
      const wadahKeys = ["wadah_nomor", "wadah_pelapor", "wadah_tanggal", "wadah_penerima"];
      wadahKeys.forEach(function(k) {
        const el = document.getElementById(k);
        if (el && data["wadah_" + k] !== void 0) {
          el.value = data["wadah_" + k];
        }
      });
      return true;
    } catch (e) {
      return false;
    }
  }
  function bersihkanFormulirSetelahSimpan(modelCode) {
    try {
      if (autoSaveTimer) {
        clearTimeout(autoSaveTimer);
        autoSaveTimer = null;
      }
      const kunci = KEY_AUTOSAVE_PREFIX + (modelCode ?? "");
      try {
        localStorage.removeItem(kunci);
      } catch {
      }
      const host = document.getElementById("laporanStructuredForm");
      host?.querySelectorAll("[data-form-field]").forEach(function(el) {
        if (el.type === "checkbox" || el.type === "radio") {
          el.checked = false;
        } else if (el.tagName === "SELECT") {
          el.value = "";
          if (el.selectedIndex < 0) el.selectedIndex = 0;
        } else {
          el.value = "";
        }
      });
      const container = document.getElementById("directDocumentWorkspaceContainer");
      container?.querySelectorAll("[data-field]").forEach(function(el) {
        el.innerHTML = "";
        el.removeAttribute("data-kosong");
        el.classList.remove("data-kosong");
      });
      const editorFrame = document.getElementById("psppEditorFrame");
      editorFrame?.contentWindow?.postMessage({ type: "SENTRA_PSPP_EDITOR_CLEAR" }, "*");
      ["wadah_nomor", "wadah_pelapor", "wadah_tanggal", "wadah_penerima"].forEach(function(id) {
        const el = document.getElementById(id);
        if (!el) return;
        el.value = "";
      });
      document.querySelectorAll('input[type="file"]').forEach(function(el) {
        el.value = "";
      });
      document.querySelectorAll("[data-sentra-status]").forEach(function(el) {
        el.removeAttribute("data-sentra-status");
      });
      host?.querySelectorAll(".sentra-status-btn").forEach(function(el) {
        el.classList.remove("aktif");
        el.setAttribute("aria-pressed", "false");
      });
      const state = getAppState();
      if (state) {
        state.evidenceImages = [];
        state.evidenceVideoDriveLink = "";
        const evidenceVideo = document.getElementById("evidence_video_drive_link");
        if (evidenceVideo) evidenceVideo.value = "";
        const preview = document.getElementById("evidenceImagesPreviewList");
        if (preview) preview.innerHTML = "";
      }
      if (typeof window.renderEvidenceImageThumbnails === "function") {
        window.renderEvidenceImageThumbnails();
      }
      if (typeof window.refreshPelaporStatus === "function") {
        window.refreshPelaporStatus();
      }
      if (typeof window.renderFormStepFlow === "function") {
        window.renderFormStepFlow();
      }
      try {
        localStorage.removeItem(kunci);
      } catch {
      }
    } catch {
    }
  }
  var IDLE_TIMEOUT_MS = 10 * 60 * 1e3;
  var KEY_LAST_ACTIVITY = "sentra_last_activity";
  var KEY_SESSION_ACTIVE = "sentra_session_active";
  function simpanAktivitasTerakhir() {
    try {
      localStorage.setItem(KEY_LAST_ACTIVITY, String(Date.now()));
    } catch {
    }
  }
  function tandaiLogin() {
    try {
      localStorage.setItem(KEY_SESSION_ACTIVE, "1");
    } catch {
    }
    simpanAktivitasTerakhir();
  }
  function tandaiLogout() {
    try {
      localStorage.removeItem(KEY_SESSION_ACTIVE);
      localStorage.removeItem(KEY_LAST_ACTIVITY);
    } catch {
    }
  }
  function tampilkanLogin(pesan) {
    window.__sentraReady = false;
    tandaiLogout();
    if (typeof window.closeLogoutModal === "function") window.closeLogoutModal();
    document.getElementById("mainAppLayout")?.classList.add("hidden");
    const loginScreen = document.getElementById("loginScreen");
    loginScreen?.classList.remove("hidden");
    loginScreen?.classList.add("flex");
    const loginUser = document.getElementById("loginUsername");
    const loginPass = document.getElementById("loginPassword");
    if (loginUser) loginUser.value = "";
    if (loginPass) loginPass.value = "";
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
    window.setTimeout(() => loginUser?.focus(), 120);
    if (typeof window.showToast === "function") {
      window.showToast(pesan ?? "Anda telah keluar dari aplikasi.");
    }
  }
  window.__sentraPaksaKeLogin = (pesan) => {
    if (window.__sentraReady === false) return;
    tampilkanLogin(pesan);
  };
  window.confirmLogout = async function confirmLogout() {
    try {
      if (typeof window.saveDirectWorkspaceSheetToArchive === "function") {
        await window.saveDirectWorkspaceSheetToArchive({ silent: true, auto: true });
      }
    } catch (e) {
      console.error("[sentra] simpan sebelum logout gagal:", e);
    }
    try {
      await api.logout();
    } catch (error) {
      console.error("[sentra] logout gagal:", error);
    }
    tampilkanLogin();
  };
  var __sentraAutoSaveTimer = null;
  var __sentraAutoSaveInFlight = false;
  var __sentraAutoSavePending = false;
  async function __jalankanSimpanArsipInternal(options) {
    const silent = options?.silent === true;
    const auto = options?.auto === true;
    const modelCode = getAppState().activeFormModel;
    const nilai = (id) => document.getElementById(id)?.value.trim() || "";
    let nomorW = nilai("wadah_nomor");
    let pelaporW = nilai("wadah_pelapor");
    if (auto) {
      const snap = window.__sentraLastEditorSnapshot;
      const d = snap && typeof snap.data === "object" ? snap.data : {};
      if (!nomorW || nomorW === "-") {
        nomorW = String(d.nomor || d.nomor_reg || d.nomor_tbpl || d.nomor_tt || d.reg_1 || d.no_registrasi || (modelCode || "DOC") + "/AUTO/" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)).trim();
        const ne = document.getElementById("wadah_nomor");
        if (ne && !ne.value.trim()) ne.value = nomorW;
      }
      if (!pelaporW || pelaporW === "-") {
        pelaporW = String(d.pelapor_nama || d.nama || d.p1_nama || d.nama_pemohon || d.nama_pelapor || d.yang_menerima || "Belum diisi").trim();
        const pe = document.getElementById("wadah_pelapor");
        if (pe && !pe.value.trim()) pe.value = pelaporW;
      }
    }
    const fieldKosong = [["Nomor Formulir / Surat", nomorW], ["Nama Pelapor / Pemohon", pelaporW]].filter(([, v]) => !v || v === "-").map(([k]) => k);
    if (fieldKosong.length > 0) {
      if (auto) setSentraAutosaveStatus(`Isi ${fieldKosong.join(" & ")} untuk simpan otomatis`, "#f59e0b");
      if (!auto && !silent && typeof window.showToast === "function") window.showToast(`${fieldKosong.join(" dan ")} wajib diisi sebelum dokumen disimpan.`);
      return void 0;
    }
    const nomor = nilai("wadah_nomor") || nomorW || "-";
    const pelapor = nilai("wadah_pelapor") || pelaporW || "-";
    const tanggal = nilai("wadah_tanggal") || "-";
    const penerima = nilai("wadah_penerima") || "-";
    const editorSnapshot = window.__sentraLastEditorSnapshot;
    const editorSnapshotCocok = editorSnapshot && String(editorSnapshot.form || "").toUpperCase() === String(modelCode ?? "").toUpperCase() && typeof editorSnapshot.html === "string" && editorSnapshot.html.trim() !== "";
    const snapshotHTML = editorSnapshotCocok ? editorSnapshot.html : typeof window.getCurrentDirectWorkspaceSnapshotHTML === "function" ? window.getCurrentDirectWorkspaceSnapshotHTML() : null;
    const dataEditor = editorSnapshotCocok && editorSnapshot.data && typeof editorSnapshot.data === "object" ? editorSnapshot.data : {};
    const category = typeof window.getCategoryForModel === "function" ? window.getCategoryForModel(modelCode ?? "") : "pelanggaran";
    const payload = {
      category,
      model: modelCode,
      modelLabel: typeof window.getModelLabelByCode === "function" ? window.getModelLabelByCode(modelCode ?? "") : modelCode ?? "",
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
        directSheetHTML: snapshotHTML
      },
      snapshotHtml: snapshotHTML
    };
    const orangSama = (a, b) => {
      const rapikan = (v) => String(v ?? "").toLowerCase().replace(/\s+/g, " ").trim();
      return rapikan(a.category) === rapikan(b.category) && rapikan(a.pelapor) === rapikan(b.pelapor);
    };
    const bolehCocokkan = pelapor !== "-" && pelapor.trim() !== "" && nomor !== "-" && nomor.trim() !== "";
    const targetUpdate = bolehCocokkan ? getAppState().archives.find(
      (rec) => orangSama(rec, payload) && String(rec.model) === String(modelCode) && String(rec.nomor || "") === String(nomor)
    ) : void 0;
    try {
      let saved = null;
      if (targetUpdate?.id) {
        const { document: updated } = await api.updateDocument(targetUpdate.id, {
          ...payload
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
      if (auto) {
        setSentraAutosaveStatus(`Tersimpan otomatis ke Arsip ${(/* @__PURE__ */ new Date()).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}`, "#16a34a");
        if (typeof window.renderFormStepFlow === "function") window.renderFormStepFlow();
        return saved;
      }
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
        window.showToast(`Gagal menyimpan: ${error.message}`);
      }
      return void 0;
    }
  }
  window.saveDirectWorkspaceSheetToArchive = async function saveDirectWorkspaceSheetToArchive(options) {
    const auto = options?.auto === true;
    if (auto) {
      if (__sentraAutoSaveInFlight) {
        __sentraAutoSavePending = true;
        return void 0;
      }
      __sentraAutoSaveInFlight = true;
      try {
        const res = await __jalankanSimpanArsipInternal({ silent: true, auto: true });
        return res;
      } finally {
        __sentraAutoSaveInFlight = false;
        if (__sentraAutoSavePending) {
          __sentraAutoSavePending = false;
          void window.saveDirectWorkspaceSheetToArchive?.({ silent: true, auto: true });
        }
      }
    }
    return __jalankanSimpanArsipInternal({ silent: options?.silent === true, auto: false });
  };
  window.scheduleSentraArchiveAutosave = function scheduleSentraArchiveAutosave() {
    if (__sentraAutoSaveTimer) clearTimeout(__sentraAutoSaveTimer);
    __sentraAutoSaveTimer = setTimeout(() => {
      __sentraAutoSaveTimer = null;
      setSentraAutosaveStatus("Menyimpan otomatis ke Arsip...", "#64748b");
      void window.saveDirectWorkspaceSheetToArchive?.({ silent: true, auto: true });
    }, 2500);
  };
  window.deleteArchiveRecord = async function deleteArchiveRecord(id) {
    try {
      await api.deleteDocument(id);
      await refreshArchivesFromD1();
      if (typeof window.showToast === "function") {
        window.showToast("Arsip berhasil dihapus.");
      }
    } catch (error) {
      if (typeof window.showToast === "function") {
        window.showToast(`Gagal menghapus: ${error.message}`);
      }
    }
  };
  window.deletePersonArchives = async function deletePersonArchives(category, nama) {
    const rapikan = (nilai) => {
      const teks = String(nilai ?? "").trim();
      const tampil = !teks || teks === "-" ? "Tanpa Nama Pelapor" : teks;
      return tampil.toLowerCase().replace(/\s+/g, " ");
    };
    const sasaran = rapikan(nama);
    const ids = (getAppState().archives ?? []).filter(
      (r) => String(r.category ?? "") === String(category ?? "") && rapikan(r.pelapor) === sasaran
    ).map((r) => r.id);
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
          ids.length > 1 ? `${ids.length} berkas milik ${nama} berhasil dihapus.` : `Berkas milik ${nama} berhasil dihapus.`
        );
      }
    } catch (error) {
      console.error("[sentra] hapus semua berkas orang gagal:", error);
      await refreshArchivesFromD1();
      if (typeof window.showToast === "function") {
        window.showToast(`Gagal menghapus: ${error.message}`);
      }
    }
  };
  window.saveLoginTextSettings = async function saveLoginTextSettings() {
    const get = (...ids) => {
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && typeof el.value === "string") return el.value;
      }
      return "";
    };
    const headingBaru = get("settingLoginHeading", "settingsLoginHeading");
    const descBaru = get("settingLoginDesc", "settingsLoginDesc");
    try {
      await api.saveSettings({
        login_heading: headingBaru,
        login_desc: descBaru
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
        window.showToast(`Gagal menyimpan: ${error.message}`);
      }
    }
  };
  var LOGIN_SLIDE_TIMER = null;
  function escapeAtribut(nilai) {
    return String(nilai).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  window.renderLoginBackgroundSettings = async function renderLoginBackgroundSettings() {
    const list = document.getElementById("loginBgSettingsList");
    const count = document.getElementById("loginBgCount");
    if (!list) return;
    try {
      const photos = await api.listLoginBackgrounds();
      if (count) count.textContent = `${photos.length} / 10 foto`;
      if (photos.length === 0) {
        list.innerHTML = '<p class="text-xs text-slate-400 md:col-span-5">Belum ada foto. Tambahkan 1-10 foto untuk ditampilkan bergantian di halaman login.</p>';
        return;
      }
      list.innerHTML = photos.map(
        (f) => `
        <div class="relative rounded border border-slate-300 overflow-hidden bg-slate-100">
          <img src="${escapeAtribut(f.url)}" alt="${escapeAtribut(f.name)}" class="w-full h-28 object-cover">
          <button type="button" onclick="hapusLoginBackground('${escapeAtribut(f.id)}')"
            class="absolute top-1 right-1 w-6 h-6 rounded bg-red-600 text-white text-xs font-bold hover:bg-red-700"
            title="Hapus foto">&times;</button>
          <div class="px-2 py-1 text-[10px] text-slate-600 truncate" title="${escapeAtribut(f.name)}">${escapeAtribut(f.name)}</div>
        </div>`
      ).join("");
    } catch (error) {
      list.innerHTML = `<p class="text-xs text-red-500 md:col-span-5">Gagal memuat foto: ${escapeAtribut(error.message)}</p>`;
    }
  };
  window.handleLoginBackgroundUpload = async function handleLoginBackgroundUpload(event) {
    const button = event?.target?.closest("button");
    const input = document.getElementById("settingLoginBgFiles") ?? null;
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
      const hasil = await api.uploadLoginBackgrounds(files);
      if (input) input.value = "";
      if (typeof window.showToast === "function") {
        window.showToast(`${hasil.count ?? files.length} foto latar login berhasil ditambahkan.`);
      }
      await window.renderLoginBackgroundSettings?.();
      await window.initLoginBackgroundSlideshow?.();
    } catch (error) {
      if (typeof window.showToast === "function") {
        window.showToast(`Gagal menambah foto: ${error.message}`);
      }
    } finally {
      button?.removeAttribute("disabled");
    }
  };
  window.hapusLoginBackground = async function hapusLoginBackground(id) {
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
        window.showToast(`Gagal menghapus: ${error.message}`);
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
    let photos = [];
    try {
      photos = await api.listLoginBackgrounds();
    } catch {
      photos = [];
    }
    const state = getAppState();
    state.loginBackgrounds = photos;
    layer.innerHTML = photos.map(
      (f, i) => `<img src="${escapeAtribut(f.url)}" alt="" class="${i === 0 ? "aktif" : ""}">`
    ).join("");
    const gambar = Array.from(layer.querySelectorAll("img"));
    if (gambar.length <= 1) return;
    let aktif = 0;
    LOGIN_SLIDE_TIMER = setInterval(() => {
      gambar[aktif]?.classList.remove("aktif");
      aktif = (aktif + 1) % gambar.length;
      gambar[aktif]?.classList.add("aktif");
    }, 5e3);
  };
  window.handleEvidenceImageUpload = async function handleEvidenceImageUpload(event) {
    const input = event.target;
    const files = Array.from(input.files ?? []);
    if (files.length === 0) return;
    const state = getAppState();
    if (!state.evidenceImages) {
      state.evidenceImages = [];
    }
    let selesai = 0;
    for (const file of files) {
      const reader = new FileReader();
      reader.onload = function(e) {
        state.evidenceImages.push({
          name: file.name,
          dataUrl: String(e.target?.result ?? "")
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
      reader.onerror = function() {
        if (typeof window.showToast === "function") {
          window.showToast(`Upload gagal: ${file.name}`);
        }
      };
      reader.readAsDataURL(file);
    }
    input.value = "";
  };
  window.__sentraInputPengguna = false;
  document.addEventListener(
    "input",
    () => {
      window.__sentraInputPengguna = true;
    },
    true
  );
  function setupIdleTracking() {
    if (window.__sentraIdleTracking === true) return;
    window.__sentraIdleTracking = true;
    let terakhirDicatat = 0;
    const THROTTLE_MS = 1e3;
    const reset = () => {
      if (!window.__sentraReady) return;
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
      }
    });
    try {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reset();
      });
    } catch {
    }
  }
  async function bootstrap() {
    setupIdleTracking();
    const originalOnload = window.__sentraOriginalOnload;
    if (typeof originalOnload === "function") {
      try {
        originalOnload();
      } catch (error) {
        console.error("[sentra] inisialisasi UI gagal:", error);
      }
    }
    let sessionUser = null;
    try {
      const result = await api.session();
      sessionUser = result.user;
    } catch {
      sessionUser = null;
    }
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
          website: appearance.login_website || ""
        };
      }
      if (typeof window.renderLoginIdentity === "function") window.renderLoginIdentity();
      if (typeof window.isiFormIdentitasLogin === "function") window.isiFormIdentitasLogin();
      await window.initLoginBackgroundSlideshow?.();
    } catch (error) {
      console.warn("[sentra] tampilan login belum tersedia (mungkin DB belum di-seed)");
    }
    const loginScreen = document.getElementById("loginScreen");
    const mainLayout = document.getElementById("mainAppLayout");
    if (sessionUser) {
      try {
        await api.logout();
      } catch {
      }
    }
    tandaiLogout();
    window.__sentraReady = false;
    mainLayout?.classList.add("hidden");
    loginScreen?.classList.remove("hidden");
    loginScreen?.classList.add("flex");
    const loginUser = document.getElementById("loginUsername");
    const loginPass = document.getElementById("loginPassword");
    const sudahMengetik = window.__sentraInputPengguna === true;
    if (loginUser && !sudahMengetik) loginUser.value = "";
    if (loginPass && !sudahMengetik) loginPass.value = "";
    document.getElementById("loginAlert")?.classList.add("hidden");
    window.setTimeout(() => loginUser?.focus(), 120);
    window.__sentraBootstrapSelesai = true;
  }
  window.autoSaveForm = autoSaveForm;
  window.restoreAutoSaveForm = restoreAutoSaveForm;
  window.__sentraInit = bootstrap;
})();
