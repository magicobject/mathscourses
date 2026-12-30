// Pictures for A-level Statistics glossary terms (hover pop-up and glossary page): TERM_FIGURES = { '<term id>': '<svg ...>' }.
// One file per area in ./term-figures/, drawn with the kit Further Statistics uses (../fstats/term-figures/draw.mjs) from
// the formulas in ../fstats/term-figures/maths.mjs. Terms the two books share reuse the Further Statistics picture, so there
// is one source for it. Keys must be glossary term ids (scripts/term-figures-lib.mjs checks).
import { FIGS as data } from './term-figures/data.mjs';
import { FIGS as probability } from './term-figures/probability.mjs';
import { FIGS as distributions } from './term-figures/distributions.mjs';
import { FIGS as testing } from './term-figures/testing.mjs';

export const TERM_FIGURES = {
  ...data,
  ...probability,
  ...distributions,
  ...testing,
};
