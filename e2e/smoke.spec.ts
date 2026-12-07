import { expect, test } from "@playwright/test";
test("development shell renders without exposing unapproved public claims", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  await expect(page.getByRole("heading", { name: "Time To Time" })).toBeVisible();
  await expect(page.getByText("Development environment — not a public business website.")).toBeVisible();
});
