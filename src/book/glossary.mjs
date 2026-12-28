// Single source of truth for every mathematical term in the GCSE course.
// One definition per term: the book pages (via {term:id}), the glossary
// page and the print index are all generated from this file.
//
// Fields
//   id      lowercase-hyphenated, used in {term:id} and the glossary anchor
//   term    the word as printed
//   strand  n Number, a Algebra, r Ratio, g Geometry, p Probability, s Statistics
//   level   'F' (Foundation and Higher) or 'H' (Higher only)
//   def     plain-English definition. PLAIN TEXT (it is also shown in the pop-up)
//   example worked example; may use <sup>, {frac:3/4} and similar shorthand
//   watch   (optional) the usual trap or everyday-word clash
//   flip    (optional) the reverse side of this idea
//   see     (optional) ids of related terms
//   aka     (optional) other names a student might type into the search box, as an array holding one string of words

export const GLOSSARY = [
  // ---------- Number ----------
  {
    id: 'integer', term: 'Integer', strand: 'n', level: 'F',
    def: 'A whole number. It can be positive, negative or zero.',
    example: 'Integers: &hellip; &minus;2, &minus;1, 0, 1, 2 &hellip; Not integers: 2.5, {frac:1/2}, &minus;0.3.',
    watch: 'Zero is an integer. A fraction such as {frac:6/3} is an integer too, because it equals 2.',
    see: ['negative-number'],
  },
  {
    id: 'negative-number', term: 'Negative number', strand: 'n', level: 'F',
    def: 'A number below zero, written with a minus sign. On a number line it is to the left of zero.',
    example: 'Temperature drops from 3&deg;C to &minus;4&deg;C: a fall of 7 degrees. 3 &minus; 7 = &minus;4.',
    watch: 'Subtracting a negative adds: 5 &minus; (&minus;2) = 7.',
    see: ['integer'],
  },
  {
    id: 'factor', term: 'Factor', strand: 'n', level: 'F',
    def: 'A whole number that divides exactly into another number, with nothing left over.',
    example: 'The factors of 12 are 1, 2, 3, 4, 6 and 12, because 12 &divide; 4 = 3 exactly.',
    flip: 'Every factor has a partner: 3 &times; 4 = 12, so 3 and 4 are both factors of 12. A multiple is the same fact seen from the other side.',
    see: ['multiple', 'hcf', 'prime-number'],
  },
  {
    id: 'multiple', term: 'Multiple', strand: 'n', level: 'F',
    def: 'A number in the times table of another number: what you get by multiplying that number by a whole number.',
    example: 'Multiples of 6: 6, 12, 18, 24, 30 &hellip;',
    flip: '18 is a multiple of 6 and 6 is a factor of 18: one fact, two views.',
    see: ['factor', 'lcm'],
  },
  {
    id: 'prime-number', term: 'Prime number', strand: 'n', level: 'F',
    def: 'A whole number with exactly two factors: 1 and itself.',
    example: 'Primes: 2, 3, 5, 7, 11, 13 &hellip; 9 is not prime because 3 &times; 3 = 9.',
    watch: '1 is not prime (it has only one factor). 2 is the only even prime.',
    see: ['factor'],
  },
  {
    id: 'hcf', term: 'Highest common factor (HCF)', strand: 'n', level: 'F', aka: ['greatest common divisor gcd gcf'],
    def: 'The biggest number that is a factor of two or more numbers.',
    example: 'Factors of 12: 1, 2, 3, 4, 6, 12. Factors of 18: 1, 2, 3, 6, 9, 18. The biggest in both lists is 6, so HCF(12, 18) = 6.',
    flip: 'The HCF of the numerator and denominator is the number to divide both by, to simplify a fraction in one go: {frac:12/18} = {frac:2/3}.',
    see: ['factor', 'lcm', 'simplify-fraction'],
  },
  {
    id: 'lcm', term: 'Lowest common multiple (LCM)', strand: 'n', level: 'F', aka: ['least common multiple'],
    def: 'The smallest number that is a multiple of two or more numbers.',
    example: 'Multiples of 4: 4, 8, 12 &hellip; Multiples of 6: 6, 12 &hellip; The first in both is 12, so LCM(4, 6) = 12.',
    flip: 'The LCM of two denominators is the smallest common denominator, which makes adding fractions easiest.',
    see: ['multiple', 'hcf', 'common-denominator'],
  },
  {
    id: 'square-number', term: 'Square number', strand: 'n', level: 'F',
    def: 'The answer when a whole number is multiplied by itself.',
    example: '1, 4, 9, 16, 25, 36 &hellip; (1&sup2;, 2&sup2;, 3&sup2;, 4&sup2; &hellip;). 7&sup2; = 7 &times; 7 = 49.',
    flip: 'Squaring and square-rooting undo each other: 7&sup2; = 49 and &radic;49 = 7.',
    see: ['square-root', 'power'],
  },
  {
    id: 'square-root', term: 'Square root', strand: 'n', level: 'F',
    def: 'The positive number that, multiplied by itself, gives the number you started with. Written with the sign &radic;.',
    example: '&radic;81 = 9 because 9 &times; 9 = 81.',
    watch: 'Every positive number has two square roots (9 and &minus;9 both square to 81). The &radic; sign means the positive one; solving x&sup2; = 81 gives x = 9 or x = &minus;9.',
    flip: 'The inverse of squaring, for numbers that are 0 or more.',
    see: ['square-number', 'surd'],
  },
  {
    id: 'power', term: 'Power (index)', strand: 'n', level: 'F', aka: ['exponent'],
    def: 'A small raised number that says how many times to multiply a number by itself. The plural of index is indices.',
    example: '2<sup>5</sup> = 2 &times; 2 &times; 2 &times; 2 &times; 2 = 32. Here 2 is the base and 5 is the power.',
    watch: '2<sup>5</sup> is not 2 &times; 5.',
    flip: 'Roots undo powers.',
    see: ['indices-laws', 'square-number'],
  },
  {
    id: 'indices-laws', term: 'Laws of indices', strand: 'n', level: 'F', aka: ['powers exponents'],
    def: 'Rules for powers of the same base: add the powers when multiplying, subtract the powers when dividing, and multiply the powers when raising a power to a power. A negative power means one divided by the positive power; a fractional power means a root.',
    example: 'a<sup>m</sup> &times; a<sup>n</sup> = a<sup>m+n</sup>; a<sup>&minus;n</sup> = {frac:1/a<sup>n</sup>}; 9<sup>1/2</sup> = &radic;9 = 3.',
    watch: 'The laws for multiplying and dividing powers only work when the bases are the same.',
    see: ['power'],
  },
  {
    id: 'reciprocal', term: 'Reciprocal', strand: 'n', level: 'F', aka: ['flip'],
    def: 'The number you multiply a number by to get 1. For a fraction, turn it upside down.',
    example: 'The reciprocal of {frac:3/4} is {frac:4/3}. The reciprocal of 5 is {frac:1/5}. {frac:3/4} &times; {frac:4/3} = 1.',
    watch: 'Zero has no reciprocal, because nothing multiplied by 0 gives 1.',
    flip: 'Dividing by a number is the same as multiplying by its reciprocal.',
    see: ['fraction'],
  },
  {
    id: 'fraction', term: 'Fraction', strand: 'n', level: 'F',
    def: 'A number that describes equal parts of a whole. It is written with one number over another.',
    example: '{frac:3/8} means 3 of 8 equal parts. 3 pieces of a pizza cut into 8 equal slices.',
    watch: 'The parts must be equal. A shape cut into 3 unequal pieces does not show thirds.',
    see: ['numerator', 'denominator', 'equivalent-fractions'],
  },
  {
    id: 'numerator', term: 'Numerator', strand: 'n', level: 'F',
    def: 'The number above the line in a fraction. It counts how many parts you have.',
    example: 'In {frac:3/8} the numerator is 3: three parts.',
    watch: 'Memory hook: the numerator tells you the number of parts: n for number, n for numerator.',
    see: ['denominator'],
  },
  {
    id: 'denominator', term: 'Denominator', strand: 'n', level: 'F',
    def: 'The number below the line in a fraction. It tells you how many equal parts the whole is cut into, and so how big each part is.',
    example: 'In {frac:3/8} the denominator is 8: the whole is cut into eighths.',
    watch: 'A bigger denominator means smaller parts: {frac:1/8} is smaller than {frac:1/4}. You do not add the denominators when you add fractions.',
    see: ['numerator', 'common-denominator'],
  },
  {
    id: 'equivalent-fractions', term: 'Equivalent fractions', strand: 'n', level: 'F',
    def: 'Fractions that look different but have the same value. Multiply or divide the numerator and denominator by the same non-zero number to make one.',
    example: '{frac:1/2} = {frac:2/4} = {frac:3/6} = {frac:50/100}.',
    watch: 'You must multiply or divide the numerator and denominator by the same number. Adding the same number to both changes the value.',
    flip: 'Making a fraction with a bigger numerator and denominator (multiply both by the same number), and simplifying it (divide both by the same number).',
    see: ['simplify-fraction'],
  },
  {
    id: 'simplify-fraction', term: 'Simplify a fraction', strand: 'n', level: 'F', aka: ['cancel lowest terms'],
    def: 'Write a fraction in its lowest terms: divide the numerator and denominator by the same number until no number except 1 divides both.',
    example: '{frac:12/18}: divide the numerator and denominator by 6 to get {frac:2/3}. {frac:2/3} cannot be simplified further.',
    watch: 'Examiners expect the simplest form unless the question says otherwise. Divide by the HCF to finish in one step.',
    flip: 'Simplifying is the reverse of making an equivalent fraction.',
    see: ['equivalent-fractions', 'hcf'],
  },
  {
    id: 'improper-fraction', term: 'Improper fraction', strand: 'n', level: 'F', aka: ['top-heavy fraction'],
    def: 'A fraction where the numerator is bigger than or equal to the denominator, so it is worth 1 or more.',
    example: '{frac:7/4} = 1 {frac:3/4}.',
    flip: 'Convert an improper fraction to a mixed number to see its size. Convert a mixed number to an improper fraction before multiplying or dividing.',
    see: ['mixed-number'],
  },
  {
    id: 'mixed-number', term: 'Mixed number', strand: 'n', level: 'F',
    def: 'A whole number and a fraction written together.',
    example: '2 {frac:1/3} means 2 + {frac:1/3}. As an improper fraction: 2 {frac:1/3} = {frac:7/3}.',
    watch: 'To multiply or divide, convert to an improper fraction first: 2 {frac:1/3} &times; 3 = {frac:7/3} &times; 3 = 7. Do not treat the whole number and the fraction separately.',
    see: ['improper-fraction'],
  },
  {
    id: 'common-denominator', term: 'Common denominator', strand: 'n', level: 'F',
    def: 'A denominator that two or more fractions share. You need one before you can add or subtract fractions.',
    example: '{frac:1/3} + {frac:1/4}: use 12 as the common denominator. {frac:4/12} + {frac:3/12} = {frac:7/12}.',
    watch: 'You add the numerators only, not the denominators. {frac:1/3} + {frac:1/4} is not {frac:2/7}.',
    see: ['lcm', 'denominator'],
  },
  {
    id: 'percentage', term: 'Percentage', strand: 'n', level: 'F', aka: ['percent'],
    def: 'A fraction out of 100. The symbol % means "per hundred".',
    example: '35% = {frac:35/100} = 0.35. 35% of 80 = 0.35 &times; 80 = 28.',
    flip: 'Writing a fraction as a percentage and a percentage as a fraction.',
    see: ['multiplier', 'fraction'],
  },
  {
    id: 'multiplier', term: 'Multiplier', strand: 'n', level: 'F',
    def: 'A single number you multiply a quantity by to make a percentage change in one step.',
    example: 'A 15% decrease has multiplier 0.85. A 7% increase has multiplier 1.07.',
    flip: 'To undo a percentage change, divide by the same multiplier.',
    see: ['reverse-percentage', 'depreciation'],
  },
  {
    id: 'reverse-percentage', term: 'Reverse percentage', strand: 'n', level: 'F',
    def: 'Working backwards from the value after a percentage change to find the original value.',
    example: 'After a 20% discount a coat costs &pound;48. The multiplier is 0.8, so the original price = 48 &divide; 0.8 = &pound;60.',
    watch: 'Do not add 20% back onto &pound;48. The 20% was taken from the original, not from &pound;48.',
    see: ['multiplier'],
  },
  {
    id: 'depreciation', term: 'Depreciation', strand: 'n', level: 'H',
    def: 'When something loses value over time. If it loses the same percentage of its value each year, this is compound depreciation.',
    example: 'A car worth &pound;10 000 loses 15% of its value each year. After 3 years its value is 10 000 &times; 0.85<sup>3</sup> = &pound;6141.25.',
    flip: 'Compound growth (such as interest) is the same idea with a multiplier bigger than 1.',
    see: ['multiplier'],
  },
  {
    id: 'surd', term: 'Surd', strand: 'n', level: 'H',
    def: 'A square root that cannot be written as a whole number or a fraction. A surd is an exact answer, so keep it as a square root.',
    example: '&radic;2, &radic;3 and 3&radic;5 are surds. &radic;4 is not (it is 2). &radic;18 = 3&radic;2.',
    watch: 'A calculator shows a rounded decimal. If a question says "exact", leave the surd in.',
    see: ['rationalising', 'square-root'],
  },
  {
    id: 'rationalising', term: 'Rationalising the denominator', strand: 'n', level: 'H',
    def: 'Rewriting a fraction so there is no surd in the denominator. Multiply the numerator and denominator by a suitable surd.',
    example: '{frac:1/&radic;2} = {frac:&radic;2/2}. When the denominator is 3 &minus; &radic;3, multiply the numerator and denominator by 3 + &radic;3: (3 &minus; &radic;3)(3 + &radic;3) = 9 &minus; 3 = 6.',
    see: ['surd'],
  },
  {
    id: 'estimate', term: 'Estimate', strand: 'n', level: 'F',
    def: 'A sensible approximate answer, found by rounding the numbers to easy ones first.',
    example: '48 &times; 21 &asymp; 50 &times; 20 = 1000. The exact answer is 1008.',
    flip: 'Estimating is how you check an answer is the right size.',
  },
  {
    id: 'decimal-place', term: 'Decimal place (d.p.)', strand: 'n', level: 'F',
    def: 'The position of a digit after the decimal point. "To 1 d.p." means one digit after the point.',
    example: '8.602 to 1 d.p. is 8.6. 7.2111 to 1 d.p. is 7.2. 3.95 to 1 d.p. is 4.0.',
    watch: 'Look only at the digit after the place you are rounding to: 5 or more rounds up, 4 or less rounds down. Keep the trailing zero (4.0) when asked for 1 d.p.',
    see: ['significant-figure'],
  },
  {
    id: 'significant-figure', term: 'Significant figure (s.f.)', strand: 'n', level: 'F',
    def: 'The digits of a number that matter, counting from the first digit that is not zero. "To 2 s.f." keeps the first two of them.',
    example: '4372 to 2 s.f. is 4400. 0.003 862 to 2 s.f. is 0.0039.',
    watch: 'Zeros at the start do not count. Zeros that hold the place value at the end are still needed (4400, not 44).',
    see: ['decimal-place'],
  },

  {
    id: 'digit', term: 'Digit', strand: 'n', level: 'F',
    def: 'One of the ten symbols 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 used to write numbers.',
    example: '4,082 has four digits: 4, 0, 8 and 2. The number 52 is made of the digits 5 and 2.',
    watch: 'A digit is a symbol; its <i>value</i> depends on where it sits (see place value).',
    see: ['place-value'],
  },
  {
    id: 'place-value', term: 'Place value', strand: 'n', level: 'F',
    def: 'The idea that what a digit is worth depends on its position (its column) in the number.',
    example: 'In 4,082 the 8 is in the tens column, so it is worth 80, and the 4 is in the thousands column, so it is worth 4,000.',
    watch: 'A zero holds a column open: 4,082 is not 482. Columns to the right of the decimal point get ten times smaller each step: tenths, hundredths, thousandths.',
    flip: 'Reading a number (digits to values) and writing one from words (values to digits).',
    see: ['digit', 'decimal'],
  },
  {
    id: 'decimal', term: 'Decimal', strand: 'n', level: 'F',
    def: 'A number written with a decimal point. The digits after the point are parts of one: tenths, then hundredths, then thousandths.',
    example: '3.25 = 3 + 2 tenths + 5 hundredths. 0.7 means 7 tenths, which is {frac:7/10}.',
    watch: 'Compare decimals column by column from the left, not by length: 0.4 is bigger than 0.35.',
    see: ['place-value', 'decimal-place', 'fraction'],
  },
  {
    id: 'terminating-decimal', term: 'Terminating decimal', strand: 'n', level: 'F', aka: ['stopping decimal finite decimal'],
    def: 'A decimal that stops after a fixed number of digits.',
    example: '{frac:3/8} = 0.375 and {frac:7/20} = 0.35 both stop, so both are terminating decimals.',
    watch: 'Write the fraction in its simplest form first. It gives a terminating decimal only when the prime factors of its denominator are 2s and 5s, so {frac:6/15} stops (it is {frac:2/5}) but {frac:5/12} does not.',
    flip: 'A terminating decimal is read from its place values and written as a fraction over 10, 100, 1000 and so on.',
    see: ['recurring-decimal', 'decimal', 'prime-factorisation', 'denominator'],
  },
  {
    id: 'recurring-decimal', term: 'Recurring decimal', strand: 'n', level: 'F', aka: ['repeating decimal dot notation'],
    def: 'A decimal whose digits repeat in a pattern for ever. A dot over a digit shows that it repeats. When a block of digits repeats, the dots go over the first digit and the last digit of the block.',
    example: ['{frac:1/3} = 0.333&hellip; The 3 repeats for ever.', '{frac:3/11} = 0.272727&hellip; The block 27 repeats for ever.', '{frac:5/6} = 0.8333&hellip; Only the 3 repeats.'],
    watch: 'Check which digits have the dots. 0.8333&hellip; repeats only the 3, but 0.838383&hellip; repeats the block 83.',
    flip: 'Fraction to recurring decimal, and recurring decimal back to fraction.',
    see: ['terminating-decimal', 'decimal', 'fraction', 'rational'],
  },
  {
    id: 'round', term: 'Round (rounding)', strand: 'n', level: 'F',
    def: 'Replace a number with a nearby simpler one to a stated accuracy, such as the nearest 10, a number of decimal places or a number of significant figures.',
    example: '3,468 to the nearest 100 is 3,500. 6.749 to 1 decimal place is 6.7.',
    watch: 'Look only at the digit just after the place you are rounding to: 5 or more rounds up, 4 or less rounds down.',
    flip: 'Rounding finds the nearest simple number; going backwards asks which numbers round to a given one (the whole numbers 35 to 44 all round to 40 to the nearest 10).',
    see: ['decimal-place', 'significant-figure', 'estimate'],
  },
  {
    id: 'sum', term: 'Sum', strand: 'n', level: 'F',
    def: 'The result of adding numbers together.',
    example: 'The sum of 7 and 5 is 12.',
    watch: 'In everyday English "a sum" can mean any calculation. In maths it is specifically the answer to an addition.',
    flip: 'Subtraction undoes a sum: if the sum of 7 and 5 is 12, then 12 &minus; 5 = 7.',
    see: ['difference', 'product'],
  },
  {
    id: 'difference', term: 'Difference', strand: 'n', level: 'F',
    def: 'The result of subtracting the smaller number from the larger: how far apart two numbers are.',
    example: 'The difference between 83 and 127 is 127 &minus; 83 = 44.',
    watch: 'The difference is always the bigger number minus the smaller number, so it is never negative. From &minus;3 to 4 the difference is 4 &minus; (&minus;3) = 7.',
    see: ['sum', 'negative-number'],
  },
  {
    id: 'product', term: 'Product', strand: 'n', level: 'F',
    def: 'The result of multiplying numbers together.',
    example: 'The product of 6 and 4 is 24.',
    watch: 'In a shop a product is something you buy. In maths it is the answer to a multiplication.',
    flip: 'Dividing the product by one of the numbers gives back the other: 24 &divide; 6 = 4.',
    see: ['quotient', 'factor'],
  },
  {
    id: 'quotient', term: 'Quotient', strand: 'n', level: 'F',
    def: 'The result of dividing one number by another.',
    example: 'The quotient of 24 and 6 is 4. When 95 is divided by 4 the quotient is 23 (with remainder 3).',
    flip: 'Multiplying the quotient by the divisor (and adding the remainder) gives back the number you started with.',
    see: ['remainder', 'product'],
  },
  {
    id: 'remainder', term: 'Remainder', strand: 'n', level: 'F',
    def: 'What is left over when one whole number does not divide exactly into another.',
    example: '95 &divide; 4 = 23 remainder 3, because 4 &times; 23 = 92 and 95 &minus; 92 = 3.',
    watch: 'In a real problem, a remainder often means you need one more: 70 students in 16-seat minibuses need 5 minibuses, not 4.',
    flip: 'The original number = divisor &times; quotient + remainder.',
    see: ['quotient', 'factor'],
  },
  {
    id: 'number-line', term: 'Number line', strand: 'n', level: 'F',
    def: 'A straight line with numbers marked at equal spacing, increasing from left to right. It continues on the left of zero for negative numbers.',
    example: 'On a number line &minus;2 is to the right of &minus;10, so &minus;2 is the bigger number.',
    see: ['negative-number', 'integer'],
  },

  {
    id: 'bidmas', term: 'BIDMAS', strand: 'n', level: 'F', aka: ['bodmas pemdas order of operations'],
    def: 'The agreed order for working out a calculation: Brackets, Indices (powers), Division and Multiplication together, then Addition and Subtraction together. Some people call it BODMAS or PEMDAS.',
    example: '3 + 4 &times; 2 = 3 + 8 = 11 (multiply before adding). (3 + 4) &times; 2 = 14 (brackets first).',
    watch: 'D and M have the same priority, and so do A and S: work left to right. 8 &divide; 2 &times; 4 = 16, not 1. A fraction bar and a root sign act like brackets.',
    flip: 'Building a calculation with brackets to hit a target, and unpicking it step by step.',
    see: ['operation', 'power'],
  },
  {
    id: 'operation', term: 'Operation', strand: 'n', level: 'F',
    def: 'A mathematical process such as add, subtract, multiply or divide. Squaring and square-rooting are operations too.',
    example: 'The four operations: +, &minus;, &times;, &divide;.',
    flip: 'Every operation has an inverse that undoes it.',
    see: ['inverse-operation', 'bidmas'],
  },
  {
    id: 'divisible', term: 'Divisible', strand: 'n', level: 'F',
    def: 'A number is divisible by another if it divides into it exactly, with no remainder.',
    example: '78 is divisible by 6 because 78 &divide; 6 = 13. 4,563 is divisible by 3 because its digits add up to 18, which is a multiple of 3.',
    watch: 'Quick tests: a number is divisible by 2 if its last digit is even; by 3 if its digit sum is divisible by 3; by 9 if its digit sum is divisible by 9; by 5 if its last digit is 0 or 5; by 10 if its last digit is 0.',
    flip: 'If A is divisible by B, then B is a factor of A and A is a multiple of B.',
    see: ['factor', 'multiple'],
  },
  {
    id: 'prime-factorisation', term: 'Prime factorisation', strand: 'n', level: 'F',
    def: 'Writing a number as a product of prime numbers. Every whole number bigger than 1 has exactly one prime factorisation (ignoring order).',
    example: '84 = 2 &times; 2 &times; 3 &times; 7 = 2&sup2; &times; 3 &times; 7. A factor tree breaks a number into primes step by step.',
    watch: 'Keep splitting until every branch ends in a prime. 1 is not prime, so a branch never ends in 1.',
    flip: 'Break a number into primes, or multiply the primes together to rebuild it.',
    see: ['prime-number', 'factor', 'hcf'],
  },
  {
    id: 'cube-number', term: 'Cube number', strand: 'n', level: 'F',
    def: 'The answer when a whole number is multiplied by itself twice, so three copies of the number are multiplied together. It is the volume of a cube whose side length is that whole number.',
    example: '1, 8, 27, 64, 125 &hellip; 4<sup>3</sup> = 4 &times; 4 &times; 4 = 64.',
    watch: 'A negative number cubed stays negative: (&minus;2)<sup>3</sup> = &minus;8.',
    flip: 'Cubing and cube-rooting undo each other.',
    see: ['cube-root', 'square-number', 'power'],
  },
  {
    id: 'cube-root', term: 'Cube root', strand: 'n', level: 'F',
    def: 'The number that, multiplied by itself twice, gives the number you started with. It is written with the sign &#8731;.',
    example: '&#8731;125 = 5 because 5 &times; 5 &times; 5 = 125.',
    watch: 'Unlike square roots, a negative number does have a cube root: &#8731;(&minus;8) = &minus;2.',
    flip: 'The inverse of cubing.',
    see: ['cube-number', 'square-root'],
  },

  {
    id: 'work-out', term: 'Work out', strand: 'n', level: 'F',
    def: 'A question word: find the answer by doing the calculation. Show your steps when there are marks for working.',
    example: 'Work out 3 + 4 &times; 2. Answer: 4 &times; 2 = 8, then 3 + 8 = 11.',
    watch: '&ldquo;Calculate&rdquo; means almost the same. &ldquo;Write down&rdquo; means no working is needed.',
    see: ['calculate', 'write-down', 'show-that'],
  },
  {
    id: 'calculate', term: 'Calculate', strand: 'n', level: 'F',
    def: 'A question word: use maths to find a number. A calculator is usually allowed, and you should still show your working.',
    example: 'Calculate 15% of 80. Answer: 0.15 &times; 80 = 12.',
    watch: 'Check the instructions on the paper: some papers do not allow a calculator.',
    see: ['work-out', 'write-down'],
  },
  {
    id: 'show-that', term: 'Show that', strand: 'n', level: 'F',
    def: 'A question word: the answer is given to you, and you must prove it is right by writing every step. The marks are for the working.',
    example: 'Show that x = 4 is a solution of 3x &minus; 1 = 11. Write 3 &times; 4 &minus; 1 = 11.',
    watch: 'Do not write only the answer: it is already in the question.',
    see: ['work-out', 'explain-command'],
  },
  {
    id: 'explain-command', term: 'Explain', strand: 'n', level: 'F',
    def: 'A question word: give a reason in words (and numbers) for why something is true.',
    example: 'Explain why 1 is not a prime number. Answer: it has only one factor, and a prime needs exactly two.',
    watch: 'Write a full sentence that includes the word "because".',
    see: ['show-that', 'work-out'],
  },
  {
    id: 'write-down', term: 'Write down', strand: 'n', level: 'F',
    def: 'A question word: give the answer only. No working is needed.',
    example: 'Write down the next number in 2, 4, 6, 8. Answer: 10.',
    see: ['work-out', 'calculate'],
  },
  {
    id: 'hence', term: 'Hence', strand: 'n', level: 'F',
    def: 'A question word: use the result you found in the previous part to get the next answer. The question wants you to use your last result, not start again.',
    example: 'Factorise x&sup2; + 5x + 6 to get (x + 2)(x + 3). Hence solve x&sup2; + 5x + 6 = 0. Use the brackets: x = &minus;2 or x = &minus;3.',
    watch: 'If you ignore the earlier part and use another method, you may lose the marks.',
    see: ['deduce', 'show-that'],
  },
  {
    id: 'deduce', term: 'Deduce', strand: 'n', level: 'F',
    def: 'A question word: work out a new fact from a fact you are given or have already found. Say which fact you used.',
    example: 'You are told 23 &times; 14 = 322. Deduce 2.3 &times; 14. Write: 2.3 is 23 &divide; 10, so the answer is 322 &divide; 10 = 32.2.',
    watch: 'Do not start again with a calculator: use the fact you were given.',
    see: ['hence', 'explain-command'],
  },
  {
    id: 'justify', term: 'Justify', strand: 'n', level: 'F',
    def: 'A question word: give the reasons that show your answer or choice is right. Use numbers and a maths fact.',
    example: 'Is 51 a prime number? Justify your answer. Write: No, because 3 &times; 17 = 51, so 51 has more than two factors.',
    watch: 'Yes or no on its own gets no marks. The reason is what earns them.',
    see: ['explain-command', 'prime-number'],
  },
  {
    id: 'evaluate', term: 'Evaluate', strand: 'n', level: 'F',
    def: 'A question word: put numbers into an expression and work out its value.',
    example: 'Evaluate 3a + 2 when a = 4. Write 3 &times; 4 + 2 = 14.',
    watch: 'In everyday English, evaluate can mean &ldquo;judge&rdquo;. In a maths exam it nearly always means &ldquo;work out the value&rdquo;.',
    see: ['work-out', 'calculate'],
  },
  {
    id: 'sketch', term: 'Sketch', strand: 'n', level: 'F',
    def: 'A question word: draw a quick, rough picture that shows the main features. It does not need to be exact, but it must have the right shape and label the key points.',
    example: 'Sketch the graph of y = x&sup2; &minus; 4. Draw a U-shaped curve that crosses the x-axis at &minus;2 and 2, and the y-axis at &minus;4.',
    watch: 'Sketch is not the same as draw. Draw means accurate, with a ruler and compasses. Sketch means rough. Label the points the question asks for.',
    see: ['work-out'],
  },
  {
    id: 'prove', term: 'Prove', strand: 'n', level: 'F',
    def: 'A question word: show, with a chain of clear steps, that something is always true. One example is not enough.',
    example: 'Prove that the sum of two odd numbers is even. Write: odd numbers are 2m + 1 and 2n + 1. Their sum is 2m + 2n + 2 = 2(m + n + 1), which is a multiple of 2, so it is even.',
    watch: 'Trying a few numbers is not a proof. Use letters so the argument works for every number.',
    see: ['show-that', 'justify'],
  },
  {
    id: 'describe', term: 'Describe', strand: 'n', level: 'F',
    def: 'A question word: say in words what you see or what happens. Give the key facts, and numbers where they matter.',
    example: 'Describe the pattern in 3, 7, 11, 15. Write: the numbers go up by 4 each time.',
    watch: 'For a transformation, a full description needs the type and the details: for a translation, say translation and give the vector.',
    see: ['explain-command', 'sketch'],
  },
  {
    id: 'wage', term: 'Wage', strand: 'n', level: 'F',
    def: 'Money paid for work, usually worked out per hour or per week.',
    example: 'A wage of &pound;12 an hour for 7 hours is 12 &times; 7 = &pound;84.',
    watch: 'A salary is similar, but it is a fixed amount for the year, usually paid monthly.',
    see: ['salary', 'commission'],
  },
  {
    id: 'salary', term: 'Salary', strand: 'n', level: 'F',
    def: 'Money paid for a job as a fixed amount for the year, usually paid in equal monthly parts.',
    example: 'A salary of &pound;24,000 a year is &pound;24,000 &divide; 12 = &pound;2,000 a month.',
    see: ['wage'],
  },
  {
    id: 'pence', term: 'Pence', strand: 'n', level: 'F',
    def: 'A unit of UK money. There are 100 pence (100p) in &pound;1.',
    example: '65p = &pound;0.65. &pound;2.40 = 240p.',
    watch: 'Put the answer in the unit the question asks for. Do not write &pound;0.65p, which mixes the two.',
  },
  {
    id: 'profit', term: 'Profit', strand: 'r', level: 'F',
    def: 'The money left after you take the costs away from the money you receive.',
    example: 'You buy a bike for &pound;80 and sell it for &pound;100. Profit = 100 &minus; 80 = &pound;20.',
    flip: 'If the costs are more than the money received, the difference is a loss.',
    see: ['loss'],
  },
  {
    id: 'loss', term: 'Loss', strand: 'r', level: 'F',
    def: 'The amount of money lost when the costs are more than the money you receive.',
    example: 'You buy a bike for &pound;80 and sell it for &pound;70. Loss = 80 &minus; 70 = &pound;10.',
    see: ['profit'],
  },
  {
    id: 'discount', term: 'Discount', strand: 'r', level: 'F',
    def: 'An amount taken off the normal price.',
    example: '20% off &pound;50 is a discount of 0.2 &times; 50 = &pound;10, so you pay &pound;40.',
    watch: 'The discount is what is taken off. The sale price is what is left to pay.',
    see: ['profit'],
  },
  {
    id: 'deposit', term: 'Deposit', strand: 'r', level: 'F',
    def: 'Part of the price paid at the start. You pay the rest later.',
    example: 'A &pound;400 sofa with a 25% deposit: deposit = 0.25 &times; 400 = &pound;100. You still owe &pound;300.',
    see: ['discount'],
  },
  {
    id: 'commission', term: 'Commission', strand: 'r', level: 'F',
    def: 'Extra pay for a worker, worked out as a percentage of what they sell.',
    example: '5% commission on &pound;2,000 of sales is 0.05 &times; 2000 = &pound;100.',
    see: ['wage', 'salary'],
  },
  {
    id: 'raffle', term: 'Raffle', strand: 'p', level: 'F',
    def: 'A prize draw. Every ticket sold has an equal chance of winning, so the more tickets you hold, the better your chance.',
    example: '200 tickets are sold and you buy 5. If there is one prize, the probability that you win is {frac:5/200} = {frac:1/40}.',
  },
  {
    id: 'tip', term: 'Tip (gratuity)', strand: 'r', level: 'F',
    def: 'A small extra amount of money given to thank someone for a service, often a percentage of the bill.',
    example: 'A 10% tip on a &pound;30 meal is 0.1 &times; 30 = &pound;3.',
    watch: 'The tip is on top of the bill, so the total is bill plus tip.',
    see: ['discount'],
  },
  {
    id: 'work-shift', term: 'Work shift', strand: 'n', level: 'F',
    def: 'The fixed block of hours a person works in one go, for example 9 am to 5 pm.',
    example: 'A shift from 9:30 am to 5:15 pm is 7 hours 45 minutes long.',
    watch: 'Count from the start time to the end time. Take off any unpaid break if the question says so.',
    see: ['wage'],
  },
  {
    id: 'composite-number', term: 'Composite number', strand: 'n', level: 'F',
    def: 'A whole number bigger than 1 that is not prime. It has more than two factors.',
    example: '12 is composite (factors 1, 2, 3, 4, 6, 12). 13 is prime.',
    watch: '1 is neither prime nor composite.',
    see: ['prime-number', 'factor'],
  },
  {
    id: 'factor-tree', term: 'Factor tree', strand: 'n', level: 'F',
    def: 'A diagram that splits a number into smaller factors, branch by branch, until every branch ends in a prime number.',
    example: '84 splits into 2 and 42; 42 splits into 2 and 21; 21 splits into 3 and 7. The primes are 2, 2, 3, 7.',
    see: ['prime-factorisation', 'prime-number'],
  },
  {
    id: 'divisor', term: 'Divisor', strand: 'n', level: 'F',
    def: 'The number you divide by.',
    example: 'In 84 &divide; 7 = 12 the divisor is 7.',
    watch: 'A divisor is also a factor when it divides exactly.',
    see: ['dividend', 'quotient', 'factor'],
  },
  {
    id: 'dividend', term: 'Dividend', strand: 'n', level: 'F',
    def: 'The number that is being divided.',
    example: 'In 84 &divide; 7 = 12 the dividend is 84.',
    see: ['divisor', 'quotient'],
  },
  {
    id: 'partitioning', term: 'Partitioning', strand: 'n', level: 'F',
    def: 'Splitting a number into easy parts so you can calculate in steps.',
    example: '36 &times; 24 = 36 &times; 20 + 36 &times; 4 = 720 + 144 = 864.',
    see: ['place-value'],
  },
  {
    id: 'digit-sum', term: 'Digit sum', strand: 'n', level: 'F',
    def: 'The total you get by adding the digits of a number. It helps you test divisibility by 3 and by 9.',
    example: '4,563 has digit sum 4 + 5 + 6 + 3 = 18, so it is divisible by 3 and by 9.',
    see: ['divisible', 'digit'],
  },
  {
    id: 'carry-borrow', term: 'Carrying and exchanging', strand: 'n', level: 'F', aka: ['borrowing borrow'],
    def: 'In written addition you <b>carry</b> a ten into the next column when a column adds to 10 or more. In written subtraction you <b>exchange</b> (some people say <b>borrow</b>) a ten from the next column when you cannot subtract.',
    example: '8 + 4 = 12: write 2, carry 1 to the tens column.',
    watch: 'Exchanging (or borrowing) here means taking a ten from the next column, not asking a friend.',
    see: ['place-value'],
  },
  {
    id: 'irrational', term: 'Irrational number', strand: 'n', level: 'H',
    def: 'A number that cannot be written as a fraction with a whole number numerator and a whole number denominator. Its decimal never ends and never repeats.',
    example: '&radic;2 = 1.41421&hellip; and &pi; are irrational. 0.333&hellip; is not irrational: it repeats, and equals {frac:1/3}.',
    watch: 'A decimal that goes on for ever is not always irrational. Repeating decimals are fractions.',
    see: ['surd', 'square-root'],
  },
  {
    id: 'proof', term: 'Proof', strand: 'n', level: 'F',
    def: 'A chain of reasons that shows a statement is true in every case, not only in the examples you tried.',
    example: 'Examples show that the sides 3, 4, 5 and the sides 5, 12, 13 fit a&sup2; + b&sup2; = c&sup2;. A proof shows it works for every right-angled triangle.',
    watch: 'A few examples are evidence, not proof.',
    see: ['algebraic-proof'],
  },

  // ---------- Algebra ----------
  {
    id: 'unknown', term: 'Unknown (variable)', strand: 'a', level: 'F',
    def: 'A letter standing for a number. It is called an unknown when you are trying to find it, and a variable when it can take many values.',
    example: 'In 3x + 2 = 14 the unknown is x (and x = 4).',
    see: ['equation', 'expression'],
  },
  {
    id: 'term', term: 'Term', strand: 'a', level: 'F',
    def: 'One part of an expression. Terms are separated by + and &minus; signs, and each term keeps the sign in front of it.',
    example: '4x &minus; 7y + 3 has three terms: 4x, &minus;7y and 3.',
    watch: 'This is different from "term" in sequences (the terms of a sequence are its numbers).',
    see: ['expression', 'coefficient'],
  },
  {
    id: 'coefficient', term: 'Coefficient', strand: 'a', level: 'F',
    def: 'The number multiplying a letter in a term.',
    example: 'In 5x the coefficient is 5. In &minus;3y it is &minus;3. In x it is 1.',
    see: ['term'],
  },
  {
    id: 'expression', term: 'Expression', strand: 'a', level: 'F',
    def: 'Letters and numbers combined with operations, with no equals sign. You can simplify an expression but you cannot solve it.',
    example: '3x + 5 is an expression. 3x + 5 = 20 is an equation.',
    watch: 'In everyday English "expression" means a look on your face or a way of saying something. In maths an expression has no equals sign.',
    see: ['equation', 'formula'],
  },
  {
    id: 'equation', term: 'Equation', strand: 'a', level: 'F',
    def: 'Two expressions with an equals sign between them, saying they have the same value. Solving it means finding the value of the unknown that makes it true.',
    example: '3x + 5 = 20 is true only when x = 5.',
    flip: 'Solving finds the unknown from the equation; building an equation turns a puzzle into symbols.',
    see: ['solve', 'inverse-operation'],
  },
  {
    id: 'solve', term: 'Solve', strand: 'a', level: 'F',
    def: 'Find the value (or values) of the unknown that make an equation true.',
    example: 'Solve 3x + 5 = 20: take 5 from both sides (3x = 15), then divide both by 3 (x = 5).',
    watch: 'Check your answer by putting it back into the equation. 3 &times; 5 + 5 = 20 &check;',
    see: ['equation', 'inverse-operation'],
  },
  {
    id: 'inverse-operation', term: 'Inverse operation', strand: 'a', level: 'F',
    def: 'The operation that undoes another. Adding undoes subtracting, and multiplying undoes dividing.',
    example: 'x + 7 = 12: the inverse of +7 is &minus;7, so x = 12 &minus; 7 = 5.',
    flip: 'This is the heart of the course: every operation has a partner that undoes it.',
    see: ['equation'],
  },
  {
    id: 'substitute', term: 'Substitute', strand: 'a', level: 'F',
    def: 'Replace a letter with a number, then work out the answer.',
    example: 'Substitute x = 4 into 3x &minus; 1: 3 &times; 4 &minus; 1 = 11.',
    flip: 'Substituting goes from a letter to a value. Solving goes from a value back to the letter.',
    see: ['formula'],
  },
  {
    id: 'formula', term: 'Formula', strand: 'a', level: 'F',
    def: 'A rule written with letters that links quantities. The plural is formulae.',
    example: 'Area of a rectangle: A = l &times; w, where l is the length and w is the width. Perimeter of a rectangle: P = 2l + 2w.',
    see: ['substitute', 'expression'],
  },
  {
    id: 'expand', term: 'Expand (multiply out)', strand: 'a', level: 'F',
    def: 'Remove brackets by multiplying every term inside by what is outside. With two brackets, multiply every term in one by every term in the other.',
    example: ['3(x + 4) {term:identity|&equiv;} 3x + 12', '(x + 2)(x + 5) {term:identity|&equiv;} x&sup2; + 7x + 10'],
    flip: 'Factorising puts the brackets back.',
    see: ['factorise', 'identity'],
  },
  {
    id: 'factorise', term: 'Factorise', strand: 'a', level: 'F',
    def: 'Write an expression as a product of factors, with brackets. It is expanding in reverse.',
    example: ['6x + 9 {term:identity|&equiv;} 3(2x + 3)', 'x&sup2; + 7x + 10 {term:identity|&equiv;} (x + 2)(x + 5)'],
    watch: 'Check by expanding your answer: you should get the original back.',
    flip: 'The reverse of expand.',
    see: ['expand', 'identity'],
  },
  {
    id: 'consecutive', term: 'Consecutive', strand: 'a', level: 'F',
    def: 'Following one after another with no gaps.',
    example: 'Consecutive integers: n, n + 1, n + 2. Consecutive odd numbers: 2n &minus; 1, 2n + 1, 2n + 3.',
    see: ['algebraic-proof'],
  },
  {
    id: 'algebraic-proof', term: 'Algebraic proof', strand: 'a', level: 'H',
    def: 'Showing something is true for every number by using letters to stand for any number. A few examples are not a proof.',
    example: 'Sum of three consecutive integers: n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1), always a multiple of 3.',
    watch: 'Checking 1 + 2 + 3 and 4 + 5 + 6 is evidence, not proof.',
    see: ['consecutive', 'counter-example'],
  },
  {
    id: 'counter-example', term: 'Counter-example', strand: 'a', level: 'H',
    def: 'One example that breaks a statement, which shows the statement is false.',
    example: '&ldquo;All prime numbers are odd&rdquo; is false, because 2 is prime and even.',
    watch: 'Many examples that work never prove a statement, but one that fails disproves it.',
    see: ['algebraic-proof', 'proof'],
  },
  {
    id: 'quadratic', term: 'Quadratic', strand: 'a', level: 'F',
    def: 'An expression or equation where the highest power of the unknown is 2.',
    example: 'x&sup2; + 5x + 6 = 0 is a quadratic equation. Its graph is a U-shaped curve called a parabola.',
    see: ['completing-the-square', 'discriminant'],
  },
  {
    id: 'completing-the-square', term: 'Completing the square', strand: 'a', level: 'H',
    def: 'Rewriting x&sup2; + bx + c as (x + p)&sup2; + q, or ax&sup2; + bx + c as a(x + p)&sup2; + q. It gives exact solutions of a quadratic equation, and it shows the turning point of the graph straight away.',
    example: ['x&sup2; &minus; 6x + 11 = (x &minus; 3)&sup2; + 2, so the turning point is (3, 2).', '2x&sup2; + 12x + 5 = 2(x + 3)&sup2; &minus; 13.'],
    see: ['quadratic', 'turning-point'],
  },
  {
    id: 'turning-point', term: 'Turning point', strand: 'a', level: 'H',
    def: 'The point where a graph changes direction: a minimum if it goes down then up, a maximum if it goes up then down.',
    example: 'For y = (x &minus; p)&sup2; + q the turning point is (p, q).',
    see: ['completing-the-square'],
  },
  {
    id: 'discriminant', term: 'Discriminant', strand: 'a', level: 'H',
    def: 'The expression b&sup2; &minus; 4ac from the quadratic formula. Its sign tells you how many real solutions ax&sup2; + bx + c = 0 has.',
    example: 'If the discriminant is positive, there are two solutions. If it is zero, there is one (repeated) solution. If it is negative, there are no real solutions, because you cannot take the square root of a negative number.',
    see: ['quadratic'],
  },
  {
    id: 'function', term: 'Function', strand: 'a', level: 'H',
    def: 'A rule that turns each input into exactly one output.',
    example: 'f(x) = 3x &minus; 1 means "multiply by 3, then subtract 1". f(4) = 11.',
    see: ['composite-function', 'inverse-function'],
  },
  {
    id: 'composite-function', term: 'Composite function', strand: 'a', level: 'H',
    def: 'One function followed by another. fg(x) means do g first, then f.',
    example: 'f(x) = x + 1 and g(x) = 2x. fg(3) = f(6) = 7 but gf(3) = g(4) = 8.',
    watch: 'Order matters: fg and gf are usually different. The function written nearest x goes first.',
    see: ['function'],
  },
  {
    id: 'inverse-function', term: 'Inverse function', strand: 'a', level: 'H',
    def: 'The function f<sup>&minus;1</sup> that undoes f.',
    example: 'f(x) = 3x &minus; 1: multiply by 3, then subtract 1. f<sup>&minus;1</sup>(x) = {frac:x + 1/3}: add 1, then divide by 3.',
    watch: 'f<sup>&minus;1</sup>(x) does not mean 1 over f(x).',
    flip: 'Undo the steps in reverse order.',
    see: ['function', 'inverse-operation'],
  },
  {
    id: 'sequence', term: 'Sequence', strand: 'a', level: 'F',
    def: 'A list of numbers that follow a rule. Each number is a term of the sequence.',
    example: '3, 7, 11, 15 &hellip; goes up by 4 each time.',
    see: ['nth-term'],
  },
  {
    id: 'nth-term', term: 'nth term', strand: 'a', level: 'F',
    def: 'A formula that gives any term of a sequence from its position n.',
    example: 'For 3, 7, 11, 15 &hellip; the nth term is 4n &minus; 1. The 10th term is 4 &times; 10 &minus; 1 = 39.',
    see: ['sequence', 'quadratic-sequence'],
  },
  {
    id: 'quadratic-sequence', term: 'Quadratic sequence', strand: 'a', level: 'H',
    def: 'A sequence whose nth term contains n&sup2;. The second differences (the gaps between the gaps) are constant.',
    example: '4, 9, 18, 31 &hellip; has first differences 5, 9, 13 and second differences 4, 4. The nth term is 2n&sup2; &minus; n + 3.',
    see: ['nth-term'],
  },
  {
    id: 'simultaneous-equations', term: 'Simultaneous equations', strand: 'a', level: 'F', aka: ['elimination substitution'],
    def: 'Two or more equations that are all true at the same time for the same values of the unknowns. For two straight-line equations, the solution is where their graphs cross.',
    example: 'x + y = 5 and x &minus; y = 1 are both true when x = 3 and y = 2.',
    see: ['equation'],
  },

  {
    id: 'like-terms', term: 'Like terms', strand: 'a', level: 'F',
    def: 'Terms that have exactly the same letter part, so they can be added or subtracted.',
    example: '3a and 5a are like terms: 3a + 5a = 8a. 3a and 3b are not, and neither are 3a and 3a&sup2;.',
    watch: 'Each term keeps the sign in front of it: in 5x + 2 &minus; x the x terms are 5x and &minus;x.',
    flip: 'Collecting like terms simplifies; the reverse is splitting a term up.',
    see: ['term', 'coefficient', 'expression'],
  },

  {
    id: 'identity', term: 'Identity (&equiv;)', strand: 'a', level: 'H',
    def: 'Two expressions that are equal for every value of the letters. It is written with the symbol &equiv; (three parallel lines), read as "is identically equal to" or "is equivalent to". An equation, written with =, is only true for some values.',
    example: ['2(x + 3) &equiv; 2x + 6 is true whatever x is', '2x + 6 = 10 is an equation: it is true only when x = 2'],
    watch: 'Expanding and factorising give identities. A single = is often used in exam answers too, but &equiv; shows you know the two sides are always the same.',
    flip: 'Expanding and factorising are the two directions of one identity.',
    see: ['equation', 'expand', 'factorise', 'algebraic-proof'],
  },

  {
    id: 'simplify', term: 'Simplify', strand: 'a', level: 'F',
    def: 'Make an expression shorter or neater without changing its value, for example by collecting like terms.',
    example: ['5x + 2 &minus; x + 4 simplifies to 4x + 6', 'a &times; a simplifies to a&sup2;'],
    watch: 'For fractions, simplifying means writing them in lowest terms (see Simplify a fraction).',
    see: ['like-terms', 'simplify-fraction', 'expression'],
  },

  // ---------- Ratio, proportion ----------
  {
    id: 'ratio', term: 'Ratio', strand: 'r', level: 'F',
    def: 'A way of comparing quantities. A ratio tells you the shares, not the actual numbers.',
    example: 'A ratio of boys to girls of 3 : 5 means for every 3 boys there are 5 girls. If one part is x, there are 3x boys and 5x girls.',
    watch: 'Order matters: boys to girls (3 : 5) is not girls to boys.',
    flip: 'Sharing a total in a ratio, and finding the total (or a share) from one known amount.',
    see: ['proportion'],
  },
  {
    id: 'proportion', term: 'Proportion', strand: 'r', level: 'F',
    def: 'Two quantities are in proportion if one is always the same multiple of the other. When one doubles, so does the other.',
    example: 'If 3 pens cost &pound;2.40, then 6 pens cost &pound;4.80.',
    flip: 'Direct proportion (both rise together) and inverse proportion (one rises as the other falls).',
    see: ['ratio'],
  },
  {
    id: 'scale-factor', term: 'Scale factor', strand: 'r', level: 'F',
    def: 'The number all lengths are multiplied by in an enlargement. If lengths are multiplied by k, areas are multiplied by k&sup2; and volumes by k<sup>3</sup>.',
    example: 'Scale factor 3: a 2 cm line becomes 6 cm, a 4 cm&sup2; area becomes 36 cm&sup2;.',
    see: ['similar-shapes'],
  },
  {
    id: 'similar-shapes', term: 'Similar shapes', strand: 'r', level: 'F',
    def: 'Shapes that are enlargements of each other: the same shape, different size. All the angles match and all the lengths are in the same ratio.',
    example: 'Any two squares are similar. A square and a 2 by 1 rectangle are not.',
    watch: 'In everyday English "similar" means "a bit alike". In maths it is exact: same shape, scaled.',
    see: ['scale-factor'],
  },

  // ---------- Geometry ----------
  {
    id: 'right-angle', term: 'Right angle', strand: 'g', level: 'F',
    def: 'An angle of exactly 90&deg;, like the corner of a page. It is marked with a small square.',
    example: 'The corner of a rectangle.',
    see: ['perpendicular'],
  },
  {
    id: 'perpendicular', term: 'Perpendicular', strand: 'g', level: 'F',
    def: 'At right angles to each other (90&deg;). Two lines that are neither horizontal nor vertical are perpendicular if their gradients multiply to &minus;1.',
    example: 'Gradients 2 and &minus;{frac:1/2} give 2 &times; (&minus;{frac:1/2}) = &minus;1, so those lines are perpendicular.',
    see: ['right-angle', 'tangent'],
  },
  {
    id: 'hypotenuse', term: 'Hypotenuse', strand: 'g', level: 'F',
    def: 'The longest side of a right-angled triangle. It is always opposite the right angle.',
    example: 'In a triangle with sides 3, 4 and 5, the hypotenuse is 5.',
    watch: 'Look for the right angle first, then pick the side opposite it. Do not pick it because it is "the slanted one".',
    see: ['pythagoras-theorem'],
  },
  {
    id: 'pythagoras-theorem', term: "Pythagoras' theorem", strand: 'g', level: 'F',
    def: 'In a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides: a&sup2; + b&sup2; = c&sup2;, where c is the hypotenuse.',
    example: 'The two shorter sides are 3 and 4: c&sup2; = 9 + 16 = 25, so c = 5.',
    watch: 'It works for right-angled triangles only. To find a short side, subtract: a&sup2; = c&sup2; &minus; b&sup2;.',
    flip: 'Find the hypotenuse (add the squares) or find a shorter side (subtract). The converse tests whether a triangle is right-angled.',
    see: ['hypotenuse', 'pythagorean-triple', 'converse'],
  },
  {
    id: 'pythagorean-triple', term: 'Pythagorean triple', strand: 'g', level: 'F',
    def: 'Three whole numbers a, b and c that fit a&sup2; + b&sup2; = c&sup2;.',
    example: '3, 4, 5; 5, 12, 13; 8, 15, 17; 7, 24, 25. Doubling or tripling every number in a triple gives another triple, such as 6, 8, 10.',
    see: ['pythagoras-theorem'],
  },
  {
    id: 'converse', term: 'Converse', strand: 'g', level: 'F',
    def: 'The reverse of a statement: swap "if" and "then". The converse of a true statement is not always true, but for Pythagoras&rsquo; theorem it is.',
    example: 'Theorem: if a triangle is right-angled, then a&sup2; + b&sup2; = c&sup2;. Converse: if a&sup2; + b&sup2; = c&sup2;, then the triangle is right-angled.',
    flip: 'The theorem and its converse are the two directions of one fact.',
    see: ['pythagoras-theorem'],
  },
  {
    id: 'isosceles-triangle', term: 'Isosceles triangle', strand: 'g', level: 'F',
    def: 'A triangle with two equal sides. The angles opposite the equal sides are also equal.',
    example: 'Two radii of a circle and the chord between their ends make an isosceles triangle.',
    see: ['radius'],
  },
  {
    id: 'radius', term: 'Radius', strand: 'g', level: 'F',
    def: 'Any straight line from the centre of a circle to its circumference. The plural is radii. Its length is also called the radius.',
    example: 'The circle x&sup2; + y&sup2; = 25 has centre (0, 0) and radius 5.',
    see: ['diameter', 'chord'],
  },
  {
    id: 'diameter', term: 'Diameter', strand: 'g', level: 'F',
    def: 'A straight line across a circle that passes through the centre. Its length is twice the radius.',
    example: 'Radius 4 cm, diameter 8 cm.',
    see: ['radius', 'chord'],
  },
  {
    id: 'chord', term: 'Chord', strand: 'g', level: 'F',
    def: 'A straight line joining two points on a circle. The longest chord is a diameter.',
    example: 'A string stretched between two points on a hoop.',
    see: ['diameter'],
  },
  {
    id: 'tangent', term: 'Tangent', strand: 'g', level: 'F',
    def: 'A straight line that touches a curve at a point, as steep as the curve there. On a circle, it is perpendicular to the radius.',
    example: 'A bike wheel resting on flat ground: the ground is a tangent to the wheel.',
    see: ['radius', 'perpendicular'],
  },
  {
    id: 'cyclic-quadrilateral', term: 'Cyclic quadrilateral', strand: 'g', level: 'H',
    def: 'A four-sided shape with all four corners on a circle. Its opposite angles add up to 180&deg;.',
    example: 'If one angle is 110&deg;, the opposite angle is 70&deg;.',
    see: ['angle-in-semicircle'],
  },
  {
    id: 'angle-in-semicircle', term: 'Angle in a semicircle', strand: 'g', level: 'H',
    def: 'The circle theorem: an angle drawn from the two ends of a diameter to any point on the circle is 90&deg;.',
    example: 'A triangle with the diameter as one side and its third corner on the circle is right-angled.',
    flip: 'Converse: a right angle on the circle means its chord is a diameter.',
    see: ['diameter', 'angle-at-centre'],
  },
  {
    id: 'angle-at-centre', term: 'Angle at the centre', strand: 'g', level: 'H',
    def: 'The circle theorem: the angle at the centre of a circle is twice the angle at the circumference when both are made from the same arc (the same two points on the circle).',
    example: 'If the angle at the circumference is 35&deg;, the angle at the centre is 70&deg;.',
    see: ['angle-in-semicircle', 'radius'],
  },
  {
    id: 'frustum', term: 'Frustum', strand: 'g', level: 'H',
    def: 'What is left of a cone or pyramid when the top is removed by a cut parallel to the base.',
    example: 'A lampshade or a flowerpot. Volume of a frustum = volume of the whole cone minus volume of the small cone that was cut off.',
    watch: 'The small cone that was cut off is similar to the whole cone, so its lengths are in the same ratio.',
    see: ['cone', 'pyramid', 'similar-shapes'],
  },
  {
    id: 'included-angle', term: 'Included angle', strand: 'g', level: 'H',
    def: 'The angle between two given sides of a triangle.',
    example: 'The area formula {frac:1/2}ab sin C needs the included angle C between sides a and b.',
    see: ['cosine-rule'],
  },
  {
    id: 'sine-rule', term: 'Sine rule', strand: 'g', level: 'H',
    def: 'For any triangle: a / sin A = b / sin B = c / sin C, where side a is opposite angle A, and so on. Use it when you know a side and the angle opposite it, and one more side or angle.',
    example: 'Side a = 6 is opposite angle A = 30&deg;. Find side b, which is opposite angle B = 45&deg;.',
    watch: 'When finding an angle, there may be two answers (see ambiguous case).',
    see: ['ambiguous-case', 'cosine-rule'],
  },
  {
    id: 'cosine-rule', term: 'Cosine rule', strand: 'g', level: 'H',
    def: 'For any triangle: a&sup2; = b&sup2; + c&sup2; &minus; 2bc cos A, where side a is opposite angle A. Use it when you know all three sides, or two sides and the angle between them.',
    example: 'The rule becomes Pythagoras&rsquo; theorem when A = 90&deg;, because cos 90&deg; = 0.',
    see: ['sine-rule', 'included-angle'],
  },
  {
    id: 'ambiguous-case', term: 'Ambiguous case', strand: 'g', level: 'H',
    def: 'When the sine rule is used to find an angle, there can be two answers, &theta; and 180&deg; &minus; &theta;, because they have the same sine.',
    example: 'sin 30&deg; = sin 150&deg; = 0.5.',
    see: ['sine-rule'],
  },
  {
    id: 'exact-trig-values', term: 'Exact trig values', strand: 'g', level: 'F',
    def: 'Exact values of sin, cos and tan for some angles, which you should know without a calculator.',
    example: 'sin 30&deg; = {frac:1/2}, cos 60&deg; = {frac:1/2}, tan 45&deg; = 1, sin 60&deg; = {frac:&radic;3/2}.',
    see: ['sine-rule'],
  },
  {
    id: 'period', term: 'Period', strand: 'g', level: 'H',
    def: 'The length of one full repeat of a graph that goes round in a pattern. The graphs of y = sin x and y = cos x have a period of 360&deg;. The graph of y = tan x has a period of 180&deg;.',
    example: 'sin 30&deg; = sin 390&deg;, because 390&deg; is one period of 360&deg; further on from 30&deg;.',
    see: ['asymptote'],
  },
  {
    id: 'line-plane-angle', term: 'Angle between a line and a plane', strand: 'g', level: 'H',
    def: 'The angle between the line and its shadow on the plane. The shadow is where the line would fall if a light shone straight down onto the plane. The line, its shadow and the straight drop from the line to the plane make a right-angled triangle.',
    example: 'In a cuboid ABCDEFGH, the angle between AG and the base ABCD is the angle GAC, because AC is the shadow of AG on the base.',
    see: ['diagonal', 'hypotenuse'],
  },

  {
    id: 'space-diagonal', term: 'Space diagonal', strand: 'g', level: 'H',
    def: 'A line that joins two opposite corners of a solid and passes through its inside. A cuboid has four of them, and they all cross at the centre.',
    example: ['In a cuboid ABCDEFGH, the line AG is a space diagonal. Its length is the square root of (AB&sup2; + BC&sup2; + CG&sup2;).', 'A box 3 cm by 4 cm by 12 cm has a space diagonal of 13 cm.'],
    watch: 'A space diagonal is not the diagonal of a face. A face diagonal lies on one flat face. A space diagonal needs Pythagoras twice.',
    see: ['diagonal', 'line-plane-angle', 'hypotenuse'],
  },

  {
    id: 'rate-of-change', term: 'Rate of change', strand: 'a', level: 'H',
    def: 'How much one quantity changes for each 1 unit change in another, such as metres per second or pounds per year. On a straight-line graph it is the gradient.',
    example: ['A tank gains 40 litres in 4 minutes, so the rate of change of the volume is 40 &divide; 4 = 10 litres per minute.', 'A falling quantity has a negative rate of change.'],
    watch: 'Always give the units, and keep the minus sign when the quantity is falling.',
    see: ['gradient', 'speed', 'instantaneous-rate', 'acceleration'],
  },
  {
    id: 'instantaneous-rate', term: 'Instantaneous rate of change', strand: 'a', level: 'H',
    def: 'The rate of change at one exact moment or point on a curve. It is the gradient of the tangent to the curve at that point. A speedometer shows the instantaneous rate of change of distance.',
    example: ['On the curve s = t&sup2;, the tangent at t = 3 has gradient 6, so the speed at that moment is 6 m/s.', 'At the top of a ball&rsquo;s flight the tangent is flat, so the rate of change of height is 0.'],
    watch: 'This is different from the average rate of change, which comes from a chord joining two points.',
    flip: 'Finding the speed at a moment from a tangent, and drawing the tangent for a given point.',
    see: ['rate-of-change', 'tangent', 'average-speed'],
  },
  {
    id: 'acceleration', term: 'Acceleration', strand: 'a', level: 'H',
    def: 'The rate of change of speed: the change in speed divided by the time taken, in metres per second squared (m/s&sup2;). On a velocity-time graph it is the gradient. Slowing down gives a negative acceleration.',
    example: ['A car goes from 0 to 12 m/s in 6 seconds, so its acceleration is 12 &divide; 6 = 2 m/s&sup2;.', 'A car slowing from 20 m/s to 0 in 5 seconds has acceleration &minus;4 m/s&sup2;.'],
    watch: 'Acceleration is not the same as speed: a car at a steady 30 m/s has an acceleration of 0.',
    see: ['velocity-time-graph', 'rate-of-change', 'speed'],
  },
  {
    id: 'differentiate', term: 'Differentiate', strand: 'a', level: 'H', internationalOnly: true,
    def: 'To find the rule for the gradient of a curve from its equation. For a power of x, multiply by the power, then take 1 off the power.',
    example: ['y = x&sup3; differentiates to 3x&sup2;.', 'y = 4x&sup2; + 7x + 1 differentiates to 8x + 7.'],
    watch: 'Expand brackets first. A number on its own differentiates to 0.',
    see: ['derivative', 'gradient', 'tangent'],
  },
  {
    id: 'derivative', term: 'Derivative (dy/dx)', strand: 'a', level: 'H', internationalOnly: true,
    def: 'The rule for the gradient of a curve at any point. For a curve with equation y = ..., it is written dy/dx and read &ldquo;dee y by dee x&rdquo;.',
    example: 'For y = x&sup2; the derivative is 2x, so at x = 5 the gradient of the curve is 10.',
    watch: 'Put x into the derivative to get the gradient. Put x into the equation of the curve to get the height, y.',
    flip: 'Finding the gradient at a given point, and finding the point that has a given gradient.',
    see: ['differentiate', 'gradient', 'turning-point'],
  },
  {
    id: 'maximum-point', term: 'Maximum point', strand: 'a', level: 'H',
    def: 'A turning point where a graph goes up and then down. It is higher than the points near it.',
    example: 'y = 9 &minus; x&sup2; has a maximum point at (0, 9).',
    watch: 'It is the highest point nearby. Some curves climb higher somewhere else.',
    see: ['minimum-point', 'turning-point', 'parabola'],
  },
  {
    id: 'minimum-point', term: 'Minimum point', strand: 'a', level: 'H',
    def: 'A turning point where a graph goes down and then up. It is lower than the points near it.',
    example: 'y = x&sup2; + 4 has a minimum point at (0, 4).',
    watch: 'It is the lowest point nearby. Some curves fall lower somewhere else.',
    see: ['maximum-point', 'turning-point', 'parabola'],
  },
  {
    id: 'displacement', term: 'Displacement', strand: 'a', level: 'H', internationalOnly: true,
    def: 'How far something is from a fixed point, with a sign to show which side it is on.',
    example: 'On a straight track, a displacement of &minus;4 m means 4 m from the fixed point on the negative side.',
    watch: 'It is not the distance travelled. Walk 5 m forwards and 5 m back: you travel 10 m, but your displacement is 0.',
    see: ['velocity', 'acceleration'],
  },
  {
    id: 'velocity', term: 'Velocity', strand: 'a', level: 'H',
    def: 'Speed in a stated direction. In a straight line, the sign shows the direction.',
    example: 'A velocity of &minus;3 m/s is a speed of 3 m/s in the negative direction.',
    watch: 'Speed is never negative, but a velocity can be.',
    see: ['speed', 'acceleration', 'velocity-time-graph'],
  },
  {
    id: 'velocity-time-graph', term: 'Velocity-time graph', strand: 'a', level: 'H',
    def: 'A graph with time along the bottom and speed (or velocity) up the side. The gradient is the acceleration, and the area under the graph is the distance travelled.',
    example: ['A line from (0, 0) to (5, 10) shows an acceleration of 2 m/s&sup2;.', 'A speed of 10 m/s for 6 seconds gives an area of 10 &times; 6 = 60, a distance of 60 m.'],
    watch: 'The gradient is the acceleration, not the speed, and a flat line means a steady speed, not that the object has stopped.',
    flip: 'Reading the acceleration and the distance from the graph, and finding a missing speed from a total distance.',
    see: ['acceleration', 'distance-time-graph', 'trapezium'],
  },

  {
    id: 'circle-equation', term: 'Equation of a circle', strand: 'a', level: 'H',
    def: 'An equation that is true for every point on a circle and no other point. For a circle with its centre at the origin and radius r, it is x&sup2; + y&sup2; = r&sup2;.',
    example: ['The circle with centre O and radius 5 has equation x&sup2; + y&sup2; = 25.', 'The point (3, 4) is on it, because 3&sup2; + 4&sup2; = 9 + 16 = 25.'],
    watch: 'The number on the right is the radius squared, not the radius. The equation x&sup2; + y&sup2; = 49 is a circle of radius 7.',
    see: ['radius', 'tangent', 'hypotenuse'],
  },

  {
    id: 'angle', term: 'Angle', strand: 'g', level: 'F',
    def: 'A measure of turn between two lines that meet at a point. It is measured in degrees: a full turn is 360&deg;.',
    example: 'A right angle is 90&deg;. A straight line is an angle of 180&deg;.',
    watch: 'The size of an angle does not depend on how long the lines are drawn.',
    see: ['right-angle', 'acute-angle', 'obtuse-angle', 'reflex-angle'],
  },
  {
    id: 'acute-angle', term: 'Acute angle', strand: 'g', level: 'F',
    def: 'An angle that is less than 90&deg;.',
    example: '35&deg; and 89&deg; are acute.',
    watch: 'Exactly 90&deg; is a right angle, not acute.',
    see: ['angle', 'obtuse-angle'],
  },
  {
    id: 'obtuse-angle', term: 'Obtuse angle', strand: 'g', level: 'F',
    def: 'An angle that is more than 90&deg; and less than 180&deg;.',
    example: '120&deg; and 179&deg; are obtuse.',
    see: ['angle', 'acute-angle', 'reflex-angle'],
  },
  {
    id: 'reflex-angle', term: 'Reflex angle', strand: 'g', level: 'F',
    def: 'An angle that is more than 180&deg; and less than 360&deg;.',
    example: '270&deg; is reflex. A reflex angle and the angle on the other side of the same point together make 360&deg;.',
    see: ['angle', 'obtuse-angle'],
  },
  {
    id: 'vertically-opposite', term: 'Vertically opposite angles', strand: 'g', level: 'F',
    def: 'The angles that face each other when two straight lines cross (an X shape). They are always equal.',
    example: 'If one angle is 48&deg;, the angle directly opposite is also 48&deg;, and each of the other two is 132&deg;.',
    watch: 'Angles <i>next to</i> each other on a straight line are not vertically opposite: they add to 180&deg;.',
    see: ['angle'],
  },
  {
    id: 'alternate-angles', term: 'Alternate angles', strand: 'g', level: 'F',
    def: 'Angles between two parallel lines, on opposite sides of the line that crosses them, forming a Z shape. Alternate angles are equal.',
    example: 'If one angle is 70&deg;, the alternate angle is also 70&deg;.',
    watch: 'Alternate angles are equal only when the two lines are parallel.',
    see: ['corresponding-angles', 'co-interior-angles', 'parallel'],
  },
  {
    id: 'corresponding-angles', term: 'Corresponding angles', strand: 'g', level: 'F',
    def: 'Angles in the same position at each of the two crossing points when a line crosses two parallel lines, forming an F shape. Corresponding angles are equal.',
    example: 'If the top-right angle at one crossing is 70&deg;, the top-right angle at the other is also 70&deg;.',
    watch: 'Corresponding angles are equal only when the two lines are parallel.',
    see: ['alternate-angles', 'co-interior-angles', 'parallel'],
  },
  {
    id: 'co-interior-angles', term: 'Co-interior angles', strand: 'g', level: 'F',
    def: 'Angles between two parallel lines, on the same side of the line that crosses them, forming a C shape. Co-interior angles add up to 180&deg;.',
    example: 'If one angle is 70&deg;, its co-interior angle is 180&deg; &minus; 70&deg; = 110&deg;.',
    watch: 'They are not equal, unless both are 90&deg;: they add up to 180&deg;.',
    see: ['alternate-angles', 'corresponding-angles', 'parallel'],
  },
  {
    id: 'parallel', term: 'Parallel', strand: 'g', level: 'F',
    def: 'Straight lines that stay the same distance apart and never meet. They are marked with matching arrows.',
    example: 'The two long edges of a rectangle are parallel.',
    watch: 'Two straight lines that cross each other are not parallel.',
    see: ['perpendicular', 'alternate-angles'],
  },
  {
    id: 'polygon', term: 'Polygon', strand: 'g', level: 'F',
    def: 'A closed flat shape with straight sides. A shape with n sides has interior angles that add up to (n &minus; 2) &times; 180&deg;.',
    example: 'Triangle (3 sides), quadrilateral (4), pentagon (5), hexagon (6), octagon (8). Interior angles of a pentagon add to 540&deg;.',
    watch: 'The exterior angles of a polygon add up to 360&deg;.',
    flip: 'From the number of sides to the angle total, or from an angle back to the number of sides.',
    see: ['regular-polygon', 'angle'],
  },
  {
    id: 'regular-polygon', term: 'Regular polygon', strand: 'g', level: 'F',
    def: 'A polygon where all the sides are equal and all the angles are equal.',
    example: 'A square and an equilateral triangle are regular. Each interior angle of a regular hexagon is 120&deg;.',
    watch: 'A shape can have equal sides without equal angles (a rhombus), and then it is not regular.',
    flip: 'Each exterior angle is 360&deg; &divide; n, so n = 360&deg; &divide; exterior angle.',
    see: ['polygon'],
  },

  {
    id: 'interior-angle', term: 'Interior angle', strand: 'g', level: 'F',
    def: 'An angle inside a shape, at one of its corners.',
    example: ['A triangle has three interior angles. They add up to 180&deg;.', 'The interior angles of a regular pentagon are each 108&deg;.'],
    watch: 'Interior means inside. The exterior angle at the same corner is outside.',
    flip: 'At each corner: interior angle + exterior angle = 180&deg;.',
    see: ['exterior-angle', 'polygon', 'regular-polygon'],
  },
  {
    id: 'exterior-angle', term: 'Exterior angle', strand: 'g', level: 'F',
    def: 'An angle outside a shape at a corner, between one side and the next side extended in a straight line.',
    example: ['A regular hexagon has exterior angles of 360&deg; &divide; 6 = 60&deg;.', 'The exterior angles of a polygon add up to 360&deg;.'],
    watch: 'It is not the same as the interior angle. The two together make 180&deg;.',
    flip: 'Number of sides = 360&deg; &divide; exterior angle (for a regular polygon).',
    see: ['interior-angle', 'polygon', 'regular-polygon'],
  },
  {
    id: 'perimeter', term: 'Perimeter', strand: 'g', level: 'F',
    def: 'The distance all the way round the edge of a shape.',
    example: ['A rectangle 5 cm by 3 cm has perimeter 5 + 3 + 5 + 3 = 16 cm.'],
    watch: 'Perimeter is a length (cm, m). Area is the space inside (cm&sup2;, m&sup2;).',
    see: ['area'],
  },
  {
    id: 'area', term: 'Area', strand: 'g', level: 'F',
    def: 'The amount of flat space inside a shape. It is measured in square units such as cm&sup2;.',
    example: ['A rectangle 5 cm by 3 cm has area 5 &times; 3 = 15 cm&sup2;.', 'A square with side 7 cm has area 7&sup2; = 49 cm&sup2;.'],
    watch: 'Do not mix it up with perimeter, the distance round the edge.',
    flip: 'From side length to area: square it. From area to side length: square-root it.',
    see: ['perimeter', 'square-number'],
  },
  {
    id: 'diagonal', term: 'Diagonal', strand: 'g', level: 'F',
    def: 'A straight line joining two corners of a shape that are not next to each other.',
    example: ['The diagonal of a 9 cm by 12 cm rectangle is 15 cm (using Pythagoras&rsquo; theorem).'],
    see: ['hypotenuse', 'polygon'],
  },

  // ---------- Probability and statistics ----------
  {
    id: 'probability', term: 'Probability', strand: 'p', level: 'F',
    def: 'A number from 0 to 1 that says how likely something is. 0 means impossible and 1 means certain.',
    example: 'A fair coin lands heads with probability {frac:1/2}. A fair dice shows a 6 with probability {frac:1/6}.',
    watch: 'Probabilities of all possible outcomes add up to 1.',
    flip: 'The probability of an event happening and the probability of it not happening add up to 1. So P(not event) = 1 &minus; P(event).',
    see: ['tree-diagram'],
  },
  {
    id: 'tree-diagram', term: 'Tree diagram', strand: 'p', level: 'F',
    def: 'A diagram of branches showing all possible outcomes of two or more events, with probabilities on the branches. Multiply the probabilities along the branches, and add the probabilities of the end results you want.',
    example: 'Two flips of a fair coin: P(head then head) = {frac:1/2} &times; {frac:1/2} = {frac:1/4}.',
    see: ['without-replacement', 'probability'],
  },
  {
    id: 'without-replacement', term: 'Without replacement', strand: 'p', level: 'F',
    def: 'When an item is taken and not put back, so the second pick has one fewer to choose from and the probabilities change.',
    example: 'A bag with 3 red and 2 blue counters. The probability that the first pick is red is {frac:3/5}. The probability that the second pick is also red, with no replacement, is {frac:2/4}.',
    see: ['tree-diagram'],
  },
  {
    id: 'mean', term: 'Mean', strand: 's', level: 'F', aka: ['average'],
    def: 'The average found by adding all the values and dividing by how many there are.',
    example: 'Mean of 2, 3, 7: (2 + 3 + 7) &divide; 3 = 4.',
    watch: 'In everyday English "mean" can mean unkind or "to signify". In maths it is the "fair share" average.',
    flip: 'From a mean and a count you can find the total: total = mean &times; number of values.',
    see: ['median', 'mode'],
  },
  {
    id: 'median', term: 'Median', strand: 's', level: 'F', aka: ['average middle value'],
    def: 'The middle value when the data are in order from smallest to largest. With two middle values, take the number halfway between them.',
    example: '2, 3, 7, 8, 20: the median is 7. For 2, 3, 7, 8 the median is 5.',
    see: ['mean', 'mode'],
  },
  {
    id: 'mode', term: 'Mode', strand: 's', level: 'F', aka: ['average most common'],
    def: 'The value that occurs most often.',
    example: '2, 3, 3, 7: the mode is 3.',
    see: ['mean', 'median'],
  },
  {
    id: 'range', term: 'Range', strand: 's', level: 'F',
    def: 'A measure of spread: the biggest value minus the smallest.',
    example: '2, 3, 7, 8, 20: range = 20 &minus; 2 = 18.',
    watch: 'The range is a single number, not "2 to 20".',
    see: ['mean'],
  },
  {
    "id": "simple-interest",
    "term": "Simple interest",
    "strand": "n",
    "level": "F",
    "def": "Interest worked out only on the starting amount, so the same amount is paid every year.",
    "example": "&pound;600 at 3% simple interest for 4 years. 3% of &pound;600 = &pound;18 a year, so the interest is 4 &times; 18 = &pound;72.",
    "watch": "Simple interest does not earn interest on the interest. Compound interest does.",
    "flip": "Find the rate or the time from the interest paid: rate = interest &divide; (amount &times; years).",
    "see": [
      "percentage",
      "compound-interest"
    ]
  },
  {
    "id": "vat",
    "term": "VAT",
    "strand": "n",
    "level": "F",
    "def": "Value added tax: a percentage added to the price of most goods and services. The usual UK rate is 20%.",
    "example": "A bike costs &pound;250 before VAT. With 20% VAT: 250 &times; 1.2 = &pound;300.",
    "watch": "To take VAT out of a price that includes it, divide by 1.2. Taking 20% off the price does not work.",
    "flip": "Price without VAT = price with VAT &divide; 1.2.",
    "see": [
      "multiplier",
      "reverse-percentage"
    ]
  },
  {
    "id": "percentage-change",
    "term": "Percentage change",
    "strand": "n",
    "level": "F",
    "def": "How much an amount has changed, written as a percentage of the starting amount: change divided by original, times 100.",
    "example": "A price goes from &pound;80 to &pound;92. The change is &pound;12. 12 &divide; 80 &times; 100 = 15%, so it is a 15% increase.",
    "watch": "Always divide by the original amount, not the new one.",
    "flip": "To go from a percentage change to the new amount, use a multiplier.",
    "see": [
      "multiplier",
      "reverse-percentage"
    ]
  },
  {
    "id": "equivalent-ratios",
    "term": "Equivalent ratios",
    "strand": "r",
    "level": "F",
    "def": "Ratios that describe the same split with different numbers. You get one by multiplying or dividing both numbers by the same number.",
    "example": [
      "2 : 3 = 4 : 6 = 10 : 15.",
      "Divide both numbers in 12 : 18 by 6 to get the simplest form, 2 : 3."
    ],
    "watch": "Adding the same number to both parts does not work: 2 : 3 is not the same as 4 : 5.",
    "flip": "Simplifying a ratio, and scaling it up.",
    "see": [
      "ratio",
      "equivalent-fractions"
    ]
  },
  {
    "id": "unitary-method",
    "term": "Unitary method",
    "strand": "r",
    "level": "F",
    "def": "Find the value of one unit first, then multiply to get the amount you want.",
    "example": "5 tiles cost &pound;12.50, so 1 tile costs &pound;2.50 and 8 tiles cost 8 &times; &pound;2.50 = &pound;20.",
    "flip": "Dividing to find one, then multiplying to find many.",
    "see": [
      "proportion",
      "ratio"
    ]
  },
  {
    "id": "best-buy",
    "term": "Best buy",
    "strand": "r",
    "level": "F",
    "def": "The deal that costs least for the same amount. Work out the price per unit (per 100 g, per litre, per item) for each and compare.",
    "example": "500 g for &pound;1.60 is 32p per 100 g. 750 g for &pound;2.25 is 30p per 100 g, so the 750 g pack is the better buy.",
    "watch": "A bigger pack is not always cheaper per unit. Always work it out.",
    "flip": "Price per unit, and how much you get for a pound.",
    "see": [
      "unitary-method",
      "proportion"
    ]
  },
  {
    "id": "map-scale",
    "term": "Map scale",
    "strand": "r",
    "level": "F",
    "def": "A ratio that compares a length on a map, plan or model with the real length. The same unit is used on both sides of the ratio.",
    "example": "A scale of 1 : 50 000 means 1 cm on the map is 50 000 cm (500 m) in real life.",
    "watch": "Change units at the end: multiply by the scale, then change centimetres to metres or kilometres.",
    "flip": "Map length to real length, and real length to map length.",
    "see": [
      "ratio",
      "scale-factor"
    ]
  },
  {
    "id": "subject",
    "term": "Subject (of a formula)",
    "strand": "a",
    "level": "F",
    "def": "The letter on its own on one side of a formula, usually the left. Making a letter the subject means rearranging the formula so that letter is alone.",
    "example": [
      "In v = u + at, the subject is v.",
      "Make t the subject: subtract u from both sides, then divide by a, to get t = {frac:v &minus; u/a}."
    ],
    "watch": "Use the same step on both sides, and divide the whole of the other side, not only one term.",
    "flip": "Substituting puts numbers in to find the output. Making a letter the subject builds the formula that finds an input.",
    "see": [
      "formula",
      "inverse-operation",
      "substitute"
    ]
  },
  {
    "id": "elimination",
    "term": "Elimination",
    "strand": "a",
    "level": "F",
    "def": "A way to solve simultaneous equations. Add or subtract the two equations so that one letter disappears, leaving one equation with one unknown. You may need to multiply an equation first so that the numbers in front of the letter match.",
    "example": [
      "x + y = 7 and x &minus; y = 1. Add the equations: 2x = 8, so x = 4.",
      "Then 4 + y = 7, so y = 3."
    ],
    "watch": "If the letter you want to remove has the same sign in both equations, subtract. If the signs are different, add. Multiply every term of an equation, including the number on the right.",
    "flip": "Check an answer by putting it back into both original equations.",
    "see": [
      "simultaneous-equations",
      "substitute"
    ]
  },
  {
    "id": "difference-of-two-squares",
    "term": "Difference of two squares",
    "strand": "a",
    "level": "H",
    "def": "An expression with one square taken away from another, such as x&sup2; &minus; 49. It factorises into two brackets that are the same except for the sign.",
    "example": [
      "x&sup2; &minus; 49 = (x + 7)(x &minus; 7)",
      "73&sup2; &minus; 27&sup2; = (73 + 27)(73 &minus; 27) = 4600"
    ],
    "watch": "x&sup2; + 49 does not factorise this way. You need the minus sign.",
    "flip": "Expanding (x + a)(x &minus; a) gives x&sup2; &minus; a&sup2;: the two middle terms cancel.",
    "see": [
      "factorise",
      "expand",
      "square-number"
    ]
  },
  {
    "id": "root-of-equation",
    "term": "Root (solution) of an equation",
    "strand": "a",
    "level": "H",
    "def": "A value of the unknown that makes the equation true. A quadratic can have two roots. On its graph, the roots are where the curve crosses the x-axis.",
    "example": "x&sup2; &minus; x &minus; 6 = 0 has roots x = 3 and x = &minus;2.",
    "flip": "Roots 2 and 5 come from the brackets (x &minus; 2)(x &minus; 5).",
    "see": [
      "solve",
      "quadratic",
      "parabola"
    ]
  },
  {
    "id": "parabola",
    "term": "Parabola",
    "strand": "a",
    "level": "H",
    "def": "The U-shaped curve that is the graph of a quadratic. If the x&sup2; term is negative, it is an upside-down U.",
    "example": "y = x&sup2; &minus; x &minus; 6 is a parabola that crosses the x-axis at x = &minus;2 and x = 3.",
    "see": [
      "quadratic",
      "turning-point",
      "root-of-equation"
    ]
  },
  {
    "id": "quadratic-formula",
    "term": "Quadratic formula",
    "strand": "a",
    "level": "H",
    "def": "A formula that solves any equation ax&sup2; + bx + c = 0 (where a is not 0): x = (&minus;b &plusmn; &radic;(b&sup2; &minus; 4ac)) &divide; 2a.",
    "example": "x&sup2; &minus; 6x + 2 = 0 has a = 1, b = &minus;6, c = 2. So x = (6 &plusmn; &radic;28) &divide; 2 = 5.65 or 0.35 to 2 d.p.",
    "watch": "If b is negative, then &minus;b is positive. Take care with the signs.",
    "see": [
      "discriminant",
      "quadratic",
      "root-of-equation"
    ]
  },
  {
    "id": "opposite",
    "term": "Opposite (side)",
    "strand": "g",
    "level": "F",
    "def": "In a right-angled triangle, the side across from the angle you are using. It does not touch that angle.",
    "example": "If the angle is at the bottom right of a triangle with its right angle at the bottom left, the opposite side is the upright one.",
    "watch": "It changes if you pick the other angle. The hypotenuse never changes.",
    "flip": "Naming the sides from an angle, and choosing the angle from the sides.",
    "see": [
      "adjacent",
      "hypotenuse",
      "soh-cah-toa"
    ]
  },
  {
    "id": "adjacent",
    "term": "Adjacent (side)",
    "strand": "g",
    "level": "F",
    "def": "In a right-angled triangle, the side next to the angle you are using that is not the hypotenuse.",
    "example": "For a ladder leaning against a wall, the ground is the adjacent side for the angle between the ladder and the ground.",
    "watch": "Two sides touch the angle. One is the hypotenuse, so adjacent is the other one.",
    "flip": "Naming the sides from an angle, and choosing the angle from the sides.",
    "see": [
      "opposite",
      "hypotenuse",
      "soh-cah-toa"
    ]
  },
  {
    "id": "sine",
    "term": "Sine (sin)",
    "strand": "g",
    "level": "F",
    "def": "For an angle in a right-angled triangle, sine is the opposite side divided by the hypotenuse.",
    "example": [
      "If the opposite side is 3 and the hypotenuse is 5, sin x = {frac:3/5}.",
      "sin 30&deg; = 0.5."
    ],
    "watch": "Make sure your calculator is in degrees. In a right-angled triangle, sine is never more than 1.",
    "flip": "Finding a side with sin, and finding the angle with sin<sup>&minus;1</sup>.",
    "see": [
      "soh-cah-toa",
      "cosine",
      "inverse-trig"
    ]
  },
  {
    "id": "cosine",
    "term": "Cosine (cos)",
    "strand": "g",
    "level": "F",
    "def": "For an angle in a right-angled triangle, cosine is the adjacent side divided by the hypotenuse.",
    "example": [
      "If the adjacent side is 4 and the hypotenuse is 5, cos x = {frac:4/5}.",
      "cos 60&deg; = 0.5."
    ],
    "watch": "Make sure your calculator is in degrees. In a right-angled triangle, cosine is never more than 1.",
    "flip": "Finding a side with cos, and finding the angle with cos<sup>&minus;1</sup>.",
    "see": [
      "soh-cah-toa",
      "sine",
      "inverse-trig"
    ]
  },
  {
    "id": "tan-ratio",
    "term": "Tan (the trig ratio)",
    "strand": "g",
    "level": "F",
    "def": "For an angle in a right-angled triangle, tan is the opposite side divided by the adjacent side. It is not the same as a tangent line to a circle.",
    "example": [
      "If the opposite side is 3 and the adjacent side is 4, tan x = {frac:3/4}.",
      "tan 45&deg; = 1."
    ],
    "watch": "Tan can be bigger than 1. It does not use the hypotenuse.",
    "flip": "Finding a side with tan, and finding the angle with tan<sup>&minus;1</sup>.",
    "see": [
      "soh-cah-toa",
      "sine",
      "cosine",
      "inverse-trig"
    ]
  },
  {
    "id": "soh-cah-toa",
    "term": "SOH CAH TOA",
    "strand": "g",
    "level": "F",
    "def": "A memory aid for the three trig ratios: Sin = Opposite &divide; Hypotenuse, Cos = Adjacent &divide; Hypotenuse, Tan = Opposite &divide; Adjacent.",
    "example": "You know the adjacent side and want the hypotenuse. Adjacent and Hypotenuse are the A and H in CAH, so use cos.",
    "flip": "Choosing the ratio from the sides, and naming the sides from the ratio.",
    "see": [
      "sine",
      "cosine",
      "tan-ratio",
      "opposite",
      "adjacent",
      "hypotenuse"
    ]
  },
  {
    "id": "inverse-trig",
    "term": "Inverse trig functions",
    "strand": "g",
    "level": "F",
    "def": "Calculator buttons (sin<sup>&minus;1</sup>, cos<sup>&minus;1</sup>, tan<sup>&minus;1</sup>) that turn a ratio back into an angle.",
    "example": "sin x = 0.5, so x = sin<sup>&minus;1</sup>(0.5) = 30&deg;.",
    "watch": "You usually press SHIFT or 2nd first. The sin<sup>&minus;1</sup> button is not 1 &divide; sin.",
    "flip": "Angle to ratio (sin), and ratio to angle (sin<sup>&minus;1</sup>).",
    "see": [
      "sine",
      "cosine",
      "tan-ratio"
    ]
  },
  {
    "id": "angle-of-elevation",
    "term": "Angle of elevation",
    "strand": "g",
    "level": "F",
    "def": "The angle measured up from the horizontal when you look up at something.",
    "example": "You stand 30 m from a tower and look up at the top. The angle between the horizontal and your line of sight is the angle of elevation.",
    "flip": "The angle of elevation from B up to A equals the angle of depression from A down to B.",
    "see": [
      "angle-of-depression",
      "tan-ratio"
    ]
  },
  {
    "id": "angle-of-depression",
    "term": "Angle of depression",
    "strand": "g",
    "level": "F",
    "def": "The angle measured down from the horizontal when you look down at something.",
    "example": "From a cliff top you look down at a boat. The angle between the horizontal and your line of sight is the angle of depression.",
    "watch": "It is measured from the horizontal, not from the cliff or the vertical.",
    "flip": "The angle of depression from A down to B equals the angle of elevation from B up to A.",
    "see": [
      "angle-of-elevation",
      "tan-ratio"
    ]
  },
  {
    "id": "compound-interest",
    "term": "Compound interest",
    "strand": "n",
    "level": "H",
    "def": "Interest that is added to the account each year, so later interest is worked out on the interest as well.",
    "example": "&pound;1000 at 5% a year for 3 years: 1000 &times; 1.05<sup>3</sup> = &pound;1157.63 (to the nearest penny).",
    "watch": "Three years at 5% is not 15%. You multiply by 1.05 three times.",
    "flip": "To find the starting amount, divide the final amount by the multiplier raised to the power n, where n is the number of years.",
    "see": [
      "multiplier",
      "simple-interest",
      "depreciation"
    ]
  },
  {
    "id": "perpendicular-height",
    "term": "Perpendicular height",
    "strand": "g",
    "level": "F",
    "def": "The height of a shape measured at a right angle to its base. It is not the length of a slanting side.",
    "example": [
      "A triangle has a base of 10 cm, slanting sides of 13 cm and a perpendicular height of 12 cm.",
      "Its area is &frac12; &times; 10 &times; 12 = 60 cm&sup2;. The 13 cm is not used."
    ],
    "watch": "The slanting side is always longer than the perpendicular height. Use the one at a right angle to the base.",
    "see": [
      "area",
      "perpendicular",
      "parallelogram"
    ]
  },
  {
    "id": "parallelogram",
    "term": "Parallelogram",
    "strand": "g",
    "level": "F",
    "def": "A four-sided shape with two pairs of parallel sides. Opposite sides are equal in length.",
    "example": [
      "Base 9 cm and perpendicular height 4 cm: area = 9 &times; 4 = 36 cm&sup2;.",
      "If one angle is 68&deg;, the angle next to it is 180 &minus; 68 = 112&deg;, and the other two angles are 68&deg; and 112&deg;."
    ],
    "watch": "Angles next to each other add up to 180&deg;, and opposite angles are equal. A parallelogram has no lines of symmetry unless it is a rectangle or a rhombus.",
    "flip": "From area to base: divide the area by the perpendicular height. From one angle to the angle next to it: take it from 180&deg;.",
    "see": [
      "area",
      "perpendicular-height",
      "trapezium"
    ]
  },
  {
    "id": "trapezium",
    "term": "Trapezium",
    "strand": "g",
    "level": "F",
    "def": "A four-sided shape with exactly one pair of parallel sides. A shape with two pairs is a parallelogram. The plural is trapezia.",
    "example": [
      "The parallel sides are 6 cm and 10 cm, and the perpendicular height between them is 4 cm.",
      "Area = &frac12; &times; (6 + 10) &times; 4 = 32 cm&sup2;.",
      "In an isosceles trapezium ABCD with AB parallel to DC, angle DAB = 72&deg;, so angle ADC = 180 &minus; 72 = 108&deg;."
    ],
    "watch": "Add the two parallel sides, then halve. The slanting sides are not used in the area. The two angles on the same slanting side add up to 180&deg;.",
    "flip": "From the area back to the perpendicular height, and from one angle to the angle on the same slanting side.",
    "see": [
      "area",
      "perpendicular-height",
      "parallelogram"
    ]
  },
  {
    "id": "compound-shape",
    "term": "Compound shape",
    "strand": "g",
    "level": "F",
    "def": "A shape made by joining simpler shapes, such as rectangles, triangles and semicircles.",
    "example": [
      "An L-shape split into two rectangles: add their areas.",
      "Or draw a big rectangle round the shape, and subtract the area of the missing corner."
    ],
    "see": [
      "area",
      "perimeter"
    ]
  },
  {
    "id": "volume",
    "term": "Volume",
    "strand": "g",
    "level": "F",
    "def": "The amount of space inside a solid. It is measured in cubic units such as cm&sup3; and m&sup3;.",
    "example": [
      "A cuboid 6 cm by 4 cm by 3 cm has volume 6 &times; 4 &times; 3 = 72 cm&sup3;."
    ],
    "watch": "1 m&sup3; = 1 000 000 cm&sup3; and 1000 cm&sup3; = 1 litre.",
    "flip": "From volume to a missing length: divide the volume by the other measurements.",
    "see": [
      "cuboid",
      "prism",
      "area"
    ]
  },
  {
    "id": "cuboid",
    "term": "Cuboid",
    "strand": "g",
    "level": "F",
    "def": "A solid with six rectangular faces, like a brick or a shoebox.",
    "example": [
      "A cuboid 8 cm by 5 cm by 3 cm: volume 8 &times; 5 &times; 3 = 120 cm&sup3;."
    ],
    "see": [
      "volume",
      "surface-area",
      "prism"
    ]
  },
  {
    "id": "prism",
    "term": "Prism",
    "strand": "g",
    "level": "F",
    "def": "A solid with the same cross-section all the way along its length.",
    "example": [
      "Volume of a prism = area of cross-section &times; length.",
      "A triangular prism with a cross-section that is a triangle of area 10 cm&sup2;, and a length of 8 cm, has volume 80 cm&sup3;."
    ],
    "see": [
      "cross-section",
      "volume",
      "cuboid"
    ]
  },
  {
    "id": "cross-section",
    "term": "Cross-section",
    "strand": "g",
    "level": "F",
    "def": "The flat shape you see when you slice straight through a solid. In a prism it is the same all the way along.",
    "example": [
      "Cut a pipe straight across and the cross-section is a ring.",
      "Cut a triangular tent straight across and the cross-section is a triangle."
    ],
    "see": [
      "prism",
      "volume",
      "area"
    ]
  },
  {
    "id": "surface-area",
    "term": "Surface area",
    "strand": "g",
    "level": "F",
    "def": "The total area of all the faces of a solid.",
    "example": [
      "A cuboid 5 cm by 4 cm by 2 cm has three pairs of matching faces, with areas 20 cm&sup2;, 10 cm&sup2; and 8 cm&sup2;.",
      "Surface area = 2 &times; (20 + 10 + 8) = 76 cm&sup2;."
    ],
    "watch": "Surface area is measured in square units, even though the solid is 3D.",
    "see": [
      "area",
      "cuboid",
      "volume"
    ]
  },
  {
    "id": "circle",
    "term": "Circle",
    "strand": "g",
    "level": "F",
    "def": "A round shape where every point on the edge is the same distance from the centre.",
    "example": [
      "A coin, a wheel and the top of a tin are circles.",
      "A circle with radius 3 cm has diameter 6 cm."
    ],
    "see": [
      "radius",
      "diameter",
      "circumference"
    ]
  },
  {
    "id": "circumference",
    "term": "Circumference",
    "strand": "g",
    "level": "F",
    "def": "The line all the way round the edge of a circle. The length of this line is the perimeter of the circle.",
    "example": [
      "C = &pi; &times; d, or C = 2 &times; &pi; &times; r, where d is the diameter and r is the radius.",
      "A circle with diameter 10 cm has circumference &pi; &times; 10 = 31.4 cm (to 1 d.p.)."
    ],
    "watch": "The circumference is a bit more than 3 times the diameter. Do not confuse it with the area, which uses r&sup2;.",
    "flip": "From circumference to diameter: divide by &pi;.",
    "see": [
      "pi",
      "diameter",
      "perimeter",
      "arc"
    ]
  },
  {
    "id": "pi",
    "term": "Pi (&pi;)",
    "strand": "g",
    "level": "F",
    "def": "The number you get when you divide the circumference of any circle by its diameter. It is about 3.14159, and its decimal digits never end or repeat.",
    "example": [
      "Circumference = &pi; &times; diameter. Area = &pi; &times; radius&sup2;.",
      "Use the &pi; button on your calculator. Only use 3.14 if the question says so."
    ],
    "watch": "Do not round &pi; early. Keep the full value on the calculator and round the final answer.",
    "see": [
      "circumference",
      "irrational",
      "circle"
    ]
  },
  {
    "id": "arc",
    "term": "Arc",
    "strand": "g",
    "level": "F",
    "def": "Part of the circumference of a circle: a curved piece of the edge.",
    "example": [
      "A sector with angle 90&deg; and radius 8 cm has an arc length of &frac14; &times; 2&pi; &times; 8 = 12.6 cm (to 1 d.p.)."
    ],
    "see": [
      "circumference",
      "sector",
      "chord"
    ]
  },
  {
    "id": "semicircle",
    "term": "Semicircle",
    "strand": "g",
    "level": "F",
    "def": "Half of a circle, cut along a diameter.",
    "example": [
      "A semicircle with diameter 8 cm has radius 4 cm, so its area is &frac12; &times; &pi; &times; 4&sup2; = 25.1 cm&sup2;.",
      "Its perimeter is the curved edge plus the straight 8 cm."
    ],
    "watch": "The perimeter of a semicircle includes the straight edge, not only the curve.",
    "see": [
      "circle",
      "diameter",
      "arc"
    ]
  },
  {
    "id": "sector",
    "term": "Sector",
    "strand": "g",
    "level": "F",
    "def": "A slice of a circle between two radii and the arc that joins their ends.",
    "example": [
      "A sector with angle 72&deg; and radius 5 cm is {frac:72/360} = {frac:1/5} of the circle.",
      "Its area is &frac15; &times; &pi; &times; 5&sup2; = 15.7 cm&sup2; (to 1 d.p.)."
    ],
    "watch": "Find the fraction of the circle first: angle &divide; 360&deg;.",
    "see": [
      "arc",
      "radius",
      "circle"
    ]
  },
  {
    "id": "cylinder",
    "term": "Cylinder",
    "strand": "g",
    "level": "F",
    "def": "A solid with two equal circular ends and a curved side, like a tin of beans. It is a prism with a circle for its cross-section.",
    "example": [
      "Volume = &pi; &times; r&sup2; &times; h, where r is the radius and h is the height.",
      "Radius 4 cm and height 10 cm: volume = &pi; &times; 16 &times; 10 = 502.7 cm&sup3; (to 1 d.p.)."
    ],
    "see": [
      "circle",
      "prism",
      "volume"
    ]
  },
  {
    "id": "outcome",
    "term": "Outcome",
    "strand": "p",
    "level": "F",
    "def": "One possible result of an experiment or event, such as getting heads when you toss a coin.",
    "example": "Rolling a dice has 6 outcomes: 1, 2, 3, 4, 5 and 6. Tossing two coins has 4 outcomes: HH, HT, TH and TT.",
    "watch": "HT and TH are different outcomes. List them both.",
    "flip": "If you know how many outcomes there are and how many are favourable, you can work out the probability.",
    "see": [
      "probability",
      "equally-likely"
    ]
  },
  {
    "id": "equally-likely",
    "term": "Equally likely",
    "strand": "p",
    "level": "F",
    "def": "Outcomes that each have the same chance of happening, such as the faces of a fair dice.",
    "example": "A fair spinner with 8 equal sectors: each sector has probability {frac:1/8}.",
    "watch": "Having three colours on a spinner does not make the probability of each colour {frac:1/3}. That only works if the sectors are the same size.",
    "flip": "If outcomes are not equally likely, use relative frequency from an experiment instead.",
    "see": [
      "probability",
      "relative-frequency"
    ]
  },
  {
    "id": "sample-space",
    "term": "Sample space",
    "strand": "p",
    "level": "F",
    "def": "The list or table of every possible outcome. A sample-space diagram is a table that shows them all, so none are missed.",
    "example": "For two dice, the sample space has 36 pairs of scores, from (1, 1) to (6, 6).",
    "flip": "Count the pairs you want in the table and divide by the total number of pairs to get a probability.",
    "see": [
      "outcome",
      "probability"
    ]
  },
  {
    "id": "relative-frequency",
    "term": "Relative frequency",
    "strand": "p",
    "level": "F",
    "def": "An estimate of a probability from an experiment: the number of times something happened divided by the number of trials.",
    "example": "A dropped drawing pin lands point up 18 times in 50 drops. Relative frequency = 18 &divide; 50 = 0.36.",
    "watch": "More trials give a better estimate. A few trials can be very misleading.",
    "flip": "If you know the probability, expected number = probability &times; number of trials.",
    "see": [
      "probability",
      "expected-number"
    ]
  },
  {
    "id": "expected-number",
    "term": "Expected number",
    "strand": "p",
    "level": "F",
    "def": "How many times you would expect something to happen on average: probability times the number of trials.",
    "example": "P(6) = {frac:1/6}. In 120 rolls of a fair dice you expect {frac:1/6} &times; 120 = 20 sixes.",
    "watch": "It is an average, not a promise. You will not get exactly 20 sixes every time.",
    "flip": "Number of trials = expected number &divide; probability.",
    "see": [
      "probability",
      "relative-frequency"
    ]
  },
  {
    "id": "mutually-exclusive",
    "term": "Mutually exclusive",
    "strand": "p",
    "level": "F",
    "def": "Outcomes that cannot happen at the same time. For mutually exclusive outcomes, P(A or B) = P(A) + P(B).",
    "example": "On one roll of a dice, a 2 and a 5 are mutually exclusive, so P(2 or 5) = {frac:1/6} + {frac:1/6} = {frac:1/3}.",
    "watch": "On one roll of a dice, &ldquo;even&rdquo; and &ldquo;bigger than 3&rdquo; can both be true (4 and 6), so adding their probabilities would count 4 and 6 twice.",
    "flip": "If P(A or B) is not P(A) + P(B), the outcomes overlap.",
    "see": [
      "probability",
      "independent-events"
    ]
  },
  {
    "id": "independent-events",
    "term": "Independent events",
    "strand": "p",
    "level": "F",
    "def": "Events where one does not change the chance of the other. For independent events, P(A and B) = P(A) &times; P(B).",
    "example": "Toss a coin and roll a dice: P(heads and 6) = {frac:1/2} &times; {frac:1/6} = {frac:1/12}.",
    "watch": "Picking without replacement gives events that are not independent: the first pick changes what is left.",
    "flip": "If P(A and B) is not P(A) &times; P(B), the events affect each other.",
    "see": [
      "probability",
      "tree-diagram",
      "without-replacement"
    ]
  },
  {
    "id": "venn-diagram",
    "term": "Venn diagram",
    "strand": "p",
    "level": "F",
    "def": "A diagram of overlapping circles in a box. Each circle is a set, the overlap holds what is in both sets, and the space outside the circles holds what is in neither.",
    "example": "In a class of 30 students, 18 like football, 12 like rugby and 5 like both. So 13 like football only, 5 like both, 7 like rugby only and 5 like neither.",
    "watch": "Fill in the overlap first. Items in both sets must not be counted twice.",
    "flip": "From the numbers in each region you can read off probabilities, such as P(neither) = {frac:5/30}.",
    "see": [
      "probability",
      "tree-diagram"
    ]
  },
  {
    "id": "average",
    "term": "Average",
    "strand": "s",
    "level": "F",
    "def": "One number that stands for a whole set of data. The mean, median and mode are the three averages.",
    "example": "Data: 2, 3, 3, 7. Mean 3.75, median 3, mode 3. Each is a different kind of average.",
    "watch": "In maths there are three averages. In everyday speech &ldquo;average&rdquo; usually means the mean.",
    "flip": "From an average and how many values there are, you can work backwards to a missing value.",
    "see": [
      "mean",
      "median",
      "mode",
      "range"
    ]
  },
  {
    "id": "frequency-table",
    "term": "Frequency table",
    "strand": "s",
    "level": "F",
    "def": "A table that counts how many times each value occurs. The frequency (f) is the count.",
    "example": "Goals scored in a match: 0, 1 and 2, with frequencies 4, 5 and 6. The mean number of goals is (0 &times; 4 + 1 &times; 5 + 2 &times; 6) &divide; 15 = 17 &divide; 15.",
    "watch": "The mode is the value with the biggest frequency, not the frequency itself.",
    "flip": "Mean = sum of (frequency &times; value) &divide; sum of frequencies.",
    "see": [
      "mean",
      "mode",
      "median"
    ]
  },
  {
    "id": "outlier",
    "term": "Outlier",
    "strand": "s",
    "level": "F",
    "def": "A value that is far away from the rest of the data. It can drag the mean a long way.",
    "example": "Pay in pounds: 24 000, 25 000, 26 000, 27 000, 98 000. The 98 000 is an outlier.",
    "watch": "The median is hardly changed by an outlier, but the mean and the range are.",
    "flip": "To describe typical data with an outlier, use the median instead of the mean.",
    "see": [
      "mean",
      "median"
    ]
  },
  {
    "id": "pie-chart",
    "term": "Pie chart",
    "strand": "s",
    "level": "F",
    "def": "A circle cut into sectors, where the angle of each sector shows its share of the whole. The angles add up to 360 degrees.",
    "example": "40 children, 15 chose cats. One child is shown by 360 &divide; 40 = 9 degrees, so cats get 15 &times; 9 = 135 degrees.",
    "watch": "A pie chart with no total cannot be used to compare numbers between two charts.",
    "flip": "To read a pie chart backwards, divide an angle by the degrees for one item.",
    "see": [
      "percentage"
    ]
  },
  {
    "id": "scatter-graph",
    "term": "Scatter graph",
    "strand": "s",
    "level": "F",
    "def": "A graph of points, each showing two measurements for one person or thing, used to see whether the two are linked.",
    "example": "Plot hours of revision against test score for each student.",
    "watch": "A link on a scatter graph does not prove that one thing causes the other.",
    "flip": "Draw a line of best fit, then use it to estimate one value from the other.",
    "see": [
      "correlation",
      "line-of-best-fit"
    ]
  },
  {
    "id": "correlation",
    "term": "Correlation",
    "strand": "s",
    "level": "F",
    "def": "The link between two sets of data on a scatter graph. Positive correlation: both go up together. Negative correlation: one goes up as the other goes down. No correlation: no pattern.",
    "example": "Age of a car and its value show negative correlation: older cars are worth less.",
    "watch": "Correlation shows a link, not a cause.",
    "see": [
      "scatter-graph",
      "line-of-best-fit"
    ]
  },
  {
    "id": "line-of-best-fit",
    "term": "Line of best fit",
    "strand": "s",
    "level": "F",
    "def": "A straight line drawn through the middle of the points on a scatter graph, with about as many points above it as below.",
    "example": "Draw it with a ruler. To estimate a y-value, go up from the x-value to the line, then across to the y-axis.",
    "watch": "The line does not have to go through the origin. Estimates far outside the data (extrapolation) are unreliable.",
    "flip": "You can read a y-value from an x-value, or an x-value from a y-value.",
    "see": [
      "scatter-graph",
      "correlation"
    ]
  },
  {
    "id": "class-midpoint",
    "term": "Class midpoint",
    "strand": "s",
    "level": "F",
    "def": "The value halfway between the two ends of a class in a grouped table. It is used as the value for everything in that class when estimating the mean.",
    "example": "The class 10 &lt; t &le; 20 has midpoint (10 + 20) &divide; 2 = 15.",
    "watch": "Using midpoints gives only an estimate of the mean, not the exact mean.",
    "flip": "Estimated mean = sum of (frequency &times; midpoint) &divide; sum of frequencies.",
    "see": [
      "mean",
      "modal-class"
    ]
  },
  {
    "id": "modal-class",
    "term": "Modal class",
    "strand": "s",
    "level": "F",
    "def": "In a grouped table, the class with the biggest frequency.",
    "example": "If the class 10 &lt; t &le; 20 has the biggest frequency, it is the modal class.",
    "watch": "Give the class, not the frequency.",
    "see": [
      "mode",
      "class-midpoint"
    ]
  },
  {
    "id": "term-to-term-rule",
    "term": "Term-to-term rule",
    "strand": "a",
    "level": "F",
    "def": "A rule that tells you how to get from one term of a sequence to the next.",
    "example": "3, 7, 11, 15 &hellip; has the term-to-term rule \"add 4\".",
    "watch": "It is slow for a term far along the sequence. The nth term jumps straight there.",
    "flip": "From the terms to the rule: find the gap between neighbouring terms.",
    "see": [
      "sequence",
      "nth-term",
      "common-difference"
    ]
  },
  {
    "id": "position-to-term-rule",
    "term": "Position-to-term rule",
    "strand": "a",
    "level": "F",
    "def": "Another name for the nth term: a formula that gives a term of a sequence from its position n.",
    "example": "For 5, 8, 11, 14 &hellip; the position-to-term rule is 3n + 2. Put n = 10 to get the 10th term, 32.",
    "flip": "From the rule to a term: put in n. From the terms to the rule: use the common difference.",
    "see": [
      "nth-term",
      "term-to-term-rule"
    ]
  },
  {
    "id": "common-difference",
    "term": "Common difference",
    "strand": "a",
    "level": "F",
    "def": "The amount a linear sequence goes up or down by each time. It is also the number in front of n in the nth term.",
    "example": "20, 17, 14, 11 &hellip; has common difference &minus;3.",
    "watch": "If the terms go down, the common difference is negative.",
    "flip": "Given the common difference and the first term, write the sequence or its nth term.",
    "see": [
      "linear-sequence",
      "term-to-term-rule",
      "nth-term"
    ]
  },
  {
    "id": "linear-sequence",
    "term": "Linear sequence",
    "strand": "a",
    "level": "F",
    "def": "A sequence that goes up or down by the same amount each time. Its nth term has the form an + b.",
    "example": "4, 7, 10, 13 &hellip; goes up by 3, and its nth term is 3n + 1.",
    "watch": "If the gaps themselves change, it is not linear. Check the gaps first.",
    "flip": "Find the nth term from the terms: the common difference is a, then use the first term to find b.",
    "see": [
      "common-difference",
      "nth-term",
      "quadratic-sequence"
    ]
  },
  {
    "id": "geometric-sequence",
    "term": "Geometric sequence",
    "strand": "a",
    "level": "F",
    "def": "A sequence where each term is the one before multiplied by the same number.",
    "example": "2, 6, 18, 54 &hellip; multiplies by 3 each time. 80, 40, 20, 10 &hellip; multiplies by {frac:1/2} each time.",
    "watch": "The gaps are not equal. Divide neighbouring terms to find the multiplier.",
    "flip": "Going back along the sequence means dividing by the multiplier.",
    "see": [
      "sequence",
      "fibonacci-sequence",
      "multiplier"
    ]
  },
  {
    "id": "fibonacci-sequence",
    "term": "Fibonacci-type sequence",
    "strand": "a",
    "level": "F",
    "def": "A sequence where each term is the sum of the two terms before it.",
    "example": "1, 1, 2, 3, 5, 8, 13 &hellip; Another one starts 4, 5: 4, 5, 9, 14, 23 &hellip;",
    "watch": "You need to be told the first two terms.",
    "flip": "Going backwards, subtract: each term is the next one minus the one before.",
    "see": [
      "sequence",
      "geometric-sequence"
    ]
  },
  {
    "id": "coordinates",
    "term": "Coordinates",
    "strand": "a",
    "level": "F",
    "def": "A pair of numbers (x, y) that says where a point is on a grid: x is how far along, y is how far up.",
    "example": "The point (3, 2) is 3 along and 2 up. The point (&minus;4, 3) is 4 to the left and 3 up.",
    "watch": "The x-coordinate always comes first. Going left or down from the origin gives negative values.",
    "flip": "From a point on the grid to its coordinates, and from coordinates to a point.",
    "see": [
      "axis",
      "origin",
      "quadrant"
    ]
  },
  {
    "id": "axis",
    "term": "Axis (axes)",
    "strand": "a",
    "level": "F",
    "def": "One of the two number lines on a graph. The x-axis goes across and the y-axis goes up.",
    "example": "On a cost graph, hours might go along the x-axis and pounds up the y-axis.",
    "watch": "Axes is the plural of axis.",
    "see": [
      "origin",
      "coordinates"
    ]
  },
  {
    "id": "origin",
    "term": "Origin",
    "strand": "a",
    "level": "F",
    "def": "The point (0, 0) where the x-axis and the y-axis cross.",
    "example": "The point (0, 5) is 5 units above the origin.",
    "see": [
      "axis",
      "coordinates"
    ]
  },
  {
    "id": "quadrant",
    "term": "Quadrant",
    "strand": "a",
    "level": "F",
    "def": "One of the four regions the axes cut a grid into, numbered 1 to 4 anticlockwise from the top right.",
    "example": "(&minus;3, 6) is in quadrant 2 (top left), because x is negative and y is positive.",
    "watch": "The numbering goes anticlockwise, not left to right.",
    "see": [
      "coordinates",
      "axis"
    ]
  },
  {
    "id": "midpoint",
    "term": "Midpoint",
    "strand": "a",
    "level": "F",
    "def": "The point exactly halfway along a line segment. Add the x-coordinates and halve, and do the same for y.",
    "example": "The midpoint of (2, 4) and (8, 10) is ((2 + 8) &divide; 2, (4 + 10) &divide; 2) = (5, 7).",
    "watch": "Halve the totals of the coordinates. Do not give the gap between the points.",
    "flip": "Given the midpoint and one end, go the same step again to find the other end.",
    "see": [
      "coordinates",
      "gradient"
    ]
  },
  {
    "id": "gradient",
    "term": "Gradient",
    "strand": "a",
    "level": "F",
    "def": "How steep a line is: rise divided by run. A line that goes up to the right has a positive gradient, and one that goes down has a negative gradient.",
    "example": "A line through (1, 2) and (4, 11) rises 9 over a run of 3, so its gradient is 9 &divide; 3 = 3.",
    "watch": "It is rise &divide; run, not run &divide; rise. Check the sign against the picture.",
    "flip": "Given the gradient and a point, you can draw or write the line.",
    "see": [
      "y-intercept",
      "parallel",
      "perpendicular"
    ]
  },
  {
    "id": "y-intercept",
    "term": "y-intercept",
    "strand": "a",
    "level": "F",
    "def": "The value of y where a line crosses the y-axis (where x = 0). In y = mx + c it is c.",
    "example": "The line y = 3x &minus; 2 crosses the y-axis at (0, &minus;2), so its y-intercept is &minus;2.",
    "watch": "It is where the line meets the y-axis, not the x-axis.",
    "flip": "To find where a line crosses the x-axis, put y = 0 instead.",
    "see": [
      "gradient",
      "coordinates"
    ]
  },
  {
    "id": "base",
    "term": "Base (of a power)",
    "strand": "n",
    "level": "F",
    "def": "The number that is multiplied by itself in a power. In 5 to the power 3, the base is 5 and the index is 3.",
    "example": "5<sup>3</sup> = 5 &times; 5 &times; 5 = 125. The base is 5.",
    "watch": "The laws of indices only combine powers that have the same base.",
    "see": [
      "power",
      "indices-laws"
    ]
  },
  {
    "id": "standard-form",
    "term": "Standard form",
    "strand": "n",
    "level": "F",
    "def": "A way to write very big or very small numbers as a number from 1 up to (but not including) 10, times a power of 10.",
    "example": [
      "4 500 000 = 4.5 &times; 10<sup>6</sup>",
      "0.00072 = 7.2 &times; 10<sup>&minus;4</sup>"
    ],
    "watch": "45 &times; 10<sup>3</sup> is not in standard form, because 45 is not less than 10.",
    "flip": "Move the decimal point the other way to change standard form back into an ordinary number.",
    "see": [
      "power",
      "indices-laws",
      "place-value"
    ]
  },
  {
    "id": "metric-prefix",
    "term": "Metric prefix",
    "strand": "n",
    "level": "F",
    "def": "A short word or letter in front of a unit that stands for a power of 10, such as kilo (k), mega (M) and milli (m).",
    "example": [
      "kilo (k) = 10<sup>3</sup>, so 1 kW = 1000 W",
      "milli (m) = 10<sup>&minus;3</sup>, so 1 mA = 0.001 A"
    ],
    "flip": "To change to a bigger unit, divide by the power of 10. To change to a smaller unit, multiply by it.",
    "see": [
      "standard-form",
      "power"
    ]
  },
  {
    "id": "inequality",
    "term": "Inequality",
    "strand": "a",
    "level": "F",
    "def": "A statement that one amount is bigger or smaller than another, using &lt;, &gt;, &le; or &ge;, instead of saying they are equal.",
    "example": [
      "x &gt; 2 means x is any number bigger than 2.",
      "x &le; 5 means x is 5 or smaller. A lift that carries at most 800 kg has a load of w kilograms, where w &le; 800."
    ],
    "watch": "The line under &le; and &ge; means &ldquo;or equal to&rdquo;, so the number itself is allowed. Dividing both sides by a negative number turns the inequality sign round.",
    "flip": "From the answer back to the inequality: put the boundary value in and check numbers either side.",
    "see": [
      "number-line",
      "double-inequality",
      "solve",
      "integer"
    ]
  },
  {
    "id": "double-inequality",
    "term": "Double inequality",
    "strand": "a",
    "level": "F",
    "def": "An inequality with two signs, saying a value is between two numbers.",
    "example": [
      "&minus;2 &lt; x &le; 3 means x is bigger than &minus;2 and at most 3.",
      "A pipe cut to 600 mm, with an error of up to 2 mm either way, has a length of x millimetres with 598 &le; x &le; 602."
    ],
    "watch": "Do the same step to all three parts when you solve one.",
    "see": [
      "inequality",
      "number-line"
    ]
  },
  {
    "id": "quadratic-inequality",
    "term": "Quadratic inequality",
    "strand": "a",
    "level": "H",
    "def": "An inequality that contains an x&sup2; term, solved by sketching the graph of the quadratic and reading where it is above or below the x-axis.",
    "example": [
      "x&sup2; &minus; x &minus; 6 &lt; 0 gives &minus;2 &lt; x &lt; 3.",
      "x&sup2; &minus; x &minus; 6 &gt; 0 gives x &lt; &minus;2 or x &gt; 3."
    ],
    "watch": "For a U-shaped curve, &ldquo;below the axis&rdquo; is between the critical values and &ldquo;above the axis&rdquo; is outside them. Do not divide both sides by x.",
    "see": [
      "quadratic",
      "inequality",
      "factorise"
    ]
  },
  {
    "id": "set-notation",
    "term": "Set notation",
    "strand": "a",
    "level": "H",
    "def": "A way of writing the answer to an inequality inside curly brackets, as a rule for x. The colon means &ldquo;such that&rdquo;. The sign &cup; means &ldquo;or&rdquo; and &cap; means &ldquo;and&rdquo;.",
    "example": [
      "{x : x &gt; 3} is the set of all x such that x is greater than 3.",
      "{x : x &lt; &minus;2} &cup; {x : x &gt; 3} is x &lt; &minus;2 or x &gt; 3, and {x : x is an integer, 1 &lt; x &le; 4} is the list 2, 3, 4."
    ],
    "watch": "The sign still decides whether the end number is in the set: &lt; leaves it out, &le; keeps it. &cap; keeps only the numbers in both sets, and &cup; keeps the numbers in either.",
    "flip": "From the set back to the inequality: read the rule after the colon.",
    "see": [
      "inequality",
      "integer",
      "solution-region"
    ]
  },
  {
    "id": "solution-region",
    "term": "Solution region",
    "strand": "a",
    "level": "H",
    "def": "The part of a graph where every point makes an inequality (or several inequalities at once) true. It is usually shaded.",
    "example": [
      "For y &gt; x + 1 the solution region is the whole side of the line above it.",
      "For x &ge; 1, y &ge; 1 and x + y &le; 4 the solution region is a triangle, and its edges count because the lines are solid."
    ],
    "watch": "Test one point that is not on the line to find the right side. Where there are several inequalities, the region must satisfy all of them at the same time.",
    "flip": "From the shaded region back to the inequalities: one inequality for each boundary line.",
    "see": [
      "boundary-line",
      "inequality",
      "set-notation"
    ]
  },
  {
    "id": "boundary-line",
    "term": "Boundary line",
    "strand": "a",
    "level": "H",
    "def": "The straight line where the two sides of an inequality meet on a graph. It is drawn solid if points on it are allowed (&le; or &ge;) and dashed if they are not (&lt; or &gt;).",
    "example": [
      "The boundary line of y &gt; x + 1 is y = x + 1, drawn dashed.",
      "The boundary line of x &le; 3 is the vertical line x = 3, drawn solid."
    ],
    "watch": "Solid and dashed match the closed and open circles on a number line. A solid line has a line under the sign.",
    "see": [
      "solution-region",
      "inequality",
      "number-line"
    ]
  },
  {
    "id": "lower-bound",
    "term": "Lower bound",
    "strand": "n",
    "level": "H",
    "def": "The smallest value a rounded or measured number could really be. For a rounded number it is the number minus half the rounding unit.",
    "example": [
      "A plank of length 2.4 m, to 1 decimal place, has lower bound 2.4 &minus; 0.05 = 2.35 m.",
      "7 to the nearest whole number has lower bound 6.5."
    ],
    "watch": "Use half the rounding unit, not the whole unit.",
    "flip": "The rounded number is halfway between the lower and upper bounds.",
    "see": [
      "upper-bound",
      "error-interval",
      "round"
    ]
  },
  {
    "id": "upper-bound",
    "term": "Upper bound",
    "strand": "n",
    "level": "H",
    "def": "The limit at the top of the possible values of a rounded or measured number. For a rounded number it is the number plus half the rounding unit.",
    "example": [
      "A plank of length 2.4 m, to 1 decimal place, has upper bound 2.4 + 0.05 = 2.45 m.",
      "7 to the nearest whole number has upper bound 7.5."
    ],
    "watch": "Values just below the upper bound still round to the number, but the upper bound itself would round up, so an error interval uses &lt; at this end.",
    "see": [
      "lower-bound",
      "error-interval",
      "round"
    ]
  },
  {
    "id": "error-interval",
    "term": "Error interval",
    "strand": "n",
    "level": "H",
    "def": "All the values a rounded number could really be, written as an inequality: lower bound &le; x &lt; upper bound.",
    "example": [
      "7 to the nearest whole number: 6.5 &le; x &lt; 7.5.",
      "2.4 to 1 decimal place: 2.35 &le; x &lt; 2.45."
    ],
    "watch": "The lower bound is included (&le;) and the upper bound is not (&lt;).",
    "flip": "The number that was rounded is the middle of the interval.",
    "see": [
      "lower-bound",
      "upper-bound",
      "inequality",
      "truncation"
    ]
  },
  {
    "id": "truncation",
    "term": "Truncation",
    "strand": "n",
    "level": "H",
    "def": "Cutting off the digits after a chosen place without rounding.",
    "example": [
      "7.38 truncated to 1 decimal place is 7.3 (rounding would give 7.4).",
      "If a number is 4.6 after truncation to 1 d.p., then 4.6 &le; x &lt; 4.7."
    ],
    "watch": "The original number is at least the truncated value and less than one rounding unit above it, so the error interval is not half a unit each way.",
    "see": [
      "error-interval",
      "round",
      "decimal-place"
    ]
  },
  {
    "id": "tolerance",
    "term": "Tolerance",
    "strand": "n",
    "level": "F",
    "def": "How far a measurement is allowed to be from its target. A tolerance of 2 mm on a 600 mm length means 598 mm to 602 mm.",
    "example": [
      "A pipe cut to 2.50 m with a tolerance of 5 mm either way is between 2495 mm and 2505 mm."
    ],
    "see": [
      "error-interval",
      "lower-bound",
      "upper-bound"
    ]
  },
  {
    "id": "direct-proportion",
    "term": "Direct proportion",
    "strand": "r",
    "level": "F",
    "def": "Two quantities are in direct proportion when one is always the same multiple of the other. When one doubles, so does the other. The rule is y = kx, and the graph is a straight line through the origin.",
    "example": [
      "Cable costs &pound;3 per metre, so cost = 3 &times; length.",
      "2 m costs &pound;6, 4 m costs &pound;12, and 0 m costs &pound;0."
    ],
    "watch": "A straight line is not enough: it must pass through (0, 0). A taxi fare with a start charge is not in direct proportion.",
    "flip": "From the rule and one value to a missing value, and from two values back to the rule.",
    "see": [
      "proportion",
      "constant-of-proportionality",
      "inverse-proportion",
      "unitary-method"
    ]
  },
  {
    "id": "inverse-proportion",
    "term": "Inverse proportion",
    "strand": "r",
    "level": "F",
    "def": "Two quantities are in inverse proportion when one is halved as the other is doubled. Their product is always the same. The rule is y = k &divide; x, and the graph is a curve that falls and never touches the axes.",
    "example": [
      "6 workers take 8 days, so 12 workers take 4 days.",
      "With x workers and y days, x &times; y = 48 every time, so y = 48 &divide; x."
    ],
    "watch": "More workers means fewer days. Do not multiply when you should divide.",
    "flip": "From the rule to a missing value, and from two values back to k.",
    "see": [
      "proportion",
      "constant-of-proportionality",
      "direct-proportion"
    ]
  },
  {
    "id": "constant-of-proportionality",
    "term": "Constant of proportionality",
    "strand": "r",
    "level": "F",
    "def": "The fixed number, usually called k, that links two quantities that are in proportion. In direct proportion k = y &divide; x. In inverse proportion k = x &times; y.",
    "example": [
      "If 5 m of cable cost &pound;12, then k = 12 &divide; 5 = 2.4, the cost of one metre.",
      "If 6 workers take 8 days, then k = 6 &times; 8 = 48 worker-days."
    ],
    "flip": "Finding k from one pair of values, and using k to find any other pair.",
    "see": [
      "direct-proportion",
      "inverse-proportion",
      "gradient"
    ]
  },
  {
    "id": "compound-measure",
    "term": "Compound measure",
    "strand": "r",
    "level": "F",
    "def": "A measure made by combining two other measures, written with &ldquo;per&rdquo; or a division. Speed, density and pressure are compound measures.",
    "example": [
      "Speed is distance &divide; time, in km/h.",
      "Density is mass &divide; volume, in g/cm<sup>3</sup>."
    ],
    "watch": "Change the units so they match before you calculate, for example minutes into hours.",
    "flip": "Finding the rate from two measures, and using the rate to find one of them.",
    "see": [
      "speed",
      "density",
      "pressure",
      "ratio"
    ]
  },
  {
    "id": "speed",
    "term": "Speed",
    "strand": "r",
    "level": "F",
    "def": "How far something travels in each unit of time. Speed = distance &divide; time. Mathematicians treat speed and velocity as different things: speed says only how fast, while velocity is speed in a particular direction. A car doing 60 km/h has a speed of 60 km/h; doing 60 km/h north, it has a velocity of 60 km/h north.",
    "example": [
      "150 km in 2.5 hours is 150 &divide; 2.5 = 60 km/h.",
      "Rearranged: distance = speed &times; time, and time = distance &divide; speed."
    ],
    "watch": "For km/h the time must be in hours. 1 hour 30 minutes is 1.5 hours, not 1.3.",
    "flip": "From distance and time to speed, and from speed and time to distance.",
    "see": [
      "average-speed",
      "distance-time-graph",
      "compound-measure",
      "formula"
    ]
  },
  {
    "id": "average-speed",
    "term": "Average speed",
    "strand": "r",
    "level": "F",
    "def": "The total distance of a journey divided by the total time taken, including any stops.",
    "example": [
      "30 miles at 30 mph then 30 miles at 60 mph: total 60 miles in 1.5 hours, so the average speed is 40 mph."
    ],
    "watch": "It is not the mean of the speeds, unless the same time is spent at each one.",
    "flip": "From the parts of a journey to the average, and from the average to a missing part.",
    "see": [
      "speed",
      "distance-time-graph"
    ]
  },
  {
    "id": "distance-time-graph",
    "term": "Distance-time graph",
    "strand": "r",
    "level": "F",
    "def": "A graph with time on the horizontal axis and distance on the vertical axis. The gradient of a line is the speed, a flat line means the object has stopped, and a line going down means it is coming back.",
    "example": [
      "A line from (0, 0) to (1, 30) shows a speed of 30 km/h.",
      "A flat line from 1 h to 1.5 h shows a 30-minute stop."
    ],
    "watch": "The graph shows distance from the start, not the total distance travelled.",
    "flip": "Reading a speed from the graph, and drawing a graph from a journey.",
    "see": [
      "speed",
      "gradient"
    ]
  },
  {
    "id": "density",
    "term": "Density",
    "strand": "r",
    "level": "F",
    "def": "How much mass there is in each unit of volume. Density = mass &divide; volume.",
    "example": [
      "540 g in 200 cm<sup>3</sup> is a density of 2.7 g/cm<sup>3</sup>.",
      "Water has a density of 1 g/cm<sup>3</sup>, so things that are less dense than water float in it."
    ],
    "watch": "Keep the units matching: g with cm<sup>3</sup>, or kg with m<sup>3</sup>. 1 g/cm<sup>3</sup> = 1000 kg/m<sup>3</sup>.",
    "flip": "From mass and volume to density, and from density and volume to mass.",
    "see": [
      "compound-measure",
      "pressure",
      "formula"
    ]
  },
  {
    "id": "pressure",
    "term": "Pressure",
    "strand": "r",
    "level": "F",
    "def": "How hard a force pushes on each unit of area. Pressure = force &divide; area.",
    "example": [
      "600 N on 2 m<sup>2</sup> is a pressure of 300 N/m<sup>2</sup>.",
      "The same force on a smaller area gives a bigger pressure."
    ],
    "watch": "A bigger area spreads the force out, so the pressure goes down.",
    "flip": "From force and area to pressure, and from pressure and area to force.",
    "see": [
      "compound-measure",
      "density",
      "formula"
    ]
  },
  {
    "id": "kilowatt-hour",
    "term": "Kilowatt-hour (kWh)",
    "strand": "r",
    "level": "F",
    "def": "A unit of energy: the energy used by a 1 kW appliance running for 1 hour. Energy in kWh = power in kW &times; time in hours.",
    "example": [
      "A 3 kW heater running for 4 hours uses 12 kWh.",
      "At 28p per kWh, that costs 12 &times; 28 = 336p = &pound;3.36."
    ],
    "watch": "A kWh is energy, not power. Change watts into kilowatts and minutes into hours first.",
    "flip": "From power and time to energy and cost, and from energy and time back to power.",
    "see": [
      "compound-measure",
      "speed"
    ]
  },
  {
    "id": "congruent",
    "term": "Congruent",
    "strand": "g",
    "level": "F",
    "def": "Exactly the same shape and exactly the same size. One can be slid, turned or flipped to fit onto the other.",
    "example": [
      "Two identical floor tiles are congruent.",
      "Congruent shapes are similar shapes with a scale factor of 1."
    ],
    "watch": "Similar shapes can be different sizes. Congruent shapes cannot.",
    "flip": "Showing that two triangles are congruent using SSS, SAS, ASA or RHS.",
    "see": [
      "similar-shapes",
      "scale-factor"
    ]
  },
  {
    "id": "corresponding-sides",
    "term": "Corresponding sides",
    "strand": "g",
    "level": "F",
    "def": "Sides in the same place in two similar shapes. Each pair has the same scale factor.",
    "example": [
      "The shortest side of one triangle and the shortest side of a similar triangle are corresponding sides."
    ],
    "watch": "Match shortest to shortest and longest to longest before you divide.",
    "see": [
      "similar-shapes",
      "scale-factor",
      "corresponding-angles"
    ]
  },
  {
    "id": "enlargement",
    "term": "Enlargement",
    "strand": "g",
    "level": "F",
    "def": "A change of size where every length is multiplied by the same scale factor. The shape stays the same.",
    "example": [
      "A scale factor of 3 turns a 4 cm side into a 12 cm side.",
      "A scale factor less than 1 makes the shape smaller."
    ],
    "flip": "Finding the scale factor from two matching sides: new length divided by old length.",
    "see": [
      "scale-factor",
      "similar-shapes"
    ]
  },
  {
    "id": "scale-drawing",
    "term": "Scale drawing",
    "strand": "r",
    "level": "F",
    "def": "A drawing that is similar to the real thing, with every length reduced (or enlarged) by the same scale factor.",
    "example": [
      "On a scale of 1 : 50, a wall that is 8 cm long on the plan is 400 cm (4 m) in real life."
    ],
    "flip": "Real length to drawing length (divide), and drawing length to real length (multiply).",
    "see": [
      "map-scale",
      "scale-factor",
      "similar-shapes"
    ]
  },
  {
    "id": "bearing",
    "term": "Bearing",
    "strand": "g",
    "level": "F",
    "def": "A direction, given as an angle measured clockwise from north and written with three figures.",
    "example": [
      "East is 090&deg;, south is 180&deg; and west is 270&deg;.",
      "45&deg; clockwise from north is written 045&deg;."
    ],
    "watch": "Always start from north and turn clockwise. \"The bearing of B from A\" starts at A.",
    "flip": "Finding a bearing from a diagram, and using a bearing to find where you end up.",
    "see": [
      "back-bearing",
      "compass-point",
      "angle"
    ]
  },
  {
    "id": "back-bearing",
    "term": "Back bearing",
    "strand": "g",
    "level": "F",
    "def": "The bearing of the way back. It is 180&deg; different from the bearing you travelled on.",
    "example": [
      "The bearing of B from A is 065&deg;, so the bearing of A from B is 065&deg; + 180&deg; = 245&deg;.",
      "From 285&deg; the back bearing is 285&deg; &minus; 180&deg; = 105&deg;."
    ],
    "watch": "Add 180&deg; if the bearing is below 180&deg;. Subtract 180&deg; if it is 180&deg; or more.",
    "see": [
      "bearing",
      "compass-point"
    ]
  },
  {
    "id": "compass-point",
    "term": "Compass point",
    "strand": "g",
    "level": "F",
    "def": "One of the named directions: north, east, south and west, and between them north-east, south-east, south-west and north-west.",
    "example": [
      "North-east is 045&deg;, south-east is 135&deg;, south-west is 225&deg; and north-west is 315&deg;."
    ],
    "see": [
      "bearing",
      "back-bearing"
    ]
  },
  {
    "id": "transformation",
    "term": "Transformation",
    "strand": "g",
    "level": "F",
    "def": "A rule that moves a shape or changes its size. The four you need are translation, reflection, rotation and enlargement.",
    "example": [
      "Slide a triangle 3 squares right: a translation.",
      "Flip the triangle over a line: a reflection."
    ],
    "flip": "From a shape and its image, describe the single transformation that links them.",
    "see": [
      "translation",
      "reflection",
      "rotation",
      "enlargement",
      "image"
    ]
  },
  {
    "id": "image",
    "term": "Image",
    "strand": "g",
    "level": "F",
    "def": "The shape you get after a transformation. The shape you start with is called the object.",
    "example": [
      "Triangle ABC is reflected. The new triangle is the image, and its corners are labelled A&prime;, B&prime; and C&prime;."
    ],
    "see": [
      "transformation",
      "congruent"
    ]
  },
  {
    "id": "translation",
    "term": "Translation",
    "strand": "g",
    "level": "F",
    "def": "A transformation that slides every point the same distance in the same direction. The shape does not turn, flip or change size.",
    "example": [
      "Translate the point (2, 3) by the column vector with 4 on top and 1 underneath: add 4 to x and 1 to y, giving (6, 4)."
    ],
    "watch": "The top number of the vector is the move across (negative is left). The bottom number is the move up (negative is down).",
    "flip": "From a shape and its image, find the vector: image point minus object point.",
    "see": [
      "column-vector",
      "transformation",
      "image"
    ]
  },
  {
    "id": "column-vector",
    "term": "Column vector",
    "strand": "g",
    "level": "F",
    "def": "Two numbers written one above the other in brackets. The top number is the move across, and the bottom number is the move up or down.",
    "example": [
      "A move of 3 right and 2 down is the column vector with 3 on top and &minus;2 underneath.",
      "In a line of text it is written (3, -2)."
    ],
    "watch": "Across first, then up: the same order as coordinates.",
    "see": [
      "translation",
      "coordinates"
    ]
  },
  {
    "id": "reflection",
    "term": "Reflection",
    "strand": "g",
    "level": "F",
    "def": "A transformation that flips a shape over a mirror line. Each point and its image are the same distance from the line, on opposite sides.",
    "example": [
      "Reflect the point (1, 2) in the line x = 3: the point is 2 left of the line, so the image is 2 right, at (5, 2).",
      "In the line y = x, the coordinates swap: (1, 2) goes to (2, 1)."
    ],
    "watch": "A point on the mirror line stays where it is.",
    "flip": "From a shape and its image, the mirror line is halfway between matching points.",
    "see": [
      "transformation",
      "line-of-symmetry",
      "image"
    ]
  },
  {
    "id": "rotation",
    "term": "Rotation",
    "strand": "g",
    "level": "F",
    "def": "A transformation that turns a shape about a fixed point called the centre. To describe it you give the angle, the direction (clockwise or anticlockwise) and the centre.",
    "example": [
      "Rotate the point (2, 1) by 90&deg; clockwise about the origin: (x, y) goes to (y, &minus;x), giving (1, &minus;2).",
      "A half turn about the origin: (x, y) goes to (&minus;x, &minus;y)."
    ],
    "watch": "A 90&deg; turn clockwise is the same as 270&deg; anticlockwise.",
    "see": [
      "transformation",
      "rotational-symmetry",
      "image"
    ]
  },
  {
    "id": "line-of-symmetry",
    "term": "Line of symmetry",
    "strand": "g",
    "level": "F",
    "def": "A line that cuts a shape into two halves that are mirror images of each other. Folding along the line makes the halves match.",
    "example": [
      "A rectangle has 2 lines of symmetry. A square has 4. A regular hexagon has 6."
    ],
    "see": [
      "reflection",
      "rotational-symmetry"
    ]
  },
  {
    "id": "rotational-symmetry",
    "term": "Rotational symmetry",
    "strand": "g",
    "level": "F",
    "def": "A shape has rotational symmetry if it fits onto itself after being turned by less than a full turn about its centre. The order is the number of ways it fits in one full turn.",
    "example": [
      "A square has rotational symmetry of order 4. The smallest turn that fits is 360&deg; &divide; 4 = 90&deg;.",
      "A shape with order 1 has no rotational symmetry."
    ],
    "see": [
      "rotation",
      "line-of-symmetry"
    ]
  },
  {
    "id": "tessellation",
    "term": "Tessellation",
    "strand": "g",
    "level": "F",
    "def": "A pattern of the same tile repeated to cover a flat surface, with no gaps and no overlaps.",
    "example": [
      "Squares, equilateral triangles and regular hexagons tessellate on their own.",
      "A brick wall is a tessellation of rectangles."
    ],
    "see": [
      "translation",
      "reflection",
      "rotation"
    ]
  },
  {
    "id": "vector",
    "term": "Vector",
    "strand": "g",
    "level": "F",
    "def": "A journey with a size and a direction, such as 3 right and 2 up. It is drawn as an arrow and written as a column vector, or as a bold letter such as a.",
    "example": [
      "The vector from A(1, 2) to B(5, 5) is B &minus; A = (4, 3).",
      "Equal vectors have the same length and direction, wherever they are drawn."
    ],
    "watch": "AB is end minus start. BA is the opposite vector: BA = &minus;AB.",
    "flip": "From two points, write the vector. From a vector and one point, find the other point.",
    "see": [
      "column-vector",
      "magnitude",
      "scalar",
      "translation"
    ]
  },
  {
    "id": "magnitude",
    "term": "Magnitude",
    "strand": "g",
    "level": "H",
    "def": "The length of a vector. For the vector with x across and y up it is the square root of (x squared plus y squared), from Pythagoras.",
    "example": [
      "The vector (5, &minus;12) has magnitude &radic;(25 + 144) = &radic;169 = 13."
    ],
    "watch": "Square the numbers first, then add. A magnitude is never negative.",
    "see": [
      "vector",
      "pythagoras-theorem"
    ]
  },
  {
    "id": "scalar",
    "term": "Scalar",
    "strand": "g",
    "level": "H",
    "def": "An ordinary number, used to multiply a vector. Multiplying a vector by a scalar makes it longer or shorter, and a negative scalar reverses its direction.",
    "example": [
      "3 times the vector (2, &minus;1) is (6, &minus;3).",
      "&minus;1 times a vector gives the opposite vector."
    ],
    "watch": "Vectors that are scalar multiples of each other are parallel.",
    "see": [
      "vector",
      "parallel"
    ]
  },
  {
    "id": "construction",
    "term": "Construction",
    "strand": "g",
    "level": "F",
    "def": "An accurate drawing made with a ruler (a straight edge) and compasses, and a protractor when an angle is given in degrees. The construction arcs and lines are kept to show the method.",
    "example": [
      "Drawing a triangle from its three sides, with arcs from each end of the base.",
      "Drawing the bisector of an angle with equal arcs."
    ],
    "watch": "Never rub out the arcs. They show how you did it.",
    "flip": "Describing the steps of a construction from the finished drawing.",
    "see": [
      "locus",
      "perpendicular-bisector",
      "angle-bisector"
    ]
  },
  {
    "id": "locus",
    "term": "Locus (loci)",
    "strand": "g",
    "level": "F",
    "def": "The set of all the points that follow one rule. It can be a line, a curve or a whole region. The plural is loci.",
    "example": [
      "The locus of points exactly 3 cm from a point P is a circle with radius 3 cm.",
      "The locus of points the same distance from A and B is the perpendicular bisector of AB."
    ],
    "watch": "&ldquo;Exactly&rdquo; gives the line or curve. &ldquo;Less than&rdquo; gives the inside, and &ldquo;more than&rdquo; gives the outside.",
    "flip": "Say the rule from a picture of the locus.",
    "see": [
      "construction",
      "equidistant",
      "arc"
    ]
  },
  {
    "id": "perpendicular-bisector",
    "term": "Perpendicular bisector",
    "strand": "g",
    "level": "F",
    "def": "The line that cuts another line exactly in half, at a right angle. Every point on it is the same distance from the two ends.",
    "example": [
      "The perpendicular bisector of a line AB 8 cm long meets AB 4 cm from A.",
      "Any point on it is the same distance from A and from B."
    ],
    "flip": "Points the same distance from two points A and B lie on this line.",
    "see": [
      "perpendicular",
      "equidistant",
      "angle-bisector"
    ]
  },
  {
    "id": "angle-bisector",
    "term": "Angle bisector",
    "strand": "g",
    "level": "F",
    "def": "The line that cuts an angle exactly in half. Every point on it is the same distance from the two arms of the angle.",
    "example": [
      "The bisector of a 70&deg; angle makes two angles of 35&deg;.",
      "A mitre joint at a 120&deg; corner is cut along the bisector, so each board is cut at 60&deg;."
    ],
    "flip": "Points the same distance from two lines that meet at a corner lie on this line.",
    "see": [
      "perpendicular-bisector",
      "equidistant",
      "angle"
    ]
  },
  {
    "id": "equidistant",
    "term": "Equidistant",
    "strand": "g",
    "level": "F",
    "def": "The same distance from two or more things.",
    "example": [
      "The middle of a line is equidistant from its two ends.",
      "The centre of a circle is equidistant from every point on the circle."
    ],
    "see": [
      "locus",
      "perpendicular-bisector",
      "angle-bisector"
    ]
  },
  {
    "id": "plan",
    "term": "Plan",
    "strand": "g",
    "level": "F",
    "def": "The view of a 3D shape from directly above, drawn flat.",
    "example": [
      "The plan of a cylinder standing on its end is a circle.",
      "The plan of a cuboid 5 cm by 3 cm by 2 cm, lying flat, is a 5 cm by 3 cm rectangle."
    ],
    "flip": "Working out the solid from its plan and elevations.",
    "see": [
      "elevation"
    ]
  },
  {
    "id": "elevation",
    "term": "Elevation",
    "strand": "g",
    "level": "F",
    "def": "The view of a 3D shape from the front or from the side, drawn flat. There is a front elevation and a side elevation.",
    "example": [
      "The front elevation of a square-based pyramid is a triangle.",
      "The front elevation of a cylinder standing on its end is a rectangle."
    ],
    "flip": "Working out the solid from its plan and elevations.",
    "see": [
      "plan"
    ]
  },
  {
    "id": "segment",
    "term": "Segment (of a circle)",
    "strand": "g",
    "level": "F",
    "def": "The region of a circle between a chord and the arc it cuts off. A chord splits a circle into a small segment and a big segment.",
    "example": [
      "The shaded piece of a circle cut off by a straight line across it is a segment.",
      "If the chord is a diameter, each segment is a semicircle."
    ],
    "watch": "A sector is a slice between two radii. A segment is cut off by a chord.",
    "see": [
      "chord",
      "arc",
      "alternate-segment-theorem"
    ]
  },
  {
    "id": "alternate-segment-theorem",
    "term": "Alternate segment theorem",
    "strand": "g",
    "level": "H",
    "def": "The circle theorem: the angle between a tangent and a chord is equal to the angle in the alternate segment (the segment on the other side of the chord).",
    "example": [
      "A tangent at A and a chord AB make an angle of 52&deg;. For any point C in the alternate segment, angle ACB = 52&deg;."
    ],
    "flip": "An angle between a tangent and a chord that matches an angle at the circumference tells you to use this theorem.",
    "see": [
      "tangent",
      "chord",
      "segment"
    ]
  },
  {
    "id": "rational",
    "term": "Rational number",
    "strand": "n",
    "level": "H",
    "def": "A number that can be written as a fraction with a whole number as the numerator and a whole number as the denominator. Its decimal either stops or repeats.",
    "example": [
      "0.75 = {frac:3/4}, 5 = {frac:5/1} and 0.333&hellip; = {frac:1/3} are all rational.",
      "&radic;16 = 4 is rational. &radic;2 is not."
    ],
    "watch": "Every whole number is rational. A root is only irrational (a surd) when the number under it is not a perfect square.",
    "flip": "A rational number is one that is not irrational.",
    "see": [
      "irrational",
      "surd",
      "fraction"
    ]
  },
  {
    "id": "conjugate",
    "term": "Conjugate (of a surd expression)",
    "strand": "n",
    "level": "H",
    "def": "The same two terms with the sign in the middle swapped. Multiplying an expression by its conjugate removes the surds.",
    "example": [
      "The conjugate of 3 + &radic;5 is 3 &minus; &radic;5.",
      "(3 + &radic;5)(3 &minus; &radic;5) = 9 &minus; 5 = 4, with no surd left."
    ],
    "watch": "Only swap the sign between the two terms. Do not change the sign of the surd itself.",
    "flip": "Used to rationalise a denominator that has two terms, like {frac:1/1 + &radic;2}.",
    "see": [
      "rationalising",
      "difference-of-two-squares",
      "surd"
    ]
  },
  {
    "id": "algebraic-fraction",
    "term": "Algebraic fraction",
    "strand": "a",
    "level": "H",
    "def": "A fraction with algebra (a letter) in the numerator, the denominator, or both. It follows the same rules as a number fraction.",
    "example": [
      "{frac:3/x}, {frac:2x/5} and {frac:x + 1/x &minus; 2} are algebraic fractions.",
      "{frac:x + 1/x &minus; 2} is only defined when x is not 2, because the denominator cannot be zero."
    ],
    "watch": "You can only cancel a factor (something multiplied), never a term (something added). {frac:x + 5/x} does not simplify to 5.",
    "flip": "Simplifying by factorising, and combining over a common denominator.",
    "see": [
      "fraction",
      "factorise",
      "common-denominator",
      "cancel"
    ]
  },
  {
    "id": "cancel",
    "term": "Cancel",
    "strand": "n",
    "level": "F",
    "def": "Divide the numerator and the denominator of a fraction by the same factor. The value of the fraction does not change.",
    "example": [
      "{frac:6x/9}: divide the numerator and denominator by 3 to get {frac:2x/3}.",
      "{frac:3(x + 2)/x + 2}: the bracket (x + 2) is in both the numerator and the denominator, so it cancels, leaving 3."
    ],
    "watch": "Only cancel factors that multiply the whole numerator and the whole denominator. In {frac:x + 5/x} the x in the numerator is added, so it cannot be cancelled.",
    "see": [
      "simplify-fraction",
      "factor",
      "algebraic-fraction"
    ]
  },
  {
    "id": "iteration",
    "term": "Iteration",
    "strand": "a",
    "level": "H",
    "def": "Repeating a rule again and again, using each answer as the next input, to get closer and closer to a solution.",
    "example": [
      "x<sub>n+1</sub> = 2x<sub>n</sub> + 1 with x<sub>0</sub> = 3 gives 7, 15, 31, ...",
      "Use the Ans button on a calculator."
    ],
    "watch": "Keep every digit on the calculator and round only the final answer.",
    "flip": "Repeating the rule forwards, and putting L in place of both x<sub>n</sub> and x<sub>n+1</sub> in the rule, then solving, to find where the terms settle.",
    "see": [
      "iterative-formula",
      "root-of-equation"
    ]
  },
  {
    "id": "iterative-formula",
    "term": "Iterative formula",
    "strand": "a",
    "level": "H",
    "def": "A rule written x<sub>n+1</sub> = ... that gives the next term, x<sub>n+1</sub>, from the current term, x<sub>n</sub>.",
    "example": [
      "x<sub>n+1</sub> = &#8731;(3 &minus; x<sub>n</sub>) comes from x&sup3; + x &minus; 3 = 0."
    ],
    "watch": "Not every rearrangement gets closer to the solution. Some move further away from it.",
    "flip": "Rearranging an equation into a formula, and finding the equation a formula solves.",
    "see": [
      "iteration",
      "root-of-equation"
    ]
  },
  {
    "id": "interval",
    "term": "Interval",
    "strand": "a",
    "level": "H",
    "def": "All the numbers between two given numbers.",
    "example": [
      "A solution between 1.2 and 1.3 lies in the interval from 1.2 to 1.3."
    ],
    "flip": "Showing a solution lies in an interval by a change of sign, and shrinking the interval.",
    "see": [
      "root-of-equation"
    ]
  },
  {
    "id": "axis-of-symmetry",
    "term": "Axis of symmetry (of a parabola)",
    "strand": "a",
    "level": "H",
    "def": "The vertical line through the turning point of a parabola. The curve is a mirror image of itself on either side of it.",
    "example": "y = x&sup2; &minus; 4x + 3 has roots 1 and 3, so its axis of symmetry is x = 2, halfway between them.",
    "watch": "It is a vertical line, so its equation is x = a number, not y = a number.",
    "flip": "If you know the axis of symmetry and one root, the other root is the same distance on the other side.",
    "see": [
      "parabola",
      "turning-point",
      "root-of-equation"
    ]
  },
  {
    "id": "cubic",
    "term": "Cubic",
    "strand": "a",
    "level": "H",
    "def": "An expression or graph whose highest power of x is 3. The simplest cubic graph, y = x&sup3;, is an S-shape through the origin.",
    "example": "y = x&sup3; goes through (&minus;2, &minus;8), (0, 0) and (2, 8).",
    "watch": "A negative number cubed stays negative: (&minus;2)&sup3; = &minus;8.",
    "flip": "To undo cubing, take the cube root.",
    "see": [
      "quadratic",
      "cube-number"
    ]
  },
  {
    "id": "asymptote",
    "term": "Asymptote",
    "strand": "a",
    "level": "H",
    "def": "A line that a curve gets closer and closer to but never touches.",
    "example": [
      "The graph of y = 1/x gets close to the x-axis and the y-axis but never meets either.",
      "The graph of y = tan x has vertical asymptotes at x = 90&deg; and x = 270&deg;."
    ],
    "watch": "An asymptote is not part of the curve. The curve only gets nearer to it.",
    "flip": "If a graph has an asymptote at x = 0, the formula for the graph cannot be worked out at x = 0.",
    "see": [
      "reciprocal",
      "exponential"
    ]
  },
  {
    "id": "exponential",
    "term": "Exponential",
    "strand": "a",
    "level": "H",
    "def": "A relationship where the unknown is in the power, like y = 2<sup>x</sup>. Each step of 1 along the x-axis multiplies y by the same number.",
    "example": "y = 2<sup>x</sup> gives 1, 2, 4, 8, 16 as x goes 0, 1, 2, 3, 4. Its graph crosses the y-axis at (0, 1).",
    "watch": "2<sup>x</sup> is not 2 &times; x. A power means repeated multiplication.",
    "flip": "To find the power that gives a number, ask how many times you must multiply: 2 to the power what is 8? The answer is 3.",
    "see": [
      "power",
      "asymptote",
      "depreciation"
    ]
  },
  {
    "id": "conditional-probability",
    "term": "Conditional probability",
    "strand": "p",
    "level": "H",
    "def": "The probability of an event when you already know another event has happened. P(B | A) is read &ldquo;the probability of B given A&rdquo;. The event you already know about is the denominator of the fraction.",
    "example": "In a class of 30 girls and 30 boys, 18 girls walk to school. P(walk | girl) = {frac:18/30} = {frac:3/5}.",
    "watch": "P(B | A) and P(A | B) are usually different. They have the same numerator but different denominators.",
    "flip": "P(B | A) = P(A and B) &divide; P(A), so P(A and B) = P(A) &times; P(B | A).",
    "see": [
      "probability",
      "tree-diagram",
      "without-replacement",
      "independent-events"
    ]
  },
  {
    "id": "two-way-table",
    "term": "Two-way table",
    "strand": "p",
    "level": "F",
    "def": "A table that sorts the same people or things in two ways at once, with rows for one grouping, columns for the other and totals at the ends.",
    "example": "Boys and girls (rows) against walk and bus (columns). The 18 in the girls row and the walk column means that 18 girls walk.",
    "watch": "Check that the rows, columns and totals add up before you use the numbers.",
    "flip": "Fill in the totals first if they are missing, then work backwards to find the missing cells.",
    "see": [
      "probability",
      "venn-diagram",
      "conditional-probability"
    ]
  },
  {
    "id": "dependent-events",
    "term": "Dependent events",
    "strand": "p",
    "level": "H",
    "def": "Events where knowing one has happened changes the chance of the other, so P(B | A) is not the same as P(B).",
    "example": "Taking two counters from a bag without replacement: the first pick changes what is left, so the second pick depends on it.",
    "watch": "Picking with replacement gives independent events. Picking without replacement gives dependent events.",
    "flip": "To test, compare P(B | A) with P(B). If they differ, the events are dependent.",
    "see": [
      "independent-events",
      "conditional-probability",
      "without-replacement"
    ]
  },
  {
    "id": "cumulative-frequency",
    "term": "Cumulative frequency",
    "strand": "s",
    "level": "H",
    "def": "A running total of the frequencies: how many values there are up to and including the end of each class.",
    "example": "Frequencies 4, 12, 28 give cumulative frequencies 4, 16, 44. Plot them at the upper class boundaries to draw the cumulative frequency curve.",
    "watch": "Plot each point at the upper boundary of its class, not at the midpoint.",
    "flip": "The frequency of a class is how much the cumulative frequency rises across it.",
    "see": [
      "frequency-table",
      "median",
      "quartile"
    ]
  },
  {
    "id": "quartile",
    "term": "Quartile",
    "strand": "s",
    "level": "H",
    "def": "One of the three values that split data, in order from smallest to largest, into four equal parts: the lower quartile, the median and the upper quartile.",
    "example": "For 80 values, read the lower quartile at height 20 on a cumulative frequency graph, the median at 40 and the upper quartile at 60.",
    "watch": "The height on the vertical axis tells you where to read. The quartile is the value on the horizontal axis.",
    "flip": "If the upper quartile of 80 values is 37, then 60 of the values are 37 or less.",
    "see": [
      "median",
      "interquartile-range",
      "box-plot"
    ]
  },
  {
    "id": "interquartile-range",
    "term": "Interquartile range",
    "strand": "s",
    "level": "H",
    "def": "The upper quartile minus the lower quartile. It is the spread of the middle half of the data, so it ignores very high and very low values.",
    "example": "Lower quartile 14 and upper quartile 29 give an interquartile range of 29 &minus; 14 = 15.",
    "watch": "Subtract the lower quartile from the upper quartile; do not add them. It is not the same as the range.",
    "flip": "From the interquartile range and one quartile you can find the other quartile.",
    "see": [
      "quartile",
      "range",
      "outlier"
    ]
  },
  {
    "id": "percentile",
    "term": "Percentile",
    "strand": "s",
    "level": "H",
    "def": "A value that a given percentage of the data lies below. The 90th percentile has 90% of the values below it.",
    "example": "For 100 cable lengths, find 90 on the cumulative frequency (vertical) axis, read across to the curve, then down to the horizontal axis to find the 90th percentile.",
    "flip": "From a value on the horizontal axis, go up to the curve and then across to the vertical axis to find what percentage of the data is below it.",
    "see": [
      "quartile",
      "cumulative-frequency",
      "median"
    ]
  },
  {
    "id": "box-plot",
    "term": "Box plot",
    "strand": "s",
    "level": "H",
    "def": "A diagram of five numbers: the smallest value, lower quartile, median, upper quartile and largest value. The box shows the middle half of the data.",
    "example": "For the five numbers 4, 7, 12, 18 and 23, the box runs from 7 to 18 with a line at 12, and whiskers go to 4 and 23.",
    "watch": "The width of the box is the interquartile range, not the range.",
    "flip": "From a box plot you can read the five numbers back, and work out the interquartile range and the range.",
    "see": [
      "quartile",
      "interquartile-range",
      "outlier",
      "median"
    ]
  },
  {
    "id": "histogram",
    "term": "Histogram",
    "strand": "s",
    "level": "H",
    "def": "A graph of grouped data with touching bars. When the classes have different widths, the height of a bar is the frequency density and its area shows the frequency.",
    "example": "A bar from 20 to 40 with height 3.5 has area 3.5 &times; 20 = 70, so the frequency is 70.",
    "watch": "A histogram is not a bar chart. With unequal widths, the height is not the frequency.",
    "flip": "To draw one, divide each frequency by its class width. To read one, multiply each height by its width.",
    "see": [
      "frequency-density",
      "frequency-table",
      "class-midpoint"
    ]
  },
  {
    "id": "frequency-density",
    "term": "Frequency density",
    "strand": "s",
    "level": "H",
    "def": "Frequency divided by class width. It is the height of a histogram bar.",
    "example": "Class 20 &lt; l &le; 50 with frequency 45: class width 30, so frequency density = 45 &divide; 30 = 1.5.",
    "watch": "Divide by the class width (upper boundary minus lower boundary), not by the boundary itself.",
    "flip": "Frequency = frequency density &times; class width.",
    "see": [
      "histogram",
      "frequency-table"
    ]
  },
  // Solids: faces, edges, vertices, nets, pyramids, cones and spheres (the "solids" topic).
  {
    id: 'face', term: 'Face', strand: 'g', level: 'F',
    def: 'A flat or curved surface of a solid.',
    example: ['A cube has 6 faces, and every one is a square.', 'A cone has 2 faces: a flat circle at the base and a curved surface.'],
    watch: 'On a 2D shape the word "side" is used. On a solid the flat surfaces are faces, and the lines where two faces meet are edges.',
    see: ['edge', 'vertex', 'net'],
  },
  {
    id: 'edge', term: 'Edge', strand: 'g', level: 'F',
    def: 'A line where two faces of a solid meet.',
    example: ['A cube has 12 edges.', 'A square-based pyramid has 8 edges: 4 round the base and 4 sloping up to the point.'],
    see: ['face', 'vertex'],
  },
  {
    id: 'vertex', term: 'Vertex', strand: 'g', level: 'F', aka: ['vertices corner'],
    def: 'A corner of a solid, where edges meet. The plural is vertices.',
    example: ['A cuboid has 8 vertices.', 'A cone has 1 vertex, at its point.'],
    see: ['face', 'edge'],
  },
  {
    id: 'net', term: 'Net', strand: 'g', level: 'F',
    def: 'A flat pattern of connected shapes that folds up to make a solid.',
    example: ['The net of a cube is six squares joined edge to edge, such as a row of four with one more above and one below.', 'The area of a net is the surface area of the solid.'],
    watch: 'Not every arrangement of six squares folds into a cube. Check that no two squares end up on the same face.',
    see: ['face', 'surface-area', 'prism'],
  },
  {
    id: 'pyramid', term: 'Pyramid', strand: 'g', level: 'F',
    def: 'A solid with a flat base and triangular faces that rise to a single point, called the apex.',
    example: ['A square-based pyramid has a square base and 4 triangular faces.', 'Volume of a pyramid = {frac:1/3} &times; base area &times; height.'],
    watch: 'The height is measured straight up at a right angle to the base, not along a sloping face.',
    flip: 'From the volume to the height: multiply the volume by 3, then divide by the base area.',
    see: ['volume', 'cone', 'prism'],
  },
  {
    id: 'cone', term: 'Cone', strand: 'g', level: 'F',
    def: 'A solid with a flat circular base and a curved surface that rises to a single point.',
    example: ['Volume = {frac:1/3}&pi;r&sup2;h. Radius 3 cm and height 4 cm: volume = {frac:1/3} &times; &pi; &times; 9 &times; 4 = 12&pi; cm&sup3;.', 'Curved surface area = &pi;rl, where l is the slant height.'],
    flip: 'From the volume to the height or the radius: undo the formula one step at a time.',
    see: ['slant-height', 'pyramid', 'cylinder', 'pi'],
  },
  {
    id: 'slant-height', term: 'Slant height', strand: 'g', level: 'F',
    def: 'The length from the point of a cone to the edge of its base, measured along the sloping surface.',
    example: ['A cone has radius 3 cm and height 4 cm. The slant height is the square root of 3&sup2; + 4&sup2;, which is 5 cm.'],
    watch: 'The slant height is longer than the vertical height. The volume uses the vertical height. The curved surface area uses the slant height.',
    see: ['cone', 'hypotenuse', 'pythagoras-theorem'],
  },
  {
    id: 'sphere', term: 'Sphere', strand: 'g', level: 'F',
    def: 'A perfectly round solid, like a ball. Every point on its surface is the same distance from the centre.',
    example: ['Volume = {frac:4/3}&pi;r&sup3;. Surface area = 4&pi;r&sup2;.', 'Radius 6 cm: volume = {frac:4/3} &times; &pi; &times; 216 = 288&pi; cm&sup3;, and surface area = 4 &times; &pi; &times; 36 = 144&pi; cm&sup2;.'],
    watch: 'The radius is cubed in the volume and squared in the surface area.',
    see: ['hemisphere', 'radius', 'pi'],
  },
  {
    id: 'hemisphere', term: 'Hemisphere', strand: 'g', level: 'F',
    def: 'Half of a sphere, cut straight through the centre.',
    example: ['A bowl is a hemisphere. Its volume is half the volume of the sphere.', 'Total surface area = curved part 2&pi;r&sup2; + flat circle &pi;r&sup2; = 3&pi;r&sup2;.'],
    see: ['sphere', 'volume'],
  },
  {
    id: 'frequency-polygon', term: 'Frequency polygon', strand: 's', level: 'F', aka: ['line graph of grouped data'],
    def: 'A line graph of grouped data. Plot a point for each class, at the midpoint of the class and as high as its frequency, then join the points with straight lines.',
    example: ['The class 10 &lt; t &le; 20 has midpoint 15. If its frequency is 9, the point is plotted at (15, 9).'],
    watch: 'Plot at the midpoint of each class, never at the class boundaries.',
    flip: 'From the points back to the table: the gap between neighbouring points is the class width.',
    see: ['class-midpoint', 'frequency-table'],
  },
  {
    id: 'stem-and-leaf', term: 'Stem-and-leaf diagram', strand: 's', level: 'F', aka: ['stem and leaf back to back'],
    def: 'A diagram that lists every value in order. Each value is split into a stem (the first digits) and a leaf (the last digit), and a key says what they stand for. A back-to-back diagram shares one set of stems between two sets of data.',
    example: ['With the key 2 | 3 means 23, the row 2 | 3 3 6 holds the values 23, 23 and 26.'],
    watch: 'Read the key first. The range comes from the largest and smallest values in full, not from the stems.',
    flip: 'From the values back to the diagram: split each one into stem and leaf and put the leaves in order.',
    see: ['median', 'range', 'mode'],
  },
  {
    id: 'time-series', term: 'Time series', strand: 's', level: 'F', aka: ['line graph over time'],
    def: 'A set of values recorded at regular times, such as every month or every year, drawn as a line graph with time along the horizontal axis.',
    example: ['The number of visitors to a museum each year from 2018 to 2024 is a time series.'],
    watch: 'Predicting beyond the data is only an estimate, because the pattern may change.',
    see: ['trend'],
  },
  {
    id: 'trend', term: 'Trend', strand: 's', level: 'F',
    def: 'The general direction of data over a long time: going up, going down or staying about level. The small ups and downs are ignored.',
    example: ['Sales that dip and rise each season but are a little higher each year have an upward trend.'],
    watch: 'Describe the overall direction, not one or two points.',
    see: ['time-series'],
  },
  {
    id: 'population', term: 'Population', strand: 's', level: 'F',
    def: 'The whole group that you want to find out about. In statistics it can be people, animals or objects.',
    example: ['To find out how pupils travel to school, the population is every pupil in the school.'],
    watch: 'The population is not always people. It can be bolts, trees or batteries.',
    see: ['sample', 'random-sample'],
  },
  {
    id: 'sample', term: 'Sample', strand: 's', level: 'F',
    def: 'A part of the population that is asked or measured, and used to estimate what is true of the whole population.',
    example: ['Asking 50 pupils from a school of 900 gives a sample of 50.'],
    watch: 'A big sample that is not chosen fairly is still biased.',
    flip: 'From the sample to the population: the same fraction of the whole group has the feature.',
    see: ['population', 'random-sample', 'bias'],
  },
  {
    id: 'random-sample', term: 'Random sample', strand: 's', level: 'F', aka: ['random sampling'],
    def: 'A sample chosen so that every member of the population has the same chance of being picked.',
    example: ['Numbering every pupil and drawing 30 numbers from a hat gives a random sample.'],
    watch: 'Asking whoever is nearby is not random.',
    see: ['sample', 'bias', 'population'],
  },
  {
    id: 'bias', term: 'Bias', strand: 's', level: 'F', aka: ['biased sample'],
    def: 'A sample or a question is biased when it unfairly favours one part of the population, so the results are not a fair picture of the whole group.',
    example: ['Asking only people at a gym whether exercise is important gives a biased sample.', 'A leading question such as &ldquo;Do you not agree this is excellent?&rdquo; is also biased.'],
    watch: 'Making the sample bigger does not remove bias if the sample is still chosen unfairly.',
    see: ['sample', 'random-sample'],
  },
  {
    id: 'frequency-tree', term: 'Frequency tree', strand: 'p', level: 'F', aka: ['frequency tree diagram'],
    def: 'A tree diagram whose boxes hold numbers of people or things (frequencies) instead of probabilities. The branches that leave a box add up to the number in that box.',
    example: ['120 pupils split into 70 and 50 by year group. Each year group then splits again into those who walk and those who do not.'],
    watch: 'A fraction or percentage on a branch is a fraction of the box the branch leaves, not of the whole group.',
    flip: 'From the end boxes back to the start: the end boxes on a branch add up to the box before them.',
    see: ['tree-diagram', 'venn-diagram'],
  },
  {
    id: 'universal-set', term: 'Universal set', strand: 'p', level: 'F', aka: ['xi'],
    def: 'The set of everything being considered, shown as the box around a Venn diagram and written &xi; (the Greek letter xi).',
    example: ['If the group is the 35 pupils in a class, &xi; is all 35, whether or not they are in a circle.'],
    see: ['venn-diagram', 'complement'],
  },
  {
    id: 'union', term: 'Union', strand: 'p', level: 'F', aka: ['or'],
    def: 'A &cup; B is the union of A and B: the items that are in A or in B or in both.',
    example: ['If 12 are in A only, 6 in both and 9 in B only, then n(A &cup; B) = 12 + 6 + 9 = 27.'],
    watch: 'The union takes in more, everything inside either circle. Do not count the overlap twice.',
    flip: 'n(A &cup; B) = n(A) + n(B) &minus; n(A &cap; B), so the overlap is n(A) + n(B) &minus; n(A &cup; B).',
    see: ['intersection', 'venn-diagram'],
  },
  {
    id: 'intersection', term: 'Intersection', strand: 'p', level: 'F', aka: ['and overlap'],
    def: 'A &cap; B is the intersection of A and B: the items that are in A and also in B, the overlap of the two circles.',
    example: ['If 6 pupils like both football and tennis, then n(A &cap; B) = 6.'],
    watch: 'The intersection takes in less, only the overlap.',
    see: ['union', 'venn-diagram'],
  },
  {
    id: 'complement', term: 'Complement', strand: 'p', level: 'F', aka: ['not in A'],
    def: 'The complement of A, written A&prime;, is everything in the universal set that is not in A, including the part outside both circles.',
    example: ['If 9 are in B only and 8 are in neither circle, then n(A&prime;) = 9 + 8 = 17.'],
    watch: 'A&prime; is more than the part of B outside A. It also holds the items outside both circles.',
    see: ['universal-set', 'venn-diagram'],
  },
  {
    id: 'quadrilateral', term: 'Quadrilateral', strand: 'g', level: 'F', aka: ['four-sided shape special quadrilaterals'],
    def: 'A flat shape with four straight sides. Its four angles add up to 360 degrees.',
    example: ['A square, a rectangle, a kite and a trapezium are all quadrilaterals.', 'Three angles are 90&deg;, 110&deg; and 70&deg;, so the fourth is 360 &minus; 270 = 90&deg;.'],
    watch: 'Having four sides does not make a shape a square. Check the sides, angles and diagonals before you give it a name.',
    flip: 'From the shape to its angle total of 360&deg;, and from three angles back to the missing fourth angle.',
    see: ['polygon', 'diagonal', 'parallelogram', 'rhombus', 'kite', 'trapezium'],
  },
  {
    id: 'rhombus', term: 'Rhombus', strand: 'g', level: 'F', aka: ['diamond shape'],
    def: 'A quadrilateral with four equal sides. It is a parallelogram whose diagonals cross at right angles and cut its angles in half.',
    example: ['A rhombus with an angle of 54&deg; has an angle of 180 &minus; 54 = 126&deg; next to it. It has 2 lines of symmetry.'],
    watch: 'A rhombus is not always a square. Its angles need not be 90&deg;, and its diagonals are different lengths unless it is a square.',
    flip: 'From the side to the perimeter (4 &times; side), and from the perimeter back to the side (perimeter &divide; 4).',
    see: ['quadrilateral', 'parallelogram', 'perpendicular', 'diagonal', 'line-of-symmetry'],
  },
  {
    id: 'kite', term: 'Kite', strand: 'g', level: 'F',
    def: 'A quadrilateral with two pairs of equal sides, where the equal sides are next to each other. Its diagonals cross at right angles, and one pair of opposite angles are equal.',
    example: ['A kite has angles 110&deg; and 50&deg; where its two pairs of sides meet. The other two angles are equal: (360 &minus; 160) &divide; 2 = 100&deg; each.'],
    watch: 'A kite has one line of symmetry, along one diagonal. A kite has no parallel sides unless it is a rhombus.',
    flip: 'From the equal angles to the missing angle, and from the perimeter and one pair of sides back to the other pair.',
    see: ['quadrilateral', 'diagonal', 'perpendicular', 'line-of-symmetry', 'rhombus'],
  },
  {
    id: 'twenty-four-hour-clock', term: '24-hour clock', strand: 'r', level: 'F', aka: ['24 hour time military time am pm 12 hour clock'],
    def: 'A way of writing the time with the hours counted from 00 to 23, written as four digits: the hour, then the minutes. It has no am or pm.',
    example: ['7:25 pm is 19:25. 12:20 am is 00:20, shortly after midnight. 12:20 pm is 12:20, shortly after noon.'],
    watch: 'pm times add 12 to the hour, but not at noon: 12:45 pm stays 12:45. 12 am is the hour after midnight, which is 00.',
    flip: 'From a 12-hour time to a 24-hour time, and back again.',
    see: ['duration', 'speed'],
  },
  {
    id: 'duration', term: 'Duration', strand: 'r', level: 'F', aka: ['how long time taken length of time'],
    def: 'The length of time from a start to a finish. Count on from the start to the next whole hour, then whole hours, then the leftover minutes.',
    example: ['08:45 to 11:20 is 15 + 120 + 20 = 155 minutes, which is 2 hours 35 minutes.', '2 hours 15 minutes is 2.25 hours, because 15 &divide; 60 = 0.25.'],
    watch: 'There are 60 minutes in an hour, not 100. 1 hour 30 minutes is 1.5 hours, not 1.3 hours.',
    flip: 'From a start and a finish to the duration, and from a finish and a duration back to the start.',
    see: ['twenty-four-hour-clock', 'speed', 'compound-measure'],
  },
  {
    id: 'conversion-factor', term: 'Conversion factor', strand: 'r', level: 'F', aka: ['metric imperial conversion miles to km pounds to kg'],
    def: 'The number that links two units, such as 1 mile is about 1.6 km. Multiply by it to go to the smaller unit, and divide by it to go to the larger unit.',
    example: ['1 mile &asymp; 1.6 km, so 40 miles &asymp; 40 &times; 1.6 = 64 km, and 72 km &asymp; 72 &divide; 1.6 = 45 miles.'],
    watch: 'Before you calculate, decide whether the number should get bigger or smaller. A mile is longer than a kilometre, so the same distance is fewer miles than kilometres.',
    flip: 'Multiplying by the factor and dividing by it undo each other.',
    see: ['metric-prefix', 'compound-measure', 'ratio'],
  },
  {
    id: 'product-rule', term: 'Product rule for counting', strand: 'p', level: 'H', aka: ['counting principle how many codes combinations multiplication principle'],
    def: 'If one choice can be made in m ways and a second choice can be made in n ways, the two choices together can be made in m &times; n ways. It extends to any number of choices.',
    example: ['3 sizes and 5 toppings give 3 &times; 5 = 15 pizzas.', 'A 3-digit code with digits 0 to 9 that may repeat has 10 &times; 10 &times; 10 = 1000 codes.'],
    watch: 'Multiply choices that are made one after another. Add only when you pick either one thing or another. With a restriction such as &ldquo;no repeats&rdquo;, count the choices left for each position.',
    flip: 'From the numbers of choices to the total, and from the total back to a missing number of choices (divide).',
    see: ['outcome', 'sample-space', 'tree-diagram', 'probability'],
  },
];
