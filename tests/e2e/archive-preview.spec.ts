import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test("arsip menampilkan daftar dan pratinjau kertas F4", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await login(page);
  await page.goto("/arsip");

  await expect(
    page.getByRole("heading", { name: "Daftar Pelapor & Pemohon" }),
  ).toBeVisible();
  await expect(page.getByText("Budi Santoso, S.Sos.")).toBeVisible();

  const row = page.getByRole("row", { name: /Budi Santoso/ });
  await row.getByRole("button", { name: "Lihat" }).click();

  await expect(page.getByRole("heading", { name: "Budi Santoso, S.Sos." })).toBeVisible();
  await expect(page.locator(".paper-root .f4-sheet").first()).toBeVisible();

  await page.getByRole("button", { name: "Tutup" }).click();

  const psppRow = page
    .getByRole("row", { name: /Belum diisi/ })
    .filter({ hasText: "PSPP 1" })
    .filter({ hasText: "Sengketa" })
    .first();
  await psppRow.getByRole("button", { name: "Lihat" }).click();
  await expect(page.locator(".paper-root .pspp-doc").first()).toBeVisible();

  expect(pageErrors).toEqual([]);
});
