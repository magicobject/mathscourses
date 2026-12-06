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

/**
 * The name for an option that mixes words and maths. Each formula is read in place as its drawn text then its text
 * alternative, so the drawn text stays in the name ("It is 34 3/4"). With several formulas that breaks the drawn
 * text's run ("It is 12 1/2 or 34 3/4" does not hold "It is 12 or 34"), so the name then starts with everything
 * drawn and reads the option in full after it.
 * @param {Array<{text: string} | {drawn: string, alt: string}>} parts the option's text and formulas, in order
 */
export function mixedOptionName(parts) {
  const squeeze = (text) => text.replace(/\s+/g, ' ').trim();
  const visible = squeeze(parts.map((part) => ('text' in part ? part.text : part.drawn)).join(''));
  const inPlace = squeeze(parts.map((part) => ('text' in part ? part.text : mathOptionName(part.drawn, part.alt))).join(''));
  if (containsRun(words(inPlace), words(visible))) return inPlace;
  return `${visible} ${squeeze(parts.map((part) => ('text' in part ? part.text : part.alt)).join(''))}`;
}
