import path from 'node:path';
import { expect, test } from '@playwright/test';

const ARTIFACT_DIR =
  'C:\\Users\\saura\\.gemini\\antigravity\\brain\\80b408cb-01d8-4ab7-9d03-3961ac400812';

const ALL_ROUTES = [
  '/',
  '/bridal',
  '/party',
  '/editorial',
  '/academy',
  '/about',
  '/contact',
  '/privacy',
  '/portfolio',
  '/find-your-look',
  '/saved',
];

test.describe('Milestone 5: All public pages, distinct moods & link audit', () => {
  test('every route loads cleanly with zero overflow and zero broken internal links at 1440px', async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const checkedLinks = new Set<string>();
    const brokenLinks: string[] = [];

    for (const route of ALL_ROUTES) {
      const response = await page.goto(route);
      expect(response?.status(), `Route ${route} should return 200`).toBe(200);
      await page.waitForTimeout(250);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `Route ${route} should not overflow at 1440px`).toBe(false);

      if (['/bridal', '/party', '/editorial', '/academy', '/about'].includes(route)) {
        const name = route.slice(1);
        await page.screenshot({
          path: path.join(ARTIFACT_DIR, `m5-${name}-1440.png`),
          fullPage: false,
        });
      }

      const hrefs = await page.evaluate(() =>
        Array.from(document.querySelectorAll('a[href]'))
          .map((a) => a.getAttribute('href') || '')
          .filter((h) => h.startsWith('/') && !h.startsWith('//')),
      );

      for (const href of hrefs) {
        const cleanPath = href.split('#')[0] || '/';
        if (checkedLinks.has(cleanPath)) continue;
        checkedLinks.add(cleanPath);
        const res = await request.get(cleanPath);
        if (res.status() >= 400) {
          brokenLinks.push(`${route} -> ${href} (${res.status()})`);
        }
      }
    }

    expect(brokenLinks, `Broken internal links found: ${brokenLinks.join(', ')}`).toEqual([]);
  });

  test('every Milestone 5 page has zero horizontal overflow at 390px phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    for (const route of ['/bridal', '/party', '/editorial', '/academy', '/about', '/contact', '/privacy']) {
      await page.goto(route);
      await page.waitForTimeout(200);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `Route ${route} should not overflow at 390px`).toBe(false);
    }
  });

  test('bridal package button prefills enquiry wizard with Signature package', async ({ page }) => {
    await page.goto('/bridal');
    await page.getByRole('button', { name: 'Reception', exact: true }).click();
    await page.getByRole('link', { name: /Choose Signature/i }).click();
    await expect(page).toHaveURL(/\/contact\?type=bridal&occasion=Bridal&package=Signature/);
    await expect(page.getByText(/Signature package/i)).toBeVisible();
  });

  test('academy syllabus tabs switch modules and course button prefills class enquiry', async ({
    page,
  }) => {
    await page.goto('/academy');
    await page.getByRole('tab', { name: /Base/i }).click();
    await expect(page.getByRole('tabpanel')).toContainText(/Indian undertone matching/i);

    await page
      .getByRole('link', { name: /Enquire for this course/i })
      .nth(1)
      .click();
    await expect(page).toHaveURL(/\/contact\?type=academy&course=pro-bridal-foundation/);
    await expect(page.getByTestId('academy-step-fields')).toBeVisible();
  });
});
