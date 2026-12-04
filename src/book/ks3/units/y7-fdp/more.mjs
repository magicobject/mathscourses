// "I want to know more" panel for this unit (plan: docs/extension-plan.md).
export const MORE = {
  deeper: `<p>A percentage can be bigger than 100%. If a plant was 40 cm tall and is now 60 cm tall, it is 150% of its old height. 100% is the whole, and 150% is the whole and half as much again.</p>
<p>Does {nb:0.999&hellip;} (the nines go on for ever) equal 1? Here is one way to see it. {frac:1/3} is {nb:0.333&hellip;}, and three lots of {frac:1/3} make 1. Three lots of {nb:0.333&hellip;} make {nb:0.999&hellip;}. So {nb:0.999&hellip;} and 1 are the same number written two ways.</p>
<p>The words "per cent" come from Latin words that mean "by the hundred".</p>`,
  next: {
    'y7-data-charts': 'pie charts and tables show parts of a whole, and fractions and percentages describe those parts.',
    'y7-percent-of': 'you use a percentage to find part of an amount.',
    'y7-probability-intro': 'a chance can be written as a fraction, a decimal or a percentage.',
  },
  gcse: [
    { id: 'percentages', why: 'GCSE uses percentages for increases, decreases and growth over time.' },
  ],
  subjects: [
    { subject: 'Music', note: 'Note lengths are fractions of a whole: a minim is half a semibreve and a crotchet is a quarter of one.' },
    { subject: 'Shopping', note: 'A third off and 33% off are almost the same deal, because {frac:1/3} is {nb:0.333&hellip;}.' },
    { subject: 'Science', note: 'Results are often written as percentages, so that samples of different sizes can be compared.' },
  ],
  puzzle: {
    q: `<p>Write each of the fractions {frac:1/2}, {frac:1/3}, {frac:1/4} and so on, up to {frac:1/20}, as a decimal. Which denominators from 2 to 20 give a decimal that stops, and which give one that repeats?</p><p>Look at the {term:prime-factorisation|prime factors} of the denominators that stop. What do they have in common?</p>`,
    hint: 'Use a calculator, and look for digits that start to repeat in a pattern. A denominator of 10 gives a decimal that stops. Break 10 into prime factors and see what you get. Then try 4, 5 and 8.',
    a: `The denominators that stop are 2, 4, 5, 8, 10, 16 and 20. These repeat: 3, 6, 7, 9, 11, 12, 13, 14, 15, 17, 18 and 19. The stopping denominators are made only from 2s and 5s: {nb:4 = 2 &times; 2}, {nb:8 = 2 &times; 2 &times; 2}, {nb:10 = 2 &times; 5} and {nb:20 = 2 &times; 2 &times; 5}. We count in tens, and {nb:10 = 2 &times; 5}, which is why these work. A fraction in its simplest form gives a decimal that stops exactly when its denominator has no prime factors except 2 and 5.`,
  },
};
