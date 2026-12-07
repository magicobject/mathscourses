// Layout measurements shared by the book specs. Each one runs inside the page and returns plain numbers or messages,
// so a failing test says what is wrong and where.
import type { Page } from '@playwright/test';

export interface ChromeOffset {
  control: string;
  pixelsRightOfContent: number;
}

// The bits of page chrome book.mjs adds above the lesson: Reading options, "On this page" and the fast-route bar.
// KS3 unit pages put Reading options and "On this page" on one row (inside .ks3-controls); "On this page" then starts to the
// right of Reading options on purpose, so only the first control on a row is measured.
// For each one that is on the page, how far its first visible control starts to the right of the content's left edge
// (negative: it sticks out to the left). The content's left edge is the inside of the first .wrap in the first
// section after Reading options, or of that section itself when it has no .wrap.
export function chromeOffsetsFromContent(page: Page): Promise<ChromeOffset[]> {
  return page.evaluate(() => {
    const tools = document.querySelector('main > .read-tools, main > .ks3-controls > .read-tools');
    if (!tools) throw new Error('no Reading options on this page');
    let content = (tools.closest('.ks3-controls') ?? tools).nextElementSibling;
    while (content && (!content.matches('section, nav') || content.getBoundingClientRect().height === 0)) content = content.nextElementSibling;
    if (!content) throw new Error('no section after Reading options');
    const column = content.querySelector(':scope > .wrap') ?? content;
    const columnStyle = getComputedStyle(column);
    const contentLeft = column.getBoundingClientRect().left + parseFloat(columnStyle.borderLeftWidth) + parseFloat(columnStyle.paddingLeft);
    const controls: Array<[string, string]> = [
      ['Reading options', 'main > .read-tools > summary, main > .ks3-controls > .read-tools > summary'],
      ['On this page', 'main > .toc > summary, main > .ks3-controls > .toc > summary'],
      ['Fast route', 'main > .fast-route'],
    ];
    const readingOptionsBox = document.querySelector(controls[0][1])?.getBoundingClientRect();
    return controls.flatMap(([control, selector]) => {
      const box = document.querySelector(selector);
      if (!box || box.getBoundingClientRect().width === 0) return [];
      // Only inside .ks3-controls, and only when it really is on Reading options' row: then it must start at or after the
      // right edge of Reading options instead of at the content edge. Everywhere else the full left-edge check applies.
      const boxRect = box.getBoundingClientRect();
      const sharesRowWithReadingOptions = control === 'On this page' && box.closest('.ks3-controls') !== null && readingOptionsBox !== undefined && Math.abs(boxRect.top - readingOptionsBox.top) < 4;
      if (sharesRowWithReadingOptions) {
        if (boxRect.left < readingOptionsBox.right) throw new Error(`On this page starts at ${boxRect.left}px, inside Reading options (which ends at ${readingOptionsBox.right}px)`);
        return [];
      }
      const style = getComputedStyle(box);
      const left = box.getBoundingClientRect().left + (box.matches('summary') ? 0 : parseFloat(style.paddingLeft));
      return [{ control, pixelsRightOfContent: Math.round(left - contentLeft) }];
    });
  });
}
