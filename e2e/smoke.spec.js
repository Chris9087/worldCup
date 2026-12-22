import { test, expect } from "@playwright/test";

const routes = ["/", "/matches", "/matches/bra-mar", "/guide/brazil", "/guide/ecuador", "/login"];

for (const route of routes) {
  test(`route ${route} renders without page errors`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(route);
    await expect(page.locator("#root")).not.toBeEmpty();
    expect(errors).toEqual([]);
  });
}
