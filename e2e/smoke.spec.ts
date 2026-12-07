import { expect, test } from "@playwright/test";
test("development shell renders without exposing unapproved public claims", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Time To Time" })).toBeVisible();
  await expect(page.getByText("Development environment — not a public business website.")).toBeVisible();
});
