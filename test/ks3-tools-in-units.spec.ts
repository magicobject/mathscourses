// The three KS3 tools, used in their first live unit (docs/ks3-backlog.md item 20):
//   number line   -> y7-negatives-calc
//   algebra tiles -> y7-solve-linear
//   graph plotter -> y8-straight-line-graphs
// Each unit gives the tool a short "Try it" prompt straight before it, and the tool behaves as its spec says
// (the same behaviours test/ks3-book.spec.ts checks on the private /courses/ks3/tools.html page).
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from './support/fixtures';

const MINUS = '−';
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const NUMBER_LINE_UNIT = '/courses/ks3/y7-negatives-calc.html';
const TILES_UNIT = '/courses/ks3/y7-solve-linear.html';
const GRAPH_UNIT = '/courses/ks3/y8-straight-line-graphs.html';

const axeViolations = async (page: import('@playwright/test').Page) => (await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations.map((v) => v.id);

const TOOL_UNITS = [
  { path: NUMBER_LINE_UNIT, tool: 'number-line' },
  { path: TILES_UNIT, tool: 'algebra-tiles' },
  { path: GRAPH_UNIT, tool: 'graph-plotter' },
];

for (const { path, tool } of TOOL_UNITS) {
  test.describe(`${tool} in ${path}`, () => {
    test('has a Try it prompt straight before it, and the script builds it with an instruction', async ({ page }) => {
      await page.goto(path);
      const box = page.locator(`.manip[data-manip="${tool}"]`);
      await expect(box).toHaveCount(1);
      await expect(box).toHaveClass(/manip-ready/);
      await expect(box.locator('> .manip-help')).toBeVisible();
      const prompt = page.locator(`p.try-it:has(+ .manip[data-manip="${tool}"])`);
      await expect(prompt).toHaveCount(1);
      await expect(prompt).toContainText('Try it');
    });

    test('passes axe in use (light and dark) and fits a 320px screen, with 44px controls', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(path);
      const box = page.locator(`.manip[data-manip="${tool}"]`);
      await box.scrollIntoViewIfNeeded();
      expect(await axeViolations(page)).toEqual([]);
      await page.emulateMedia({ colorScheme: 'dark' });
      expect(await axeViolations(page)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      const rect = (await box.boundingBox())!;
      expect(rect.x + rect.width).toBeLessThanOrEqual(320);
      for (const control of await box.locator('button, input[type="number"]').all()) {
        expect((await control.boundingBox())!.height, (await control.getAttribute('aria-label')) ?? 'control').toBeGreaterThanOrEqual(44);
      }
    });

    test.describe('without JavaScript', () => {
      test.use({ javaScriptEnabled: false });
      test('the plain sentence shows instead', async ({ page }) => {
        await page.goto(path);
        const sentence = page.locator(`.manip[data-manip="${tool}"] > p`);
        await expect(sentence).toBeVisible();
        expect((await sentence.textContent())!.length).toBeGreaterThan(30);
      });
    });
  });
}

test('number line in y7-negatives-calc: keys cross zero into the negatives, said in words; Go to 0; click; button names', async ({ page }) => {
  await page.goto(NUMBER_LINE_UNIT);
  const tool = page.locator('.manip[data-manip="number-line"]');
  const slider = tool.getByRole('slider');
  await expect(slider).toHaveAttribute('aria-valuenow', '-2');
  await expect(slider).toHaveAttribute('aria-valuetext', 'minus 2');
  await slider.focus();
  await page.keyboard.press('Home');
  await expect(slider).toHaveAttribute('aria-valuenow', '-10');
  await page.keyboard.press('ArrowRight');
  await expect(tool.locator('.manip-say')).toHaveText('The marker is on minus 9, 9 to the left of zero.');
  await expect(tool.getByRole('button', { name: 'Hop back 1' })).toHaveText(`${MINUS}1`);
  await expect(tool.getByRole('button', { name: 'Hop on 1' })).toHaveText('+1');
  await tool.getByRole('button', { name: 'Go to 0' }).click();
  await expect(slider).toHaveAttribute('aria-valuenow', '0');
  await expect(tool.locator('.manip-say')).toContainText('exactly on zero');
  await tool.getByRole('button', { name: 'Hop on 1' }).click();
  await expect(slider).toHaveAttribute('aria-valuenow', '1');
  await slider.focus();
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuenow', '10');
  await expect(tool.locator('.nl-label').first()).toHaveText(`${MINUS}10`);
  const box = (await slider.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height / 2);
  await expect(slider).toHaveAttribute('aria-valuenow', '0');
  await expect(tool.locator('.manip-say')).toContainText('Moved to');
  await expect(slider).toBeFocused();
});

test('number line in y7-negatives-calc: on a phone the labels render at 14px or more', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(NUMBER_LINE_UNIT);
  const size = await page.locator('.nl-label:not(.nl-label-minor)').first().evaluate((el) => {
    const svg = el.closest('svg')!;
    return parseFloat(getComputedStyle(el).fontSize) * (svg.getBoundingClientRect().width / svg.viewBox.baseVal.width);
  });
  expect(size).toBeGreaterThanOrEqual(14);
});

test('algebra tiles in y7-solve-linear: the same step on both sides solves 2x + 3 = 11, by keyboard, said in words', async ({ page }) => {
  await page.goto(TILES_UNIT);
  const tool = page.locator('.manip[data-manip="algebra-tiles"]');
  const total = tool.locator('.manip-total');
  await expect(total).toContainText('2x + 3 = 11');
  await expect(tool.locator('.at-left .at-x')).toHaveCount(2);
  await expect(tool.locator('.at-left .at-one')).toHaveCount(3);
  await expect(tool.locator('.at-right .at-one')).toHaveCount(11);
  await expect(tool.locator('.at-left')).toHaveAttribute('aria-label', 'Left side: 2 x tiles and 3 one tiles');
  const pairs: [string, string][] = [['+1', 'Add 1 to both sides'], [`${MINUS}1`, 'Take 1 from both sides'], ['+x', 'Add x to both sides'], [`${MINUS}x`, 'Take x from both sides'], ['÷2', 'Divide both sides by 2']];
  for (const [text, name] of pairs) await expect(tool.getByRole('button', { name, exact: true })).toHaveText(text);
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

test('algebra tiles in y7-solve-linear: a step that cannot be shared equally is refused out loud, and negative counts are dashed with a minus sign', async ({ page }) => {
  await page.goto(TILES_UNIT);
  const tool = page.locator('.manip[data-manip="algebra-tiles"]');
  await tool.getByRole('button', { name: 'Divide both sides by 2' }).click();
  await expect(tool.locator('.manip-say')).toContainText('cannot divide both sides by 2');
  await expect(tool.locator('.manip-total')).toContainText('2x + 3 = 11');
  for (let i = 0; i < 4; i += 1) await tool.getByRole('button', { name: 'Take 1 from both sides' }).click();
  await expect(tool.locator('.at-left .at-one.at-neg')).toHaveText(`${MINUS}1`);
  await expect(tool.locator('.at-left')).toHaveAttribute('aria-label', 'Left side: 2 x tiles and minus 1 one tile');
  expect(await tool.locator('.at-left .at-neg').evaluate((el) => getComputedStyle(el).borderTopStyle)).toBe('dashed');
});

test('algebra tiles in y7-solve-linear: the sides stack on a phone with the equals sign between, and side by side on a wide screen', async ({ page }) => {
  await page.goto(TILES_UNIT);
  const tool = page.locator('.manip[data-manip="algebra-tiles"]');
  for (const width of [320, 375, 480]) {
    await page.setViewportSize({ width, height: 800 });
    const left = (await tool.locator('.at-left').boundingBox())!;
    const equals = (await tool.locator('.at-equals').boundingBox())!;
    const right = (await tool.locator('.at-right').boundingBox())!;
    expect(equals.y, `${width}px: = under the left side`).toBeGreaterThanOrEqual(left.y + left.height - 1);
    expect(right.y, `${width}px: right under the =`).toBeGreaterThanOrEqual(equals.y + equals.height - 1);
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

test('graph plotter in y8-straight-line-graphs: m and c draw the line, it is described in words, and the trace reads off points', async ({ page }) => {
  await page.goto(GRAPH_UNIT);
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
  await expect(tool.locator('label[for^="gp-x-"]')).toHaveText('Trace along the line: x = 0');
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

test('graph plotter in y8-straight-line-graphs: the line is drawn between the right points, and a value outside the axes is clamped out loud', async ({ page }) => {
  await page.goto(GRAPH_UNIT);
  const tool = page.locator('.manip[data-manip="graph-plotter"]');
  await tool.getByLabel('m (gradient)').fill('1');
  await tool.getByLabel('c (y-intercept)').fill('0');
  const [x1, y1, x2, y2] = await tool.locator('.gp-line').evaluate((el) => ['x1', 'y1', 'x2', 'y2'].map((a) => Number(el.getAttribute(a))));
  expect(x2).toBeGreaterThan(x1);
  expect(y2).toBeLessThan(y1);
  await tool.getByLabel('m (gradient)').fill('9');
  const note = tool.locator('.gp-note').first();
  await expect(note).toHaveText(`The plotter goes from ${MINUS}6 to 6, so m is set to 6.`);
  await expect(tool.getByLabel('m (gradient)')).toHaveValue('6');
  await expect(tool.locator('.manip-say')).toContainText('so m is set to 6.');
  await tool.getByLabel('m (gradient)').fill('3');
  await expect(note).toBeHidden();
  await tool.getByLabel('c (y-intercept)').fill('-9');
  await expect(tool.locator('.gp-note').nth(1)).toHaveText(`The plotter goes from ${MINUS}6 to 6, so c is set to ${MINUS}6.`);
  expect(await tool.locator('.manip-total').textContent()).not.toMatch(/ {2}/);
  expect(await tool.locator('.manip-say').textContent()).not.toMatch(/ {2}/);
  await expect(tool.locator('.gp-field-wide + .manip-points')).toHaveCount(1);
});

test('graph plotter in y8-straight-line-graphs: on a phone the labels are 14px or more and every second number is labelled', async ({ page }) => {
  for (const width of [320, 375]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(GRAPH_UNIT);
    const size = await page.locator('.gp-label:not(.gp-label-minor)').first().evaluate((el) => {
      const svg = el.closest('svg')!;
      return parseFloat(getComputedStyle(el).fontSize) * (svg.getBoundingClientRect().width / svg.viewBox.baseVal.width);
    });
    expect(size, `${width}px graph label`).toBeGreaterThanOrEqual(14);
    expect(await page.locator('.gp-label-minor').first().evaluate((el) => getComputedStyle(el).display)).toBe('none');
  }
});
