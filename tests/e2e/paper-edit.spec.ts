import { expect, test } from "@playwright/test";

test("edit langsung di kertas B.1 menyinkron ke form", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await page.locator("#laporan_nomor").fill("001/EDIT-KERTAS/2026");
  await page.locator("#laporan_pelapor_nama").fill("Nama Awal");

  await expect(page.locator(".paper-root .f4-sheet").first()).toBeVisible();
  await page.getByRole("button", { name: "Edit di Kertas" }).click();
  await expect(
    page.getByRole("heading", { name: "Mode Edit Kertas" }),
  ).toBeVisible();

  const field = page.locator('.paper-root [data-field="pelapor_nama"]').first();
  await field.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    element.textContent = "Nama Edit Kertas";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });

  await page.getByRole("button", { name: "Selesai Edit Kertas" }).click();

  await expect(page.locator("#laporan_pelapor_nama")).toHaveValue(
    "Nama Edit Kertas",
  );
  await expect(
    page.locator(".paper-root").getByText("Nama Edit Kertas").first(),
  ).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("edit langsung di kertas PSPP menyinkron ke form", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/laporan");
  await page.getByRole("button", { name: "Sengketa" }).click();
  await page.locator("#pspp_pspp1_id_1").waitFor({ timeout: 20_000 });
  await expect(page.locator(".paper-root .pspp-doc").first()).toBeVisible({
    timeout: 20_000,
  });

  await page.getByRole("button", { name: "Edit di Kertas" }).click();
  await expect(
    page.getByRole("heading", { name: "Mode Edit Kertas" }),
  ).toBeVisible();

  const field = page.locator('.paper-root [data-field="pspp1_id_1"]').first();
  await field.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    element.textContent = "Nama Edit PSPP";
    element.dispatchEvent(new Event("input", { bubbles: true }));
  });

  await page.getByRole("button", { name: "Selesai Edit Kertas" }).click();
  await expect(page.locator("#pspp_pspp1_id_1")).toHaveValue("Nama Edit PSPP");

  expect(pageErrors).toEqual([]);
});
