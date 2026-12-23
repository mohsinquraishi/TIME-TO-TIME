import { expect, test } from "@playwright/test";

test("public navigation exposes the approved route set", async ({ page }) => {
  const routes = [
    ["/", "GI-sheet stencils, motor covers and custom chimneys."],
    ["/products", "GI-sheet product categories"],
    ["/products/stencils", "GI-sheet stencils"],
    ["/products/motor-covers", "GI-sheet motor covers"],
    ["/products/chimneys", "Custom GI-sheet chimneys"],
    ["/gallery", "Product gallery"],
    ["/contact", "Send an enquiry"],
  ] as const;
  for (const [route, heading] of routes) {
    const response = await page.goto(route);
    expect(response?.status(), route).toBe(200);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  }
});

test("stencil page describes the enquiry-led size and design limits without checkout", async ({ page }) => {
  await page.goto("/products/stencils");
  await expect(page.getByText("Sizes from 0.5 to 24 inches.")).toBeVisible();
  await expect(page.getByText("Larger sizes may be requested.")).toBeVisible();
  await expect(page.getByText("Available designs are limited.")).toBeVisible();
  await expect(page.getByText(/There is no online checkout/i)).toBeVisible();
  await expect(page.getByRole("link", { name: "Enquire about stencils" })).toHaveAttribute("href", "/contact?product=stencils");
});

test("motor cover and chimney pages show only confirmed options and constraints", async ({ page }) => {
  await page.goto("/products/motor-covers");
  for (const hp of ["0.5 HP", "1 HP", "1.5 HP", "2 HP"]) await expect(page.getByText(hp, { exact: true })).toBeVisible();

  await page.goto("/products/chimneys");
  await expect(page.getByText("A site measurement is required.", { exact: true })).toBeVisible();
  await expect(page.getByText("Chimney service is available in Hyderabad only.", { exact: true })).toBeVisible();
});

test("gallery does not display unapproved placeholder or external imagery", async ({ page }) => {
  await page.goto("/gallery");
  await expect(page.getByRole("heading", { name: "No approved product photographs are available yet." })).toBeVisible();
  await expect(page.locator("img")).toHaveCount(0);
});

test("contact form preselects the product, preserves values after failure and supports safe retry", async ({ page }) => {
  const idempotencyKeys: string[] = [];
  const requestOrigins: string[] = [];
  let attempt = 0;
  await page.route("**/api/public/enquiries", async (route) => {
    attempt += 1;
    idempotencyKeys.push(route.request().headers()["idempotency-key"] ?? "");
    requestOrigins.push(route.request().headers().origin ?? "");
    if (attempt === 1) {
      await route.fulfill({
        status: 503,
        contentType: "application/json",
        body: JSON.stringify({ error: { message: "Enquiry submission is temporarily unavailable. Please try again later." } }),
      });
      return;
    }
    await route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({ data: { accepted: true }, requestId: "browser-test" }),
    });
  });

  await page.goto("/contact?product=chimneys");
  const chimney = page.getByRole("checkbox", { name: /Custom GI-sheet chimneys/ });
  await expect(chimney).toBeChecked();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await expect(page.getByText(/Your details are recorded as an enquiry/)).toBeVisible();
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  await expect(page.locator('a[href*="wa.me"]')).toHaveCount(0);

  await page.getByLabel(/Your name/).fill("Browser Test");
  await page.getByLabel(/Phone number/).fill("+91 98765 43210");
  await page.getByLabel(/Email address/).fill("browser@example.test");
  await page.getByLabel(/City or area/).fill("Hyderabad");
  await page.getByLabel(/Tell us about your requirements/).fill("Please discuss a custom chimney site measurement.");
  await page.getByRole("button", { name: "Send enquiry" }).click();

  await expect(page.locator("form [role=alert]")).toContainText("temporarily unavailable");
  await expect(page.getByLabel(/Your name/)).toHaveValue("Browser Test");
  await expect(page.getByLabel(/Phone number/)).toHaveValue("+91 98765 43210");
  await expect(page.getByLabel(/Tell us about your requirements/)).toHaveValue("Please discuss a custom chimney site measurement.");

  await page.getByRole("button", { name: "Send enquiry" }).click();
  await expect(page.getByRole("status")).toContainText("Your enquiry has been received");
  expect(attempt).toBe(2);
  expect(idempotencyKeys[0]).toBeTruthy();
  expect(idempotencyKeys[1]).toBe(idempotencyKeys[0]);
  expect(requestOrigins).toEqual([new URL(page.url()).origin, new URL(page.url()).origin]);
  await expect(page.getByLabel(/Your name/)).toHaveValue("");
});

test("public robots policy allows public pages and excludes private routes", async ({ page }) => {
  const response = await page.goto("/robots.txt");
  expect(response?.status()).toBe(200);
  const body = await page.locator("body").innerText();
  expect(body).toContain("Allow: /");
  expect(body).toContain("Disallow: /admin");
  expect(body).toContain("Disallow: /api");
  const privateRead = await page.request.get("/api/public/enquiries");
  expect(privateRead.status()).toBe(405);
});

test("every public route reflows at mobile, tablet and desktop widths", async ({ page }) => {
  const routes = ["/", "/products", "/products/stencils", "/products/motor-covers", "/products/chimneys", "/gallery", "/contact"];
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 780 });
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), `${route} at ${width}px`).toBe(200);
      await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        content: document.documentElement.scrollWidth,
      }));
      expect(dimensions.content, `horizontal overflow on ${route} at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
    }
  }
});

test("public navigation works with touch input on a narrow viewport", async ({ browser }) => {
  const context = await browser.newContext({ baseURL: "http://127.0.0.1:3000", viewport: { width: 320, height: 780 }, hasTouch: true });
  try {
    const page = await context.newPage();
    await page.goto("/");
    const productsLink = page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Products" });
    const bounds = await productsLink.boundingBox();
    if (!bounds) throw new Error("Products navigation link is not visible.");
    await page.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await expect(page).toHaveURL(/\/products$/);
    await expect(page.getByRole("heading", { level: 1, name: "GI-sheet product categories" })).toBeVisible();
  } finally {
    await context.close();
  }
});
