// Layout measurements shared by the book specs. Each one runs inside the page and returns plain numbers or messages,
// so a failing test says what is wrong and where.
import type { Page } from '@playwright/test';

export interface ChromeOffset {
  control: string;
  pixelsRightOfContent: number;
}

// The bits of page chrome book.mjs adds above the lesson: Reading options, "On this page" and the fast-route bar.
// For each one that is on the page, how far its first visible control starts to the right of the content's left edge
// (negative: it sticks out to the left). The content's left edge is the inside of the first .wrap in the first
// section after Reading options, or of that section itself when it has no .wrap.
export function chromeOffsetsFromContent(page: Page): Promise<ChromeOffset[]> {
  return page.evaluate(() => {
    const tools = document.querySelector('main > .read-tools');
    if (!tools) throw new Error('no Reading options on this page');
    let content = tools.nextElementSibling;
    while (content && (!content.matches('section, nav') || content.getBoundingClientRect().height === 0)) content = content.nextElementSibling;
    if (!content) throw new Error('no section after Reading options');
    const column = content.querySelector(':scope > .wrap') ?? content;
    const columnStyle = getComputedStyle(column);
    const contentLeft = column.getBoundingClientRect().left + parseFloat(columnStyle.borderLeftWidth) + parseFloat(columnStyle.paddingLeft);
    const controls: Array<[string, string]> = [
      ['Reading options', 'main > .read-tools > summary'],
      ['On this page', 'main > .toc > summary'],
      ['Fast route', 'main > .fast-route'],
    ];
    return controls.flatMap(([control, selector]) => {
      const box = document.querySelector(selector);
      if (!box || box.getBoundingClientRect().width === 0) return [];
      const style = getComputedStyle(box);
      const left = box.getBoundingClientRect().left + (box.matches('summary') ? 0 : parseFloat(style.paddingLeft));
      return [{ control, pixelsRightOfContent: Math.round(left - contentLeft) }];
    });
  });
}
