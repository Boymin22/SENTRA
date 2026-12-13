import { expect, test } from "@playwright/test";

test("input PSPP menampilkan form dinamis dan pratinjau", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await page.getByRole("button", { name: "Sengketa" }).click();

  await expect(
    page.getByRole("heading", { name: "Formulir Sengketa" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Blangko PSPP" }),
  ).toBeVisible();

  await expect(page.locator("#psppModel")).toHaveValue("PSPP1");
  await expect(page.locator("#pspp_pspp1_id_1")).toBeVisible({ timeout: 20_000 });
  await expect(page.locator(".paper-root .pspp-doc").first()).toBeVisible({
    timeout: 20_000,
  });

  await page.locator("#pspp_pspp1_id_1").fill("Pemohon Uji PSPP");
  await page.locator("#pspp_nomor").fill("001/PSPP/E2E/2026");
  await expect(
    page.locator(".paper-root").getByText("Pemohon Uji PSPP").first(),
  ).toBeVisible();

  await page.getByRole("button", { name: "Simpan ke Arsip" }).click();
  await expect(page.getByText("berhasil disimpan ke arsip")).toBeVisible();

  const response = await page.request.get("/api/documents");
  const payload = (await response.json()) as {
    documents?: Array<{ id: string; nomor: string }>;
  };
  const created = payload.documents?.find(
    (doc) => doc.nomor === "001/PSPP/E2E/2026",
  );
  if (created) {
    await page.request.delete(`/api/documents/${created.id}`);
  }

  await page.locator("#psppModel").selectOption("PSPP2");
  await expect(page.locator('[id^="pspp_pspp2_"]').first()).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.locator(".paper-root .pspp-doc").first()).toBeVisible();

  expect(pageErrors).toEqual([]);
});
