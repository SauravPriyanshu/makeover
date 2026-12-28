import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PUBLIC_ROUTES = [
  '/',
  '/bridal',
  '/party',
  '/editorial',
  '/academy',
  '/about',
  '/contact',
  '/privacy',
  '/portfolio',
  '/portfolio/soft-rose-kanjeevaram-bride',
  '/find-your-look',
  '/saved',
  '/admin',
];

test.describe('Milestone 8: WCAG 2.2 AA axe audit across every route', () => {
  for (const vp of [
    { name: 'desktop-1440', width: 1440, height: 900 },
    { name: 'phone-390', width: 390, height: 844 },
  ]) {
    test(`zero critical or serious axe violations at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      const findings: Array<{ route: string; id: string; impact: string; nodes: number; help: string }> = [];

      for (const route of PUBLIC_ROUTES) {
        await page.goto(route, { waitUntil: 'networkidle' });
        await page.waitForTimeout(250);

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze();

        for (const v of results.violations) {
          if (v.impact === 'critical' || v.impact === 'serious') {
            findings.push({
              route,
              id: v.id,
              impact: v.impact ?? 'unknown',
              nodes: v.nodes.length,
              help: v.help,
            });
          }
        }
      }

      if (findings.length > 0) {
        console.log(`Axe findings (${vp.name}):`, JSON.stringify(findings, null, 2));
      }

      expect(
        findings,
        `Critical/serious axe violations found at ${vp.name}: ${JSON.stringify(findings)}`,
      ).toEqual([]);
    });
  }
});
