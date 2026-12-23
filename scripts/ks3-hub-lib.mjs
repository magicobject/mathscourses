// What the KS3 hub shows about its units, worked out from the unit data so it never describes something that is not there:
// the legend explains a chip only while a card carries it, the count under a year heading is a plain number once every
// unit is live, and the cards run in unit-number order with the "Ready for Year N?" check first.
// Used by scripts/build-ks3.mjs and tested in test-unit/ks3-hub.test.mjs.

/** A "Ready for Year 7?" entry check (`y7-ready`). "Ready for GCSE?" (`y9-ready-gcse`) closes a year, so it keeps its own number. */
const isEntryCheck = (unit) => /^y\d-ready$/.test(unit.id);

/** A year's units in the order the hub shows them: the entry check first, then by unit number. */
export function orderForHub(unitsInYear) {
  return [...unitsInYear].sort((a, b) => Number(isEntryCheck(b)) - Number(isEntryCheck(a)) || a.number - b.number);
}

/** "32 units" when every unit in the year is live, "11 of 32 units ready" while some are still being written. */
export function yearCountText(unitsInYear) {
  const liveCount = unitsInYear.filter((unit) => unit.status === 'live').length;
  return liveCount === unitsInYear.length ? `${unitsInYear.length} units` : `${liveCount} of ${unitsInYear.length} units ready`;
}

/**
 * The legend under the filter: one sentence for each chip some card carries, and nothing at all when no card has one.
 */
export function renderLegend(units) {
  const lines = [];
  if (units.some((unit) => unit.status !== 'live')) lines.push('<span class="ks3-key">Coming soon</span> units are being written.');
  if (units.some((unit) => unit.preview)) lines.push('<span class="ks3-key ks3-key-tag">Optional, GCSE topic</span> units are GCSE work. You can skip them and come back later.');
  return lines.length === 0 ? '' : `<section class="ks3-legend" aria-label="What the labels mean">
    <p>${lines.join(' ')}</p>
  </section>`;
}

/** "Ready for Year 7?" and "Ready for GCSE?" are check-ups, not lessons: the hub labels them so instead of with a strand. */
export const isCheckUp = (unit) => /^y\d-ready(-|$)/.test(unit.id);

/** [1, 2, 3, 5] as "1-3,5": the question numbers a card carries without listing every one. */
export function compactRanges(numbers) {
  const parts = [];
  for (let at = 0; at < numbers.length; at += 1) {
    let end = at;
    while (numbers[end + 1] === numbers[end] + 1) end += 1;
    parts.push(end === at ? String(numbers[at]) : `${numbers[at]}-${numbers[end]}`);
    at = end;
  }
  return parts.join(',');
}

/**
 * How many questions a built unit page has, and which of them (by number) are core. A heading that says "optional" makes
 * every question up to the next heading optional: they are GCSE work and do not count towards finishing the unit.
 * A question whose own text says "Optional, GCSE topic" relies on an optional section, so it is optional too (22 Dec 2026).
 */
export function countQuestions(html) {
  let optionalNow = false;
  let total = 0;
  const coreNumbers = [];
  for (const [, heading, question, questionText] of html.matchAll(/<h2[^>]*>(.*?)<\/h2>|(<div class="q"(?=[ >]))[^>]*>(?:\s*<p class="qtext"[^>]*>([\s\S]*?)<\/p>)?/g)) {
    if (heading !== undefined) { optionalNow = /optional|^Push it!/i.test(heading); continue; }
    if (question === undefined) continue;
    total += 1;
    const isMarkedOptional = questionText?.includes('Optional, GCSE topic') ?? false;
    if (!optionalNow && !isMarkedOptional) coreNumbers.push(total);
  }
  return { total, coreNumbers };
}
