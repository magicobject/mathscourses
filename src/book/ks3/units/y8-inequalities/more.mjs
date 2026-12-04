// "I want to know more" panel for Linear inequalities (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Many {term:inequality|inequalities} have a lot of solutions. The inequality x &gt; 3 is true for 4, 5 and 6, and also for 3.5 and 3.001. The arrow on a number line stands for all of them. You list only whole numbers when the question asks for {term:integer|integers}.</p>
<p>Adding the same number to both sides, or taking it away, keeps the sign as it is. Multiplying or dividing both sides by a negative number turns the sign round. Test it with 2 &lt; 5. Multiply both sides by &minus;1 and you get &minus;2 and &minus;5. On the number line, &minus;2 is to the right of &minus;5, so it is the greater number. The true statement is &minus;2 &gt; &minus;5.</p>`,
  gcse: [
    { id: 'inequalities', why: `harder inequalities, including ones where the sign must be turned round, and showing a whole region on a graph.` },
  ],
  subjects: [
    { subject: `Everyday life`, note: `A road sign with a weight limit of 7.5 tonnes means the weight of a lorry, w, must satisfy w &le; 7.5.` },
    { subject: `Engineering`, note: `A part that must be 50 mm long, give or take 0.1 mm, is accepted if its length is between 49.9 mm and 50.1 mm. That range is written with two inequality signs. Its {term:tolerance} is 0.1 mm.` },
    { subject: `Computing`, note: `A program can keep repeating a step while a counter is less than 10. That is the inequality counter &lt; 10.` },
  ],
  puzzle: {
    q: `Ravi says: "If a &lt; b, then a &times; a &lt; b &times; b." Try some pairs of numbers. When is he right? Can you find a pair that shows he is wrong?`,
    hint: `Try a = 2 and b = 3. Then try some negative numbers, such as a = &minus;3 and b = 2.`,
    a: `With a = 2 and b = 3 he is right: 4 &lt; 9. With a = &minus;3 and b = 2 he is wrong. It is true that &minus;3 &lt; 2, but &minus;3 &times; &minus;3 = 9 and 2 &times; 2 = 4, so 9 &gt; 4. Two negative numbers can break it as well: &minus;3 &lt; &minus;2, but 9 &gt; 4. Ravi is right when both numbers are 0 or more. One pair like a = &minus;3 and b = 2 is enough to show a rule is not always true.`,
  },
};
