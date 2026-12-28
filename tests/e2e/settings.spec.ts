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
  await expect(
    page.getByText(/Penggantian username dan\/atau password/),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Notifikasi Email" })).toHaveCount(0);
  await expect(page.locator("#accountEmail")).toHaveCount(0);
  await expect(page.locator("#accountPasswordLama")).toHaveCount(0);
  await expect(page.locator("#accountPasswordBaru")).toHaveCount(0);
  await expect(
    page.getByText(/Login Google belum dikonfigurasi/),
  ).toBeVisible();

  await page.getByRole("button", { name: "Identitas Login" }).click();
  await expect(page.getByRole("heading", { name: "Identitas Halaman Login" })).toBeVisible();

  await page.getByRole("button", { name: "Pegawai" }).click();
  await expect(page.getByRole("heading", { name: "Pegawai Penerima Laporan" })).toBeVisible();
  await expect(page.getByText("Achmad Zubaidi, S.H.")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Editor Template PDF" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Format Formulir" }).click();
  await expect(page.getByRole("heading", { name: "Format Formulir" })).toBeVisible();
  await expect(page.locator("#paperFormatModel")).toHaveValue("B1");

  await page.getByRole("button", { name: "Penyelesaian Sengketa" }).click();
  await expect(page.locator("#paperFormatModel")).toHaveValue("PSPP1");

  expect(pageErrors).toEqual([]);
});

test("pengaturan dapat menyimpan dan mereset format formulir", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  // Pastikan B1 mulai dari template bawaan, bukan sisa tes sebelumnya.
  await page.request.delete("/api/paper-templates/B1");

  try {
    await page.goto("/pengaturan");
    await page.getByRole("button", { name: "Format Formulir" }).click();

    const editor = page.getByTestId("paper-template-editor");
    await expect(editor).toHaveAttribute("data-ready", "true", {
      timeout: 60_000,
    });
    await expect(editor.getByText("Template bawaan", { exact: true })).toBeVisible();

    await editor.getByRole("button", { name: "Simpan ke proyek" }).click();
    await expect(editor.getByText(/Template B1 tersimpan/)).toBeVisible();

    // Setelah disimpan ke database, editor harus memuat template tersimpan.
    await page.reload();
    await page.getByRole("button", { name: "Format Formulir" }).click();
    const reloaded = page.getByTestId("paper-template-editor");
    await expect(reloaded).toHaveAttribute("data-ready", "true", {
      timeout: 60_000,
    });
    await expect(reloaded.getByText("Template tersimpan", { exact: true })).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await reloaded.getByRole("button", { name: "Reset" }).click();
    await expect(
      reloaded.getByText("Template bawaan", { exact: true }),
    ).toBeVisible({ timeout: 60_000 });

    expect(pageErrors).toEqual([]);
  } finally {
    await page.request.delete("/api/paper-templates/B1");
  }
});
