import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

test("editor template pdfme memuat blangko dan field B3", async ({ page }) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  // Jangan hilangkan template yang mungkin sudah disimpan pengguna.
  const savedTemplatePath = path.join(
    process.cwd(),
    "public",
    "paper-templates",
    "B3",
    "template.json",
  );
  const backup = fs.existsSync(savedTemplatePath)
    ? fs.readFileSync(savedTemplatePath)
    : null;

  try {
    await page.goto("/login");
    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await page.getByLabel("Email atau username").fill("admin_sentra");
    await page.locator("#password").fill("bawaslu2026");
    await page.getByRole("button", { name: "Masuk" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    // Pastikan tidak ada template tersimpan dari sesi pengembangan sebelumnya.
    await page.request.delete("/api/dev/paper-templates/B3");
    await page.request.delete("/api/paper-templates/B3");

    await page.goto("/dev/paper-editor?model=B3");
    const editor = page.getByTestId("paper-template-editor");
    await expect(editor).toHaveAttribute("data-ready", "true", {
      timeout: 60_000,
    });

    await expect(editor.getByText("Template bawaan")).toBeVisible();
    await expect(editor.getByText("35 field")).toBeVisible();
    await expect(
      page.getByTestId("paper-template-designer").locator("canvas").first(),
    ).toBeVisible();
    await expect(
      page.locator(".pdfme-designer-plugin-table"),
    ).toBeVisible();
    await expect(
      page.locator(".pdfme-designer-plugin-image"),
    ).toBeVisible();
    await expect(
      page.locator(".pdfme-designer-plugin-line"),
    ).toBeVisible();
    await expect(
      page.locator(".pdfme-designer-plugin-rectangle"),
    ).toBeVisible();
    await expect(
      editor.getByRole("button", { name: "Simpan ke proyek" }),
    ).toBeEnabled();

    expect(pageErrors).toEqual([]);
  } finally {
    if (backup) {
      fs.mkdirSync(path.dirname(savedTemplatePath), { recursive: true });
      fs.writeFileSync(savedTemplatePath, backup);
    }
  }
});

test("editor template pdfme memuat B1 dua halaman", async ({ page }) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.request.delete("/api/paper-templates/B1");
  await page.goto("/dev/paper-editor?model=B1");
  const editor = page.getByTestId("paper-template-editor");
  await expect(editor).toHaveAttribute("data-ready", "true", {
    timeout: 60_000,
  });

  await expect(editor.getByText("Template bawaan")).toBeVisible();
  await expect(editor.getByText(/\d+ field/)).toBeVisible();
  await expect(
    page.getByTestId("paper-template-designer").locator("canvas").first(),
  ).toBeVisible();
  await expect(page.locator(".pdfme-designer-plugin-image")).toBeVisible();
  await expect(page.locator(".pdfme-designer-plugin-rectangle")).toBeVisible();
  await expect(page.locator(".pdfme-designer-plugin-line")).toBeVisible();

  // Designer menampilkan halaman 1/2 untuk template B1.
  await expect(
    page.getByTestId("paper-template-designer").getByText("1/2"),
  ).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test("editor template pdfme memuat B3.1 Tanda Bukti Perbaikan Laporan", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.request.delete("/api/paper-templates/B3_1");
  await page.goto("/dev/paper-editor?model=B3_1");
  const editor = page.getByTestId("paper-template-editor");
  await expect(editor).toHaveAttribute("data-ready", "true", {
    timeout: 60_000,
  });

  await expect(editor.getByText("Template bawaan")).toBeVisible();
  await expect(editor.getByText("35 field")).toBeVisible();
  await expect(
    page.getByTestId("paper-template-designer").locator("canvas").first(),
  ).toBeVisible();
  await expect(page.locator(".pdfme-designer-plugin-table")).toBeVisible();

  expect(pageErrors).toEqual([]);
});
