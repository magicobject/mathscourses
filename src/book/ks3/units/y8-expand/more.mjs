// "I want to know more" panel for Expanding brackets (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Expanding brackets is not only for letters. It is a way to do hard sums in your head. To work out {nb:7 &times; 98}, write 98 as {nb:100 &minus; 2}. Then {nb:7(100 &minus; 2) = 700 &minus; 14 = 686}.</p>
<p>Taking out a common factor works the same way backwards. To work out {nb:36 &times; 7 + 36 &times; 3}, notice that 36 is a common factor. That gives {nb:36(7 + 3) = 36 &times; 10 = 360}.</p>
<p>Both tricks use one idea: multiplying a total is the same as multiplying each part and adding the results. It is true for every number, and not only for the ones in these examples.</p>`,
  next: {
    'y8-equations-both-sides': 'an equation with brackets, such as {nb:2(x + 3) = 5x}, is solved by expanding the bracket first and then collecting the letters.',
    'y8-expand-binomials': 'to multiply two brackets, expand one bracket at a time, using the method from this unit twice.',
  },
  gcse: [
    { id: 'algebra-basics', why: 'expanding brackets again, then expanding two brackets.' },
  ],
  subjects: [
    { subject: 'Everyday life', note: 'Working out 12 packs of 8 and 3 more packs of 8 is {nb:8(12 + 3)}, one multiplication instead of two.' },
    { subject: 'Computing', note: 'A programmer can write {nb:3 &times; (x + 4)} or {nb:3 &times; x + 12}. Both give the same answer for every x, so the programmer can choose the one that is easier to read.' },
    { subject: 'Design and technology', note: 'A fence is built from 6 matching sections, and each section is a panel of width w joined to one post of width p. Its length is {nb:6(w + p)}, and expanding gives {nb:6w + 6p}.' },
  ],
  puzzle: {
    q: 'Try this number trick. Think of a number. Add 2. Multiply by 3. Subtract 6. Divide by the number you first thought of. What do you get? Try three different numbers. Then use brackets to explain why. Finally, make up your own trick that always ends with 5.',
    hint: 'Call the number you think of n. Write each step in algebra, using a bracket for the step that multiplies by 3.',
    a: 'You get 3 every time, for any number except 0 (you cannot divide by 0). With n, the steps are {nb:n + 2}, then {nb:3(n + 2) = 3n + 6}, then {nb:3n + 6 &minus; 6 = 3n}, then {nb:3n &divide; n = 3}. A trick that always ends with 5 is: think of a number, add 1, multiply by 5, subtract 5, then divide by the number. In algebra, {nb:5(n + 1) &minus; 5 = 5n + 5 &minus; 5 = 5n}, and {nb:5n &divide; n = 5}. There are many other tricks that work.',
  },
};
