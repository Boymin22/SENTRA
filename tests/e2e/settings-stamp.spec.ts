import { expect, test } from "@playwright/test";

test("mode stempel tersimpan dan diterapkan ke pratinjau", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/pengaturan");
  await page.getByRole("button", { name: "Stempel & Foto" }).click();
  await expect(page.getByRole("heading", { name: "Stempel Digital" })).toBeVisible();

  await page.getByRole("button", { name: /Tanpa stempel/ }).click();
  await expect(page.getByText("Mode stempel disimpan.")).toBeVisible();

  await page.goto("/cetak");
  await page.locator("#printModelFilter").selectOption("B3");
  await expect(page.locator(".paper-root .f4-sheet").first()).toBeVisible();
  await expect(page.locator(".paper-root .stamp-disembunyikan").first()).toBeVisible();

  await page.goto("/pengaturan");
  await page.getByRole("button", { name: "Stempel & Foto" }).click();
  await page.getByRole("button", { name: /Kotak kosong/ }).click();
  await expect(page.getByText("Mode stempel disimpan.")).toBeVisible();
});
