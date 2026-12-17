import { expect, test } from "@playwright/test";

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
    documents?: Array<{ id: string; nomor: string }>;
  };
  const created = payload.documents?.find((doc) => doc.nomor === nomor);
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
  await expect(page.locator("#laporan_pelapor")).toBeVisible();
  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas").first(),
  ).toBeVisible({ timeout: 45_000 });
  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas"),
  ).toHaveCount(2, { timeout: 30_000 });

  await page.locator("#inputModel").selectOption("PSPP2");
  await expect(page.locator("#laporan_pspp2_p1_ttl")).toBeVisible();
  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas"),
  ).toHaveCount(2, { timeout: 45_000 });

  await page.locator("#inputModel").selectOption("PSPP3");
  await expect(page.locator("#laporan_pspp3_r1_cetak")).toBeVisible();
  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas"),
  ).toHaveCount(2, { timeout: 45_000 });

  await expect(pageErrors).toEqual([]);
});

test("input PSPP 1 sengketa pratinjau dua halaman dan bisa disimpan", async ({
  page,
}) => {
  test.setTimeout(90_000);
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
  await page.getByRole("button", { name: "Sengketa" }).click();
  await expect(page.locator("#inputModel")).toHaveValue("PSPP1");
  await page.locator("#laporan_nomor").fill(nomor);
  await page.locator("#laporan_pelapor").fill("Pemohon PSPP1 E2E");
  await page
    .locator("#laporan_pspp1_bagian_2")
    .fill("Bawaslu Kota Pasuruan berwenang memeriksa permohonan ini.");

  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas").first(),
  ).toBeVisible({ timeout: 45_000 });
  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas"),
  ).toHaveCount(2, { timeout: 30_000 });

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
    documents?: Array<{ id: string; nomor: string; category?: string; kategori?: string }>;
  };
  const created = payload.documents?.find((doc) => doc.nomor === nomor);
  expect(created).toBeTruthy();
  if (created) {
    await page.request.delete(`/api/documents/${created.id}`);
  }
});
