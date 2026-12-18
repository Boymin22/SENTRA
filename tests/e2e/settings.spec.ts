import { expect, test } from "@playwright/test";

test("pengaturan menampilkan akun, identitas, dan pegawai", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/pengaturan");
  await expect(
    page.getByRole("heading", { name: "Pengaturan Akun & Identitas" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Akun Petugas" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Notifikasi Email" })).toHaveCount(0);
  await expect(page.locator("#accountEmail")).toHaveCount(0);

  await page.getByRole("button", { name: "Identitas Login" }).click();
  await expect(page.getByRole("heading", { name: "Identitas Halaman Login" })).toBeVisible();

  await page.getByRole("button", { name: "Pegawai" }).click();
  await expect(page.getByRole("heading", { name: "Pegawai Penerima Laporan" })).toBeVisible();
  await expect(page.getByText("Achmad Zubaidi, S.H.")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Editor Template PDF" }),
  ).toBeVisible();

  expect(pageErrors).toEqual([]);
});
