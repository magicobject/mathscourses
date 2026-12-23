// The words of Probability and statistics (src/pages/university/probability-statistics.html). Event, Independent and
// Expectation are met at school too: they are here because university gives each an exact meaning in terms of outcomes.
export const GLOSSARY_ENTRIES = [
  // ---------- probability ----------
  {
    id: 'sample-space', term: 'Sample space',
    def: 'The set of all possible outcomes of an experiment. Exactly one outcome happens each time.',
    example: 'Toss a coin twice. The sample space is the set {HH, HT, TH, TT}, where HT means a head and then a tail.',
    watch: 'It has nothing to do with taking a sample from a population. It is the set of everything that could happen.',
    see: ['event', 'random-variable'], aka: ['outcome', 'possibility space', 'probability space'],
  },
  {
    id: 'event', term: 'Event',
    def: 'A set of outcomes. The event happens when the outcome that occurs is one of those in the set.',
    example: 'Roll a die. &ldquo;The score is even&rdquo; is the event {2, 4, 6}. If the die is fair, its probability is {m:frac(3,6)=frac(1,2)}.',
    watch: 'In everyday use an event is something that did happen. In probability it is a set, and it may contain one outcome, many, or none at all.',
    see: ['sample-space', 'independent', 'set'],
  },
  {
    id: 'random-variable', term: 'Random variable',
    def: 'A function that gives a number to each outcome in a sample space.',
    example: 'Toss a coin twice and let {m:X} be the number of heads. Then {m:X} sends HH to 2, both HT and TH to 1, and TT to 0.',
    watch: 'In spite of its name it is not random, and it is not a variable. The outcome is a matter of chance; the rule that turns it into a number is fixed.',
    see: ['sample-space', 'function', 'expectation'],
  },
  {
    id: 'expectation', term: 'Expectation (expected value)',
    def: 'The average value of a random variable, with each outcome counted according to its probability.',
    example: 'A coin is tossed once and {m:X} is the number of heads. For a fair coin, {m:E(X)=0*frac(1,2)+1*frac(1,2)=frac(1,2)}.',
    watch: 'It need not be a value you should expect to see. Nobody ever gets half a head. It is the average over many repeats.',
    see: ['random-variable', 'indicator', 'law-of-large-numbers'], aka: ['mean', 'expected value', 'linearity of expectation'],
  },
  {
    id: 'indicator', term: 'Indicator',
    def: 'A random variable that is 1 when a chosen event happens and 0 when it does not. Its expectation is the probability of the event.',
    example: 'Roll a fair die and let {m:I} be 1 if the score is 5 or 6, and 0 if not. Then {m:E(I)=frac(2,6)=frac(1,3)}.',
    watch: 'It looks too small to be useful. Its use is in counting: the number of events that happen is the sum of their indicators.',
    see: ['event', 'expectation'], aka: ['indicator random variable', 'indicator function'],
  },
  {
    id: 'independent', term: 'Independent (events)',
    def: 'Two events are independent if the probability that both happen is the product of their probabilities. Two random variables are independent if knowing the value of one never changes the probabilities for the other.',
    example: 'Draw one card from a pack of 52. &ldquo;It is a heart&rdquo; and &ldquo;it is a king&rdquo; are independent, because {m:frac(1,52)=frac(1,4)*frac(1,13)}.',
    watch: 'It does not mean that the events cannot happen together. If two events cannot both happen, and each has a chance of happening, they are never independent: one rules out the other. In linear algebra the word has a different meaning.',
    see: ['event', 'random-variable'], aka: ['independence', 'dependent'],
  },
  {
    id: 'almost-surely', term: 'Almost surely',
    def: 'With probability 1. There may still be outcomes for which it fails, but together they have probability 0.',
    example: 'Toss a fair coin for ever. Almost surely a tail appears at some point. An endless run of heads is an outcome, and its probability is 0.',
    watch: 'It is not a vague &ldquo;very nearly certain&rdquo;. A probability of 0.999 is not enough. It must be exactly 1, and that still need not mean always.',
    see: ['sample-space', 'law-of-large-numbers'], aka: ['with probability one', 'almost certain', 'a.s.'],
  },
  {
    id: 'law-of-large-numbers', term: 'Law of large numbers',
    def: 'A theorem: the average of many independent repeats of the same experiment gets close to the expectation, with a probability as near to 1 as you like if there are enough repeats.',
    example: 'In a very large number of rolls of a fair die, the average score is very likely to be close to 3.5.',
    watch: 'It does not say that luck evens out. After five heads in a row a fair coin is still equally likely to show a head or a tail. The five are not cancelled; they are swamped by all the tosses that follow.',
    see: ['expectation', 'independent', 'almost-surely'], aka: ['law of averages'],
  },

  // ---------- statistics ----------
  {
    id: 'likelihood', term: 'Likelihood',
    def: 'The probability of the data you have seen, treated as a function of an unknown quantity. The value that makes it largest is the one that fits the data best.',
    example: 'A coin shows a head with unknown probability {m:p}. You toss it twice and see two heads. The likelihood is {m:p^2}, which is largest when {m:p=1}.',
    watch: 'In everyday speech likelihood and probability are the same. In statistics the likelihood of {m:p} is not the probability that {m:p} is right.',
    see: ['independent', 'statistically-significant'], aka: ['maximum likelihood'],
  },
  {
    id: 'statistically-significant', term: 'Statistically significant',
    def: 'Of a result: unlikely to be so extreme if chance alone were at work. How unlikely it must be is fixed before looking at the data.',
    example: 'A fair coin gives ten heads in ten tosses with probability {m:frac(1,1024)}. Seeing that would be significant evidence, at most levels in use, that the coin is not fair.',
    watch: 'It does not mean important. With enough data, a difference far too small to matter can be statistically significant.',
    see: ['likelihood'], aka: ['significance', 'hypothesis test', 'significance level'],
  },
];
