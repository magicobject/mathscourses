// Glossary entries owned by the confidence intervals topic (src/pages/courses/further-statistics/confidence-intervals.html).
// A term taught by two topics is defined once, in the earlier topic; later topics link to it with {term:id}. The standard
// error and the sampling distribution are defined on the sample mean and central limit theorem topic and linked from here.
export const GLOSSARY_ENTRIES = [
  {
    id: 'confidence-interval',
    term: 'Confidence interval',
    strand: 'fs-estimation',
    def: 'A range of values, worked out from a random sample, that is built to catch an unknown population value such as the mean. The method is chosen so that a stated percentage of the intervals it produces, over every sample that could be taken, contain the true value. For a mean with a known standard deviation \u03c3 (the Greek letter sigma) it is the sample mean plus and minus a multiple of the standard error \u03c3/\u221an.',
    example: 'A sample of 25 cartons has a mean of 330 ml, and the standard deviation of a carton is known to be 4 ml. A 95% confidence interval for the population mean is 328.4 ml to 331.6 ml, to 1 decimal place.',
    watch: 'The 95% describes the method, not the one interval you have worked out. Do not say that there is a 95% chance that the mean lies in your interval: the mean is a fixed number, and it is either in the interval or not.',
    flip: 'Given an interval, its midpoint is the sample mean and half its width is the multiple of the standard error, so you can work back to the sample mean, the sample size or the level.',
    see: ['confidence-level', 'confidence-limits', 'width-of-an-interval', 'standard-error'],
  },
  {
    id: 'confidence-level',
    term: 'Confidence level',
    strand: 'fs-estimation',
    def: 'The percentage of intervals, over every sample that could be taken, that the method is built to make contain the true value: 90%, 95% and 99% are common. A higher level gives a wider interval from the same sample, because the interval must catch the true value more often.',
    example: 'From the same sample, a 99% interval is wider than a 95% interval.',
    watch: 'The level is chosen before the interval is built and it is a property of the method. It is not the probability that one finished interval contains the true value.',
    flip: 'Given the sample mean, the standard error and the limits of an interval, divide the half-width by the standard error to find the multiple used, and from that the level.',
    see: ['confidence-interval', 'confidence-limits'],
  },
  {
    id: 'confidence-limits',
    term: 'Confidence limits',
    strand: 'fs-estimation',
    def: 'The two end values of a confidence interval: the lower limit and the upper limit. They are the sample mean less and plus the half-width.',
    example: 'An interval of 328.4 to 331.6 has a lower limit of 328.4 and an upper limit of 331.6.',
    watch: 'The limits are random: another sample gives different limits. Give both, with the same accuracy, and say the level.',
    flip: 'Given the two limits, add them and halve to get the sample mean, and subtract them and halve to get the half-width.',
    see: ['confidence-interval', 'width-of-an-interval'],
  },
  {
    id: 'width-of-an-interval',
    term: 'Width of an interval',
    strand: 'fs-estimation',
    def: 'The upper limit minus the lower limit of a confidence interval. For a mean it is twice the half-width: 2 \u00d7 z \u00d7 \u03c3/\u221an, where \u03c3 (the Greek letter sigma) is the known standard deviation and z is the multiple for the chosen level. A larger sample makes the interval narrower, and a higher level makes it wider.',
    example: 'An interval from 328.4 to 331.6 has a width of 3.2. Its half-width is 1.6, and the sample mean is the midpoint, 330.',
    watch: 'Do not mix up the width and the half-width. The multiple of the standard error is the half-width, so halve the width first.',
    flip: 'To make a given width, or a given half-width, work back through the formula to find the sample size, and round it up to a whole number.',
    see: ['confidence-interval', 'standard-error'],
  },
];
