// The graph sketcher (docs/graph-sketcher.md): an app from its own repo, where it is fully tested. These tests check
// what belongs to this site: the links to it (the card on the Courses page, a button on the GCSE and A-level home pages, and the {graph:...} links in the lessons),
// and that it runs here under this site's own security policy.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { ALL_PAGES } from './support/pages';
import { violations } from './support/axe-violations';
import { builtPages, graphLinksIn, readBuiltPage } from '../test-unit/support/graph-link-pages.mjs';
import { GRAPH_LINK_FOLDERS } from '../scripts/graph-links.mjs';

const APP = '/graph-sketcher/';
const TO_APP = 'a[href*="graph-sketcher"]';
const PUBLIC = join(__dirname, '../public');
/** What the entities a link's words may hold read as. */
const ENTITY_CHARACTERS: Record<string, string> = { '&theta;': '\u03b8', '&sup2;': '\u00b2', '&minus;': '\u2212' };
const sitePolicy = /Content-Security-Policy: (.+)/.exec(readFileSync(join(__dirname, '../public/_headers'), 'utf8'))?.[1] ?? '';

/** Opens the app under the site's security policy, which the test server does not send, and notes anything that goes wrong. */
async function openApp(page: Page, hash = ''): Promise<string[]> {
  const trouble: string[] = [];
  page.on('pageerror', (error) => trouble.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') trouble.push(message.text()); });
  page.on('request', (request) => { if (!/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(request.url())) trouble.push(`asked for ${request.url()}`); });
  await page.route((url) => url.pathname === APP, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': sitePolicy } });
  });
  await page.goto(APP + hash);
  return trouble;
}

test('/graph-sketcher/ is linked from the Courses page, and from no other main page; the card opens a new tab each time, so a graph already drawn is kept', { tag: '@site-links' }, async ({ page, context }) => {
  for (const { path } of ALL_PAGES.filter((candidate) => candidate.path !== '/courses/')) {
    const html = await (await page.request.get(path)).text();
    const lessonLinks = graphLinksIn(html);
    expect(html.match(/href="[^"]*graph-sketcher/g)?.length ?? 0, `${path} links to the graph sketcher`).toBe(lessonLinks.length);
    if (lessonLinks.length) expect(GRAPH_LINK_FOLDERS.some((folder) => path.startsWith(`/${folder}`)), `${path} may not link to it`).toBe(true);
  }
  await page.goto('/courses/');
  await expect(page.locator(TO_APP)).toHaveCount(1);
  const link = page.getByRole('link', { name: 'Open the graph sketcher (new tab)' });
  const opening = context.waitForEvent('page');
  await link.click();
  const app = await opening;
  await expect(app).toHaveURL(/\/graph-sketcher\//);
  await expect(app).toHaveTitle(/Graph sketcher/);
  await app.getByRole('textbox', { name: 'Equation', exact: true }).fill('y = 7x - 3');
  await expect(app).toHaveURL(/7x/);
  const openingAgain = context.waitForEvent('page');
  await link.click();
  await expect((await openingAgain).locator('h1')).toBeVisible();
  expect(context.pages()).toHaveLength(3);
  await expect(app).toHaveURL(/7x/);
  await expect(app.getByRole('textbox', { name: 'Equation', exact: true })).toHaveValue('y = 7x - 3');
  // and the way back, for anyone who came from a shared link
  await app.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(app.getByRole('link', { name: 'Free maths courses (new tab)' })).toHaveAttribute('href', 'https://mathscourses.uk/courses/');
});

test('/graph-sketcher/ opens in a new tab from the GCSE and A-level home pages, at the level of the course', async ({ page, context }) => {
  for (const [course, level] of [['gcse', 'GCSE'], ['a-level', 'A-level']]) {
    await page.goto(`/courses/${course}/`);
    const opening = context.waitForEvent('page');
    await page.locator('.hero-actions').getByRole('link', { name: 'Graph sketcher (new tab)', exact: true }).click();
    const app = await opening;
    await expect(app.getByRole('group', { name: 'Level' }).getByRole('button', { pressed: true })).toHaveText(level);
  }
});

/** What a link asks the app to draw: its lines, the slider letters it sets, and the ends it gives them. */
function asked(hash: string): { lines: string[]; sliders: string[]; ranges: { letter: string; from: string; to: string; step?: string }[] } {
  const pairs = hash.split('&').map((pair) => [pair.slice(0, pair.indexOf('=')), decodeURIComponent(pair.slice(pair.indexOf('=') + 1))]);
  return {
    lines: pairs.filter(([name]) => name === 'line').map(([, value]) => value),
    sliders: pairs.filter(([name]) => /^[abcdhkmnpq]$/.test(name)).map(([name]) => name),
    ranges: pairs.filter(([name]) => name === 'range').map(([, value]) => value.split(',')).map(([letter, from, to, step]) => ({ letter, from, to, step })),
  };
}

test('/graph-sketcher/ links in the lessons are named by the words of their source, each unlike the others on its page', { tag: '@smoke' }, async ({ page }) => {
  const paths = builtPages(PUBLIC).filter((path) => graphLinksIn(readBuiltPage(PUBLIC, path)).length);
  expect(paths.length).toBeGreaterThanOrEqual(3);
  for (const path of paths) {
    const source = readFileSync(join(__dirname, '../src/pages', path), 'utf8');
    const names = source.split('\n').map((line) => line.trim()).filter((line) => line.startsWith('{graph:'))
      .map((line) => `Try it: ${line.slice(line.lastIndexOf(' | ') + 3, line.lastIndexOf('}')).replace(/&\w+;/g, (entity) => ENTITY_CHARACTERS[entity] ?? entity)} (graph sketcher, new tab)`);
    expect(new Set(names).size, `${path}: two links with the same name`).toBe(names.length);
    await page.goto(`/${path}`);
    const links = page.locator('.try-graph a');
    await expect(links).toHaveCount(names.length);
    for (const [index, name] of names.entries()) await expect(links.nth(index)).toHaveAccessibleName(name);
  }
});

/** The curves, by their number, that have some part inside the picture: one that is drawn wholly outside it is not. */
function curvesInView(page: Page): Promise<number> {
  return page.locator('svg.graph').evaluate((svg) => {
    const { x, y, width, height } = (svg as SVGSVGElement).viewBox.baseVal;
    const seen = new Set<string>();
    for (const path of svg.querySelectorAll<SVGPathElement>('path.curve')) {
      const length = path.getTotalLength();
      const steps = Math.min(5_000, Math.ceil(length / 4));
      for (let step = 0; step <= steps; step += 1) {
        const point = path.getPointAtLength((length * step) / Math.max(steps, 1));
        if (point.x >= x && point.x <= x + width && point.y >= y && point.y <= y + height) {
          seen.add(/curve-\d/.exec(path.getAttribute('class') ?? '')?.[0] ?? '');
          break;
        }
      }
    }
    return seen.size;
  });
}

test('/graph-sketcher/ draws every curve of every link in the lessons, with its sliders', { tag: '@smoke' }, async ({ page }) => {
  const links = builtPages(PUBLIC).flatMap((path) => graphLinksIn(readBuiltPage(PUBLIC, path))
    .map(({ href }) => ({ path, hash: href.slice(href.indexOf('#') + 1).replaceAll('&amp;', '&') })));
  expect(links.length).toBeGreaterThanOrEqual(15);
  test.setTimeout(30_000 + links.length * 1_000);
  const trouble = await openApp(page);
  const box = page.getByRole('textbox', { name: 'Equation', exact: true });
  const wrong: string[] = [];
  for (const { path, hash } of links) {
    const { lines, sliders, ranges } = asked(hash);
    // A line of its own first, so that nothing left over from the link before can pass for this one.
    await page.evaluate(() => { location.hash = 'line=y=12345'; });
    await expect(box).toHaveValue('y=12345');
    await page.evaluate((next) => { location.hash = next; }, hash);
    await expect(box).not.toHaveValue('y=12345');
    const isDrawn = await expect.poll(() => curvesInView(page), { timeout: 2_000 }).toBe(lines.length).then(() => true, () => false);
    const problems = [
      ...(isDrawn ? [] : [`${await curvesInView(page)} of ${lines.length} curves in view`]),
      ...((await page.getByText(/The curve is out of view|I can.t find any points/).count()) ? ['the app says there is nothing to see'] : []),
      ...((await box.getAttribute('aria-invalid')) === 'true' ? ['the selected line has a mistake'] : []),
      ...((await page.getByText('A line in this link could not be read').count()) ? ['a line could not be read'] : []),
    ];
    for (const letter of sliders) {
      if ((await page.locator(`input[type="range"][aria-label="${letter}"]`).count()) !== 1) problems.push(`no slider ${letter}`);
    }
    for (const { letter, from, to, step } of ranges) {
      const slider = page.locator(`input[type="range"][aria-label="${letter}"]`);
      if ((await slider.count()) !== 1) continue; // said above
      const track = await slider.evaluate((input) => {
        const { min, max, step: move } = input as HTMLInputElement;
        return { min, max, step: move };
      });
      const isAsAsked = Number(track.min) === Number(from) && Number(track.max) === Number(to) && (step === undefined || Number(track.step) === Number(step));
      if (!isAsAsked) problems.push(`the slider ${letter} runs from ${track.min} to ${track.max}, not ${from} to ${to}`);
    }
    if (problems.length) wrong.push(`${path}: ${lines.join('; ')}: ${problems.join(', ')}`);
  }
  expect(wrong).toEqual([]);
  expect(trouble).toEqual([]);
});

test('/graph-sketcher/ opened from any link in the lessons on a phone shows its first slider whole, as the words of the link say to change it', { tag: '@smoke' }, async ({ page }) => {
  const hashes = builtPages(PUBLIC).flatMap((path) => graphLinksIn(readBuiltPage(PUBLIC, path)).map(({ href }) => href.slice(href.indexOf('#')).replaceAll('&amp;', '&')));
  expect(hashes.length).toBeGreaterThanOrEqual(15);
  test.setTimeout(30_000 + hashes.length * 2_000);
  await page.setViewportSize({ width: 360, height: 640 });
  for (const hash of hashes) {
    // The app does this once, as it opens, so each link needs a page of its own.
    await page.goto('about:blank');
    await page.goto(APP + hash);
    await expect(page.getByRole('slider').first(), hash).toBeInViewport({ ratio: 1 });
  }
});

test('/graph-sketcher/ draws what is typed under the security policy of this site, and asks no other site for anything', async ({ page }) => {
  expect(sitePolicy).toContain("default-src 'self'");
  const trouble = await openApp(page);
  const box = page.getByRole('textbox', { name: 'Equation', exact: true });
  await box.fill('y = x^2 + c');
  await box.press('Enter');
  await expect(page.getByRole('slider', { name: 'c', exact: true })).toBeVisible();
  await expect(page).toHaveURL(/#.*x\^2/);
  expect(trouble).toEqual([]);
});

test('/graph-sketcher/ opens with the graph that its address names', async ({ page }) => {
  const trouble = await openApp(page, '#line=y=x^2-4x+3');
  await expect(page.getByRole('textbox', { name: 'Equation', exact: true })).toHaveValue(/x\^2\s*-\s*4x\s*\+\s*3/);
  // in the table of key points, which is closed until it is asked for
  await expect(page.locator('td', { hasText: 'Root (3, 0)' })).toBeAttached();
  expect(trouble).toEqual([]);
});

test('/graph-sketcher/ sends nothing that is typed, and keeps it only in the address, as the Courses and privacy pages say', async ({ page, context }) => {
  const sent: string[] = [];
  page.on('request', (request) => sent.push(`${request.method()} ${new URL(request.url()).pathname}${new URL(request.url()).search}`));
  await openApp(page);
  await page.getByRole('textbox', { name: 'Equation', exact: true }).fill('y = 31415x');
  await expect(page).toHaveURL(/#.*31415/);
  await page.reload();
  await expect(page.locator('h1')).toBeVisible();
  expect(sent.length).toBeGreaterThan(2);
  const ownFiles = readdirSync(join(__dirname, '../vendor/graph-sketcher'), { recursive: true }).map((file) => `GET ${APP}${String(file).replaceAll('\\', '/')}`);
  for (const request of sent) expect([`GET ${APP}`, ...ownFiles]).toContain(request);
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  expect(await context.cookies()).toEqual([]);
  await page.goto('/courses/');
  await expect(page.locator('.card', { hasText: 'Graph sketcher' })).toContainText('Nothing you type is sent to us. Your graph is kept in the page’s address, so your browser’s history may remember it.');
  await page.goto('/privacy.html');
  await expect(page.locator('body')).toContainText('What you type in the graph sketcher is kept in that page’s address');
  await expect(page.locator('body')).toContainText('To remove that, clear your browser’s history too.');
});

for (const width of [320, 1280]) {
  test(`/graph-sketcher/ has no axe violations and does not scroll sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await openApp(page, '#line=y=x^2-4x+3');
    await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(await violations(page)).toEqual([]);
  });
}
