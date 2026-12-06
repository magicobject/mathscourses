// The accessible name of a multiple-choice option made only of maths.
//
// A maths-only option has no text a screen reader can use, so the button is named from the maths' own text alternative
// ("1/2" for a drawn one-over-two). WCAG 2.5.3 (Label in Name; axe rule label-content-name-mismatch) also needs that name
// to contain the text a sighted person sees, because speech-control users say what they see. A fraction is drawn as the
// two characters "12" and a power as "x2", which the alternative ("1/2", "x^2") does not contain. When the alternative
// does not hold the drawn text, the name starts with the drawn text and then gives the alternative.
// Pure functions, so they can be tested without a browser.

/** Words of a text, the way axe compares a label with a name: bracketed parts dropped, punctuation and symbols as gaps. */
function words(text) {
  const withoutBrackets = (function strip(previous) {
    const next = previous.replace(/\([^()]*\)/g, '');
    return next === previous ? next : strip(next);
  })(text.normalize('NFKD').toLowerCase());
  return withoutBrackets.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

/** True when `inner` appears as an unbroken run of words inside `outer`. */
function containsRun(outer, inner) {
  if (inner.length === 0) return true;
  return outer.some((_, start) => inner.every((word, offset) => outer[start + offset] === word));
}

/**
 * The name for a maths-only option button.
 * @param {string} drawnText the text a sighted person sees on the button (the maths' own characters)
 * @param {string} alternativeText the maths' text alternative, one per formula, joined by spaces
 */
export function mathOptionName(drawnText, alternativeText) {
  const drawn = drawnText.replace(/\s+/g, ' ').trim();
  if (containsRun(words(alternativeText), words(drawn))) return alternativeText;
  return `${drawn} ${alternativeText}`;
}
