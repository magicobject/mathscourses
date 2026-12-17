// Glossary entries owned by the centre-of-mass-integration topic (src/pages/courses/further-mechanics/centre-of-mass-integration.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'strip',
    term: 'Strip',
    strand: 'fm-centres',
    def: 'A thin rectangle cut from a region, from the x-axis up to the curve, of width delta x. It is so narrow that all of it is at the same x, so it acts as a particle at the middle of its height.',
    example: 'In the region under y = x squared, the strip at x = 5 has height 25 and centre (5, 12.5).',
    watch: 'The centre of a strip is half way up it, not at its top and not on the x-axis. Between two curves the strip runs from the lower curve to the upper one.',
    see: ['moment-of-a-strip', 'lamina'],
  },
  {
    id: 'moment-of-a-strip',
    term: 'Moment of a strip',
    strand: 'fm-centres',
    def: 'The mass of a strip times the distance of its centre from an axis. About the y-axis it is the mass times x; about the x-axis it is the mass times half the height of the strip. Adding the moments of all the strips is what the integrals on the page do.',
    example: 'A strip of mass 2 kilograms with its centre at (3, 4.5) has a moment of 6 about the y-axis and 9 about the x-axis.',
    watch: 'About the x-axis use half the height, so the integral holds a half times y squared, not y squared.',
    see: ['strip', 'centroid'],
  },
  {
    id: 'centroid',
    term: 'Centroid',
    strand: 'fm-centres',
    def: 'The centre of a shape or region worked out from its area alone. For a uniform lamina it is the same point as the centre of mass, because the mass of every piece is in proportion to its area.',
    example: 'The centroid of the region under y = x squared from x = 0 to x = 8 is at x = 6, three quarters of the way across.',
    watch: 'A centroid is not the midpoint of the interval of x: the region is usually heavier on one side.',
    see: ['centre-of-mass', 'lamina'],
  },
];
