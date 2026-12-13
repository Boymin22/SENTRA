import { expect, test } from "@playwright/test";

test("pusat cetak menampilkan pratinjau F4 dan PSPP", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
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
  await expect(page.locator(".paper-root .f4-sheet").first()).toBeVisible();

  await page.getByRole("button", { name: "Penyelesaian Sengketa" }).click();
  await expect(page.getByRole("heading", { name: "Belum diisi" })).toBeVisible();
  await expect(page.locator(".paper-root .pspp-doc").first()).toBeVisible();

  expect(pageErrors).toEqual([]);
});
