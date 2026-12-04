// "I want to know more" panel for Exact roots and surds (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>Why do we say a number such as &radic;2 &quot;never ends&quot;? Its decimal digits go on for ever and never fall into a repeating pattern, so no fraction can match it exactly. A calculator shows about 1.414 and stops, but the real number carries on. Stories from ancient Greece suggest that people found this surprising, because they expected every length to be a ratio of whole numbers. The square root of any whole number that is not a square number behaves in this way.</p>
<p>You can see &radic;2 in a drawing. Draw a square with sides 1 unit long. By Pythagoras, its diagonal is &radic;(1 + 1), which is &radic;2 units. Paper sizes such as A4 and A3 are built from this idea: cutting a sheet in half gives a smaller sheet with the same shape, and that works because the long side is &radic;2 times the short side.</p>`,
  gcse: [
    { id: 'surds', why: `simplifying surds, multiplying out brackets that contain them, and writing a fraction with a surd below the line as a fraction without one.` },
  ],
  subjects: [
    { subject: `Design and technology`, note: `A4 paper is cut in half to make A5 with the same shape. The long side of every A-size sheet is about 1.41 times the short side, which is &radic;2 written as a rounded number.` },
    { subject: `Art`, note: `A square of side 1 has a diagonal of exactly &radic;2. Keeping the {term:exact-value} in a design plan, instead of a rounded decimal, stops small rounding errors from adding up across a large pattern.` },
    { subject: `Science`, note: `A pendulum's swing time depends on the square root of its length, so a formula in physics often contains a root that is left exact until the last step.` },
  ],
  puzzle: {
    q: `Work out &radic;2 &times; &radic;8 and &radic;3 &times; &radic;12 without a calculator. What do you notice? Then find two different square roots that multiply to make exactly 10.`,
    hint: `Multiply the two numbers under the root signs first. Then ask whether the result is a square number.`,
    a: `&radic;2 &times; &radic;8 = &radic;16 = 4, and &radic;3 &times; &radic;12 = &radic;36 = 6. When two roots are multiplied, you can multiply the numbers under the roots, and if that gives a square number the answer is a whole number. For 10 you need the numbers to multiply to 100. So &radic;5 &times; &radic;20 = &radic;100 = 10 works, and so does &radic;2 &times; &radic;50.`,
  },
};
