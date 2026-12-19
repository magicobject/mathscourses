// Large glossary diagrams for KS3: { '<glossary term id>': '<svg ...>' }, one file per topic area in term-figures/.
// How they are checked and shown: scripts/term-figures-lib.mjs and docs/book-authoring.md ("Glossary diagrams").
import { ANGLE_FIGURES } from './term-figures/angles.mjs';
import { CIRCLE_FIGURES } from './term-figures/circles.mjs';
import { SHAPE_FIGURES } from './term-figures/shapes.mjs';
import { SOLID_FIGURES } from './term-figures/solids.mjs';
import { TRANSFORM_FIGURES } from './term-figures/transform.mjs';
import { GRAPH_FIGURES } from './term-figures/graphs.mjs';
import { NUMBER_FIGURES } from './term-figures/number.mjs';
import { ALGEBRA_FIGURES } from './term-figures/algebra.mjs';
import { RATIO_FIGURES } from './term-figures/ratio.mjs';
import { PROB_FIGURES } from './term-figures/prob.mjs';
import { STATS_FIGURES } from './term-figures/stats.mjs';

export const TERM_FIGURES = {
  ...ANGLE_FIGURES,
  ...CIRCLE_FIGURES,
  ...SHAPE_FIGURES,
  ...SOLID_FIGURES,
  ...TRANSFORM_FIGURES,
  ...GRAPH_FIGURES,
  ...NUMBER_FIGURES,
  ...ALGEBRA_FIGURES,
  ...RATIO_FIGURES,
  ...PROB_FIGURES,
  ...STATS_FIGURES,
};
