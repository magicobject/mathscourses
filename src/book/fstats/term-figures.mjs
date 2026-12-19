// Pictures for Further Statistics glossary terms (hover pop-up and glossary page): TERM_FIGURES = { '<term id>': '<svg ...>' }.
// One file per area in ./term-figures/ (drawn with ./term-figures/draw.mjs, from the formulas in ./term-figures/maths.mjs);
// this file joins them. Keys must be glossary term ids (scripts/term-figures-lib.mjs checks).
import { FIGS as discrete } from './term-figures/discrete.mjs';
import { FIGS as continuous } from './term-figures/continuous.mjs';
import { FIGS as estimation } from './term-figures/estimation.mjs';
import { FIGS as testing } from './term-figures/testing.mjs';
import { FIGS as bivariate } from './term-figures/bivariate.mjs';

export const TERM_FIGURES = {
  ...discrete,
  ...continuous,
  ...estimation,
  ...testing,
  ...bivariate,
};
