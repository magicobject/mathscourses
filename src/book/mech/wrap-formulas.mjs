// A <math> element never breaks inside itself, so on a narrow phone a long "working ≈ answer" runs off the screen. The
// shared build cuts a formula only before "=" (scripts/book-math.mjs); in this book a long one is also cut before "≈".

const LONG_FORMULA = 16; // characters of its text alternative; a shorter one stays in one piece
const APPROX = '≈';
// Formulas wider than a phone with nowhere to break (a long bracket), by their text alternative: each gets a box of its own
// that scrolls sideways, by touch or, once tabbed to, with the arrow keys (public/css/book-mech.css). test/mech-scroll.spec.ts
// fails on a new one that is not listed.
const TOO_WIDE_FOR_A_PHONE = new Set([
  '= -9.8 × (0.3420 + 0.4 × 0.9397)',
  '= 9.8 × (0.5299 - 0.35 × 0.8480)',
  '-(9.8 × sin(57°) + 0.3 × 9.8 × cos(57°))',
]);

/** Where the "≈" signs that sit in no fraction, root or other box begin, in a <math> element's contents. */
function topLevelApproxAt(body) {
  const found = [];
  let depth = 0;
  for (const tag of body.matchAll(/<(\/?)([a-z]+)\b[^>]*?(\/?)>/g)) {
    const [whole, closing, name, selfClosing] = tag;
    if (closing) depth -= 1;
    else if (!selfClosing) {
      if (depth === 0 && name === 'mo' && body.startsWith(`${APPROX}</mo>`, tag.index + whole.length)) found.push(tag.index);
      depth += 1;
    }
  }
  return found;
}

const mathTag = (alt, body) => `<math alttext="${alt}">${body}</math>`;

/** The page with each formula that is too wide for a phone in a box that can scroll. */
export function boxLongFormulas(html) {
  return html.replace(/<math alttext="([^"]*)">(?:(?!<\/math>)[^])*<\/math>/g, (whole, alt) => (!TOO_WIDE_FOR_A_PHONE.has(alt) ? whole : `<span class="wide-formula" role="group" aria-label="Long formula, scrolls sideways" tabindex="0">${whole}</span>`));
}

/** The page with each long inline formula that holds "≈" written as two or more, so a line can end before the sign. */
export function breakBeforeApprox(html) {
  return html.replace(/(<span class="mw">)?<math alttext="([^"]*)">((?:(?!<\/math>)[^])*)<\/math>/g, (whole, noBreak = '', alt, body) => {
    const cuts = topLevelApproxAt(body).filter((at) => at > 0);
    const words = alt.split(` ${APPROX} `);
    if (alt.length <= LONG_FORMULA || cuts.length === 0 || words.length !== cuts.length + 1) return whole;
    const pieces = [0, ...cuts].map((from, i) => body.slice(from, cuts[i] ?? body.length));
    const written = pieces.map((piece, i) => (i === 0
      ? mathTag(words[0], piece)
      : mathTag(`${APPROX} ${words[i]}`, piece.replace(/^<mo>/, '<mo form="infix">'))));
    const last = written.pop();
    return `${written.join(' ')} ${noBreak}${last}`; // any no-break span still holds the last piece and its full stop
  });
}
