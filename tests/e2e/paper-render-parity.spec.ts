import { expect, test, type Page } from "@playwright/test";
import { PAPER_SAMPLES } from "../../src/features/paper/dev/paper-samples";

async function login(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Username").fill("admin_sentra");
  await page.locator("#password").fill("bawaslu2026");
  await page.getByRole("button", { name: "Masuk" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

/**
 * Baseline renderer HTML.
 *
 * Tes ini mengunci perilaku renderer yang sekarang sebelum engine baru
 * (pdfme) dicoba. Engine baru nanti harus lolos tes yang sama.
 */
test.describe("renderer kertas baseline", () => {
  test.setTimeout(90_000);

  for (const sample of PAPER_SAMPLES) {
    test(`${sample.model} tampil di kertas yang benar`, async ({ page }) => {
      const pageErrors: string[] = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));

      await login(page);
      await page.goto(`/dev/paper-lab?model=${sample.model}`);

      const status = page.getByTestId("paper-lab-status");
      await expect(status).toHaveAttribute("data-status", "ready", {
        timeout: 45_000,
      });
      await expect(
        page.locator(".paper-root").getByText(sample.mustContain).first(),
      ).toBeVisible({ timeout: 20_000 });

      if (sample.model.startsWith("PSPP")) {
        const doc = page.locator(".paper-root .pspp-doc").first();
        await expect(doc).toBeVisible();
        await expect(doc).toHaveAttribute("data-kertas-lebar-mm", "215");
        await expect(doc).toHaveAttribute("data-kertas-tinggi-mm", "330");
        await expect(doc).toHaveAttribute("data-lebar-mm", "210");
        await expect(doc.locator(".page")).toHaveCount(2);
      } else {
        const sheets = page.locator(".paper-root .f4-sheet");
        await expect(sheets.first()).toBeVisible();
        await expect(sheets).toHaveCount(sample.model === "B1" ? 2 : 1);

        const box = await sheets.first().boundingBox();
        expect(box).not.toBeNull();
        // 215 mm pada 96 dpi = 812.6 px; beri toleransi pembulatan.
        expect(box!.width).toBeGreaterThan(805);
        expect(box!.width).toBeLessThan(820);
        expect(box!.height).toBeGreaterThan(1_200);
      }

      const outside = await page.evaluate(() => {
        const root = document.querySelector(".paper-root");
        if (!root) return ["root-tidak-ada"];

        const tolerance = 2;
        return Array.from(root.querySelectorAll<HTMLElement>("[data-field]"))
          .filter((field) => {
            const container =
              field.closest<HTMLElement>(".f4-sheet") ||
              field.closest<HTMLElement>(".pspp-doc .page");
            if (!container) return true;

            const rect = field.getBoundingClientRect();
            if (rect.width === 0 && rect.height === 0) return false;

            const bounds = container.getBoundingClientRect();
            return (
              rect.left < bounds.left - tolerance ||
              rect.right > bounds.right + tolerance ||
              rect.top < bounds.top - tolerance ||
              rect.bottom > bounds.bottom + tolerance
            );
          })
          .map((field) => field.getAttribute("data-field") || "?");
      });

      expect(outside).toEqual([]);
      expect(pageErrors).toEqual([]);
    });
  }
});
