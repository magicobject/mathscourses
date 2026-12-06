// The shared bracket guard (spec 3.3, B5, docs/specs/improvements/a-level/trig-identities.md). Wherever sin, cos, tan,
// sec, cosec or cot is applied to an angle, the angle goes in round brackets, so `sin(x)`, not `sin x`. unbracketedTrigSnippets
// returns one snippet of context for each use that is not bracketed, so a failure shows where the unbracketed use is.
//
// Flagged: the function, then an optional power (^2, ^(2), &sup2;, a superscript character), then a gap (a space, a
// no-break space or &nbsp;), then an angle: a number, a minus sign, a bracket-free letter angle (x, kx, 2x, y, A) or a
// Greek letter or name (alpha, theta, &theta;). Also flagged: a power or theta written with no gap (sin^2x, sin&theta;).
// Passed: bracketed forms (sin(x), sin^2(x), sin^(-1)(0.5)), the words sine, cosine, tangent, secant, cosecant and cotangent,
// names used as names ("the tan graph", "sin or cos", "Cos, All, Sin, Tan", "1 + tan\u00b2 = sec\u00b2") and Math.sin(x).

// "cosec" is listed first so that "cos" is never matched as the start of "cosec". arcsin, arccos and arctan take
// brackets too (owner decision, 6 Dec 2026); \b stops "sin" matching inside "arcsin".
const TRIG_FUNCTION = '(?:cosec|arcsin|arccos|arctan|sin|cos|tan|sec|cot)';

// A power: ^2, ^(2), ^(-1), ^-1, &sup2;, a superscript character, or a raised -1 (&minus;&sup1; or ⁻¹).
const POWER = String.raw`(?:\^\d+|\^\(-?\d+\)|\^-1|&minus;&sup1;|\u207b\u00b9|&sup\d;|[\u00b2\u00b3])`;

// The gap before a spaced angle: a space or a no-break space, as the character or as &nbsp;.
const GAP = String.raw`(?:[ \u00a0]|&nbsp;)+`;

// Greek letters, as characters or as HTML entities, and as the words a page might write out.
const GREEK_NAME = 'alpha|beta|gamma|delta|epsilon|theta|lambda|mu|pi|phi|psi|rho|sigma|tau|omega|chi|eta';
const GREEK_ANGLE = String.raw`(?:[\u0391-\u03a9\u03b1-\u03c9]|&(?:${GREEK_NAME});|(?:${GREEK_NAME})\b)`;

// A letter angle: a single letter (y, A), or a letter after a number or a letter (2x, kx). "or", "has" and "graph"
// fail because a second letter follows the first.
const LETTER_ANGLE = String.raw`\d*(?:[a-z]x|[a-zA-Z])(?![a-zA-Z])`;

// What may come after a gap. A bracket is included so that a spaced bracket is still flagged, as the guard always did.
const ANGLE_AFTER_GAP = String.raw`[0-9(\u03b8\u2212-]|${GREEK_ANGLE}|${LETTER_ANGLE}`;

// What may come directly after a power, with no gap.
const ANGLE_AFTER_POWER = String.raw`[0-9\u03b8]|&theta;|${GREEK_ANGLE}|${LETTER_ANGLE}`;

// The unbracketed forms, one alternative each: with a gap, with a power and no gap, and theta with no gap.
// A letter just before the function stops "sin" matching inside "arcsin", while a digit before it (7cos t, 2sin x) is
// still checked: a leading \b missed those.
const UNBRACKETED_TRIG = new RegExp(
  [
    String.raw`(?<![A-Za-z])${TRIG_FUNCTION}${POWER}?${GAP}(?=${ANGLE_AFTER_GAP})`,
    String.raw`(?<![A-Za-z])${TRIG_FUNCTION}${POWER}(?=${ANGLE_AFTER_POWER})`,
    String.raw`(?<![A-Za-z])${TRIG_FUNCTION}(?=&theta;|\u03b8)`,
  ].join('|'),
  'g',
);

const SNIPPET_CHARS_BEFORE = 25;
const SNIPPET_CHARS_AFTER = 35;

export function unbracketedTrigSnippets(text: string): string[] {
  return [...text.matchAll(UNBRACKETED_TRIG)].map((match) => {
    const start = match.index ?? 0;
    return text.slice(Math.max(0, start - SNIPPET_CHARS_BEFORE), start + SNIPPET_CHARS_AFTER);
  });
}
