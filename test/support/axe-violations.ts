import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

// WCAG 2.1 A and AA rules (colour contrast included). One helper for both accessibility specs: the main site's pages
// (test/accessibility-site.spec.ts) and the course books (test/accessibility.spec.ts).
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

/** The axe violations on the page as it stands now, one line each, leaving out the rule ids in `ignore`. */
export async function violations(page: Page, ignore: string[] = []) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations
    .filter((v) => !ignore.includes(v.id))
    .map((v) => `${v.id}: ${v.help} (${v.nodes.length}) ${v.nodes[0]?.target.join(' ')}`);
}
