/**
 * Data contoh untuk lab renderer dokumen.
 *
 * Dipakai halaman /dev/paper-lab dan tes Playwright. Sengaja berisi teks
 * panjang pada kolom uraian/alasan agar masalah overflow cepat terlihat.
 */

export interface PaperSample {
  model: string;
  label: string;
  /** Teks yang wajib muncul di pratinjau. */
  mustContain: string;
  data: Record<string, string>;
}

const B1: PaperSample = {
  model: "B1",
  label: "B.1 — Formulir Laporan",
  mustContain: "Ahmad Contoh",
  data: {
    nomor: "001/LP/PL/Kota-Pasuruan/2026",
    pelapor_nama: "Ahmad Contoh",
    pelapor_ttl: "Pasuruan, 1 Januari 1990",
    pelapor_jk: "Laki-laki",
    pelapor_pekerjaan: "Swasta",
    pelapor_wni: "WNI",
    pelapor_alamat: "Jl. Contoh No. 12, Kota Pasuruan",
    pelapor_hp: "0812-3456-7890",
    pelapor_email: "ahmad@example.com",
    terlapor_nama: "Terlapor Contoh",
    terlapor_hp: "0813-1111-2222",
    terlapor_alamat: "Jl. Terlapor No. 5",
    peristiwa_nama: "Dugaan pelanggaran Pemilu",
    peristiwa_tempat: "Kantor KPU Kota Pasuruan",
    peristiwa_tgl_kejadian: "Senin, 12 Januari 2026",
    peristiwa_tgl_diketahui: "Selasa, 13 Januari 2026",
    saksi1_nama: "Saksi Satu",
    saksi1_hp: "0811-1111-1111",
    saksi1_alamat: "Jl. Saksi Satu No. 1",
    saksi2_nama: "Saksi Dua",
    saksi2_hp: "0811-2222-2222",
    saksi2_alamat: "Jl. Saksi Dua No. 2",
    saksi3_nama: "Saksi Tiga",
    saksi3_hp: "0811-3333-3333",
    saksi3_alamat: "Jl. Saksi Tiga No. 3",
    bukti_a: "Salinan surat keputusan",
    bukti_b: "Dokumentasi foto kegiatan",
    uraian:
      "Pada hari Senin, 12 Januari 2026, terjadi dugaan pelanggaran administrasi " +
      "Pemilu di Kantor KPU Kota Pasuruan. Pelapor melihat dan mencatat kejadian " +
      "tersebut, kemudian menyampaikan laporan ini disertai bukti-bukti yang relevan. " +
      "Uraian ini sengaja dibuat panjang untuk menguji apakah teks tetap berada di " +
      "dalam kertas dan tidak menabrak bagian tanda tangan di bawahnya.",
    dilaporkan_di: "Kota Pasuruan",
    dilaporkan_pukul: "10.00 WIB",
    tanggal: "Rabu, 14 Januari 2026",
    dilaporkan_tgl: "Rabu, 14 Januari 2026",
    penerima: "Petugas Penerima",
    ttd_penerima: "Petugas Penerima",
    ttd_pelapor: "Ahmad Contoh",
  },
};

const B3: PaperSample = {
  model: "B3",
  label: "B.3 — Tanda Bukti Penyampaian Laporan",
  mustContain: "Ahmad Contoh",
  data: {
    nomor: "002/TBPL/2026",
    pelapor: "Ahmad Contoh",
    nama: "Ahmad Contoh",
    pelapor_nama: "Ahmad Contoh",
    ttl: "Pasuruan, 1 Januari 1990",
    hp: "0812-3456-7890",
    alamat: "Jl. Contoh No. 12, Kota Pasuruan",
    waktu: "10.00 WIB",
    tanggal: "Rabu, 14 Januari 2026",
    haritgl: "Rabu, 14 Januari 2026",
    dok1: "Formulir Laporan Model B.1",
    dok1_bentuk: "Formulir Laporan Model B.1",
    dok1_jml: "1 Rangkap",
    bukti_a: "Salinan surat keputusan",
    dok2_bentuk: "Salinan surat keputusan",
    dok2_jml: "1 Bundel",
    bukti_b: "Dokumentasi foto kegiatan",
    dok3_bentuk: "Dokumentasi foto kegiatan",
    dok3_jml: "1 Lembar",
    tempat_tgl_ttd: "Pasuruan, 14 Januari 2026",
    penerima: "Petugas Penerima",
    ttd_penerima: "Petugas Penerima",
  },
};

const B3_1: PaperSample = {
  ...B3,
  model: "B3_1",
  label: "B.3.1 — Tanda Bukti Perbaikan Laporan",
  data: {
    ...B3.data,
    dok1: "Dokumen Perbaikan Kelengkapan Laporan",
    dok1_bentuk: "Dokumen Perbaikan Kelengkapan Laporan",
    dok1_jml: "1 (satu) berkas",
    bukti_a: "Alat Bukti Tambahan",
    dok2_bentuk: "Alat Bukti Tambahan",
    dok2_jml: "1 (satu) berkas",
    bukti_b: "",
    dok3_bentuk: "",
    dok3_jml: "",
  },
};

const B4: PaperSample = {
  model: "B4",
  label: "B.4 — Pencabutan Laporan",
  mustContain: "kekeluargaan",
  data: {
    di_tempat: "Kota Pasuruan",
    hari_lapor: "Rabu",
    tanggal: "14 Januari 2026",
    tgl_lapor: "14 Januari 2026",
    nomor: "002/TBPL/2026",
    nomor_tbpl: "002/TBPL/2026",
    alasan:
      "Pelapor mencabut laporan karena telah menyelesaikan permasalahan secara " +
      "kekeluargaan dan tidak akan melanjutkan proses laporan ini. Alasan ini " +
      "ditulis panjang untuk memastikan paragraf tetap rapi di dalam kertas F4.",
    tempat_tgl_ttd: "Pasuruan, 15 Januari 2026",
    pelapor: "Ahmad Contoh",
    pelapor_nama: "Ahmad Contoh",
    ttd_pelapor: "Ahmad Contoh",
  },
};

const PSPP1: PaperSample = {
  model: "PSPP1",
  label: "PSPP 1 — Permohonan Penyelesaian Sengketa",
  mustContain: "Pemohon Contoh",
  data: {
    nomor: "001/PSPP/KOTA/2026",
    lampiran: "1 berkas",
    pspp1_id_1: "Pemohon Contoh",
    pspp1_id_2: "WNI",
    pspp1_id_3: "Jl. Pemohon No. 10, Kota Pasuruan",
    pspp1_id_4: "0812-0000-1111",
    pspp1_id_5: "pemohon@example.com",
    pspp1_id_6: "KPU Kota Pasuruan",
    pspp1_id_7: "Lembaga Penyelenggara Pemilu",
    pspp1_id_8: "Jl. Termohon No. 2, Kota Pasuruan",
    pspp1_id_9: "0812-0000-2222",
    pspp1_id_10: "termohon@example.com",
    pspp1_partai: "Partai Contoh",
    pspp1_surat_kuasa_nomor: "01/SK/2026",
    pspp1_surat_kuasa_tanggal: "10 Januari 2026",
    pspp1_kuasa_1: "Kuasa Satu",
    pspp1_kuasa_2: "Kuasa Dua",
    pspp1_kuasa_3: "Kuasa Tiga",
    pspp1_advokat_kedudukan: "Kota Pasuruan",
    pspp1_advokat_alamat: "Jl. Advokat No. 7",
    pspp1_advokat_telp: "0812-0000-3333",
    pspp1_advokat_nomor: "01/ADV/2026",
    pspp1_advokat_email: "advokat@example.com",
    pspp1_objek_nomor: "123/KPU/2026",
    pspp1_objek_tahun: "2026",
    pspp1_objek_tentang: "Keputusan penetapan peserta Pemilu",
    pspp1_objek_tanggal: "5 Januari 2026",
    pspp1_termohon_kedudukan: "Kota Pasuruan",
    pspp1_termohon_alamat: "Jl. Termohon No. 2, Kota Pasuruan",
    pspp1_termohon_telp: "0812-0000-2222",
    pspp1_bagian_2:
      "Bawaslu Kota Pasuruan berwenang memeriksa dan memutus permohonan penyelesaian sengketa proses Pemilu sesuai ketentuan peraturan perundang-undangan.",
    pspp1_bagian_3:
      "Pemohon memiliki kedudukan hukum sebagai pihak yang dirugikan secara langsung oleh Keputusan KPU Kota Pasuruan.",
    pspp1_bagian_4:
      "Termohon memiliki kedudukan hukum sebagai penyelenggara Pemilu yang mengeluarkan objek sengketa.",
    pspp1_bagian_5:
      "Permohonan diajukan dalam tenggat waktu yang ditentukan setelah Pemohon mengetahui Keputusan KPU Kota Pasuruan.",
    pspp1_bagian_6:
      "Pokok permohonan adalah permintaan agar Majelis Adjudikasi memeriksa objek sengketa sebagaimana diuraikan Pemohon.",
    pspp1_bagian_7:
      "Alasan permohonan didasarkan pada keputusan yang dinilai merugikan hak Pemohon dalam tahapan Pemilu.",
    pspp1_bagian_8:
      "Meminta Majelis Adjudikasi menerima permohonan dan memeriksa objek sengketa sesuai ketentuan.",
    pspp1_kota_tanggal: "Pasuruan, 14 Januari 2026",
    pspp1_nama_pemohon: "Pemohon Contoh",
    pspp1_nama_kuasa_hukum: "Kuasa Satu",
  },
};

const PSPP2: PaperSample = {
  model: "PSPP2",
  label: "PSPP 2 — Surat Kuasa Khusus",
  mustContain: "Pemberi Kuasa Contoh",
  data: {
    nomor: "001/SK/PSPP/2026",
    pspp2_kota_tanggal: "14 Januari 2026",
    pspp2_p1_nama: "Pemberi Kuasa Contoh",
    pspp2_p1_jabatan: "Ketua Umum DPC Partai Contoh",
    pspp2_p1_ttl: "Pasuruan, 1 Januari 1990",
    pspp2_p1_wn: "WNI",
    pspp2_p1_pekerjaan: "Swasta",
    pspp2_p1_alamat: "Jl. Pemberi No. 1, Kota Pasuruan",
    pspp2_p2_nama: "Pemberi Kuasa Kedua",
    pspp2_p2_jabatan: "Sekretaris DPC Partai Contoh",
    pspp2_p2_ttl: "Pasuruan, 2 Februari 1991",
    pspp2_p2_wn: "WNI",
    pspp2_p2_pekerjaan: "Swasta",
    pspp2_p2_alamat: "Jl. Pemberi No. 2, Kota Pasuruan",
    pspp2_kuasa_1: "Advokat Contoh Satu, S.H.",
    pspp2_kuasa_2: "Advokat Contoh Dua, S.H.",
    pspp2_kuasa_3: "Advokat Contoh Tiga, S.H.",
    pspp2_alamat_kantor: "Jl. Advokat No. 7, Kota Pasuruan",
  },
};

const PSPP3: PaperSample = {
  model: "PSPP3",
  label: "PSPP 3 — Tanda Terima Dokumen",
  mustContain: "Pemohon Contoh",
  data: {
    nomor: "001/PS.PNM.(ONL/LG)/Kota Pasuruan/I/2026",
    pelapor: "Pemohon Contoh",
    pspp3_nama_2: "Termohon Contoh",
    pspp3_hari: "Senin",
    pspp3_tanggal: "14",
    pspp3_bulan: "Januari",
    pspp3_tahun: "2026",
    pspp3_pukul: "10.00 WIB",
    pspp3_diserahkan_oleh: "Pemohon Contoh",
    pspp3_r1_cetak: "1",
    pspp3_r1_digital: "1",
    pspp3_r1_keterangan: "Asli dan salinan digital",
    pspp3_r2_cetak: "1",
    pspp3_r3_cetak: "1",
    pspp3_r3_digital: "1",
    pspp3_r4_cetak: "1",
    pspp3_r4_digital: "1",
    pspp3_r5_cetak: "1",
    pspp3_r6_cetak: "1",
  },
};

const PSPP4: PaperSample = {
  model: "PSPP4",
  label: "PSPP 4 — Berita Acara Verifikasi Permohonan",
  mustContain: "Pemohon Contoh",
  data: {
    nomor: "001/PS.PNM.(ONL/LG)/001/I/2026",
    pelapor: "Pemohon Contoh",
    pspp4_hari: "Senin",
    pspp4_tanggal: "14",
    pspp4_bulan: "Januari",
    pspp4_tahun: "2026",
    pspp4_pukul: "10.00 WIB",
    pspp4_instansi: "Bawaslu Kota Pasuruan",
    pspp4_status: "tidak lengkap",
    pspp4_alasan:
      "keputusan merupakan objek sengketa yang dikecualikan/permohonan diajukan melawati jangka waktu",
    pspp4_perbaikan: "dokumen permohonan yang belum lengkap",
    pspp4_tanggal_penetapan: "14 Januari 2026",
    pspp4_r1_cetak: "1",
    pspp4_r1_keterangan: "Lengkap",
    pspp4_r2_cetak: "1",
    pspp4_r2_keterangan: "Lengkap",
    pspp4_r3_keterangan: "Lengkap",
    pspp4_r4_keterangan: "Tidak Lengkap",
  },
};

const PSPP5: PaperSample = {
  model: "PSPP5",
  label: "PSPP 5 — Berita Acara Verifikasi Hasil Perbaikan",
  mustContain: "Pemohon Contoh",
  data: {
    nomor: "001/PS.PNM.(ONL/LG)/001/I/2026",
    pelapor: "Pemohon Contoh",
    pspp5_hari: "Selasa",
    pspp5_tanggal: "16",
    pspp5_bulan: "Januari",
    pspp5_tahun: "2026",
    pspp5_pukul: "09.00 WIB",
    pspp5_instansi: "Bawaslu Kota Pasuruan",
    pspp5_status: "telah",
    pspp5_register: "dapat diregister",
    pspp5_catatan: "dilengkapi paling lambat 3 hari kerja",
    pspp5_r1_cetak: "1",
    pspp5_r1_keterangan: "Lengkap",
    pspp5_r2_cetak: "1",
    pspp5_r2_keterangan: "Lengkap",
  },
};

const PSPP6: PaperSample = {
  model: "PSPP6",
  label: "PSPP 6 — Pemberitahuan Registrasi Permohonan",
  mustContain: "Pemohon Contoh",
  data: {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp6_ba_verif: "001/BA/PSPP/2026",
    pspp6_tanggal: "16",
    pspp6_bulan: "Januari",
    pspp6_tahun: "2026",
    pspp6_nomor_tanda_terima: "001/PS.PNM.(ONL/LG)/001/I/2026",
    pspp6_id_1: "Pemohon Contoh",
    pspp6_id_2: "WNI",
    pspp6_id_3: "Jl. Pemohon No. 10, Kota Pasuruan",
    pspp6_id_4: "0812-0000-1111",
    pspp6_id_5: "pemohon@example.com",
    pspp6_id_6: "KPU Kota Pasuruan",
    pspp6_id_7: "Lembaga Penyelenggara Pemilu",
    pspp6_id_8: "Jl. Termohon No. 2, Kota Pasuruan",
    pspp6_id_9: "0812-0000-2222",
    pspp6_id_10: "termohon@example.com",
    pspp6_status: "memenuhi",
    pspp6_diregister: "dapat diregister",
    pspp6_instansi: "Bawaslu Kota Pasuruan",
    pspp6_pasal: "25",
    pspp6_perbawaslu_nomor: "3",
    pspp6_perbawaslu_tahun: "2022",
    pspp6_kota_tanggal: "16 Januari 2026",
  },
};

const PSPP7: PaperSample = {
  model: "PSPP7",
  label: "PSPP 7 — Pemberitahuan Permohonan Tidak Dapat Diterima",
  mustContain: "Pemohon Contoh",
  data: {
    nomor: "001/PS.PNM.(ONL/LG)/001/I/2026",
    pspp7_tanggal: "16",
    pspp7_bulan: "Januari",
    pspp7_tahun: "2026",
    pspp7_id_1: "Pemohon Contoh",
    pspp7_id_2: "WNI",
    pspp7_id_3: "Jl. Pemohon No. 10, Kota Pasuruan",
    pspp7_id_4: "0812-0000-1111",
    pspp7_id_5: "pemohon@example.com",
    pspp7_id_6: "KPU Kota Pasuruan",
    pspp7_id_7: "Lembaga Penyelenggara Pemilu",
    pspp7_id_8: "Jl. Termohon No. 2, Kota Pasuruan",
    pspp7_id_9: "0812-0000-2222",
    pspp7_id_10: "termohon@example.com",
    pspp7_kota_tanggal: "16 Januari 2026",
  },
};

const PSPP10: PaperSample = {
  model: "PSPP10",
  label: "PSPP 10 — Daftar Alat Bukti",
  mustContain: "Formulir Permohonan",
  data: {
    pelapor: "Pemohon Contoh",
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp10_di: "Kota Pasuruan",
    pspp10_alat_bukti:
      "Formulir Permohonan | Asli\n" +
      "Kartu Tanda Penduduk | Fotokopi\n" +
      "Keputusan KPU Kota Pasuruan | Salinan",
    pspp10_kota_tanggal: "16 Januari 2026",
  },
};

const PSPP11: PaperSample = {
  model: "PSPP11",
  label: "PSPP 11 — Putusan Gugur Permohonan Pihak Terkait",
  mustContain: "Pihak Terkait Contoh",
  data: {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp11_tanggal_permohonan: "14 Januari 2026",
    pspp11_kuasa_nama: "Advokat Contoh, S.H.",
    pspp11_id_1: "Pihak Terkait Contoh",
    pspp11_id_2: "WNI",
    pspp11_id_3: "Jl. Pihak Terkait No. 3, Kota Pasuruan",
    pspp11_id_4: "0812-0000-3333",
    pspp11_id_5: "pihakterkait@example.com",
    pspp11_id_6: "Pemohon Contoh",
    pspp11_id_7: "WNI",
    pspp11_id_8: "Jl. Pemohon No. 10, Kota Pasuruan",
    pspp11_id_9: "0812-0000-1111",
    pspp11_id_10: "pemohon@example.com",
    pspp11_panggilan_nomor: "001/SP/PSPP/2026",
    pspp11_panggilan_tanggal: "10 Januari 2026",
    pspp11_terima_nomor: "002/TT/PSPP/2026",
    pspp11_terima_tanggal: "10 Januari 2026",
    pspp11_pasal: "25",
    pspp11_perbawaslu_nomor: "3",
    pspp11_perbawaslu_tahun: "2022",
    pspp11_kesimpulan_1: "Pihak Terkait tidak hadir dua kali berturut-turut.",
    pspp11_kesimpulan_2: "Pihak Terkait dinyatakan gugur.",
    pspp11_pleno_hari: "Kamis",
    pspp11_pleno_tanggal: "15",
    pspp11_pleno_bulan: "Januari",
    pspp11_pleno_tahun: "2026",
    pspp11_pleno_anggota: "1) Anggota Satu, 2) Anggota Dua, 3) Anggota Tiga",
    pspp11_baca_hari: "Kamis",
    pspp11_baca_tanggal: "15",
    pspp11_baca_bulan: "Januari",
    pspp11_baca_tahun: "2026",
    pspp11_majelis_1: "Majelis Satu",
    pspp11_majelis_2: "Majelis Dua",
    pspp11_majelis_3: "Majelis Tiga",
    pspp11_majelis_pengganti: "Majelis Pengganti",
    pspp11_sekretaris: "Sekretaris Bawaslu",
  },
};

const PSPP12: PaperSample = {
  model: "PSPP12",
  label: "PSPP 12 — Pemberitahuan Status Permohonan Pihak Terkait",
  mustContain: "Pemohon Contoh",
  data: {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp12_tanggal: "16",
    pspp12_bulan: "Januari",
    pspp12_tahun: "2026",
    pspp12_id_1: "Pemohon Contoh",
    pspp12_id_2: "WNI",
    pspp12_id_3: "Jl. Pemohon No. 10, Kota Pasuruan",
    pspp12_id_4: "0812-0000-1111",
    pspp12_id_5: "pemohon@example.com",
    pspp12_id_6: "KPU Kota Pasuruan",
    pspp12_id_7: "Lembaga Penyelenggara Pemilu",
    pspp12_id_8: "Jl. Termohon No. 2, Kota Pasuruan",
    pspp12_id_9: "0812-0000-2222",
    pspp12_id_10: "termohon@example.com",
    pspp12_status: "tidak dapat diterima",
    pspp12_perbawaslu_nomor: "3",
    pspp12_perbawaslu_tahun: "2022",
    pspp12_kota_tanggal: "16 Januari 2026",
  },
};

const PSPP13: PaperSample = {
  model: "PSPP13",
  label: "PSPP 13 — Surat Panggilan Mediasi/Adjudikasi",
  mustContain: "Pemohon Contoh",
  data: {
    nomor: "001/SP/PSPP/I/2026",
    lampiran: "1 berkas",
    perihal: "Panggilan Mediasi",
    pspp13_kepada: "Pemohon Contoh",
    pspp13_di: "Kota Pasuruan",
    pspp13_instansi: "Badan Pengawas Pemilihan Umum Kota Pasuruan",
    pspp13_nama: "Pemohon Contoh",
    pspp13_nomor_register: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp13_hari_tanggal: "Senin, 19 Januari 2026",
    pspp13_waktu: "10.00 WIB",
    pspp13_tempat: "Kantor Bawaslu Kota Pasuruan",
    pspp13_agenda: "Mediasi pertama",
  },
};

const PSPP14: PaperSample = {
  model: "PSPP14",
  label: "PSPP 14 — Jadwal Pelaksanaan Penyelesaian Sengketa",
  mustContain: "Pemeriksaan Awal",
  data: {
    pelapor: "Pemohon Contoh",
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp14_jadwal:
      "Senin, 19 Januari 2026 | 10.00 WIB | Majelis Adjudikasi | Pemeriksaan Awal | Kantor Bawaslu Kota Pasuruan\n" +
      "Selasa, 20 Januari 2026 | 13.00 WIB | Majelis Adjudikasi | Pembacaan Putusan | Kantor Bawaslu Kota Pasuruan",
    pspp14_kota_tanggal: "16 Januari 2026",
  },
};

const PSPP15: PaperSample = {
  model: "PSPP15",
  label: "PSPP 15 — Berita Acara Keterangan Ahli",
  mustContain: "Ahli Contoh",
  data: {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp15_hari: "Senin",
    pspp15_tanggal: "16",
    pspp15_bulan: "Januari",
    pspp15_tahun: "2026",
    pspp15_pukul: "10.00 WIB",
    pspp15_nama: "Ahli Contoh, S.H.",
    pspp15_sumpah: "bersumpah",
    pspp15_agama: "Islam",
  },
};

const PSPP16: PaperSample = {
  model: "PSPP16",
  label: "PSPP 16 — Berita Acara Keterangan Saksi",
  mustContain: "Saksi Contoh",
  data: {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp16_hari: "Senin",
    pspp16_tanggal: "16",
    pspp16_bulan: "Januari",
    pspp16_tahun: "2026",
    pspp16_pukul: "10.00 WIB",
    pspp16_nama: "Saksi Contoh",
    pspp16_sumpah: "bersumpah",
    pspp16_agama: "Islam",
  },
};

const PSPP17: PaperSample = {
  model: "PSPP17",
  label: "PSPP 17 — Berita Acara Mediasi",
  mustContain: "Pemohon Contoh",
  data: {
    pelapor: "Pemohon Contoh",
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp17_hari: "Senin",
    pspp17_tanggal: "16",
    pspp17_bulan: "Januari",
    pspp17_tahun: "2026",
    pspp17_pimpinan_1: "Pimpinan Mediasi Satu",
    pspp17_pimpinan_2: "Pimpinan Mediasi Dua",
    pspp17_pimpinan_3: "Pimpinan Mediasi Tiga",
    pspp17_pemohon: "Pemohon Contoh\nKuasa Hukum Contoh",
    pspp17_termohon: "Termohon Contoh",
    pspp17_status: "telah",
    pspp17_catatan: "",
    pspp17_hasil: "Pihak Pemohon dan Termohon sepakat melaksanakan hasil mediasi.",
  },
};

const PSPP18: PaperSample = {
  model: "PSPP18",
  label: "PSPP 18 — Berita Acara Adjudikasi",
  mustContain: "Ketua Majelis Contoh",
  data: {
    pelapor: "Pemohon Contoh",
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp18_hari: "Senin",
    pspp18_tanggal: "16",
    pspp18_bulan: "Januari",
    pspp18_tahun: "2026",
    pspp18_ketua: "Ketua Majelis Contoh",
    pspp18_anggota_1: "Anggota Majelis Satu",
    pspp18_anggota_2: "Anggota Majelis Dua",
    pspp18_pemohon: "Pemohon Contoh\nKuasa Hukum Contoh",
    pspp18_termohon: "Termohon Contoh",
    pspp18_saksi_pemohon: "Saksi Pemohon\nSaksi Pemohon Dua",
    pspp18_saksi_termohon: "Saksi Termohon",
    pspp18_saksi_terkait: "Saksi Pihak Terkait",
  },
};

const PSPP19: PaperSample = {
  model: "PSPP19",
  label: "PSPP 19 — Putusan Terjadinya Kesepakatan Penyelesaian Sengketa",
  mustContain: "Pemohon Contoh",
  data: {
    nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp19_pemohon_1: "Pemohon Contoh",
    pspp19_pemohon_2: "Swasta",
    pspp19_pemohon_3: "WNI",
    pspp19_pemohon_4: "Jl. Pemohon No. 10",
    pspp19_pemohon_5: "Pemohon Kedua",
    pspp19_pemohon_6: "Wiraswasta",
    pspp19_pemohon_7: "WNI",
    pspp19_pemohon_8: "Jl. Pemohon No. 11",
    pspp19_pemohon_kuasa: "Kuasa Hukum Contoh, S.H.",
    pspp19_pemohon_kantor_hukum: "Kantor Hukum Contoh",
    pspp19_pemohon_alamat_kantor: "Jl. Advokat No. 7",
    pspp19_pemohon_sku_nomor: "01/SK/2026",
    pspp19_pemohon_sku_tanggal: "10 Januari 2026",
    pspp19_objek_nomor: "123/KPU/2026",
    pspp19_objek_tentang: "Keputusan KPU",
    pspp19_objek_tanggal: "5 Januari 2026",
    pspp19_termohon_kedudukan: "Kota Pasuruan",
    pspp19_termohon_kuasa: "Kuasa Termohon Contoh, S.H.",
    pspp19_termohon_kantor_hukum: "Kantor Hukum Termohon",
    pspp19_termohon_alamat_kantor: "Jl. Termohon No. 2",
    pspp19_termohon_sku_nomor: "02/SK/2026",
    pspp19_termohon_sku_tanggal: "11 Januari 2026",
    pspp19_berita_acara_nomor: "001/PS.REG/Kota Pasuruan/I/2026",
    pspp19_berita_acara_tanggal: "16 Januari 2026",
    pspp19_kesepakatan:
      "Pihak Pemohon dan Termohon sepakat melaksanakan hasil mediasi.\n" +
      "Biaya perkara ditanggung masing-masing pihak.",
    pspp19_perbawaslu_nomor: "3",
    pspp19_perbawaslu_tahun: "2022",
    pspp19_pleno_hari: "Kamis",
    pspp19_pleno_tanggal: "15",
    pspp19_pleno_bulan: "Januari",
    pspp19_pleno_tahun: "2026",
    pspp19_pleno_anggota: "1) Anggota Satu, 2) Anggota Dua, 3) Anggota Tiga",
    pspp19_baca_hari: "Kamis",
    pspp19_baca_tanggal: "15",
    pspp19_baca_bulan: "Januari",
    pspp19_baca_tahun: "2026",
    pspp19_majelis_1: "Majelis Satu",
    pspp19_majelis_2: "Majelis Dua",
    pspp19_majelis_3: "Majelis Tiga",
    pspp19_majelis_pengganti: "Majelis Pengganti",
    pspp19_sekretaris: "Sekretaris Bawaslu",
  },
};

const PSPP20: PaperSample = {
  model: "PSPP20",
  label: "PSPP 20 — Putusan Gugur Penyelesaian Sengketa Proses Pemilu",
  mustContain: "Pemohon Contoh",
  data: {
    nomor: "001/PS.REG/K.JI-29/05/2023",
    pspp20_id_1: "Pemohon Contoh",
    pspp20_id_2: "Swasta",
    pspp20_id_3: "WNI",
    pspp20_id_4: "Jl. Pemohon No. 10",
    pspp20_id_5: "Pemohon Kedua",
    pspp20_id_6: "Wiraswasta",
    pspp20_id_7: "WNI",
    pspp20_id_8: "Jl. Pemohon No. 11",
    pspp20_panggilan_nomor: "001/SP/PSPP/2023",
    pspp20_panggilan_tanggal: "10",
    pspp20_panggilan_bulan: "Mei",
    pspp20_panggilan_tahun: "2023",
    pspp20_terima_nomor: "002/TT/PSPP/2023",
    pspp20_terima_tanggal: "10",
    pspp20_terima_bulan: "Mei",
    pspp20_terima_tahun: "2023",
    pspp20_alasan_tambahan: "",
    pspp20_kesimpulan_tambahan: "",
    pspp20_pleno_hari: "Sabtu",
    pspp20_pleno_tanggal: "27",
    pspp20_pleno_bulan: "Mei",
    pspp20_pleno_tahun: "2023",
    pspp20_pleno_anggota: "1) Anggota Satu, 2) Anggota Dua, 3) Anggota Tiga",
    pspp20_baca_hari: "Sabtu",
    pspp20_baca_tanggal: "27",
    pspp20_baca_bulan: "Mei",
    pspp20_baca_tahun: "2023",
    pspp20_majelis_1: "Majelis Satu",
    pspp20_majelis_2: "Majelis Dua",
    pspp20_majelis_3: "Majelis Tiga",
    pspp20_sekretaris: "Sekretaris Bawaslu",
  },
};

export const PAPER_SAMPLES: PaperSample[] = [
  B1,
  B3,
  B3_1,
  B4,
  PSPP1,
  PSPP2,
  PSPP3,
  PSPP4,
  PSPP5,
  PSPP6,
  PSPP7,
  PSPP10,
  PSPP11,
  PSPP12,
  PSPP13,
  PSPP14,
  PSPP15,
  PSPP16,
  PSPP17,
  PSPP18,
  PSPP19,
  PSPP20,
];

export function getPaperSample(model: string) {
  return PAPER_SAMPLES.find((sample) => sample.model === model);
}
