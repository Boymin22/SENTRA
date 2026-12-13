import { expect, test } from "@playwright/test";

test.setTimeout(90_000);

test("arsip bisa mengunduh PDF langsung", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/arsip");
  await page
    .getByRole("row", { name: /Budi Santoso/ })
    .getByRole("button", { name: "Lihat" })
    .click();
  await expect(page.locator(".paper-root .f4-sheet").first()).toBeVisible();

  const downloadPromise = page.waitForEvent("download", { timeout: 75_000 });
  await page.getByRole("button", { name: "Unduh PDF" }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
  expect(pageErrors).toEqual([]);
});

test("arsip bisa mengunduh PDF blangko PSPP", async ({ page }) => {
  test.setTimeout(120_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/arsip");
  const psppRow = page
    .getByRole("row", { name: /Belum diisi/ })
    .filter({ hasText: "PSPP 1" })
    .filter({ hasText: "Sengketa" })
    .first();
  await psppRow.getByRole("button", { name: "Lihat" }).click();
  await expect(page.locator(".paper-root .pspp-doc").first()).toBeVisible();

  const downloadPromise = page.waitForEvent("download", { timeout: 100_000 });
  await page.getByRole("button", { name: "Unduh PDF" }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
  expect(pageErrors).toEqual([]);
});
