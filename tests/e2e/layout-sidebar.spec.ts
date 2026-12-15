import { expect, test, type Page } from "@playwright/test";

async function login(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test.describe("layout sidebar dan laporan", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("sidebar icon, hover overlay, dan pin tanpa menggeser halaman", async ({
    page,
  }) => {
    await login(page);
    await page.goto("/laporan");

    const sidebar = page.getByTestId("app-sidebar");
    const main = page.getByTestId("app-main");
    await expect(sidebar).toBeVisible();
    await expect
      .poll(async () => (await sidebar.boundingBox())?.width)
      .toBeCloseTo(64, 0);

    const mainBefore = await main.boundingBox();
    expect(mainBefore).not.toBeNull();

    await sidebar.hover();
    await expect
      .poll(async () => (await sidebar.boundingBox())?.width)
      .toBeGreaterThan(240);

    const mainHover = await main.boundingBox();
    expect(mainHover).not.toBeNull();
    expect(Math.abs(mainHover!.x - mainBefore!.x)).toBeLessThan(1);

    await page.mouse.move(900, 200);
    await expect
      .poll(async () => (await sidebar.boundingBox())?.width)
      .toBeCloseTo(64, 0);

    await sidebar.getByRole("button", { name: "Buka sidebar" }).click();
    await expect
      .poll(async () => (await sidebar.boundingBox())?.width)
      .toBeGreaterThan(240);

    const mainPinned = await main.boundingBox();
    expect(mainPinned).not.toBeNull();
    expect(Math.abs(mainPinned!.x - mainBefore!.x)).toBeLessThan(1);

    await sidebar.getByRole("button", { name: "Ciutkan sidebar" }).click();
    await expect
      .poll(async () => (await sidebar.boundingBox())?.width)
      .toBeCloseTo(64, 0);
  });

  test("form kiri scroll, panel PDF kanan tetap", async ({ page }) => {
    await login(page);
    await page.goto("/laporan");

    const preview = page.getByTestId("laporan-preview-panel");
    await expect(
      page.getByTestId("paper-pdf-canvas").locator("canvas").first(),
    ).toBeVisible({ timeout: 45_000 });
    await expect(page.getByText("Pratinjau PDF F4")).toHaveCount(0);

    const canvas = page.getByTestId("paper-pdf-canvas").locator("canvas").first();
    const beforeZoom = await canvas.boundingBox();
    expect(beforeZoom).not.toBeNull();
    await expect(page.getByRole("slider", { name: "Zoom PDF" })).toBeVisible();

    await page.getByRole("button", { name: "Perbesar PDF" }).click();
    await expect
      .poll(async () => (await canvas.boundingBox())?.width ?? 0)
      .toBeGreaterThan(beforeZoom!.width + 5);

    await page.getByRole("button", { name: "Kembalikan zoom ke pas" }).click();
    await expect
      .poll(async () => Math.round((await canvas.boundingBox())?.width ?? 0))
      .toBe(Math.round(beforeZoom!.width));

    const previewBox = await preview.boundingBox();
    expect(previewBox).not.toBeNull();
    await page.mouse.move(
      previewBox!.x + previewBox!.width / 2,
      previewBox!.y + previewBox!.height / 2,
    );
    await page.keyboard.down("Control");
    await page.mouse.wheel(0, -240);
    await page.keyboard.up("Control");
    await expect
      .poll(async () => (await canvas.boundingBox())?.width ?? 0)
      .toBeGreaterThan(beforeZoom!.width + 5);
    await page.getByRole("button", { name: "Kembalikan zoom ke pas" }).click();

    const mainBox = await page.getByTestId("app-main").boundingBox();
    const previewBefore = await preview.boundingBox();
    expect(previewBefore).not.toBeNull();
    expect(mainBox).not.toBeNull();
    expect(previewBefore!.y).toBeLessThanOrEqual(mainBox!.y + 25);

    const sidebarBefore = await page.getByTestId("app-sidebar").boundingBox();
    expect(sidebarBefore).not.toBeNull();

    const formScroll = page.getByTestId("laporan-form-scroll");
    const scrolled = await formScroll.evaluate((el) => {
      el.scrollTop = el.scrollHeight;
      return el.scrollTop;
    });
    expect(scrolled).toBeGreaterThan(0);

    await page.waitForTimeout(200);

    const previewAfter = await preview.boundingBox();
    expect(previewAfter).not.toBeNull();
    expect(Math.abs(previewAfter!.y - previewBefore!.y)).toBeLessThan(1);
    expect(Math.abs(previewAfter!.height - previewBefore!.height)).toBeLessThan(1);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    const sidebarAfter = await page.getByTestId("app-sidebar").boundingBox();
    expect(sidebarAfter).not.toBeNull();
    expect(Math.abs(sidebarAfter!.y - sidebarBefore!.y)).toBeLessThan(1);
    expect(Math.abs(sidebarAfter!.height - sidebarBefore!.height)).toBeLessThan(1);
  });

  test("mobile memakai drawer menu, bukan rail icon", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await login(page);
    await page.goto("/laporan");

    const sidebar = page.getByTestId("app-sidebar");
    const closed = await sidebar.evaluate(
      (el) => el.getBoundingClientRect().right <= 0,
    );
    expect(closed).toBe(true);

    await page.getByRole("button", { name: "Buka menu" }).click();
    await expect
      .poll(async () =>
        sidebar.evaluate((el) => el.getBoundingClientRect().left >= 0),
      )
      .toBe(true);
    await expect(
      sidebar.getByRole("link", { name: /Dashboard/ }),
    ).toBeVisible();
  });
});
