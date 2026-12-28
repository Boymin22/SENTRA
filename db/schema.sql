-- =====================================================================
-- SENTRA — Bawaslu Kota Pasuruan
-- Skema Database D1 (Cloudflare)
-- Jalankan: npm run db:migrate:local  (lokal / dev)
--           npm run db:migrate:remote (produksi)
-- =====================================================================

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------------
-- 1. USERS — petugas yang bisa login ke sistem
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT    NOT NULL UNIQUE,
  password_hash TEXT    NOT NULL,
  nama          TEXT    NOT NULL,
  jabatan       TEXT    NOT NULL DEFAULT 'Petugas Pelayanan',
  role          TEXT    NOT NULL DEFAULT 'petugas',
  aktif         INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_users_username ON users (username);

-- ---------------------------------------------------------------------
-- 2. SESSIONS — sesi login (token disimpan sebagai hash)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sessions (
  token_hash  TEXT PRIMARY KEY,
  user_id     INTEGER NOT NULL,
  expires_at  TEXT    NOT NULL,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions (expires_at);

-- ---------------------------------------------------------------------
-- 3. DOCUMENTS — arsip dokumen (pelanggaran & sengketa)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS documents (
  id          TEXT    PRIMARY KEY,
  kategori    TEXT    NOT NULL CHECK (kategori IN ('pelanggaran', 'sengketa')),
  model       TEXT    NOT NULL,
  model_label TEXT    NOT NULL DEFAULT '',
  nomor       TEXT    NOT NULL DEFAULT '-',
  pelapor     TEXT    NOT NULL DEFAULT '-',
  penerima    TEXT    NOT NULL DEFAULT '-',
  tanggal     TEXT    NOT NULL DEFAULT '-',
  status      TEXT    NOT NULL DEFAULT 'DRAF'
                      CHECK (status IN ('DRAF', 'PROSES', 'SELESAI')),
  -- Seluruh isian formulir (key/field dinamis) disimpan sebagai JSON
  data_json   TEXT    NOT NULL DEFAULT '{}',
  -- Snapshot HTML lembar kerja F4 (untuk cetak apa adanya)
  snapshot_html TEXT,
  created_by  INTEGER,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_documents_kategori ON documents (kategori);
CREATE INDEX IF NOT EXISTS idx_documents_model    ON documents (model);
CREATE INDEX IF NOT EXISTS idx_documents_status   ON documents (status);
CREATE INDEX IF NOT EXISTS idx_documents_created  ON documents (created_at DESC);

-- ---------------------------------------------------------------------
-- 4. DOCUMENT_FILES — metadata berkas yang fisiknya ada di R2
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS document_files (
  id           TEXT    PRIMARY KEY,
  document_id  TEXT    NOT NULL,
  -- gambar bukti foto | video | dokumen tampilan | stempel
  jenis        TEXT    NOT NULL DEFAULT 'bukti'
                       CHECK (jenis IN ('bukti', 'video', 'dokumen', 'stempel')),
  nama_file    TEXT    NOT NULL,
  content_type TEXT    NOT NULL DEFAULT 'application/octet-stream',
  ukuran       INTEGER NOT NULL DEFAULT 0,
  r2_key       TEXT    NOT NULL UNIQUE,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (document_id) REFERENCES documents (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_files_document ON document_files (document_id);

-- ---------------------------------------------------------------------
-- 5. SETTINGS — pengaturan aplikasi (key/value)
--    Menyimpan kredensial tampilan login, teks login, mode stempel, dll.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- 6. STAFF_SIGNERS — daftar nama penanda tangan
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS staff_signers (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  nama       TEXT NOT NULL UNIQUE,
  jabatan    TEXT NOT NULL DEFAULT '',
  aktif      INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- 7. USER_EMAILS — email login & tujuan kode OTP
--    Dipisah dari tabel users agar migrasi aman dijalankan berulang
--    (CREATE TABLE IF NOT EXISTS, tanpa ALTER TABLE).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_emails (
  user_id    INTEGER PRIMARY KEY,
  email      TEXT NOT NULL COLLATE NOCASE UNIQUE,
  verified   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_user_emails_email
  ON user_emails (email COLLATE NOCASE);

-- ---------------------------------------------------------------------
-- 8. PASSWORD_RESET_OTPS — kode OTP lupa sandi
--    Yang disimpan hanya hash OTP, bukan kode mentahnya.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS password_reset_otps (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL,
  otp_hash   TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  attempts   INTEGER NOT NULL DEFAULT 0,
  used_at    TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_reset_otps_user
  ON password_reset_otps (user_id, created_at DESC);

-- ---------------------------------------------------------------------
-- 8b. RECOVERY_TOKENS — token sementara setelah verifikasi akun Google
--     Hanya hash token yang disimpan; berlaku singkat dan sekali pakai.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS recovery_tokens (
  token_hash TEXT PRIMARY KEY,
  email      TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at    TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_recovery_tokens_expires
  ON recovery_tokens (expires_at);

-- ---------------------------------------------------------------------
-- 9. EMAIL_RECIPIENTS — daftar penerima notifikasi email
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS email_recipients (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  nama       TEXT NOT NULL DEFAULT '',
  email      TEXT NOT NULL COLLATE NOCASE UNIQUE,
  aktif      INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_email_recipients_email
  ON email_recipients (email COLLATE NOCASE);
