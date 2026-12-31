// The largest reading text (the "A+" button in Reading options, 150%) on a 320px phone. Pages of every course that once
// scrolled sideways or had a heading cut off there, chosen so that each cause is covered at least twice: long words in
// headings, formulas in text, tables, formulas on answer buttons, pictures as wide as the screen, tick lists, and the KS1 tools.
import { testNoSidewaysScroll } from './support/scroll-boxes';

const PATHS = [
  '/courses/a-level/trig-reciprocal-inverse.html', '/courses/a-level/polynomials.html', '/courses/a-level/radians.html', '/courses/a-level/key/inequalities.html',
  '/courses/a-level-statistics/choosing-model.html', '/courses/a-level-statistics/bivariate.html',
  '/courses/a-level-mechanics/moments.html', '/courses/a-level-mechanics/projectiles.html',
  '/courses/further-pure/induction.html', '/courses/further-pure/rational-inequalities.html', '/courses/further-pure/subgroups-isomorphism.html',
  '/courses/further-statistics/expectation-variance.html', '/courses/further-statistics/wilcoxon-rank-sum.html',
  '/courses/further-mechanics/centre-of-mass-laminas.html', '/courses/further-mechanics/leaving-the-circle.html',
  '/courses/further-mechanics/gravitation.html', '/courses/further-mechanics/dimensional-analysis.html', '/courses/further-mechanics/glossary.html',
  '/courses/beyond/papers/guided-long-paper.html',
  '/university/map.html', '/university/analysis.html',
  '/courses/gcse/conditional-probability.html', '/courses/gcse/averages.html', '/courses/gcse/indices.html', '/courses/gcse/transformations.html', '/courses/gcse/index.html',
  '/courses/ks3/y9-trig-angles.html', '/courses/ks3/y9-complex-equations.html', '/courses/ks3/y8-money-interest.html',
  '/courses/ks2/index.html', '/courses/ks2/y4-shapes.html',
  '/courses/ks1/index.html', '/courses/ks1/y1-add-20.html', '/courses/ks1/y2-arrays-groups.html', '/courses/ks1/y1-shapes-2d.html',
] as const;

testNoSidewaysScroll(PATHS.map((path) => ({ path })), { largestText: true });
