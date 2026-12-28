// The KS3 book (public from the start). Run on its own with `npx playwright test ks3`.
// The page list is derived from the unit folders, so a unit PR never edits this file (docs/ks3-plan.md section 8).
// The tools are tested on the private /courses/ks3/tools.html page, and in use on the live unit pages below.
import AxeBuilder from '@axe-core/playwright';
import { servedHref } from '../scripts/clean-links.mjs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { servedPath } from '../scripts/served-path.mjs';

const ROOT = join(__dirname, '..');
const UNITS = join(ROOT, 'src/book/ks3/units');
const ALL = readdirSync(UNITS);
const LIVE = ALL.filter((id) => existsSync(join(UNITS, id, 'page.html')));
const YEARS = [7, 8, 9];
const MINUS = '\u2212';
const ADULT_PAGES = ['parents', 'teachers', 'scheme'].map((name) => `/courses/ks3/${name}.html`);
const KEY_PAGES = YEARS.map((year) => `/courses/ks3/key/y${year}.html`);
const PAGES = ['/courses/ks3/', '/courses/ks3/tools.html', '/courses/ks3/glossary.html', ...ADULT_PAGES, ...KEY_PAGES, ...LIVE.map((id) => `/courses/ks3/${id}.html`)];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const axe = async (page: import('@playwright/test').Page) =>
  (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.help} ${v.nodes[0]?.target.join(' ')}`);
const sitemap = () => readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8');

test('the KS3 hub is public: in the sitemap, linked from Courses, indexable', async ({ page }) => {
  expect(sitemap()).toContain('<loc>https://mathscourses.uk/courses/ks3/</loc>');
  await page.goto('/courses/');
  await expect(page.locator('a[href="ks3/"]')).toHaveCount(1);
  await page.goto('/courses/ks3/');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.locator('h1')).toHaveText(/Years 7 to 9/);
});

test('the hub: the "Parent, carer or teacher?" line sits in the page column, lined up with the legend', async ({ page }) => {
  await page.goto('/courses/ks3/');
  const adultsX = (await page.locator('#grown-ups').boundingBox())?.x;
  const legendX = (await page.locator('.ks3-legend').boundingBox())?.x;
  expect(adultsX).toBeDefined();
  expect(Math.abs((adultsX ?? 0) - (legendX ?? -100))).toBeLessThan(2);
});

test('the hub shows every unit under its year; unwritten ones say "Coming soon"; two whole units are tagged optional, GCSE topic', async ({ page }) => {
  await page.goto('/courses/ks3/');
  await expect(page.locator('[data-unit]')).toHaveCount(ALL.length);
  await expect(page.locator('.ks3-card.planned .ks3-soon')).toHaveCount(ALL.length - LIVE.length);
  for (const year of YEARS) {
    await expect(page.locator(`#year-${year}`)).toHaveText(`Year ${year}`);
    await expect(page.locator(`.ks3-y${year} .ks3-card`)).toHaveCount(ALL.filter((id) => id.startsWith(`y${year}-`)).length);
  }
  await expect(page.locator('.ks3-tag')).toHaveCount(2);
  await expect(page.locator('[data-unit="y9-bearings"] .ks3-tag')).toHaveText('Optional, GCSE topic');
  await expect(page.locator('[data-unit="y9-fractional-indices"] .ks3-tag')).toHaveText('Optional, GCSE topic');
  await expect(page.locator('[data-unit="y7-ready"] .ks3-tag')).toHaveCount(0);
  for (const card of await page.locator('.ks3-card').all()) {
    await expect(card.locator('h3')).toContainText(/\S/);
    await expect(card.locator('.ks3-strand')).toContainText(/\S/);
    await expect(card.locator('.ks3-blurb')).toContainText(/\S/);
  }
});

for (const path of PAGES) {
  test(`${path}: no third-party requests and no axe violations, light, dark and at 320px`, async ({ page }) => {
    const foreign: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith('http://localhost') && !r.url().startsWith('data:')) foreign.push(r.url()); });
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(foreign).toEqual([]);
    expect(await axe(page)).toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await axe(page)).toEqual([]);
    await page.setViewportSize({ width: 320, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    // Linux (CI, many Android phones) falls back to a wider font than Windows, and a long formula that fitted on
    // Windows ran off the page there. A deliberately wide font catches that on every machine.
    await page.addStyleTag({ content: '* { font-family: Verdana, "DejaVu Sans", sans-serif !important; }' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), 'at 320px in a wide font').toBeLessThanOrEqual(320);
  });
}

test('the hub: a strand filter and one switch for the curriculum wording, both by keyboard', async ({ page }) => {
  await page.goto('/courses/ks3/');
  const status = page.locator('.ks3-filter-status');
  await expect(status).toHaveText(`Showing all ${ALL.length} units.`);
  const algebra = page.getByRole('button', { name: 'Algebra', exact: true });
  await expect(algebra).toHaveAttribute('aria-pressed', 'false');
  await algebra.focus();
  await page.keyboard.press('Enter');
  await expect(algebra).toHaveAttribute('aria-pressed', 'true');
  const algebraCount = await page.locator('.ks3-card[data-strand="a"]').count();
  expect(algebraCount).toBeGreaterThan(20);
  await expect(page.locator('.ks3-card:visible')).toHaveCount(algebraCount);
  await expect(status).toHaveText(`Showing ${algebraCount} Algebra units.`);
  await page.getByRole('button', { name: 'All strands' }).click();
  await expect(page.locator('.ks3-card:visible')).toHaveCount(ALL.length);
  const first = page.locator('.ks3-card').first();
  await expect(first.locator('.ks3-covers')).toBeHidden();
  const toggle = page.getByRole('button', { name: /curriculum wording/ });
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(toggle).toHaveText('Hide curriculum wording');
  await expect(first.locator('.ks3-covers')).toBeVisible();
  expect(await axe(page)).toEqual([]);
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await axe(page)).toEqual([]);
});

test('the private pages (tools preview, recordings review) are noindex, out of the sitemap and out of the search index', async ({ page }) => {
  const searchIndex = readFileSync(join(ROOT, 'public/courses/ks3/search-index.json'), 'utf8');
  for (const name of ['tools', 'audio-review']) {
    expect(sitemap()).not.toContain(`ks3/${name}`);
    expect(searchIndex).not.toContain(`${name}.html`);
    await page.goto(`/courses/ks3/${name}.html`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  }
});

test('the parents, teachers and scheme pages are public: in the sitemap, indexable, linked from the hub', async ({ page }) => {
  for (const path of ADULT_PAGES) {
    expect(sitemap(), path).toContain(`<loc>https://mathscourses.uk${servedPath(path)}</loc>`);
    await page.goto('/courses/ks3/');
    await expect(page.locator(`a[href="${servedHref(`${path.split('/').pop()}`, () => true)}"]`).first()).toBeVisible();
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('h1')).toBeVisible();
    const text = await page.locator('main').innerText();
    expect(text.match(/(just|simply|easy|obviously)/gi), 'banned words').toBeNull();
    expect(text, 'stray entity or token text').not.toMatch(/(ldquo|rdquo|rsquo|&[a-z]+;|{[a-z-]+})/);
    expect(text, 'no prices or DBS wording').not.toMatch(/(\u00a3\s?\d|\bDBS\b)/);
  }
});

test('the parents page names the real storage keys and links no removed page; the teachers page links every year key and the scheme', async ({ page }) => {
  await page.goto('/courses/ks3/parents.html');
  const text = (await page.locator('main').textContent()) ?? '';
  for (const name of ['mc-ks3-v1', 'mc-ks3-read', 'online']) expect(text).toContain(name);
  for (const removedPage of ['safeguarding', 'about', 'contact']) {
    await expect(page.locator(`main a[href$="${removedPage}"]`), removedPage).toHaveCount(0);
  }
  // the storage names it states are the ones the book really writes
  const code = readFileSync(join(ROOT, 'public/js/book.mjs'), 'utf8');
  expect(code).toContain('`mc-${BOOK_ID}-v1`');
  expect(code).toContain('`mc-${BOOK_ID}-read`');
  await page.goto('/courses/ks3/teachers.html');
  for (const year of YEARS) await expect(page.locator(`a[href="key/y${year}"]`)).toHaveCount(1);
  await expect(page.locator('a[href="scheme"]').first()).toBeVisible();
  await expect(page.locator('a[href="y7-ready"]')).not.toHaveCount(0);
  expect(await page.locator('main').innerText()).not.toMatch(/audio-review|recordings/i);
});

for (const year of YEARS) {
  test(`Year ${year} answer key: noindex, not in the sitemap, linked only from the teachers page, one row per question`, async ({ page, request }) => {
    const path = `/courses/ks3/key/y${year}.html`;
    expect(sitemap()).not.toContain('/key/');
    expect(readFileSync(join(ROOT, 'public/courses/ks3/search-index.json'), 'utf8')).not.toContain('/key/');
    const yearUnits = LIVE.filter((id) => id.startsWith(`y${year}-`));
    let expected = 0;
    for (const id of yearUnits) {
      expected += (readFileSync(join(UNITS, id, 'page.html'), 'utf8').match(/<div class="q"/g) ?? []).length;
      expect(readFileSync(join(ROOT, `public/courses/ks3/${id}.html`), 'utf8'), `${id} must not link to a key`).not.toContain('key/y');
    }
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex, nofollow/);
    await expect(page.locator('[data-key-unit]')).toHaveCount(yearUnits.length);
    await expect(page.locator('.key-table > tbody > tr')).toHaveCount(expected);
    expect(expected).toBeGreaterThan(yearUnits.length * 10);
    for (const row of await page.locator('.key-table > tbody > tr').all()) expect((await row.locator(':scope > td').nth(1).innerText()).trim().length, 'every question has an answer').toBeGreaterThan(0);
    // the first unit's first question: answer and working are in the page, and the button shows the working
    const first = page.locator(`#${yearUnits[0]}-q1`);
    await expect(first.locator('.key-working')).toBeHidden();
    await page.getByRole('button', { name: 'Show worked solutions' }).click();
    await expect(first.locator('.key-working')).toBeVisible();
    // every link on the key page resolves
    for (const href of new Set(await page.locator('main a[href]').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? '')))) {
      if (href.startsWith('#')) await expect(page.locator(href), href).toHaveCount(1);
      else expect((await request.get(new URL(href, `http://localhost${path}`).pathname)).ok(), href).toBe(true);
    }
  });
}

test('on a phone the title and lead come before the buttons on the parents, teachers, scheme and key pages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of [...ADULT_PAGES, '/courses/ks3/key/y7.html']) {
    await page.goto(path);
    const titleTop = (await page.locator('main h1').boundingBox())!.y;
    const leadTop = (await page.locator('main .lead').boundingBox())!.y;
    const buttonsTop = (await page.locator('main .hero-actions').first().boundingBox())!.y;
    expect(titleTop, `${path}: title above buttons`).toBeLessThan(buttonsTop);
    expect(leadTop, `${path}: lead above buttons`).toBeLessThan(buttonsTop);
  }
});

test('the scheme of work lists every unit once, in syllabus order, in three terms a year; every link resolves', async ({ page, request }) => {
  await page.goto('/courses/ks3/scheme.html');
  await expect(page.locator('[data-unit]')).toHaveCount(ALL.length);
  const syllabusIds = [...readFileSync(join(ROOT, 'docs/ks3-syllabus.md'), 'utf8').matchAll(/^\| (y[789]-[a-z0-9-]+) \|/gm)].map((m) => m[1]);
  expect(await page.locator('[data-unit]').evaluateAll((rows) => rows.map((row) => row.getAttribute('data-unit')))).toEqual(syllabusIds);
  for (const year of YEARS) {
    await expect(page.locator(`#year-${year}`)).toHaveText(`Year ${year}`);
    const sizes = await page.locator(`h3[id^="y${year}-term-"]`).evaluateAll((heads) => heads.map((h) => h.nextElementSibling?.querySelectorAll('tbody tr').length ?? 0));
    expect(sizes).toHaveLength(3);
    expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
  }
  await expect(page.locator('main')).toContainText('suggestion');
  await expect(page.locator('main')).toContainText('Block 1 (autumn)');
  await expect(page.locator('main')).toContainText('Block 3 (summer)');
  await expect(page.locator('.ks3-tag')).toHaveCount(2);
  const hrefs = await page.locator('main a[href]:not([href^="#"]):not([href*=":"])').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  expect(hrefs.length).toBeGreaterThan(ALL.length);
  for (const href of new Set(hrefs)) expect((await request.get(`/courses/ks3/${href}`)).ok(), href).toBe(true);
});

test('the course points onward and back: KS2 to KS3, KS3 to GCSE, and Ready for GCSE? back to the new Year 9 units', async ({ page, request }) => {
  await page.goto('/courses/ks2/y6-ready-secondary.html');
  await expect(page.locator('a[href="../ks3/"]')).toHaveCount(1);
  await expect(page.locator('a[href="../ks3/y7-ready"]')).toHaveCount(1);
  await page.goto('/courses/ks3/');
  await expect(page.locator('a[href="../gcse/"]')).toHaveCount(1);
  await expect(page.locator('a[href="../ks2/"]')).toHaveCount(1);
  await page.goto('/courses/ks3/y9-ready-gcse.html');
  await expect(page.locator('a[href="../gcse/"]')).not.toHaveCount(0);
  for (const id of ['y9-simultaneous', 'y9-trig-angles', 'y9-statistics-compare']) {
    expect(await page.locator(`a[href="${servedHref(`${id}`, () => true)}"]`).count(), `${id} is linked from its area`).toBeGreaterThanOrEqual(2);
    expect((await request.get(`/courses/ks3/${id}.html`)).ok(), id).toBe(true);
  }
  for (const href of ['/courses/gcse/index.html', '/courses/ks2/index.html']) expect((await request.get(href)).ok(), href).toBe(true);
});
test('KS3 pages have no mascots and no baby talk', async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    const text = await page.locator('main').innerText();
    expect(text, path).not.toMatch(/\b(Pip|Captain Count)\b/);
  }
});

// ---- The hands-on tools (public/js/ks3.mjs), on the private tools page ----
const TOOLS_PAGE = '/courses/ks3/tools.html';

test('every tool has a one-line instruction above it, and is built by the script', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const boxes = page.locator('.manip[data-manip]');
  expect(await boxes.count()).toBeGreaterThanOrEqual(4);
  for (const box of await boxes.all()) {
    await expect(box).toHaveClass(/manip-ready/);
    const help = box.locator('> .manip-help');
    await expect(help).toBeVisible();
    await expect(help).toContainText(/\w{3,} .*\w{3,}/);
  }
});

test('number line: arrow keys cross zero into the negatives, and the value is said in words', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const tool = page.locator('.manip[data-manip="number-line"]').first();
  const slider = tool.getByRole('slider');
  await expect(slider).toHaveAttribute('aria-valuenow', '-3');
  await expect(slider).toHaveAttribute('aria-valuetext', 'minus 3');
  await slider.focus();
  await page.keyboard.press('Home');
  await expect(slider).toHaveAttribute('aria-valuenow', '-5');
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', 'minus 4');
  await expect(tool.locator('.manip-say')).toHaveText('The marker is on minus 4, 4 to the left of zero.');
  await tool.getByRole('button', { name: 'Go to 0' }).click();
  await expect(slider).toHaveAttribute('aria-valuenow', '0');
  await expect(tool.locator('.manip-say')).toContainText('exactly on zero');
  await slider.focus();
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuenow', '5');
  await expect(tool.locator('.nl-label').first()).toHaveText(`${MINUS}5`);
});

test('number line: decimal hops add up exactly (three tenths, not 0.30000000000000004)', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const tool = page.locator('.manip[data-manip="number-line"]').nth(1);
  const slider = tool.getByRole('slider');
  await slider.focus();
  for (let i = 0; i < 3; i += 1) await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuenow', '0.3');
  await tool.getByRole('button', { name: 'Hop back 0.5' }).click();
  await expect(slider).toHaveAttribute('aria-valuetext', 'minus 0.2');
  await expect(tool.locator('.manip-say')).toContainText('minus 0.2, 0.2 to the left of zero');
  await tool.getByRole('button', { name: 'Hop on 0.1' }).click();
  await expect(slider).toHaveAttribute('aria-valuenow', '-0.1');
});

test('algebra tiles: the same step on both sides solves 2x + 3 = 11, by keyboard, said in words', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const tool = page.locator('.manip[data-manip="algebra-tiles"]');
  const total = tool.locator('.manip-total');
  await expect(total).toContainText('2x + 3 = 11');
  await expect(tool.locator('.at-left .at-x')).toHaveCount(2);
  await expect(tool.locator('.at-left .at-one')).toHaveCount(3);
  await expect(tool.locator('.at-right .at-one')).toHaveCount(11);
  await expect(tool.locator('.at-left')).toHaveAttribute('aria-label', 'Left side: 2 x tiles and 3 one tiles');
  await tool.getByRole('button', { name: 'Divide both sides by 3' }).click();
  await expect(tool.locator('.manip-say')).toContainText('cannot divide both sides by 3');
  await expect(total).toContainText('2x + 3 = 11');
  const takeOne = tool.getByRole('button', { name: 'Take 1 from both sides' });
  await takeOne.focus();
  for (let i = 0; i < 3; i += 1) await page.keyboard.press('Enter');
  await expect(total).toContainText('2x = 8');
  await expect(tool.locator('.manip-say')).toContainText('Both sides stay balanced');
  await tool.getByRole('button', { name: 'Divide both sides by 2' }).click();
  await expect(total).toContainText('x = 4');
  await expect(tool.locator('.manip-say')).toContainText('x equals 4. The equation is solved.');
  await tool.getByRole('button', { name: 'Start again' }).click();
  await expect(total).toContainText('2x + 3 = 11');
});

test('algebra tiles: negative counts are drawn as dashed tiles with a minus sign, never by colour alone', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const tool = page.locator('.manip[data-manip="algebra-tiles"]');
  for (let i = 0; i < 4; i += 1) await tool.getByRole('button', { name: 'Take 1 from both sides' }).click();
  await expect(tool.locator('.at-left .at-neg')).toHaveCount(1);
  await expect(tool.locator('.at-left .at-one.at-neg')).toHaveText(`${MINUS}1`);
  await expect(tool.locator('.at-left')).toHaveAttribute('aria-label', 'Left side: 2 x tiles and minus 1 one tile');
  expect(await tool.locator('.at-left .at-neg').evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('dashed');
});

test('graph plotter: m and c draw the line, the line is described in words, and the trace reads off points', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const tool = page.locator('.manip[data-manip="graph-plotter"]');
  await expect(tool.locator('.gp-equation')).toHaveText('y = 2x + 1');
  await expect(tool.locator('.manip-total')).toContainText('goes up 2 for every 1 along');
  await expect(tool.locator('.manip-points')).toContainText(`(${MINUS}2, ${MINUS}3), (${MINUS}1, ${MINUS}1), (0, 1), (1, 3), (2, 5)`);
  await tool.getByLabel('m (gradient)').fill('-1');
  await tool.getByLabel('c (y-intercept)').fill('3');
  await expect(tool.locator('.gp-equation')).toHaveText(`y = ${MINUS}x + 3`);
  await expect(tool.locator('.manip-total')).toContainText('goes down 1 for every 1 along');
  await expect(tool.locator('.manip-total')).toContainText('crosses the y-axis at 3');
  await expect(tool.locator('.manip-total')).toContainText('crosses the x-axis at 3');
  await expect(tool.locator('.manip-say')).toContainText('goes down 1 for every 1 along');
  const trace = tool.getByLabel('Trace along the line: x');
  await trace.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(tool.locator('.manip-say')).toHaveText('On the line, x is 2 and y is 1: the point (2, 1).');
  await trace.fill('-5');
  await expect(tool.locator('.manip-say')).toContainText('x is minus 5 and y is 8, but that point is off the graph.');
  await expect(tool.locator('.gp-dot')).toHaveAttribute('visibility', 'hidden');
  await tool.getByLabel('m (gradient)').fill('0');
  await expect(tool.locator('.gp-equation')).toHaveText('y = 3');
  await expect(tool.locator('.manip-total')).toContainText('never crosses the x-axis');
  await tool.getByLabel('m (gradient)').fill('');
  await expect(tool.locator('.manip-say')).toHaveText('Type a number for m.');
});

test('graph plotter: the line is drawn between the right points, and values are kept inside the axes', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const tool = page.locator('.manip[data-manip="graph-plotter"]');
  await tool.getByLabel('m (gradient)').fill('1');
  await tool.getByLabel('c (y-intercept)').fill('0');
  // y = x passes through the middle of the picture: the line's two ends are on opposite corners of the plot area.
  const [x1, y1, x2, y2] = await tool.locator('.gp-line').evaluate((el) => ['x1', 'y1', 'x2', 'y2'].map((a) => Number(el.getAttribute(a))));
  expect(x1 + x2).toBeCloseTo(400, 5);
  expect(y1 + y2).toBeCloseTo(400, 5);
  expect(y1).toBeGreaterThan(y2);
  await tool.getByLabel('c (y-intercept)').fill('50');
  await expect(tool.getByLabel('c (y-intercept)')).toHaveValue('6');
  await expect(tool.locator('.manip-total')).toContainText('y-intercept 6');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('each tool shows its plain sentence instead', async ({ page }) => {
    await page.goto(TOOLS_PAGE);
    expect(await page.locator('.manip[data-manip]').count()).toBeGreaterThanOrEqual(4);
    for (const box of await page.locator('.manip[data-manip]').all()) {
      await expect(box.locator('p')).toHaveCount(1);
      await expect(box.locator('p')).toContainText(/\w{3,} .*\w{3,}/);
    }
  });
});

test('the tools pass axe in use (light and dark), and never push the page wider than 320px', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  await page.locator('.manip[data-manip="number-line"]').first().getByRole('button', { name: 'Hop on 1' }).click();
  await page.locator('.manip[data-manip="algebra-tiles"]').getByRole('button', { name: 'Take 1 from both sides' }).click();
  await page.locator('.manip[data-manip="graph-plotter"]').getByLabel('m (gradient)').fill('-2.5');
  expect(await axe(page)).toEqual([]);
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await axe(page)).toEqual([]);
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  for (const box of await page.locator('.manip').all()) {
    const rect = (await box.boundingBox())!;
    expect(rect.x + rect.width, 'a tool stays inside a 320px screen').toBeLessThanOrEqual(320);
  }
});

test('every tool control is a 44px target', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  for (const control of await page.locator('.manip button, .manip input[type="number"]').all()) {
    expect((await control.boundingBox())!.height, (await control.getAttribute('aria-label')) ?? 'control').toBeGreaterThanOrEqual(44);
  }
});

// ---- Success state, design and big screens (the question card on the tools page stands in for a unit until one is live) ----
test('a right answer shows a green border and a tick badge, switches Check off, and animates only if motion is allowed', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(TOOLS_PAGE);
  const q = page.locator('.q[data-mode="value"]').first();
  const badge = (name: string) => q.evaluate((el, prop) => getComputedStyle(el, '::after').getPropertyValue(prop), name);
  expect(await badge('content')).not.toContain('Right');
  await q.locator('.q-form input').fill('4');
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q).toHaveClass(/q-correct/);
  await expect(q.locator('.q-feedback')).toHaveText('Right. Here is why:');
  await expect(q.locator('.btn-check')).toBeDisabled();
  expect(await badge('content')).toContain('Right');
  expect(await q.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe('3px');
  expect(await q.evaluate((el) => parseFloat(getComputedStyle(el).paddingTop))).toBeGreaterThanOrEqual(30);
  expect(await badge('animation-name')).toBe('ks3-pop');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(await axe(page)).toEqual([]);
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  expect(await badge('animation-name')).toBe('none');
  expect(await axe(page)).toEqual([]);
});

test('the symbol keys show on KS3 question cards that need them (negatives and fractions are typed), not on the rest, and a wrong answer gets its own message', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const q = page.locator('.q[data-mode="value"]').first();
  await q.locator('.q-form input').fill('7');
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q.locator('.q-feedback')).toContainText('Take the 3 away instead');
  await q.locator('.q-form input').focus();
  await expect(q.locator('.sym-row'), 'no minus key on a question whose answer cannot be negative').toHaveCount(0);
  await page.goto('/courses/ks3/y7-negatives-calc.html');
  const negativeQuestion = page.locator('.q-live').first();
  await negativeQuestion.locator('input.q-input').focus();
  await expect(negativeQuestion.locator('.sym-row')).toBeVisible();
});

test('year colours: each year has its own accent, calmer than KS2, and the dark tokens flip', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/courses/ks3/');
  const accent = (year: number) => page.locator(`#year-${year}`).evaluate((el) => getComputedStyle(el).color);
  expect(await accent(7)).toBe('rgb(11, 103, 112)');
  expect(await accent(8)).toBe('rgb(47, 79, 162)');
  expect(await accent(9)).toBe('rgb(138, 58, 122)');
  expect(await page.locator('main.ks3').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(255, 255, 255)');
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await accent(7)).toBe('rgb(108, 208, 214)');
  expect(await page.locator('main.ks3').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(18, 21, 28)');
  const font = await page.locator('main.ks3').evaluate((el) => getComputedStyle(el).fontFamily);
  expect(font, 'KS3 uses the plain system font').not.toMatch(/Fraunces|Source Sans/);
});

test('big screens (1200px and up): bigger text and a taller number line and bigger tiles', async ({ page }) => {
  const measure = async (width: number) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(TOOLS_PAGE);
    const fontSize = await page.locator('main.ks3').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    const line = (await page.locator('.nl-svg').first().boundingBox())!;
    const tile = (await page.locator('.at-x').first().boundingBox())!;
    return { fontSize, line: line.height, tile: tile.width };
  };
  const small = await measure(1000);
  const big = await measure(1280);
  expect(big.fontSize).toBeGreaterThan(small.fontSize);
  expect(big.line).toBeGreaterThan(small.line);
  expect(big.tile).toBeGreaterThan(small.tile);
});

// ---- Unit pages: these run on every live unit (the folders with a page.html), mirroring the KS2 checks ----
// One test per unit (not one loop over all of them), so the run time doesn't grow past the timeout as units go live.
for (const id of LIVE) test(`${id}: the hero has a Start button that points at the first lesson section and moves focus there; phones fold the grown-up parts`, async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  {
    await page.goto(`/courses/ks3/${id}.html`);
    const start = page.locator('.hero a.ks3-start');
    await expect(start, id).toHaveText(/Start the unit/);
    const firstLesson = await page.locator('main h2').filter({ hasText: /^1./ }).first().getAttribute('id');
    await expect(start).toHaveAttribute('href', `#${firstLesson}`);
    expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await start.click();
    await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe(firstLesson);
    for (const fold of await page.locator('main.ks3 details.ks3-fold').all()) await expect(fold).not.toHaveAttribute('open', '');
    expect(await axe(page), id).toEqual([]);
  }
});

for (const id of LIVE) test(`${id}: Voice on/off has the hero switch, and it agrees with Reading options`, async ({ page }) => {
  {
    await page.goto(`/courses/ks3/${id}.html`);
    const voice = page.locator('.hero .voice-switch');
    await expect(voice, id).toHaveText('Listen buttons: on');
    await expect(voice, 'the state is in the name, so there is no aria-pressed as well').not.toHaveAttribute('aria-pressed');
    await voice.click();
    await expect(voice).toHaveText('Listen buttons: off');
    await expect(voice).not.toHaveAttribute('aria-pressed');
    await expect(page.locator('.listen').first()).toBeHidden();
    await page.evaluate(() => localStorage.clear()); // the switch is remembered, so the next unit starts with the voice on
  }
});

test('unit pages: a Calculator question has a calculator button and a Non-calculator question has none', async ({ page }) => {
  await page.goto('/courses/ks3/y7-ready.html');
  const tagged = (tag: string) => page.locator('.q').filter({ has: page.locator(`.qtag-calc:text-is("${tag}")`) });
  expect(await tagged('Calculator').count()).toBeGreaterThan(0);
  expect(await tagged('Non-calculator').count()).toBeGreaterThan(0);
  await expect(tagged('Calculator').first().locator('.calc-toggle, button[aria-label*="alculator" i]')).not.toHaveCount(0);
  await expect(tagged('Non-calculator').first().locator('.calc-toggle, button[aria-label*="alculator" i]')).toHaveCount(0);
});

test('unit pages: the algebra tiles in y7-algebra-notation show 4x + 1 = 9 with an instruction about counting, and a wrong-answer message shows for a named slip', async ({ page }) => {
  await page.goto('/courses/ks3/y7-algebra-notation.html');
  const tiles = page.locator('.manip[data-manip="algebra-tiles"]');
  await expect(tiles.locator('.manip-help')).toContainText('Count the x tiles');
  await expect(tiles.locator('.at-left .at-x')).toHaveCount(4);
  await expect(tiles.locator('.at-left .at-one')).toHaveCount(1);
  const question = page.locator('.q[data-answers="7n"]');
  await question.locator('input.q-input').fill('n7');
  await question.getByRole('button', { name: /check/i }).first().click();
  await expect(question.locator('.q-feedback')).toContainText('in front of the letter');
});

test('every KS3 Listen sentence has a recording', async ({ page }) => {
  const manifest = JSON.parse(readFileSync(join(ROOT, 'public/audio/book/manifest.json'), 'utf8')) as Record<string, string>;
  const missing: string[] = [];
  for (const id of LIVE) {
    await page.goto(`/courses/ks3/${id}.html`);
    const units = await page.evaluate(async () => (await import('/js/book-audio.mjs')).speechUnits(document) as { hash: string; text: string }[]);
    for (const u of units) if (!manifest[u.hash]) missing.push(`${id}: ${u.text}`);
  }
  expect(missing, 'run npm run book:audio -- todo, then scripts/piper-batch.py (docs/book-authoring.md)').toEqual([]);
});

// ---- UX review fixes (30 Nov 2026) ----
const channels = (css: string) => (css.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
const luminance = ([r, g, b]: number[]) => {
  const lin = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a: number[], b: number[]) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

test('the unit hero is readable in light and in dark: the lead, the title and the eyebrow all clear 4.5:1', async ({ page }) => {
  for (const scheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto(TOOLS_PAGE);
    const hero = page.locator('.hero');
    const background = scheme === 'dark' ? channels(await hero.evaluate((el) => getComputedStyle(el).backgroundColor)) : [15, 36, 64];
    if (scheme === 'dark') expect(background, 'dark hero is a solid dark panel, not the pale book.css navy').toEqual([31, 37, 49]);
    for (const selector of ['h1', 'p.lead', '.eyebrow']) {
      const colour = channels(await hero.locator(selector).first().evaluate((el) => getComputedStyle(el).color));
      expect(contrast(colour, background), `${scheme}: ${selector}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(await axe(page)).toEqual([]);
  }
});

test('number line: a click or tap on the line moves the marker to the nearest hop', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const tool = page.locator('.manip[data-manip="number-line"]').first();
  const slider = tool.getByRole('slider');
  await slider.scrollIntoViewIfNeeded();
  const box = (await slider.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.9, box.y + box.height / 2);
  expect(Number(await slider.getAttribute('aria-valuenow'))).toBeGreaterThanOrEqual(4);
  await expect(tool.locator('.manip-say')).toContainText('Moved to');
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height / 2);
  await expect(slider).toHaveAttribute('aria-valuenow', '0');
  await page.mouse.click(box.x + box.width * 0.04, box.y + box.height / 2);
  await expect(slider).toHaveAttribute('aria-valuenow', '-5');
  await expect(slider).toBeFocused();
  const decimals = page.locator('.manip[data-manip="number-line"]').nth(1);
  await decimals.getByRole('slider').scrollIntoViewIfNeeded();
  const decimalBox = (await decimals.getByRole('slider').boundingBox())!;
  await page.mouse.click(decimalBox.x + decimalBox.width * 0.75, decimalBox.y + decimalBox.height / 2);
  expect(Math.abs(Number(await decimals.getByRole('slider').getAttribute('aria-valuenow')) - 0.5)).toBeLessThanOrEqual(0.1);
});

test('number line buttons show -1 and +1, and keep their spoken names', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const tool = page.locator('.manip[data-manip="number-line"]').first();
  await expect(tool.getByRole('button', { name: 'Hop back 1' })).toHaveText(`${MINUS}1`);
  await expect(tool.getByRole('button', { name: 'Hop on 1' })).toHaveText('+1');
});

test('graph plotter: a value outside the axes is clamped out loud, by the field and in the live region', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const tool = page.locator('.manip[data-manip="graph-plotter"]');
  await tool.getByLabel('m (gradient)').fill('9');
  const note = tool.locator('.gp-note').first();
  await expect(note).toHaveText(`The plotter goes from ${MINUS}6 to 6, so m is set to 6.`);
  await expect(note).toBeVisible();
  await expect(tool.getByLabel('m (gradient)')).toHaveValue('6');
  await expect(tool.locator('.manip-say')).toContainText('so m is set to 6.');
  await expect(tool.locator('.gp-equation')).toHaveText('y = 6x + 1');
  await tool.getByLabel('m (gradient)').fill('3');
  await expect(note).toBeHidden();
  await tool.getByLabel('c (y-intercept)').fill('-9');
  await expect(tool.locator('.gp-note').nth(1)).toHaveText(`The plotter goes from ${MINUS}6 to 6, so c is set to ${MINUS}6.`);
  await tool.getByLabel('m (gradient)').fill('-2');
  await tool.getByLabel('c (y-intercept)').fill('-3');
  expect(await tool.locator('.manip-total').textContent()).not.toMatch(/ {2}/);
  expect(await tool.locator('.manip-say').textContent()).not.toMatch(/ {2}/);
});

test('graph plotter: the trace label shows x, and the points line sits directly under the trace', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const tool = page.locator('.manip[data-manip="graph-plotter"]');
  await expect(tool.locator('label[for^="gp-x-"]')).toHaveText('Trace along the line: x = 0');
  await tool.getByLabel('Trace along the line').fill('-3');
  await expect(tool.locator('label[for^="gp-x-"]')).toHaveText(`Trace along the line: x = ${MINUS}3`);
  await expect(tool.locator('.gp-field-wide + .manip-points')).toHaveCount(1);
});

test('on a phone, tool labels render at 14px or more (number line and graph), and the graph labels every second number', async ({ page }) => {
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(TOOLS_PAGE);
    const rendered = (selector: string) => page.locator(selector).first().evaluate((el) => {
      const svg = el.closest('svg')!;
      const viewBoxWidth = svg.viewBox.baseVal.width;
      return parseFloat(getComputedStyle(el).fontSize) * (svg.getBoundingClientRect().width / viewBoxWidth);
    });
    expect(await rendered('.nl-label:not(.nl-label-minor)'), `${width}px number line label`).toBeGreaterThanOrEqual(14);
    expect(await rendered('.gp-label:not(.gp-label-minor)'), `${width}px graph label`).toBeGreaterThanOrEqual(14);
    expect(await page.locator('.gp-label-minor').first().evaluate((el) => getComputedStyle(el).display)).toBe('none');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('algebra tiles: short labelled buttons, a full spoken name for each, and the sides stack on a phone with the equals sign between', async ({ page }) => {
  await page.goto(TOOLS_PAGE);
  const tool = page.locator('.manip[data-manip="algebra-tiles"]');
  const pairs: [string, string][] = [['+1', 'Add 1 to both sides'], [`${MINUS}1`, 'Take 1 from both sides'], ['+x', 'Add x to both sides'], [`${MINUS}x`, 'Take x from both sides'], ['\u00f72', 'Divide both sides by 2'], ['\u00f73', 'Divide both sides by 3']];
  for (const [text, name] of pairs) await expect(tool.getByRole('button', { name, exact: true })).toHaveText(text);
  await tool.getByRole('button', { name: 'Take 1 from both sides' }).click();
  await tool.getByRole('button', { name: 'Take 1 from both sides' }).click();
  await tool.getByRole('button', { name: 'Take 1 from both sides' }).click();
  await tool.getByRole('button', { name: 'Divide both sides by 2' }).click();
  await expect(tool.locator('.manip-say')).toContainText('Divided both sides by 2.');
  for (const width of [320, 375, 480]) {
    await page.setViewportSize({ width, height: 800 });
    const left = (await tool.locator('.at-left').boundingBox())!;
    const equals = (await tool.locator('.at-equals').boundingBox())!;
    const right = (await tool.locator('.at-right').boundingBox())!;
    expect(equals.y, `${width}px: = under the left side`).toBeGreaterThanOrEqual(left.y + left.height - 1);
    expect(right.y, `${width}px: right under the =`).toBeGreaterThanOrEqual(equals.y + equals.height - 1);
    expect(Math.abs(equals.x + equals.width / 2 - (left.x + left.width / 2)), `${width}px: = is centred`).toBeLessThan(left.width / 2);
    for (const tile of await tool.locator('.at-tile').all()) {
      const rect = (await tile.boundingBox())!;
      const side = (await tile.locator('xpath=..').boundingBox())!;
      expect(rect.x + rect.width, 'a tile stays inside its side').toBeLessThanOrEqual(side.x + side.width + 1);
    }
  }
  await page.setViewportSize({ width: 1000, height: 800 });
  const left = (await tool.locator('.at-left').boundingBox())!;
  const right = (await tool.locator('.at-right').boundingBox())!;
  expect(Math.abs(left.y - right.y), 'side by side on a wide screen').toBeLessThan(8);
});

test('the question card: Check is ink on paper (no cream pill), and a disabled Check is clearly different, with a visible border', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(TOOLS_PAGE);
  const q = page.locator('.q[data-mode="value"]').first();
  const check = q.getByRole('button', { name: 'Check' });
  expect(channels(await check.evaluate((el) => getComputedStyle(el).backgroundColor))).toEqual([27, 35, 48]);
  expect(await check.evaluate((el) => getComputedStyle(el).borderRadius)).not.toBe('999px');
  await expect(page.locator('.ks3 .qicon')).toHaveCount(0);
  await q.locator('.q-form input').fill('4');
  await check.click();
  await expect(check).toBeDisabled();
  const colours = await check.evaluate((el) => { const s = getComputedStyle(el); return { text: s.color, fill: s.backgroundColor, border: s.borderTopColor, width: s.borderTopWidth }; });
  expect(contrast(channels(colours.text), channels(colours.fill))).toBeGreaterThanOrEqual(4.5);
  expect(contrast(channels(colours.border), channels(colours.fill)), 'visible border').toBeGreaterThanOrEqual(3);
  expect(colours.width).toBe('2px');
});

test('hub top: one-sentence lead, a legend only for chips that are on a card, filter chips in strand order, and counts per year', async ({ page }) => {
  await page.goto('/courses/ks3/');
  const lead = (await page.locator('.ks3-lead').innerText()).trim();
  expect(lead.match(/\./g)?.length, 'one sentence').toBe(1);
  await expect(page.locator('.ks3-note')).toHaveText('Your progress stays on this device. Nothing is sent anywhere.');
  const plannedCards = await page.locator('.ks3-card .ks3-soon').count();
  const previewCards = await page.locator('.ks3-card .ks3-tag').count();
  const legend = page.locator('.ks3-legend');
  if (plannedCards + previewCards === 0) {
    await expect(legend).toHaveCount(0);
  } else {
    // The filter comes first, then the legend that explains the chips on the cards below it.
    expect((await legend.boundingBox())!.y).toBeGreaterThan((await page.locator('.ks3-tools-bar').boundingBox())!.y);
    if (plannedCards > 0) await expect(legend).toContainText('Coming soon'); else await expect(legend).not.toContainText('Coming soon');
    if (previewCards > 0) await expect(legend).toContainText('Optional, GCSE topic'); else await expect(legend).not.toContainText('Optional, GCSE topic');
  }
  expect(await page.locator('.ks3-filter').allTextContents()).toEqual(['All strands', 'Number', 'Algebra', 'Ratio', 'Geometry', 'Probability', 'Statistics']);
  const total = await page.locator('.ks3-y7 .ks3-card[data-strand="a"]').count();
  const ready = await page.locator('.ks3-y7 .ks3-card.live[data-strand="a"]').count();
  await page.getByRole('button', { name: 'Algebra', exact: true }).click();
  await expect(page.locator('#year-7 + .ks3-count')).toHaveText(ready === total ? `${total} Algebra units` : `${ready} of ${total} Algebra units ready`);
  await page.getByRole('button', { name: 'All strands' }).click();
  const allLive = (await page.locator('.ks3-y7 .ks3-card').count()) === (await page.locator('.ks3-y7 .ks3-card.live').count());
  await expect(page.locator('#year-7 + .ks3-count')).toHaveText(allLive ? /^\d+ units$/ : /^\d+ of \d+ units ready$/);
});

test('hub cards: a bold 20px title, a lighter blurb, and curriculum wording with raised powers and no abbreviations', async ({ page }) => {
  await page.goto('/courses/ks3/');
  const card = page.locator('[data-unit="y8-standard-form"]');
  expect(await card.locator('h3').evaluate((el) => `${getComputedStyle(el).fontSize} ${getComputedStyle(el).fontWeight}`)).toBe('20px 700');
  expect(await card.locator('.ks3-blurb').evaluate((el) => `${getComputedStyle(el).fontSize} ${getComputedStyle(el).fontWeight}`)).toBe('15.2px 400');
  await expect(card.locator('.ks3-covers sup')).toHaveCount(1);
  const html = await page.locator('main').innerHTML();
  expect(html).not.toMatch(/incl\.|\^|&lt;=/);
  await expect(page.locator('[data-unit="y7-factors-primes"] .ks3-covers')).not.toContainText('incl.');
  await page.getByRole('button', { name: 'Show curriculum wording' }).click();
  await expect(page.getByRole('button', { name: 'Hide curriculum wording' })).toHaveAttribute('aria-pressed', 'true');
});

// ---- Pilot review fixes (30 Nov 2026) ----
const wrongOption = async (page: import('@playwright/test').Page, question: string) => {
  // Click "Always" (never the answer for the first Always/sometimes/never question) and wait for the wrong state.
  const q = page.locator(question).first();
  await q.getByRole('button', { name: 'Always', exact: true }).click();
  await expect(q.locator('.mc-option.is-wrong')).toHaveCount(1);
  return q;
};

test('a wrong multiple-choice option is readable in dark mode (no 1.2:1 pink), its label is on its own line, and axe is clean', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/courses/ks3/y7-ready.html');
  const q = await wrongOption(page, '.q[data-fixed-order]:first-of-type, .q[data-fixed-order]');
  const option = q.locator('.mc-option.is-wrong');
  const fill = channels(await option.evaluate((el) => getComputedStyle(el).backgroundColor));
  expect(contrast(channels(await option.evaluate((el) => getComputedStyle(el).color)), fill)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(channels(await option.evaluate((el) => getComputedStyle(el, '::after').color)), fill)).toBeGreaterThanOrEqual(4.5);
  expect(await option.evaluate((el) => getComputedStyle(el, '::after').display)).toBe('block');
  expect(await axe(page)).toEqual([]);
});

test('on a phone the floating Top button is gone, Start sits straight under the title, and the lead is two short sentences', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/courses/ks3/y7-ready.html');
  await page.evaluate(() => window.scrollTo(0, 1200));
  await expect(page.locator('.to-top')).toBeHidden();
  const h1 = (await page.locator('.hero h1').boundingBox())!;
  const start = (await page.locator('.hero a.ks3-start').boundingBox())!;
  const lead = (await page.locator('.hero p.lead').boundingBox())!;
  expect(start.y).toBeGreaterThan(h1.y);
  expect(start.y).toBeLessThan(lead.y);
  expect((await page.locator('.hero p.lead').innerText()).split(/(?<=\.)\s/).length).toBeLessThanOrEqual(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('short expressions do not break across lines: {nb:...} makes a nowrap span', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/courses/ks3/y7-algebra-notation.html');
  const spans = page.locator('.qtext .m');
  expect(await spans.count()).toBeGreaterThan(5);
  expect(await spans.first().evaluate((el) => getComputedStyle(el).whiteSpace)).toBe('nowrap');
});

test('a right answer says "Right. Here is why:" on KS3 and the answer keys in the symbol row follow data-keys', async ({ page }) => {
  await page.goto('/courses/ks3/y7-algebra-notation.html');
  const q = page.locator('.q[data-answers="7n"]');
  expect(await q.locator('.sym-btn').allTextContents()).toEqual(['n', 'x', 'y', '+', '-', '/', '^']);
  await q.locator('input.q-input').fill('7n');
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(q.locator('.q-feedback')).toHaveText('Right. Here is why:');
});

test('Always/sometimes/never keeps its order on every load', async ({ page }) => {
  for (let i = 0; i < 3; i += 1) {
    await page.goto('/courses/ks3/y7-ready.html');
    expect(await page.locator('.q[data-fixed-order]').first().locator('.mc-option').allTextContents()).toEqual(['Always', 'Sometimes', 'Never']);
  }
});

test('algebra tiles in count mode show the tiles with no buttons', async ({ page }) => {
  await page.goto('/courses/ks3/y7-algebra-notation.html');
  const tiles = page.locator('.manip[data-mode="count"]');
  await expect(tiles.locator('.manip-help')).toHaveText('Count the x tiles. That number is the coefficient.');
  await expect(tiles.locator('.at-left .at-x')).toHaveCount(4);
  await expect(tiles.locator('.manip-btn')).toHaveCount(0);
});

test('the I can lists are tickable and remembered; "Your five areas" and "Unit complete" read saved answers', async ({ page }) => {
  await page.goto('/courses/ks3/y7-ready.html');
  const box = page.locator('.ican input[type="checkbox"]').first();
  await box.check();
  await page.reload();
  await expect(page.locator('.ican input[type="checkbox"]').first()).toBeChecked();
  const area = page.locator('[data-ks3-areas] li[data-section="1"]');
  await expect(area.locator('.ks3-area-score')).toHaveText('0 of 4');
  await expect(area.locator('.ks3-area-back')).toBeVisible();
  const q = page.locator('.q[data-answers="2045"]');
  await q.locator('input.q-input').fill('2045');
  await q.getByRole('button', { name: 'Check' }).click();
  await expect(area.locator('.ks3-area-score')).toHaveText('1 of 4');
  await expect(page.locator('[data-ks3-finish-state]')).toContainText('questions answered so far');
  // The next unit depends on which units are live, so only its shape is fixed here (the unit test checks it names a live unit).
  const finishLinks = await page.locator('.ks3-finish-links a').allTextContents();
  expect(finishLinks[0]).toBe('Back to the KS3 hub');
  expect(finishLinks[1]).toMatch(/^Next unit: .+/);
  await page.evaluate(() => localStorage.clear());
});

test('the glossary page works without JavaScript: every term link in a unit lands on an entry', async ({ page }) => {
  await page.goto('/courses/ks3/glossary.html');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  expect(await page.locator('.g-entry').count()).toBeGreaterThanOrEqual(16);
  await page.goto('/courses/ks3/y7-algebra-notation.html');
  const target = await page.locator('a.term').first().getAttribute('href');
  await page.goto(`/courses/ks3/${target}`);
  await expect(page.locator(`#${target!.split('#')[1]}`)).toBeVisible();
  expect(await axe(page)).toEqual([]);
});

// ---- UX review, must-fix items (7 Dec 2026) ----
const headingLevels = (page: import('@playwright/test').Page) => page.locator('main h1, main h2, main h3').evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));

test('hub cards show "Unit N" beside the strand word, and the entry check leads Year 7', async ({ page }) => {
  await page.goto('/courses/ks3/');
  const meta = page.locator('[data-unit="y7-ready"] .ks3-meta');
  await expect(meta).toContainText('Unit 1');
  await expect(meta).toContainText('Check-up'); // round 3a, C6: the entry check is a check-up, not a Number unit
  await expect(page.locator('[data-unit="y7-negatives-calc"] .ks3-meta')).toContainText('Number');
  expect(await page.locator('.ks3-y7 .ks3-card').first().getAttribute('data-unit')).toBe('y7-ready');
  for (const year of YEARS) {
    const numbers = (await page.locator(`.ks3-y${year} .ks3-unit-number`).allTextContents()).map((text) => Number(text.replace('Unit ', '')));
    expect(numbers.length).toBeGreaterThan(0);
    expect(numbers.slice(1), `Year ${year} cards after the first run in unit order`).toEqual([...numbers.slice(1)].sort((a, b) => a - b));
  }
});

test('hub on a 320px phone: the Year chips come first, the filter is one "Filter by strand" disclosure, and the cards start on or near the first screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/courses/ks3/');
  // A deliberately wide font, as the other 320px tests use: Linux CI falls back to a wider font than Windows, and the first
  // card sat 750px down there while it passed locally.
  await page.addStyleTag({ content: '* { font-family: Verdana, "DejaVu Sans", sans-serif !important; }' });
  const top = async (selector: string) => (await page.locator(selector).first().boundingBox())!.y;
  expect(await top('.ks3-years')).toBeLessThan(await top('.ks3-tools-bar'));
  expect(await top('.ks3-tools-bar')).toBeLessThan(await top('.ks3-year'));
  expect(await top('.ks3-y9')).toBeLessThan(await top('#grown-ups'));
  if (await page.locator('.ks3-legend').count()) expect(await top('.ks3-y9')).toBeLessThan(await top('.ks3-legend'));
  // The site header above the page takes 220px of the 640; the first Year 7 card must start within about a screen.
  expect(await top('.ks3-y7 .ks3-card'), 'first Year 7 card, px from the top of the page').toBeLessThan(720);
  // One disclosure, closed, with the strand buttons inside it; the one switch stays outside it.
  const summary = page.locator('.ks3-filter-fold > summary');
  await expect(summary).toHaveText('Filter by strand');
  await expect(page.getByRole('button', { name: 'Algebra', exact: true })).toBeHidden();
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Algebra', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Algebra', exact: true }).click();
  await expect(page.locator('.ks3-filter-status')).toContainText('Algebra units');
  await expect(page.locator('.ks3-filter-status')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('hub on a 360x800 phone: the first Year 7 card title is on the first screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/courses/ks3/');
  const box = (await page.locator('.ks3-y7 .ks3-card h3').first().boundingBox())!;
  expect(box.y + box.height).toBeLessThan(800);
});

test('hub on a desktop: the strand buttons are all showing, with no disclosure summary', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/courses/ks3/');
  await expect(page.locator('.ks3-filter-fold > summary')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Statistics', exact: true })).toBeVisible();
  await expect(page.locator('.ks3-filter-label')).toBeVisible();
});

for (const width of [320, 1280]) {
  test(`hub at ${width}px: headings never skip a level, and axe is clean with the filter open, light and dark`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/courses/ks3/');
    const levels = await headingLevels(page);
    expect(levels[0]).toBe(1);
    levels.forEach((level, i) => { if (i > 0) expect(level - levels[i - 1], `heading ${i}`).toBeLessThanOrEqual(1); });
    if (width < 600) await page.locator('.ks3-filter-fold > summary').click();
    expect(await axe(page)).toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    expect(await axe(page)).toEqual([]);
  });
}

const ANGLES = '/courses/ks3/y7-angles-basic.html';
// Every KS3 unit has the roadmap ("The plan for this unit"), which replaces "On this page" and the jump links and moves Print
// to a labelled group at the end of the page (test/roadmap.spec.ts runs the y7-angles-basic layout checks). The four
// top-of-page checks below run on a Year 9 unit and cover what those do not: Reading options and the plan, both print
// buttons, the colours of the plan's checklist link and the print buttons, and the worksheet button by keyboard.
const BEARINGS = '/courses/ks3/y9-bearings.html';

for (const width of [320, 1280]) {
  test(`unit page at ${width}px: every typed answer box has a short visible label, and its accessible name still says which question`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(ANGLES);
    await page.waitForLoadState('networkidle');
    const boxes = await page.locator('.q-form .q-input').evaluateAll((inputs) => inputs.map((input) => {
      const label = document.querySelector<HTMLElement>(`label[for="${input.id}"]`);
      const rect = label?.getBoundingClientRect();
      // What a sighted student reads: everything except the screen-reader-only span (innerText would count that clipped text too).
      const visibleText = [...(label?.childNodes ?? [])].filter((node) => !(node instanceof Element && node.classList.contains('sr-only'))).map((node) => node.textContent).join('');
      return { visibleText, hasSize: Boolean(rect && rect.width > 1 && rect.height > 1), fullText: label?.textContent ?? '' };
    }));
    expect(boxes.length).toBeGreaterThan(5);
    for (const box of boxes) {
      expect(box.visibleText.trim()).toBe('Your answer');
      expect(box.hasSize).toBe(true);
      expect(box.fullText).toMatch(/^Your answer to question \d+$/);
    }
    await expect(page.locator('.q-form .q-input').first()).toHaveAccessibleName(/^Your answer to question 1$/);
  });
}

test('unit page: the answer label is readable on the card in light and dark, and axe stays clean', async ({ page }) => {
  await page.goto(ANGLES);
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const colours = await page.locator('.q-answer-label').first().evaluate((el) => ({ text: getComputedStyle(el).color, card: getComputedStyle(el.closest('.q')!).backgroundColor }));
    expect(contrast(channels(colours.text), channels(colours.card)), scheme).toBeGreaterThanOrEqual(4.5);
    expect(await axe(page)).toEqual([]);
  }
});

test('the think-it-through clue is readable in light and dark: its text and label stand out from its own box', async ({ page }) => {
  await page.goto(ANGLES);
  const q = page.locator('.q').filter({ has: page.locator('.btn-stuck') }).first();
  const help = q.locator('.btn-stuck');
  while (!(await q.locator('.duck-rung').isVisible())) await help.click();
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const colours = await q.locator('.duck-rung').evaluate((el) => {
      const text = el.querySelector('p, li, .duck-body-text') ?? el;
      return { text: getComputedStyle(text).color, label: getComputedStyle(el, '::before').color, box: getComputedStyle(el).backgroundColor };
    });
    expect(contrast(channels(colours.text), channels(colours.box)), `${scheme} text`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(channels(colours.label), channels(colours.box)), `${scheme} label`).toBeGreaterThanOrEqual(4.5);
    expect(await axe(page)).toEqual([]);
  }
});

test('unit page at 1280px: the header, the hero words, the controls and the page body share one left edge, and the hero is still a band', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(ANGLES);
  const left = async (selector: string) => Math.round((await page.locator(selector).first().boundingBox())!.x);
  const edge = await left('.site-header .brand');
  for (const selector of ['.ks3-unit-hero .eyebrow', '.ks3-unit-hero h1', '.ks3-unit-hero .lead', '.read-tools > summary', '.fast-route .fast-label', '.crumbs', '.bys', '.q']) {
    expect(Math.abs((await left(selector)) - edge), `${selector} against the header's left edge`).toBeLessThanOrEqual(6);
  }
  expect((await page.locator('.ks3-unit-hero').boundingBox())!.width).toBeGreaterThanOrEqual(1100);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1280);
});

test('unit page top controls: Reading options sits above the plan, Skip the basics stays visible, and both print buttons wait at the end', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(BEARINGS);
  // The plan replaces "On this page", so there is no contents disclosure and no Print disclosure at the top.
  await expect(page.locator('.toc')).toHaveCount(0);
  await expect(page.locator('.ks3-print')).toHaveCount(0);
  const reading = (await page.locator('.read-tools > summary').boundingBox())!;
  const plan = (await page.locator('.roadmap h2').boundingBox())!;
  expect(reading.y, 'Reading options above the plan').toBeLessThan(plan.y);
  await expect(page.getByRole('button', { name: 'Skip the basics' })).toBeVisible();
  const print = page.getByRole('group', { name: 'Print this page' });
  await expect(print.getByRole('button', { name: 'Print worksheet (questions only)' })).toBeVisible();
  await expect(print.getByRole('button', { name: 'Print with answers' })).toBeVisible();
  // An open Reading options panel leaves the plan usable: its first link still goes to the first section.
  await page.locator('.read-tools > summary').click();
  await expect(page.getByRole('button', { name: 'Tinted page' })).toBeVisible();
  const firstLink = page.locator('.roadmap ol a').first();
  await expect(firstLink).toBeVisible();
  const target = await firstLink.getAttribute('href');
  await firstLink.click();
  await expect(page).toHaveURL(new RegExp(`${target}$`));
});

test('unit page on a phone: "Skip ahead" holds only the fast route, and Print is its own group at the end with its buttons showing', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(BEARINGS);
  await expect(page.locator('.fast-route .ks3-fold > summary')).toHaveText('Skip ahead');
  await expect(page.locator('.fast-route .ks3-print')).toHaveCount(0);
  await expect(page.locator('.fast-route .fast-print')).toHaveCount(0);
  await expect(page.locator('.fast-route a.fast-link')).toHaveCount(0); // the plan's "Also on this page" line links the checklist
  const print = page.getByRole('group', { name: 'Print this page' });
  await expect(print.getByRole('button', { name: 'Print worksheet (questions only)' })).toBeVisible();
  await page.locator('.fast-route .ks3-fold > summary').click();
  await expect(page.getByRole('button', { name: 'Skip the basics' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('the plan\'s checklist link and the print buttons are readable, and the print buttons match Skip the basics, in light and dark', async ({ page }) => {
  await page.goto(BEARINGS);
  // The colour behind an element: its own fill, or the first ancestor that has one.
  const fillBehind = (selector: string) => page.locator(selector).first().evaluate((start) => {
    for (let node: Element | null = start; node; node = node.parentElement) {
      const fill = getComputedStyle(node).backgroundColor;
      if (fill !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(fill)) return fill;
    }
    return 'rgb(255, 255, 255)';
  });
  const colourOf = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).color);
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const checklist = '.roadmap-also a[href="#s-i-can"]';
    expect(contrast(channels(await colourOf(checklist)), channels(await fillBehind(checklist))), `${scheme} checklist link`).toBeGreaterThanOrEqual(4.5);
    const printButton = '.print-route button.fast-print';
    expect(await colourOf(printButton), scheme).toBe(await colourOf('.fast-route button.fast-toggle[aria-pressed]'));
    expect(contrast(channels(await colourOf(printButton)), channels(await fillBehind(printButton))), `${scheme} print button`).toBeGreaterThanOrEqual(4.5);
  }
});

test('the worksheet button at the end of the page prints questions only, by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(BEARINGS);
  await page.evaluate(() => { (window as unknown as { printCount: number }).printCount = 0; window.print = () => { (window as unknown as { printCount: number }).printCount += 1; }; });
  await page.getByRole('group', { name: 'Print this page' }).getByRole('button', { name: 'Print worksheet (questions only)' }).focus();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => (window as unknown as { printCount: number }).printCount)).toBe(1);
  await expect(page.locator('main.print-sheet')).toHaveCount(1); // questions only: the answers are hidden while it prints
  await expect(page.locator('main.print-answers')).toHaveCount(0);
});

// Owner's decisions, 22 Dec 2026: from KS3 up the "talk it through" clue has no mascot, and the student may write their words down.
test('the KS3 talk-it-through clue is "Explain it to someone": no duck picture, three prompts, an optional write-it-down box', async ({ page }) => {
  await page.goto(ANGLES);
  const q = page.locator('.q').filter({ has: page.locator('.btn-stuck') }).first();
  const help = q.locator('.btn-stuck');
  while (!(await q.locator('.duck-rung').isVisible())) await help.click();
  const clue = q.locator('.duck-rung');
  await expect(clue.locator('.duck-title')).toContainText('Explain it to someone');
  await expect(clue.locator('svg')).toHaveCount(0);
  await expect(clue.locator('.duck-prompt')).toHaveText(['What is the question asking?', 'What do I know?', 'What could I try first?']);
  await clue.getByText('Write it down (optional)').click();
  await expect(clue.getByLabel('What you know so far')).toBeVisible();
});

// A drawn formula (MathML) has no words of its own: its text content runs "2 to the power of 5" together as "25".
test('Listen reads a drawn formula by its spoken version, never its symbols run together', async ({ page }) => {
  await page.goto('/courses/ks3/');
  const said = await page.evaluate(async () => {
    const { unitText } = await import('/js/book-audio.mjs');
    const p = document.createElement('p');
    p.className = 'qtext';
    p.innerHTML = 'Work out <math alttext="2 to the power of 5"><msup><mn>2</mn><mn>5</mn></msup></math>, then <math alttext="3 over 4"><mfrac><mn>3</mn><mn>4</mn></mfrac></math>.';
    return unitText(p) as string;
  });
  expect(said).toContain('two to the power of five');
  expect(said).toContain('three over four');
  expect(said).not.toContain('twenty-five');
  expect(said).not.toContain('thirty-four');
});
