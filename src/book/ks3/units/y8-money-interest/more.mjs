// "I want to know more" panel for Money and simple interest (docs/extension-plan.md). Optional; nothing here is needed to pass the unit.
export const MORE = {
  deeper: `<p>{term:simple-interest} always works on the amount you first put in. Many real savings accounts and loans work another way, called compound interest. Each year, the interest is worked out on the amount you have by then, including the interest already added.</p>
<p>Try &pound;200 at 5% for 3 years. With simple interest you earn &pound;10 each year, so you have &pound;230. With compound interest you multiply by 1.05 each year: {nb:200 &times; 1.05 &times; 1.05 &times; 1.05}. That comes to about &pound;231.50. The difference looks small here, but it grows with a bigger sum, a higher rate or more years.</p>
<p>When you borrow money, interest works against you in the same way, so it is worth asking which kind a loan uses.</p>`,
  gcse: [
    { id: 'percentage-change', why: 'compound interest, and falling values such as a car losing value each year.' },
    { id: 'percentages', why: 'working back from a price that includes VAT or a discount to the original price.' },
  ],
  subjects: [
    { subject: 'Business studies', note: 'A business works out its profit by taking costs from the money it earns, and the profit as a percentage of the cost shows how well it is doing.' },
    { subject: 'Citizenship', note: 'Banks and shops advertise rates and offers. Knowing how to turn a rate into pounds helps you compare a loan, a saving account or a sale.' },
    { subject: 'Everyday life', note: 'A wage, a tax and a discount each use a percentage of an amount, so you can check your payslip or your receipt yourself.' },
  ],
  puzzle: {
    q: 'A shop says: "We take the VAT off for you: 20% off." VAT is 20% of the price before VAT, and it is added to make the price you pay. Is 20% off the same as taking the VAT off? What percentage off would really take the VAT off? Does the answer depend on the price? Try a price of &pound;120, and then another price of your own.',
    hint: 'If the price before VAT is &pound;100, what is the price with VAT? What fraction of that price is the VAT?',
    a: 'If the price before VAT is &pound;100, the price with VAT is &pound;120. Taking the VAT off means paying &pound;100 again, which is a saving of &pound;20 on &pound;120. That is {frac:1/6} of the price, or about 16.7%. A discount of 20% on &pound;120 would be &pound;24 off, so you would pay &pound;96, which is less than the price before VAT. So 20% off is not the same as taking the VAT off. The real figure does not depend on the price: the price with VAT is always 1.2 times the price before VAT, so the VAT is {frac:1/6} of the price you pay, for any price.',
  },
};
