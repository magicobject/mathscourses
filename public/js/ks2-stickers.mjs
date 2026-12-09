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

/** The mission ids that have a sticker, in the order they were won. Anything that is not a mission id is dropped. */
export function loadStickers() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STICKER_KEY) ?? 'null');
    if (!saved || !Array.isArray(saved.earned)) return [];
    return [...new Set(saved.earned.filter((id) => typeof id === 'string' && MISSION_ID.test(id)))].slice(0, MAX_STICKERS);
  } catch { return []; }
}

function saveStickers(earned) {
  try { window.localStorage.setItem(STICKER_KEY, JSON.stringify({ earned })); } catch { /* storage may be unavailable: carry on */ }
}

/** Gives a mission its sticker. True when it is new, false when the child already had it. */
export function awardSticker(missionId) {
  if (!MISSION_ID.test(missionId)) return false;
  const earned = loadStickers();
  if (earned.includes(missionId)) return false;
  saveStickers([...earned, missionId]);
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

// A 14-point star for the medal edge, worked out once.
const MEDAL = Array.from({ length: 28 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 28 - Math.PI / 2;
  const radius = i % 2 === 0 ? 48 : 42;
  return `${(50 + radius * Math.cos(angle)).toFixed(1)},${(50 + radius * Math.sin(angle)).toFixed(1)}`;
}).join(' ');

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

/**
 * The sticker for one mission, as an inline SVG with a name a screen reader can say. `named: false` makes it decorative
 * (when the words are written beside it). The colours come from the CSS custom properties of the year class (ks2-y3 ...).
 */
export function stickerSvg({ missionId, year, title, named = true }) {
  const cast = castFor(missionId);
  const svg = node('svg', { viewBox: '0 0 100 100', class: `ks2-sticker ks2-y${year}`, focusable: 'false' });
  if (named) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `Sticker: ${title}, with ${cast.name}`);
  } else svg.setAttribute('aria-hidden', 'true');
  svg.append(node('polygon', { points: MEDAL, class: 'stk-medal' }));
  for (const [tag, attrs] of cast.parts) svg.append(node(tag, attrs));
  return svg;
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
