import { test, expect } from "@playwright/test";

// Each test gets a fresh browser context, so it always starts logged out.
// (No emulator wipe: parallel workers share the emulator.)

// Drives the Auth Emulator's fake Google popup.
async function googleSignIn(page) {
  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("button", { name: /Continue with Google/ }).click();
  const popup = await popupPromise;
  await popup.waitForLoadState("load");
  // The emulator page wires up its click handlers after its scripts load, so retry until the form opens.
  await expect(async () => {
    await popup.locator("#add-account-button button").click({ timeout: 2000 });
    await expect(popup.locator("#autogen-button")).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 20_000 });
  await popup.locator("#autogen-button").click();
  await popup.locator("#sign-in").click();
}

test("Google sign-in redirects home and shows Sign Out", async ({ page }) => {
  await page.goto("/login");
  await googleSignIn(page);
  await expect(page).toHaveURL("/");
  if (page.viewportSize().width > 900) {
    await expect(page.getByRole("button", { name: "Sign Out" })).toBeVisible();
  } else {
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("button", { name: /Sign Out/ })).toBeVisible();
  }
});

test("sign out returns to logged-out state", async ({ page }) => {
  await page.goto("/login");
  await googleSignIn(page);
  await expect(page).toHaveURL("/");
  if (page.viewportSize().width <= 900) await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: /Sign Out/ }).first().click();
  if (page.viewportSize().width <= 900) await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("link", { name: /Sign Up|Log ?in|Sign In/ }).first()).toBeVisible();
});

test("closing the popup shows no error", async ({ page }) => {
  await page.goto("/login");
  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("button", { name: /Continue with Google/ }).click();
  await (await popupPromise).close();
  // Firebase notices the closed popup by polling, so allow some time.
  await expect(page.locator(".google-btn")).toBeEnabled({ timeout: 20_000 });
  await expect(page).toHaveURL(/\/login$/);
});

test("logged-out Post a Ride redirects to login", async ({ page }) => {
  await page.goto("/matches/bra-mar");
  await page.getByRole("button", { name: /post (a )?ride|offer a ride/i }).first().click();
  await expect(page).toHaveURL(/\/login$/);
});
