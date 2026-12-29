// The course list and course map on the Introduction page (SITE-01, docs/diagrams-review/big-ideas.md).
// The Courses page is the site's one list of courses: its cards give each course's name and address, so a new
// card appears on the Introduction page with no second list to edit. What a card cannot say (where its box sits on
// the map, and a note for the list) is in PLACEMENTS below, keyed by the course's folder; the build fails on a card
// with no entry and on an entry with no card.

const INK = '#1d1b2e';

/**
 * Card folder → how the Introduction page shows it. `column` and `level` place its box on the map (level 0 is the
 * bottom; column null is the full width). University Maths is left out: it is a guide, not a course, and only the
 * Courses, home and Beyond A-level pages may link to it (test/university.spec.ts).
 */
export const PLACEMENTS = {
  'ks1/': { years: 'Years 1 and 2', level: 0, column: null, lines: ['KS1, Years 1–2'], fill: '#d6f5df' },
  'ks2/': { years: 'Years 3 to 6', level: 1, column: null, lines: ['KS2, Years 3–6'], fill: '#d6f5df' },
  'ks3/': { years: 'Years 7 to 9', level: 2, column: null, lines: ['KS3, Years 7–9'], fill: '#d8e8ff' },
  'gcse/': { years: 'Years 10 and 11', level: 3, column: null, lines: ['GCSE, Years 10–11'], fill: '#d8e8ff', note: 'every topic, with Grade 7 to 9 stretch papers' },
  'a-level/': { years: 'Years 12 and 13', level: 4, column: 1, lines: ['A-level', 'Pure', 'Years 12–13'], fill: '#fff3c4' },
  'a-level-statistics/': { years: 'Years 12 and 13', level: 4, column: 0, lines: ['A-level', 'Statistics', 'Years 12–13'], fill: '#fff3c4', note: 'with a practice data set' },
  'a-level-mechanics/': { years: 'Years 12 and 13', level: 4, column: 2, lines: ['A-level', 'Mechanics', 'Years 12–13'], fill: '#fff3c4' },
  'further-pure/': { years: 'Years 12 and 13', level: 5, column: 1, lines: ['Further', 'Pure', 'Years 12–13'], fill: '#ffe3cc', note: 'for A-level Further Mathematics' },
  'further-statistics/': { years: 'Years 12 and 13', level: 5, column: 0, lines: ['Further', 'Statistics', 'Years 12–13'], fill: '#ffe3cc', note: 'the statistics options of A-level Further Mathematics, with a page for each exam board' },
  'further-mechanics/': { years: 'Years 12 and 13', level: 5, column: 2, lines: ['Further', 'Mechanics', 'Years 12–13'], fill: '#ffe3cc', note: 'the mechanics options of A-level Further Mathematics' },
  'beyond/': { level: 6, column: null, lines: ['Beyond A-level', 'after A-level Maths'], fill: '#efdfff', note: 'for students finishing A-level Maths who want harder problems' },
  '../big-ideas/': { strand: true, lines: ['Big Ideas, for any age'], fill: '#e6e6ee', offList: true },
  '../university/': { offMap: true, offList: true },
};

/** Which box each box builds on: an arrow is drawn from the first up to the second. */
const BUILDS_ON = [
  ['ks1/', 'ks2/'], ['ks2/', 'ks3/'], ['ks3/', 'gcse/'],
  ['gcse/', 'a-level-statistics/'], ['gcse/', 'a-level/'], ['gcse/', 'a-level-mechanics/'],
  ['a-level-statistics/', 'further-statistics/'], ['a-level/', 'further-pure/'], ['a-level-mechanics/', 'further-mechanics/'],
];

const plainText = (html) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

/** The cards of the Courses page, in the order shown. A card with no button (a course not open yet) has no link. */
export function coursesFromCoursesPage(coursesPageHtml) {
  const cards = coursesPageHtml.split(/<div class="card[ "]/).slice(1);
  return cards.map((card) => {
    const heading = card.match(/<h3>([\s\S]*?)<\/h3>/);
    const buttonHref = card.match(/<a class="btn[^"]*" href="([^"]+)"/)?.[1] ?? null;
    const folder = buttonHref ?? card.match(/data-double-click-href="([^"]+)"/)?.[1];
    if (!heading || !folder) throw new Error('course map: a card on the Courses page has no heading or no address');
    const name = plainText(heading[1].replace(/<span class="chip">[\s\S]*?<\/span>/, ''));
    const comingWhen = buttonHref ? null : plainText(card.match(/<p><strong>([\s\S]*?)<\/strong>/)?.[1] ?? '').replace(/\.$/, '');
    if (!PLACEMENTS[folder]) throw new Error(`course map: "${name}" (${folder}) is on the Courses page but has no entry in scripts/course-map.mjs`);
    return { folder, name, isOpen: buttonHref !== null, comingWhen, ...PLACEMENTS[folder] };
  });
}

const fromSiteRoot = (folder) => (folder.startsWith('../') ? folder.slice(3) : `courses/${folder}`);

export function renderCourseList(courses) {
  const items = courses.filter((course) => !course.offList).map((course) => {
    if (!course.isOpen) return `      <li>${course.name}: work in progress${course.comingWhen ? `, ${course.comingWhen[0].toLowerCase() + course.comingWhen.slice(1)}` : ''}.</li>`;
    // A card's own "Years 1 and 2" means the two years of an A-level course: the list gives school years throughout.
    const title = course.name.replace(/, Years \d.*$/, '');
    const after = [course.years, course.note].filter(Boolean).map((part) => `, ${part}`).join('');
    return `      <li><a href="${fromSiteRoot(course.folder)}">${title}</a>${after}.</li>`;
  });
  return `<ul>\n${items.join('\n')}\n    </ul>`;
}

// ---------- the map ----------

const MAP_WIDTH = 300;
const COLUMN_WIDTH = 80;
const COLUMN_STEP = 88;
const COURSES_LEFT = 2;
const COURSES_WIDTH = 2 * COLUMN_STEP + COLUMN_WIDTH;
const STRAND_LEFT = 266;
const STRAND_WIDTH = 32;
const ARROW_GAP = 22;
const LINE_HEIGHT = 17;

/** Where each box goes, highest level at the top. Exported so that the unit test can check that none overlap. */
export function layoutCourseMap(courses) {
  const boxes = courses.filter((course) => !course.offMap && !course.strand);
  const levels = [...new Set(boxes.map((box) => box.level))].sort((a, b) => b - a);
  const placed = new Map();
  let top = 2;
  for (const level of levels) {
    const row = boxes.filter((box) => box.level === level);
    const height = Math.max(...row.map((box) => box.lines.length)) * LINE_HEIGHT + 14;
    for (const box of row) {
      const x = box.column === null ? COURSES_LEFT : COURSES_LEFT + box.column * COLUMN_STEP;
      placed.set(box.folder, { ...box, x, y: top, width: box.column === null ? COURSES_WIDTH : COLUMN_WIDTH, height });
    }
    top += height + ARROW_GAP;
  }
  return { boxes: placed, height: top - ARROW_GAP + 2 };
}

export function renderCourseMap(courses) {
  const { boxes, height } = layoutCourseMap(courses);
  const arrows = BUILDS_ON.map(([lower, upper]) => {
    const from = boxes.get(lower);
    const to = boxes.get(upper);
    if (!from || !to) throw new Error(`course map: no box for the arrow ${lower} to ${upper}`);
    const narrow = from.width < to.width ? from : to;
    const x = narrow.x + narrow.width / 2;
    const tip = to.y + to.height;
    return `<path d="M${x} ${from.y}V${tip + 6}" stroke="${INK}" stroke-width="2"/><path d="M${x} ${tip}l-5 8h10z" fill="${INK}"/>`;
  });
  const drawn = [...boxes.values()].map((box) => {
    const middle = box.x + box.width / 2;
    const firstBaseline = box.y + box.height / 2 - ((box.lines.length - 1) * LINE_HEIGHT) / 2 + 5;
    const text = box.lines.map((line, index) => `<text x="${middle}" y="${firstBaseline + index * LINE_HEIGHT}"${index === 0 && box.lines.length > 1 ? ' font-weight="600"' : ''}>${line}</text>`);
    const dashed = box.isOpen ? '' : ' stroke-dasharray="6 4"';
    return `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="8" fill="${box.fill}" stroke="${INK}" stroke-width="1.5"${dashed}/>${text.join('')}`;
  });
  for (const strand of courses.filter((course) => course.strand)) {
    const middle = STRAND_LEFT + STRAND_WIDTH / 2;
    drawn.push(`<rect x="${STRAND_LEFT}" y="2" width="${STRAND_WIDTH}" height="${height - 4}" rx="8" fill="${strand.fill}" stroke="${INK}" stroke-width="1.5"/>`
      + `<text transform="translate(${middle + 5} ${height / 2}) rotate(-90)">${strand.lines[0]}</text>`);
  }
  return `<figure class="figure" style="margin:16px 0;">
      <svg viewBox="0 0 ${MAP_WIDTH} ${height}" role="img" aria-labelledby="course-map-title course-map-desc" style="display:block;margin:0 auto;width:100%;max-width:420px;height:auto;">
        <title id="course-map-title">How the courses build on each other</title>
        <desc id="course-map-desc">A map read from the bottom up. KS1 in Years 1 and 2 (a work in progress) leads to KS2 in Years 3 to 6, then KS3 in Years 7 to 9, then GCSE in Years 10 and 11. From GCSE there are three A-level courses side by side: Statistics, Pure and Mechanics. Above each is its Further course: Further Statistics, Further Pure and Further Mechanics, all in Years 12 and 13. Statistics and Mechanics also use A-level Pure, and so do their Further courses. Beyond A-level sits at the top, after A-level Maths. Big Ideas runs alongside them all, for any age.</desc>
        <g font-size="14" text-anchor="middle" fill="${INK}">
          ${[...arrows, ...drawn].join('\n          ')}
        </g>
      </svg>
      <figcaption>Start at the bottom: each arrow points to what comes next. Statistics and Mechanics, and their Further courses, also use A-level Pure.</figcaption>
    </figure>`;
}

/** Fills {{COURSE_LIST}} and {{COURSE_MAP}} in the Introduction page. */
export function fillCourseMap(introductionContent, coursesPageHtml) {
  const courses = coursesFromCoursesPage(coursesPageHtml);
  const missing = Object.keys(PLACEMENTS).filter((folder) => !courses.some((course) => course.folder === folder));
  if (missing.length > 0) throw new Error(`course map: no card on the Courses page for ${missing.join(', ')}`);
  for (const token of ['{{COURSE_LIST}}', '{{COURSE_MAP}}']) {
    if (!introductionContent.includes(token)) throw new Error(`course map: the Introduction page has no ${token}`);
  }
  return introductionContent.replace('{{COURSE_LIST}}', renderCourseList(courses)).replace('{{COURSE_MAP}}', renderCourseMap(courses));
}
