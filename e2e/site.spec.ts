import { expect, test } from '@playwright/test';
import { CONTRIBUTION_CALENDAR } from '../src/app/data/contributions';
import { PROJECTS } from '../src/app/data/open-source';

test('homepage renders the hero with Italian content', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Simone Nigro/);
  await expect(page.locator('h1')).toHaveText('Simone Nigro');
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await expect(page.getByRole('heading', { name: /Chi sono/ })).toBeVisible();
});

test('English page renders translated content', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'About me' })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://www.sndesign.it/en/',
  );
});

test('content is visible without JavaScript (SSG)', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321/');
  await expect(page.locator('h1')).toHaveText('Simone Nigro');
  await expect(page.locator('#progetti article.card').first()).toBeVisible();
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.locator('.nav-links a[href$="#progetti"]')).toBeVisible();
  await expect(page.locator('.menu-toggle')).toBeHidden();
  const firstGroup = page.locator('.contrib-group').first();
  await firstGroup.locator('summary').click();
  await expect(firstGroup.locator('.contrib-prs')).toBeHidden();
  await firstGroup.locator('summary').click();
  await expect(firstGroup.locator('.contrib-prs')).toBeVisible();
  await context.close();
});

test('mobile menu, audio controls and CV work on the English page', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en/');
  await expect(page.getByRole('link', { name: /Résumé/ })).toHaveAttribute(
    'href',
    '/simone-nigro-cv-en.pdf',
  );
  const menu = page.locator('.menu-toggle');
  const mixer = page.locator('.audio-fab');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await mixer.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.audio-panel')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(mixer).toBeFocused();
  await expect(page.locator('.audio-panel')).toBeHidden();
  await menu.click();
  await page.locator('.nav-links a[href$="#progetti"]').click();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#progetti')).toBeInViewport();
  await expect(page).toHaveURL(/\/en\/?#progetti$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('navigation anchor scrolls to the projects section with n cards', async ({ page }) => {
  await page.goto('/');
  await page.locator('.nav-links a[href$="#progetti"]').click();
  await expect(page.locator('#progetti')).toBeInViewport();
  await expect(page.locator('#progetti article.card')).toHaveCount(PROJECTS.length);
});

test('anchors on the English page stay on the English page', async ({ page }) => {
  await page.goto('/en/');
  await page.locator('.nav-links a[href$="#progetti"]').click();
  await expect(page.locator('#progetti')).toBeInViewport();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  // Il router normalizza /en/ in /en dopo l'hydration: accetta entrambe.
  await expect(page).toHaveURL(/\/en\/?(#|$)/);
});

test('language switch goes to the English version', async ({ page }) => {
  await page.goto('/');
  await page.locator('.lang-switch a[href="/en/"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveURL(/\/en\/?(#|$)/);
});

test('hero image is never the full size one on phones', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321/');
  const src = await page.locator('.trefoil').evaluate((img: HTMLImageElement) => img.currentSrc);
  expect(src).toMatch(/\/trefoil-720\.webp$/);
  await context.close();
});

test('agentic and SEO files are served', async ({ request }) => {
  for (const file of [
    'robots.txt',
    'sitemap.xml',
    'llms.txt',
    'humans.txt',
    'og.png',
    'simone-nigro-cv-it.pdf',
    'simone-nigro-cv-en.pdf',
  ]) {
    const res = await request.get(`/${file}`);
    expect(res.status(), file).toBe(200);
  }
});

test('hero stats show formatted numbers', async ({ page }) => {
  await page.goto('/');
  const firstStat = page.locator('.hero-stats .stat-value').first();
  await expect(firstStat).not.toHaveText('0');
  await expect(firstStat).toHaveText(/\d{1,3}(\.\d{3})*/);
});

test('contribution calendar has one square per day and a tooltip', async ({ page }) => {
  await page.goto('/en/');
  const squares = page.locator('.calendar rect');
  await expect(squares).toHaveCount(CONTRIBUTION_CALENDAR.counts.length);
  await squares.last().scrollIntoViewIfNeeded();
  await squares.last().hover();
  await expect(page.locator('.calendar-tip')).toHaveText(/contributions? on /);
});
