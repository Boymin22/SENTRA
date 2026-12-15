import { expect, test } from "@playwright/test";

test("tema gelap bisa dipilih dan bertahan setelah reload", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/pengaturan");
  await page.getByRole("button", { name: "Tampilan" }).click();
  await expect(page.getByRole("heading", { name: "Tema Tampilan" })).toBeVisible();

  await page.getByRole("button", { name: /Tema Gelap/ }).click();
  await expect(page.locator("body")).toHaveClass(/theme-dark/);

  await page.reload();
  await expect(page.locator("body")).toHaveClass(/theme-dark/);

  await page.getByRole("button", { name: "Tampilan" }).click();
  await page.getByRole("button", { name: /Tema Terang/ }).click();
  await expect(page.locator("body")).not.toHaveClass(/theme-dark/);
});
