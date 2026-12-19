// Large glossary pictures for the A-level Mechanics book: { '<glossary term id>': '<svg ...>' }. The pictures are drawn
// in src/book/mech/term-figures/*.mjs (one file per kind of term) and joined here; scripts/term-figures-lib.mjs checks
// every key is a glossary term. Each picture is `class="term-svg term-big"`, 320 units wide with text 14 to 16 units
// (docs/book-authoring.md, "Glossary diagrams").
import { FORCE_FIGURES } from './term-figures/forces.mjs';
import { MORE_FORCE_FIGURES } from './term-figures/forces-more.mjs';
import { MOTION_FIGURES } from './term-figures/motion.mjs';
import { PROJECTILE_FIGURES } from './term-figures/projectiles.mjs';
import { STATICS_FIGURES } from './term-figures/statics.mjs';

export const TERM_FIGURES = { ...FORCE_FIGURES, ...MORE_FORCE_FIGURES, ...MOTION_FIGURES, ...PROJECTILE_FIGURES, ...STATICS_FIGURES };
