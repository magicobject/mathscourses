// Search words and page facts for the Wilcoxon rank-sum test topic page (src/pages/courses/further-statistics/wilcoxon-rank-sum.html).
export const TOPIC_EXTRAS = {
  words: ['wilcoxon-rank-sum-test'],
  aka: 'wilcoxon rank sum test rank-sum two independent samples two groups non-parametric nonparametric distribution free compare two medians rank the two samples together smaller sample sum of ranks R_m W the smaller of R_m and m(m+n+1)-R_m critical value table one tail two tails normal approximation large samples m(m+n+1)/2 mn(m+n+1)/12 continuity correction mann whitney u test signed-rank or rank-sum paired or independent which test',
  facts: {
    buildsOn: {
      'sign-wilcoxon': 'non-parametric tests, ranking by size, a sum of ranks compared with a table of critical values, and the paired signed-rank test that this page is compared with',
    },
    examBoards: 'OCR A only (section 5.07). Every lesson on this page is for OCR A. Check your own board&rsquo;s specification.',
    calculator: { use: 'adding ranks, the normal cumulative distribution function, squares, square roots and division. The calculator on the page is a scientific one. Critical values come from the table of the Wilcoxon rank-sum statistic printed on this page, in lesson 3, and the normal percentage points, in lesson 4' },
    accuracyNotes: 'Sums of ranks are whole numbers, so give them exactly. A sum of ranks or a z value compared with a critical value is never close to it.',
  },
};
