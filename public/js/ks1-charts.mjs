// Tally charts, pictograms, block diagrams and tables, drawn from the same counts, so a chart can never disagree with its
// question. Pure string functions, no DOM. A description says what is drawn (bundles and lines, pictures, blocks) and
// never a total across rows.

export const CHART_KINDS = ['tally', 'pictogram', 'blocks', 'table'];
export const MOST_IN_ROW = 10;
/** A tally packs 5 into a bundle, so its row holds more. */
export const MOST_IN_TALLY = 20;

const ROW = 44;
const LABEL = 90;

const text = (x, y, words) => `<text class="ks1-chart-name" x="${x}" y="${y}" dominant-baseline="central">${words}</text>`;

/** "fives and ones" for a tally: 7 is 1 bundle of 5 and 2 single lines. */
export function tallyWords(count) {
  const bundles = Math.floor(count / 5);
  const lines = count % 5;
  const parts = [];
  if (bundles) parts.push(`${bundles} ${bundles === 1 ? 'bundle' : 'bundles'} of 5`);
  if (lines) parts.push(`${lines} single ${lines === 1 ? 'line' : 'lines'}`);
  return parts.join(' and ') || 'no lines';
}

function tallyMarks(count, y) {
  let marks = '';
  for (let i = 0; i < count; i += 1) {
    const bundle = Math.floor(i / 5);
    const place = i % 5;
    const left = LABEL + bundle * 62;
    marks += place === 4
      ? `<line class="ks1-tally" x1="${left - 4}" y1="${y + 12}" x2="${left + 42}" y2="${y - 12}"/>`
      : `<line class="ks1-tally" x1="${left + place * 12}" y1="${y - 14}" x2="${left + place * 12}" y2="${y + 14}"/>`;
  }
  return marks;
}

// Past 5, a row is told in fives, as a tally is, so the words never hand over the number to type.
const inFives = (count, one, many) => (count > 5 ? `5 ${many} and ${count - 5} more` : `${count} ${count === 1 ? one : many}`);

const ROW_WORDS = {
  tally: tallyWords,
  pictogram: (count) => inFives(count, 'picture', 'pictures'),
  blocks: (count) => inFives(count, 'block', 'blocks'),
  table: (count) => `${count}`,
};

/** A chart of `rows` ([name, count]) with the box it needs and its description. */
export function chartShapes(kind, rows) {
  if (!CHART_KINDS.includes(kind)) throw new Error(`chart: unknown kind "${kind}"`);
  if (!rows.length || rows.length > 5) throw new Error(`chart: 1 to 5 rows, got ${rows.length}`);
  const most = kind === 'tally' ? MOST_IN_TALLY : MOST_IN_ROW;
  const body = rows.map(([name, count], index) => {
    if (!name || !Number.isInteger(count) || count < 0 || count > most) throw new Error(`chart: ${name} must be 0 to ${most}`);
    const y = index * ROW + ROW / 2 + 2;
    const places = Array.from({ length: count }, (_, i) => i);
    const drawn = kind === 'tally' ? tallyMarks(count, y)
      : kind === 'pictogram' ? places.map((i) => `<circle class="ks1-chart-picture" cx="${LABEL + 12 + i * 25}" cy="${y}" r="10"/>`).join('')
        : kind === 'blocks' ? places.map((i) => `<rect class="ks1-chart-block" x="${LABEL + i * 25}" y="${y - 13}" width="25" height="26"/>`).join('')
          : `<text class="ks1-chart-name" x="${LABEL + 20}" y="${y}" dominant-baseline="central">${count}</text>`;
    return `<rect class="ks1-chart-row" x="2" y="${index * ROW + 2}" width="${LABEL + 256}" height="${ROW}"/>${text(10, y, name)}${drawn}`;
  }).join('');
  const lead = { tally: 'A tally chart.', pictogram: 'A pictogram. 1 picture means 1.', blocks: 'A block diagram.', table: 'A table.' }[kind];
  const desc = `${lead} ${rows.map(([name, count]) => `${name}: ${ROW_WORDS[kind](count)}.`).join(' ')}`;
  return { body, width: LABEL + 260, height: rows.length * ROW + 4, desc };
}
