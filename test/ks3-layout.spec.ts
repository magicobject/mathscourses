import { readdirSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

// Every KS3 page, not a sample: no sideways scroll on a phone, and in every picture no label runs into another, none is cut off by the
// picture's edge, and on a 320px phone none reads under 12px. The list comes from the source folders, so a new unit is checked at once.
const units = readdirSync(path.join(__dirname, '..', 'src', 'book', 'ks3', 'units'));
const extras = ['', 'glossary.html', 'tools.html', 'parents.html', 'teachers.html', 'scheme.html', 'audio-review.html', 'key/y7.html', 'key/y8.html', 'key/y9.html'];
const pages = [...extras, ...units.map((unit) => `${unit}.html`)].map((file) => `/courses/ks3/${file}`);

async function openEverything(page: Page) {
  await page.evaluate(() => {
    document.querySelectorAll('details').forEach((fold) => { fold.open = true; });
    // A worked solution is hidden until a question is answered, but its picture must fit just the same.
    document.querySelectorAll<HTMLElement>('.solution, [hidden]').forEach((part) => { if (part.querySelector('svg')) part.hidden = false; });
  });
  // The course script sizes picture text in the two frames after anything opens.
  await page.evaluate(() => new Promise((done) => { window.setTimeout(done, 500); }));
}

// A label is measured as the letters themselves, not the line box round them: the box has empty space above and below the letters,
// so two lines of one caption touch by a pixel or two while reading perfectly. It is measured as the four corners it is drawn at,
// so a number set at an angle (the protractor's scale) is not judged by the much larger upright rectangle round it.
async function labelProblems(page: Page, leastPx: number) {
  return page.locator('main svg').evaluateAll((pictures, least) => {
    type Point = { x: number; y: number };
    const found: string[] = [];
    const axes = (quad: Point[]) => [[quad[0], quad[1]], [quad[1], quad[2]]].map(([from, to]) => {
      const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
      return { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
    });
    const span = (quad: Point[], axis: Point) => {
      const along = quad.map((corner) => corner.x * axis.x + corner.y * axis.y);
      return [Math.min(...along), Math.max(...along)];
    };
    // Two rectangles overlap unless some side's direction separates them.
    const overlap = (a: Point[], b: Point[]) => [...axes(a), ...axes(b)].every((axis) => {
      const [aLow, aHigh] = span(a, axis);
      const [bLow, bHigh] = span(b, axis);
      return Math.min(aHigh, bHigh) - Math.max(aLow, bLow) > 0.5;
    });
    pictures.forEach((picture, index) => {
      const frame = picture.getBoundingClientRect();
      if (frame.width === 0) return;
      const name = (picture.getAttribute('aria-labelledby') ?? `picture ${index}`).split(' ')[0];
      const labels = [...picture.querySelectorAll('text')].flatMap((label) => {
        const matrix = label.getScreenCTM();
        if (!matrix || !label.textContent?.trim() || label.getClientRects().length === 0 || getComputedStyle(label).visibility === 'hidden') return [];
        const box = label.getBBox();
        // a wrapped label has several lines: the space to take off is one line's, not the whole block's
        const lineCount = Math.max(1, label.querySelectorAll('tspan[x]').length);
        const inset = 0.17 * (box.height / lineCount);
        const corners = (top: number, bottom: number) => [[box.x, top], [box.x + box.width, top], [box.x + box.width, bottom], [box.x, bottom]]
          .map(([x, y]) => new DOMPoint(x, y).matrixTransform(matrix));
        const sizes = [label, ...label.querySelectorAll('tspan[class]')].map((part) => parseFloat(getComputedStyle(part).fontSize) * Math.hypot(matrix.a, matrix.b));
        // for the edge of the picture the foot of the box counts, because the tails of g, y and p are in it
        return [{ text: label.textContent.trim().slice(0, 30), quad: corners(box.y + inset, box.y + box.height - inset), edge: corners(box.y + inset, box.y + box.height), px: Math.min(...sizes) }];
      });
      labels.forEach((label, position) => {
        if (label.edge.some((corner) => corner.x < frame.left - 0.75 || corner.x > frame.right + 0.75 || corner.y < frame.top - 0.75 || corner.y > frame.bottom + 0.75)) found.push(`${name} "${label.text}" is cut off`);
        if (least && label.px < least - 0.05) found.push(`${name} "${label.text}" is ${label.px.toFixed(1)}px`);
        for (const other of labels.slice(position + 1)) if (overlap(label.quad, other.quad)) found.push(`${name} "${label.text}" overlaps "${other.text}"`);
      });
    });
    return found;
  }, leastPx);
}

for (const url of pages) {
  test(`${url} fits a phone and its picture labels are clear and readable`, async ({ page }) => {
    const problems: string[] = [];
    for (const width of [320, 375, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      await openEverything(page);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      if (scrollWidth > width) problems.push(`${width}px: the page is ${scrollWidth}px wide`);
      problems.push(...(await labelProblems(page, width === 320 ? 12 : 0)).map((problem) => `${width}px: ${problem}`));
    }
    // back to a phone on the same page, as a turned tablet or a narrowed window does: the sizing has to run again
    await page.setViewportSize({ width: 320, height: 900 });
    await page.evaluate(() => new Promise((done) => { window.setTimeout(done, 500); }));
    problems.push(...(await labelProblems(page, 12)).map((problem) => `320px again: ${problem}`));
    expect(problems).toEqual([]);
  });
}

// Lines through labels. Each letter's own box (without the empty space above and below it, with a little room at the sides, because
// other machines' fonts are wider) must have no drawn line, curve or shape edge running through it. Deliberately not counted:
// grid lines (faint: a stroke under 0.3 opacity, or the glossary's "grid" lines), which graph numbers are meant to sit on; a line
// hidden under a solid shape drawn between it and the label (a label with its own background); a label with a halo stroked
// behind its letters. A graph number given a halo must be one a line really does run through: a halo is not a free pass.
async function crossedLabels(page: Page, pictures: string) {
  return page.locator(pictures).evaluateAll((found) => {
    const crossed: string[] = [];
    (found as unknown as SVGSVGElement[]).forEach((picture, index) => {
      const frame = picture.getBoundingClientRect();
      if (frame.width === 0) return;
      const name = (picture.getAttribute('aria-labelledby') ?? `picture-${index}`).split(' ')[0];
      const drawn = (part: Element) => !part.closest('defs, marker, clipPath') && part.getClientRects().length > 0 && getComputedStyle(part).visibility !== 'hidden';
      const shapes = [...picture.querySelectorAll<SVGGeometryElement>('line, path, polyline, polygon, circle, ellipse, rect')].filter(drawn).map((shape) => {
        const style = getComputedStyle(shape);
        const opacity = parseFloat(style.opacity);
        const hasStroke = style.stroke !== 'none' && parseFloat(style.strokeWidth) > 0;
        const isStroked = hasStroke && parseFloat(style.strokeOpacity) * opacity >= 0.3 && !shape.matches('.grid, .gp-grid');
        const fillStrength = style.fill === 'none' ? 0 : parseFloat(style.fillOpacity) * opacity;
        // a filled shape with no outline still has an edge to the eye
        const isSolid = !hasStroke && fillStrength >= 0.5;
        return { shape, matrix: shape.getScreenCTM(), halfWidth: parseFloat(style.strokeWidth) / 2, isStroked, isSolid, isCover: fillStrength >= 0.85 };
      });
      for (const label of picture.querySelectorAll('text')) {
        const matrix = label.getScreenCTM();
        const written = label.textContent ?? '';
        if (!matrix || !written.trim() || !drawn(label)) continue;
        const style = getComputedStyle(label);
        const hasHalo = style.paintOrder.startsWith('stroke') && style.stroke !== 'none' && parseFloat(style.strokeWidth) > 0;
        const toLabel = matrix.inverse();
        const wasGivenHalo = label.classList.contains('qfig-halo');
        let isHaloNeeded = false;
        const letters: DOMRect[] = [];
        for (let at = 0; at < label.getNumberOfChars(); at += 1) {
          if (!written[at]?.trim()) continue;
          const box = label.getExtentOfChar(at);
          // for a halo the question is only whether a line comes near at all, so the whole box counts, with a margin
          letters.push(wasGivenHalo ? new DOMRect(box.x - 2, box.y - 2, box.width + 4, box.height + 4)
            : new DOMRect(box.x - 0.5, box.y + 0.22 * box.height, box.width + 1, 0.56 * box.height));
        }
        for (const { shape, matrix: shapeMatrix, halfWidth, isStroked, isSolid, isCover } of shapes) {
          if (!shapeMatrix || (!isStroked && !isSolid)) continue;
          const isUnderLabel = Boolean(shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING);
          // a halo covers only what was drawn before the label
          if (hasHalo && isUnderLabel && !wasGivenHalo) continue;
          // the label sits on this shape as its background
          if (isCover && isUnderLabel && isSolid) {
            const middle = label.getBBox();
            if (shape.isPointInFill(new DOMPoint(middle.x + middle.width / 2, middle.y + middle.height / 2).matrixTransform(matrix).matrixTransform(shapeMatrix.inverse()))) continue;
          }
          const length = shape.getTotalLength();
          const pixelsPerUnit = Math.hypot(shapeMatrix.a, shapeMatrix.b);
          const step = 0.75 / pixelsPerUnit;
          // half the line's width, in the label's units
          const reach = isStroked ? (halfWidth * pixelsPerUnit) / Math.hypot(matrix.a, matrix.b) : 0;
          let hits = 0;
          for (let along = 0; along <= length && hits < 3; along += step) {
            const onScreen = shape.getPointAtLength(along).matrixTransform(shapeMatrix);
            if (onScreen.x < frame.left || onScreen.x > frame.right || onScreen.y < frame.top || onScreen.y > frame.bottom) continue;
            const point = onScreen.matrixTransform(toLabel);
            if (!letters.some((box) => point.x >= box.left - reach && point.x <= box.right + reach && point.y >= box.top - reach && point.y <= box.bottom + reach)) continue;
            const isHidden = shapes.some((cover) => cover.shape !== shape && cover.isCover && cover.matrix
              && shape.compareDocumentPosition(cover.shape) & Node.DOCUMENT_POSITION_FOLLOWING
              && cover.shape.compareDocumentPosition(label) & Node.DOCUMENT_POSITION_FOLLOWING
              && cover.shape.isPointInFill(onScreen.matrixTransform(cover.matrix.inverse())));
            if (!isHidden) hits += 1;
          }
          if (wasGivenHalo && isUnderLabel) isHaloNeeded ||= hits > 0;
          else if (hits >= 3) {
            crossed.push(`${name} "${written.trim().slice(0, 30)}" is crossed by a ${shape.tagName}`);
            break;
          }
        }
        if (wasGivenHalo && !isHaloNeeded) crossed.push(`${name} "${written.trim().slice(0, 30)}" has a halo it does not need`);
      }
    });
    return crossed;
  });
}

// A glossary pop-up draws its picture in a smaller box than the page does, so each one is opened and looked at.
async function popUpProblems(page: Page, judge: (pictures: string) => Promise<string[]>) {
  const terms = await page.locator('[data-term-figure]').evaluateAll((figures) => figures.map((figure) => figure.getAttribute('data-term-figure') ?? ''));
  const problems: string[] = [];
  for (const term of terms) {
    const link = page.locator(`main a.term[data-term="${term}"]`).first();
    if ((await link.count()) === 0) continue;
    await link.evaluate((word) => { word.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); });
    await page.evaluate(() => new Promise((done) => { window.requestAnimationFrame(() => window.requestAnimationFrame(() => window.requestAnimationFrame(done))); }));
    await expect(page.locator('.term-pop svg').first(), `pop-up "${term}" opens with its picture`).toBeVisible();
    problems.push(...(await judge('.term-pop svg')).map((problem) => `pop-up "${term}": ${problem}`));
    await page.keyboard.press('Escape');
  }
  return problems;
}

const crossedPopUps = (page: Page) => popUpProblems(page, (selector) => crossedLabels(page, selector));

// The only pictures where a line through a label is meant, each with its reason. Keep this list short.
const MEANT: Readonly<Record<string, string>> = {
  'y7wm-sub-t': 'column subtraction: the digits that were exchanged are struck out',
};

for (const url of pages) {
  test(`${url} has no line drawn through a picture label`, async ({ page }) => {
    const problems: string[] = [];
    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      await openEverything(page);
      problems.push(...(await crossedLabels(page, 'main svg')).map((problem) => `${width}px: ${problem}`));
      problems.push(...(await crossedPopUps(page)).map((problem) => `${width}px: ${problem}`));
    }
    expect(problems.filter((problem) => !Object.keys(MEANT).some((picture) => problem.includes(` ${picture} "`)))).toEqual([]);
  });
}

// The measuring protractors: a question, hint or solution may name any number on either scale, so both are complete on every
// screen, each number at its own angle. The outer scale starts at 0 on the right, the inner one at 0 on the left.
const protractorIds = ['figa', 'figb', 'figc', 'figd'];
const everyTenDegrees = Array.from({ length: 19 }, (_, step) => step * 10);

async function protractorFaults(page: Page) {
  return page.evaluate(([ids, values]) => ids.flatMap((id) => {
    const picture = document.querySelector(`main svg[aria-labelledby^="${id}-t"]`);
    const centre = picture?.querySelector('circle')?.getBoundingClientRect();
    if (!picture || !centre) return [`${id} is missing`];
    const origin = { x: centre.x + centre.width / 2, y: centre.y + centre.height / 2 };
    const numbers = [...picture.querySelectorAll<SVGTextElement>('text')].filter((label) => label.getClientRects().length > 0).map((label) => {
      const box = label.getBoundingClientRect();
      const x = box.x + box.width / 2 - origin.x;
      const y = origin.y - (box.y + box.height / 2);
      const matrix = label.getScreenCTM();
      const px = matrix ? parseFloat(getComputedStyle(label).fontSize) * Math.hypot(matrix.a, matrix.b) : 0;
      return { value: Number(label.textContent), degrees: (Math.atan2(y, x) * 180) / Math.PI, radius: Math.hypot(x, y), px, length: matrix ? label.getBBox().width * Math.hypot(matrix.a, matrix.b) : 0 };
    });
    const middle = (Math.max(...numbers.map((n) => n.radius)) + Math.min(...numbers.map((n) => n.radius))) / 2;
    const faults = numbers.filter((n) => n.px < 11.95).map((n) => `${id} ${n.value} is ${n.px.toFixed(1)}px`);
    // two numbers side by side on the same radius must not read as one ("13050")
    for (const outer of numbers.filter((n) => n.radius > middle)) {
      for (const inner of numbers.filter((n) => n.radius <= middle && Math.abs(n.degrees - outer.degrees) < 3)) {
        const gap = outer.radius - inner.radius - (outer.length + inner.length) / 2;
        if (gap < 3) faults.push(`${id} ${outer.value} and ${inner.value} are ${gap.toFixed(1)}px apart`);
      }
    }
    for (const [scale, isOnScale] of [['outer', (radius: number) => radius > middle], ['inner', (radius: number) => radius <= middle]] as const) {
      for (const value of values) {
        const wanted = scale === 'outer' ? value : 180 - value;
        // the two numbers at each end of the half turn are nudged up off the zero line
        const found = numbers.some((n) => n.value === value && isOnScale(n.radius) && Math.abs(n.degrees - wanted) <= (wanted <= 30 || wanted >= 150 ? 5.5 : 1.5));
        if (!found) faults.push(`${id} has no ${value} at ${wanted} degrees on the ${scale} scale`);
      }
    }
    return faults;
  }), [protractorIds, everyTenDegrees] as const);
}

test('/courses/ks3/y7-angles-basic.html shows both protractor scales in full at every width, after a theme change too', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/courses/ks3/y7-angles-basic.html');
  await openEverything(page);
  // the letters are also spread, because the fonts on the machines that run the checks are wider than some
  await page.addStyleTag({ content: '.solution { display: block !important; } main svg.geo-svg text { letter-spacing: 0.08em; }' });
  const problems: string[] = [];
  for (const [width, scheme] of [[320, 'light'], [390, 'light'], [481, 'dark'], [501, 'light'], [1280, 'light'], [390, 'dark']] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme: scheme });
    await page.evaluate(() => new Promise((done) => { window.setTimeout(done, 400); }));
    problems.push(...(await protractorFaults(page)).map((fault) => `${width}px: ${fault}`));
  }
  expect(problems).toEqual([]);
});

// A number with a halo (a background of the page's colour behind it) takes the new colour when the theme changes.
test('/courses/ks3/y8-straight-line-graphs.html redraws number halos in the page colour after a theme change', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/courses/ks3/y8-straight-line-graphs.html');
  await openEverything(page);
  const halos = () => page.locator('main svg.qfig-graph text.qfig-halo').evaluateAll((numbers) => numbers.map((number) => {
    let behind: Element | null = number.closest('svg');
    while (behind && getComputedStyle(behind).backgroundColor === 'rgba(0, 0, 0, 0)') behind = behind.parentElement;
    return getComputedStyle(number).stroke === (behind ? getComputedStyle(behind).backgroundColor : 'rgb(255, 255, 255)');
  }));
  await expect.poll(async () => (await halos()).length).toBeGreaterThan(0);
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme });
    await expect.poll(async () => (await halos()).filter((isPageColour) => !isPageColour).length).toBe(0);
  }
});

// Lettering made large enough in the picture itself must not leave the picture smaller on a wide screen than it was.
test('has combined-events, statistics and transformation pictures no narrower on a wide screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const [unit, id, leastPx] of [['y9-combined-events', 'y9ce-w', 395], ['y9-combined-events', 'y9ce-c', 395], ['y9-statistics-compare', 'y9sc-p', 410], ['y8-transformations', 'y8tr-6', 395]] as const) {
    await page.goto(`/courses/ks3/${unit}.html`);
    await openEverything(page);
    await page.addStyleTag({ content: '.solution { display: block !important; }' });
    await expect.poll(async () => (await page.locator(`main svg[aria-labelledby^="${id}-t"]`).boundingBox())?.width ?? 0, id).toBeGreaterThanOrEqual(leastPx);
  }
});

// Above phone width. The column is wider than the 320px box a question picture is drawn in, so a label written small in the
// picture's own units read at 8 to 11.9px on a tablet or a laptop. Superscripts and subscripts are smaller by design and are
// not counted.
const WIDE_SCREEN_WIDTHS_PX = [481, 501, 560, 768, 1280] as const;
const SIZE_CHECKED_AT_PX: readonly number[] = [481, 501, 560, 768, 1280];
const LAYOUT_CHECKED_AT_PX: readonly number[] = [501, 560, 768];
const PHONE_WIDEST_PX = 500;
const LEAST_MAIN_LABEL_PX = 12;

// A worked solution stays out of sight (display: none) until a question is answered; its picture is measured all the same.
// Set on each element: an added style sheet waits for a load event that never fires with the page's script switched off.
const showSolutions = (page: Page) => page.evaluate(() => {
  document.querySelectorAll<HTMLElement>('.solution').forEach((solution) => { solution.style.display = 'block'; });
});

// Above phone width every number on a graph is shown: a question or its solution may name any of them.
const hiddenTickLabels = (page: Page) => page.locator('main svg.qfig-graph').evaluateAll((graphs) => graphs.flatMap((graph) => {
  if (graph.getBoundingClientRect().width === 0) return [];
  const hidden = [...graph.querySelectorAll('.qfig-label-minor, .qfig-label-hidden')].filter((label) => label.getClientRects().length === 0);
  return hidden.length ? [`${graph.getAttribute('aria-labelledby')?.split(' ')[0]} hides ${hidden.length} numbers`] : [];
}));

async function smallMainLabels(page: Page, pictures: string) {
  return page.locator(pictures).evaluateAll((found, least) => (found as unknown as SVGSVGElement[]).flatMap((picture, index) => {
    if (picture.getBoundingClientRect().width === 0) return [];
    const name = (picture.getAttribute('aria-labelledby') ?? `picture-${index}`).split(' ')[0];
    return [...picture.querySelectorAll<SVGTextElement>('text, tspan:not(.sup, .sub, [baseline-shift])')].flatMap((label) => {
      const words = [...label.childNodes].filter((node) => node.nodeType === 3).map((node) => node.textContent).join('').trim();
      const matrix = label.getScreenCTM();
      const style = getComputedStyle(label);
      if (!words || !matrix || style.visibility === 'hidden' || style.display === 'none') return [];
      const px = parseFloat(style.fontSize) * Math.hypot(matrix.a, matrix.b);
      return px < least - 0.05 ? [`${name} "${words.slice(0, 30)}" is ${px.toFixed(1)}px`] : [];
    });
  }), LEAST_MAIN_LABEL_PX);
}

for (const url of pages) {
  test(`${url} has picture labels of at least ${LEAST_MAIN_LABEL_PX}px above phone width`, async ({ page }) => {
    test.slow(); // every picture and pop-up of a page, at five widths
    const problems: string[] = [];
    await page.setViewportSize({ width: WIDE_SCREEN_WIDTHS_PX[0], height: 900 });
    await page.goto(url);
    await openEverything(page);
    await showSolutions(page);
    // one page, resized, as a turned tablet does: the sizing has to follow
    for (const width of WIDE_SCREEN_WIDTHS_PX) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => new Promise((done) => { window.setTimeout(done, 400); }));
      const at = `${width}px`;
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      if (scrollWidth > width) problems.push(`${at}: the page is ${scrollWidth}px wide`);
      const isSizeChecked = SIZE_CHECKED_AT_PX.includes(width);
      if (isSizeChecked) problems.push(...(await smallMainLabels(page, 'main svg')).map((problem) => `${at}: ${problem}`));
      if (width > PHONE_WIDEST_PX) problems.push(...(await hiddenTickLabels(page)).map((problem) => `${at}: ${problem}`));
      // lettering that has grown can run into a line or another label: looked for where the column is narrowest and where it is full
      if (LAYOUT_CHECKED_AT_PX.includes(width)) {
        problems.push(...(await labelProblems(page, 0)).map((problem) => `${at}: ${problem}`));
        problems.push(...(await crossedLabels(page, 'main svg')).map((problem) => `${at}: ${problem}`));
      }
      if (isSizeChecked) problems.push(...(await popUpProblems(page, (selector) => smallMainLabels(page, selector))).map((problem) => `${at}: ${problem}`));
    }
    expect(problems.filter((problem) => !Object.keys(MEANT).some((picture) => problem.includes(` ${picture} "`)))).toEqual([]);
  });
}

// Making lettering bigger must never make a picture smaller: with the script running, each is at least as wide as without it,
// so a width a page gives its own picture is kept.
const pictureWidths = async (page: Page) => {
  // not openEverything: its wait is a timer inside the page, which never fires with the page's script switched off
  await page.evaluate(() => {
    document.querySelectorAll('details').forEach((fold) => { fold.open = true; });
    document.querySelectorAll<HTMLElement>('.solution, [hidden]').forEach((part) => { if (part.querySelector('svg')) part.hidden = false; });
  });
  await showSolutions(page);
  await page.waitForTimeout(400);
  return page.locator('main figure.qfig svg').evaluateAll((pictures) => pictures.map((picture, index) =>
    ({ name: picture.getAttribute('aria-labelledby')?.split(' ')[0] ?? `picture-${index}`, width: picture.getBoundingClientRect().width })));
};

for (const url of pages) {
  test(`${url} draws no picture narrower than the page wrote it`, async ({ page, browser, baseURL }) => {
    const unscripted = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const asWritten = await unscripted.newPage();
    const problems: string[] = [];
    for (const width of [390, 560, 1280]) {
      for (const opened of [page, asWritten]) {
        await opened.setViewportSize({ width, height: 900 });
        await opened.goto(url);
      }
      const written = new Map((await pictureWidths(asWritten)).map((picture) => [picture.name, picture.width]));
      for (const { name, width: shown } of await pictureWidths(page)) {
        const before = written.get(name);
        if (before === undefined) problems.push(`${width}px: ${name} was not found without the script`);
        else if (shown < before - 1) problems.push(`${width}px: ${name} is ${Math.round(shown)}px wide, written ${Math.round(before)}px`);
      }
    }
    await unscripted.close();
    expect(problems).toEqual([]);
  });
}
