// Figures for the "Exclusive and independent events" topic page (src/pages/courses/a-level-statistics/probability-laws.html).
// Venn diagrams and probability trees from the Statistics figure library, each drawn from the numbers the page uses.
// Every description gives each region's or branch's number, so a reader who cannot see the picture has the same data.
// A question figure's title and description give the data only, never the answer.
import { tree, venn } from '../figure-lib.mjs';
import { HATCH, picture, words, wordsOnHatch } from '../figure-extras.mjs';

/** The four regions of a two-set Venn diagram, in the order the descriptions read them. */
const vennDesc = (setA, setB, regions, unit) => `A rectangle holds two overlapping circles, ${setA} on the left and ${setB} on the right. `
  + `The number in ${setA} only is ${regions.onlyA.text ?? regions.onlyA}${unit}, the number in both circles is ${regions.both.text ?? regions.both}${unit}, `
  + `the number in ${setB} only is ${regions.onlyB.text ?? regions.onlyB}${unit}, and the number outside both circles is ${regions.neither.text ?? regions.neither}${unit}.`;

// ---------- a Venn diagram with one region hatched and no numbers (lesson 1's symbols) ----------

/** The regions a hatched picture can cover, by the four regions they are made of. */
export const SHADED_EVENTS = {
  notA: { symbol: "A\u2032", words: 'not A', covers: ['onlyB', 'neither'] },
  both: { symbol: 'A \u2229 B', words: 'A and B', covers: ['both'] },
  either: { symbol: 'A \u222a B', words: 'A or B', covers: ['onlyA', 'both', 'onlyB'] },
  onlyA: { symbol: "A \u2229 B\u2032", words: 'A but not B', covers: ['onlyA'] },
  neither: { symbol: "A\u2032 \u2229 B\u2032", words: 'neither', covers: ['neither'] },
  aOrNotB: { symbol: "A \u222a B\u2032", words: 'A or not B', covers: ['onlyA', 'both', 'neither'] },
};

/** One small Venn diagram with its top-left corner at (left, top), `width` wide, the event's region hatched. */
function shadedVenn(event, left, top, width) {
  const { symbol, words: meaning, covers } = SHADED_EVENTS[event];
  const [height, r] = [width * 0.62, width * 0.215];
  const y = top + height * 0.53;
  const [ax, bx] = [left + width * 0.37, left + width * 0.63];
  const half = Math.sqrt(r * r - ((bx - ax) / 2) ** 2);
  const [mid, up, down] = [(ax + bx) / 2, y - half, y + half].map((n) => n.toFixed(2));
  const arc = (large, sweep, yEnd) => `A${r.toFixed(2)} ${r.toFixed(2)} 0 ${large} ${sweep} ${mid} ${yEnd}`;
  // Each of the four regions as a closed path. The far arc of a circle is its large one, the near arc its small one.
  const paths = {
    onlyA: `M${mid} ${up}${arc(1, 0, down)}${arc(0, 1, up)}Z`,
    both: `M${mid} ${up}${arc(0, 0, down)}${arc(0, 0, up)}Z`,
    onlyB: `M${mid} ${up}${arc(1, 1, down)}${arc(0, 0, up)}Z`,
    neither: `M${left} ${top}h${width}v${height.toFixed(2)}h${-width}ZM${mid} ${up}${arc(1, 0, down)}${arc(1, 0, up)}Z`,
  };
  const hatched = covers.map((region) => `<path class="shade-hatch" fill="url(#hatch)" fill-rule="evenodd" data-hatched="${region}" d="${paths[region]}"/>`).join('');
  const circle = (x, side) => `<circle class="venn-set venn-${side}" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${r.toFixed(2)}"/>`;
  return `<g data-event="${event}">${words(left + width / 2, top - 14, `${symbol}: ${meaning}`)}${hatched}`
    + `<rect class="line" x="${left}" y="${top}" width="${width}" height="${height.toFixed(2)}"/>${circle(ax, 'a')}${circle(bx, 'b')}`
    + `${wordsOnHatch(ax - r, y - r + 4, 'A', { alt: true })}${wordsOnHatch(bx + r, y - r + 4, 'B', { alt: true })}</g>`;
}

export const FIGURES = {
  // ---- lesson 1: what each symbol covers ----
  'probability-laws-symbols': () => picture('shadedVenns', {
    id: 'probability-laws-symbols',
    title: 'Five Venn diagrams of events A and B, each with one region hatched and named',
    desc: 'Five Venn diagrams, each a rectangle holding two overlapping circles, A on the left and B on the right. For not A, everything outside circle A is hatched, including the part of B that is outside A. For A and B, the overlap is hatched. For A or B, everything inside the two circles is hatched, the overlap included. For A but not B, the part of circle A outside the overlap is hatched. For neither, everything outside both circles is hatched.',
    height: 790,
  }, [['notA', 20, 44], ['both', 380, 44], ['either', 20, 304], ['onlyA', 380, 304], ['neither', 200, 564]].map(([event, left, top]) => shadedVenn(event, left, top, 320)).join(''), HATCH),

  // ---- lesson 1, worked example, last step: A or not B ----
  'probability-laws-a-or-not-b': () => picture('shadedVenns', {
    id: 'probability-laws-a-or-not-b',
    title: 'A Venn diagram of events A and B with the region for A or not B hatched',
    desc: 'A rectangle holds two overlapping circles, A on the left and B on the right. All of circle A is hatched, and so is everything outside both circles. The only part left plain is the part of circle B outside circle A.',
    height: 346,
  }, shadedVenn('aOrNotB', 130, 44, 460), HATCH),

  // ---- lesson 1: 20 cards numbered 1 to 20; A is "a multiple of 4", B is "more than 14" ----
  'probability-laws-cards': () => {
    const regions = { onlyA: 3, both: 2, onlyB: 4, neither: 11 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-cards',
      title: 'Twenty cards numbered 1 to 20: A is a multiple of 4, B is more than 14',
      desc: `${vennDesc('A', 'B', regions, ' cards')} A only holds 4, 8 and 12. Both holds 16 and 20. B only holds 15, 17, 18 and 19.`,
    });
  },

  // ---- lesson 1, worked example: a Venn diagram of probabilities ----
  'probability-laws-venn-worked': () => {
    const regions = { onlyA: 0.25, both: 0.15, onlyB: 0.4, neither: 0.2 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-venn-worked',
      title: 'A Venn diagram of probabilities for events A and B',
      desc: vennDesc('A', 'B', regions, ''),
    });
  },

  // ---- lesson 1, check question: find P(B') ----
  'probability-laws-q-venn': () => {
    const regions = { onlyA: 0.18, both: 0.07, onlyB: 0.4, neither: 0.35 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-q-venn',
      title: 'A Venn diagram of probabilities for events A and B, for the question',
      desc: vennDesc('A', 'B', regions, ''),
    });
  },

  // ---- lesson 2, worked example: the Venn diagram filled in from P(A), P(B) and P(A union B) ----
  'probability-laws-addition': () => {
    const regions = { onlyA: 0.39, both: 0.16, onlyB: 0.19, neither: 0.26 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-addition',
      title: 'The Venn diagram for P(A) = 0.55, P(B) = 0.35 and P(A or B or both) = 0.74',
      desc: vennDesc('A', 'B', regions, ''),
    });
  },

  // ---- lesson 3: the cards again; A is "a multiple of 4", E is "an odd number": no card is in both ----
  'probability-laws-exclusive': () => {
    const regions = { onlyA: 5, both: 0, onlyB: 10, neither: 5 };
    return venn({
      labels: ['A', 'E'], regions,
      id: 'probability-laws-exclusive',
      title: 'Twenty cards numbered 1 to 20: A is a multiple of 4, E is an odd number',
      desc: `${vennDesc('A', 'E', regions, ' cards')} The overlap is empty: no card is both a multiple of 4 and odd.`,
    });
  },

  // ---- lesson 5, check question: a Venn diagram of counts, to test for independence ----
  'probability-laws-q-venn-counts': () => {
    const regions = { onlyA: 12, both: 8, onlyB: 12, neither: 18 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-q-venn-counts',
      title: 'A Venn diagram of the numbers of people in events A and B, out of 50 people',
      desc: vennDesc('A', 'B', regions, ' people'),
    });
  },

  // ---- lesson 6, worked example: two archers, independent ----
  'probability-laws-archers': () => tree({
    first: [{ label: 'first hits', p: 0.75 }, { label: 'first misses', p: 0.25 }],
    second: [
      [{ label: 'second hits', p: 0.8 }, { label: 'second misses', p: 0.2 }],
      [{ label: 'second hits', p: 0.8 }, { label: 'second misses', p: 0.2 }],
    ],
    id: 'probability-laws-archers',
    title: 'A tree diagram for two archers who each shoot one arrow',
    desc: 'The first stage has two branches: the first archer hits with probability 0.75 or misses with probability 0.25. After each of them, the second stage has the same two branches: the second archer hits with probability 0.8 or misses with probability 0.2.',
  }),

  // ---- lesson 6, check question: a filling machine and a capping machine, independent ----
  'probability-laws-q-tree': () => tree({
    first: [{ label: 'fill OK', p: 0.95 }, { label: 'fill faulty', p: 0.05 }],
    second: [
      [{ label: 'cap OK', p: 0.92 }, { label: 'cap faulty', p: 0.08 }],
      [{ label: 'cap OK', p: 0.92 }, { label: 'cap faulty', p: 0.08 }],
    ],
    id: 'probability-laws-q-tree',
    title: 'A tree diagram for the filling and the cap of one bottle',
    desc: 'The first stage has two branches: the filling is OK with probability 0.95 or faulty with probability 0.05. After each of them, the second stage has the same two branches: the cap is OK with probability 0.92 or faulty with probability 0.08.',
  }),

  // ---- Flip it, worked example: one region unknown ----
  'probability-laws-flip-venn': () => {
    const regions = { onlyA: 0.2, both: { text: 'x' }, onlyB: 0.3, neither: 0.1 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-flip-venn',
      title: 'A Venn diagram of probabilities with the overlap unknown, marked x',
      desc: vennDesc('A', 'B', regions, ''),
    });
  },

  // ---- Flip it, check question: one region unknown ----
  'probability-laws-q-flip-venn': () => {
    const regions = { onlyA: 0.15, both: { text: 'y' }, onlyB: 0.25, neither: 0.32 };
    return venn({
      labels: ['A', 'B'], regions,
      id: 'probability-laws-q-flip-venn',
      title: 'A Venn diagram of probabilities with the overlap unknown, marked y',
      desc: vennDesc('A', 'B', regions, ''),
    });
  },
};

