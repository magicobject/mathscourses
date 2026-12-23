// Everything on the University Maths pages that is made from the subject list (src/book/university/subjects.mjs): the
// map, its diagram, the year lists, and the "needs" and "leads to" lines. Pure functions, no file access, so
// test-unit/university.test.mjs can test each one. scripts/build-university.mjs puts them on the pages.

import { frame, rect, text } from '../src/book/alevel/term-figures/draw.mjs';

/** Checks what buildGraph (scripts/book-lib.mjs) does not: the vocabulary, the years, and that nothing needs a later subject. */
export function checkSubjects(subjects, { strands, statuses, bands }) {
  const firstYearOf = new Map(subjects.map((subject) => [subject.id, subject.years[0]]));
  for (const subject of subjects) {
    const { id, title, years: [first, last], status, strand, needs, question, about, band } = subject;
    const fail = (problem) => { throw new Error(`university subjects: "${id}" ${problem}`); };
    if (!/^[a-z]+(-[a-z]+)*$/.test(id)) fail('must have a lower-case, hyphenated id');
    if (!title || !question || !about) fail('needs a title, a question and an about paragraph');
    if (/[&<>]/.test(question)) fail('has HTML in its question, which must be plain text');
    if (!(first >= 1 && first <= last && last <= 4)) fail(`has impossible years ${first} to ${last}`);
    if (!(status in statuses)) fail(`has unknown status "${status}"`);
    if (!(strand in strands)) fail(`has unknown strand "${strand}"`);
    if (band !== undefined && !(band in bands)) fail(`has unknown band "${band}"`);
    for (const need of needs) if (firstYearOf.get(need) > first) fail(`needs "${need}", which is usually met later`);
  }
}

/** The band of the map a subject is shown in: its own `band` if it has one, otherwise the first that holds its years. */
export function bandOf(subject, bands) {
  if (subject.band !== undefined) return subject.band;
  const found = Object.keys(bands).find((band) => bands[band].holds(subject.years));
  if (!found) throw new Error(`university subjects: "${subject.id}" fits no band of the map`);
  return Number(found);
}

/** "Year 1", "Year 2 or 3", "Years 1 to 3". */
export function yearsLabel([first, last]) {
  if (first === last) return `Year ${first}`;
  return last === first + 1 ? `Year ${first} or ${last}` : `Years ${first} to ${last}`;
}

/** A subject's own page when it has one, otherwise its paragraph on the map: every name leads somewhere useful. */
export const subjectHref = (subject) => (subject.status === 'live' ? `${subject.id}.html` : `map.html#${subject.id}`);
const subjectLink = (subject) => `<a href="${subjectHref(subject)}">${subject.title}</a>`;
const linksTo = (ids, graph) => ids.map((id) => subjectLink(graph.get(id))).join(', ');

const needsText = (subject, graph) => (subject.needs.length ? linksTo(subject.needs, graph) : subject.needsNote ?? 'nothing beyond school maths');
const leadsToText = (subject, graph) => (subject.unlocks.length ? linksTo(subject.unlocks, graph) : 'further study in the same area');

/** On a subject page: what it needs and what it leads to. */
export function renderNeedsAndLeadsTo(subject, graph) {
  return `<dl class="uni-links">
      <dt>It stands on</dt><dd>${needsText(subject, graph)}</dd>
      <dt>It leads to</dt><dd>${leadsToText(subject, graph)}</dd>
    </dl>
    <p>Both lists are a guide, because each university arranges its courses in its own way. <a href="map.html">See the whole map</a>.</p>`;
}

/** When a subject is met and whether it is compulsory. `requirement` is the subject's id in STATUSES. */
export const renderWhen = (subject, statuses) => `<p class="uni-when">${yearsLabel(subject.years)}, ${statuses[subject.requirement]}</p>`;

/** One band of the map: a paragraph for every subject, each with an id that the "needs" and "leads to" links use. */
export function renderBand(band, graph, statuses) {
  return [...graph.values()].filter((subject) => subject.part === band).map((subject) => `<article class="uni-subject strand-${subject.strand}" id="${subject.id}">
        <h3>${subject.title} <span class="chip chip-${subject.strand}">${subject.strandName}</span></h3>
        <p class="uni-question">${subject.question}</p>
        <p>${subject.about}</p>
        ${renderWhen(subject, statuses)}
        <details class="uni-needs"><summary>What it needs and leads to</summary><p><b>Needs:</b> ${needsText(subject, graph)}. <b>Leads to:</b> ${leadsToText(subject, graph)}.</p></details>${subject.status === 'live' ? `
        <p><a class="uni-more" href="${subject.id}.html">Try a taste of it: ${subject.title}</a></p>` : ''}
      </article>`).join('\n      ');
}

/** The year-1 subjects for the home page, each with the question it answers. */
export function renderFirstYearList(graph) {
  const items = [...graph.values()].filter((subject) => subject.part === 1)
    .map((subject) => `<li><b>${subjectLink(subject)}</b>${subject.status === 'live' ? ' <span class="chip chip-other-book">Try a taste</span>' : ''}<br>${subject.question}</li>`);
  return `<ul class="uni-list">\n      ${items.join('\n      ')}\n    </ul>`;
}

/** The glossary filter's choices: only the areas that have words so far, so choosing one never shows an empty page. */
export function renderAreaOptions(glossary, strands) {
  return Object.keys(strands).filter((id) => glossary.some((entry) => entry.strand === id))
    .map((id) => `<option value="${id}">${strands[id].name}</option>`).join('\n        ');
}

// ---------- the diagram ----------

const DIAGRAM = { width: 760, boxWidth: 300, boxHeight: 54, rowGap: 18, top: 60, margin: 10 };
const MAX_LETTERS_PER_LINE = 26;

/** Splits a title into lines short enough for a box of the diagram. */
export function titleLines(title) {
  const lines = [''];
  for (const word of title.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (longer.length <= MAX_LETTERS_PER_LINE) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/**
 * How year 1 feeds year 2: two columns of boxes, with a line from each year-2 subject to the year-1 subjects it needs.
 * The same facts are in words in the "Needs" line of every subject on the map, and the description says so.
 */
export function renderFirstTwoYearsDiagram(graph) {
  const { width, boxWidth, boxHeight, rowGap, top, margin } = DIAGRAM;
  const [firstYear, secondYear] = [1, 2].map((band) => [...graph.values()].filter((subject) => subject.part === band));
  const rowHeight = boxHeight + rowGap;
  const rowCount = Math.max(firstYear.length, secondYear.length);
  const middleOf = (column, index) => top + ((rowCount - column.length) * rowHeight) / 2 + index * rowHeight + boxHeight / 2;
  const firstYearRows = new Map(firstYear.map((subject, index) => [subject.id, middleOf(firstYear, index)]));
  const rightEdge = margin + boxWidth;
  const leftEdge = width - margin - boxWidth;

  const links = secondYear.flatMap((subject, index) => subject.needs.filter((need) => firstYearRows.has(need)).map((need) => ({ subject, need, from: firstYearRows.get(need), to: middleOf(secondYear, index) })));
  const lines = links.map(({ from, to }) => `<line class="uni-link" x1="${rightEdge}" y1="${from}" x2="${leftEdge}" y2="${to}"/><circle class="uni-link-end" cx="${leftEdge}" cy="${to}" r="5"/>`).join('');
  const linksInWords = secondYear.map((subject) => {
    const needed = links.filter((link) => link.subject === subject).map(({ need }) => graph.get(need).title);
    return needed.length ? `${subject.title} needs ${needed.join(' and ')}. ` : '';
  }).join('');

  const boxesOf = (column, left) => column.map((subject, index) => {
    const middle = middleOf(column, index);
    const words = titleLines(subject.title);
    return rect(left, middle - boxHeight / 2, boxWidth, boxHeight, { fill: 'var(--white)' })
      + words.map((line, row) => text(left + boxWidth / 2, middle + 7 + (row - (words.length - 1) / 2) * 22, line, { cls: 'small' })).join('');
  }).join('');
  const headings = text(margin + boxWidth / 2, 34, 'Year 1', { cls: 'big' }) + text(leftEdge + boxWidth / 2, 34, 'Year 2', { cls: 'big' });
  const description = `Two columns of boxes, year 1 subjects on the left and year 2 subjects on the right, with lines joining each year 2 subject to what it needs. ${linksInWords}The same links are in words under each subject below.`;
  const picture = frame('university-map', 'How year 1 feeds year 2', description, headings + lines + boxesOf(firstYear, margin) + boxesOf(secondYear, leftEdge), { width, height: top + rowCount * rowHeight });
  return `<figure class="figure-lg uni-map-figure">${picture}<figcaption>How year 1 feeds year 2. A line means &ldquo;is needed for&rdquo;. The same links are in words under each subject below.</figcaption></figure>`;
}
