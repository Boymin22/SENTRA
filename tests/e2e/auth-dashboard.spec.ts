import { expect, test } from "@playwright/test";

test("login React lalu dashboard memuat data", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();

  await expect(
    page.getByRole("heading", { name: "Masuk ke SENTRA" }),
  ).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Lupa sandi?" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Lupa sandi?" }).click();
  await expect(
    page.getByText(/Hanya bawasluppps04@gmail\.com yang berhak/),
  ).toBeVisible();
  await expect(page.getByText(/Login Google belum dikonfigurasi/)).toBeVisible();

  await page.getByRole("button", { name: "Kembali ke login" }).click();
  await expect(
    page.getByRole("heading", { name: "Masuk ke SENTRA" }),
  ).toBeVisible();

  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole("heading", { name: "Rekapitulasi SENTRA" }),
  ).toBeVisible();

  await expect(page.getByText("Total Berkas")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Pelapor & Pemohon Terbaru" }),
  ).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("root mengarah ke login untuk pengunjung baru", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Masuk ke SENTRA" }),
  ).toBeVisible();
});

test("setelah login, root tetap dimulai dari halaman login", async ({
  page,
}) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/");
  await expect(page).toHaveURL(/\/login$/);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Masuk ke SENTRA" }),
  ).toBeVisible();
});

test("aplikasi lama sudah tidak tersedia", async ({ page }) => {
  const response = await page.goto("/legacy");
  expect(response?.status()).toBe(404);
  await expect(page.locator("#loginScreen")).toHaveCount(0);
});
