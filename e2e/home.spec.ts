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
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Perfumes");
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Grasse/);
    for (const name of ["Elige tu mineral.", "Así se hace un Vauclère.", "Cada perfume, de cerca.", "Los tres, lado a lado."]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeAttached();
    }
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  test("has no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });

  test("collection carousel pages with its buttons", async ({ page }) => {
    await page.goto("/#coleccion");
    const carousel = page.getByRole("region", { name: "Perfumes de la colección" });
    const prev = carousel.getByRole("button", { name: "Anterior" });
    const next = carousel.getByRole("button", { name: "Siguiente" });
    await expect(prev).toBeDisabled();
    const track = carousel.locator("ul");
    const overflows = await track.evaluate((el) => el.scrollWidth > el.clientWidth + 4);
    test.skip(!overflows, "All cards fit; nothing to page");
    await next.click();
    await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await expect(prev).toBeEnabled();
  });

  test("story tile opens an accessible dialog", async ({ page }) => {
    await page.goto("/#descubre");
    const trigger = page.getByRole("button", { name: /Más sobre minerales/ });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Sal, esquisto y tiza." });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("salinas de la Camarga");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("accordion opens from hash links and drives the 3D viewer", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Ver Iris de craie de cerca" }).click();
    await expect(page).toHaveURL(/#iris-de-craie$/);
    const iris = page.locator("#iris-de-craie").getByRole("button", { name: "Iris de craie" });
    await expect(iris).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#ambre-de-sel").getByRole("button")).toHaveAttribute("aria-expanded", "false");

    const viewer = page.getByTestId("flacon-viewer");
    await expect(viewer.locator("canvas")).toBeVisible({ timeout: 15_000 });
    await expect(viewer).toHaveClass(/opacity-100/, { timeout: 15_000 });

    const stage = page.getByRole("group", { name: /Frasco de Vauclère en 3D/ });
    await stage.focus();
    await page.keyboard.press("ArrowRight");
    await expect(stage).toBeFocused();
  });

  test("booking links preselect the fragrance", async ({ page }) => {
    await page.goto("/#coleccion");
    await page.getByRole("link", { name: "Pedir cita para probar Vétiver noir" }).click();
    await expect(page).toHaveURL(/#cita$/);
    await expect(page.getByLabel("Perfume que quieres probar")).toHaveValue("vetiver-noir");
  });

  test("navigation links reach their sections", async ({ page, isMobile }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Principal" });
    // Section links live in the header on wide screens; phones use the product strip.
    if (!isMobile) {
      for (const [link, id] of [
        ["La casa", "descubre"],
        ["Comparar", "comparar"],
      ] as const) {
        await nav.getByRole("link", { name: link }).click();
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        await expect(page.locator(`#${id}`)).toBeInViewport();
        await expect(nav.getByRole("link", { name: link })).toHaveAttribute("aria-current", "location");
      }
    }
    await nav.getByRole("link", { name: "Pedir cita" }).click();
    await expect(page).toHaveURL(/#cita$/);
    await expect(page.locator("#cita")).toBeInViewport();
    await page.getByRole("navigation", { name: "Productos" }).getByRole("link", { name: "Comparar" }).click();
    await expect(page.locator("#comparar")).toBeInViewport();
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
    await form.getByLabel("Perfume que quieres probar").selectOption("coffret");
    await form.getByRole("button", { name: "Pedir cita" }).click();

    const status = page.getByRole("status");
    await expect(status).toContainText("Cita solicitada");
    await expect(status).toContainText("lucia@ejemplo.com");
  });
});

test.describe("Reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("intro is not animated", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const animated = await page
      .locator("[data-intro-line], [data-intro-fade], [data-intro-stage]")
      .evaluateAll((els) => els.filter((el) => getComputedStyle(el).animationName !== "none").length);
    expect(animated).toBe(0);
  });
});
