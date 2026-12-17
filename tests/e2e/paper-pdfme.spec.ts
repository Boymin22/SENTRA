import { expect, test } from "@playwright/test";
import fs from "node:fs";
import { PDFDocument } from "@pdfme/pdf-lib";

for (const model of ["B3", "B3_1", "B4"]) {
  test(`pdfme ${model} menghasilkan PDF F4 vektor`, async ({ page }) => {
    test.setTimeout(90_000);
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.goto("/login");
    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await page.getByLabel("Email atau username").fill("admin_sentra");
    await page.locator("#password").fill("bawaslu2026");
    await page.getByRole("button", { name: "Masuk" }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.goto(`/dev/paper-lab?model=${model}`);
    await expect(page.getByTestId("paper-lab-status")).toHaveAttribute(
      "data-status",
      "ready",
      { timeout: 45_000 },
    );
    await expect(
      page.getByTestId("pdfme-preview").locator("canvas").first(),
    ).toBeVisible();

    const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
    await page.locator("#paperLabDownloadPdfme").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(`SENTRA_${model}_pdfme.pdf`);

    const path = await download.path();
    expect(path).not.toBeNull();
    const bytes = fs.readFileSync(path!);
    expect(bytes.subarray(0, 4).toString()).toBe("%PDF");

    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getPageCount()).toBe(1);
    const [size] = pdf.getPages().map((item) => item.getSize());
    expect(size.width).toBeCloseTo(609.12, 0);
    expect(size.height).toBeCloseTo(935.04, 0);

    expect(pageErrors).toEqual([]);
  });
}

test("pdfme B1 menghasilkan PDF dua halaman 210 x 330 mm", async ({ page }) => {
  test.setTimeout(90_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/dev/paper-lab?model=B1");
  await expect(page.getByTestId("paper-lab-status")).toHaveAttribute(
    "data-status",
    "ready",
    { timeout: 45_000 },
  );
  await expect(
    page.getByTestId("pdfme-preview").locator("canvas").first(),
  ).toBeVisible();
  const b1Canvases = page.getByTestId("pdfme-preview").locator("canvas");
  await expect(b1Canvases).toHaveCount(2, { timeout: 30_000 });
  await expect(
    page.getByRole("button", { name: "Halaman berikutnya" }),
  ).toHaveCount(0);
  const scrollInfo = await page
    .getByTestId("pdf-preview-scroll")
    .evaluate((el) => ({ scrollHeight: el.scrollHeight, clientHeight: el.clientHeight }));
  expect(scrollInfo.scrollHeight).toBeGreaterThan(scrollInfo.clientHeight);
  const firstBox = await b1Canvases.nth(0).boundingBox();
  const secondBox = await b1Canvases.nth(1).boundingBox();
  expect(firstBox).not.toBeNull();
  expect(secondBox).not.toBeNull();
  expect(secondBox!.y).toBeGreaterThan(firstBox!.y + firstBox!.height - 1);

  const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
  await page.locator("#paperLabDownloadPdfme").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("SENTRA_B1_pdfme.pdf");

  const path = await download.path();
  expect(path).not.toBeNull();
  const bytes = fs.readFileSync(path!);
  expect(bytes.subarray(0, 4).toString()).toBe("%PDF");

  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(2);
  for (const pageItem of pdf.getPages()) {
    const size = pageItem.getSize();
    expect(size.width).toBeCloseTo(595.28, 0);
    expect(size.height).toBeCloseTo(935.52, 0);
  }

  expect(pageErrors).toEqual([]);
});

test("pdfme PSPP 1 menghasilkan PDF dua halaman A4 210 x 297 mm", async ({ page }) => {
  test.setTimeout(120_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/dev/paper-lab?model=PSPP1");
  await expect(page.getByTestId("paper-lab-status")).toHaveAttribute(
    "data-status",
    "ready",
    { timeout: 45_000 },
  );
  const canvases = page.getByTestId("pdfme-preview").locator("canvas");
  await expect(canvases.first()).toBeVisible();
  await expect(canvases).toHaveCount(2, { timeout: 30_000 });

  const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
  await page.locator("#paperLabDownloadPdfme").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("SENTRA_PSPP1_pdfme.pdf");

  const path = await download.path();
  expect(path).not.toBeNull();
  const bytes = fs.readFileSync(path!);
  expect(bytes.subarray(0, 4).toString()).toBe("%PDF");

  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(2);
  for (const pageItem of pdf.getPages()) {
    const size = pageItem.getSize();
    expect(size.width).toBeCloseTo(595.28, 0);
    expect(size.height).toBeCloseTo(841.89, 0);
  }

  expect(pageErrors).toEqual([]);
});

test("pdfme PSPP 2 menghasilkan PDF dua halaman A4 210 x 297 mm", async ({ page }) => {
  test.setTimeout(120_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/dev/paper-lab?model=PSPP2");
  await expect(page.getByTestId("paper-lab-status")).toHaveAttribute(
    "data-status",
    "ready",
    { timeout: 45_000 },
  );
  const canvases = page.getByTestId("pdfme-preview").locator("canvas");
  await expect(canvases.first()).toBeVisible();
  await expect(canvases).toHaveCount(2, { timeout: 30_000 });

  const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
  await page.locator("#paperLabDownloadPdfme").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("SENTRA_PSPP2_pdfme.pdf");

  const path = await download.path();
  expect(path).not.toBeNull();
  const bytes = fs.readFileSync(path!);
  expect(bytes.subarray(0, 4).toString()).toBe("%PDF");

  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(2);
  for (const pageItem of pdf.getPages()) {
    const size = pageItem.getSize();
    expect(size.width).toBeCloseTo(595.28, 0);
    expect(size.height).toBeCloseTo(841.89, 0);
  }

  expect(pageErrors).toEqual([]);
});
