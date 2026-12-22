// "I want to know more" panel for Venn diagrams and sets (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>The sets in this unit were short enough to list. Some sets cannot be listed, because they never end. The even numbers 2, 4, 6, ... form a set with infinitely many elements, so a list can only show the start and then say that it carries on. A Venn diagram can still describe such a set with a rule.</p>
<p>A set can also have no elements at all. It is called the empty set. For example, the set of even prime numbers greater than 2 is empty. The overlap of two circles can be empty too, when nothing belongs to both. Two events like that are the mutually exclusive events from the later unit on combined events, and their circles do not touch.</p>`,
  gcse: [
    { id: 'conditional-probability', why: 'you will use Venn diagrams and two-way tables to find the probability of one event when you already know that another one has happened.' },
  ],
  subjects: [
    { subject: 'Computing', note: 'A search for &quot;cats AND dogs&quot; keeps only results in both circles. A search for &quot;cats OR dogs&quot; keeps results in either circle, and &quot;NOT&quot; takes a circle away.' },
    { subject: 'Biology', note: 'Sorting animals gives overlapping groups. A robin both flies and lays eggs, bats fly but do not lay eggs, a platypus lays eggs but does not fly, and a dog does neither.' },
    { subject: 'Health and statistics', note: 'Studies sort people into overlapping groups, such as those who exercise and those who sleep well. A two-way table or Venn diagram shows how many belong to each group.' },
  ],
  puzzle: {
    q: 'List the whole numbers from 1 to 30. Draw a Venn diagram with three overlapping circles: A holds the multiples of 2, B holds the multiples of 3 and C holds the multiples of 5. (a) Which numbers are in all three circles? (b) How many numbers are in exactly two of the circles? (c) How many numbers are in none of the circles, and what do they have in common?',
    hint: 'Fill in the middle first, where all three circles overlap. Then fill in the places where two circles overlap, without repeating numbers you have already placed.',
    a: '(a) Only 30 is a multiple of 2, 3 and 5, so it goes in the middle. (b) A and B only: 6, 12, 18 and 24. A and C only: 10 and 20. B and C only: 15. That is {nb:4 + 2 + 1 = 7} numbers. (c) The numbers in none of the circles are 1, 7, 11, 13, 17, 19, 23 and 29, which is 8 numbers. They are 1 and the prime numbers bigger than 5, up to 30. They have no factor of 2, 3 or 5. As a check, the circles hold {nb:15 + 10 + 6 &minus; 5 &minus; 3 &minus; 2 + 1 = 22} numbers altogether, and {nb:30 &minus; 22 = 8}.',
  },
};
