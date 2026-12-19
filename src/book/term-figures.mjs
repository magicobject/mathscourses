// Pictures that explain a glossary term. They appear in the hover / tap pop-up
// and on the glossary page. One picture per term id; all are inline SVG (no requests).
// The large pictures (class term-big) live in ./term-figures/*.mjs, one file per area.
// Angles use degrees measured anticlockwise from the right (like a maths diagram).

import { FIGS as angles } from './term-figures/angles.mjs';
import { FIGS as circles } from './term-figures/circles.mjs';
import { FIGS as triangles } from './term-figures/triangles.mjs';
import { FIGS as solids } from './term-figures/solids.mjs';
import { FIGS as graphs } from './term-figures/graphs.mjs';
import { FIGS as motion } from './term-figures/motion.mjs';
import { FIGS as number } from './term-figures/number.mjs';
import { FIGS as algebra } from './term-figures/algebra.mjs';
import { FIGS as stats } from './term-figures/stats.mjs';
import { FIGS as transform } from './term-figures/transform.mjs';

export const TERM_FIGURES = {
  ...angles,
  ...circles,
  ...triangles,
  ...solids,
  ...graphs,
  ...motion,
  ...number,
  ...algebra,
  ...stats,
  ...transform,
};

/** Small pictures for terms that appear on a page: [id, svg] pairs for ids that have one. */
export function figuresFor(ids, figures = TERM_FIGURES) {
  return [...new Set(ids)].filter((id) => figures[id]).map((id) => [id, figures[id]]);
}
