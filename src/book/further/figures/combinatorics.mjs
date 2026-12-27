// Figures for the Combinatorics page (src/pages/courses/further-pure/combinatorics.html), section 3: a round table and
// gaps in a row; section 4: inclusion and exclusion. In section 4 the circles are computed: the overlap is drawn from where they cross, and each number sits in the middle of its own region.
import { plane } from '../../alevel/figure-lib.mjs';

/** The class of the worked example "two groups in a class": the counts the page gives and works out. */
export const CLASS = Object.freeze({ total: 30, football: 18, chess: 12, both: 5, neither: 5 });

export const TWO_CIRCLES = Object.freeze([
  Object.freeze({ name: 'Football', x: 205, y: 205, r: 135 }),
  Object.freeze({ name: 'Chess', x: 335, y: 205, r: 135 }),
]);

export const THREE_CIRCLES = Object.freeze([
  Object.freeze({ name: 'P', x: 195, y: 195, r: 130 }),
  Object.freeze({ name: 'Q', x: 345, y: 195, r: 130 }),
  Object.freeze({ name: 'T', x: 270, y: 325, r: 130 }),
]);

const inCircle = ([x, y], circle) => Math.hypot(x - circle.x, y - circle.y) < circle.r;
export const namesAt = (point, circles) => circles.filter((circle) => inCircle(point, circle)).map((circle) => circle.name);

/** The middle of each region the circles make (the mean of the points of a fine grid that fall in it). */
export function regionMiddles(circles) {
  const sums = new Map();
  for (let x = 0; x <= 600; x += 2) {
    for (let y = 0; y <= 600; y += 2) {
      const names = namesAt([x, y], circles);
      if (!names.length) continue;
      const key = names.join(' ');
      const sum = sums.get(key) ?? [0, 0, 0];
      sums.set(key, [sum[0] + x, sum[1] + y, sum[2] + 1]);
    }
  }
  return new Map([...sums].map(([key, [x, y, count]]) => [key, [Math.round(x / count), Math.round(y / count)]]));
}

/** The overlap of two circles of the same size and height: the arc of each that lies inside the other. */
export function lensPoints([left, right], samples = 40) {
  const half = Math.acos((right.x - left.x) / (2 * left.r));
  const arc = (circle, from, to) => Array.from({ length: samples + 1 }, (_, i) => {
    const angle = from + ((to - from) * i) / samples;
    return [Math.round((circle.x + circle.r * Math.cos(angle)) * 100) / 100, Math.round((circle.y + circle.r * Math.sin(angle)) * 100) / 100];
  });
  return [...arc(left, -half, half), ...arc(right, Math.PI - half, Math.PI + half)];
}

const blank = (width, height) => plane({ width, height, left: 0, right: 0, top: 0, bottom: 0, grid: false, axes: false, ticks: false });
const circle = (p, { name, x, y, r }) => p.raw(`<circle class="line" data-set="${name}" cx="${x}" cy="${y}" r="${r}"/>`);
const text = (p, x, y, words, anchor = 'middle', data = '') => p.raw(`<text class="svg-t"${data} x="${x}" y="${y}" text-anchor="${anchor}">${words}</text>`);

/** Section 3: four people going clockwise round a table from the highest seat, and the same seating after each turn by one seat. */
export const PEOPLE = Object.freeze(['A', 'B', 'C', 'D']);
export const TURNED_SEATINGS = Object.freeze(PEOPLE.map((_, turns) => PEOPLE.map((__, seat) => PEOPLE[(seat - turns + PEOPLE.length) % PEOPLE.length])));
/** Section 3: the four girls of the worked example, and the gaps they leave. */
export const GIRLS_IN_A_ROW = 4;

export const FIGURES = {
  'combinatorics-round-table': () => {
    const p = blank(540, 480);
    const [tableRadius, seatRadius, rowY] = [34, 56, 418];
    TURNED_SEATINGS.forEach((seating, index) => {
      // two tables in each of two lines, so that an equals sign is never next to a letter
      const [x, tableY] = [175 + 240 * (index % 2), 78 + 165 * Math.floor(index / 2)];
      const rowX = 66 + 136 * index;
      p.raw(`<circle class="shade" cx="${x}" cy="${tableY}" r="${tableRadius}"/><circle class="line" fill="none" cx="${x}" cy="${tableY}" r="${tableRadius}"/>`);
      seating.forEach((person, seat) => {
        const angle = (seat * Math.PI) / 2; // clockwise from the highest seat
        const [seatX, seatY] = [x + seatRadius * Math.sin(angle), tableY - seatRadius * Math.cos(angle)];
        text(p, seatX.toFixed(1), (seatY + 10).toFixed(1), person, 'middle', ` data-table="${index}" data-seat="${seat}"`);
      });
      text(p, rowX, rowY, seating.join(''), 'middle', ` data-row="${index}"`);
      if (index > 0) {
        text(p, x - 120, tableY + 10, '=');
        text(p, rowX - 68, rowY, '\u2260');
      }
    });
    text(p, 270, 350, 'one seating, seen four ways');
    text(p, 270, 460, 'four different rows');
    return p.svg({
      id: 'combinatorics-round-table',
      title: 'Four round tables that show one seating turned, above four rows that are all different',
      desc: `Four round tables, two above and two below, with equals signs between them. Each has the people A, B, C and D round it. Going clockwise from the highest seat, the tables read ${TURNED_SEATINGS.map((seating) => seating.join(', ')).join('; ')}. Each table is the one before with everyone moved one seat clockwise. Under them is written: one seating, seen four ways. Below are the four rows ${TURNED_SEATINGS.map((seating) => seating.join('')).join(', ')}, with not-equal signs between them, and the words: four different rows.`,
    });
  },
  'combinatorics-gaps': () => {
    const p = blank(540, 125);
    const [radius, box, space, y] = [24, 46, 12, 40];
    let x = 11;
    for (let gap = 1; gap <= GIRLS_IN_A_ROW + 1; gap += 1) {
      p.raw(`<rect class="curve-b" fill="none" data-gap="${gap}" x="${x}" y="${y - box / 2}" width="${box}" height="${box}"/>`);
      text(p, x + box / 2, y + 10, String(gap));
      x += box + space;
      if (gap > GIRLS_IN_A_ROW) break;
      p.raw(`<circle class="shade" cx="${x + radius}" cy="${y}" r="${radius}"/><circle class="line" fill="none" data-girl="${gap}" cx="${x + radius}" cy="${y}" r="${radius}"/>`);
      text(p, x + radius, y + 10, 'G');
      x += 2 * radius + space;
    }
    text(p, 270, 106, `${GIRLS_IN_A_ROW + 1} gaps for the boys`);
    return p.svg({
      id: 'combinatorics-gaps',
      title: 'Four girls in a row, with a numbered gap at each end and between each pair',
      desc: 'Four shaded circles in a row are labelled G, one for each girl. There is an empty dashed box before the first, between each pair and after the last. The boxes are numbered 1 to 5 from left to right. Under the row is written: 5 gaps for the boys.',
    });
  },
  'combinatorics-two-sets': () => {
    const p = blank(540, 440);
    p.raw('<rect class="line" x="10" y="10" width="520" height="420" fill="none"/>');
    p.raw(`<polygon class="shade-hatch" fill="url(#hatch)" points="${lensPoints(TWO_CIRCLES).map((point) => point.join(',')).join(' ')}"/>`);
    for (const set of TWO_CIRCLES) circle(p, set);
    text(p, 30, 416, `class: ${CLASS.total}`, 'start');
    text(p, TWO_CIRCLES[0].x - 40, 63, `Football: ${CLASS.football}`);
    text(p, TWO_CIRCLES[1].x + 40, 63, `Chess: ${CLASS.chess}`);
    const middles = regionMiddles(TWO_CIRCLES);
    const [bothX, bothY] = middles.get('Football Chess');
    p.raw(`<rect class="box" x="${bothX - 22}" y="${bothY - 24}" width="44" height="38" rx="6"/>`);
    text(p, bothX, bothY + 4, String(CLASS.both), 'middle', ' data-region="both"');
    for (const [name, word] of [['Football', 'football'], ['Chess', 'chess']]) {
      // a little outwards from the middle of the crescent, clear of the overlap
      const [middleX, y] = middles.get(name);
      const x = middleX + (name === 'Football' ? -18 : 12);
      text(p, x, y - 6, word);
      text(p, x, y + 24, 'only');
    }
    text(p, 270, 378, 'hatched: counted twice if you add');
    text(p, 510, 416, `neither: ${CLASS.neither}`, 'end', ' data-region="neither"');
    return p.svg({
      id: 'combinatorics-two-sets',
      title: 'Two overlapping circles for the football and chess players in a class',
      desc: `A box for the class of ${CLASS.total} holds two overlapping circles, labelled Football: ${CLASS.football} and Chess: ${CLASS.chess}. The overlap is hatched and holds the number ${CLASS.both}; it is counted twice if you add the two circles. The rest of one circle is labelled football only and the rest of the other chess only. Outside both circles, inside the box, is written neither: ${CLASS.neither}.`,
    });
  },
  'combinatorics-three-sets': () => {
    const p = blank(540, 500);
    for (const set of THREE_CIRCLES) circle(p, set);
    text(p, 80, 70, 'P');
    text(p, 460, 70, 'Q');
    text(p, 270, 488, 'T');
    for (const [key, [x, y]] of regionMiddles(THREE_CIRCLES)) text(p, x, y + 9, String(key.split(' ').length), 'middle', ` data-region="${key}"`);
    return p.svg({
      id: 'combinatorics-three-sets',
      title: 'How many times each region of three overlapping sets is counted by adding the three sets',
      desc: 'Three overlapping circles, P and Q side by side and T below, make seven regions. Each region holds the number of circles it lies in: 1 in each of the three parts that belong to one circle only, 2 in each of the three parts shared by exactly two circles, and 3 in the middle, shared by all three.',
    });
  },
};
