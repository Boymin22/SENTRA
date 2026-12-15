import { expect, test } from "@playwright/test";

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
    page.getByTestId("paper-pdf-canvas").locator("canvas"),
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
    page.getByTestId("paper-pdf-canvas").locator("canvas"),
  ).toBeVisible({ timeout: 45_000 });

  await page.getByRole("button", { name: "Sengketa" }).click();
  await expect(
    page.getByText("Blangko PSPP belum tersedia dalam pdfme."),
  ).toBeVisible();

  expect(pageErrors).toEqual([]);
});
