import { expect, test } from "@playwright/test";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
  "base64",
);

test("foto latar login bisa diunggah, aktif, dan tampil di login", async ({
  page,
  browser,
}) => {
  page.on("dialog", (dialog) => void dialog.accept());

  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/pengaturan");
  await page.getByRole("button", { name: "Stempel & Foto" }).click();
  await expect(
    page.getByRole("heading", { name: "Foto Latar Halaman Login" }),
  ).toBeVisible();

  const fileName = `latar-e2e-${Date.now()}.png`;
  await page.locator("#loginBackgroundFiles").setInputFiles({
    name: fileName,
    mimeType: "image/png",
    buffer: PNG,
  });

  await expect(page.getByText("1 foto berhasil diunggah.")).toBeVisible();
  await expect(page.getByText(fileName)).toBeVisible();
  await expect(page.getByText("Aktif", { exact: true })).toBeVisible();

  const context = await browser.newContext();
  const loginPage = await context.newPage();
  await loginPage.goto("http://localhost:3000/login");
  await expect(loginPage.getByTestId("login-background")).toHaveAttribute(
    "style",
    /background-image/,
  );
  await context.close();

  const listResponse = await page.request.get("/api/login-background");
  const listPayload = (await listResponse.json()) as {
    photos?: Array<{ id: string; name: string }>;
  };
  const uploaded = listPayload.photos?.find(
    (photo) => photo.name === fileName,
  );
  if (uploaded) {
    await page.request.delete("/api/login-background", {
      data: { id: uploaded.id },
    });
  }
  await page.request.put("/api/settings", {
    data: { login_background_active: "" },
  });
});
