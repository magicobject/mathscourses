// The GCSE book (public since 27 Nov 2026). Kept out of pages.ts on purpose: these pages
// are not in the main nav and have their own shell, so the nav/footer/canonical specs
// that loop over ALL_PAGES must never include them.
export interface BookPage {
  path: string;
  titleContains: string;
  heading: RegExp;
}

export const BOOK_TOPICS: BookPage[] = [
  { path: '/courses/gcse/order-of-operations.html', titleContains: 'Order of operations', heading: /^Order of operations$/ },
  { path: '/courses/gcse/factors-multiples.html', titleContains: 'Factors and multiples', heading: /^Factors and multiples$/ },
  { path: '/courses/gcse/squares-roots.html', titleContains: 'Squares and square roots', heading: /^Squares and square roots$/ },
  { path: '/courses/gcse/shapes-angles.html', titleContains: 'Shapes and angles', heading: /^Shapes and angles$/ },
  { path: '/courses/gcse/algebra-basics.html', titleContains: 'Algebra basics', heading: /^Algebra basics$/ },
  { path: '/courses/gcse/place-value.html', titleContains: 'Place value', heading: /^Place value$/ },
  { path: '/courses/gcse/four-operations.html', titleContains: 'Add, subtract', heading: /Add, subtract, multiply, divide/ },
  { path: '/courses/gcse/negative-numbers.html', titleContains: 'Negative numbers', heading: /^Negative numbers$/ },
  { path: '/courses/gcse/fractions.html', titleContains: 'Fractions', heading: /^Fractions$/ },
  { path: '/courses/gcse/solving-equations.html', titleContains: 'Solving equations', heading: /^Solving equations$/ },
  { path: '/courses/gcse/pythagoras.html', titleContains: 'Pythagoras', heading: /Pythagoras/ },
  { path: '/courses/gcse/percentages.html', titleContains: 'Percentages', heading: /^Percentages$/ },
  { path: '/courses/gcse/ratio.html', titleContains: 'Ratio', heading: /^Ratio$/ },
  { path: '/courses/gcse/rearranging-formulae.html', titleContains: 'Rearranging formulae', heading: /^Rearranging formulae$/ },
  { path: '/courses/gcse/simultaneous-equations.html', titleContains: 'Simultaneous equations', heading: /^Simultaneous equations$/ },
  { path: '/courses/gcse/quadratic-equations.html', titleContains: 'Quadratic equations', heading: /^Quadratic equations$/ },
  { path: '/courses/gcse/trigonometry.html', titleContains: 'Trigonometry', heading: /^Trigonometry$/ },
  { path: '/courses/gcse/percentage-change.html', titleContains: 'Repeated percentage change', heading: /^Repeated percentage change$/ },
  { path: '/courses/gcse/inequalities.html', titleContains: 'Inequalities', heading: /^Inequalities$/ },
  { path: '/courses/gcse/bounds.html', titleContains: 'Bounds and error intervals', heading: /^Bounds\ and\ error\ intervals$/ },
  { path: '/courses/gcse/direct-inverse-proportion.html', titleContains: 'Direct and inverse proportion', heading: /^Direct\ and\ inverse\ proportion$/ },
  { path: '/courses/gcse/compound-measures.html', titleContains: 'Speed, density and other compound measures', heading: /^Speed,\ density\ and\ other\ compound\ measures$/ },
  { path: '/courses/gcse/similarity.html', titleContains: 'Similar shapes', heading: /^Similar\ shapes$/ },
  { path: '/courses/gcse/bearings.html', titleContains: 'Bearings', heading: /^Bearings$/ },
  { path: '/courses/gcse/transformations.html', titleContains: 'Transformations', heading: /^Transformations$/ },
  { path: '/courses/gcse/vectors.html', titleContains: 'Vectors', heading: /^Vectors$/ },
  { path: '/courses/gcse/constructions-loci.html', titleContains: 'Constructions and loci', heading: /^Constructions\ and\ loci$/ },
  { path: '/courses/gcse/circle-theorems.html', titleContains: 'Circle theorems', heading: /^Circle\ theorems$/ },
  { path: '/courses/gcse/surds.html', titleContains: 'Surds', heading: /^Surds$/ },
  { path: '/courses/gcse/algebraic-fractions.html', titleContains: 'Algebraic fractions', heading: /^Algebraic\ fractions$/ },
  { path: '/courses/gcse/sine-cosine-rules.html', titleContains: 'Sine and cosine rules', heading: /^Sine\ and\ cosine\ rules$/ },
  { path: '/courses/gcse/three-d-pythagoras-trig.html', titleContains: '3D Pythagoras and trigonometry', heading: /^3D Pythagoras and trigonometry$/ },
  { path: '/courses/gcse/circle-equation.html', titleContains: 'The equation of a circle and its tangent', heading: /^The equation of a circle and its tangent$/ },
  { path: '/courses/gcse/proof.html', titleContains: 'Proof', heading: /^Proof$/ },
  { path: '/courses/gcse/rates-of-change.html', titleContains: 'Rates of change and the area under a graph', heading: /^Rates of change and the area under a graph$/ },
  { path: '/courses/gcse/differentiation.html', titleContains: 'Differentiation', heading: /^Differentiation$/ },
  { path: '/courses/gcse/iteration.html', titleContains: 'Iteration', heading: /^Iteration$/ },
  { path: '/courses/gcse/functions-graphs.html', titleContains: 'Functions and graphs', heading: /^Functions\ and\ graphs$/ },
  { path: '/courses/gcse/conditional-probability.html', titleContains: 'Conditional probability', heading: /^Conditional\ probability$/ },
  { path: '/courses/gcse/histograms-cumulative-frequency.html', titleContains: 'Histograms, cumulative frequency and box plots', heading: /^Histograms,\ cumulative\ frequency\ and\ box\ plots$/ },
  { path: '/courses/gcse/area-perimeter.html', titleContains: 'Area and perimeter', heading: /^Area and perimeter$/ },
  { path: '/courses/gcse/circles.html', titleContains: 'Circles', heading: /^Circles$/ },
  { path: '/courses/gcse/solids.html', titleContains: '3D solids', heading: /^3D solids: pyramids, cones and spheres$/ },
  { path: '/courses/gcse/probability-basics.html', titleContains: 'Probability', heading: /^Probability$/ },
  { path: '/courses/gcse/averages.html', titleContains: 'Averages and spread', heading: /^Averages and spread$/ },
  { path: '/courses/gcse/sequences.html', titleContains: 'Sequences', heading: /^Sequences$/ },
  { path: '/courses/gcse/coordinates-graphs.html', titleContains: 'Coordinates and straight-line graphs', heading: /^Coordinates and straight-line graphs$/ },
  { path: '/courses/gcse/indices.html', titleContains: 'Powers and indices', heading: /^Powers and indices$/ },
];

export const BOOK_PAGES: BookPage[] = [
  { path: '/courses/gcse/', titleContains: 'GCSE Maths Course', heading: /built from the ground up/i },
  { path: '/courses/gcse/glossary.html', titleContains: 'Glossary', heading: /language of maths/i },
  { path: '/courses/gcse/diagnostic.html', titleContains: 'Find Your Gaps', heading: /Where should I start/ },
  { path: '/courses/gcse/practice.html', titleContains: 'Mixed Practice', heading: /^Give me five$/ },
  { path: '/courses/gcse/command-words.html', titleContains: 'Question Words', heading: /What the question is asking you to do/ },
  { path: '/courses/gcse/route.html', titleContains: 'Study Routes', heading: /^Which route is for you\?$/ },
  { path: '/courses/gcse/foundation.html', titleContains: 'Practice Papers for Grades 4 to 6', heading: /^Practice papers for grades 4 to 6$/ },
  { path: '/courses/gcse/stretch.html', titleContains: 'Stretch Papers', heading: /^Stretch papers for grades 7, 8 and 9$/ },
  { path: '/courses/gcse/teachers.html', titleContains: 'For Teachers', heading: /Using the course in a classroom/ },
  { path: '/courses/gcse/parents.html', titleContains: 'Parents and Carers', heading: /guide for parents and carers/i },
  { path: '/courses/gcse/how-to-use.html', titleContains: 'How to Use This Course', heading: /^How to use this course$/ },
  { path: '/courses/gcse/raise-your-grade.html', titleContains: 'Raise Your Grade', heading: /move up a grade/i },
  ...BOOK_TOPICS,
];

// The teacher lesson plans (pilot): noindex, out of the sitemap, so kept apart from BOOK_PAGES. The accessibility
// specs and test/gcse-lessons.spec.ts walk them. Lesson counts: src/book/lessons.mjs.
const PILOT_LESSON_COUNTS: Record<string, number> = {
  pythagoras: 5, fractions: 6, sequences: 5,
  'place-value': 4, 'four-operations': 5, 'negative-numbers': 5, 'order-of-operations': 5, 'factors-multiples': 5,
  'squares-roots': 6, percentages: 7, indices: 8, surds: 6, bounds: 5,
  'algebra-basics': 5, 'solving-equations': 4, 'rearranging-formulae': 4, 'simultaneous-equations': 6, 'quadratic-equations': 10,
  'coordinates-graphs': 6,
  inequalities: 8, 'algebraic-fractions': 6, iteration: 5, 'functions-graphs': 5,
  ratio: 7, 'percentage-change': 5, 'direct-inverse-proportion': 7, 'compound-measures': 13,
  'shapes-angles': 9, 'area-perimeter': 9, circles: 8, similarity: 8, trigonometry: 11,
  transformations: 12, vectors: 10, 'constructions-loci': 10, bearings: 9, 'sine-cosine-rules': 10, solids: 11, 'circle-theorems': 12,
  'probability-basics': 19, averages: 17, 'histograms-cumulative-frequency': 11, 'conditional-probability': 9, 'three-d-pythagoras-trig': 6, 'circle-equation': 6, proof: 9, 'rates-of-change': 6,
  differentiation: 8,
};
const PILOT_TOPIC_NAMES: Record<string, string> = {
  pythagoras: 'Pythagoras', fractions: 'Fractions', sequences: 'Sequences',
  'place-value': 'Place value', 'four-operations': 'Add, subtract, multiply, divide', 'negative-numbers': 'Negative numbers',
  'order-of-operations': 'Order of operations', 'factors-multiples': 'Factors and multiples', 'squares-roots': 'Squares and square roots',
  percentages: 'Percentages', indices: 'Powers and indices', surds: 'Surds', bounds: 'Bounds and error intervals',
  'algebra-basics': 'Algebra basics', 'solving-equations': 'Solving equations', 'rearranging-formulae': 'Rearranging formulae',
  'simultaneous-equations': 'Simultaneous equations', 'quadratic-equations': 'Quadratic equations', 'coordinates-graphs': 'Coordinates and straight-line graphs',
  inequalities: 'Inequalities', 'algebraic-fractions': 'Algebraic fractions', iteration: 'Iteration', 'functions-graphs': 'Functions and graphs',
  ratio: 'Ratio', 'percentage-change': 'Repeated percentage change', 'direct-inverse-proportion': 'Direct and inverse proportion', 'compound-measures': 'Speed, density and other compound measures',
  'shapes-angles': 'Shapes and angles', 'area-perimeter': 'Area and perimeter', circles: 'Circles', similarity: 'Similar shapes', trigonometry: 'Trigonometry',
  transformations: 'Transformations', vectors: 'Vectors', 'constructions-loci': 'Constructions and loci', bearings: 'Bearings', 'sine-cosine-rules': 'Sine and cosine rules', solids: '3D solids: pyramids, cones and spheres', 'circle-theorems': 'Circle theorems',
  'probability-basics': 'Probability', averages: 'Averages and spread', 'histograms-cumulative-frequency': 'Histograms, cumulative frequency and box plots', 'conditional-probability': 'Conditional probability', 'three-d-pythagoras-trig': '3D Pythagoras and trigonometry', 'circle-equation': 'The equation of a circle and its tangent', proof: 'Proof', 'rates-of-change': 'Rates of change and the area under a graph',
  differentiation: 'Differentiation',
};
export const LESSON_PAGES: BookPage[] = [
  { path: '/courses/gcse/lessons/', titleContains: 'Lesson plans', heading: /^Lesson plans$/ },
  ...Object.entries(PILOT_LESSON_COUNTS).flatMap(([topic, count]) =>
    Array.from({ length: count }, (_, i) => ({
      path: `/courses/gcse/lessons/${topic}-${i + 1}.html`,
      titleContains: 'Teacher lesson plan',
      heading: new RegExp(`^${PILOT_TOPIC_NAMES[topic]}`),
    }))),
];
