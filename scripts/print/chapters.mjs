// The order and numbers of the chapters. Nothing here is stored: the order comes from the topic graph, so a new base topic
// renumbers the chapters and each print run is an edition.

/** Live topics in course order: base of the pyramid first (layer), then alphabetical by title. The books are for English GCSE, so no International GCSE topic. */
export function chapterOrder(graph) {
  return [...graph.values()]
    .filter((t) => t.status === 'live' && !t.internationalOnly)
    .sort((a, b) => a.layer - b.layer || a.title.localeCompare(b.title));
}

/**
 * The chapter list: every live topic, then the mixed-practice papers. Each gets a number from 1.
 * `tier: 'foundation'` keeps only the Foundation topics (tier 'F'); order and layers still come from the whole graph.
 */
// tier 'higher' keeps the Higher topics (tier H) in full and, for each Foundation topic in higherParts, a short chapter (kind 'part')
// of just its Higher material. Order and layers always come from the whole graph.
export function buildChapters(graph, papers, { tier = null, higherParts = new Set() } = {}) {
  const inBook = (t) => (tier === 'foundation' ? t.tier === 'F' : tier === 'higher' ? t.tier === 'H' || higherParts.has(t.id) : true);
  const entries = [
    ...chapterOrder(graph).filter(inBook).map((t) => {
      const part = tier === 'higher' && t.tier === 'F';
      return { id: t.id, title: t.title, kind: part ? 'part' : 'topic', words: part ? [] : t.words ?? [] };
    }),
    ...papers.map((p) => ({ id: p.id, title: p.shortTitle ?? p.title, kind: 'paper', words: [] })),
  ];
  return entries.map((e, i) => ({ ...e, num: i + 1 }));
}

/** "fractions.html#top" -> "fractions". Anything that is not a plain page in the book gives null. */
export function hrefToId(href) {
  // Built pages link to the served address ("fractions", "./"); sources link to the file.
  const address = (href ?? '').replace(/^\.\/(?=$|#)/, 'index');
  const m = /^([a-z0-9-]+)(?:\.html)?(?:#.*)?$/.exec(address);
  return m ? m[1] : null;
}
