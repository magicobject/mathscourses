// Glossary entries owned by the further-kinematics topic (src/pages/courses/further-mechanics/further-kinematics.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}.
export const GLOSSARY_ENTRIES = [
  {
    id: 'acceleration-of-displacement',
    term: 'Acceleration as a function of displacement',
    strand: 'fm-variable',
    def: 'An acceleration given by a rule in terms of the particle’s displacement x, such as a = 12 − 6x, so it changes as the particle moves. Write the acceleration as v dv/dx and integrate both sides to find v squared in terms of x.',
    example: 'With a = 6x and the particle at rest at O, v dv/dx = 6x gives half v squared = 3x squared, so v squared = 6x squared and v is about 2.45 metres per second when x = 1.',
    watch: 'You cannot integrate an acceleration in terms of x with respect to t: you do not yet know x in terms of t.',
    see: ['acceleration-of-velocity', 'separating-variables'],
  },
  {
    id: 'acceleration-of-velocity',
    term: 'Acceleration as a function of velocity',
    strand: 'fm-variable',
    def: 'An acceleration given by a rule in terms of the particle’s velocity v, such as a = −0.4v, as when a resistance grows with speed. Write it as dv/dt to find a time, or as v dv/dx to find a distance, then separate the variables.',
    example: 'With a = −0.4v, dv/dt = −0.4v gives v = u e to the power −0.4t, and v dv/dx = −0.4v gives v = u − 0.4x.',
    watch: 'Choose the form by what is wanted: dv/dt brings in the time, v dv/dx brings in the distance.',
    see: ['acceleration-of-displacement', 'separating-variables'],
  },
  {
    id: 'separating-variables',
    term: 'Separating the variables',
    strand: 'fm-variable',
    def: 'Rearranging a differential equation so that each variable is on its own side with its own small change, then integrating both sides. A-level Pure teaches it with x and y; in mechanics the variables are v with t, or v with x.',
    example: 'dv/dt = −2v becomes the integral of 1 over v with respect to v equals the integral of −2 with respect to t, so ln v = −2t + c.',
    watch: 'Separate before integrating. Integrating dv/dt = −2v with respect to t gives an integral of v dt, which you cannot find without knowing v in terms of t.',
    see: ['acceleration-of-velocity'],
  },
];
