// The A-level Statistics course's own glossary terms, gathered from one file per strand (docs/glossary-structure.md):
// src/book/stats/glossary/<area>.mjs, where <area> is the strand id without "st-", each exporting
// GLOSSARY_ENTRIES = [{ id, term, def, strand, example, watch?, flip?, see?, aka? }]. A term is defined once, in the strand
// that teaches it first. test-unit/stats-glossary.test.mjs checks the shape of every entry; the build fails on an unknown
// strand or a duplicate id.
import { GLOSSARY_ENTRIES as data } from './glossary/data.mjs';
import { GLOSSARY_ENTRIES as probability } from './glossary/probability.mjs';
import { GLOSSARY_ENTRIES as distributions } from './glossary/distributions.mjs';
import { GLOSSARY_ENTRIES as testing } from './glossary/testing.mjs';

/** Every entry, with the area whose file holds it. */
export const GLOSSARY_BY_AREA = [
  { area: 'data', entries: data },
  { area: 'probability', entries: probability },
  { area: 'distributions', entries: distributions },
  { area: 'testing', entries: testing },
];

export const GLOSSARY = GLOSSARY_BY_AREA.flatMap(({ entries }) => entries);
