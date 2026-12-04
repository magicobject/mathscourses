// One glossary term per file, so a unit PR adds terms without touching a shared file.
export const TERM = {
  term: 'standard form',
  def: 'A way to write a very large or very small number as A × 10^n, where A is at least 1 and less than 10, and n is a whole number.',
  example: '52,000 = 5.2 × 10^4 and 0.0031 = 3.1 × 10^-3.',
  strand: 'n',
  watch: 'A must be at least 1 and less than 10. 52 × 10^3 is the right size, but it is not in standard form.',
};
