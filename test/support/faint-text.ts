import type { Locator } from '@playwright/test';

/** Text (::before and ::after labels included, which axe skips) below 4.5:1 on the background it sits on, inside one question. */
export async function faintText(question: Locator) {
  return question.evaluate((root) => {
    const rgba = (css: string) => (css.match(/[\d.]+/g) ?? []).map(Number);
    const behind = (start: Element) => {
      for (let node: Element | null = start; node; node = node.parentElement) {
        const [r, g, b, a = 1] = rgba(getComputedStyle(node).backgroundColor);
        if (a > 0.99) return [r!, g!, b!];
      }
      return rgba(getComputedStyle(document.body).backgroundColor).slice(0, 3);
    };
    const light = ([r, g, b]: number[]) => {
      const [x, y, z] = [r!, g!, b!].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * x! + 0.7152 * y! + 0.0722 * z!;
    };
    const ratio = (a: number[], b: number[]) => { const [hi, lo] = [light(a), light(b)].sort((p, q) => q - p); return (hi! + 0.05) / (lo! + 0.05); };
    const faint: string[] = [];
    for (const node of [root, ...root.querySelectorAll('*')]) {
      if (!node.checkVisibility() || node.closest('svg, .sr, .sr-only') || (node as HTMLButtonElement).disabled) continue;
      const style = getComputedStyle(node);
      const typed = node instanceof HTMLInputElement && node.type === 'text' ? node.value : '';
      const own = [...node.childNodes].filter((child) => child.nodeType === 3).map((child) => child.textContent!.trim()).join('');
      const labels = (['::before', '::after'] as const).map((part) => {
        const made = getComputedStyle(node, part);
        return [/^"(.+)"/.exec(made.content)?.[1]?.trim() ?? '', made.color] as const;
      });
      for (const [words, colour] of [[own || typed, style.color], ...labels] as const) {
        // The question number (white on a coloured circle) is the same in light and dark: not this test's subject.
        if (!words || node.classList.contains('qnum')) continue;
        const found = ratio(rgba(colour).slice(0, 3), behind(node));
        if (found < 4.5) faint.push(`${node.className || node.tagName} "${words.slice(0, 30)}" ${found.toFixed(2)}`);
      }
    }
    return faint;
  });
}
