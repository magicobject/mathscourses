// Tidies the numbers on a graph's axes where the larger phone text makes them collide. Not a set of pictures (no FIGS).

/** Removes the "O" at the origin, and any tick label that a tick format has left blank. */
export const withoutOriginLabel = (svg) => svg.replace(/<text class="svg-t small"[^>]*>O?<\/text>/g, '');

/** A tick format that leaves -1 unnumbered, where it would run into the label beside the origin. */
export const unlabelledMinusOne = (value) => (value === -1 ? '' : String(value));
