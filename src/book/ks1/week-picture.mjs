// The week as a list of its seven days, Monday first, for KS1 mission pages. Some days carry a word (today, party); with
// `hops`, an arrow goes from today to each other marked day. Pure functions returning { body, width, height, title, desc };
// src/book/ks1/figures.mjs wraps them as SVG and reads the page token. `desc` never counts the days between two marks.

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const ROW = 40;
const BOX = { left: 6, width: 160 };
const WORD_LEFT = { hops: 214, still: 182 }; // clear of the arrows, or close beside the box

/** @param {[string, string][]} marks each marked day and its word @param {{ hops?: boolean }} [options] */
export function weekShapes(marks, { hops = false } = {}) {
  const wordOf = new Map(marks);
  if (!marks.length || wordOf.size !== marks.length || marks.some(([day, word]) => !DAYS.includes(day) || !word)) throw new Error(`week: write Day=word for days of the week, got ${JSON.stringify(marks)}`);
  const today = marks.find(([, word]) => word === 'today')?.[0];
  if (hops && (!today || marks.length < 2)) throw new Error('week: hops go from today to another marked day');
  const middleOf = (day) => 6 + DAYS.indexOf(day) * ROW + ROW / 2;
  const right = BOX.left + BOX.width;
  const boxes = DAYS.map((day) => `<rect class="ks1-week-day${wordOf.has(day) ? ' ks1-week-marked' : ''}" x="${BOX.left}" y="${middleOf(day) - ROW / 2}" width="${BOX.width}" height="${ROW}"/>`);
  // The marked boxes are drawn last, so their thick outline is not covered by the next box.
  boxes.sort((a, b) => Number(a.includes('ks1-week-marked')) - Number(b.includes('ks1-week-marked')));
  const names = DAYS.map((day) => `<text class="ks1-pic-word" x="${BOX.left + 14}" y="${middleOf(day)}" dominant-baseline="central">${day}</text>`);
  const words = marks.map(([day, word]) => `<text class="ks1-pic-word" x="${hops ? WORD_LEFT.hops : WORD_LEFT.still}" y="${middleOf(day)}" dominant-baseline="central">${word}</text>`);
  const arrows = !hops ? [] : marks.filter(([day]) => day !== today).map(([day]) => {
    const way = Math.sign(middleOf(day) - middleOf(today));
    const [from, to] = [middleOf(today) + 6 * way, middleOf(day) - 2 * way];
    return `<path class="ks1-week-hop" d="M${right + 6} ${from} C${right + 42} ${from} ${right + 42} ${to} ${right + 16} ${to}"/>`
      + `<polygon class="ks1-turn-head" points="${right + 5},${to} ${right + 19},${to - 8} ${right + 19},${to + 8}"/>`;
  });
  const hopWords = hops ? ` An arrow goes from ${today} to ${marks.filter(([day]) => day !== today).map(([day]) => day).join(' and to ')}.` : '';
  return {
    body: boxes.join('') + names.join('') + arrows.join('') + words.join(''),
    width: 348, height: DAYS.length * ROW + 12, title: 'The days of the week',
    desc: `The days in a list: ${DAYS.join(', ')}. ${marks.map(([day, word]) => `${day} is marked ${word}.`).join(' ')}${hopWords}`,
  };
}
