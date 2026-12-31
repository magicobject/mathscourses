// Glossary entries owned by the centre-of-mass-solids topic (src/pages/courses/further-mechanics/centre-of-mass-solids.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'solid-of-revolution',
    term: 'Solid of revolution',
    strand: 'fm-centres',
    def: 'The solid made when a region is turned through a full turn about an axis, as the region under a curve turns about the x-axis. Further Pure finds its volume; this course finds its centre of mass, which lies on the axis.',
    example: 'Turning the region under y = 2x from x = 0 to x = 5 about the x-axis makes a solid cone with its vertex at the origin.',
    watch: 'The radius of the solid at x is the height of the curve, y, so the area of its cross-section is pi y squared, not y.',
    see: ['disc', 'centre-of-mass'],
  },
  {
    id: 'disc',
    term: 'Disc',
    strand: 'fm-centres',
    def: 'A thin slice of a solid of revolution, cut at right angles to its axis, of thickness delta x and radius y. Its volume is pi y squared delta x, and it is so thin that all of its mass is at the same x, on the axis.',
    example: 'The disc at x = 3 of the solid made from y = x, of thickness 0.1, has radius 3 and volume 0.9 pi.',
    watch: 'The centre of a disc is on the axis, at its middle, not at its rim.',
    see: ['solid-of-revolution', 'strip'],
  },
  {
    id: 'frustum',
    term: 'Frustum',
    strand: 'fm-centres',
    def: 'The part of a cone left when a smaller cone is cut off its top by a cut parallel to the base. Its centre of mass is found as the large cone with the small cone taken away.',
    example: 'A lampshade or a bucket is shaped like a frustum.',
    watch: 'A frustum is not half a cone: the small cone cut off has much less than half the volume, because volume goes with the cube of the size.',
    see: ['composite-body'],
  },
  {
    id: 'density',
    term: 'Density',
    strand: 'fm-centres',
    def: 'The mass of each cubic metre of a material, in kilograms per cubic metre, written ρ (the Greek letter rho). For a rod it can mean the mass of each metre of length. The mass of a piece is its density times its volume.',
    example: 'A cone of volume 0.02 cubic metres made of a material of density 500 kilograms per cubic metre has a mass of 10 kilograms.',
    watch: 'When two parts have different densities, multiply each volume by its own density before using the table: the volumes alone are no longer in proportion to the masses.',
    see: ['uniform', 'centre-of-mass'],
  },
];
