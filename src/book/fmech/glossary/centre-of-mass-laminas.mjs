// Glossary entries owned by the centre-of-mass-laminas topic (src/pages/courses/further-mechanics/centre-of-mass-laminas.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'lamina',
    term: 'Lamina',
    strand: 'fm-centres',
    def: 'A flat body so thin that its thickness is ignored. A uniform lamina has the same mass on every square metre, so the mass of any piece is proportional to its area.',
    example: 'A uniform rectangular sheet of metal 8 metres by 3 metres has a mass of 30 kilograms. A piece of half its area has a mass of 15 kilograms.',
    watch: 'A lamina has area but no thickness in the model, so its centre of mass is a point in the plane of the sheet. It can lie outside the lamina, for example in the gap of an L-shape with thin arms.',
    see: ['uniform', 'composite-body'],
  },
  {
    id: 'composite-body',
    term: 'Composite body',
    strand: 'fm-centres',
    def: 'A body built from simpler pieces, such as rectangles, triangles and semicircles, joined together. Each uniform piece is replaced by a particle at its own centre of mass, and the centre of mass of the whole is found as for particles.',
    example: 'An L-shaped lamina is a composite body made of two rectangles. Each rectangle acts as a particle at its centre, with a mass proportional to its area.',
    watch: 'A piece cut out of a body counts as a piece with negative mass. Measure every centre from the same origin.',
    see: ['lamina', 'centre-of-mass'],
  },
  {
    id: 'median',
    term: 'Median',
    strand: 'fm-centres',
    def: 'A line from a vertex of a triangle to the midpoint of the opposite side. The three medians meet at one point, which is the centre of mass of a uniform triangular lamina.',
    example: 'In a triangle with vertices at (0, 0), (6, 0) and (0, 3), the median from (0, 0) goes to the midpoint of the opposite side, (3, 1.5).',
    watch: 'The centre of mass is two thirds of the way along a median from the vertex, which is one third of the way from the midpoint of the side. It is not at the midpoint of the median.',
    see: ['lamina'],
  },
  {
    id: 'framework',
    term: 'Framework',
    strand: 'fm-centres',
    def: 'A shape made of wire or thin rods joined together, such as a wire bent into a triangle. For a uniform wire the mass of a piece is proportional to its length, and each straight side acts as a particle at its midpoint.',
    example: 'A uniform wire bent into a triangle with sides 3, 4 and 5 centimetres has three pieces of mass in the ratio 3 to 4 to 5.',
    watch: 'Use lengths for a framework and areas for a lamina. The centre of mass of a wire triangle is not the centre of mass of the triangular lamina with the same corners.',
    see: ['lamina', 'composite-body'],
  },
];
