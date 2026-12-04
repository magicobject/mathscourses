// One glossary term per file, so a unit PR adds terms without touching a shared file.
export const TERM = {
  term: 'multiplier',
  def: 'The number you multiply by to do a percentage change in one step. A 15% increase has a multiplier of 1.15. A 15% decrease has a multiplier of 0.85.',
  example: 'Increase £200 by 15%: £200 × 1.15 = £230.',
  strand: 'r',
  watch: 'The multiplier for an increase is more than 1. For a decrease it is less than 1.',
};
