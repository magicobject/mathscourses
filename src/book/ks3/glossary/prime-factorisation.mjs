// One glossary term per file, so a unit PR adds terms without touching a shared file.
export const TERM = {
  term: 'prime factorisation',
  def: 'Writing a number as a product of prime numbers. Every whole number bigger than 1 has exactly one prime factorisation (ignoring order).',
  example: '84 = 2 \u00d7 2 \u00d7 3 \u00d7 7. A factor tree breaks a number into primes step by step.',
  strand: 'n',
  watch: 'Keep splitting until every branch ends in a prime. 1 is not prime, so a branch never ends in 1.',
};
