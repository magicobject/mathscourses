import { test, expect } from './support/fixtures';
import { ALL_PAGES } from './support/pages';

// No page of this site may ask any other host for anything: no font, style, script, image or frame (the privacy page
// says so, and a child's IP address must not go to a third party). The shared fixture aborts such requests; this test
// watches for the attempt itself, so a page that tried and was blocked still fails.
const MAIN_PAGES = [...ALL_PAGES.map((sitePage) => sitePage.path), '/404.html', '/courses/gcse/audio-review.html'];

for (const path of MAIN_PAGES) {
  test(`${path} makes no request to any other host`, async ({ page, baseURL }) => {
    const ownHost = new URL(baseURL ?? 'http://localhost').host;
    const otherHosts: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (/^https?:$/.test(url.protocol) && url.host !== ownHost) otherHosts.push(url.host);
    });
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(otherHosts).toEqual([]);
    // The page's own text font is served from this site.
    const fontFamilies = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((face) => face.status === 'loaded').map((face) => face.family);
    });
    if (path !== '/courses/gcse/audio-review.html') expect(fontFamilies.length).toBeGreaterThan(0);
  });
}
