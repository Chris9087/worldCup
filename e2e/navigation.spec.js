import { test, expect } from "@playwright/test";
import { matches } from "../src/data/matches.js";

test("login page shows Google sign-in", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Welcome" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Continue with Google/ })).toBeVisible();
});

test("matches page lists every match and opens a match hub", async ({ page }) => {
  await page.goto("/matches");
  await expect(page.locator("a[href^='/matches/']")).toHaveCount(matches.length);
  await page.locator("a[href='/matches/bra-mar']").click();
  await expect(page).toHaveURL(/\/matches\/bra-mar$/);
});

test("unknown match shows not found and links back", async ({ page }) => {
  await page.goto("/matches/does-not-exist");
  await expect(page.getByRole("heading", { name: "Match not found" })).toBeVisible();
  await page.getByRole("link", { name: /Back to schedule/ }).click();
  await expect(page).toHaveURL(/\/matches$/);
});

test("home page has branding and navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("COPA CONNECT").first()).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
});
