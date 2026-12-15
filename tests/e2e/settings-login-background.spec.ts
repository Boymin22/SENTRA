import { expect, test } from "@playwright/test";

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=",
  "base64",
);

test("foto latar login bisa diedit, diunggah, aktif, dan tampil di login", async ({
  page,
  browser,
}) => {
  page.on("dialog", (dialog) => void dialog.accept());

  await page.goto("/login");
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.getByLabel("Email atau username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  await page.goto("/pengaturan");
  await page.getByRole("button", { name: "Stempel & Foto" }).click();
  await expect(
    page.getByRole("heading", { name: "Foto Latar Halaman Login" }),
  ).toBeVisible();

  const baseName = `latar-e2e-${Date.now()}`;
  const fileName = `${baseName}.png`;
  const uploadedName = `${baseName}.jpg`;
  await page.getByRole("button", { name: "Tambah Foto" }).click();
  await expect(
    page.getByRole("heading", { name: "Edit Foto Latar Login" }),
  ).toBeVisible();

  await page.locator("#loginBackgroundEditorFile").setInputFiles({
    name: fileName,
    mimeType: "image/png",
    buffer: PNG,
  });

  await expect(page.locator("canvas")).toBeVisible();
  await page.getByRole("button", { name: /Terapkan & Tambahkan/ }).click();

  await expect(page.getByText("Foto latar berhasil ditambahkan.")).toBeVisible();
  await expect(page.getByText(uploadedName)).toBeVisible();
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
  const uploaded = listPayload.photos?.find((photo) =>
    photo.name.startsWith(baseName),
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
