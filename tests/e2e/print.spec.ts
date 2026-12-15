import { expect, test } from "@playwright/test";

test("pusat cetak menampilkan pratinjau PDF pdfme", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/cetak");
  await expect(
    page.getByRole("heading", { name: "Cetak & Pratinjau F4" }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Budi Santoso/ }).click();
  await expect(
    page.getByRole("heading", { name: "Budi Santoso, S.Sos." }),
  ).toBeVisible();
  await expect(
    page.getByTestId("paper-pdf-canvas").locator("canvas").first(),
  ).toBeVisible({ timeout: 45_000 });

  expect(pageErrors).toEqual([]);
});
