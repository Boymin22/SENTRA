-- =====================================================================
-- SENTRA — Seed data awal
-- Jalankan: npm run db:seed:local   (dev)
--           npm run db:seed:remote  (produksi)
--
-- Login default:
--   username : admin_sentra
--   password : bawaslu2026
--
-- Password di-hash dengan PBKDF2-SHA256 (100.000 iterasi).
-- =====================================================================

-- ---------------------------------------------------------------------
-- USERS
-- ---------------------------------------------------------------------
INSERT INTO users (username, password_hash, nama, jabatan, role, aktif)
VALUES (
  'admin_sentra',
  'pbkdf2$100000$6NouoeOKAXeZej7lkRz31g==$EB6W/wBWY0G2r8JQf6fFilNW4ent8nuZOMK9m6C/4Fc=',
  'Admin SENTRA',
  'Petugas Pelayanan',
  'admin',
  1
)
ON CONFLICT (username) DO NOTHING;

-- ---------------------------------------------------------------------
-- SETTINGS — tampilan & teks halaman login
-- ---------------------------------------------------------------------
INSERT INTO settings (key, value) VALUES
  ('login_heading',
   'Pelayanan Administrasi Penanganan Pelanggaran dan Penyelesaian Sengketa Pemilu'),
  ('login_desc',
   'Portal internal petugas Bawaslu Kota Pasuruan untuk pencatatan laporan, pembuatan tanda bukti penyampaian maupun perbaikan laporan (Model B.1, B.3, B.3.1, B.4), registrasi sengketa, serta pengelolaan arsip dokumen secara terstruktur.'),
  ('stamp_mode', 'box'),
  ('evidence_video_drive_link',
   'https://drive.google.com/drive/folders/1BawasluPasuruanBuktiVideo'),
  -- Foto pimpinan resmi halaman login. Berkas gambarnya tersedia pada
  -- public/foto pimpinan.png; petugas tetap dapat mengganti atau menghapusnya
  -- melalui menu Pengaturan (foto disimpan sebagai JSON di `login_leaders`).
  ('login_leaders', '{"gambar":"/foto%20pimpinan.png","keterangan":""}'),
  ('login_instagram', ''),
  ('login_youtube', ''),
  ('login_website', ''),
  -- Email & notifikasi. Alamat penerima dikelola lewat Pengaturan.
  ('email_sender_name', 'SENTRA Bawaslu Kota Pasuruan'),
  ('email_notify_documents', '1')
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------
-- DOCUMENTS — 5 arsip contoh (sama seperti di versi HTML statis)
-- created_by diambil lewat subquery agar tidak bergantung pada nilai id,
-- karena AUTOINCREMENT bisa melanjutkan penomoran setelah data direset.
-- ---------------------------------------------------------------------
INSERT INTO documents
  (id, kategori, model, model_label, nomor, pelapor, penerima, tanggal, status, data_json, created_by)
VALUES
  ('rec_b1_default', 'pelanggaran', 'B1',
   'Formulir Model B.1 (Laporan)',
   '001/LP/PL/Kota-Pasuruan/16.05/XI/2026',
   'Budi Santoso, S.Sos.', '', 'Senin, 2 November 2026',
   'DRAF', '{}', (SELECT id FROM users WHERE username = 'admin_sentra')),

  ('rec_b3_default', 'pelanggaran', 'B3',
   'Formulir Model B.3 (Bukti Penyampaian)',
   '001/TBPL/PL/Kota-Pasuruan/16.05/XI/2026',
   'Budi Santoso, S.Sos.', '', 'Senin, 2 November 2026',
   'DRAF', '{}', (SELECT id FROM users WHERE username = 'admin_sentra')),

  ('rec_b31_default', 'pelanggaran', 'B3_1',
   'Formulir Model B.3.1 (Perbaikan)',
   '001/TBPL-P/PL/Kota-Pasuruan/16.05/XI/2026',
   'Budi Santoso, S.Sos.', '', 'Senin, 2 November 2026',
   'DRAF', '{}', (SELECT id FROM users WHERE username = 'admin_sentra')),

  ('rec_b4_default', 'pelanggaran', 'B4',
   'Formulir Model B.4 (Pencabutan)',
   '001/TBPL/PL/Kota-Pasuruan/16.05/XI/2026',
   'Budi Santoso, S.Sos.', '-', 'Pasuruan, 2 November 2026',
   'DRAF', '{}', (SELECT id FROM users WHERE username = 'admin_sentra'))
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------
-- STAFF_SIGNERS — penanda tangan default
-- Hanya disisipkan jika belum ada (kolom `nama` dibuat unik agar aman
-- dijalankan berulang kali / idempoten).
-- ---------------------------------------------------------------------
INSERT INTO staff_signers (nama, jabatan, aktif) VALUES
  ('Achmad Zubaidi, S.H.', 'Koordinator Sekretariat', 1),
  ('Budi Santoso, S.Sos.', 'Petugas Pelayanan', 1)
ON CONFLICT (nama) DO NOTHING;
