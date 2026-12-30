// Layout regressions from the owner's report on the live y5-place-value page (3 Dec 2026): Reading options sat off to the
// left of the content, the place value chart was squashed, and the number line labels ran into each other.
// The page lists are derived from the mission sources, so every chart and number line is checked, now and later.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from './support/fixtures';
import { chromeOffsetsFromContent } from './support/layout';

const MISSIONS = join(__dirname, '..', 'src/book/ks2/missions');
const LIVE = readdirSync(MISSIONS).filter((id) => existsSync(join(MISSIONS, id, 'page.html')));
const sourceOf = (id: string) => readFileSync(join(MISSIONS, id, 'page.html'), 'utf8');
const WITH_CHART = LIVE.filter((id) => sourceOf(id).includes('class="ks2-pv-table"'));
const WITH_NUMBER_LINE = LIVE.filter((id) => sourceOf(id).includes('data-manip="number-line"'));
const PHONE = 320;
const DESKTOP = 1280;
// The smallest a number line label may be drawn on screen.
const MIN_LABEL_PX = 16;

test('the place value chart and number line lists are not empty', () => {
  expect(WITH_CHART).toContain('y5-place-value');
  expect(WITH_NUMBER_LINE).toContain('y5-place-value');
});

for (const id of WITH_CHART) {
  test(`${id}: every chart cell is at least as wide as its longest word, at ${PHONE}px and ${DESKTOP}px`, async ({ page }) => {
    for (const width of [PHONE, DESKTOP]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/courses/ks2/${id}.html`);
      const squashed = await page.locator('table.ks2-pv-table').evaluateAll((tables) => tables.flatMap((table) => {
        const caption = table.querySelector('caption')?.textContent ?? '';
        return [...table.querySelectorAll('th, td')].flatMap((cell) => {
          const style = getComputedStyle(cell);
          const room = cell.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
          const probe = document.createElement('span');
          probe.style.whiteSpace = 'nowrap';
          // A hyphenated word may break after its hyphen ("Square-" / "based"), so each part counts as a word.
          const words = (cell.textContent ?? '').trim().split(/\s+|(?<=-)/).filter(Boolean);
          const tooWide = words.flatMap((word) => {
            probe.textContent = word;
            cell.append(probe);
            const needed = probe.getBoundingClientRect().width;
            probe.remove();
            return needed > room + 0.5 ? [`"${word}" needs ${Math.ceil(needed)}px, has ${Math.floor(room)}px`] : [];
          });
          const clipped = cell.scrollWidth > cell.clientWidth ? ['content spills out of the cell'] : [];
          return [...tooWide, ...clipped].map((problem) => `${caption}: ${problem}`);
        });
      }));
      expect(squashed, `${width}px`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px: the page never scrolls sideways`).toBeLessThanOrEqual(width);
    }
  });
}

test(`a chart too wide for a ${PHONE}px phone scrolls sideways inside its own box, which a keyboard can reach`, async ({ page }) => {
  await page.setViewportSize({ width: PHONE, height: 900 });
  await page.goto('/courses/ks2/y5-place-value.html');
  const box = page.locator('.qtable-wide').filter({ has: page.locator('caption', { hasText: 'The number 845,263 in a place value chart' }) });
  await expect(box).toHaveAttribute('role', 'region');
  await expect(box).toHaveAttribute('tabindex', '0');
  await expect(box).toHaveAttribute('aria-label', /^The number 845,263 in a place value chart/);
  const { scrollWidth, clientWidth } = await box.evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
  expect(scrollWidth).toBeGreaterThan(clientWidth);
});

for (const id of WITH_NUMBER_LINE) {
  test(`${id}: number line labels never overlap and are at least ${MIN_LABEL_PX}px, at ${PHONE}px and ${DESKTOP}px`, async ({ page }) => {
    for (const width of [PHONE, DESKTOP]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/courses/ks2/${id}.html`);
      const problems = await page.locator('.manip[data-manip="number-line"] svg.nl-svg').evaluateAll((pictures, minLabelPx) => pictures.flatMap((picture, lineIndex) => {
        const svg = picture as SVGSVGElement;
        const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
        const pictureBox = svg.getBoundingClientRect();
        const labels = [...svg.querySelectorAll('.nl-label')];
        const boxes = labels.map((label) => label.getBoundingClientRect());
        const found: string[] = [];
        boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b, offset) => {
          const overlaps = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
          if (overlaps) found.push(`line ${lineIndex + 1}: "${labels[i].textContent}" overlaps "${labels[i + 1 + offset].textContent}"`);
        }));
        boxes.forEach((box, i) => {
          if (box.left < pictureBox.left - 0.5 || box.right > pictureBox.right + 0.5) found.push(`line ${lineIndex + 1}: "${labels[i].textContent}" is cut off`);
        });
        const drawnPx = parseFloat(getComputedStyle(labels[0]).fontSize) * scale;
        if (drawnPx < minLabelPx) found.push(`line ${lineIndex + 1}: labels drawn at ${drawnPx.toFixed(1)}px`);
        return found;
      }), MIN_LABEL_PX);
      expect(problems, `${width}px`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px: the page never scrolls sideways`).toBeLessThanOrEqual(width);
    }
  });
}

test(`a number line too long for a ${PHONE}px phone scrolls inside its box and keeps the marker in view`, async ({ page }) => {
  await page.setViewportSize({ width: PHONE, height: 900 });
  await page.goto('/courses/ks2/y5-place-value.html');
  const slider = page.locator('.manip[data-manip="number-line"]').first().getByRole('slider');
  const { scrollWidth, clientWidth } = await slider.evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth }));
  expect(scrollWidth).toBeGreaterThan(clientWidth);
  await slider.focus();
  await page.keyboard.press('End');
  const markerInView = await slider.evaluate((el) => {
    const marker = el.querySelector('.nl-marker')!.getBoundingClientRect();
    const view = el.getBoundingClientRect();
    return marker.left >= view.left - 0.5 && marker.right <= view.right + 0.5;
  });
  expect(markerInView).toBe(true);
});

const ALIGNMENT_PAGES = ['/courses/ks2/', '/courses/ks2/parents.html', '/courses/ks2/key/y5.html', '/courses/ks2/y5-place-value.html'];
for (const path of ALIGNMENT_PAGES) {
  test(`${path}: Reading options, On this page and the fast route line up with the content, at ${PHONE}px and ${DESKTOP}px`, async ({ page }) => {
    for (const width of [PHONE, DESKTOP]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const offsets = await chromeOffsetsFromContent(page);
      expect(offsets.map((o) => o.control)).toContain('Reading options');
      for (const { control, pixelsRightOfContent } of offsets) expect(Math.abs(pixelsRightOfContent), `${width}px: ${control} is ${pixelsRightOfContent}px from the content edge`).toBeLessThanOrEqual(1);
    }
  });
}

// ---- Follow-ups to the same report (3 Dec 2026): a hint when something scrolls, a caption that stays put, hero contrast ----
const PHONE_WIDTHS = [320, 390];
const PAGES_WITH_SCROLL_BOXES = [...new Set(['y5-place-value', ...WITH_CHART, ...WITH_NUMBER_LINE])];

for (const id of PAGES_WITH_SCROLL_BOXES) {
  test(`${id}: a swipe hint shows just before a chart or number line exactly when it scrolls sideways`, async ({ page }) => {
    for (const width of [...PHONE_WIDTHS, DESKTOP]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/courses/ks2/${id}.html`);
      const boxes = await page.locator('.ks2 .qtable-wide, .ks2 .nl-slider').evaluateAll((scrollBoxes) => scrollBoxes.map((box) => {
        const hint = box.previousElementSibling as HTMLElement | null;
        const isHint = hint?.classList.contains('ks2-scroll-hint') ?? false;
        const shown = isHint && !hint!.hidden && getComputedStyle(hint!).display !== 'none';
        return { name: box.getAttribute('aria-label') ?? box.className, overflows: box.scrollWidth > box.clientWidth + 1, isHint, shown, text: hint?.textContent ?? '', ariaHidden: hint?.getAttribute('aria-hidden') };
      }));
      for (const box of boxes) {
        expect(box.isHint, `${width}px: ${box.name} has a hint just before it`).toBe(true);
        expect(box.shown, `${width}px: ${box.name} (scrolls sideways: ${box.overflows})`).toBe(box.overflows);
        expect(box.text).toMatch(/swipe sideways to see more/i);
        expect(box.ariaHidden, 'the aria-label already tells a screen reader').toBe('true');
      }
    }
  });
}

test('the place value page shows the chart hint and the number line hint on a phone, and none on a desktop', async ({ page }) => {
  await page.setViewportSize({ width: PHONE, height: 900 });
  await page.goto('/courses/ks2/y5-place-value.html');
  const shownHints = page.locator('.ks2 .ks2-scroll-hint:visible');
  await expect(shownHints.first()).toHaveText(/swipe sideways to see more/i);
  expect(await shownHints.count()).toBeGreaterThanOrEqual(2);
  await page.setViewportSize({ width: DESKTOP, height: 900 });
  await expect(shownHints).toHaveCount(0);
});

for (const width of PHONE_WIDTHS) {
  test(`the place value chart's caption sits outside its scroll box and never scrolls away, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/courses/ks2/y5-place-value.html');
    const box = page.locator('.qtable-wide').filter({ has: page.locator('caption', { hasText: 'The number 845,263 in a place value chart' }) });
    const title = page.locator('.qtable-title', { hasText: 'The number 845,263 in a place value chart' });
    await expect(title).toBeVisible();
    // The title is not inside the scroll box, so scrolling the chart cannot move it.
    await expect(box.locator('.qtable-title')).toHaveCount(0);
    await expect(box.locator('xpath=..').locator(':scope > .qtable-title')).toHaveCount(1);
    // The region keeps its accessible name; the visible title is hidden from a screen reader so it is not read twice.
    await expect(box).toHaveAttribute('aria-label', /^The number 845,263 in a place value chart/);
    await expect(title).toHaveAttribute('aria-hidden', 'true');
    const before = await title.boundingBox();
    await box.evaluate((el) => { el.scrollLeft = el.scrollWidth; });
    expect(await box.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    const after = await title.boundingBox();
    expect(after).toEqual(before);
    expect(after!.x).toBeGreaterThanOrEqual(0);
    expect(after!.x + after!.width).toBeLessThanOrEqual(width + 0.5);
    // The whole caption is readable: nothing is clipped inside its own box.
    expect(await title.evaluate((el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1)).toBe(true);
  });
}

// Contrast of hero text on the hero's gradient, in both colour schemes, worked out here (WCAG 2.x relative luminance).
const luminance = ([red, green, blue]: number[]) => {
  const linear = (channel: number) => { const c = channel / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * linear(red) + 0.7152 * linear(green) + 0.0722 * linear(blue);
};
const contrast = (a: number[], b: number[]) => { const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (lighter + 0.05) / (darker + 0.05); };
const rgbOf = (text: string) => text.match(/rgba?\(([^)]+)\)/)![1].split(',').slice(0, 3).map(Number);
const HERO_PAGES = [`/courses/ks2/${LIVE[0]}.html`, '/courses/ks2/y5-place-value.html', '/courses/ks2/parents.html', '/courses/ks2/teachers.html'];

for (const scheme of ['dark', 'light'] as const) {
  for (const path of HERO_PAGES) {
    test(`${path}: hero paragraphs have 4.5:1 contrast on the hero gradient in ${scheme} mode at ${PHONE}px`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width: PHONE, height: 900 });
      await page.goto(path);
      const paragraphs = await page.locator('.ks2 .hero p').evaluateAll((all) => all.flatMap((paragraph) => {
        const hasOwnText = [...paragraph.childNodes].some((node) => node.nodeType === 3 && (node.textContent ?? '').trim());
        if (!hasOwnText) return [];
        const hero = paragraph.closest('.hero')!;
        // Words in a box of their own (the sticker's) are read against that box, not the hero behind it.
        let behind = getComputedStyle(hero).backgroundImage;
        for (let box: Element | null = paragraph; box && box !== hero; box = box.parentElement) {
          const fill = getComputedStyle(box).backgroundColor;
          if (/^rgb\(/.test(fill)) { behind = fill; break; }
        }
        return [{ text: (paragraph.textContent ?? '').trim().slice(0, 40), color: getComputedStyle(paragraph).color, gradient: behind }];
      }));
      expect(paragraphs.length).toBeGreaterThan(0);
      for (const { text, color, gradient } of paragraphs) {
        const worst = Math.min(...gradient.match(/rgba?\([^)]+\)/g)!.map((stop) => contrast(rgbOf(color), rgbOf(stop))));
        expect(worst, `"${text}" is ${color} on ${gradient}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
}

// Bar models: a box is as long as its number says, compared with every other box in the same picture, not only its own row.
const WITH_BAR_MODEL = LIVE.filter((id) => sourceOf(id).includes('data-manip="bar-model"'));
// The line between two boxes is 2px, so a part too small to see still takes that much.
const BAR_TOLERANCE_PX = 3;

for (const id of WITH_BAR_MODEL) {
  test(`${id}: bar models are drawn to scale and every label can be read, at ${PHONE}px and ${DESKTOP}px`, async ({ page }) => {
    for (const width of [PHONE, DESKTOP]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/courses/ks2/${id}.html`);
      const problems = await page.locator('.manip[data-manip="bar-model"]').evaluateAll((boxes, tolerancePx) => boxes.flatMap((box, pictureIndex) => {
        const rows = (box as HTMLElement).dataset.bars!.split('|').map((row) => row.split(',').map((part) => Number(part.split(':')[1])));
        const longestTotal = Math.max(...rows.map((row) => row.reduce((sum, value) => sum + value, 0)));
        const picture = box.querySelector('.bm')!.getBoundingClientRect();
        const drawnRows = [...box.querySelectorAll('.bm-row')];
        const frame = getComputedStyle(box);
        const room = box.clientWidth - parseFloat(frame.paddingLeft) - parseFloat(frame.paddingRight);
        const found: string[] = [];
        if (picture.width > room + 0.5) found.push(`picture ${pictureIndex + 1}: ${picture.width.toFixed(1)}px wide in a ${room.toFixed(1)}px box`);
        rows.forEach((row, rowIndex) => {
          const parts = [...drawnRows[rowIndex].querySelectorAll('.bm-part')];
          const note = drawnRows[rowIndex].nextElementSibling;
          const noteText = note?.matches('.bm-note') ? note.textContent! : '';
          row.forEach((value, partIndex) => {
            const part = parts[partIndex];
            const where = `picture ${pictureIndex + 1}, row ${rowIndex + 1}, "${part.textContent}"`;
            const drawn = part.getBoundingClientRect();
            const expected = (value / longestTotal) * picture.width;
            if (Math.abs(drawn.width - expected) > tolerancePx) found.push(`${where}: ${drawn.width.toFixed(1)}px long, should be ${expected.toFixed(1)}px`);
            if (drawn.right > picture.right + 0.5) found.push(`${where}: sticks out of the picture`);
            const words = document.createRange();
            words.selectNodeContents(part);
            const wordsBox = words.getBoundingClientRect();
            const isInside = wordsBox.left >= drawn.left && wordsBox.right <= drawn.right;
            const isWritten = getComputedStyle(part.firstElementChild ?? part).visibility === 'visible' ? isInside : noteText.includes(part.textContent!);
            if (!isWritten) found.push(`${where}: the label does not fit`);
          });
        });
        return found;
      }), BAR_TOLERANCE_PX);
      expect(problems, `${width}px`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px: the page never scrolls sideways`).toBeLessThanOrEqual(width);
    }
  });
}

test('a bar model part too thin for its label has the label written under the bar, and back inside when there is room', async ({ page }) => {
  await page.setViewportSize({ width: PHONE, height: 900 });
  await page.goto('/courses/ks2/y4-equivalent.html');
  const notes = page.locator('.manip[data-manip="bar-model"]').first().locator('.bm-note');
  await expect(notes).toHaveText(['Each thin part: 1/8']);
  await page.setViewportSize({ width: DESKTOP, height: 900 });
  await expect(notes).toHaveCount(0);
  await page.goto('/courses/ks2/y4-place-value.html');
  await expect(page.locator('.bm-note')).toHaveText(['Thin parts, left to right: 200, 30, 7']);
});
