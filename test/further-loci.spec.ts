import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Page } from '@playwright/test';
import { test, expect } from './support/fixtures';

// The Further Pure engine, build step E4 (docs/further-pure-engine-design.md): loci figures drawn by argand() (circle, ray, line,
// bisector, wedge, shaded regions). No Further topic page uses them yet, so the figures are put into the real hub page by the test
// (the response is changed in flight): nothing is added to the site, and the code under test is the shipped figure-lib.mjs and CSS.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const HUB = '/courses/further-pure/';

// Each figure is drawn by the same module the build uses, in a child Node process (it is an ES module).
const figureModule = pathToFileURL(join(__dirname, '../src/book/further/figure-lib.mjs')).href;
const FIGURES: string[] = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
  import { argand } from ${JSON.stringify(figureModule)};
  const frame = { re: [-3, 5], im: [-3, 4] };
  const meta = (id, desc) => ({ id, title: 'A locus on an Argand diagram', desc });
  const figures = [
    argand(frame).circle([1, 0], 2, { strict: true, shade: 'inside', label: '|z - 1| < 2' })
      .svg(meta('loci-circle', 'Axes marked Re and Im with the same scale on both, a dashed circle and the region inside it shaded.')),
    argand(frame).circle([5, 0], 2, { shade: 'outside', label: '|z - 5| >= 2' })
      .svg(meta('loci-circle-cut', 'Axes marked Re and Im, part of a solid circle at the right-hand edge and the region outside it shaded.')),
    argand(frame).ray([1, 0], Math.PI / 4, { label: 'arg(z - 1) = pi/4' }).line({ re: 3 }, { shade: 'right', label: 'Re z >= 3' })
      .svg(meta('loci-ray-line', 'Axes marked Re and Im, a half-line from an open dot and a vertical line with the region to its right shaded.')),
    argand(frame).line({ bisector: [[0, 0], [2, 2]] }, { strict: true, shade: 'second', label: '|z| < |z - 2 - 2i|' }).line({ im: -1 }, { label: 'Im z = -1' })
      .svg(meta('loci-bisector', 'Axes marked Re and Im, a dashed diagonal line with one side shaded and a solid horizontal line.')),
    argand(frame).wedge([-1, -1], Math.PI / 6, Math.PI / 3, { strict: true, label: 'pi/6 < arg(z + 1 + i) < pi/3' })
      .svg(meta('loci-wedge', 'Axes marked Re and Im, two dashed half-lines from an open dot and the region between them shaded.')),
    argand({ re: [-3, 5], im: [-3, 4] }).circle([5, 4], 1.5, { strict: true, label: '|z - 5 - 4i| < 1.5' }).circle([-3, -3], 1.5, { label: '|z + 3 + 3i| = 1.5' })
      .svg(meta('loci-corners', 'Axes marked Re and Im, parts of two circles in opposite corners of the picture.')),
  ];
  // The widest label the figure accepts, in the widest capital: it must still fit inside the picture.
  let widest = '';
  for (let length = 1; length < 80; length += 1) {
    try { argand(frame).circle([1, 0], 2, { strict: true, label: '< ' + 'W'.repeat(length) }); widest = '< ' + 'W'.repeat(length); } catch { break; }
  }
  figures.push(argand(frame).circle([1, 0], 2, { strict: true, label: widest }).svg(meta('loci-widest', 'Axes marked Re and Im, a dashed circle with a very wide label in the key below.')));
  process.stdout.write(JSON.stringify(figures));
`], { encoding: 'utf8' }));

const DEMO = `
<section class="ckw"><div class="wrap narrow">
  <h2>Loci figures</h2>
  ${FIGURES.map((figure) => `<figure class="figure">${figure}</figure>`).join('\n  ')}
</div></section>`;

async function openDemo(page: Page) {
  await page.route(`**${HUB}`, async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace('</main>', `${DEMO}</main>`);
    await route.fulfill({ response, body: html });
  });
  await page.goto(HUB);
}

async function violations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}

test.describe('loci figures in a real page', () => {
  test('there are seven figures, each with a title, a description and no third-party request', async ({ page }) => {
    const outside: string[] = [];
    page.on('request', (request) => { if (!request.url().startsWith('http://localhost') && !request.url().startsWith('data:')) outside.push(request.url()); });
    await openDemo(page);
    const figures = page.locator('svg.argand');
    await expect(figures).toHaveCount(7);
    for (let index = 0; index < 7; index += 1) {
      await expect(figures.nth(index)).toHaveAttribute('role', 'img');
      await expect(figures.nth(index).locator('title')).toHaveText('A locus on an Argand diagram');
      expect((await figures.nth(index).locator('desc').textContent()) ?? '').toMatch(/Axes marked Re and Im/);
    }
    expect(outside).toEqual([]);
  });

  test('a strict boundary is dashed and a solid one is not, and every dashed one has its words in the legend beside a dashed sample', async ({ page }) => {
    await openDemo(page);
    const report = await page.evaluate(() => [...document.querySelectorAll('svg.argand')].map((svg) => ({
      loci: [...svg.querySelectorAll('.argand-locus')].map((locus) => ({
        strict: (locus as SVGGElement).dataset.strict,
        dashes: [...locus.querySelectorAll('.curve, .curve-b')].map((shape) => getComputedStyle(shape).strokeDasharray),
      })),
      legend: [...svg.querySelectorAll('.argand-legend')].map((row) => ({
        strict: (row as SVGGElement).dataset.strict,
        sample: getComputedStyle(row.querySelector('line') as SVGLineElement).strokeDasharray,
        words: row.querySelector('text')?.textContent ?? '',
      })),
    })));
    expect(report.length).toBe(7);
    for (const figure of report) {
      expect(figure.loci.length).toBeGreaterThan(0);
      for (const locus of figure.loci) {
        expect(locus.dashes.length).toBeGreaterThan(0);
        for (const dash of locus.dashes) {
          if (locus.strict === 'true') expect(dash).not.toBe('none'); else expect(dash).toBe('none');
        }
      }
      // Dashing is never the only cue: every dashed boundary in the picture has a legend row with words and a dashed sample.
      const strictLoci = figure.loci.filter((locus) => locus.strict === 'true').length;
      const strictRows = figure.legend.filter((row) => row.strict === 'true');
      expect(strictRows.length).toBe(strictLoci);
      for (const row of strictRows) { expect(row.words.trim()).not.toBe(''); expect(row.sample).not.toBe('none'); }
      for (const row of figure.legend.filter((entry) => entry.strict === 'false')) expect(row.sample).toBe('none');
    }
  });

  test('the drawing is what the data says: a circle\'s radius and a vertical line\'s position, on the one scale', async ({ page }) => {
    await openDemo(page);
    const measured = await page.evaluate(() => {
      const svg = document.querySelectorAll('svg.argand')[0] as SVGSVGElement;
      const unit = Number(svg.dataset.unit);
      const circle = svg.querySelector('.argand-locus[data-kind="circle"] circle.curve-b') as SVGCircleElement;
      const origin = [...svg.querySelectorAll('line.axis')].map((axis) => [Number(axis.getAttribute('x1')), Number(axis.getAttribute('y1'))]);
      const second = document.querySelectorAll('svg.argand')[2] as SVGSVGElement;
      const vertical = second.querySelector('.argand-locus[data-kind="line"] line.curve') as SVGLineElement;
      const originSecond = second.querySelector('line.axis:nth-of-type(2), line.axis ~ line.axis') as SVGLineElement;
      return {
        unit, radius: Number(circle.getAttribute('r')), centreX: Number(circle.getAttribute('cx')), originX: origin[1][0],
        lineX: Number(vertical.getAttribute('x1')), secondUnit: Number(second.dataset.unit), secondOriginX: Number(originSecond.getAttribute('x1')),
      };
    });
    expect(measured.radius).toBeCloseTo(2 * measured.unit, 1);
    expect(measured.centreX - measured.originX).toBeCloseTo(1 * measured.unit, 1);
    expect(measured.lineX - measured.secondOriginX).toBeCloseTo(3 * measured.secondUnit, 1);
  });

  for (const width of [1280, 320]) {
    test(`at ${width}px wide every legend row is wholly inside its picture and the page does not scroll sideways`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await openDemo(page);
      const problems = await page.evaluate(() => {
        const found: string[] = [];
        document.querySelectorAll('svg.argand').forEach((svg, figureIndex) => {
          const view = (svg as SVGSVGElement).viewBox.baseVal;
          svg.querySelectorAll('.argand-legend').forEach((row) => {
            const box = (row as SVGGElement).getBBox();
            if (box.x < 0 || box.x + box.width > view.width || box.y < 0 || box.y + box.height > view.height) {
              found.push(`figure ${figureIndex}: "${row.textContent}" at ${Math.round(box.x)},${Math.round(box.y)} ${Math.round(box.width)}x${Math.round(box.height)} is outside 0,0 to ${view.width},${view.height}`);
            }
          });
          const outer = (svg as SVGSVGElement).getBoundingClientRect();
          if (outer.right > document.documentElement.clientWidth + 0.5) found.push(`figure ${figureIndex} is wider than the page`);
        });
        return found;
      });
      expect(problems).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), 'no sideways scroll').toBeLessThanOrEqual(width);
    });
  }

  test('no axe violations: light, dark, 1280px and 320px wide', async ({ page }) => {
    await openDemo(page);
    for (const [width, scheme] of [[1280, 'light'], [1280, 'dark'], [320, 'light'], [320, 'dark']] as const) {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme: scheme });
      expect(await violations(page), `${width} ${scheme}`).toEqual([]);
    }
  });
});
