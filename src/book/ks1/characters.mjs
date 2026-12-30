// Pip, Dot and Duck, drawn small and still beside a step's heading (docs/ks1-recommendations.md R18, docs/ks1-design.md section 1).
// They are the KS2 sticker faces (public/js/ks2-stickers.mjs), rounder and with arms, so a child meets the same friends in Year 3.
// Decoration only: hidden from a screen reader (the heading already says the name), never moving, and never inside a question.
// scripts/build-ks1.mjs adds them: no mission page names a picture of its own.

const face = (left, right, y) => `<circle class="ks1-who-ink" cx="${left}" cy="${y}" r="5.5"/><circle class="ks1-who-ink" cx="${right}" cy="${y}" r="5.5"/>`;
const limb = (d) => `<path class="ks1-who-line" d="${d}"/>`;

/** Pip's arms, by pose. The head, body and face are the same in each. */
const PIP_ARMS = Object.freeze({
  wave: limb('M27 74 Q16 80 15 88') + limb('M73 72 Q86 66 87 52'),
  point: limb('M27 74 Q16 80 15 88') + limb('M73 74 L88 74') + '<circle class="ks1-who-year" cx="90" cy="74" r="5"/>',
  cheer: limb('M27 72 Q14 64 13 48') + limb('M73 72 Q86 64 87 48'),
});

const pip = (pose) => PIP_ARMS[pose]
  + limb('M50 20 V12') + '<circle class="ks1-who-year" cx="50" cy="10" r="5.5"/>'
  + '<rect class="ks1-who-paper" x="33" y="60" width="34" height="28" rx="11"/>'
  + '<rect class="ks1-who-paper" x="20" y="20" width="60" height="46" rx="19"/>'
  + face(38, 62, 41) + limb(pose === 'cheer' ? 'M38 51 Q50 64 62 51' : 'M41 52 Q50 59 59 52')
  + limb('M42 88 V95') + limb('M58 88 V95');

const DRAWINGS = Object.freeze({
  'pip-wave': pip('wave'),
  'pip-point': pip('point'),
  'pip-cheer': pip('cheer'),
  dot: '<path class="ks1-who-year" d="M16 70 L6 56 L18 52 L11 37 L25 37 L24 20 L38 27 L43 10 L53 22 L65 11 L67 27 L82 22 L78 37 L91 39 L83 52 L95 57 L84 70 Z"/>'
    + '<ellipse class="ks1-who-paper" cx="50" cy="66" rx="34" ry="24"/>' + face(37, 63, 60)
    + '<ellipse class="ks1-who-ink" cx="50" cy="69" rx="6" ry="4.5"/>' + limb('M42 78 Q50 84 58 78') + limb('M36 89 V95') + limb('M64 89 V95'),
  duck: limb('M44 18 Q48 7 56 17') + '<ellipse class="ks1-who-paper" cx="50" cy="72" rx="31" ry="20"/>'
    + '<circle class="ks1-who-paper" cx="50" cy="41" r="24"/>' + face(40, 60, 37)
    + '<path class="ks1-who-year" d="M37 47 Q50 41 63 47 Q50 60 37 47 Z"/>' + limb('M24 70 Q32 82 42 74') + limb('M42 91 V96') + limb('M58 91 V96'),
});
export const CHARACTERS = Object.freeze(Object.keys(DRAWINGS));

export function characterSvg(name) {
  if (!DRAWINGS[name]) throw new Error(`ks1 character: no drawing called "${name}"`);
  return `<svg class="ks1-who" viewBox="0 0 100 100" aria-hidden="true" focusable="false">${DRAWINGS[name]}</svg>`;
}

/**
 * Dot facing the child, for a question about whose left is whose. With `showLeft`, Dot's left hand is raised and named: it is on
 * the child's right. Without it, nothing in the picture or its words says which is which.
 */
export function dotFacesYouSvg(id, showLeft) {
  const hands = limb('M18 72 Q8 74 5 82') + limb(showLeft ? 'M82 70 Q94 62 95 44' : 'M82 72 Q92 74 95 82');
  const mark = showLeft
    ? '<circle class="ks1-who-year" cx="95" cy="40" r="6"/><text class="ks1-dot-name" x="106" y="38">Dot’s</text><text class="ks1-dot-name" x="106" y="54">left</text>' : '';
  const desc = showLeft ? 'Dot looks at you, with one hand up. The hand is Dot’s left hand. It is on your right.' : 'Dot looks at you. Dot has 2 hands, one on each side.';
  return `<svg class="ks1-figure ks1-dot-faces" viewBox="0 0 150 100" role="img" aria-labelledby="${id}-title ${id}-desc">`
    + `<title id="${id}-title">Dot</title><desc id="${id}-desc">${desc}</desc>${DRAWINGS.dot}${hands}${mark}</svg>`;
}

/**
 * Who stands beside a step's heading. The story step shows whoever its words name first, "Pip shows you" shows Pip pointing at
 * the lesson, and the last step shows Pip cheering. Every other step has no character: those are for the child's own work.
 */
export function characterFor(label, stepText) {
  if (label === 'Pip shows you') return 'pip-point';
  if (label === 'Sticker') return 'pip-cheer';
  if (label !== 'Hook') return null;
  const named = stepText.match(/\b(Pip|Dot|Duck)\b/)?.[1];
  return named ? { Pip: 'pip-wave', Dot: 'dot', Duck: 'duck' }[named] : null;
}

/** Puts the character in front of the heading's words, in each step that has one. */
export function addCharacters(html) {
  return html.split(/(?=<section class="ks1-step")/).map((step) => {
    const label = step.match(/^<section class="ks1-step"[^>]*data-step-label="([^"]*)"/)?.[1];
    if (label === undefined) return step;
    const who = characterFor(label, step.slice(step.indexOf('<h2>')).replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' '));
    return who ? step.replace('<h2>', () => `<h2 class="ks1-with-who">${characterSvg(who)}`) : step;
  }).join('');
}
