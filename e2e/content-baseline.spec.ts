import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const BASELINE_PATH = path.resolve(process.cwd(), 'e2e/baselines/public-content-baseline.json');

const PUBLIC_ROUTES = [
  '/',
  '/bridal',
  '/party',
  '/editorial',
  '/academy',
  '/portfolio',
  '/portfolio/soft-rose-kanjeevaram-bride',
  '/find-your-look',
  '/saved',
  '/about',
  '/contact',
  '/privacy',
];

interface RouteSnapshot {
  header: string;
  main: string;
  footer: string;
  alts: string[];
}

type BaselineMap = Record<string, RouteSnapshot>;

test.use({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });

test('public pages match content & alt-text baseline with reduced motion', async ({ page }) => {
  const actual: BaselineMap = {};

  for (const route of PUBLIC_ROUTES) {
    await page.goto(route, { waitUntil: 'networkidle' });
    // Ensure client-hydrated controls (e.g. saved count) settle consistently.
    await page.waitForTimeout(200);

    const snapshot = await page.evaluate((): RouteSnapshot => {
      const normalize = (value: string | null | undefined) =>
        (value ?? '').replace(/\s+/g, ' ').trim();

      return {
        header: normalize(document.querySelector('header')?.textContent),
        main: normalize(document.querySelector('main')?.textContent),
        footer: normalize(document.querySelector('footer')?.textContent),
        alts: Array.from(document.querySelectorAll('img')).map((img) =>
          (img.getAttribute('alt') ?? '').replace(/\s+/g, ' ').trim(),
        ),
      };
    });

    actual[route] = snapshot;
  }

  if (process.env.UPDATE_BASELINE === '1' || !fs.existsSync(BASELINE_PATH)) {
    fs.mkdirSync(path.dirname(BASELINE_PATH), { recursive: true });
    fs.writeFileSync(BASELINE_PATH, `${JSON.stringify(actual, null, 2)}\n`, 'utf8');
    console.log(`Wrote content baseline for ${PUBLIC_ROUTES.length} routes to ${BASELINE_PATH}`);
    return;
  }

  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8')) as BaselineMap;

  expect(Object.keys(actual).sort()).toEqual(Object.keys(baseline).sort());
  for (const route of PUBLIC_ROUTES) {
    expect(actual[route]?.header, `${route} header text changed`).toBe(baseline[route]?.header);
    expect(actual[route]?.main, `${route} main text changed`).toBe(baseline[route]?.main);
    expect(actual[route]?.footer, `${route} footer text changed`).toBe(baseline[route]?.footer);
    expect(actual[route]?.alts, `${route} img alt text changed`).toEqual(baseline[route]?.alts);
  }
});
