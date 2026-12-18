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
    page.getByRole("heading", { name: "Akun, Identitas & Notifikasi" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Akun Petugas" })).toBeVisible();

  await page.getByRole("button", { name: "Identitas Login" }).click();
  await expect(page.getByRole("heading", { name: "Identitas Halaman Login" })).toBeVisible();

  await page.getByRole("button", { name: "Pegawai" }).click();
  await expect(page.getByRole("heading", { name: "Pegawai Penerima Laporan" })).toBeVisible();
  await expect(page.getByText("Achmad Zubaidi, S.H.")).toBeVisible();

  await page.getByRole("button", { name: "Notifikasi Email" }).click();
  await expect(
    page.getByRole("heading", { name: "Pengirim & Pemicu Notifikasi" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Penerima Notifikasi" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Editor Template PDF" }),
  ).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("pengaturan bisa menambah dan menghapus penerima email", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/pengaturan");
  await page.getByRole("button", { name: "Notifikasi Email" }).click();

  const email = `uji-${Date.now()}@example.com`;
  await page.locator("#recipientNama").fill("Penerima Uji");
  await page.locator("#recipientEmail").fill(email);
  await page.getByRole("button", { name: "Tambah", exact: true }).click();
  await expect(page.getByText(email)).toBeVisible();

  page.on("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("listitem")
    .filter({ hasText: email })
    .getByRole("button", { name: "Hapus" })
    .click();
  await expect(
    page.getByRole("listitem").filter({ hasText: email }),
  ).toHaveCount(0);
});
