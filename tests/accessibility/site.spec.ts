import { test, expect } from "@playwright/test";
import { scanAccessibility } from "../../scripts/axe";
import { figmaRoutes } from "../../lib/routes";

const routes = [
  ...figmaRoutes.map(({ route }) => route),
  "/join-group",
  "/blog",
  "/blog/how-to-get-from-zanzibar-to-mikumi",
];

for (const route of routes)
  test("WCAG 2.2 AA scan " + route, async ({ page }) => {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    const result = await scanAccessibility(page);
    expect(
      result.violations.map((v) => ({
        rule: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
    ).toEqual([]);
  });
