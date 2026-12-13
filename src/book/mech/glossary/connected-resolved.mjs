// Glossary entries owned by the connected-resolved topic (src/pages/courses/a-level-mechanics/connected-resolved.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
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
