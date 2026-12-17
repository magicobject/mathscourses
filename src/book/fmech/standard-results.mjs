// The standard centre-of-mass results the Further Mechanics course uses (docs/further-mechanics-plan.md, stage E4):
// one list, so no result is typed twice. A page shows them through the {standard-results} token (the "Formulae you are
// given" box, scripts/build-fmech.mjs), and the lesson that uses a result says where it comes from.
//
// Checked at stage E0 (15 Dec 2026) against the formulae booklets, docs/further-mechanics-syllabus.md section 1:
// the AQA booklet, Pearson Edexcel's "Mathematical formulae and statistical tables" (Further Mechanics) and OCR A's
// A-level Further Mathematics booklet all give these seven. The MEI booklet gives no centre-of-mass results (MEI
// expects the rod, rectangle and triangle to be known and gives anything else in the question). No booklet gives a
// semicircle on a line of its own: it is the sector (or arc) with the half-angle a right angle. Edexcel's AS booklet
// gives the first three only.
//
// Each result: id; shape (words); result (the maths shorthand of scripts/book-math.mjs); measured (where from, in
// words); boards (the board ids of src/book/fmech/topics.mjs whose booklet prints it). The angle of a sector or arc is
// 2 alpha at the centre, alpha in radians.

/** Board ids whose formulae booklet prints a result (MEI's prints none of them). */
const BOOKLET_BOARDS = Object.freeze(['aqa', 'edexcel-fm2', 'ocr']);

export const STANDARD_RESULTS = Object.freeze([
  { id: 'triangle', shape: 'Uniform triangular lamina', result: 'frac(2, 3)', measured: 'of the way along each median from its vertex', boards: BOOKLET_BOARDS },
  { id: 'arc', shape: 'Uniform circular arc, radius r, angle 2alpha at the centre', result: 'frac(r sin alpha, alpha)', measured: 'from the centre, on the line of symmetry', boards: BOOKLET_BOARDS },
  { id: 'sector', shape: 'Uniform sector of a circle, radius r, angle 2alpha at the centre', result: 'frac(2r sin alpha, 3alpha)', measured: 'from the centre, on the line of symmetry', boards: BOOKLET_BOARDS },
  { id: 'solid-hemisphere', shape: 'Uniform solid hemisphere, radius r', result: 'frac(3, 8) r', measured: 'from the centre of the flat face', boards: BOOKLET_BOARDS },
  { id: 'hemispherical-shell', shape: 'Uniform hemispherical shell, radius r', result: 'frac(1, 2) r', measured: 'from the centre', boards: BOOKLET_BOARDS },
  { id: 'solid-cone', shape: 'Uniform solid cone or pyramid, height h', result: 'frac(1, 4) h', measured: 'above the base, on the line from the centre of the base to the vertex', boards: BOOKLET_BOARDS },
  { id: 'conical-shell', shape: 'Uniform conical shell, height h', result: 'frac(1, 3) h', measured: 'above the base, on the line from the centre of the base to the vertex', boards: BOOKLET_BOARDS },
]);

const escapeHtml = (text) => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/** The "Formulae you are given" box: every standard result, as a list. Maths is written {m:...} for the build to expand. */
export function standardResultsBox() {
  const items = STANDARD_RESULTS.map((r) => `<li data-result="${r.id}">${escapeHtml(r.shape).replace(/2alpha/g, '{m:2alpha}')}: {m:${r.result}} ${escapeHtml(r.measured)}</li>`);
  return `<div class="key standard-results"><p><b>Formulae you are given.</b> These centres of mass are printed in the AQA, Edexcel and OCR A formulae booklets. MEI&rsquo;s booklet does not print them: check your own board&rsquo;s booklet.</p>`
    + `<ul>${items.join('')}</ul></div>`;
}
