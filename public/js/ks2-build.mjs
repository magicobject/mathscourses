// "Build it" picture puzzles: a child makes the picture with - and + (or by tapping it) and the tool writes the matching
// number in the question's own answer box, which book.mjs marks as usual. Without JavaScript the box is there to type in.
// A page sets it up on the question (docs/ks2-authoring.md, "Picture puzzles"):
//   data-build="groups" data-each="8" data-most="10"    groups of 8; the answer is how many groups
//   data-build="bars" data-parts="7"                    two bars cut into 7; the answer is how many are shaded on the second
//   data-build="rows" data-rows="4" data-total="32"     tiles shared into 4 rows; the answer is how many in each row
//   data-build="colour" data-total="16"                 tiles turned red one by one; the answer is how many are red
// Each says in words what the picture shows, and never whether it is right: that is what Check is for.
import { make, num, live, svg } from './ks-ui.mjs';

const plural = (n, one) => `${n} ${n === 1 ? one : `${one}s`}`;
const rect = (x, y, w, h, cls, rx = 2) => svg('rect', { x, y, width: w, height: h, class: cls, rx });

/** What each tool counts, says and draws for a count of n. `answer` is what goes in the box. */
export const BUILDERS = {
  groups: ({ each, most }) => ({
    most, less: 'Take away a group', more: 'Add a group', answer: (n) => n,
    words: (n) => `${plural(n, 'group')} of ${each}.`,
    width: 4 * 66 + 6, height: Math.ceil(most / 4) * 48 + 4,
    draw(n) {
      const shapes = [];
      for (let g = 0; g < most; g += 1) {
        const x = 3 + (g % 4) * 66;
        const y = 3 + Math.floor(g / 4) * 48;
        if (g >= n) { shapes.push(rect(x, y, 62, 42, 'pz-ghost', 12)); continue; }
        shapes.push(rect(x, y, 62, 42, 'pz-ring', 12));
        for (let i = 0; i < each; i += 1) shapes.push(svg('circle', { cx: x + 31 - (Math.min(each, 4) - 1) * 7 + (i % 4) * 14, cy: y + (each > 4 ? 13 : 21) + Math.floor(i / 4) * 16, r: 5, class: 'pz-counter' }));
      }
      return shapes;
    },
    tapped: (x, y) => Math.floor((y - 3) / 48) * 4 + Math.min(3, Math.floor((x - 3) / 66)) + 1,
  }),
  bars: ({ parts }) => ({
    most: parts * 2, less: 'Take the shading off one part', more: 'Shade one more part', answer: (n) => Math.max(0, n - parts),
    words: (n) => `${Math.min(n, parts)} of ${parts} parts shaded on the first bar, ${Math.max(0, n - parts)} of ${parts} on the second.`,
    width: 266, height: 106,
    draw: (n) => Array.from({ length: parts * 2 }, (_, i) => rect(3 + (i % parts) * (260 / parts), i < parts ? 3 : 57, 260 / parts, 46, i < n ? 'pz-shaded' : 'pz-empty', 0)),
    tapped: (x, y) => (y > 52 ? parts : 0) + Math.min(parts - 1, Math.floor((x - 3) / (260 / parts))) + 1,
  }),
  rows: ({ rows, total }) => ({
    // Room for more than there are tiles: stopping at the answer would give it away.
    most: 12, less: 'Take 1 tile from every row', more: 'Put 1 more tile in every row', answer: (n) => n,
    words: (n) => (n * rows > total ? `${rows} rows of ${n} need ${n * rows} tiles. You have ${total}.` : `${rows} rows of ${n}. ${plural(total - n * rows, 'tile')} left over.`),
    width: 266, height: rows * 24 + 20 + Math.ceil(total / 12) * 21,
    draw(n) {
      const shapes = [];
      for (let r = 0; r < rows; r += 1) {
        shapes.push(rect(3, 3 + r * 24, 260, 22, 'pz-ghost'));
        for (let c = 0; c < n; c += 1) shapes.push(rect(5 + c * 21, 4 + r * 24, 20, 20, r * n + c < total ? 'pz-tile' : 'pz-ghost'));
      }
      for (let i = 0; i < total - n * rows; i += 1) shapes.push(rect(5 + (i % 12) * 21, rows * 24 + 16 + Math.floor(i / 12) * 21, 18, 18, 'pz-tile'));
      return shapes;
    },
    tapped: (x, y) => (y <= rows * 24 + 3 ? Math.floor((x - 5) / 21) + 1 : null),
  }),
  colour: ({ total }) => ({
    most: total, less: 'Turn 1 tile back to blue', more: 'Turn 1 more tile red', answer: (n) => n,
    words: (n) => `Red tiles: ${n}. Blue tiles: ${total - n}.`,
    width: 8 * 33 + 6, height: Math.ceil(total / 8) * 33 + 6,
    draw: (n) => Array.from({ length: total }, (_, i) => {
      const x = 3 + (i % 8) * 33;
      const y = 3 + Math.floor(i / 8) * 33;
      const letter = svg('text', { x: x + 15.5, y: y + 23, class: 'pz-on-colour', 'font-size': 21, // 12px or more on a 320px phone
        'text-anchor': 'middle' });
      letter.textContent = i < n ? 'R' : 'B';
      return [rect(x, y, 31, 31, i < n ? 'pz-red' : 'pz-blue'), letter];
    }).flat(),
    tapped: (x, y) => Math.floor((y - 3) / 33) * 8 + Math.min(7, Math.floor((x - 3) / 33)) + 1,
  }),
};

let nextId = 0;

export function initBuild(question) {
  const form = question.querySelector('.q-form');
  const answerBox = form?.querySelector('input.q-input');
  const settings = Object.fromEntries(['each', 'most', 'parts', 'rows', 'total'].map((key) => [key, num(question.dataset[key], 0)]));
  const tool = BUILDERS[question.dataset.build]?.(settings);
  if (!tool || !answerBox || question.dataset.buildReady) return;
  question.dataset.buildReady = '1';

  let made = 0;
  let locked = false;
  const picture = svg('svg', { class: 'pz pz-build', viewBox: `0 0 ${tool.width} ${tool.height}`, 'aria-hidden': 'true', focusable: 'false' });
  const words = make('p', { class: 'manip-total', id: `build-${nextId += 1}` });
  const announce = live(); // the same words as the line above it, for a screen reader only
  announce.classList.add('sr-only');
  const step = (symbol, name, by) => make('button', { type: 'button', class: 'manip-btn pz-step', 'aria-label': name, 'aria-describedby': words.id, text: symbol, onclick: () => set(made + by) });
  const less = step('−', tool.less, -1);
  const more = step('+', tool.more, 1);

  function show() {
    picture.replaceChildren(...tool.draw(made));
    words.textContent = tool.words(made);
    // aria-disabled, not disabled: focus is never lost at an end.
    less.setAttribute('aria-disabled', String(made === 0));
    more.setAttribute('aria-disabled', String(made === tool.most));
  }
  function set(count) {
    const next = Math.max(0, Math.min(tool.most, count));
    if (locked || next === made) return;
    made = next;
    show();
    announce.textContent = words.textContent;
    answerBox.value = String(tool.answer(made));
  }
  // The picture is a bigger, friendlier target for a finger or a mouse. The two buttons do everything it does.
  picture.addEventListener('click', (event) => {
    const box = picture.getBoundingClientRect();
    const tapped = tool.tapped(((event.clientX - box.left) / box.width) * tool.width, ((event.clientY - box.top) / box.height) * tool.height);
    if (tapped === null) return;
    set(tapped === made ? made - 1 : tapped); // tapping the last one made takes it away
  });
  // A number typed in the box is drawn too, so the box and the picture agree.
  function drawAnswer(typed) {
    if (!/^\d+$/.test(typed)) return;
    if (tool.answer(made) === Number(typed)) return;
    let count = tool.most;
    while (count >= 0 && tool.answer(count) !== Number(typed)) count -= 1;
    if (count < 0) return;
    made = count;
    show();
  }
  answerBox.addEventListener('input', () => drawAnswer(answerBox.value.trim()));
  const lock = () => { locked = true; for (const control of [less, more]) control.disabled = true; };
  question.addEventListener('mc-solved', lock);
  // "I'm ready to try again": the box is cleared by book.mjs, and the picture starts from nothing too.
  question.addEventListener('q-reset', () => {
    locked = false;
    for (const control of [less, more]) control.disabled = false;
    made = 0;
    show();
  });

  form.before(make('div', { class: 'manip manip-ready pz-builder' },
    make('p', { class: 'manip-help', text: 'Press + and −, or tap the picture. Your number goes in the box.' }), picture, words, make('div', { class: 'manip-row' }, less, more), announce));
  show();
  // Right on an earlier visit: only that is kept, never what was typed, so the picture is drawn from the question's answer.
  if (question.classList.contains('q-correct')) { drawAnswer(question.dataset.answers ?? ''); lock(); }
}
