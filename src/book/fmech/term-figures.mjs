// Pictures for Further Mechanics glossary terms: { '<term id>': '<svg ...>' }. They are loaded by scripts/term-figures-lib.mjs and
// appear large on the glossary page and in the pop-up from a dotted word. Each file under term-figures/ draws its own topics'
// terms with the kit (term-figures/kit.mjs); this file joins them. docs/book-authoring.md, "Glossary diagrams".
import { FIGS as CENTRES } from './term-figures/centres.mjs';
import { FIGS as CIRCULAR } from './term-figures/circular.mjs';
import { FIGS as ENERGY } from './term-figures/energy.mjs';
import { FIGS as SPRINGS } from './term-figures/springs.mjs';
import { FIGS as COLLISIONS } from './term-figures/collisions.mjs';
import { FIGS as STATICS } from './term-figures/statics.mjs';

export const TERM_FIGURES = { ...CENTRES, ...CIRCULAR, ...ENERGY, ...SPRINGS, ...COLLISIONS, ...STATICS };
