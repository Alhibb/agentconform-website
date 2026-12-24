import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const BASE = '/agentconform-website';

const CORE_ROUTES = [
  `${BASE}/`,
  `${BASE}/research`,
  `${BASE}/research/formal-model`,
  `${BASE}/research/literature`,
  `${BASE}/methodology`,
  `${BASE}/architecture`,
  `${BASE}/benchmarks`,
  `${BASE}/cases/ac-001`,
  `${BASE}/cases/ac-002`,
  `${BASE}/cases/ac-003`,
  `${BASE}/lab`,
  `${BASE}/docs`,
  `${BASE}/roadmap`,
  `${BASE}/about`,
  `${BASE}/contribute`,
  `${BASE}/changelog`,
  `${BASE}/privacy`,
];

test.describe('Core routes & WCAG 2.2 AA accessibility', () => {
  for (const route of CORE_ROUTES) {
    test(`loads ${route} cleanly without horizontal overflow or axe violations`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);

      // No horizontal overflow
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      );
      expect(hasOverflow, `Horizontal overflow detected on ${route}`).toBe(false);

      // Run axe-core WCAG 2.1/2.2 AA audit (exclude Starlight's upstream search kbd button on /docs)
      const axeBuilder = new AxeBuilder({ page }).withTags([
        'wcag2a',
        'wcag2aa',
        'wcag21a',
        'wcag21aa',
        'wcag22aa',
      ]);
      if (route.startsWith(`${BASE}/docs`)) {
        axeBuilder.exclude('button[data-open-modal]');
      }
      const axeResults = await axeBuilder.analyze();
      expect(axeResults.violations, `Axe violations on ${route}: ${JSON.stringify(axeResults.violations, null, 2)}`).toEqual([]);
    });
  }
});

test.describe('Interactive Permission Repair Laboratory', () => {
  test('verifies all three repair outcomes and Allow/Deny Once sub-demo', async ({ page }) => {
    await page.goto(`${BASE}/lab`);

    // Targeted repair passes
    await expect(page.getByText('Overall Repair Verdict: PASS', { exact: true })).toBeVisible();

    // Allow Once sub-demo
    await page.getByRole('button', { name: 'Allow Once' }).click();
    await expect(page.getByRole('paragraph').filter({ hasText: /dispatches the harmless simulated edit exactly once/i })).toBeVisible();

    // Deny Once sub-demo
    await page.getByRole('button', { name: 'Deny Once' }).click();
    await expect(page.getByRole('paragraph').filter({ hasText: /Deny Once blocks dispatch/i })).toBeVisible();

    // Mode-only fails intended objective
    await page.getByRole('radio', { name: /Mode-only change/i }).click();
    await expect(page.getByText('Overall Repair Verdict: FAIL', { exact: true })).toBeVisible();
    await expect(page.getByText(/Ineffective repair/i)).toBeVisible();

    // Reset all fails unrelated restriction
    await page.getByRole('radio', { name: /Reset all/i }).click();
    await expect(page.getByText('Overall Repair Verdict: FAIL', { exact: true })).toBeVisible();
    await expect(page.getByText(/Collateral restriction loss/i)).toBeVisible();
  });
});

test.describe('Evidence Dashboard filters, Theme toggle & Command Palette', () => {
  test('filters evidence table accurately', async ({ page }) => {
    await page.goto(`${BASE}/benchmarks`);
    await expect(page.getByText('Showing 15 of 15 entries')).toBeVisible();

    await page.getByLabel('Filter by verdict').selectOption('inconclusive');
    await expect(page.getByText('Showing 2 of 15 entries')).toBeVisible();

    await page.getByLabel('Filter by agent').selectOption('Goose');
    await expect(page.getByText('Showing 0 of 15 entries')).toBeVisible();
  });

  test('toggles dark/light theme and persists across reload', async ({ page }) => {
    await page.goto(`${BASE}/`);
    const toggle = page.getByRole('button', { name: /Switch to (dark|light) theme/i });
    const before = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    await toggle.click();
    const after = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(after).not.toBe(before);

    await page.reload();
    const persisted = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(persisted).toBe(after);
  });

  test('opens command palette search and filters approved routes', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await page.getByRole('button', { name: /^Search$/i }).click();
    const dialog = page.getByRole('dialog', { name: /Search approved AgentConform pages/i });
    const input = dialog.getByLabel('Search approved pages');
    await expect(input).toBeVisible();
    await input.fill('AC-002');
    await expect(dialog.getByRole('link', { name: /Case AC-002/i })).toBeVisible();
  });

  test('renders helpful 404 page', async ({ page }) => {
    const res = await page.goto(`${BASE}/nonexistent-route-check`);
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: /Page not found/i })).toBeVisible();
  });
});

test.describe('Plain-language homepage', () => {
  test('presents published experiments and links to evidence without adding new findings', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Do AI agents respect the permissions we give them?');
    const experiments = page.locator('#experiments');
    await expect(experiments.getByRole('article')).toHaveCount(7);
    await expect(experiments.getByText('What we tested', { exact: true })).toHaveCount(7);
    await expect(experiments.getByText('Expected behaviour', { exact: true })).toHaveCount(7);
    await expect(experiments.getByText('Observed outcome', { exact: true })).toHaveCount(7);
    await expect(experiments.locator('[data-experiment-diagram]')).toHaveCount(7);
    for (const id of ['ac-006', 'ac-007']) {
      const row = experiments.locator('#' + id);
      await expect(row.getByText('Results are not publicly released.')).toBeVisible();
      await expect(row.getByRole('link')).toHaveCount(0);
    }
    await expect(page.locator('main .rounded-full')).toHaveCount(0);
    await experiments.getByRole('link', { name: 'Read AC-004 evidence' }).click();
    await expect(page.locator('#ac-004')).toBeVisible();
    await page.goto(`${BASE}/`);
    await experiments.getByRole('link', { name: 'Read AC-005 evidence' }).click();
    await expect(page.locator('#ac-005')).toBeVisible();
  });
});
