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

test("pdfme PSPP 1–7, 10–23 menghasilkan PDF 210 x 294 mm", async ({
  page,
}) => {
  test.setTimeout(420_000);
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  const models: Array<[string, number]> = [
    ["PSPP1", 2],
    ["PSPP2", 2],
    ["PSPP3", 2],
    ["PSPP4", 2],
    ["PSPP5", 2],
    ["PSPP6", 2],
    ["PSPP7", 2],
    ["PSPP10", 1],
    ["PSPP11", 4],
    ["PSPP12", 2],
    ["PSPP13", 1],
    ["PSPP14", 1],
    ["PSPP15", 1],
    ["PSPP16", 1],
    ["PSPP17", 2],
    ["PSPP18", 2],
    ["PSPP19", 4],
    ["PSPP20", 4],
    ["PSPP21", 10],
    ["PSPP23", 4],
  ];
  for (const [model, expectedPages] of models) {
    await page.goto(`/dev/paper-lab?model=${model}`);
    await expect(page.getByTestId("paper-lab-status")).toHaveAttribute(
      "data-status",
      "ready",
      { timeout: 60_000 },
    );
    await expect(
      page.getByTestId("pdfme-preview").locator("canvas"),
    ).toHaveCount(expectedPages, { timeout: 30_000 });

    const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
    await page.locator("#paperLabDownloadPdfme").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(`SENTRA_${model}_pdfme.pdf`);
    const path = await download.path();
    expect(path).not.toBeNull();
    const bytes = fs.readFileSync(path!);
    expect(bytes.subarray(0, 4).toString()).toBe("%PDF");

    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getPageCount(), `${model} jumlah halaman`).toBe(expectedPages);
    for (const pageItem of pdf.getPages()) {
      const size = pageItem.getSize();
      expect(size.width).toBeCloseTo(595.28, 0);
      expect(size.height).toBeCloseTo(833.39, 0);
    }
  }

  expect(pageErrors).toEqual([]);
});

test("pdfme PSPP 22 menghasilkan PDF dua halaman Letter landscape", async ({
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

  await page.goto("/dev/paper-lab?model=PSPP22");
  await expect(page.getByTestId("paper-lab-status")).toHaveAttribute(
    "data-status",
    "ready",
    { timeout: 60_000 },
  );
  await expect(
    page.getByTestId("pdfme-preview").locator("canvas"),
  ).toHaveCount(2, { timeout: 30_000 });

  const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
  await page.locator("#paperLabDownloadPdfme").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("SENTRA_PSPP22_pdfme.pdf");
  const path = await download.path();
  expect(path).not.toBeNull();
  const bytes = fs.readFileSync(path!);
  expect(bytes.subarray(0, 4).toString()).toBe("%PDF");

  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(2);
  for (const pageItem of pdf.getPages()) {
    const size = pageItem.getSize();
    expect(size.width).toBeCloseTo(792, 0);
    expect(size.height).toBeCloseTo(612, 0);
  }

  expect(pageErrors).toEqual([]);
});

test("pdfme PSPP 24 menghasilkan PDF satu halaman 294 x 210 mm", async ({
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

  await page.goto("/dev/paper-lab?model=PSPP24");
  await expect(page.getByTestId("paper-lab-status")).toHaveAttribute(
    "data-status",
    "ready",
    { timeout: 60_000 },
  );
  await expect(
    page.getByTestId("pdfme-preview").locator("canvas"),
  ).toHaveCount(1, { timeout: 30_000 });

  const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
  await page.locator("#paperLabDownloadPdfme").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("SENTRA_PSPP24_pdfme.pdf");
  const path = await download.path();
  expect(path).not.toBeNull();
  const bytes = fs.readFileSync(path!);
  expect(bytes.subarray(0, 4).toString()).toBe("%PDF");

  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(1);
  const [size] = pdf.getPages().map((item) => item.getSize());
  expect(size.width).toBeCloseTo(833.39, 0);
  expect(size.height).toBeCloseTo(595.28, 0);

  expect(pageErrors).toEqual([]);
});

test("pdfme PSPP 25 menghasilkan PDF satu halaman 294 x 210 mm", async ({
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

  await page.goto("/dev/paper-lab?model=PSPP25");
  await expect(page.getByTestId("paper-lab-status")).toHaveAttribute(
    "data-status",
    "ready",
    { timeout: 60_000 },
  );
  await expect(
    page.getByTestId("pdfme-preview").locator("canvas"),
  ).toHaveCount(1, { timeout: 30_000 });

  const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
  await page.locator("#paperLabDownloadPdfme").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("SENTRA_PSPP25_pdfme.pdf");
  const path = await download.path();
  expect(path).not.toBeNull();
  const bytes = fs.readFileSync(path!);
  expect(bytes.subarray(0, 4).toString()).toBe("%PDF");

  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(1);
  const [size] = pdf.getPages().map((item) => item.getSize());
  expect(size.width).toBeCloseTo(833.39, 0);
  expect(size.height).toBeCloseTo(595.28, 0);

  expect(pageErrors).toEqual([]);
});

test("pdfme PSPP 26 menghasilkan PDF satu halaman 210 x 294 mm", async ({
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

  await page.goto("/dev/paper-lab?model=PSPP26");
  await expect(page.getByTestId("paper-lab-status")).toHaveAttribute(
    "data-status",
    "ready",
    { timeout: 60_000 },
  );
  await expect(
    page.getByTestId("pdfme-preview").locator("canvas"),
  ).toHaveCount(1, { timeout: 30_000 });

  const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
  await page.locator("#paperLabDownloadPdfme").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("SENTRA_PSPP26_pdfme.pdf");
  const path = await download.path();
  expect(path).not.toBeNull();
  const bytes = fs.readFileSync(path!);
  expect(bytes.subarray(0, 4).toString()).toBe("%PDF");

  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(1);
  const [size] = pdf.getPages().map((item) => item.getSize());
  expect(size.width).toBeCloseTo(595.28, 0);
  expect(size.height).toBeCloseTo(833.39, 0);

  expect(pageErrors).toEqual([]);
});

test("pdfme PSPP 27 menghasilkan PDF satu halaman 210 x 294 mm", async ({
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

  await page.goto("/dev/paper-lab?model=PSPP27");
  await expect(page.getByTestId("paper-lab-status")).toHaveAttribute(
    "data-status",
    "ready",
    { timeout: 60_000 },
  );
  await expect(
    page.getByTestId("pdfme-preview").locator("canvas"),
  ).toHaveCount(1, { timeout: 30_000 });

  const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
  await page.locator("#paperLabDownloadPdfme").click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("SENTRA_PSPP27_pdfme.pdf");
  const path = await download.path();
  expect(path).not.toBeNull();
  const bytes = fs.readFileSync(path!);
  expect(bytes.subarray(0, 4).toString()).toBe("%PDF");

  const pdf = await PDFDocument.load(bytes);
  expect(pdf.getPageCount()).toBe(1);
  const [size] = pdf.getPages().map((item) => item.getSize());
  expect(size.width).toBeCloseTo(595.28, 0);
  expect(size.height).toBeCloseTo(833.39, 0);

  expect(pageErrors).toEqual([]);
});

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
