import { expect, test } from "@playwright/test";

/**
 * Regression: only the content area may scroll inside the app shell. Absolutely
 * positioned content (e.g. sr-only labels) used to extend the document on short
 * windows, so wheel-scrolling over the sidebar moved the whole screen.
 */
const CASES = [
  { role: "team_member", path: "/my-work" },
  { role: "project_manager", path: "/dashboard" },
  { role: "project_manager", path: "/tickets" },
  { role: "resource_manager", path: "/people" },
];

test.use({ viewport: { width: 1440, height: 680 } });

for (const { role, path } of CASES) {
  test(`${role} ${path}: the page itself never scrolls`, async ({ page }) => {
    await page.addInitScript((r) => {
      localStorage.setItem("tact-ai.demo-role", r);
      localStorage.setItem("tact-ai.tutorial-done", "true");
    }, role);
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.waitForLoadState("networkidle");

    const sizes = await page.evaluate(() => ({
      scroll: document.scrollingElement?.scrollHeight ?? 0,
      viewport: window.innerHeight,
    }));
    expect(sizes.scroll).toBeLessThanOrEqual(sizes.viewport);

    await page.mouse.move(100, 400); // over the sidebar
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => document.scrollingElement?.scrollTop ?? 0)).toBe(0);
  });
}
