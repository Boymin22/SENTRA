import { expect, test } from "@playwright/test";

test("input laporan B.1 menampilkan pratinjau dan bisa disimpan", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  const nomor = `TEST/E2E/${Date.now()}`;

  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await expect(
    page.getByRole("heading", { name: "Formulir Pelanggaran" }),
  ).toBeVisible();

  await page.locator("#laporan_nomor").fill(nomor);
  await page.locator("#laporan_pelapor_nama").fill("Pelapor Uji E2E");

  await expect(page.locator(".paper-root .f4-sheet").first()).toBeVisible();
  await expect(page.locator(".paper-root").getByText(nomor)).toBeVisible();

  await page.getByRole("button", { name: "Simpan ke Arsip" }).click();
  await expect(page.getByText("berhasil disimpan ke arsip")).toBeVisible();

  expect(pageErrors).toEqual([]);

  const response = await page.request.get("/api/documents");
  const payload = (await response.json()) as {
    documents?: Array<{ id: string; nomor: string }>;
  };
  const created = payload.documents?.find((doc) => doc.nomor === nomor);
  if (created) {
    await page.request.delete(`/api/documents/${created.id}`);
  }

  await page.locator("#inputModel").selectOption("B3");
  await expect(page.locator("#laporan_pelapor")).toBeVisible();
  await expect(page.locator(".paper-root .f4-sheet").first()).toBeVisible();

  await page.locator("#inputModel").selectOption("B4");
  await expect(page.locator("#laporan_pelapor")).toBeVisible();
  await expect(page.locator(".paper-root .f4-sheet").first()).toBeVisible();

  await page.getByRole("button", { name: "Sengketa" }).click();
  await expect(
    page.getByRole("heading", { name: "Blangko PSPP" }),
  ).toBeVisible();

  expect(pageErrors).toEqual([]);
});
