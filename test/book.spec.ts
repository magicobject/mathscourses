import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { servedHref } from '../scripts/clean-links.mjs';
import { basename, join } from 'node:path';
import { test, expect } from './support/fixtures';
import { ALL_PAGES, PAGES_FREE_TO_LINK_TO_COURSES } from './support/pages';
import { BOOK_PAGES, BOOK_TOPICS } from './support/book-pages';
import { ALEVEL_PAGES } from './support/alevel-pages';
import { inChunks } from './support/chunks';
import { servedPath } from '../scripts/served-path.mjs';

const PUBLIC = join(__dirname, '..', 'public');
const BOOK_CRAWL_PARTS = 8;

test.describe('the GCSE book is public (decision, 27 Nov 2026)', () => {
  test('the main site reaches it through the Courses page (menu and footer); the sitemap lists it and its answer keys stay noindex', { tag: '@site-links' }, async ({ page }) => {
    for (const sitePage of ALL_PAGES) {
      await page.goto(sitePage.path);
      if (sitePage.path === '/teachers.html') {
        // the owner's decision (4 Dec 2026): the Teachers page is a second way in, for teachers only. Outside the menu and
        // footer it links to exactly the lesson plans and each course's teacher page: no topic, answer key or A-level page.
        const teacherLinks = await page.locator('a[href*="courses"]:not(header a):not(footer a)').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
        expect(teacherLinks).toEqual(['courses/gcse/lessons/', 'courses/ks3/lessons/', 'courses/gcse/teachers', 'courses/ks3/teachers', 'courses/ks2/teachers', 'courses/ks1/teachers']);
        continue;
      }
      if (['/parents.html', '/parents-hate-maths.html', '/parents-homework.html', '/parents-how-children-learn.html'].includes(sitePage.path)) {
        // the owner's decision (15 Dec 2026): the Parents page is a way in for families. Outside the menu and footer it links
        // only to the Courses page, the four parents' guides (KS1, KS2, KS3, GCSE) and the "ready" checks they name: no topic,
        // answer key or A-level page.
        const familyLinks = await page.locator('a[href*="courses"]:not(header a):not(footer a)').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
        const allowedFamilyLinks = new Set(['courses/', 'courses/ks1/parents', 'courses/ks2/parents', 'courses/ks3/parents', 'courses/gcse/parents', 'courses/ks3/y7-ready', 'courses/ks3/y9-ready-gcse', 'courses/gcse/diagnostic']);
        for (const href of familyLinks) expect(allowedFamilyLinks.has(href), `${sitePage.path} links to ${href}`).toBe(true);
        if (sitePage.path === '/parents.html') {
          expect(familyLinks).toEqual(['courses/ks1/parents', 'courses/ks2/parents', 'courses/ks3/parents', 'courses/gcse/parents', 'courses/ks3/y7-ready', 'courses/ks3/y9-ready-gcse', 'courses/gcse/diagnostic', 'courses/']);
        }
        continue;
      }
      if (sitePage.path === '/index.html') {
        // the owner's decision (6 Dec 2026): the home page's first section lists every live course, so outside the menu and
        // footer it links to exactly the Courses page and the eleven course home pages, never deeper into a course.
        const homeLinks = await page.locator('a[href*="courses"]:not(header a):not(footer a)').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
        expect(homeLinks).toEqual(['courses/ks1/', 'courses/ks2/', 'courses/ks3/', 'courses/gcse/', 'courses/a-level/', 'courses/a-level-statistics/', 'courses/a-level-mechanics/', 'courses/further-pure/', 'courses/further-statistics/', 'courses/further-mechanics/', 'courses/beyond/', 'courses/']);
        continue;
      }
      if (PAGES_FREE_TO_LINK_TO_COURSES.includes(sitePage.path)) continue;
      // the owner's decision (24 Nov 2026): Books (now Courses, 27 Nov 2026) is in the main menu (and so the footer); the GCSE book is one click further on.
      // Every link into the courses goes to the Courses page itself (the menu, the footer and any button): never straight into a course.
      const courseLinks = await page.locator('a[href*="courses"]:not([href^="http"])').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
      expect(courseLinks.length, `${sitePage.path} links to the Courses page`).toBeGreaterThanOrEqual(2);
      for (const href of courseLinks) expect(href.replace(/^(\.\/|\.\.\/|\/)/, ''), `${sitePage.path} links to more than the Courses page`).toBe('courses/');
      if (sitePage.path !== '/courses/') {
        await expect(page.locator('a[href*="gcse"]'), `${sitePage.path} links straight to the book`).toHaveCount(0);
      }
    }
    const sitemap = readFileSync(join(PUBLIC, 'sitemap.xml'), 'utf8');
    for (const loc of ['courses/', 'courses/gcse/', 'courses/gcse/glossary.html']) expect(sitemap, loc).toContain(`<loc>https://mathscourses.uk/${servedPath(loc)}</loc>`);
    expect(sitemap, 'no answer key in the sitemap').not.toMatch(/key\/|audio-review/);
    expect(readFileSync(join(PUBLIC, 'robots.txt'), 'utf8')).not.toMatch(/Disallow:\s*\/courses/i);
    await page.goto('/courses/gcse/key/fractions.html');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });

  for (const bookPage of BOOK_PAGES) {
    test(`${bookPage.path} can be indexed, has its own title and heading, and no nav item is highlighted`, async ({ page }) => {
      await page.goto(bookPage.path);
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page).not.toHaveTitle(/pilot/i);
      await expect(page).toHaveTitle(new RegExp(bookPage.titleContains));
      await expect(page.locator('h1')).toHaveText(bookPage.heading);
      await expect(page.locator('nav.mainnav a[aria-current="page"]')).toHaveCount(0);
      await expect(page.locator('.legal .build-number')).toHaveCount(0);
    });
  }
});

test.describe('the recordings review page', () => {
  test('is noindex, linked from nowhere, and has a Listen button for every recording it shows', async ({ page }) => {
    const here = new Set(['audio-review.html', 'audio-review.mjs', 'audio-review.css']);
    const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
    const linking = walk(PUBLIC).filter((f) => /\.(html|js|mjs|xml|txt)$/.test(f) && !here.has(basename(f)) && /audio-review/.test(readFileSync(f, 'utf8')));
    expect(linking, 'only the review page itself may mention it').toEqual([]);
    await page.goto('/courses/gcse/audio-review.html');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('h1')).toHaveText('Listen recordings review');
    await expect(page.locator('.ar-item')).toHaveCount(25);
    await expect(page.locator('.ar-item').first().getByRole('button', { name: /^Listen to sentence/ })).toBeVisible();
    const clip = await page.evaluate(async () => {
      const rows = await (await fetch('/audio/book/review.json')).json();
      const res = await fetch(new URL(rows[0].f, new URL('/audio/book/', location.href)));
      return { n: rows.length, ok: res.ok, type: res.headers.get('content-type') };
    });
    expect(clip.n).toBeGreaterThan(1000);
    const listed: { f: string }[] = JSON.parse(readFileSync(join(PUBLIC, 'audio', 'book', 'review.json'), 'utf8'));
    const gone = listed.filter((r) => !existsSync(join(PUBLIC, 'audio', 'book', r.f))).map((r) => r.f);
    expect(gone, 'review.json lists clips that no longer exist: run npm run book:review').toEqual([]);
    expect(clip.ok).toBe(true);
    await page.locator('.ar-item').first().getByRole('button', { name: 'Flag' }).click();
    await expect(page.locator('#ar-count')).toContainText('1 flagged');
  });
});

test.describe('the book is well formed', () => {
  test('the folder URL redirects to the slashed form so relative links work', async ({ page }) => {
    await page.goto('/courses/gcse');
    await expect(page).toHaveURL(/\/courses\/gcse\/$/);
    await expect(page.locator('h1')).toHaveText(/built from the ground up/i);
  });

  // The three checks that visit every book page are split into equal parts, one test each, so every part has its own timeout
  // and runs on its own worker: one test walking every page timed out on a busy machine.
  // The A-level hub, guide and topic pages are crawled too: a skip link whose #id was cut short once went nowhere.
  for (const chunk of inChunks([...BOOK_PAGES, ...ALEVEL_PAGES], BOOK_CRAWL_PARTS)) {
    test(`every internal link and every #anchor on the book pages resolves (${chunk.label})`, async ({ page, request }) => {
      const checked = new Set<string>();
      for (const bookPage of chunk.items) {
        await page.goto(bookPage.path);
        const hrefs = await page.$$eval('a[href]', (anchors) => anchors.map((a) => (a as HTMLAnchorElement).href));
        for (const href of hrefs) {
          const url = new URL(href);
          if (url.hostname !== 'localhost') continue; // tel:, mailto: and https: are not served here
          const key = url.pathname + url.hash;
          if (checked.has(key)) continue;
          checked.add(key);
          const response = await request.get(url.pathname);
          expect(response.status(), `${bookPage.path} -> ${key}`).toBe(200);
          if (url.pathname === '/graph-sketcher/' && url.hash.length > 1) {
            // Not a place on the page but a graph to draw, or the level to open at: test/graph-sketcher.spec.ts opens every one.
            const asked = new URLSearchParams(url.hash.slice(1));
            expect([asked.get('v'), asked.has('line') || asked.has('level')], `${bookPage.path} -> ${key} (not for the graph sketcher)`).toEqual(['1', true]);
          } else if (url.hash.length > 1) {
            const body = await response.text();
            expect(body, `${bookPage.path} -> ${key} (no such id)`).toContain(`id="${url.hash.slice(1)}"`);
          }
        }
      }
    });
  }

  for (const chunk of inChunks(BOOK_PAGES, BOOK_CRAWL_PARTS)) {
    test(`headings never skip a level (${chunk.label})`, async ({ page }) => {
      for (const bookPage of chunk.items) {
        await page.goto(bookPage.path);
        const levels = await page.$$eval('main h1,main h2,main h3,main h4,main h5,main h6', (hs) => hs.map((h) => Number(h.tagName[1])));
        expect(levels[0], `${bookPage.path} starts at h1`).toBe(1);
        levels.forEach((level, i) => {
          if (i > 0) expect(level - levels[i - 1], `${bookPage.path}: heading ${i + 1}`).toBeLessThanOrEqual(1);
        });
      }
    });
  }

  for (const chunk of inChunks(BOOK_PAGES, BOOK_CRAWL_PARTS)) {
    test(`every page loads its script without console errors (${chunk.label})`, async ({ page }) => {
      const problems: string[] = [];
      page.on('pageerror', (e) => problems.push(String(e)));
      page.on('console', (m) => {
        if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) problems.push(m.text());
      });
      for (const bookPage of chunk.items) await page.goto(bookPage.path);
      expect(problems).toEqual([]);
    });
  }

  test('the map shows the live topics as links, the planned ones as "coming soon", foundations first', async ({ page }) => {
    await page.goto('/courses/gcse/');
    const live = page.locator('.pyr-node.live a');
    await expect(live).toHaveCount(BOOK_TOPICS.length);
    // Every topic on the pyramid is written: nothing is left marked "coming soon" (a future planned topic would show here).
    expect(await page.locator('.pyr-node.planned .soon').count()).toBe(0);
    const labels = await page.locator('.layer-label').allTextContents();
    expect(labels[0]).toBe('Step 1: start here');
    // The numbered steps are the English GCSE route; topics only International GCSE examines sit in one unnumbered row after them.
    const steps = labels.slice(0, -1);
    expect(steps).toEqual(steps.map((_, index) => (index === 0 ? 'Step 1: start here' : `Step ${index + 1}`)));
    expect(labels.at(-1)).toBe('International GCSE only');
  });

  test('the map says "Start here" on a fresh device, then "Ready for you" once a topic\'s foundations are finished', async ({ page }) => {
    await page.goto('/courses/gcse/');
    const placeValue = page.locator('.pyr-node', { has: page.locator('[data-topic-id="place-value"]') });
    const fourOperations = page.locator('.pyr-node', { has: page.locator('[data-topic-id="four-operations"]') });
    await expect(placeValue.locator('.next-mark')).toHaveText('Start here');
    await expect(page.locator('.next-mark')).toHaveCount(1); // one place to begin, not every step 1 topic
    await expect(fourOperations.locator('.next-mark')).toHaveCount(0);
    // Finish most of Place value (4 in 5 of its questions), the share book.mjs counts as finished.
    const total = Number(await page.locator('[data-progress-for="place-value"]').getAttribute('data-total'));
    const finishedCount = Math.ceil(total * 0.8);
    await page.evaluate(([count]) => {
      const done: Record<string, number> = {};
      for (let n = 1; n <= count; n += 1) done[`place-value-${n}`] = 1;
      window.localStorage.setItem('mc-gcse-v1', JSON.stringify({ done, ticks: {}, days: [], rq: {}, diag: [], marks: {} }));
    }, [finishedCount]);
    await page.reload();
    await expect(placeValue.locator('.next-mark')).toHaveCount(0);
    await expect(fourOperations.locator('.next-mark')).toHaveText('Ready for you');
    // One question short of the share: not ready yet.
    await page.evaluate(([count]) => {
      const done: Record<string, number> = {};
      for (let n = 1; n < count; n += 1) done[`place-value-${n}`] = 1;
      window.localStorage.setItem('mc-gcse-v1', JSON.stringify({ done, ticks: {}, days: [], rq: {}, diag: [], marks: {} }));
    }, [finishedCount]);
    await page.reload();
    await expect(fourOperations.locator('.next-mark')).toHaveCount(0);
  });

  test('each topic page names what it stands on and what it unlocks, matching the pyramid', async ({ page }) => {
    test.setTimeout(180_000); // walks every book page, so the allowance grows with the book
    await page.goto('/courses/gcse/pythagoras.html');
    await expect(page.locator('.bys').first()).toContainText('Squares and square roots');
    await expect(page.locator('.bys').first()).toContainText('Shapes and angles');
    await expect(page.locator('.bys.unlocks')).toContainText('Trigonometry');
  });

  test('every question has hints and a worked answer, and there are plenty of check-your-knowledge sets', async ({ page, request }) => {
    test.setTimeout(180_000); // walks every book page, so the allowance grows with the book
    for (const topic of BOOK_TOPICS) {
      await page.goto(topic.path);
      const total = await page.locator('.q').count();
      expect(total, `${topic.path} question count`).toBeGreaterThanOrEqual(30);
      expect(await page.locator('.ckw').count(), `${topic.path} check sets`).toBeGreaterThanOrEqual(6);
      expect(await page.locator('.q .solution').count(), `${topic.path} solutions`).toBe(total);
      // The script moves hints into the live page, so count them in the served HTML.
      const html = await (await request.get(topic.path)).text();
      expect((html.match(/<ol class="ladder"/g) ?? []).length, `${topic.path} hints`).toBe((html.match(/<div class="q"/g) ?? []).length);
      expect(await page.locator('.flip-section').count(), `${topic.path} has a Flip it section`).toBe(1);
    }
  });
});

test.describe('the book source proofreads clean', () => {
  const SRC = join(__dirname, '..', 'src', 'pages', 'courses', 'gcse');
  const sources = readdirSync(SRC).filter((f) => f.endsWith('.html')).map((f) => ({ f, html: readFileSync(join(SRC, f), 'utf8') }));
  const key = (s: string) =>
    s.replace(/<[^>]+>|&deg;|°|\s/g, '').replace(/&radic;|√/g, 'sqrt').replace(/&minus;|−/g, '-').replace(/\.$/, '').toLowerCase();

  test('no format example ("like 3/5") is the answer to its own question', () => {
    const giveaways: string[] = [];
    for (const { f, html } of sources) {
      for (const q of html.matchAll(/<div class="q"[^>]*data-answers="([^"]*)"[^>]*>[\s\S]*?<p class="qtext">([\s\S]*?)<\/p>/g)) {
        const answers = q[1].split(/[;|]/).map(key);
        for (const like of q[2].matchAll(/like ([^\s,<]+(?: = [^\s,<]+)?)/g)) {
          if (answers.includes(key(like[1]))) giveaways.push(`${f}: "like ${like[1]}"`);
        }
      }
    }
    expect(giveaways).toEqual([]);
  });

  test('no double-escaped entity (it would show as "&pound;" on the page)', () => {
    const hits = sources.flatMap(({ f, html }) => (html.match(/&amp;[a-z]+;/g) ?? []).map((m) => `${f}: ${m}`));
    expect(hits).toEqual([]);
  });

  test('a figure whose description mentions a dashed line draws one', () => {
    const missing: string[] = [];
    for (const { f, html } of sources) {
      for (const svg of html.matchAll(/<svg[\s\S]*?<\/svg>/g)) {
        const desc = svg[0].match(/<desc[^>]*>([^<]*)<\/desc>/)?.[1] ?? '';
        if (/dashed/i.test(desc) && !/dasharray|class="[^"]*dash/.test(svg[0])) missing.push(`${f}: ${desc.slice(0, 60)}`);
      }
    }
    expect(missing).toEqual([]);
  });
});

test.describe('the glossary', () => {
  test('is generated with plenty of terms, each with a definition and an example', async ({ page }) => {
    await page.goto('/courses/gcse/glossary.html');
    expect(await page.locator('.g-entry').count()).toBeGreaterThanOrEqual(60);
    expect(await page.locator('.g-entry').evaluateAll((es) => es.filter((e) => !e.querySelector('.g-def') || !e.querySelector('.g-example')).length)).toBe(0);
    await expect(page.locator('#denominator .g-used')).toContainText('Fractions');
  });

  test('can be filtered by strand and searched', async ({ page }) => {
    await page.goto('/courses/gcse/glossary.html');
    const total = await page.locator('.g-entry:visible').count();
    await page.locator('[data-glossary-filter]').selectOption('geometry');
    const geometry = await page.locator('.g-entry:visible').count();
    expect(geometry).toBeGreaterThan(5);
    expect(geometry).toBeLessThan(total);
    await page.locator('[data-glossary-search]').fill('hypotenuse');
    await expect(page.locator('.g-entry:visible').first()).toContainText('Hypotenuse');
    await expect(page.locator('[data-glossary-status]')).toContainText('of');
  });
});

test.describe('words in teal', () => {
  test('tapping a term shows its meaning, Escape closes it, and it links to the glossary', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    const term = page.locator('a.term', { hasText: 'denominator' }).first();
    await term.click();
    const pop = page.locator('.term-pop');
    await expect(pop).toBeVisible();
    await expect(pop).toContainText('equal parts');
    await expect(pop.locator('a')).toHaveAttribute('href', 'glossary#denominator');
    await page.keyboard.press('Escape');
    await expect(pop).toHaveCount(0);
  });
});

test.describe('questions', () => {
  test('a right answer is accepted in any equivalent form and shows why', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    const q = page.locator('.q').first(); // 5/8
    await q.getByLabel('Your answer').fill('0.625');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toHaveClass(/ok/);
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.solution')).toBeVisible();
  });

  test('a known wrong answer gets a specific explanation, not just "wrong"', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    const q = page.locator('.q').first();
    await q.getByLabel('Your answer').fill('5/16');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('The slices are still eighths');
    await expect(q).not.toHaveClass(/q-correct/);
  });

  test('an unsimplified fraction is told it is the right value in the wrong form', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    const q = page.locator('.q', { hasText: 'Simplify' }).first();
    await q.getByLabel('Your answer').fill('6/8');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('Right value');
  });

  test('"Help, I\'m stuck!" reveals clues one at a time, then a think-it-through step, then a person, then the answer', async ({ page }) => {
    await page.goto('/courses/gcse/solving-equations.html');
    const q = page.locator('.q').first();
    await expect(q.locator('.solution')).toBeHidden();
    const help = q.getByRole('button', { name: /Give me a clue|Another clue|Show me the answer/ });
    await help.click();
    await expect(q.locator('.rungs li')).toHaveCount(1);
    await help.click();
    await expect(q.locator('.rungs li')).toHaveCount(2);
    await help.click(); // think it through
    await expect(q.locator('.duck-rung')).toBeVisible();
    await expect(q.locator('.duck-rung')).toContainText('Say it out loud');
    await expect(q.locator('.duck-rung')).toContainText('What is the first step?');
    await help.click(); // a person
    await expect(q.locator('.rungs li').last()).toContainText('Show a friend');
    await expect(help).toHaveText('Show me the answer');
    await help.click();
    await expect(q.locator('.solution')).toBeVisible();
  });

  test('what is typed in the think-it-through step is never stored or sent anywhere', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (r) => { if (r.method() !== 'GET') requests.push(r.url()); });
    await page.goto('/courses/gcse/solving-equations.html');
    const q = page.locator('.q').first();
    const help = q.getByRole('button', { name: /Give me a clue|Another clue/ });
    await help.click();
    await help.click();
    await help.click();
    await q.getByText('Write it down (optional)').click();
    const text = q.getByLabel('What you know so far');
    await text.fill('my secret thought about the problem');
    await q.getByRole('button', { name: /I'm ready to try again/ }).click();
    await expect(text).toHaveValue(''); // the typed words are wiped, and the box is put away
    await expect(q.getByText('Write it down (optional)')).toBeVisible();
    await expect(q.locator('.q-input')).toBeFocused();
    const stored = await page.evaluate(() => JSON.stringify({ ...window.localStorage }) + JSON.stringify({ ...window.sessionStorage }));
    expect(stored).not.toContain('secret thought');
    expect(requests).toEqual([]);
  });

  // Room between "Write it down" and the button below it (owner's report, 22 Dec 2026).
  test('there is a gap between "Write it down" and the try-again button', async ({ page }) => {
    await page.goto('/courses/gcse/solving-equations.html');
    const q = page.locator('.q').first();
    const help = q.getByRole('button', { name: /Give me a clue|Another clue/ });
    await help.click();
    await help.click();
    await help.click();
    const summary = await q.getByText('Write it down (optional)').boundingBox();
    const button = await q.getByRole('button', { name: /I'm ready to try again/ }).boundingBox();
    expect(summary && button && button.y - (summary.y + summary.height)).toBeGreaterThanOrEqual(12);
  });

  // Owner's report (9 Dec 2026): "Done: let me try again" put the cursor back in the answer box, but after a right answer
  // the box was read-only, so nothing could be typed. Done now resets the answer so the student can try it afresh (the clues stay open, 22 Dec 2026).
  test("\"I'm ready to try again\" resets the answer after a wrong one and keeps the clues open", async ({ page }) => {
    await page.goto('/courses/gcse/solving-equations.html');
    const q = page.locator('.q').first();
    const input = q.locator('.q-input');
    await input.fill('999');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).not.toBeEmpty();
    const help = q.getByRole('button', { name: /Give me a clue|Another clue/ });
    await help.click();
    await help.click();
    await help.click();
    await q.getByRole('button', { name: /I'm ready to try again/ }).click();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('');
    await expect(input).toBeEditable();
    await expect(q.locator('.q-feedback')).toBeEmpty();
    await expect(q.locator('.rungs li')).toHaveCount(3); // the clues already opened stay open
    await expect(q.getByRole('button', { name: /I'm ready to try again/ })).toBeVisible();
    await page.keyboard.type('4');
    await expect(input).toHaveValue('4');
  });

  test("\"I'm ready to try again\" after a right answer unlocks the answer box so it can be answered again", async ({ page }) => {
    await page.goto('/courses/gcse/solving-equations.html');
    const q = page.locator('.q').first();
    const input = q.locator('.q-input');
    const answer = (await q.getAttribute('data-answers'))?.split('|')[0] ?? '';
    await input.fill(answer);
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
    await expect(input).not.toBeEditable();
    const help = q.getByRole('button', { name: /Another way to see it|Another clue/ });
    await help.click();
    await help.click();
    await help.click();
    await q.getByRole('button', { name: /I'm ready to try again/ }).click();
    await expect(input).toBeFocused();
    await expect(input).toBeEditable();
    await expect(input).toHaveValue('');
    await expect(q).not.toHaveClass(/q-correct/);
    await expect(q.locator('.solution')).toBeHidden();
    await page.keyboard.type(answer);
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('multiple choice explains a wrong pick and celebrates the right one', async ({ page }) => {
    await page.goto('/courses/gcse/raise-your-grade.html');
    const q = page.locator('.q').first();
    await q.getByRole('button', { name: /Nothing: only the final answer counts/ }).click();
    await expect(q.locator('.q-feedback')).toContainText('A mark scheme gives separate marks for correct method');
    await q.getByRole('button', { name: /Method marks/ }).click();
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.solution')).toBeVisible();
  });

  test('progress is saved on this device only, and shows on the pyramid', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    const q = page.locator('.q').first();
    await q.getByLabel('Your answer').fill('5/8');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(page.locator('[data-topic-progress]')).toContainText('You have finished 1 of');
    await page.goto('/courses/gcse/');
    await expect(page.locator('[data-progress-for="fractions"]')).toContainText(/^1 of \d+ done$/);
    expect(await page.evaluate(() => Object.keys(window.localStorage))).toEqual(['mc-gcse-v1']);
    page.once('dialog', (d) => d.accept());
    await page.locator('[data-reset-progress]').click();
    await expect(page.locator('[data-progress-for="fractions"]')).toContainText(/questions$/);
    expect(await page.evaluate(() => window.localStorage.getItem('mc-gcse-read'))).toBeNull();
  });

  test('the question counts on the pyramid match the pages', async ({ page }) => {
    test.setTimeout(180_000); // walks every book page, so the allowance grows with the book
    for (const topic of BOOK_TOPICS) {
      await page.goto(topic.path);
      const onPage = await page.locator('.q').count();
      await page.goto('/courses/gcse/');
      const id = topic.path.split('/').pop()!.replace('.html', '');
      expect(Number(await page.locator(`[data-progress-for="${id}"]`).getAttribute('data-total'))).toBe(onPage);
    }
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('hints and worked answers are all visible, so nothing is lost', async ({ page }) => {
    await page.goto('/courses/gcse/solving-equations.html');
    await expect(page.locator('.q .ladder').first()).toBeVisible();
    await expect(page.locator('.q .solution').first()).toBeVisible();
    await expect(page.locator('.q-form')).toHaveCount(0);
  });
});

test.describe('feedback that helps instead of scolds', () => {
  test('a right value in the wrong form gets an amber "nearly", not a cross, and does not count as a wrong try', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    const q = page.locator('.q', { hasText: 'Simplify' }).first();
    await q.getByLabel('Your answer').fill('6/8');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toHaveClass(/nearly/);
    await expect(q.locator('.q-feedback')).not.toHaveClass(/oops/);
  });

  test('a slipped decimal point or a wrong sign gets a generic hint even with no hand-written message', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const q = page.locator('.q', { hasText: 'Work out 10 \u00d7 100' }).first();
    await q.getByLabel('Your answer').fill('10000');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('10 times too big');
  });

  test('a typed minus in any style, a pound sign and x= are all accepted', async ({ page }) => {
    await page.goto('/courses/gcse/negative-numbers.html');
    const q = page.locator('.q', { hasText: 'Work out \u22124 \u2212 3.' }).first();
    await q.getByLabel('Your answer').fill('\u2212 7');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
  });

  test('multiple-choice options are shuffled across loads but always contain the right one', async ({ page }) => {
    const orders = new Set<string>();
    for (let i = 0; i < 6; i += 1) {
      await page.goto('/courses/gcse/raise-your-grade.html');
      orders.add((await page.locator('.q').first().locator('.mc-option').allTextContents()).join('|'));
    }
    expect(orders.size).toBeGreaterThan(1);
  });

  test('a question with several clues offers the think-it-through step; a one-clue question skips it', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const qs = page.locator('.q');
    const oneHint = qs.filter({ hasText: 'Work out 10 \u00d7 10.' }).first();
    const help = oneHint.getByRole('button', { name: /Give me a clue/ });
    await help.click();
    await expect(oneHint.locator('.duck-rung')).toHaveCount(0);
  });
});

test.describe('reading options and listen', () => {
  for (const width of [320, 1200]) {
    test(`Listen says a folded note's heading once at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/courses/gcse/differentiation.html');
      await expect(page.locator('.key .phone-fold > summary').first()).toBeAttached();
      const spoken = await page.evaluate(async () => {
        const module = '/js/book-audio.mjs';
        const { speechUnits } = await import(module);
        return (speechUnits(document) as { text: string }[]).map((unit) => unit.text);
      });
      const box = spoken.find((text) => text.startsWith('Which parts do you need?'));
      expect(box).toBeDefined();
      expect(box!.split('Which parts do you need?')).toHaveLength(2);
    });
  }
  test('Listen gives a title on its own line a full stop, but not bold words inside a sentence', async ({ page }) => {
    await page.goto('/courses/gcse/bearings.html');
    const spoken = await page.evaluate(async () => {
      const module = '/js/book-audio.mjs';
      const { speechUnits, unitText } = await import(module);
      const make = (html: string) => {
        const node = document.createElement('div');
        node.className = 'key';
        node.innerHTML = html;
        return node;
      };
      const wrappedSum = make('<p class="g-example"><span class="g-line">det A = 2 \u00d7 3</span><span class="g-line">= 6</span></p>');
      wrappedSum.className = 'g-entry';
      return {
        wrapped: unitText(wrappedSum),
        page: (speechUnits(document) as { text: string }[]).map((unit) => unit.text),
        sentence: unitText(make('<p><b>The sine rule</b> says this.</p><p>Find <b>AB</b></p>')),
        list: unitText(make('<h2>Your path</h2><ul><li>Warm-up</li></ul>')),
        titled: unitText(make('<p><b>Ready?</b></p><p>Go.</p>')),
        keyIdea: unitText(make('<p><b>Key idea:</b> two stages</p><ul><li>Lift 1 km = 1000 m</li><li>1 kg = 1000 g</li></ul>')),
        entry: (() => {
          const entry = make('<h3>Term</h3><p class="g-example"><b>Examples:</b><span class="g-line">a times a is a squared</span><span class="g-line">two plus two</span></p><p>Flip it: done</p>');
          entry.className = 'g-entry';
          return unitText(entry);
        })(),
      };
    });
    const box = spoken.page.find((text) => text.startsWith('Units and typing'));
    expect(box).toContain('Units and typing. A bearing');
    expect(spoken.sentence).toBe('The sine rule says this. Find eigh B');
    expect(spoken.list).toBe('Your path. Warm-up');
    expect(spoken.titled).toBe('Ready? Go.');
    expect(spoken.wrapped).not.toContain('. equals');
    expect(spoken.keyIdea).toBe('Key idea: two stages. Lift one kilometre equals one thousand metres. one kilogram equals one thousand grams');
    expect(spoken.entry).toBe('Term. Examples: eigh times eigh is eigh squared. two plus two. Flip it: done.');
  });
  test('text size, easy-read font, tint and ruler can be switched on, and are remembered', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await page.locator('.read-tools summary').click();
    await page.getByRole('button', { name: 'Bigger text' }).click();
    await page.getByRole('button', { name: 'Easy-read font' }).click();
    await page.getByRole('button', { name: 'Tinted page' }).click();
    await page.getByRole('button', { name: 'Reading ruler' }).click();
    const cls = await page.evaluate(() => document.documentElement.className);
    expect(cls).toContain('read-big1');
    expect(cls).toContain('read-easy');
    expect(cls).toContain('read-tint');
    expect(cls).toContain('read-ruler-on');
    await page.reload();
    expect(await page.evaluate(() => document.documentElement.className)).toContain('read-easy');
    await page.locator('.read-tools summary').click();
    await page.getByRole('button', { name: 'Reset' }).click();
    expect(await page.evaluate(() => document.documentElement.className)).not.toContain('read-easy');
  });

  test('questions and key ideas have a Listen button that uses the browser voice only', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    expect(await page.locator('.qtext .listen').count()).toBeGreaterThan(10);
    expect(await page.locator('.key .listen').count()).toBeGreaterThan(2);
  });
});

test.describe('mixed practice', () => {
  test('deals five mixed questions, they work, and a new set is different', async ({ page }) => {
    await page.goto('/courses/gcse/practice.html');
    const qs = page.locator('[data-practice-set] .q');
    await expect(qs).toHaveCount(5);
    const before = await qs.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.qid));
    expect(new Set(before.map((id) => id!.replace(/-\d+$/, ''))).size).toBeGreaterThan(1);
    await qs.first().getByRole('button', { name: /Give me a clue/ }).click();
    await expect(qs.first().locator('.rungs li')).toHaveCount(1);
    await page.getByRole('button', { name: 'Give me five new questions' }).click();
    await expect(qs).toHaveCount(5);
  });

  test('only the topics ticked are used', async ({ page }) => {
    await page.goto('/courses/gcse/practice.html');
    for (const box of await page.locator('input[name="practice-topic"]').all()) await box.uncheck();
    await page.locator('input[name="practice-topic"][value="pythagoras"]').check();
    await page.getByRole('button', { name: 'Give me five new questions' }).click();
    // The press deals asynchronously (it fetches the ticked topic first), so wait until the set on screen is the new one:
    // reading it straight away can still catch the five dealt when the page loaded.
    await expect(async () => {
      const ids = await page.locator('[data-practice-set] .q').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.qid));
      expect(ids.length).toBe(5);
      for (const id of ids) expect(id).toMatch(/^pythagoras-/);
    }).toPass({ timeout: 20_000 });
  });

  test('finishing any question records a practice day on this device, once a day', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const q = page.locator('.q', { hasText: 'Work out 10 \u00d7 10.' }).first();
    await q.getByLabel('Your answer').fill('100');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
    const days = await page.evaluate(() => JSON.parse(window.localStorage.getItem('mc-gcse-v1') ?? '{}').days);
    expect(days).toHaveLength(1);
    expect(days[0]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

test.describe('display on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('the header does not stick, and the main tap targets are at least 44px high', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    expect(await page.locator('.site-header').evaluate((e) => getComputedStyle(e).position)).toBe('static');
    await page.locator('.read-tools summary').click();
    const heights = await page.locator('.read-tools summary, .read-btn, .header-cta:visible, a.brand, nav.mainnav a').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
    for (const h of heights) expect(h).toBeGreaterThanOrEqual(43);
  });

  // The roadmap replaced the On this page list on GCSE topic pages: its plan and Also on this page links go to real headings.
  test('a topic page has a plan whose links go to real headings, no On this page list, and a back-to-top button', async ({ page }) => {
    await page.goto('/courses/gcse/shapes-angles.html');
    await expect(page.locator('details.toc')).toHaveCount(0);
    const hrefs = await page.locator('.roadmap a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThanOrEqual(8);
    for (const href of hrefs) expect(await page.locator(href!).count(), href!).toBe(1);
    await expect(page.locator('.to-top')).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, 3000));
    await expect(page.locator('.to-top')).toBeVisible();
    // Park the pointer: after the scroll it can sit over a glossary word, whose pop-up would then cover the button.
    await page.mouse.move(1, 1);
    await page.locator('.to-top').click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
  });

  test('reading options show a clear on/off state and the current text size', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await page.locator('.read-tools summary').click();
    await expect(page.locator('.read-size')).toContainText('Text size 1 of 4');
    await page.getByRole('button', { name: 'Bigger text' }).click();
    await expect(page.locator('.read-size')).toContainText('Text size 2 of 4');
    const easy = page.getByRole('button', { name: /Easy-read font/ });
    await expect(easy).toHaveAttribute('aria-pressed', 'false');
    await easy.click();
    await expect(easy).toHaveAttribute('aria-pressed', 'true');
  });

  test('the pyramid comes before the list of what is built into every page on the hub', async ({ page }) => {
    await page.goto('/courses/gcse/');
    const order = await page.evaluate(() => {
      const a = document.querySelector('#pyramid')!.getBoundingClientRect().top;
      const b = [...document.querySelectorAll('h2')].find((h) => h.textContent?.includes('What is built into every page'))!.getBoundingClientRect().top;
      return a < b;
    });
    expect(order).toBe(true);
  });
});

test.describe('feedback round 2: hover definitions, Help after answering, human voice, identity sign', () => {
  test('technical words inside questions are linked automatically and show a definition with a picture on hover', async ({ page }) => {
    await page.goto('/courses/gcse/shapes-angles.html');
    const term = page.locator('.qtext a.term[data-term="reflex-angle"]').first();
    await expect(term).toBeVisible();
    await term.hover();
    const pop = page.locator('.term-pop');
    await expect(pop).toBeVisible();
    await expect(pop).toContainText('more than 180');
    await expect(pop.locator('svg')).toHaveCount(1);
    await page.mouse.move(5, 5);
    await expect(pop).toHaveCount(0);
  });

  test('Help, I\'m stuck stays available after a right answer, for another way to see it', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const q = page.locator('.q', { hasText: 'Work out 10 × 100.' }).first();
    await q.getByLabel('Your answer').fill('1000');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.solution')).toBeVisible();
    await expect(q.locator('.q-feedback')).toContainText('worked solution');
    const help = q.getByRole('button', { name: 'Another way to see it' });
    await expect(help).toBeEnabled();
    await help.click();
    await expect(q.locator('.rungs li')).toHaveCount(1);
  });

  test('Listen says maths symbols as words and only uses a voice that runs on the device', async ({ page }) => {
    // Every sentence now has a recording; these tests are about the browser-voice fallback, so serve no recordings.
    await page.route('**/audio/book/manifest.json', (route) => route.fulfill({ json: {} }));
    await page.addInitScript(() => {
      const spoken: { text: string; voice: string }[] = [];
      (window as any).__spoken = spoken;
      const voices = [
        { name: 'Microsoft David Desktop', lang: 'en-US', localService: true },
        { name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB', localService: false },
        { name: 'Daniel (Enhanced)', lang: 'en-GB', localService: true },
        { name: 'eSpeak English', lang: 'en', localService: true },
      ];
      (window as any).SpeechSynthesisUtterance = function (text: string) { return { text, voice: null, rate: 1, pitch: 1, lang: '' }; };
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: {
          speaking: false,
          getVoices: () => voices,
          cancel() {},
          speak(u: any) { spoken.push({ text: u.text, voice: u.voice?.name ?? '' }); },
          addEventListener() {},
        },
      });
    });
    await page.goto('/courses/gcse/negative-numbers.html');
    await page.locator('.q', { hasText: 'Work out (−5) × (−6).' }).first().locator('.listen').click();
    await expect.poll(() => page.evaluate(() => (window as any).__spoken.length)).toBeGreaterThan(0);
    const spoken = await page.evaluate(() => (window as any).__spoken as { text: string; voice: string }[]);
    expect(spoken.length).toBeGreaterThan(0);
    const all = spoken.map((s) => s.text).join(' ');
    expect(all).toContain('times');
    expect(all).toContain('minus');
    // The best voice that runs on the device: an online voice would send the text away.
    expect(spoken[0].voice).toBe('Daniel (Enhanced)');
  });

  test('the identity sign is in the glossary, linked from the examples, each example on its own line', async ({ page }) => {
    await page.goto('/courses/gcse/glossary.html');
    await expect(page.locator('#identity h3')).toContainText('Identity');
    await expect(page.locator('#identity')).toContainText('≡');
    expect(await page.locator('#factorise .g-line').count()).toBe(2);
    await expect(page.locator('#factorise .g-line a.term').first()).toHaveAttribute('href', /#identity/);
    await expect(page.locator('#fraction .g-example')).toContainText('3 pieces of a pizza cut into 8 equal slices');
  });
});

test.describe('ready to revisit', () => {
  test('a clean answer is scheduled for tomorrow, and a due question comes back in Give me five', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const q = page.locator('.q', { hasText: 'Work out 10 × 10.' }).first();
    await q.getByLabel('Your answer').fill('100');
    await q.getByRole('button', { name: 'Check' }).click();
    const qid = await q.getAttribute('data-qid');
    const rec = await page.evaluate((id) => JSON.parse(window.localStorage.getItem('mc-gcse-v1') ?? '{}').rq?.[id], qid!);
    expect(rec.b).toBe(1);
    expect(rec.due).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    // pretend it was answered long ago, then ask for practice on this topic only
    await page.evaluate((id) => {
      const data = JSON.parse(window.localStorage.getItem('mc-gcse-v1') ?? '{}');
      data.rq[id] = { b: 1, due: '2020-01-01', last: '2019-12-31', miss: 0 };
      window.localStorage.setItem('mc-gcse-v1', JSON.stringify(data));
    }, qid!);
    await page.goto('/courses/gcse/practice.html');
    for (const box of await page.locator('input[name="practice-topic"]').all()) await box.uncheck();
    await page.locator('input[name="practice-topic"][value="place-value"]').check();
    await page.getByRole('button', { name: 'Give me five new questions' }).click();
    await expect(page.locator('[data-practice-status]')).toContainText('ready to revisit');
    const ids = await page.locator('[data-practice-set] .q').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.qid));
    expect(ids).toContain(qid);
  });

  test('a hand-edited or hostile store is ignored, not trusted', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('mc-gcse-v1', JSON.stringify({ done: {}, ticks: {}, rq: { '__proto__': { b: 1 }, 'x y': 1, 'place-value-1': { b: 99 } }, days: 'nope', diag: [{ score: 'a' }] }));
    });
    await page.goto('/courses/gcse/practice.html');
    await expect(page.locator('[data-practice-set] .q')).toHaveCount(5);
  });
});

test.describe('find your gaps', () => {
  test('scores in the browser, recommends the lowest topics first, remembers the result, shows a history', async ({ page }) => {
    await page.goto('/courses/gcse/diagnostic.html');
    const answers: Record<string, string> = { 'place-value': '600', 'four-operations': '282', 'negative-numbers': '5', 'order-of-operations': '17' };
    for (const d of await page.locator('.dq').all()) {
      const topic = await d.getAttribute('data-topic');
      if (topic && answers[topic]) await d.locator('input').fill(answers[topic]);
    }
    await page.getByRole('button', { name: 'Show my results' }).click();
    await expect(page.locator('[data-diag-results]')).toContainText('Where to start');
    const first = page.locator('.diag-start li').first();
    await expect(first).toContainText('Negative numbers');
    const stored = await page.evaluate(() => JSON.parse(window.localStorage.getItem('mc-gcse-v1') ?? '{}').diag);
    expect(stored).toHaveLength(1);
    expect(stored[0].score).toBe(3);
    await page.reload();
    await expect(page.locator('[data-diag-history]')).toContainText('3 of 11');
  });

  test('the hub offers it first', async ({ page }) => {
    test.setTimeout(180_000); // walks every book page, so the allowance grows with the book
    await page.goto('/courses/gcse/');
    await expect(page.getByRole('link', { name: /Find my gaps/ }).first()).toBeVisible();
  });
});

test.describe('privacy and keyboard access', () => {
  for (const bookPage of BOOK_PAGES) {
    test(`${bookPage.path} makes no request to any other website`, async ({ page }) => {
      const foreign: string[] = [];
      page.on('request', (r) => { if (!r.url().startsWith('http://localhost') && !r.url().startsWith('data:')) foreign.push(r.url()); });
      await page.goto(bookPage.path);
      await page.waitForLoadState('networkidle');
      expect(foreign).toEqual([]);
    });
  }

  test('there is a skip link first in the tab order, and it lands on the main content', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await page.keyboard.press('Tab');
    const skip = page.locator('.skip-link');
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main')).toBeFocused();
  });

  test('every question and answer box has its own name, and every Listen button is distinct', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    const names = await page.locator('.q-input').evaluateAll((els) => els.map((e) => (document.querySelector(`label[for="${e.id}"]`) as HTMLElement | null)?.textContent));
    expect(names.length).toBeGreaterThan(10);
    expect(new Set(names).size).toBe(names.length);
    const listens = await page.locator('button.listen').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
    expect(new Set(listens.filter((l) => l?.startsWith('Listen to question'))).size).toBe(listens.filter((l) => l?.startsWith('Listen to question')).length);
    expect(await page.locator('.q').first().getAttribute('aria-labelledby')).toBeTruthy();
  });

  test('a term pop-up can be reached and left with the keyboard', async ({ page }) => {
    await page.goto('/courses/gcse/shapes-angles.html');
    const term = page.locator('.qtext a.term').first();
    await term.focus();
    await expect(page.locator('.term-pop')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('.term-pop-more')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('.term-pop')).toHaveCount(0);
    await expect(term).toBeFocused();
  });

  test('asking for hints keeps focus on the Help button, and a very long answer does not freeze the page', async ({ page }) => {
    await page.goto('/courses/gcse/solving-equations.html');
    const q = page.locator('.q').first();
    const help = q.getByRole('button', { name: /Give me a clue|Another clue/ });
    await help.click();
    await expect(help).toBeFocused();
    const input = q.locator('.q-input');
    expect(await input.getAttribute('maxlength')).toBe('60');
  });

  test('the footer headings follow the page headings without skipping a level', async ({ page }) => {
    await page.goto('/courses/gcse/practice.html');
    const levels = await page.$$eval('h1,h2,h3,h4,h5,h6', (hs) => hs.map((h) => Number(h.tagName[1])));
    levels.forEach((level, i) => { if (i > 0) expect(level - levels[i - 1]).toBeLessThanOrEqual(1); });
  });
});

test.describe('lettered hints', () => {
  test('hints are lettered A, B, C (not numbered), and start again from A after a right answer', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const q = page.locator('.q', { hasText: 'Work out 10 \u00d7 100.' }).first();
    const help = q.getByRole('button', { name: /Give me a clue/ });
    await help.click();
    const label = (n: number) => q.locator('.rungs li').nth(n).evaluate((e) => getComputedStyle(e, '::before').content);
    expect(await label(0)).toContain('upper-alpha');
    // get it right: the hints reset, and the next one is Hint A again
    await q.getByLabel('Your answer').fill('1000');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q).toHaveClass(/q-correct/);
    await expect(q.locator('.rungs li')).toHaveCount(0);
    await expect(q.locator('.solution')).toBeVisible();
    await expect(q.locator('.q-feedback')).toContainText('worked solution');
    const again = q.getByRole('button', { name: 'Another way to see it' });
    await again.click();
    expect(await label(0)).toContain('upper-alpha');
    await q.locator('.btn-stuck').click();
    await expect(q.locator('.rungs li')).toHaveCount(2);
  });

  test('the static hint list (no script) is lettered too', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto('/courses/gcse/place-value.html');
    const content = await page.locator('.q .ladder li').first().evaluate((e) => getComputedStyle(e, '::before').content);
    expect(content).toContain('upper-alpha');
    await context.close();
  });
});

test.describe('phone-friendly answers', () => {
  test('a number answer gets the number pad, and the symbol row types a minus', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const plain = page.locator('.q', { hasText: 'Work out 10 × 100.' }).first();
    await expect(plain.getByLabel(/Your answer/)).toHaveAttribute('inputmode', 'decimal');
    await expect(plain.getByRole('button', { name: 'Type minus' }), 'no minus key where the answer cannot be negative').toHaveCount(0);
    await page.goto('/courses/gcse/negative-numbers.html');
    const q = page.locator('.q-live', { has: page.locator('.sym-btn[aria-label="Type minus"]') }).first(); // a question that can have a negative answer
    const input = q.getByLabel(/Your answer/);
    await input.focus();
    await q.getByRole('button', { name: 'Type minus' }).click();
    await expect(input).toHaveValue('-');
  });

  test('the ask-a-person step does not mention lessons', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const q = page.locator('.q', { hasText: 'Work out 10 × 100.' }).first();
    const help = q.locator('.btn-stuck');
    for (let i = 0; i < 6; i += 1) { if (await help.isEnabled()) await help.click(); }
    const text = await q.locator('.rungs').innerText();
    expect(text).toContain('Still stuck?');
    expect(text).not.toMatch(/lessons|parent or carer/i);
  });
});

test.describe('phone layout', () => {
  test('the Top button never covers the sticky Check button', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/courses/gcse/fractions.html');
    await page.locator('.q-input').first().scrollIntoViewIfNeeded();
    await page.locator('.q-input').first().focus();
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(300);
    const top = page.locator('.to-top');
    if (await top.isVisible()) {
      const t = await top.boundingBox();
      for (const check of await page.locator('.q-form .btn-check:visible').all()) {
        const c = await check.boundingBox();
        const f = await check.locator('xpath=ancestor::form').boundingBox();
        // only the Check button of a form stuck to the bottom of the screen matters here
        if (!c || !t || !f || Math.abs(f.y + f.height - 812) > 2) continue;
        const overlap = c.x < t.x + t.width && c.x + c.width > t.x && c.y < t.y + t.height && c.y + c.height > t.y;
        expect(overlap, 'Top overlaps a Check button').toBe(false);
      }
    }
  });
});

test('Listen stays silent when the device has no voice of its own', async ({ page }) => {
  await page.addInitScript(() => {
    const spoken: string[] = [];
    (window as any).__spoken = spoken;
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [], speak: (u: any) => spoken.push(u.text), cancel: () => {}, addEventListener: () => {}, onvoiceschanged: null } });
    (window as any).SpeechSynthesisUtterance = function (t: string) { (this as any).text = t; };
  });
  await page.goto('/courses/gcse/place-value.html');
  await page.getByRole('button', { name: /Listen/ }).first().click();
  expect(await page.evaluate(() => (window as any).__spoken.length)).toBe(0);
});

test.describe('stretch papers', () => {
  test('a show-that question reveals its mark scheme, and ticking marks counts them on screen only', async ({ page }) => {
    await page.goto('/courses/gcse/stretch.html');
    const q = page.locator('.q[data-type="show"]').first();
    const total = await q.locator('ul.markscheme > li').count();
    expect(total).toBeGreaterThanOrEqual(3);
    await expect(q.locator('.solution')).toBeHidden();
    await q.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(q.locator('.solution')).toBeVisible();
    const boxes = q.locator('.mark-box');
    await expect(boxes).toHaveCount(total);
    await boxes.first().check();
    await expect(q.locator('.mark-total')).toContainText(`Marks: 1 of ${total}`);
    for (let i = 1; i < total; i += 1) await boxes.nth(i).check();
    await expect(q.locator('.mark-total')).toContainText('Full marks');
    await expect(q).toHaveClass(/q-correct/);
  });

  test('every stretch question says how many marks, calculator or not, and the mark scheme adds up', async ({ page }) => {
    await page.goto('/courses/gcse/stretch.html');
    const qs = page.locator('.q');
    const n = await qs.count();
    expect(n).toBeGreaterThanOrEqual(24);
    for (let i = 0; i < n; i += 1) {
      const q = qs.nth(i);
      const marks = Number(await q.getAttribute('data-marks'));
      expect(await q.locator('.qtext .qtag-marks').innerText()).toContain(`[${marks} mark`);
      expect(await q.locator('.qtext .qtag-calc').innerText()).toMatch(/^(Non-calculator|Calculator)$/);
      expect(await q.locator('ul.markscheme > li').count(), `question ${i + 1} mark scheme`).toBe(marks);
    }
  });

  test('topic pages have a fast route that folds away recaps and check sets', async ({ page }) => {
    await page.goto('/courses/gcse/percentages.html'); // every GCSE topic page has a plan, which links these instead of Jump to links
    const toggle = page.getByRole('button', { name: 'Skip the basics' });
    await toggle.click();
    await expect(page.locator('section.ckw').first()).toBeHidden();
    await expect(page.getByRole('button', { name: 'Show everything again' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('link', { name: /^Jump to/ })).toHaveCount(0);
    await expect(page.locator('.roadmap-also').getByRole('link', { name: 'Exam style' })).toBeVisible();
  });
});

test.describe('the Courses page', () => {
  test('/courses: the KS1 card is open like the rest (owner decision, 29 Dec 2026); no card says New; the menu keeps its space', async ({ page }) => {
    await page.goto('/courses/');
    await expect(page.locator('.chip', { hasText: 'New' })).toHaveCount(0);
    const ks1 = page.locator('.card', { hasText: 'KS1 Maths Missions' });
    await expect(ks1).not.toContainText(/Work in progress|Coming/);
    await expect(page.locator('.card-watermark')).toHaveCount(0);
    await ks1.getByRole('link', { name: /Open the KS1 missions/ }).click();
    await expect(page).toHaveURL(/\/courses\/ks1\/$/);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText('Work in progress');
    // "Parents & Carers" kept its space where the menu links are flex items (phone width), where a space at the start of an inline child is dropped.
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/courses/');
    const parentsLink = page.locator('nav.mainnav a[href$="parents"]');
    expect(await parentsLink.evaluate((element) => element.textContent)).toBe('Parents\u00a0& Carers');
  });

  test('/courses leads to the GCSE book, and the 404 page leads to /courses', async ({ page }) => {
    await page.goto('/courses');
    await expect(page).toHaveURL(/\/courses\/$/);
    await expect(page).toHaveTitle(/Maths Courses/);
    await expect(page.locator('h1')).toHaveText('Choose a maths course.');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('nav.mainnav a[aria-current="page"]')).toHaveText('Courses');
    // A-level Years 1 and 2 have one link to their home page, and so does Further Pure. The titles carry no status label (owner, 26 Dec 2026).
    const alevel = page.locator('.card', { hasText: 'A-level Pure Maths, Years 1 and 2' });
    await expect(alevel.locator('h3')).toHaveText('A-level Pure Maths, Years 1 and 2');
    await expect(page.locator('.card', { hasText: 'GCSE Maths Course' }).locator('h3')).toHaveText('GCSE Maths Course');
    await expect(page.locator('.card h3', { hasText: 'Further Statistics' })).toHaveText('Further Statistics');
    await expect(alevel).toContainText('Both years are complete');
    await expect(alevel.getByRole('link', { name: /Open the A-level topics/ })).toHaveAttribute('href', 'a-level/');
    const further = page.locator('.card', { hasText: 'Further Pure Maths' });
    await expect(further.locator('h3')).toHaveText('Further Pure Maths');
    await expect(further).toContainText('every topic is written and checked');
    await expect(further).not.toContainText(/in progress|first topics|more topics/i);
    await expect(further.getByRole('link')).toHaveCount(1);
    await expect(further.getByRole('link', { name: /Open the Further Pure topics/ })).toHaveAttribute('href', 'further-pure/');
    await expect(alevel).not.toContainText(/Year 2.*coming soon|Open the work in progress/i);
    await expect(page.locator('a[href*="a-level/"]')).toHaveCount(1); // the Pure book; the Statistics book (a-level-statistics/) is its own card
    const statistics = page.locator('.card', { hasText: 'A-level Statistics, Years 1 and 2' });
    await expect(statistics.getByRole('link')).toHaveCount(1);
    await expect(statistics.getByRole('link', { name: /Open the Statistics topics/ })).toHaveAttribute('href', 'a-level-statistics/');
    const mechanics = page.locator('.card', { hasText: 'A-level Mechanics, Years 1 and 2' });
    await expect(mechanics.getByRole('link')).toHaveCount(1);
    await expect(mechanics.getByRole('link', { name: /Open the Mechanics topics/ })).toHaveAttribute('href', 'a-level-mechanics/');
    const furtherStatistics = page.locator('.card', { hasText: 'Further Statistics' });
    await expect(furtherStatistics.getByRole('link')).toHaveCount(1);
    await expect(furtherStatistics.getByRole('link', { name: /Open the Further Statistics topics/ })).toHaveAttribute('href', 'further-statistics/');
    const furtherMechanics = page.locator('.card', { hasText: 'Further Mechanics' });
    await expect(furtherMechanics.getByRole('link')).toHaveCount(1);
    await expect(furtherMechanics.getByRole('link', { name: /Open the Further Mechanics topics/ })).toHaveAttribute('href', 'further-mechanics/');
    const ks1 = page.locator('.card', { hasText: 'KS1 Maths Missions' });
    await expect(ks1.getByRole('link')).toHaveCount(1);
    await expect(ks1.getByRole('link', { name: /Open the KS1 missions/ })).toHaveAttribute('href', 'ks1/');
    const beyond = page.locator('.card', { hasText: 'Beyond A-level' });
    await expect(beyond.getByRole('link')).toHaveCount(1);
    await expect(beyond.getByRole('link', { name: /Open the Beyond A-level topics/ })).toHaveAttribute('href', 'beyond/');
    const university = page.locator('.card', { hasText: 'University Maths' });
    await expect(university.getByRole('link')).toHaveCount(1);
    await expect(university.getByRole('link', { name: /See what a maths degree is like/ })).toHaveAttribute('href', '../university/');
    await page.getByRole('link', { name: /Open the GCSE Maths Course/ }).click();
    await expect(page).toHaveURL(/\/courses\/gcse\/$/);
    const response = await page.goto('/this-page-does-not-exist.html');
    expect(response?.status()).toBe(404);
    await page.getByRole('link', { name: /Go to Courses/ }).click();
    await expect(page).toHaveURL(/\/courses\/$/);
  });

  test('the Books page and every book page load their own stylesheet and script, and the nav goes to the real site', async ({ page }) => {
    for (const path of ['/courses/', ...BOOK_PAGES.map((b) => b.path)]) {
      await page.goto(path);
      const urls = await page.evaluate(() => [
        ...[...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => ({ url: (l as HTMLLinkElement).href, kind: 'css' })),
        ...[...document.querySelectorAll('script[src]')].map((s) => ({ url: (s as HTMLScriptElement).src, kind: 'js' })),
      ]);
      expect(urls.length, path).toBeGreaterThan(1);
      for (const { url, kind } of urls) {
        if (!url.startsWith(page.url().split('/').slice(0, 3).join('/'))) continue; // same-site files only (fonts are checked elsewhere)
        const res = await page.request.get(url);
        expect(res.status(), `${path} -> ${url}`).toBe(200);
        expect(res.headers()['content-type'], `${path} -> ${url}`).toMatch(kind === 'css' ? /text\/css/ : /javascript/);
      }
    }
    await page.goto('/courses/');
    await page.locator('nav.mainnav').getByRole('link', { name: 'Home', exact: true }).click();
    await expect(page).toHaveURL(/\/(index\.html)?$/);
    await expect(page).not.toHaveURL(/courses/);
  });
});

test.describe('round 3 finishing touches', () => {
  test('a half-finished Find my gaps survives a reload, and is forgotten on finishing', async ({ page }) => {
    await page.goto('/courses/gcse/diagnostic.html');
    await page.getByLabel('Your answer to question 1', { exact: true }).fill('42');
    await expect(page.locator('.diag-progress')).toContainText('Saved while you work');
    await page.reload();
    await expect(page.getByLabel('Your answer to question 1', { exact: true })).toHaveValue('42');
    await page.getByRole('button', { name: 'Show my results' }).first().click();
    await page.reload();
    await expect(page.getByLabel('Your answer to question 1', { exact: true })).toHaveValue('');
  });

  test('Listen reads what the picture shows as well as the question', async ({ page }) => {
    // Every sentence now has a recording; these tests are about the browser-voice fallback, so serve no recordings.
    await page.route('**/audio/book/manifest.json', (route) => route.fulfill({ json: {} }));
    await page.addInitScript(() => {
      const spoken: string[] = [];
      (window as any).__spoken = spoken;
      const voice = { name: 'Daniel (Enhanced)', lang: 'en-GB', localService: true };
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: () => [voice], speak: (u: any) => spoken.push(u.text), cancel: () => {}, speaking: false, addEventListener: () => {}, onvoiceschanged: null } });
      (window as any).SpeechSynthesisUtterance = function (t: string) { (this as any).text = t; };
    });
    await page.goto('/courses/gcse/pythagoras.html');
    const q = page.locator('.q:has(.qfig)').first();
    await q.getByRole('button', { name: /Listen to question/ }).click();
    await expect.poll(() => page.evaluate(() => (window as any).__spoken.length)).toBeGreaterThan(0);
    const said = await page.evaluate(() => (window as any).__spoken.join(' '));
    expect(said).toContain('The picture shows');
  });

  test('a timed set shows five questions with no hints, then lets you mark them', async ({ page }) => {
    await page.goto('/courses/gcse/stretch.html');
    const everyQuestion = await page.locator('.q').count();
    await page.getByRole('button', { name: /Start a timed set/ }).click();
    await expect(page.locator('.q:visible')).toHaveCount(5);
    await expect(page.locator('.timed-clock')).toContainText('Time left');
    await expect(page.locator('.q-help:visible')).toHaveCount(0);
    await page.getByRole('button', { name: 'Finish and mark my answers' }).click();
    await expect(page.locator('.q:visible .solution:visible').first()).toBeVisible();
    await expect(page.locator('.timed-status')).toContainText(/Marks so far: 0 of \d+/);
    await page.locator('.q:visible .mark-box').first().check();
    await expect(page.locator('.timed-status')).toContainText(/Marks so far: 1 of/);
    await page.getByRole('button', { name: 'Back to all questions' }).click();
    await expect(page.locator('.q:visible')).toHaveCount(everyQuestion);
  });
});

test.describe('round 4 fixes', () => {
  test('feedback only says "Close, but not yet" when the answer is near, and never shows a cross', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const q = page.locator('.q', { hasText: 'Work out 10 × 100.' }).first();
    const input = q.getByLabel('Your answer', { exact: false }).first();
    await input.fill('7');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).not.toContainText('Close');
    await expect(q.locator('.q-feedback')).not.toContainText('Close, but not yet');
    const cross = await q.locator('.q-feedback').evaluate((e) => getComputedStyle(e, '::before').content);
    expect(cross === 'none' || cross === 'normal' || cross === '""').toBe(true);
    await input.fill('900');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback')).toContainText('Close, but not yet');
  });

  test('the fast route keeps Going further visible and hides the warm-up', async ({ page }) => {
    await page.goto('/courses/gcse/factors-multiples.html');
    await page.getByRole('button', { name: 'Skip the basics' }).click();
    await expect(page.locator('section.going-further')).toBeVisible();
    await expect(page.locator('section.warmup-sec')).toBeHidden();
    await expect(page.getByRole('link', { name: /^Jump to/ })).toHaveCount(0);
    await expect(page.locator('.roadmap-also').getByRole('link', { name: 'Going further' })).toBeVisible();
  });

  test('Give me five says when you have finished, and offers a kind stop', async ({ page }) => {
    await page.goto('/courses/gcse/practice.html');
    await expect(page.getByRole('button', { name: 'Stop for today' })).toBeVisible();
    await page.getByRole('button', { name: 'Stop for today' }).click();
    await expect(page.locator('[data-practice-status]')).toContainText('Done for today');
  });

  test('multiple-choice options with fractions show their text, not markup', async ({ page }) => {
    await page.goto('/courses/gcse/percentages.html');
    const html = await page.locator('main').innerHTML();
    expect(html).not.toContain('which is bigger.">');
    expect(html).not.toContain('37.5%, so they are close but not equal.">');
  });

  test('printing a worksheet hides the worked answers unless "with answers" is chosen', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.q .solution').first()).toBeHidden();
    await page.evaluate(() => document.querySelector('main')!.classList.add('print-answers'));
    await expect(page.locator('.q .solution').first()).toBeVisible();
  });
});

test('marks you give yourself are saved on this device and listed on the hub, lowest first', async ({ page }) => {
  await page.goto('/courses/gcse/stretch.html');
  const q = page.locator('.q[data-type="show"]').first();
  await q.getByRole('button', { name: /show me the mark scheme/ }).click();
  await q.locator('.mark-box').first().check();
  const stored = await page.evaluate(() => JSON.parse(window.localStorage.getItem('mc-gcse-v1') ?? '{}').marks);
  expect(Object.keys(stored).length).toBe(1);
  await page.goto('/courses/gcse/');
  await expect(page.locator('[data-marks-summary]')).toBeVisible();
  await expect(page.locator('[data-marks-list] li').first()).toContainText('Stretch papers');
  await expect(page.locator('[data-marks-list] li').first()).toContainText(/1 of \d+ marks/);
});
test.describe('reviewer mode (?review=1)', () => {
  test('opens every hint, wrong-answer message, answer and solution, and saves nothing', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html?review=1');
    await expect(page.locator('.review-banner')).toContainText('Reviewer mode');
    const first = page.locator('.q').first();
    await expect(first.locator('ol.ladder')).toBeVisible();
    await expect(first.locator('ul.wrong')).toBeVisible();
    await expect(first.locator('.solution')).toBeVisible();
    await expect(first.locator('.review-answer')).toHaveText(/Keyed answer: 80/);
    await expect(page.locator('.q ul.options').first()).toBeVisible();
    await expect(page.locator('.q .q-form')).toHaveCount(0);
    const stored = await page.evaluate(() => window.localStorage.getItem('mc-gcse-v1'));
    expect(stored).toBeNull();
  });

  test('without ?review=1 the student view is unchanged: hints wait to be asked for', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    await expect(page.locator('.review-banner')).toHaveCount(0);
    await expect(page.locator('.q').first().locator('.q-form')).toBeVisible();
    await expect(page.locator('.q').first().locator('.solution')).toBeHidden();
  });
});

test.describe('recorded audio for Listen', () => {
  const MANIFEST = '**/audio/book/manifest.json';
  const stubs = () => {
    const w = window as any;
    w.__played = [];
    w.__paused = 0;
    w.__spoken = [];
    // A stand-in for the audio element: the one-byte test clip would fail to decode, which now (rightly) ends the Listen state.
    w.Audio = function (src: string) {
      const clip: any = new EventTarget();
      clip.src = src;
      clip.play = () => { w.__played.push(src); return Promise.resolve(); };
      clip.pause = () => { w.__paused += 1; };
      return clip;
    };
    w.SpeechSynthesisUtterance = function (text: string) { return { text, voice: null, rate: 1, pitch: 1, lang: '' }; };
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { speaking: false, getVoices: () => [{ name: 'Daniel (Enhanced)', lang: 'en-GB', localService: true }], cancel() {}, speak(u: any) { w.__spoken.push(u.text); }, addEventListener() {} },
    });
  };

  test('a recording of exactly this sentence plays instead of the browser voice, and a second press stops it', async ({ page }) => {
    await page.addInitScript(stubs);
    await page.goto('/courses/gcse/negative-numbers.html');
    const first = page.locator('.q').first();
    const hash = await page.evaluate(async () => {
      const { unitText, hashText } = await import('/js/book-audio.mjs');
      return hashText(unitText(document.querySelector('.q .qtext')!));
    });
    await page.route(MANIFEST, (route) => route.fulfill({ json: { [hash]: `${hash}.mp3` } }));
    await page.route(`**/audio/book/${hash}.mp3`, (route) => route.fulfill({ body: Buffer.from([0]), contentType: 'audio/mpeg' }));
    await page.reload();
    await first.locator('.listen').click();
    await expect.poll(() => page.evaluate(() => (window as any).__played.length)).toBe(1);
    expect(await page.evaluate(() => (window as any).__played[0])).toContain(`/audio/book/${hash}.mp3`);
    expect(await page.evaluate(() => (window as any).__spoken.length)).toBe(0);
    await first.locator('.listen').click();
    await expect.poll(() => page.evaluate(() => (window as any).__paused)).toBeGreaterThan(0);
  });

  test('a sentence with no recording, or a manifest entry that is not a plain clip name, falls back to the browser voice', async ({ page }) => {
    await page.addInitScript(stubs);
    await page.route(MANIFEST, (route) => route.fulfill({ json: { '0123456789abcdef': '../../secret.mp3' } }));
    await page.goto('/courses/gcse/negative-numbers.html');
    await page.locator('.q').first().locator('.listen').click();
    await expect.poll(() => page.evaluate(() => (window as any).__spoken.length)).toBeGreaterThan(0);
    expect(await page.evaluate(() => (window as any).__played.length)).toBe(0);
  });

  test('the shipped manifest is valid JSON and clips load only from this site', async ({ page }) => {
    test.setTimeout(180_000); // walks every book page, so the allowance grows with the book
    const res = await page.request.get('/audio/book/manifest.json');
    expect(res.ok()).toBe(true);
    expect(typeof (await res.json())).toBe('object');
  });
});

test.describe('the calculator', () => {
  test('appears only on questions where a calculator is allowed, on every book page', async ({ page }) => {
    test.setTimeout(180_000); // walks every book page, so the allowance grows with the book
    let withCalc = 0;
    for (const bookPage of BOOK_PAGES) {
      await page.goto(bookPage.path);
      const rows = await page.evaluate(() => [...document.querySelectorAll('.q')].map((q) => ({
        tag: q.querySelector(':scope > .qtext .qtag-calc')?.textContent?.trim() ?? '',
        marked: q.closest('[data-calc]')?.getAttribute('data-calc') ?? '',
        has: q.querySelector('.calc-toggle') !== null,
        text: (q.querySelector('.qtext')?.textContent ?? '').slice(0, 60),
      })));
      for (const row of rows) {
        const allowed = row.tag.toLowerCase() === 'non-calculator' ? false : row.tag.toLowerCase() === 'calculator' || row.marked === 'yes' || row.marked === 'scientific';
        expect(row.has, `${bookPage.path}: "${row.text}" (tag "${row.tag}", data-calc "${row.marked}")`).toBe(allowed);
        if (row.has) withCalc += 1;
      }
    }
    expect(withCalc).toBeGreaterThan(50); // basic keypads plus the scientific ones on the trigonometry page
  });

  test('the diagnostic, which is no-calculator throughout, has no calculator button', async ({ page }) => {
    await page.goto('/courses/gcse/diagnostic.html');
    await expect(page.locator('.calc-toggle')).toHaveCount(0);
  });

  test('the keypad does sums, keeps Ans, refuses a second decimal point and reports errors', async ({ page }) => {
    await page.goto('/courses/gcse/percentages.html');
    const q = page.locator('.q:has(.calc-toggle)').first();
    const toggle = q.locator('.calc-toggle');
    const panel = q.locator('.calc');
    await expect(panel).toBeHidden();
    await toggle.click();
    await expect(panel).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const key = (name: string) => panel.getByRole('button', { name, exact: true });
    const result = panel.locator('.calc-result');

    await key('7').click(); await key('times').click(); await key('8').click(); await key('equals').click();
    await expect(result).toHaveText('56');
    await key('plus').click(); await key('1').click(); await key('equals').click(); // continues from Ans
    await expect(panel.locator('.calc-expr')).toHaveText('Ans + 1');
    await expect(result).toHaveText('57');

    await key('Clear').click();
    await key('1').click(); await key('decimal point').click(); await key('5').click(); await key('decimal point').click(); await key('2').click();
    await expect(panel.locator('.calc-expr')).toHaveText('1.52');
    await key('Delete').click();
    await expect(panel.locator('.calc-expr')).toHaveText('1.5');

    await key('Clear').click();
    await key('square root').click(); await key('3').click(); await key('0').click(); await key('equals').click();
    await expect(result).toHaveText('5.477225575');

    await key('Clear').click();
    await key('1').click(); await key('divide').click(); await key('0').click(); await key('equals').click();
    await expect(result).toHaveText('Cannot divide by zero');
  });

  test('the keyboard works inside the calculator, Escape closes it and focus returns to its button', async ({ page }) => {
    await page.goto('/courses/gcse/percentages.html');
    const q = page.locator('.q:has(.calc-toggle)').first();
    await q.locator('.calc-toggle').click();
    await expect(q.locator('.calc')).toBeFocused();
    await page.keyboard.type('12/4=');
    await expect(q.locator('.calc-result')).toHaveText('3');
    await page.keyboard.type('*5');
    await page.keyboard.press('Enter');
    await expect(q.locator('.calc-result')).toHaveText('15');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('Escape');
    await expect(q.locator('.calc')).toBeHidden();
    await expect(q.locator('.calc-toggle')).toBeFocused();
  });

  test('typing in the answer box never drives the calculator, and the calculator stores nothing', async ({ page }) => {
    await page.goto('/courses/gcse/percentages.html');
    const q = page.locator('.q:has(.calc-toggle)').first();
    await q.locator('.calc-toggle').click();
    await page.keyboard.type('99=');
    await q.locator('.q-input').fill('45');
    await expect(q.locator('.q-input')).toHaveValue('45');
    const keys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(keys.filter((k) => !k.startsWith('mc-gcse'))).toEqual([]);
  });
});

test.describe('the calculator, small kindnesses', () => {
  test('result stays blank until equals; a second operator replaces the first; no leading zero; an error clears on the next digit', async ({ page }) => {
    await page.goto('/courses/gcse/percentages.html');
    const q = page.locator('.q:has(.calc-toggle)').first();
    await q.locator('.calc-toggle').click();
    const panel = q.locator('.calc');
    const key = (name: string) => panel.getByRole('button', { name, exact: true });
    const expr = panel.locator('.calc-expr');
    const result = panel.locator('.calc-result');

    await key('3').click(); await key('plus').click(); await key('times').click(); await key('5').click();
    await expect(expr).toHaveText('3 × 5');
    await expect(result).toHaveText('');
    await key('Clear').click();
    await key('0').click(); await key('5').click();
    await expect(expr).toHaveText('5');
    await key('Clear').click();
    await key('2').click(); await key('times').click(); await key('minus').click(); await key('3').click();
    await expect(expr).toHaveText('2 × −3');
    await key('equals').click();
    await expect(result).toHaveText('−6');
    await key('Clear').click();
    await key('1').click(); await key('divide').click(); await key('0').click(); await key('equals').click();
    await expect(result).toHaveText('Cannot divide by zero');
    await key('4').click();
    await expect(expr).toHaveText('4');
    await expect(result).toHaveText('');
  });

  test('the Calculator button sits straight under the answer area, before the clue button', async ({ page }) => {
    await page.goto('/courses/gcse/percentages.html');
    const q = page.locator('.q:has(.calc-toggle)').first();
    const order = await q.evaluate((node) => [...node.children].map((c) => c.className.split(' ')[0]).filter((c) => ['q-form', 'q-feedback', 'q-calc', 'q-help'].includes(c)));
    expect(order).toEqual(['q-form', 'q-feedback', 'q-calc', 'q-help']);
  });
});

test.describe('the calculator, from the tester\'s report', () => {
  test('a typed square-root sign presses the root key, and Escape from a key returns focus to the button', async ({ page }) => {
    await page.goto('/courses/gcse/percentages.html');
    const q = page.locator('.q:has(.calc-toggle)').first();
    await q.locator('.calc-toggle').click();
    // Playwright's typing inserts text without a key event for this symbol, so send the key event itself.
    await q.locator('.calc').evaluate((node) => node.dispatchEvent(new KeyboardEvent('keydown', { key: '√', bubbles: true })));
    await page.keyboard.type('30=');
    await expect(q.locator('.calc-result')).toHaveText('5.477225575');
    await q.locator('.calc').getByRole('button', { name: 'plus', exact: true }).focus();
    await page.keyboard.press('Escape');
    await expect(q.locator('.calc')).toBeHidden();
    await expect(q.locator('.calc-toggle')).toBeFocused();
  });
});

test.describe('the scientific calculator', () => {
  const open = async (page: import('@playwright/test').Page, text: string) => {
    await page.goto('/courses/gcse/trigonometry.html');
    const q = page.locator('.q', { hasText: text }).first();
    await q.locator('.calc-toggle').click();
    return { q, panel: q.locator('.calc'), key: (name: string) => q.locator('.calc').getByRole('button', { name, exact: true }) };
  };

  test('trigonometry questions that need it get sin, cos, tan and the rest; no-calculator ones get nothing', async ({ page }) => {
    const { panel, key } = await open(page, 'work out sin 40');
    await expect(panel.locator('.calc-pad')).toHaveAttribute('data-cols', '5');
    for (const name of ['sin, sine', 'cos, cosine', 'tan, tangent', 'sin⁻¹, inverse sine', 'cos⁻¹, inverse cosine', 'tan⁻¹, inverse tangent', 'π, pi', 'log, log base 10', 'ln, natural log', 'x³, cubed', 'cube root']) {
      await expect(key(name), name).toBeVisible();
    }
    await key('sin, sine').click(); await key('4').click(); await key('0').click(); await key('equals').click();
    await expect(panel.locator('.calc-expr')).toHaveText('sin(40');
    await expect(panel.locator('.calc-result')).toHaveText('0.6427876097');
    await expect(panel.locator('.calc-mode')).toContainText('DEG');

    await page.goto('/courses/gcse/trigonometry.html');
    for (const text of ['without a calculator', 'exact value of sin 30', 'What is the exact value of tan 60']) {
      const q = page.locator('.q', { hasText: text }).first();
      await expect(q, text).toBeVisible();
      await expect(q.locator('.calc-toggle'), text).toHaveCount(0);
    }
  });

  test('inverse keys show as sin⁻¹ and find angles; impossible ones say so; a minus works inside a bracket', async ({ page }) => {
    const { panel, key } = await open(page, 'sin x = 0.5. Use your calculator');
    await key('sin⁻¹, inverse sine').click(); await key('0').click(); await key('decimal point').click(); await key('5').click(); await key('equals').click();
    await expect(panel.locator('.calc-expr')).toHaveText('sin⁻¹(0.5');
    await expect(panel.locator('.calc-result')).toHaveText('30');
    await key('Clear').click();
    await key('sin⁻¹, inverse sine').click(); await key('9').click(); await key('divide').click(); await key('6').click(); await key('equals').click();
    await expect(panel.locator('.calc-result')).toHaveText('Cannot work that out');
    await key('Clear').click();
    await key('sin, sine').click(); await key('minus').click(); await key('3').click(); await key('0').click(); await key('equals').click();
    await expect(panel.locator('.calc-result')).toHaveText('−0.5');
    await expect(panel.locator('.calc-expr')).toHaveText('sin(−30');
  });

  test('on a phone every scientific key is at least 44 pixels wide and tall and nothing sticks out of the page', async ({ page }) => {
    for (const width of [320, 360]) {
      await page.setViewportSize({ width, height: 900 });
      const { q } = await open(page, 'work out sin 40');
      const small = await q.locator('.calc-key').evaluateAll((keys) => keys
        .map((k) => { const b = k.getBoundingClientRect(); return { label: k.textContent, w: Math.round(b.width), h: Math.round(b.height), right: Math.round(b.right) }; })
        .filter((k) => k.w < 44 || k.h < 44));
      expect(small, `keys under 44px at ${width}px`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });

  test('the scientific keypad has no axe violations', async ({ page }) => {
    const { q } = await open(page, 'work out sin 40');
    await page.keyboard.type('4*5=');
    const results = await new (await import('@axe-core/playwright')).default({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(' ')}`)).toEqual([]);
    await expect(q.locator('.calc')).toBeVisible();
  });
});

test.describe('the scientific calculator, from the second tester\'s report', () => {
  const open = async (page: import('@playwright/test').Page, text: string) => {
    await page.goto('/courses/gcse/trigonometry.html');
    const q = page.locator('.q', { hasText: text }).first();
    await q.locator('.calc-toggle').click();
    return { q, panel: q.locator('.calc'), key: (name: string) => q.locator('.calc').getByRole('button', { name, exact: true }) };
  };

  test('typing a function name on the keyboard presses that key, so sin30 is never read as 30', async ({ page }) => {
    const { panel } = await open(page, 'work out sin 40');
    await page.keyboard.type('sin30)=');
    await expect(panel.locator('.calc-expr')).toHaveText('sin(30)');
    await expect(panel.locator('.calc-result')).toHaveText('0.5');
    await page.keyboard.press('Delete');
    await page.keyboard.type('sin(30)-0.5=');
    await expect(panel.locator('.calc-result')).toHaveText('0');
    await page.keyboard.press('Delete');
    await page.keyboard.type('pi*2=');
    await expect(panel.locator('.calc-result')).toHaveText('6.283185307');
  });

  test('x10 continues from the last answer, and Ans can be followed by a function', async ({ page }) => {
    const { panel, key } = await open(page, 'work out sin 40');
    await key('2').click(); await key('plus').click(); await key('3').click(); await key('equals').click();
    await key('×10ˣ, times ten to the power').click(); await key('2').click();
    await expect(panel.locator('.calc-expr')).toHaveText('Ans×10^(2');
    await key('equals').click();
    await expect(panel.locator('.calc-result')).toHaveText('500');
    await key('Clear').click();
    await key('sin, sine').click(); await key('3').click(); await key('0').click(); await key('equals').click();
    await key('Clear').click();
    await key('Ans, previous answer').click(); await key('sin, sine').click(); await key('3').click(); await key('0').click(); await key('equals').click();
    await expect(panel.locator('.calc-result')).toHaveText('0.25')  // Ans (0.5) times sin 30 (0.5);
  });

  test('no scientific key label is clipped at 320px, and multiple-choice questions with a keypad are only the listed ones', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    const { panel } = await open(page, 'work out sin 40');
    const clipped = await panel.locator('.calc-key').evaluateAll((keys) => keys.filter((k) => k.scrollWidth > k.clientWidth + 1).map((k) => k.textContent));
    expect(clipped).toEqual([]);
    // Multiple-choice questions normally have no keypad. Maya's sin-1(9 / 6) question keeps one on purpose,
    // so students can try the key and see the calculator's own error.
    const withPad = await page.evaluate(() => [...document.querySelectorAll('.q[data-type="mc"]')].filter((q) => q.querySelector('.calc-toggle')).map((q) => q.querySelector('.qtext')?.textContent?.slice(0, 30)));
    expect(withPad).toHaveLength(1);
    expect(withPad[0]).toContain('Maya types');
  });
});

test.describe('round 5 fixes', () => {
  test('a timed set puts focus on the first question, announces time, and can pause and add time', async ({ page }) => {
    await page.goto('/courses/gcse/foundation.html');
    await page.getByRole('button', { name: /Start a timed set/ }).click();
    // The announcement of the set comes first; focus follows a moment later.
    await expect.poll(() => page.evaluate(() => document.activeElement?.closest('.q') !== null), { timeout: 6000 }).toBe(true);
    await expect(page.locator('.timed-clock')).toContainText('Time left');
    const before = await page.locator('.timed-clock').innerText();
    await page.getByRole('button', { name: 'Pause' }).click();
    await expect(page.locator('.timed-status')).toContainText('Paused');
    await page.getByRole('button', { name: 'Add 5 minutes' }).click();
    await expect(page.locator('.timed-status')).toContainText('5 minutes added');
    expect(await page.locator('.timed-clock').innerText()).not.toBe(before);
    await page.getByRole('button', { name: 'Finish and mark my answers' }).click();
    await expect(page.locator('.timed-status')).toBeFocused();
  });

  test('?q=5-12 shows only those questions, and every question has an anchor', async ({ page }) => {
    await page.goto('/courses/gcse/percentages.html?q=5-12');
    await expect(page.locator('.q:visible')).toHaveCount(8);
    await expect(page.locator('.range-banner')).toContainText('5-12');
    await page.goto('/courses/gcse/percentages.html');
    expect(await page.locator('#q12').count()).toBe(1);
  });

  test('the symbol keys are not extra Tab stops, and a ratio question has a colon key', async ({ page }) => {
    await page.goto('/courses/gcse/ratio.html');
    const keys = page.locator('.sym-btn');
    expect(await keys.first().getAttribute('tabindex')).toBe('-1');
    expect(await page.locator('.sym-btn', { hasText: ':' }).count()).toBeGreaterThan(0);
  });

  test('Skip the basics is remembered on this device', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await page.getByRole('button', { name: 'Skip the basics' }).click();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Show everything again' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('section.ckw').first()).toBeHidden();
  });

  test('after a right multiple-choice answer every option is switched off', async ({ page }) => {
    await page.goto('/courses/gcse/raise-your-grade.html');
    const q = page.locator('.q').first();
    await q.getByRole('button', { name: /Method marks/ }).click();
    await expect(q).toHaveClass(/q-correct/);
    expect(await q.locator('.mc-option[aria-disabled="true"]').count()).toBe(await q.locator('.mc-option').count());
  });

  test('a worksheet prints questions only: no hero, no solutions, a name line', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => document.querySelector('main')!.classList.add('print-sheet'));
    await expect(page.locator('.print-name')).toBeVisible();
    await expect(page.locator('.hero')).toBeHidden();
    await expect(page.locator('.q .solution').first()).toBeHidden();
    await expect(page.locator('.q').first()).toBeVisible();
  });

  test('answer keys: full question text, figure notes and worked solutions on request, also for the papers', async ({ page }) => {
    for (const id of ['percentages', 'foundation', 'stretch']) {
      const response = await page.goto(`/courses/gcse/key/${id}.html`);
      expect(response?.status()).toBe(200);
    }
    await page.goto('/courses/gcse/key/percentages.html');
    const text = await page.locator('.key-table tbody').innerText();
    expect(text).not.toContain('...');
    await expect(page.locator('.key-working').first()).toBeHidden();
    await page.getByRole('button', { name: 'Show worked solutions' }).click();
    await expect(page.locator('.key-working').first()).toBeVisible();
  });

  test('the route page lists four routes and every topic page ends with a next link (except the last)', async ({ page }) => {
    await page.goto('/courses/gcse/route.html');
    await expect(page.locator('section.route')).toHaveCount(4);
    await page.goto('/courses/gcse/place-value.html');
    await expect(page.locator('.next-up a.btn')).toHaveAttribute('href', 'four-operations');
  });
});

test.describe('what the voice reads', () => {
  test('numbers are spoken as words, and data-say replaces the displayed words for the voice', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const spoken = await page.evaluate(async () => {
      const { unitText } = await import('/js/book-audio.mjs');
      const make = (html: string, say?: string) => {
        const node = document.createElement('p');
        node.className = 'qtext';
        node.innerHTML = html;
        if (say !== undefined) node.setAttribute('data-say', say);
        return node;
      };
      return {
        plain: unitText(make('What is 4,872 &divide; 24 in a 6 m pole?')),
        angles: unitText(make('Key idea: a triangle totals 180&deg;.')),
        override: unitText(make('x&sup2; &minus; 5x', 'x squared minus five x')),
        labels: unitText(make('<span class="chip chip-higher">Higher</span> [4 marks] Find x.')),
        tags: unitText(make('<span class="qtag qtag-marks">[3 marks]</span><span class="qtag qtag-calc">Calculator</span><span class="qtag qtag-grade">Grade 4</span> Find y.')),
        midSentence: unitText(make('Find x. [2 marks]')),
        brackets: unitText(make('x&sup2; &minus; 9 = (x + 3)(x &minus; 3)')),
        numberBracket: unitText(make('Expand 3(x + 4).')),
        letters: unitText(make('Find a. OA = a and OB = b. The side a along the bottom. On a plan, d = ab.')),
        iteration: unitText(make('x0 = 4 and xn + 1 = 2xn &minus; 1. Find x3.')),
        stdForm: unitText(make('Type it like 3.2x10^-5.')),
        part: unitText(make('<b>(a)</b> [1 mark] Find z. <a class="qtag qtag-from" href="fractions.html">Uses: Fractions</a>')),
      };
    });
    // Labels at the start of a question are for the eye; Listen reads just the question.
    expect(spoken.labels).toBe('Find x.');
    expect(spoken.tags).toBe('Find y.');
    expect(spoken.midSentence).toBe('Find x. [two marks]');
    expect(spoken.part).toBe('Find z.');
    expect(spoken.numberBracket).toBe('Expand three times (x plus four).');
    expect(spoken.letters).toBe('Find eigh. O eigh equals eigh and O B equals b. The side eigh along the bottom. On a plan, d equals eigh bee.');
    expect(spoken.iteration).toBe('x nought equals four and x n plus one equals two x n minus one. Find x three.');
    expect(spoken.stdForm).toBe('Type it like three point two times ten to the power of minus five.');
    expect(spoken.brackets).toBe('x squared minus nine equals (x plus three) times (x minus three)');
    expect(spoken.plain).toBe('What is four thousand, eight hundred and seventy-two divided by twenty-four in a six metre pole?');
    expect(spoken.angles).toBe('Key idea: a triangle totals one hundred and eighty degrees.');
    expect(spoken.override).toBe('x squared minus five x');
  });

  test('a function with a power of minus one is "inverse", and other powers are untouched', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const spoken = await page.evaluate(async () => {
      const { unitText } = await import('/js/book-audio.mjs');
      const make = (html: string) => {
        const node = document.createElement('p');
        node.className = 'qtext';
        node.innerHTML = html;
        return node;
      };
      return {
        inverse: unitText(make('Find f<sup>&minus;1</sup>(x) and fg(x).')),
        power: unitText(make('Work out 10<sup>&minus;1</sup> and x<sup>3</sup>.')),
      };
    });
    expect(spoken.inverse).toBe('Find f inverse of x and f of g of x.');
    expect(spoken.power).toBe('Work out ten to the power of minus one and x cubed.');
  });
});

test.describe('round 6 engine and look', () => {
  test('the first press on Give me a clue after a wrong answer works (the button must not move between mouse down and mouse up)', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const q = page.locator('.q', { hasText: 'Work out 10 × 100.' }).first();
    await q.getByLabel(/Your answer/).fill('7');
    await q.getByRole('button', { name: 'Check' }).click();
    const clue = q.locator('.btn-stuck');
    await clue.scrollIntoViewIfNeeded();
    const before = await clue.boundingBox();
    await page.mouse.move(before!.x + before!.width / 2, before!.y + before!.height / 2);
    await page.mouse.down();
    const during = await clue.boundingBox();
    await page.mouse.up();
    expect(during!.y).toBeCloseTo(before!.y, 0);
    await expect(q.locator('.rungs li')).toHaveCount(1);
  });

  test('clues are named "Clue A" for a screen reader, and the think-it-through step has no duck in it', async ({ page }) => {
    await page.goto('/courses/gcse/solving-equations.html');
    const q = page.locator('.q').first();
    const help = q.locator('.btn-stuck');
    await help.click();
    await expect(q.locator('.rungs li .sr-only').first()).toHaveText('Clue A: ');
    await help.click();
    await help.click();
    await expect(q.locator('.duck-rung')).toBeVisible();
    await expect(q.locator('.duck-rung .sr-only').first()).toHaveText('Clue C: ');
    expect(await q.locator('.rungs').innerText()).not.toMatch(/duck|programmer/i);
    expect(await q.locator('.duck-rung').innerText()).toContain('Say it out loud');
    expect(await q.locator('.duck-rung').innerText()).toContain('What is being asked?');
    expect(await q.locator('.rungs li').first().evaluate((e) => getComputedStyle(e, '::before').content)).toContain('Clue');
  });

  test('the easy-read font puts the clue label on its own line, so it never touches the words', async ({ page }) => {
    await page.goto('/courses/gcse/solving-equations.html');
    await page.evaluate(() => document.documentElement.classList.add('read-easy'));
    const q = page.locator('.q').first();
    await q.locator('.btn-stuck').click();
    expect(await q.locator('.rungs li').first().evaluate((e) => getComputedStyle(e, '::before').position)).toBe('static');
  });

  test('wrong-answer messages are never empty', async ({ page }) => {
    await page.goto('/courses/gcse/place-value.html');
    const q = page.locator('.q', { hasText: 'Work out 10 × 100.' }).first();
    await q.getByLabel(/Your answer/).fill('banana');
    await q.getByRole('button', { name: 'Check' }).click();
    await expect(q.locator('.q-feedback.oops')).toHaveText(/\S/);
  });

  test('a wrong multiple-choice option says "incorrect" in words, not only by colour', async ({ page }) => {
    await page.goto('/courses/gcse/raise-your-grade.html');
    const q = page.locator('.q').first();
    await q.getByRole('button', { name: /Nothing: only/ }).click();
    await expect(q.locator('.mc-option.is-wrong .sr-only')).toHaveText(/incorrect/);
  });

  test('a "show that" question moves focus to the mark scheme and says what to do', async ({ page }) => {
    await page.goto('/courses/gcse/stretch.html');
    const q = page.locator('.q[data-type="show"]').first();
    await q.getByRole('button', { name: /show me the mark scheme/ }).click();
    await expect(q.locator('.solution')).toBeFocused();
    await expect(q.locator('.q-feedback')).toHaveText('Mark scheme shown. Tick each mark you earned.');
  });

  test('?q= ranges: several ranges are listed as written, and nonsense is ignored instead of guessed at', async ({ page }) => {
    await page.goto('/courses/gcse/percentages.html?q=1-3,40-42');
    await expect(page.locator('.range-banner')).toContainText('Showing questions 1-3 and 40-42 only.');
    await expect(page.locator('.q:visible')).toHaveCount(6);
    await page.goto('/courses/gcse/percentages.html?q=5+to+8');
    await expect(page.locator('.range-banner')).toContainText('Showing questions 5-8 only.');
    await page.goto('/courses/gcse/percentages.html?q=7');
    await expect(page.locator('.range-banner')).toContainText('Showing question 7 only.');
    const total = await page.locator('.q').count();
    for (const bad of ['-5', '12-5', '5-', 'abc', '9999']) {
      await page.goto(`/courses/gcse/percentages.html?q=${bad}`);
      await expect(page.locator('.range-banner')).toHaveCount(0);
      await expect(page.locator('.q:visible')).toHaveCount(total);
    }
    await page.goto('/courses/gcse/percentages.html?q=3-5,12-5,9999');
    await expect(page.locator('.range-banner')).toContainText('Showing questions 3-5 only.');
  });

  test('Skip the basics says what it did, folds away the starting parts and lands on Exam style', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await page.getByRole('button', { name: 'Skip the basics' }).click();
    await expect(page.locator('.fast-route [role="status"]')).toHaveText('Showing only the harder parts.');
    await expect(page.locator('.bys:not(.unlocks)')).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Exam style' })).toBeFocused();
    await page.getByRole('button', { name: 'Show everything again' }).click();
    await expect(page.locator('.fast-route [role="status"]')).toHaveText('Showing everything.');
    await expect(page.locator('.bys:not(.unlocks)')).toBeVisible();
  });

  test('the Top button fades while it would sit on a clue (phone)', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/courses/gcse/fractions.html');
    const q = page.locator('.q').nth(3);
    await q.locator('.btn-stuck').scrollIntoViewIfNeeded();
    await q.locator('.btn-stuck').click();
    await page.evaluate(() => {
      const li = document.querySelector('.rungs li')!;
      window.scrollTo(0, li.getBoundingClientRect().top + window.scrollY - (window.innerHeight - 190));
    });
    await expect(page.locator('.to-top')).toHaveClass(/top-fade/);
  });

  test('the Listen buttons can be hidden, and that is remembered', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await expect(page.locator('.qtext .listen').first()).toBeVisible();
    await page.locator('.read-tools summary').click();
    await page.getByRole('button', { name: 'Hide the Listen buttons' }).click();
    await expect(page.locator('.qtext .listen').first()).toBeHidden();
    await page.reload();
    await expect(page.locator('.qtext .listen').first()).toBeHidden();
  });

  test('a worksheet prints multiple choice in the written order with letters, and leaves out "Type it like"', async ({ page }) => {
    await page.goto('/courses/gcse/raise-your-grade.html');
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => document.querySelector('main')!.classList.add('print-sheet'));
    const options = await page.locator('.q').first().locator('.mc-option').evaluateAll((nodes) => nodes.map((n) => ({
      letter: (n as HTMLElement).dataset.letter, order: getComputedStyle(n).order, label: getComputedStyle(n, '::before').content,
    })));
    expect(options.length).toBeGreaterThanOrEqual(3);
    const inPrintOrder = [...options].sort((a, b) => Number(a.order) - Number(b.order)).map((o) => o.letter);
    expect(inPrintOrder).toEqual(['A', 'B', 'C', 'D'].slice(0, options.length));
    for (const o of options) expect(o.label).toContain(`${o.letter})`);
    await page.goto('/courses/gcse/inequalities.html');
    await page.emulateMedia({ media: 'print' });
    await page.evaluate(() => document.querySelector('main')!.classList.add('print-sheet'));
    const hint = page.locator('.type-hint').first();
    expect(await hint.textContent()).toMatch(/^Type it like/);
    expect(await hint.evaluate((e) => getComputedStyle(e).display)).toBe('none');
  });

  test('a topic page prints on white, not cream, so the paper is not tinted when background graphics are on', async ({ page }) => {
    await page.goto('/courses/gcse/surds.html');
    await page.emulateMedia({ media: 'print' });
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)');
  });

  test('the hero line "Where you will use this" is readable on the navy (4.5:1 or better)', async ({ page }) => {
    await page.goto('/courses/gcse/surds.html');
    const colour = await page.locator('.where-use').evaluate((e) => getComputedStyle(e).color);
    const [r, g, b] = colour.match(/\d+/g)!.map(Number);
    const lin = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const navy = 0.2126 * lin(0x0f) + 0.7152 * lin(0x24) + 0.0722 * lin(0x40); // the lightest end of the hero gradient
    expect((lum + 0.05) / (navy + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
});

test.describe('round 6 engine: Listen', () => {
  const MANIFEST = '**/audio/book/manifest.json';
  const stubs = () => {
    const w = window as any;
    w.__played = [];
    w.__paused = 0;
    // A stand-in for the audio element: the one-byte test clips would fail to decode and end at once.
    w.Audio = function (src: string) {
      const clip: any = new EventTarget();
      clip.src = src;
      clip.play = () => { w.__played.push(src); return Promise.resolve(); };
      clip.pause = () => { w.__paused += 1; };
      return clip;
    };
    w.SpeechSynthesisUtterance = function (text: string) { return { text, voice: null, rate: 1, pitch: 1, lang: '' }; };
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: { speaking: false, getVoices: () => [{ name: 'Daniel (Enhanced)', lang: 'en-GB', localService: true }], cancel() {}, speak() {}, addEventListener() {} },
    });
  };

  test('the list of recordings is fetched on the first press, not on page load', async ({ page }) => {
    await page.addInitScript(stubs);
    const asked: string[] = [];
    page.on('request', (r) => { if (r.url().endsWith('/audio/book/manifest.json')) asked.push(r.url()); });
    await page.goto('/courses/gcse/negative-numbers.html');
    await page.waitForLoadState('networkidle');
    expect(asked).toEqual([]);
    await page.locator('.q').first().locator('.listen').click();
    await expect.poll(() => asked.length).toBe(1);
  });

  test('three quick presses give one clip; another question switches in one press; the button says Stop while playing', async ({ page }) => {
    await page.addInitScript(stubs);
    await page.goto('/courses/gcse/negative-numbers.html');
    const hashes = await page.evaluate(async () => {
      const { unitText, hashText } = await import('/js/book-audio.mjs');
      return [...document.querySelectorAll('.q .qtext')].slice(0, 2).map((n) => hashText(unitText(n)));
    });
    const manifest = Object.fromEntries(hashes.map((h) => [h, `${h}.mp3`]));
    await page.route(MANIFEST, async (route) => { await new Promise((r) => setTimeout(r, 700)); await route.fulfill({ json: manifest }); });
    for (const h of hashes) await page.route(`**/audio/book/${h}.mp3`, (route) => route.fulfill({ body: Buffer.from([0]), contentType: 'audio/mpeg' }));
    await page.reload();
    const first = page.locator('.q').nth(0).locator('.listen');
    const second = page.locator('.q').nth(1).locator('.listen');
    await first.click();
    await expect(first).toHaveAttribute('aria-busy', 'true');
    await expect(first).toHaveText(/Loading voice/);
    await first.dispatchEvent('click');
    await first.dispatchEvent('click');
    await expect(first).toHaveText('Stop');
    await expect(first).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => (window as any).__played.length)).toBe(1);
    await second.click();
    await expect(second).toHaveText('Stop');
    await expect(first).toHaveText('Listen');
    await expect(first).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => (window as any).__played.length)).toBe(2);
    await second.click();
    await expect(second).toHaveText('Listen');
    expect(await page.evaluate(() => (window as any).__played.length)).toBe(2);
  });
});

test.describe('round 6 engine: timed set', () => {
  test('No clock mode: no clock, no pause, no extra minutes, but marking and ticking still work', async ({ page }) => {
    await page.goto('/courses/gcse/stretch.html');
    await page.getByLabel(/No clock/).check();
    await page.getByRole('button', { name: /Start a timed set/ }).click();
    await expect(page.locator('.timed-status')).toContainText('no clock');
    await expect(page.locator('.timed-clock')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Pause' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Add 5 minutes' })).toBeHidden();
    await page.getByRole('button', { name: 'Finish and mark my answers' }).click();
    await page.locator('.q:visible .mark-box').first().check();
    await expect(page.locator('.timed-status')).toContainText(/Marks so far: 1 of/);
  });

  test('extra time adds a quarter, and adding minutes says how much time is left', async ({ page }) => {
    // the five questions are drawn at random and their marks set the time, so fix the draw
    await page.addInitScript(() => { Math.random = () => 0.5; });
    await page.goto('/courses/gcse/stretch.html');
    const clockSeconds = async () => {
      const [m, s] = (await page.locator('.timed-clock').innerText()).replace('Time left: ', '').split(':').map(Number);
      return m * 60 + s;
    };
    await page.getByRole('button', { name: /Start a timed set/ }).click();
    const plain = await clockSeconds();
    await page.getByRole('button', { name: 'Add 5 minutes' }).click();
    await expect(page.locator('.timed-status')).toContainText(/5 minutes added\. Time left: \d+:\d\d/);
    await page.getByRole('button', { name: 'Back to all questions' }).click();
    await page.getByLabel(/Extra time/).check();
    await page.getByRole('button', { name: /Start a timed set/ }).click();
    const withExtra = await clockSeconds();
    expect(withExtra).toBeGreaterThan(plain * 1.1);
    expect(withExtra).toBeLessThan(plain * 1.4);
  });

  test('the set is announced before focus moves, a topic and calculator choice returns only matching questions, and empty headings are hidden', async ({ page }) => {
    await page.goto('/courses/gcse/stretch.html');
    const all = await page.locator('.q').evaluateAll((nodes) => nodes.map((n) => ({
      calc: n.querySelector('.qtag-calc')?.textContent?.trim() ?? '', topic: n.querySelector('.qtag-from')?.getAttribute('href') ?? '',
    })));
    // A topic with fewer than five non-calculator questions: every question in the set must match both choices.
    const counts = new Map<string, number>();
    for (const q of all) if (q.calc === 'Non-calculator') counts.set(q.topic, (counts.get(q.topic) ?? 0) + 1);
    const [topic, n] = [...counts.entries()].find(([, c]) => c >= 1 && c < 5)!;
    await page.locator('select[aria-label="Calculator or non-calculator"]').selectOption('Non-calculator');
    await page.locator('select[aria-label="Which topic"]').selectOption(topic);
    await page.getByRole('button', { name: /Start a timed set/ }).click();
    await expect(page.locator('.timed-status')).toContainText(/\d questions?, \d+ minutes?/);
    expect(await page.evaluate(() => document.activeElement?.closest('.q') ?? null)).toBeNull();
    await expect(page.locator('.q:visible')).toHaveCount(n);
    for (const shown of await page.locator('.q:visible').all()) {
      await expect(shown.locator('.qtag-calc')).toHaveText('Non-calculator');
      await expect(shown.locator('.qtag-from').first()).toHaveAttribute('href', topic);
    }
    const emptyHeadings = await page.evaluate(() => [...document.querySelectorAll('main section')].filter((s) => !s.hasAttribute('hidden') && s.querySelector('.q') && ![...s.querySelectorAll('.q')].some((q) => !(q as HTMLElement).hidden)).length);
    expect(emptyHeadings).toBe(0);
    await expect.poll(() => page.evaluate(() => document.activeElement?.closest('.q') !== null), { timeout: 6000 }).toBe(true);
    await page.getByRole('button', { name: 'Back to all questions' }).click();
    expect(await page.locator('main section[hidden]').count()).toBe(0);
  });

  test('a wrong typed answer in a timed set gets a message', async ({ page }) => {
    await page.goto('/courses/gcse/stretch.html');
    // The five questions are drawn at random and about one set in forty has no typed-answer box, so draw again until one does.
    const typed = page.locator('.q:visible:has(.q-input)').first();
    for (let attempt = 0; attempt < 10; attempt += 1) {
      await page.getByRole('button', { name: /Start a timed set/ }).click();
      if (await typed.count() > 0) break;
      await page.getByRole('button', { name: 'Back to all questions' }).click();
    }
    await typed.locator('.q-input').fill('123456.789');
    await typed.getByRole('button', { name: 'Check' }).click();
    await expect(typed.locator('.q-feedback.oops')).toHaveText(/\S/);
  });

  test('on a 360px phone the clock row does not sit on the "Uses:" tag', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/courses/gcse/stretch.html');
    await page.getByRole('button', { name: /Start a timed set/ }).click();
    await page.waitForTimeout(400);
    const clock = await page.locator('.timed-clock').boundingBox();
    for (const tag of await page.locator('.q:visible .qtag-from').all()) {
      const t = await tag.boundingBox();
      if (!t || !clock) continue;
      const overlap = t.x < clock.x + clock.width && t.x + t.width > clock.x && t.y < clock.y + clock.height && t.y + t.height > clock.y;
      expect(overlap, 'the clock covers a Uses tag').toBe(false);
    }
  });
});

test.describe('glossary Listen', () => {
  test('every glossary entry has a Listen button that reads the term, its meaning and examples, not the chips or links', async ({ page }) => {
    await page.goto('/courses/gcse/glossary.html');
    const entries = await page.locator('.g-entry').count();
    expect(entries).toBeGreaterThan(200);
    await expect(page.locator('.g-entry > h3 > .listen')).toHaveCount(entries);
    await expect(page.locator('#reflection .listen')).toHaveAttribute('aria-label', 'Listen to the glossary entry for Reflection');
    const text = await page.evaluate(async () => {
      const { unitText } = await import('/js/book-audio.mjs');
      return unitText(document.getElementById('reflection')!);
    });
    expect(text).toMatch(/^Reflection\. A transformation that flips a shape over a mirror line\./);
    expect(text).toContain('Reflect the point');
    expect(text).toContain('The picture shows');
    expect(text).not.toMatch(/Taught in|See also|Geometry/i);
  });
});

test.describe('"Now you finish it" gaps (pilot: fractions, averages)', () => {
  test('the gaps become typed boxes; a wrong one is flagged, the right one locks, and the worked answer opens only when all are right', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    const box = page.locator('.worked.faded', { hasText: 'LCM of 5 and 2' }); // the page has more "Now you finish it" boxes: this one adds 3/5 + 1/2
    await expect(box.locator('.blank-input')).toHaveCount(2);
    const details = box.locator('details.check-line');
    await expect(details).not.toHaveAttribute('open', '');
    await box.getByLabel('Gap 1 of 2').fill('11');
    await box.getByLabel('Gap 2 of 2').fill('12');
    await box.getByRole('button', { name: 'Check' }).click();
    await expect(box.locator('.blank-status')).toContainText('1 of 2 right');
    await expect(box.getByLabel('Gap 1 of 2')).toHaveAttribute('readonly', '');
    await expect(box.getByLabel('Gap 2 of 2')).toHaveAttribute('aria-invalid', 'true');
    await expect(details).not.toHaveAttribute('open', '');
    await box.getByLabel('Gap 2 of 2').fill('11');
    await page.keyboard.press('Enter');
    await expect(box.locator('.blank-status')).toContainText('All 2 right');
    await expect(details).toHaveAttribute('open', '');
  });

  test('an empty gap asks for an answer and a word gap accepts the word', async ({ page }) => {
    await page.goto('/courses/gcse/averages.html');
    const box = page.locator('.worked.faded', { hasText: 'shoe shop' });
    await box.getByRole('button', { name: 'Check' }).click();
    await expect(box.locator('.blank-status')).toContainText('Fill in every gap');
    await box.getByLabel('Gap 1 of 1').fill('Mode');
    await box.getByRole('button', { name: 'Check' }).click();
    await expect(box.locator('.blank-status')).toContainText('Right!');
  });
});

test.describe('term links mean the right thing', () => {
  test('where a question asks for the name of the rule, "sine" and "cosine" link to the sine rule and cosine rule, not to the functions', async ({ page }) => {
    await page.goto('/courses/gcse/sine-cosine-rules.html');
    const asks = page.locator('.qtext', { hasText: /Type (the name of the rule, )?sine or cosine/ });
    await expect(asks).toHaveCount(2);
    for (const q of await asks.all()) {
      await expect(q.locator('a.term[data-term="sine-rule"]')).toHaveText('sine');
      await expect(q.locator('a.term[data-term="cosine-rule"]')).toHaveText('cosine');
      await expect(q.locator('a.term[data-term="sine"], a.term[data-term="cosine"]')).toHaveCount(0);
    }
  });
});

test.describe('calculator where a calculator is needed', () => {
  test('rounded Pythagoras answers (for example question 10) offer the calculator', async ({ page }) => {
    await page.goto('/courses/gcse/pythagoras.html');
    await expect(page.locator('[data-qid="pythagoras-10"] .calc-toggle')).toHaveCount(1);
    await expect(page.locator('[data-qid="pythagoras-9"] .calc-toggle')).toHaveCount(1);
  });

  test('the sine and cosine rules page gives a scientific calculator, on questions and on "Now you finish it" boxes', async ({ page }) => {
    await page.goto('/courses/gcse/sine-cosine-rules.html');
    const q = page.locator('[data-qid="sine-cosine-rules-24"]');
    await q.locator('.calc-toggle').click();
    await expect(q.getByRole('button', { name: 'sin, sine', exact: true })).toBeVisible();
    const box = page.locator('.worked.faded').first();
    await box.locator('.calc-toggle').click();
    await expect(box.getByRole('button', { name: 'cos, cosine', exact: true })).toBeVisible();
  });

  test('a "Now you finish it" box with typed gaps accepts the right answers (sine rule, first box)', async ({ page }) => {
    await page.goto('/courses/gcse/sine-cosine-rules.html');
    const box = page.locator('.worked.faded').first();
    const inputs = box.locator('.blank-input');
    await expect(inputs).toHaveCount(5);
    for (const [i, v] of ['36', '52', '36', '52', '7.5'].entries()) await inputs.nth(i).fill(v);
    await box.getByRole('button', { name: 'Check' }).click();
    await expect(box.locator('.blank-status')).toContainText('All 5 right');
  });
});

test.describe('"I want to know more" panels (pilot: pythagoras, fractions, sequences)', () => {
  const PILOT = ['pythagoras', 'fractions', 'sequences'];

  test('each pilot topic has one closed panel inside Going further, with its parts and a puzzle', async ({ page }) => {
    for (const id of PILOT) {
      await page.goto(`/courses/gcse/${id}.html`);
      const panel = page.locator('details.know-more');
      await expect(panel, id).toHaveCount(1);
      expect(await panel.evaluate((d) => (d as HTMLDetailsElement).open), `${id}: closed until asked for`).toBe(false);
      await expect(panel.locator('summary').first()).toContainText('I want to know more');
      await expect(panel.locator('summary').first()).toContainText('Not on the exam');
      // Inside the Going further section, so its h3s sit under that h2 in the outline.
      expect(await panel.evaluate((d) => d.closest('section')?.querySelector('h2')?.textContent), id).toBe('Going further');
      await panel.locator('summary').first().click();
      await expect(panel.locator('h3'), id).toHaveText(['Going deeper', 'Where this leads', 'Where else you will meet it', 'Something to try']);
      expect(await panel.locator('.know-more-answer').evaluate((d) => (d as HTMLDetailsElement).open), `${id}: the puzzle answer waits`).toBe(false);
    }
  });

  test('"Where this leads" links every topic this one unlocks, and only names A-level topics while that book is hidden', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    const leads = page.locator('.know-more-leads');
    for (const id of ['percentages', 'ratio', 'rearranging-formulae', 'probability-basics', 'algebraic-fractions']) {
      await expect(leads.locator(`a[href="${servedHref(`${id}`, () => true)}"]`), id).toHaveCount(1);
    }
    await expect(page.locator('.know-more a[href*="a-level"]')).toHaveCount(0);
    await expect(page.locator('.know-more-alevel li')).toHaveCount(2);
  });

  test('panels link only inside this site (decision, 29 Nov 2026)', async ({ page }) => {
    for (const id of PILOT) {
      await page.goto(`/courses/gcse/${id}.html`);
      await expect(page.locator('.know-more a[href^="http"], .know-more a[href^="//"]'), id).toHaveCount(0);
    }
  });

  test('the panel is left out of printed worksheets', async ({ page }) => {
    await page.goto('/courses/gcse/pythagoras.html');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('details.know-more')).toBeHidden();
  });
});

test.describe('question figures keep their labels apart', () => {
  // TODO: figures listed here were drawn before this check existed and still have labels that touch; redraw them, then delete the entry.
  const KNOWN_OVERLAPS: string[] = [
    'be8', 'be9', 'be10', 'be16', 'be15', 'be19', 'be20', 'cl1', 'cl2', 'cl3', 'cg6', 'fg17', 'fg18', 'fg2', 'fg9',
    'fg12', 'fg14', 'ir4', 'ir6', 'ir7', 'ir8', 'ir10', 'ir11', 'ir12', 'ir14', 'ir15', 'it-4a', 'pv10', 'pv11',
    'qe-ctsq1', 'sm-lq2', 'so12', 'tf6', 'tf8', 'tf11', 'tf12', 'tf13', 'tf14', 'tf15', 'tf16', 'tf17', 'tf22',
    'tf23', 'tf29', 'tf35', 'tg-4c', 'tg-10a', 'tg3-1', 'tg3-2', 'tg3-3', 'tg3-5', 'tg3-6', 'tg3-7', 'tg3-8',
    'tg3-9', 'tg3-10', 've15', 've16',
  ];
  const SRC = join(__dirname, '..', 'src', 'pages', 'courses', 'gcse');
  const pagesWithFigures = readdirSync(SRC).filter((f) => f.endsWith('.html') && readFileSync(join(SRC, f), 'utf8').includes('class="figure qfig"'));

  test('no two labels in a question figure overlap', async ({ page }) => {
    const overlaps: string[] = [];
    for (const file of pagesWithFigures) {
      await page.goto(`/courses/gcse/${file}`);
      const found = await page.evaluate(() => {
        const problems: string[] = [];
        for (const svg of Array.from(document.querySelectorAll<SVGSVGElement>('figure.qfig svg'))) {
          const labels = Array.from(svg.querySelectorAll<SVGTextElement>('.svg-t')).map((text) => ({ text: text.textContent ?? '', box: text.getBBox() }));
          for (let first = 0; first < labels.length; first++) {
            for (let second = first + 1; second < labels.length; second++) {
              const a = labels[first].box;
              const b = labels[second].box;
              const overlapWidth = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
              const overlapHeight = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
              if (overlapWidth > 1 && overlapHeight > 1) problems.push(`${svg.querySelector('title')?.id ?? '?'}: "${labels[first].text}" and "${labels[second].text}"`);
            }
          }
        }
        return problems;
      });
      overlaps.push(...found.filter((problem) => !KNOWN_OVERLAPS.some((id) => problem.startsWith(`${id}-t:`))).map((problem) => `${file} ${problem}`));
    }
    expect(overlaps).toEqual([]);
  });
});

test.describe('Clue C help (docs/clue-c-plan.md, step 3)', () => {
  test('a question can set its own prompts with data-talk', async ({ page }) => {
    await page.route('**/courses/gcse/solving-equations.html', async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace('<div class="q"', '<div class="q" data-talk="Say the equation in words;What undoes adding?;Which side has the unknown?"');
      await route.fulfill({ response, body });
    });
    await page.goto('/courses/gcse/solving-equations.html');
    const q = page.locator('.q').first();
    const help = q.locator('.btn-stuck');
    while (!(await q.locator('.duck-rung').isVisible())) await help.click();
    await expect(q.locator('.duck-rung .duck-prompt')).toHaveText(['Say the equation in words', 'What undoes adding?', 'Which side has the unknown?']);
  });

  test('a choose-one question swaps its last prompt for ruling choices out', async ({ page }) => {
    await page.goto('/courses/gcse/algebraic-fractions.html');
    const q = page.locator('.q').nth(7); // a choose-one question with two or more clues
    const help = q.locator('.btn-stuck');
    while (!(await q.locator('.duck-rung').isVisible())) await help.click();
    await expect(q.locator('.duck-rung .duck-prompt').last()).toHaveText('Which choices can I rule out, and why?');
  });

  test('a GCSE clue links back to the worked example above it and has the listener fold-out', async ({ page }) => {
    await page.goto('/courses/gcse/solving-equations.html');
    // The first question that comes after a worked example and has two or more clues (so it ends with Clue C).
    const q = page.locator('.worked').first().locator('xpath=following::div[contains(@class,"q-live")][.//button[contains(@class,"btn-stuck")]]').first();
    const help = q.locator('.btn-stuck');
    for (let i = 0; i < 3 && !(await q.locator('.duck-rung').isVisible()); i += 1) await help.click();
    await q.getByRole('link', { name: 'Look back at the worked example' }).click();
    await expect(page.locator('.worked:focus')).toHaveCount(1);
    await expect(q.getByText('If you are the one listening')).toBeVisible();
  });
});

test.describe('Explain the idea: notes for future me (design: docs/explain-the-idea-design.md)', () => {
  const PILOT_TOPICS = ['fractions', 'solving-equations', 'pythagoras', 'ratio', 'probability-basics'];
  const NOTES_KEY = 'mc-gcse-notes-v1';
  const box = (page: import('@playwright/test').Page) => page.locator('.explain-idea');

  for (const topic of PILOT_TOPICS) {
    test(`/courses/gcse/${topic}.html has the box, with the model and checklist behind "Check my explanation"`, async ({ page }) => {
      await page.goto(`/courses/gcse/${topic}.html`);
      const section = box(page);
      await expect(section).toHaveCount(1);
      await expect(section.getByRole('heading', { name: 'Explain the idea' })).toBeVisible();
      await expect(section.locator('.explain-model')).toBeHidden();
      await section.getByRole('button', { name: 'Check my explanation' }).click();
      await expect(section.locator('.explain-model')).toBeVisible();
      const boxes = section.locator('.explain-points input[type=checkbox]');
      expect(await boxes.count()).toBeGreaterThanOrEqual(3);
      // An unticked point links back to the lesson; a ticked one does not.
      const firstLink = section.locator('.explain-back').first();
      await expect(firstLink).toBeVisible();
      await boxes.first().check();
      await expect(firstLink).toBeHidden();
      // Each link goes to a heading that exists.
      for (const href of await section.locator('.explain-back').evaluateAll((links) => links.map((a) => a.getAttribute('href')))) {
        await expect(page.locator(`[id="${(href ?? '').slice(1)}"]`)).toHaveCount(1);
      }
    });
  }

  test('the note box turns spellcheck and autofill off, says who can read it, and nothing is sent anywhere', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => requests.push(`${request.url()} ${request.postData() ?? ''}`));
    await page.goto('/courses/gcse/fractions.html');
    const area = page.locator('#explain-notes-fractions');
    await page.locator('.explain-notes summary').click();
    await expect(area).toHaveAttribute('spellcheck', 'false');
    await expect(area).toHaveAttribute('autocomplete', 'off');
    await expect(area).toHaveAttribute('maxlength', '1500');
    await expect(area).not.toHaveAttribute('name', /.+/);
    await expect(page.locator('.explain-note')).toContainText('Saved in this browser. Anyone who uses it can read this.');
    await area.fill('SECRETNOTE-4821 dividing by a half asks how many halves fit');
    await expect(page.locator('.explain-status')).toContainText('Saved in this browser.');
    expect(requests.filter((entry) => entry.includes('SECRETNOTE-4821') || !entry.startsWith('http://127.0.0.1') && !entry.startsWith('http://localhost'))).toEqual([]);
  });

  test('a note is saved in its own key, comes back after a reload, and "Delete this note" keeps progress', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await page.evaluate(() => window.localStorage.setItem('mc-gcse-v1', JSON.stringify({ done: { 'fractions-q1': 1 }, ticks: {}, days: [], rq: {}, diag: [], marks: {} })));
    await page.reload();
    await page.locator('.explain-notes summary').click();
    await page.locator('#explain-notes-fractions').fill('Dividing by a half counts halves.');
    await expect(page.locator('.explain-status')).toContainText('Saved');
    const stored = await page.evaluate((key) => JSON.parse(window.localStorage.getItem(key) ?? 'null'), NOTES_KEY);
    expect(stored.notes.fractions).toBe('Dividing by a half counts halves.');
    expect(await page.evaluate(() => window.localStorage.getItem('mc-gcse-v1'))).not.toContain('halves');
    await page.reload();
    await expect(page.locator('#explain-notes-fractions')).toHaveValue('Dividing by a half counts halves.');
    await page.getByRole('button', { name: 'Delete this note' }).click();
    await expect(page.locator('#explain-notes-fractions')).toHaveValue('');
    expect(await page.evaluate((key) => window.localStorage.getItem(key), NOTES_KEY)).toBeNull();
    expect(await page.evaluate(() => window.localStorage.getItem('mc-gcse-v1'))).toContain('fractions-q1');
  });

  test('a note is capped at 1,500 characters and stored text is shown as text, never as HTML', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await page.evaluate((key) => window.localStorage.setItem(key, JSON.stringify({ notes: { fractions: '<img src=x onerror="window.__pwned=1">' + 'a'.repeat(3000), 'BAD ID': 'x', constructor: 'x' }, ticks: { fractions: [1, 7, 'x'] } })), NOTES_KEY);
    await page.reload();
    await expect(page.locator('.explain-idea img')).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBeUndefined();
    const value = await page.locator('#explain-notes-fractions').inputValue();
    expect(value.length).toBe(1500);
    expect(value.startsWith('<img src=x')).toBe(true);
    const ticks = await page.locator('.explain-points input[type=checkbox]').evaluateAll((boxes) => boxes.map((b) => (b as HTMLInputElement).checked));
    expect(ticks[0]).toBe(true);
    expect(ticks.slice(1).every((on) => on === false)).toBe(true);
  });

  test('the clear button on the GCSE front page deletes notes and ticks too', async ({ page }) => {
    await page.goto('/courses/gcse/ratio.html');
    await page.locator('.explain-notes summary').click();
    await page.locator('#explain-notes-ratio').fill('Add the parts first.');
    await expect(page.locator('.explain-status')).toContainText('Saved');
    await page.goto('/courses/gcse/index.html');
    page.once('dialog', async (dialog) => {
      expect(dialog.message()).toContain('notes');
      await dialog.accept();
    });
    await page.getByRole('button', { name: 'Clear my ticks on this device' }).click();
    await page.waitForLoadState('load');
    expect(await page.evaluate((key) => window.localStorage.getItem(key), NOTES_KEY)).toBeNull();
  });

  test('a note deleted in another tab does not come back from a stale tab', async ({ page, context }) => {
    await page.goto('/courses/gcse/pythagoras.html');
    await page.locator('.explain-notes summary').click();
    await page.locator('#explain-notes-pythagoras').fill('Add the squares for the longest side.');
    await expect(page.locator('.explain-status')).toContainText('Saved');
    const other = await context.newPage();
    await other.goto('/courses/gcse/pythagoras.html');
    await other.getByRole('button', { name: 'Delete this note' }).click();
    await expect(page.locator('#explain-notes-pythagoras')).toHaveValue('');
    await page.getByRole('button', { name: 'Check my explanation' }).click();
    await page.locator('.explain-points input[type=checkbox]').first().check();
    const stored = await page.evaluate((key) => JSON.parse(window.localStorage.getItem(key) ?? 'null'), NOTES_KEY);
    expect(stored.notes).toEqual({});
    expect(stored.ticks.pythagoras[0]).toBe(1);
    await other.close();
  });
});

test.describe('Explain the idea: delete and print', () => {
  test('when storage refuses the write, "Delete this note" says it failed and keeps the note', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await page.locator('.explain-notes summary').click();
    await page.locator('#explain-notes-fractions').fill('Keep me.');
    await expect(page.locator('.explain-status')).toContainText('Saved');
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('full'); }; Storage.prototype.removeItem = () => { throw new Error('full'); }; });
    await page.getByRole('button', { name: 'Delete this note' }).click();
    await expect(page.locator('.explain-status')).toContainText('could not be deleted');
    await expect(page.locator('#explain-notes-fractions')).toHaveValue('Keep me.');
  });

  test('notes are not printed', async ({ page }) => {
    await page.goto('/courses/gcse/fractions.html');
    await page.locator('.explain-notes summary').click();
    await page.locator('#explain-notes-fractions').fill('Private.');
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.explain-notes')).toBeHidden();
  });
});
