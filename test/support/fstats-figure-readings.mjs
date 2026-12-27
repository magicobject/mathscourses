// Reads the data a Further Statistics figure carries, for the unit tests that check a figure against its page.

/** Every value of data-<name> in a figure, in drawing order, as text. */
export const textDataOf = (svg, name) => [...svg.matchAll(new RegExp(` data-${name}="([^"]*)"`, 'g'))].map((match) => match[1]);

/** The same values as numbers. */
export const numberDataOf = (svg, name) => textDataOf(svg, name).map(Number);

/** The stretches hatched in a density figure, as [from, to] pairs. region: shaded-region, shaded-region-b or shaded-region-other. */
export const hatchedStretchesOf = (svg, region = 'shaded-region') => [...svg.matchAll(new RegExp(`class="${region}" data-from="([^"]*)" data-to="([^"]*)"`, 'g'))].map((match) => [Number(match[1]), Number(match[2])]);

/** The bars of a distribution that has them, as [value, probability] pairs, leaving out the values that cannot happen. */
export const barsOf = (svg) => {
  const [values, probabilities] = [numberDataOf(svg, 'x'), numberDataOf(svg, 'p')];
  return values.map((value, i) => [value, probabilities[i]]).filter(([, probability]) => probability > 0);
};

/** The values whose bars are hatched. */
export const hatchedValuesOf = (svg) => [...svg.matchAll(/<rect[^>]*>/g)].map((match) => match[0]).filter((bar) => bar.includes('data-highlight="true"')).map((bar) => Number(/ data-x="([^"]*)"/.exec(bar)[1]));

/** Is one number within a tolerance of another? */
export const isClose = (value, expected, tolerance = 5e-5) => Math.abs(value - expected) < tolerance;
