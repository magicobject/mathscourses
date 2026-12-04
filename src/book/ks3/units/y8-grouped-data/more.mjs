// "I want to know more" panel for Frequency tables and grouped data (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>When data is grouped, you no longer know the exact values, so the {term:mean|mean} you find is only an estimate. How far off could it be? Work out two more means. First, use the smallest possible value in each {term:class-interval|class}. This gives the smallest the mean could be. Then use the largest possible value in each class. This gives the largest the mean could be. The true mean must lie somewhere between the two.</p>
<p>Narrower classes squeeze those two means closer together, so the estimate gets better. If every class held only one possible value, the estimate would be exact. But narrow classes make a long table that is harder to read. Choosing the class width is a balance, and there is no single right answer.</p>`,
  next: {
    'y9-statistics-compare': 'you will compare two sets of data using an average and a measure of how spread out they are.',
  },
  gcse: [
    { id: 'averages', why: 'you will find the mean, median and mode from tables, and draw frequency polygons.' },
    { id: 'histograms-cumulative-frequency', why: 'you will draw bars of different widths, and running totals, to show grouped data.' },
  ],
  subjects: [
    { subject: 'Geography', note: 'Population data is often given in age groups such as 0 to 4, 5 to 9 and 10 to 14. The groups make it easy to see how many young people and older people a place has.' },
    { subject: 'Biology', note: 'If you measure the lengths of 100 leaves, a grouped frequency table shows the pattern at a glance, and a frequency polygon shows its shape.' },
  ],
  puzzle: {
    q: 'Here are 11 marks: 1, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14. First group them in classes of width 10: 0 to 9 and 10 to 19. Find the modal class. Then group them in classes of width 5: 0 to 4, 5 to 9, 10 to 14 and 15 to 19. Find the modal class again. What do you notice, and what does it tell you about a modal class?',
    hint: 'Count how many marks fall in each class. Make a tally for each way of grouping.',
    a: 'With classes of width 10, the class 0 to 9 has 6 marks and 10 to 19 has 5, so the modal class is 0 to 9. With classes of width 5, the classes 0 to 4, 5 to 9, 10 to 14 and 15 to 19 have 2, 4, 5 and 0 marks, so the modal class is 10 to 14. The same data gives a different modal class when the classes change. A modal class depends on how you choose to group the data, so say which classes you used.',
  },
};
