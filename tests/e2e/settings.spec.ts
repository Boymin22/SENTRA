import { expect, test } from "@playwright/test";

test("pengaturan menampilkan akun, identitas, dan pegawai", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/pengaturan");
  await expect(
    page.getByRole("heading", { name: "Akun, Identitas & Pegawai" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Akun Petugas" })).toBeVisible();

  await page.getByRole("button", { name: "Identitas Login" }).click();
  await expect(page.getByRole("heading", { name: "Identitas Halaman Login" })).toBeVisible();

  await page.getByRole("button", { name: "Pegawai" }).click();
  await expect(page.getByRole("heading", { name: "Pegawai Penerima Laporan" })).toBeVisible();
  await expect(page.getByText("Achmad Zubaidi, S.H.")).toBeVisible();

  expect(pageErrors).toEqual([]);
});
