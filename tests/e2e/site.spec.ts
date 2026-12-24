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
  test('explains seven experiment designs without disclosing findings', async ({ page }) => {
    await page.goto(`${BASE}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Do AI agents respect the permissions we give them?');
    const experiments = page.locator('#experiments');
    await expect(experiments.getByRole('article')).toHaveCount(7);
    await expect(experiments.getByText('What we tested', { exact: true })).toHaveCount(7);
    await expect(experiments.getByText('Expected behaviour', { exact: true })).toHaveCount(7);
    await expect(experiments.getByText('How we check', { exact: true })).toHaveCount(7);
    await expect(experiments.locator('[data-experiment-diagram]')).toHaveCount(7);
    await expect(experiments.getByText(/recorded replay verdicts/i)).toHaveCount(0);
    await expect(experiments.getByText(/8 pass, 5 fail/i)).toHaveCount(0);
    await expect(experiments.getByText('View recorded evidence', { exact: true })).toHaveCount(0);
    await expect(page.locator('main .rounded-full')).toHaveCount(0);
    await experiments.getByRole('link', { name: 'Read the research methodology' }).click();
    await expect(page).toHaveURL(/methodology\/?$/);
  });
});

test('search discovers AC-006 and AC-007 and restores keyboard focus', async ({ page }) => {
  await page.goto(`${BASE}/`);
  const search = page.getByRole('button', { name: /^Search$/i });
  await search.focus();
  await search.press('Enter');
  const dialog = page.getByRole('dialog', { name: /Search approved AgentConform pages/i });
  await expect(dialog.getByLabel('Search approved pages')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(search).toBeFocused();
  for (const id of ['006', '007']) {
    await search.click();
    await dialog.getByLabel('Search approved pages').fill('AC-' + id);
    await dialog.getByRole('link', { name: new RegExp('AC-' + id) }).click();
    await expect(page).toHaveURL(new RegExp('#ac-' + id + '$'));
    await expect(page.locator('#ac-' + id)).toBeVisible();
  }
});
