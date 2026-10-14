import { expect, test, type ConsoleMessage, type Page } from "@playwright/test";

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg: ConsoleMessage) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

test.describe("Home", () => {
  test("loads without errors and exposes the core content", async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);

    await expect(page).toHaveTitle(/Vauclère/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/La piedra\s*también tiene\s*perfume\./);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Grasse/);
    for (const name of ["Ambre de sel", "Vétiver noir", "Iris de craie"]) {
      await expect(page.getByRole("heading", { level: 3, name })).toBeVisible();
    }
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  test("renders the 3D flacon", async ({ page }) => {
    await page.goto("/");
    const canvas = page.getByTestId("bottle-canvas").locator("canvas");
    await expect(canvas).toBeVisible({ timeout: 15_000 });
    const box = await canvas.boundingBox();
    expect(box?.width).toBeGreaterThan(200);
    expect(box?.height).toBeGreaterThan(200);
    // The poster fades out once the first frame is drawn.
    await expect(page.getByTestId("bottle-canvas")).toHaveClass(/opacity-100/, { timeout: 15_000 });
  });

  test("has no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });

  test("navigation links reach their sections", async ({ page }) => {
    await page.goto("/");
    for (const [link, id] of [
      ["Atelier", "atelier"],
      ["Cita", "cita"],
      ["Perfumes", "perfumes"],
    ] as const) {
      await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: link }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
  });

  test("appointment form validates and confirms", async ({ page }) => {
    await page.goto("/#cita");
    const form = page.getByRole("form", { name: "Pedir cita" });
    await form.getByRole("button", { name: "Pedir cita" }).click();

    await expect(form.getByText("Escribe tu nombre.")).toBeVisible();
    await expect(form.getByLabel("Nombre")).toBeFocused();
    await expect(form.getByLabel("Correo")).toHaveAttribute("aria-invalid", "true");

    await form.getByLabel("Nombre").fill("Lucía Ferrer");
    await form.getByLabel("Correo").fill("lucia@ejemplo.com");
    const nextWeek = new Date(Date.now() + 7 * 864e5);
    const pad = (n: number) => String(n).padStart(2, "0");
    await form
      .getByLabel("Día que prefieres")
      .fill(`${nextWeek.getFullYear()}-${pad(nextWeek.getMonth() + 1)}-${pad(nextWeek.getDate())}`);
    await form.getByLabel("Perfume que quieres probar").selectOption("vetiver-noir");
    await form.getByRole("button", { name: "Pedir cita" }).click();

    const status = page.getByRole("status");
    await expect(status).toContainText("Cita solicitada");
    await expect(status).toContainText("lucia@ejemplo.com");
  });
});

test.describe("Reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("content is visible immediately and intro is not hidden", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/motion-reduce/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const hidden = await page.locator("[data-intro]").evaluateAll((els) =>
      els.filter((el) => getComputedStyle(el).visibility === "hidden").length,
    );
    expect(hidden).toBe(0);
  });
});
