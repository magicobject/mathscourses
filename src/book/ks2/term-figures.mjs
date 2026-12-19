// Large diagrams for the KS2 glossary (the maths words page and the pop-up on a dotted word). Each key is a glossary
// term id. The pictures are drawn by the helpers in term-figures/lib.mjs; see docs/book-authoring.md, "Glossary diagrams".
import { NUMBER_FIGURES } from './term-figures/numbers.mjs';
import { FRACTION_FIGURES } from './term-figures/fractions.mjs';
import { SHAPE_FIGURES } from './term-figures/shapes.mjs';
import { ANGLE_FIGURES } from './term-figures/angles.mjs';
import { TIME_FIGURES } from './term-figures/time.mjs';
import { DATA_FIGURES } from './term-figures/data.mjs';
import { MEASURE_FIGURES } from './term-figures/measures.mjs';

const groups = [NUMBER_FIGURES, FRACTION_FIGURES, SHAPE_FIGURES, ANGLE_FIGURES, TIME_FIGURES, DATA_FIGURES, MEASURE_FIGURES];

/** Joins the groups, refusing a term drawn twice. */
function joinGroups(lists) {
  const joined = {};
  for (const list of lists) {
    for (const [id, svg] of Object.entries(list)) {
      if (id in joined) throw new Error(`ks2 term-figures: "${id}" is drawn in two files`);
      joined[id] = svg;
    }
  }
  return joined;
}

export const TERM_FIGURES = joinGroups(groups);
