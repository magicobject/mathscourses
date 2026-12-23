// The words of Programming and computation (src/pages/university/programming.html). Code is in everyday.mjs, because its
// surprise is that it does not belong here. Iteration is in the A-level glossary.
export const GLOSSARY_ENTRIES = [
  {
    id: 'algorithm', term: 'Algorithm',
    def: 'A finite list of exact steps that solves a problem. For every input allowed, it stops after finitely many steps and gives a right answer.',
    example: 'To find the largest number in a list: remember the first number; look at each of the others in turn; whenever one is larger than the number you remember, remember it instead.',
    watch: 'In the news it often means a system that decides what you see online. In mathematics it is any exact method, on paper or on a machine. Some books also use the word for a method that might not stop.',
    see: ['correctness', 'halting-problem', 'efficient'], aka: ['method', 'procedure'],
  },
  {
    id: 'correctness', term: 'Correct (of an algorithm)',
    def: 'Proved to stop, and to give a right answer, for every input that is allowed.',
    example: 'A method for sorting a list has to be right for a list that is already in order, a list with repeats and a list with nothing in it.',
    watch: 'Passing every test you have tried is not the same. Testing can show that a program is wrong; a proof is needed to show that the method is right.',
    see: ['algorithm', 'proof'], aka: ['correctness', 'partial correctness', 'total correctness'],
  },
  {
    id: 'greatest-common-divisor', term: 'Greatest common divisor (gcd)',
    def: 'The largest whole number that divides two given whole numbers exactly. At school it is usually called the highest common factor.',
    example: 'The greatest common divisor of 18 and 45 is 9. Euclid&rsquo;s algorithm finds it in two divisions: {m:45=2*18+9} and {m:18=2*9+0}.',
    watch: 'Two numbers whose greatest common divisor is 1 are called coprime. Neither needs to be prime: 8 and 15 are coprime.',
    see: ['algorithm'], aka: ['highest common factor', 'hcf', 'gcd', 'coprime', 'Euclid\'s algorithm', 'Euclidean algorithm'],
  },
  {
    id: 'floating-point', term: 'Floating-point number',
    def: 'The usual way a computer stores a number that may not be whole: a fixed number of digits in base 2, and a power of 2 that says where the point goes.',
    example: 'The number 0.5 is stored exactly. The number 0.1 is not, because in base 2 its digits never end, so the nearest number available is stored instead.',
    watch: 'These are not the real numbers. There are only finitely many of them, and adding three of them in a different order can give a different answer.',
    see: ['rounding-error'], aka: ['float', 'double', 'binary', 'computer arithmetic'],
  },
  {
    id: 'rounding-error', term: 'Rounding error',
    def: 'The difference between the exact result of a calculation and the rounded one a computer or calculator keeps.',
    example: 'Keep {m:frac(2,3)} as 0.667 and the rounding error is {m:frac(1,3000)}. Multiply by 300 and the error has grown to {m:frac(1,10)}.',
    watch: 'Error here does not mean that somebody made a mistake. The machine is working as designed. What matters is whether the errors stay small.',
    see: ['floating-point'], aka: ['round-off error', 'numerical error', 'accuracy'],
  },
  {
    id: 'program-variable', term: 'Variable (in a program)',
    def: 'A named place that holds a value. The value can be replaced while the program runs.',
    example: 'Many languages let you write {m:x=x+1}. It means: take the value held in {m:x}, add 1, and put the result back in {m:x}.',
    watch: 'As an equation in algebra, {m:x=x+1} has no solution. In a program the sign is an order to store a value, not a claim that two things are equal.',
    see: ['algorithm', 'loop'], aka: ['assignment', 'equals sign'],
  },
  {
    id: 'loop', term: 'Loop',
    def: 'A part of a program that is repeated, either a set number of times or until some condition is met.',
    example: 'To add the whole numbers from 1 to 100: start a total at 0, then repeat for {m:n=1}, 2, 3 and so on up to 100: add {m:n} to the total.',
    watch: 'A loop that waits for a condition needs a reason why the condition must come true. Without one, it may run for ever.',
    see: ['algorithm', 'halting-problem', 'recursion'], aka: ['repeat', 'infinite loop', 'while loop', 'for loop'],
  },
  {
    id: 'recursion', term: 'Recursion',
    def: 'Solving a problem by solving a smaller case of the same problem, down to a case small enough to answer directly.',
    example: 'For a positive whole number {m:n}, the product {m:n!} is {m:n} times {m:(n-1)!}, and {m:1!=1}. So {m:4!=4*3!=4*3*2!=4*3*2*1=24}.',
    watch: 'It can look as if it goes round in a circle. It does not, as long as each step is smaller and there is a smallest case to stop at. Proof by induction has the same shape.',
    see: ['loop', 'algorithm'], aka: ['recursive', 'recurrence', 'induction'],
  },
  {
    id: 'efficient', term: 'Efficient',
    def: 'Of an algorithm: needing a number of steps that grows slowly as the input gets larger. Often the exact meaning is that the steps are at most some fixed power of the length of the input.',
    example: 'To find a word among a million in alphabetical order, look at the middle one and throw away the half it cannot be in. Repeat. At most 20 looks are needed, because {m:2^20} is more than a million.',
    watch: 'It is not about how fast your computer is. A faster machine does the same steps sooner; a better algorithm needs fewer steps.',
    see: ['algorithm'], aka: ['complexity', 'running time', 'polynomial time', 'binary search'],
  },
  {
    id: 'halting-problem', term: 'Halting problem',
    def: 'The problem of deciding, for any program and any input, whether the program will ever stop. Alan Turing proved that no algorithm can solve it in every case.',
    example: 'For one particular program you may well find a proof that it stops, or that it does not. What cannot exist is a single method that works for all of them.',
    watch: 'It is not a matter of waiting for better computers. It is a theorem about every possible program.',
    see: ['algorithm', 'loop', 'theorem'], aka: ['undecidable', 'Turing machine', 'computability'],
  },
];
