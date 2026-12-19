// Pictures for A-level glossary terms (hover pop-up and glossary page). One inline SVG per term id, no requests.
// One file per area in ./term-figures/, each with a <area>-more.mjs beside it for the later additions (they share ./term-figures/draw.mjs); this file joins them. Keys must be glossary term ids (the build checks).
import { FIGS as proof } from './term-figures/proof.mjs';
import { FIGS as proofMore } from './term-figures/proof-more.mjs';
import { FIGS as algebra } from './term-figures/algebra.mjs';
import { FIGS as algebraMore } from './term-figures/algebra-more.mjs';
import { FIGS as coordinate } from './term-figures/coordinate.mjs';
import { FIGS as coordinateMore } from './term-figures/coordinate-more.mjs';
import { FIGS as sequences } from './term-figures/sequences.mjs';
import { FIGS as sequencesMore } from './term-figures/sequences-more.mjs';
import { FIGS as trigonometry } from './term-figures/trigonometry.mjs';
import { FIGS as trigonometryMore } from './term-figures/trigonometry-more.mjs';
import { FIGS as exponentials } from './term-figures/exponentials.mjs';
import { FIGS as exponentialsMore } from './term-figures/exponentials-more.mjs';
import { FIGS as differentiation } from './term-figures/differentiation.mjs';
import { FIGS as differentiationMore } from './term-figures/differentiation-more.mjs';
import { FIGS as integration } from './term-figures/integration.mjs';
import { FIGS as integrationMore } from './term-figures/integration-more.mjs';
import { FIGS as numerical } from './term-figures/numerical.mjs';
import { FIGS as numericalMore } from './term-figures/numerical-more.mjs';
import { FIGS as vectors } from './term-figures/vectors.mjs';
import { FIGS as vectorsMore } from './term-figures/vectors-more.mjs';

export const TERM_FIGURES = {
  ...proof,
  ...proofMore,
  ...algebra,
  ...algebraMore,
  ...coordinate,
  ...coordinateMore,
  ...sequences,
  ...sequencesMore,
  ...trigonometry,
  ...trigonometryMore,
  ...exponentials,
  ...exponentialsMore,
  ...differentiation,
  ...differentiationMore,
  ...integration,
  ...integrationMore,
  ...numerical,
  ...numericalMore,
  ...vectors,
  ...vectorsMore,
};
