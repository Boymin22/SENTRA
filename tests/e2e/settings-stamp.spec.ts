import { expect, test } from "@playwright/test";

test("mode stempel tersimpan di pengaturan", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/pengaturan");
  await page.getByRole("button", { name: "Stempel & Foto" }).click();
  await expect(page.getByRole("heading", { name: "Stempel Digital" })).toBeVisible();

  await page.getByRole("button", { name: /Tanpa stempel/ }).click();
  await expect(page.getByText("Mode stempel disimpan.")).toBeVisible();

  await page.getByRole("button", { name: /Kotak kosong/ }).click();
  await expect(page.getByText("Mode stempel disimpan.")).toBeVisible();
});
