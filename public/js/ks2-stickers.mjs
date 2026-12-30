// KS2 course: stickers. Finishing a mission earns its sticker; the hub shows them all and fills each finished card with colour.
// Hand-maintained (not generated). Privacy: the stickers are a list of mission ids in this browser's localStorage and
// nothing else. Nothing is sent anywhere. There are no streaks, timers, scores against other children or surprise
// rewards: a sticker is earned by finishing, and every finished mission earns exactly one (docs/ks2-plan.md section 4).
//
// The stickers have their own key (not mc-ks2-v1) because book.mjs owns that key and rewrites it from its own memory
// on every save, which would wipe anything added to it from here.

export const STICKER_KEY = 'mc-ks2-stickers-v1';
export const PROGRESS_KEY = 'mc-ks2-v1';
const MISSION_ID = /^y[3-6]-[a-z0-9-]+$/;
const MAX_STICKERS = 300;

/** One saved list of mission ids ('earned' or 'ribbons'). Anything that is not a mission id is dropped. */
function loadMissionIds(listName) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STICKER_KEY) ?? 'null');
    if (!saved || !Array.isArray(saved[listName])) return [];
    return [...new Set(saved[listName].filter((id) => typeof id === 'string' && MISSION_ID.test(id)))].slice(0, MAX_STICKERS);
  } catch { return []; }
}

/** The mission ids that have a sticker, in the order they were won. */
export const loadStickers = () => loadMissionIds('earned');
/** The mission ids whose whole Challenge has been answered: each one's sticker wears a ribbon. */
export const loadRibbons = () => loadMissionIds('ribbons');

function save(changes) {
  const lists = { earned: loadStickers(), ribbons: loadRibbons(), ...changes };
  try { window.localStorage.setItem(STICKER_KEY, JSON.stringify(lists)); } catch { /* storage may be unavailable: carry on */ }
}

/** Gives a mission its sticker. True when it is new, false when the child already had it. */
export function awardSticker(missionId) {
  if (!MISSION_ID.test(missionId)) return false;
  const earned = loadStickers();
  if (earned.includes(missionId)) return false;
  save({ earned: [...earned, missionId] });
  return true;
}

/** Gives a mission's sticker its Challenge ribbon. True when it is new. */
export function awardRibbon(missionId) {
  if (!MISSION_ID.test(missionId)) return false;
  const ribbons = loadRibbons();
  if (ribbons.includes(missionId)) return false;
  save({ ribbons: [...ribbons, missionId] });
  return true;
}

/** "Start again": the stickers and the saved answers go, on this device only. */
export function clearEverything() {
  try {
    window.localStorage.removeItem(STICKER_KEY);
    window.localStorage.removeItem(PROGRESS_KEY);
  } catch { /* storage may be unavailable */ }
}

/** The question ids finished so far, as book.mjs saved them. */
export function loadFinishedQuestions() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) ?? 'null');
    return saved && typeof saved.done === 'object' && saved.done ? saved.done : {};
  } catch { return {}; }
}

/** A mission is finished when every one of its required questions is done (the Challenge section is extra, never required). */
export function isMissionFinished(requiredQuestionIds, finishedQuestions) {
  return requiredQuestionIds.length > 0 && requiredQuestionIds.every((id) => finishedQuestions[id]);
}

// ---------- the badge: an original drawing, built from the cast in docs/ks2-design.md ----------

const SVG = 'http://www.w3.org/2000/svg';
const node = (tag, attrs = {}) => {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
};

// A 14-point star for the medal edge, worked out once: 28 corners, clockwise from the top.
const MEDAL_CORNERS = Array.from({ length: 28 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 28 - Math.PI / 2;
  const radius = i % 2 === 0 ? 48 : 42;
  return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)];
});
const asPoints = (corners) => corners.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const MEDAL = asPoints(MEDAL_CORNERS);

/** The point a fraction of the way round the medal's edge (0 and 1 are the top). */
function edgePoint(fraction) {
  const place = fraction * 28;
  const from = MEDAL_CORNERS[Math.floor(place) % 28];
  const to = MEDAL_CORNERS[(Math.floor(place) + 1) % 28];
  const along = place - Math.floor(place);
  return [from[0] + (to[0] - from[0]) * along, from[1] + (to[1] - from[1]) * along];
}

/** The medal cut into equal slices, one for each part of a mission, clockwise from the top: a list of polygon corners. */
export function medalSlices(partCount) {
  return Array.from({ length: partCount }, (_, part) => {
    const start = part / partCount;
    const end = (part + 1) / partCount;
    const between = MEDAL_CORNERS.filter((_corner, i) => i / 28 > start + 1e-9 && i / 28 < end - 1e-9);
    return asPoints([[50, 50], edgePoint(start), ...between, edgePoint(end)]);
  });
}

// Each face is a list of [tag, attributes]. Classes: stk-line (outline only), stk-paper (paper fill), stk-acc (year colour fill), stk-ink (ink fill).
const CAST = [
  { name: 'Pip', parts: [
    ['line', { x1: 50, y1: 30, x2: 50, y2: 22, class: 'stk-line' }],
    ['circle', { cx: 50, cy: 20, r: 4.5, class: 'stk-acc' }],
    ['rect', { x: 28, y: 30, width: 44, height: 42, rx: 11, class: 'stk-paper' }],
    ['circle', { cx: 40, cy: 48, r: 4.5, class: 'stk-ink' }],
    ['circle', { cx: 60, cy: 48, r: 4.5, class: 'stk-ink' }],
    ['path', { d: 'M40 61 Q50 69 60 61', class: 'stk-line' }],
  ] },
  { name: 'Dot', parts: [
    ['polygon', { points: '25,56 28,36 37,46 43,29 51,43 59,29 65,46 73,36 76,56', class: 'stk-acc' }],
    ['ellipse', { cx: 50, cy: 62, rx: 24, ry: 17, class: 'stk-paper' }],
    ['circle', { cx: 42, cy: 58, r: 4, class: 'stk-ink' }],
    ['circle', { cx: 58, cy: 58, r: 4, class: 'stk-ink' }],
    ['circle', { cx: 50, cy: 67, r: 4.5, class: 'stk-ink' }],
  ] },
  { name: 'Duck', parts: [
    ['circle', { cx: 50, cy: 52, r: 23, class: 'stk-paper' }],
    ['path', { d: 'M46 30 Q50 22 54 30', class: 'stk-line' }],
    ['circle', { cx: 41, cy: 46, r: 3.8, class: 'stk-ink' }],
    ['circle', { cx: 59, cy: 46, r: 3.8, class: 'stk-ink' }],
    ['polygon', { points: '40,57 60,57 50,69', class: 'stk-acc' }],
  ] },
  { name: 'Captain Count', parts: [
    ['circle', { cx: 50, cy: 60, r: 21, class: 'stk-paper' }],
    ['path', { d: 'M24 44 L76 44 L66 24 L34 24 Z', class: 'stk-acc' }],
    ['line', { x1: 24, y1: 44, x2: 76, y2: 44, class: 'stk-line' }],
    ['circle', { cx: 42, cy: 58, r: 3.8, class: 'stk-ink' }],
    ['circle', { cx: 58, cy: 58, r: 3.8, class: 'stk-ink' }],
    ['path', { d: 'M41 68 Q50 75 59 68', class: 'stk-line' }],
  ] },
];

/** Which cast member is on a mission's sticker: a fixed choice from the mission id, never random. */
export const castFor = (missionId) => CAST[[...missionId].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % CAST.length];

// The Challenge ribbon: a band with a star, across the foot of the medal.
const ribbonShapes = () => [
  node('path', { d: 'M8 77 H92 L85 86 L92 95 H8 L15 86 Z', class: 'stk-acc stk-ribbon' }),
  node('polygon', { points: '50,78 52.4,83 58,83.6 53.8,87.4 55,93 50,90.2 45,93 46.2,87.4 42,83.6 47.6,83', class: 'stk-star' }),
];

/**
 * The sticker for one mission, as an inline SVG with a name a screen reader can say. `named: false` makes it decorative
 * (when the words are written beside it). The colours come from the CSS custom properties of the year class (ks2-y3 ...).
 */
export function stickerSvg({ missionId, year, title, named = true, ribbon = false }) {
  const cast = castFor(missionId);
  const svg = node('svg', { viewBox: '0 0 100 100', class: `ks2-sticker ks2-y${year}`, focusable: 'false' });
  if (named) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `Sticker: ${title}, with ${cast.name}${ribbon ? ' and a Challenge ribbon' : ''}`);
  } else svg.setAttribute('aria-hidden', 'true');
  svg.append(node('polygon', { points: MEDAL, class: 'stk-medal' }));
  for (const [tag, attrs] of cast.parts) svg.append(node(tag, attrs));
  if (ribbon) svg.append(...ribbonShapes());
  return svg;
}

/**
 * The sticker while it is being won: the medal's edge is cut into one slice for each part of the mission, and a slice is
 * coloured in for each part finished. Decorative: the words beside it say how many.
 */
export function fillingStickerSvg({ missionId, year, partsDone, partCount, ribbon = false }) {
  const svg = node('svg', { viewBox: '0 0 100 100', class: `ks2-sticker ks2-filling ks2-y${year}`, focusable: 'false', 'aria-hidden': 'true' });
  medalSlices(partCount).forEach((points, part) => svg.append(node('polygon', { points, class: part < partsDone ? 'stk-slice is-done' : 'stk-slice' })));
  svg.append(node('circle', { cx: 50, cy: 50, r: 34, class: 'stk-middle' }));
  const face = node('g', { transform: 'translate(12.5 12.5) scale(.75)' });
  for (const [tag, attrs] of castFor(missionId).parts) face.append(node(tag, attrs));
  svg.append(face);
  if (ribbon) svg.append(...ribbonShapes());
  return svg;
}

const SPARKLE_MS = 900;
/** Three small stars beside a right answer, gone in under a second. Draws nothing under reduced motion. */
export function sparkle(question) {
  if (prefersReducedMotion()) return false;
  question.querySelector(':scope > .ks2-sparkle')?.remove();
  const svg = node('svg', { viewBox: '0 0 72 40', class: 'ks2-sparkle', focusable: 'false', 'aria-hidden': 'true' });
  for (const [x, y, size] of [[14, 24, 12], [40, 14, 10], [60, 28, 8]]) {
    const near = size / 4;
    svg.append(node('polygon', { points: asPoints([[x, y - size], [x + near, y - near], [x + size, y], [x + near, y + near], [x, y + size], [x - near, y + near], [x - size, y], [x - near, y - near]]) }));
  }
  question.append(svg);
  window.setTimeout(() => svg.remove(), SPARKLE_MS);
  return true;
}

// ---------- gentle confetti: CSS animation only, no sound, and none at all when the child prefers reduced motion ----------

export const prefersReducedMotion = () => Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

/** A short fall of paper squares. Returns false (and draws nothing) under reduced motion; the caller shows its static message either way. */
export function confetti(host) {
  if (prefersReducedMotion()) return false;
  const layer = document.createElement('div');
  layer.className = 'ks2-confetti';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 28; i += 1) {
    const piece = document.createElement('span');
    piece.className = `ks2-confetti-piece c${i % 4}`;
    piece.style.setProperty('--x', `${3 + ((i * 37) % 94)}%`);
    piece.style.setProperty('--delay', `${((i * 7) % 10) * 0.08}s`);
    layer.append(piece);
  }
  host.append(layer);
  window.setTimeout(() => layer.remove(), 4000);
  return true;
}
