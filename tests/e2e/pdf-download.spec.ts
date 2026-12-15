import { expect, test } from "@playwright/test";

test("arsip bisa mengunduh PDF pdfme", async ({ page }) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/arsip");
  await page
    .getByRole("row", { name: /Budi Santoso/ })
    .getByRole("button", { name: "Lihat" })
    .click();
  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas").first(),
  ).toBeVisible({ timeout: 45_000 });

  const downloadPromise = page.waitForEvent("download", { timeout: 60_000 });
  await page.getByRole("button", { name: "Unduh PDF" }).click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/\.pdf$/i);

  const path = await download.path();
  expect(path).not.toBeNull();

  expect(pageErrors).toEqual([]);
});
