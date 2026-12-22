// "I want to know more" panel for Experiments and relative frequency (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>A coin lands heads 5 times in a row. Is tails now more likely to come up next, to even things out? No. A fair coin has no memory. The next flip has a {term:probability|probability} of one half, as it always did. The idea that tails is &quot;due&quot; is a common mistake.</p>
<p>So what does happen when you do more {term:trial|trials}? The {term:relative-frequency|relative frequency} usually settles close to the true probability. It does this because the early run of heads gets swamped by thousands of later flips, not because the later flips make up for it. After 10 flips you might see 7 heads. After thousands, the relative frequency will usually be very close to one half, but it will rarely be exactly one half.</p>`,
  next: {
    'y9-combined-events': 'you will use probabilities, from theory or from experiments, to work out the chance of two things happening.',
  },
  gcse: [
    { id: 'probability-basics', why: 'you will use relative frequency as an estimate, and compare it with the probability you expect.' },
  ],
  subjects: [
    { subject: 'Science', note: 'Scientists repeat an experiment many times. One result can be a fluke, but the average of many results is much more reliable.' },
    { subject: 'Computing', note: 'A computer can simulate thousands of dice rolls in a blink. People use simulations to test ideas when real experiments would be slow or costly.' },
  ],
  puzzle: {
    q: 'Roll a fair dice again and again until you get your first 6. Count how many rolls it took. Do this 10 times and find the mean number of rolls (add your 10 counts and divide by 10). What mean would you expect if you did it a very large number of times? Is the mean from your 10 goes close to that?',
    hint: 'Think about how many rolls you would expect to wait if a 6 comes up about once in every 6 rolls.',
    a: 'In the long run the mean is 6 rolls. A 6 comes up on about 1 roll in 6, so on average you wait about 6 rolls to see one. A single go can take 1 roll or 20 rolls, and with only 10 goes your mean could well be anywhere from about 4 to 9. If you pool the results of the whole class, the mean should move close to 6. More trials make the estimate better.',
  },
};
