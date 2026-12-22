import { expect, test } from "@playwright/test";
import fs from "node:fs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

test("input B.1 pdfme menampilkan form dan pratinjau dua halaman", async ({ page }) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const nomor = `TEST/B1/${Date.now()}`;

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await expect(page.locator("#inputModel")).toBeVisible();
  await page.locator("#inputModel").selectOption("B1");

  await expect(page.locator("#laporan_pelapor_nama")).toBeVisible();
  await page.locator("#laporan_nomor").fill(nomor);
  await page.locator("#laporan_pelapor_nama").fill("Pelapor B.1 E2E");
  await page
    .locator("#laporan_pelapor_alamat")
    .fill("Jl. Contoh No. 12, Kota Pasuruan");
  await page.locator("#laporan_uraian").fill("Uraian kronologis kejadian.");

  // B.1 juga memakai pilihan pegawai untuk nama penerima laporan.
  const penerima = page.locator("#laporan_penerima");
  await expect(penerima).toHaveJSProperty("tagName", "SELECT");
  await expect
    .poll(async () => penerima.locator("option").count())
    .toBeGreaterThan(1);
  const staffNames = await penerima
    .locator("option")
    .evaluateAll((options) =>
      options
        .map((option) => (option as HTMLOptionElement).value)
        .filter(Boolean),
    );
  expect(staffNames.length).toBeGreaterThan(0);
  await penerima.selectOption(staffNames[0]);

  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas").first(),
  ).toBeVisible({ timeout: 45_000 });
  const b1Canvases = page.getByTestId("paper-pdf-canvas").locator("canvas");
  await expect(b1Canvases).toHaveCount(2, { timeout: 30_000 });
  await expect(
    page.getByRole("button", { name: "Halaman berikutnya" }),
  ).toHaveCount(0);
  const scrolledPreview = await page
    .getByTestId("pdf-preview-scroll")
    .evaluate((el) => {
      el.scrollTop = el.scrollHeight;
      return {
        top: el.scrollTop,
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
      };
    });
  expect(scrolledPreview.scrollHeight).toBeGreaterThan(
    scrolledPreview.clientHeight,
  );
  expect(scrolledPreview.top).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Simpan ke Arsip" }).click();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText("berhasil disimpan ke arsip")).toBeVisible();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeHidden({
    timeout: 5_000,
  });

  expect(pageErrors).toEqual([]);

  const response = await page.request.get("/api/documents");
  const payload = (await response.json()) as {
    documents?: Array<{ id: string; nomor: string }>;
  };
  const created = payload.documents?.find((doc) => doc.nomor === nomor);
  if (created) {
    await page.request.delete(`/api/documents/${created.id}`);
  }
});

test("input B.1 pelanggaran menyimpan foto bukti dan link Google Drive Bukti a", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const nomor = `TEST/BUKTI/${Date.now()}`;
  const driveUrl =
    "https://drive.google.com/drive/folders/1SentraBuktiAE2E";
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
    "base64",
  );

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await expect(page.locator("#inputModel")).toBeVisible();
  await page.locator("#inputModel").selectOption("B1");

  await page.locator("#laporan_nomor").fill(nomor);
  await page.locator("#laporan_pelapor_nama").fill("Pelapor Bukti E2E");
  await page.locator("#laporan_bukti_a").fill("Foto dokumentasi lokasi");
  await page.locator("#laporan_bukti_a_drive").fill(driveUrl);

  await page.getByTestId("laporan-foto-bukti-input").setInputFiles({
    name: "bukti-lokasi.png",
    mimeType: "image/png",
    buffer: png,
  });
  await expect(page.getByTestId("foto-bukti-item")).toHaveCount(1);
  await page
    .getByLabel("Keterangan foto bukti 1")
    .fill("Foto lokasi pemasangan APK");

  await page.getByRole("button", { name: "Simpan ke Arsip" }).click();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText("berhasil disimpan ke arsip")).toBeVisible();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeHidden({
    timeout: 5_000,
  });

  expect(pageErrors).toEqual([]);

  const listResponse = await page.request.get("/api/documents");
  const listPayload = (await listResponse.json()) as {
    documents?: Array<{ id: string; nomor: string }>;
  };
  const created = listPayload.documents?.find((doc) => doc.nomor === nomor);
  expect(created).toBeTruthy();
  if (!created) return;

  try {
    const detailResponse = await page.request.get(
      `/api/documents/${created.id}`,
    );
    const detailPayload = (await detailResponse.json()) as {
      document?: {
        data?: {
          bukti_a?: string;
          bukti_a_drive?: string;
          bukti_foto?: Array<{ id: string; caption?: string; url: string }>;
        };
        files?: Array<{
          id: string;
          namaFile: string;
          contentType: string;
          url: string;
        }>;
      };
    };

    expect(detailPayload.document?.data?.bukti_a).toBe(
      "Foto dokumentasi lokasi",
    );
    expect(detailPayload.document?.data?.bukti_a_drive).toBe(driveUrl);
    expect(detailPayload.document?.data?.bukti_foto).toHaveLength(1);
    expect(detailPayload.document?.data?.bukti_foto?.[0]?.caption).toBe(
      "Foto lokasi pemasangan APK",
    );
    expect(detailPayload.document?.files).toHaveLength(1);
    const file = detailPayload.document?.files?.[0];
    expect(file?.namaFile).toBe("bukti-lokasi.png");
    expect(file?.contentType).toBe("image/png");

    if (file) {
      const fileResponse = await page.request.get(file.url);
      expect(fileResponse.status()).toBe(200);
      expect(fileResponse.headers()["content-type"]).toContain("image/png");
    }

    await page.goto("/arsip");
    const row = page.getByRole("row", { name: /Pelapor Bukti E2E/ });
    await row.getByRole("button", { name: "Lihat" }).click();
    await expect(page.getByTestId("preview-foto-bukti")).toBeVisible({
      timeout: 45_000,
    });
    await expect(
      page.getByTestId("preview-foto-bukti").getByText(
        "Foto lokasi pemasangan APK",
      ),
    ).toBeVisible();
    // B.1 dua halaman + satu halaman lampiran foto bukti.
    await expect(
      page.getByTestId("paper-pdf-canvas").locator("canvas"),
    ).toHaveCount(3, { timeout: 30_000 });

    const downloadPromise = page.waitForEvent("download", { timeout: 60_000 });
    await page.getByRole("button", { name: "Unduh PDF" }).click();
    const download = await downloadPromise;
    const pdfPath = await download.path();
    expect(pdfPath).not.toBeNull();
    const pdfBytes = new Uint8Array(fs.readFileSync(pdfPath!));
    const pdfDoc = await getDocument({
      data: pdfBytes,
      useSystemFonts: true,
    }).promise;
    expect(pdfDoc.numPages).toBe(3);

    const pageTexts: string[] = [];
    for (let pageNumber = 1; pageNumber <= pdfDoc.numPages; pageNumber += 1) {
      const pdfPage = await pdfDoc.getPage(pageNumber);
      const content = await pdfPage.getTextContent();
      pageTexts.push(
        content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" "),
      );
    }
    await pdfDoc.cleanup();

    // Link Google Drive hanya dicetak di halaman lampiran, bukan di B.1.
    expect(pageTexts[0]).not.toContain(driveUrl);
    expect(pageTexts[2]).toContain("LAMPIRAN ALAT BUKTI");
    expect(pageTexts[2]).toContain(driveUrl);
    expect(pageTexts[2]).toContain("Foto lokasi pemasangan APK");
  } finally {
    await page.request.delete(`/api/documents/${created.id}`);
  }
});

test("input B.3 pdfme menampilkan pratinjau dan bisa disimpan", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const nomor = `TEST/E2E/${Date.now()}`;

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await expect(
    page.getByRole("heading", { name: "Input Laporan" }),
  ).toBeVisible();

  await expect(page.locator("#inputModel")).toHaveValue("B3");
  await page.locator("#laporan_nomor").fill(nomor);
  await page.locator("#laporan_pelapor").fill("Pelapor Uji E2E");

  // Field penerima laporan berupa pilihan dari daftar pegawai aktif.
  const staffResponse = await page.request.get("/api/staff-signers");
  const staffPayload = (await staffResponse.json()) as {
    signers: Array<{ nama: string }>;
  };
  const staffNames = staffPayload.signers.map((signer) => signer.nama);
  const penerima = page.locator("#laporan_penerima");
  await expect(penerima).toHaveJSProperty("tagName", "SELECT");
  await expect(penerima.locator("option")).toHaveText([
    "— Pilih —",
    ...staffNames,
  ]);
  if (staffNames.length > 0) {
    await penerima.selectOption(staffNames[0]);
    await expect(penerima).toHaveValue(staffNames[0]);
  }

  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas").first(),
  ).toBeVisible({ timeout: 45_000 });

  await page.getByRole("button", { name: "Simpan ke Arsip" }).click();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText("berhasil disimpan ke arsip")).toBeVisible();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeHidden({
    timeout: 5_000,
  });

  expect(pageErrors).toEqual([]);

  const response = await page.request.get("/api/documents");
  const payload = (await response.json()) as {
    documents?: Array<{
      id: string;
      nomor: string;
      penerima: string;
    }>;
  };
  const created = payload.documents?.find((doc) => doc.nomor === nomor);
  if (staffNames.length > 0) {
    expect(created?.penerima).toBe(staffNames[0]);
  }
  if (created) {
    await page.request.delete(`/api/documents/${created.id}`);
  }

  await page.locator("#inputModel").selectOption("B4");
  await expect(page.locator("#laporan_alasan")).toBeVisible();
  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas").first(),
  ).toBeVisible({ timeout: 45_000 });

  await page.getByRole("button", { name: "Sengketa" }).click();
  await expect(page.locator("#inputModel")).toHaveValue("PSPP1");
  await expect(page.locator("#laporan_pspp1_id_1")).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("input PSPP 1 pdfme menampilkan form, pratinjau dua halaman, dan bisa disimpan", async ({ page }) => {
  test.setTimeout(120_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const nomor = `TEST/PSPP1/${Date.now()}`;

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await expect(page.locator("#inputModel")).toBeVisible();
  await page.getByRole("button", { name: "Sengketa" }).click();

  await expect(page.locator("#inputModel")).toHaveValue("PSPP1");
  await expect(
    page.locator('#inputModel option[value="PSPP1"]'),
  ).toBeEnabled();
  await expect(page.locator("#laporan_pspp1_id_1")).toBeVisible();
  await expect(
    page.getByText("Blangko PSPP belum tersedia dalam pdfme."),
  ).toHaveCount(0);

  await page.locator("#laporan_nomor").fill(nomor);
  await page.locator("#laporan_pspp1_id_1").fill("Pemohon PSPP E2E");
  await page
    .locator("#laporan_pspp1_id_3")
    .fill("Jl. Pemohon No. 10, Kota Pasuruan");
  await page
    .locator("#laporan_pspp1_kota_tanggal")
    .fill("Pasuruan, 14 Januari 2026");

  const previewCanvases = page.getByTestId("paper-pdf-canvas").locator("canvas");
  await expect(previewCanvases.first()).toBeVisible({ timeout: 45_000 });
  await expect(previewCanvases).toHaveCount(2, { timeout: 30_000 });

  await page.getByRole("button", { name: "Simpan ke Arsip" }).click();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText("berhasil disimpan ke arsip")).toBeVisible();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeHidden({
    timeout: 5_000,
  });

  expect(pageErrors).toEqual([]);

  const response = await page.request.get("/api/documents");
  const payload = (await response.json()) as {
    documents?: Array<{
      id: string;
      nomor: string;
      category: string;
      model: string;
      pelapor: string;
    }>;
  };
  const created = payload.documents?.find((doc) => doc.nomor === nomor);
  expect(created?.model).toBe("PSPP1");
  expect(created?.category).toBe("sengketa");
  expect(created?.pelapor).toBe("Pemohon PSPP E2E");
  if (created) {
    await page.request.delete(`/api/documents/${created.id}`);
  }
});

test("input B.3.1 pdfme menampilkan pratinjau dan bisa disimpan", async ({ page }) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const nomor = `TEST/B31/${Date.now()}`;

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await expect(page.locator("#inputModel")).toBeVisible();
  await expect(
    page.locator('#inputModel option[value="B3_1"]'),
  ).toBeEnabled();
  await page.locator("#inputModel").selectOption("B3_1");

  await expect(page.locator("#laporan_nomor")).toBeVisible();
  await page.locator("#laporan_nomor").fill(nomor);
  await page.locator("#laporan_pelapor").fill("Pelapor B.3.1 E2E");
  await page
    .locator("#laporan_dok1")
    .fill("Dokumen Perbaikan Kelengkapan Laporan");
  await page.locator("#laporan_dok1_jml").fill("1 (satu) berkas");

  // B.3.1 mewarisi field penerima B.3: pilihan dari daftar pegawai.
  const penerima = page.locator("#laporan_penerima");
  await expect(penerima).toHaveJSProperty("tagName", "SELECT");
  await expect
    .poll(async () => penerima.locator("option").count())
    .toBeGreaterThan(1);
  const staffNames = await penerima
    .locator("option")
    .evaluateAll((options) =>
      options
        .map((option) => (option as HTMLOptionElement).value)
        .filter(Boolean),
    );
  expect(staffNames.length).toBeGreaterThan(0);
  await penerima.selectOption(staffNames[0]);

  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas").first(),
  ).toBeVisible({ timeout: 45_000 });

  await page.getByRole("button", { name: "Simpan ke Arsip" }).click();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText("berhasil disimpan ke arsip")).toBeVisible();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeHidden({
    timeout: 5_000,
  });

  expect(pageErrors).toEqual([]);

  const response = await page.request.get("/api/documents");
  const payload = (await response.json()) as {
    documents?: Array<{ id: string; nomor: string; model: string }>;
  };
  const created = payload.documents?.find((doc) => doc.nomor === nomor);
  expect(created?.model).toBe("B3_1");
  if (created) {
    await page.request.delete(`/api/documents/${created.id}`);
  }
});

test("input PSPP 2 pdfme menampilkan form, pratinjau dua halaman, dan bisa disimpan", async ({ page }) => {
  test.setTimeout(120_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const nomor = `TEST/PSPP2/${Date.now()}`;

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await expect(page.locator("#inputModel")).toBeVisible();
  await page.getByRole("button", { name: "Sengketa" }).click();

  await expect(
    page.locator('#inputModel option[value="PSPP2"]'),
  ).toBeEnabled();
  await page.locator("#inputModel").selectOption("PSPP2");

  await expect(page.locator("#laporan_nomor")).toBeVisible();
  await expect(page.locator("#laporan_pspp2_kota_tanggal")).toBeVisible();
  await expect(page.locator("#laporan_pspp2_p1_nama")).toBeVisible();
  await expect(page.locator("#laporan_pspp2_alamat_kantor")).toBeVisible();

  await page.locator("#laporan_nomor").fill(nomor);
  await page
    .locator("#laporan_pspp2_kota_tanggal")
    .fill("14 Januari 2026");
  await page.locator("#laporan_pspp2_p1_nama").fill("Pemberi Kuasa E2E");
  await page
    .locator("#laporan_pspp2_p1_jabatan")
    .fill("Ketua Umum DPC Partai E2E");
  await page.locator("#laporan_pspp2_kuasa_1").fill("Advokat E2E, S.H.");
  await page
    .locator("#laporan_pspp2_alamat_kantor")
    .fill("Jl. Advokat E2E No. 1");

  const previewCanvases = page.getByTestId("paper-pdf-canvas").locator("canvas");
  await expect(previewCanvases.first()).toBeVisible({ timeout: 45_000 });
  await expect(previewCanvases).toHaveCount(2, { timeout: 30_000 });

  await page.getByRole("button", { name: "Simpan ke Arsip" }).click();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeVisible({
    timeout: 15_000,
  });
  await expect(page.getByText("berhasil disimpan ke arsip")).toBeVisible();
  await expect(page.getByText("Data Berhasil Disimpan!")).toBeHidden({
    timeout: 5_000,
  });

  expect(pageErrors).toEqual([]);

  const response = await page.request.get("/api/documents");
  const payload = (await response.json()) as {
    documents?: Array<{
      id: string;
      nomor: string;
      category: string;
      model: string;
      pelapor: string;
    }>;
  };
  const created = payload.documents?.find((doc) => doc.nomor === nomor);
  expect(created?.model).toBe("PSPP2");
  expect(created?.category).toBe("sengketa");
  expect(created?.pelapor).toBe("Pemberi Kuasa E2E");
  if (created) {
    await page.request.delete(`/api/documents/${created.id}`);
  }
});

test("input PSPP 3-7, 10-27 pdfme menampilkan form dan pratinjau", async ({
  page,
}) => {
  test.setTimeout(420_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await page.getByRole("button", { name: "Sengketa" }).click();

  const models: Array<[string, string, number]> = [
    ["PSPP3", "#laporan_pspp3_r1_cetak", 2],
    ["PSPP4", "#laporan_pspp4_tanggal", 2],
    ["PSPP5", "#laporan_pspp5_tanggal", 2],
    ["PSPP6", "#laporan_pspp6_id_1", 2],
    ["PSPP7", "#laporan_pspp7_id_1", 2],
    ["PSPP10", "#laporan_pspp10_alat_bukti", 1],
    ["PSPP11", "#laporan_pspp11_id_1", 4],
    ["PSPP12", "#laporan_pspp12_id_1", 2],
    ["PSPP13", "#laporan_lampiran", 1],
    ["PSPP14", "#laporan_pspp14_jadwal", 1],
    ["PSPP15", "#laporan_pspp15_nama", 1],
    ["PSPP16", "#laporan_pspp16_nama", 1],
    ["PSPP17", "#laporan_pspp17_pimpinan_1", 2],
    ["PSPP18", "#laporan_pspp18_ketua", 2],
    ["PSPP19", "#laporan_pspp19_pemohon_1", 4],
    ["PSPP20", "#laporan_pspp20_id_1", 4],
    ["PSPP21", "#laporan_pspp21_pemohon_1", 10],
    ["PSPP22", "#laporan_pspp22_pemohon_nama", 2],
    ["PSPP23", "#laporan_pspp23_pemohon_1", 4],
    ["PSPP24", "#laporan_pspp24_buku", 1],
    ["PSPP25", "#laporan_pspp25_register", 1],
    ["PSPP26", "#laporan_pspp26_nama_petugas", 1],
    ["PSPP27", "#laporan_pspp27_buku", 1],
  ];

  for (const [model, selector, expectedPages] of models) {
    await expect(
      page.locator(`#inputModel option[value="${model}"]`),
    ).toBeEnabled();
    await page.locator("#inputModel").selectOption(model);
    await expect(page.locator(selector)).toBeVisible();
    await expect(
      page.getByTestId("paper-pdf-canvas").locator("canvas"),
    ).toHaveCount(expectedPages, { timeout: 45_000 });
  }

  expect(pageErrors).toEqual([]);
});

test("input PSPP 7, 10-27 bisa disimpan ke arsip", async ({ page }) => {
  test.setTimeout(600_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await page.getByRole("button", { name: "Sengketa" }).click();

  const stamp = Date.now();
  const cases = [
    {
      model: "PSPP7",
      nomor: `TEST/PSPP7/${stamp}`,
      pelapor: "Pemohon PSPP7 E2E",
      fill: async () => {
        await page.locator("#laporan_pspp7_id_1").fill("Pemohon PSPP7 E2E");
      },
    },
    {
      model: "PSPP10",
      nomor: `TEST/PSPP10/${stamp}`,
      pelapor: "Pemohon PSPP10 E2E",
      fill: async () => {
        await page.locator("#laporan_pelapor").fill("Pemohon PSPP10 E2E");
        await page
          .locator("#laporan_pspp10_alat_bukti")
          .fill("Formulir Permohonan | Asli");
      },
    },
    {
      model: "PSPP11",
      nomor: `TEST/PSPP11/${stamp}`,
      pelapor: "Pihak Terkait PSPP11 E2E",
      fill: async () => {
        await page
          .locator("#laporan_pspp11_id_1")
          .fill("Pihak Terkait PSPP11 E2E");
      },
    },
    {
      model: "PSPP12",
      nomor: `TEST/PSPP12/${stamp}`,
      pelapor: "Pemohon PSPP12 E2E",
      fill: async () => {
        await page
          .locator("#laporan_pspp12_id_1")
          .fill("Pemohon PSPP12 E2E");
      },
    },
    {
      model: "PSPP13",
      nomor: `TEST/PSPP13/${stamp}`,
      pelapor: "Pemohon PSPP13 E2E",
      fill: async () => {
        await page
          .locator("#laporan_pspp13_nama")
          .fill("Pemohon PSPP13 E2E");
      },
    },
    {
      model: "PSPP14",
      nomor: `TEST/PSPP14/${stamp}`,
      pelapor: "Pemohon PSPP14 E2E",
      fill: async () => {
        await page.locator("#laporan_pelapor").fill("Pemohon PSPP14 E2E");
      },
    },
    {
      model: "PSPP15",
      nomor: `TEST/PSPP15/${stamp}`,
      pelapor: "Ahli PSPP15 E2E",
      fill: async () => {
        await page.locator("#laporan_pspp15_nama").fill("Ahli PSPP15 E2E");
      },
    },
    {
      model: "PSPP16",
      nomor: `TEST/PSPP16/${stamp}`,
      pelapor: "Saksi PSPP16 E2E",
      fill: async () => {
        await page.locator("#laporan_pspp16_nama").fill("Saksi PSPP16 E2E");
      },
    },
    {
      model: "PSPP17",
      nomor: `TEST/PSPP17/${stamp}`,
      pelapor: "Pemohon PSPP17 E2E",
      fill: async () => {
        await page.locator("#laporan_pelapor").fill("Pemohon PSPP17 E2E");
      },
    },
    {
      model: "PSPP18",
      nomor: `TEST/PSPP18/${stamp}`,
      pelapor: "Pemohon PSPP18 E2E",
      fill: async () => {
        await page.locator("#laporan_pelapor").fill("Pemohon PSPP18 E2E");
      },
    },
    {
      model: "PSPP19",
      nomor: `TEST/PSPP19/${stamp}`,
      pelapor: "Pemohon PSPP19 E2E",
      fill: async () => {
        await page
          .locator("#laporan_pspp19_pemohon_1")
          .fill("Pemohon PSPP19 E2E");
      },
    },
    {
      model: "PSPP20",
      nomor: `TEST/PSPP20/${stamp}`,
      pelapor: "Pemohon PSPP20 E2E",
      fill: async () => {
        await page.locator("#laporan_pspp20_id_1").fill("Pemohon PSPP20 E2E");
      },
    },
    {
      model: "PSPP21",
      nomor: `TEST/PSPP21/${stamp}`,
      pelapor: "Pemohon PSPP21 E2E",
      fill: async () => {
        await page
          .locator("#laporan_pspp21_pemohon_1")
          .fill("Pemohon PSPP21 E2E");
      },
    },
    {
      model: "PSPP22",
      nomor: `TEST/PSPP22/${stamp}`,
      pelapor: "Pemohon PSPP22 E2E",
      fill: async () => {
        await page
          .locator("#laporan_pspp22_pemohon_nama")
          .fill("Pemohon PSPP22 E2E");
      },
    },
    {
      model: "PSPP23",
      nomor: `TEST/PSPP23/${stamp}`,
      pelapor: "Pemohon PSPP23 E2E",
      fill: async () => {
        await page
          .locator("#laporan_pspp23_pemohon_1")
          .fill("Pemohon PSPP23 E2E");
      },
    },
    {
      model: "PSPP24",
      nomor: `TEST/PSPP24/${stamp}`,
      pelapor: "Pemohon PSPP24 E2E",
      fill: async () => {
        await page.locator("#laporan_pelapor").fill("Pemohon PSPP24 E2E");
        await page
          .locator("#laporan_pspp24_buku")
          .fill(
            "Senin, 12 Januari 2026 | 001/PS.PNM/2026 | Pemohon PSPP24 E2E | Formulir Permohonan | Termohon Contoh | Salinan Keputusan | | | Lengkap",
          );
      },
    },
    {
      model: "PSPP25",
      nomor: `TEST/PSPP25/${stamp}`,
      pelapor: "Pemohon PSPP25 E2E",
      fill: async () => {
        await page.locator("#laporan_pelapor").fill("Pemohon PSPP25 E2E");
        await page
          .locator("#laporan_pspp25_register")
          .fill(
            "001/PS.PNM/2026 | 001/PS.REG/Kota Pasuruan/I/2026 | 12 Januari 2026 | Pemohon PSPP25 E2E | Termohon Contoh | | Diterima Lengkap",
          );
      },
    },
    {
      model: "PSPP26",
      nomor: `TEST/PSPP26/${stamp}`,
      pelapor: "Pemohon PSPP26 E2E",
      fill: async () => {
        await page.locator("#laporan_pelapor").fill("Pemohon PSPP26 E2E");
        await page
          .locator("#laporan_pspp26_nama_petugas")
          .fill("Petugas PSPP26 E2E");
        await page
          .locator("#laporan_pspp26_kota_tanggal")
          .fill("21 Desember 2026");
        await page.locator("#laporan_pspp26_pukul").fill("10.00 WIB");
      },
    },
    {
      model: "PSPP27",
      nomor: `TEST/PSPP27/${stamp}`,
      pelapor: "Pemohon PSPP27 E2E",
      fill: async () => {
        await page.locator("#laporan_pelapor").fill("Pemohon PSPP27 E2E");
        await page
          .locator("#laporan_pspp27_buku")
          .fill(
            "001/CAT/2026 | 12 Januari 2026 | Sengketa kepengurusan | Pemohon PSPP27 E2E | Termohon Contoh | Mediasi | Sepakat | Selesai",
          );
      },
    },
  ];

  for (const item of cases) {
    await page.locator("#inputModel").selectOption(item.model);
    await expect(page.locator("#inputModel")).toHaveValue(item.model);
    await page.locator("#laporan_nomor").fill(item.nomor);
    await item.fill();

    await page.getByRole("button", { name: "Simpan ke Arsip" }).click();
    await expect(page.getByText("Data Berhasil Disimpan!")).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText("berhasil disimpan ke arsip")).toBeVisible();
    await expect(page.getByText("Data Berhasil Disimpan!")).toBeHidden({
      timeout: 5_000,
    });

    const response = await page.request.get("/api/documents");
    const payload = (await response.json()) as {
      documents?: Array<{
        id: string;
        nomor: string;
        category: string;
        model: string;
        pelapor: string;
      }>;
    };
    const created = payload.documents?.find(
      (doc) => doc.nomor === item.nomor,
    );
    expect(created?.model).toBe(item.model);
    expect(created?.category).toBe("sengketa");
    expect(created?.pelapor).toBe(item.pelapor);
    if (created) {
      await page.request.delete(`/api/documents/${created.id}`);
    }
  }

  expect(pageErrors).toEqual([]);
});
