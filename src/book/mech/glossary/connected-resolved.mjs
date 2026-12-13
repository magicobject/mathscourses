// Glossary terms for the Connected particles on slopes and rough surfaces topic page
// (src/pages/courses/a-level-mechanics/connected-resolved.html).
//
// GLOSSARY_ENTRIES is empty on purpose: the build refuses a glossary term until the book has a glossary page (phase 3 of
// docs/alevel-mechanics-plan.md), and test-unit/mech.test.mjs pins the glossary as empty until then. The entries are
// written now and kept in PENDING_GLOSSARY_ENTRIES (nothing reads that name), so phase 3 moves them across by renaming the
// export. The page uses no {term:...} link until then. Terms other topics teach (tension, light, inextensible, smooth,
// rough, friction, normal reaction) are left to those topics, so two files never define the same id.
export const GLOSSARY_ENTRIES = [];

export const PENDING_GLOSSARY_ENTRIES = [
  {
    id: 'taut-string',
    term: 'taut',
    strand: 'me-forces',
    def: 'A string is taut when it is stretched straight, so that it pulls on both bodies it joins. A taut string has a tension greater than zero.',
    example: 'A particle on a table is pulled along by a hanging particle through a taut string, so both have the same acceleration.',
    watch: 'A string can only pull. It cannot push, so it cannot stay taut if its two ends move towards each other.',
    see: ['slack-string'],
  },
  {
    id: 'slack-string',
    term: 'slack',
    strand: 'me-forces',
    def: 'A string is slack when its ends are closer together than its length, so it hangs loose and pulls with no force. The tension in a slack string is zero.',
    example: 'When a hanging particle lands on the floor and stops, the string to the particle on the table goes slack, and the tension is zero.',
    watch: 'Once the string is slack, the two particles no longer share an acceleration, because the string no longer links them.',
    see: ['taut-string'],
  },
];
