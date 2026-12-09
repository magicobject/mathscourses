// How long one axe test may take. Axe is slow on long pages and a loaded machine runs tests two to ten times slower, so
// each tier is about ten times the slowest time measured on a 2-worker run (9 Dec 2026, 709 axe tests in 22.9 minutes).
// Only the pages that need more get more; everything else keeps the 60 s default. Never raise the default for all pages.
//   Glossaries: about 300 entries each, many with a diagram. Slowest: A-level at 320px, 31 s (normal width 24 s).
//   Further Pure topics: 100+ questions and figures. Slowest: 12.6 s at 320px.
const DEFAULT_AXE_TIMEOUT_MS = 60_000;
const FURTHER_PURE_AXE_TIMEOUT_MS = 120_000;
const GLOSSARY_AXE_TIMEOUT_MS = 300_000;

export function axeTimeoutMs(pagePath: string): number {
  if (pagePath.includes('glossary')) return GLOSSARY_AXE_TIMEOUT_MS;
  if (pagePath.startsWith('/courses/further-pure/')) return FURTHER_PURE_AXE_TIMEOUT_MS;
  return DEFAULT_AXE_TIMEOUT_MS;
}
