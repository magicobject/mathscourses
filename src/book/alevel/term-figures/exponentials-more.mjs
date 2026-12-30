// More pictures for exponentials-and-logarithms glossary terms (hover pop-up and glossary page): { '<term-id>': '<svg ...>' }.
// Keys must be ids of terms in ../glossary/exponentials.mjs. Graphs are drawn from their functions with graph() and equal();
// the logarithm laws are drawn as bars whose LENGTHS are the logarithms, so the picture is true to scale.
import { frame, clearGraph as graph, clearEqual as equal, equal as plainEqual, opts, text, rect, arrow, TINT } from './draw.mjs';
import { label } from '../figure-lib.mjs';

const E = Math.E;
const ALT = 'fill:var(--strand,var(--navy))';

/** A row of bars drawn to scale: `parts` = [{ length, text, fill }], starting at pixel x, `unit` pixels per unit of length. */
function bars(y, x, unit, parts) {
  let s = '';
  let at = x;
  for (const part of parts) {
    const w = part.length * unit;
    s += rect(at, y, w, 62, { fill: part.fill ?? TINT, rx: 0 }) + text(at + w / 2, y + 38, part.text, { cls: part.cls ?? 'small' });
    at += w;
  }
  return s;
}

function baseNumber() {
  const big = (y, inner) => `<text class="svg-t big" x="260" y="${y}" text-anchor="middle" style="font-size:54px">${inner}</text>`;
  const z = '\u200b';
  const body = big(120, `<tspan style="${ALT}">2</tspan>${label('^5 = 32')}`)
    + big(250, `log<tspan dy="0.35em" font-size="72%" style="${ALT}">2</tspan><tspan dy="-0.35em">${z}</tspan> 32 = 5`)
    + text(260, 322, 'the same base, 2, in both', { cls: 'alt' });
  return frame('base-number', 'The base of a power and of a logarithm', 'Two lines of writing. The first is 2 to the power 5 equals 32, with the 2 highlighted. The second is log to the base 2 of 32 equals 5, with the small 2 highlighted. Both highlighted numbers are the base, and it is the same number.', body, { height: 350 });
}

function commonLogarithm() {
  const values = ['0.01', '0.1', '1', '10', '100', '1000'];
  const logs = ['\u22122', '\u22121', '0', '1', '2', '3'];
  let body = text(14, 36, 'number', { cls: 'small', anchor: 'start' }) + text(14, 292, 'log_10 of each number is underneath it', { cls: 'small alt', anchor: 'start' });
  values.forEach((v, i) => {
    const x = 68 + i * 77;
    body += rect(x - 34, 52, 68, 52, { fill: TINT }) + text(x, 87, v, { cls: 'small' });
    body += arrow(x, 112, x, 188, { width: 3 });
    body += rect(x - 34, 196, 68, 52, { fill: TINT }) + text(x, 231, logs[i], { cls: 'alt' });
  });
  body += text(260, 316, 'each step of 10 in the number', { cls: 'small' }) + text(260, 344, 'is a step of 1 in the logarithm', { cls: 'small' });
  return frame('common-logarithm', 'Common logarithms of powers of ten', 'Two rows of boxes joined by arrows. The top row holds 0.01, 0.1, 1, 10, 100 and 1000, each ten times the one before. The bottom row holds their base 10 logarithms: minus 2, minus 1, 0, 1, 2 and 3, each one more than the one before.', body, { height: 350 });
}

function logProductLaw() {
  const unit = 200;
  const l4 = Math.log10(4);
  const l25 = Math.log10(25);
  const body = text(260, 36, 'lengths are the logarithms', { cls: 'small' })
    + bars(60, 55, unit, [{ length: l4, text: 'log 4' }, { length: l25, text: 'log 25', fill: 'var(--paper)' }])
    + text(260, 160, 'put end to end', { cls: 'small' })
    + bars(180, 55, unit, [{ length: l4 + l25, text: 'log 100 = 2', cls: 'alt' }])
    + text(260, 290, 'log 4 + log 25 = log (4 \u00d7 25)', { cls: 'alt' })
    + text(260, 326, '0.602 + 1.398 = 2', { cls: 'small' });
  return frame('log-product-law', 'Adding logarithms multiplies the numbers', 'Two rows of bars drawn to scale, with lengths equal to base 10 logarithms. The top row has a short bar for log 4, which is 0.602, followed by a longer bar for log 25, which is 1.398. Below, one bar as long as the two together is labelled log 100, which is 2. So log 4 plus log 25 equals log of 4 times 25.', body, { height: 350 });
}

function logQuotientLaw() {
  const unit = 70;
  const l40 = Math.log2(40);
  const l5 = Math.log2(5);
  const body = text(260, 36, 'lengths are base 2 logarithms', { cls: 'small' })
    + bars(60, 70, unit, [{ length: l40, text: 'log\u2082 40 \u2248 5.32' }])
    + text(260, 160, 'take away the log\u2082 5 part', { cls: 'small' })
    + bars(180, 70, unit, [{ length: l5, text: 'log\u2082 5 \u2248 2.32', fill: 'var(--paper)' }, { length: l40 - l5, text: 'log\u2082 8 = 3', cls: 'alt' }])
    + text(260, 290, 'log\u2082 40 \u2212 log\u2082 5 = log\u2082 (40 \u00f7 5)', { cls: 'alt' })
    + text(260, 326, '5.32 \u2212 2.32 = 3', { cls: 'small' });
  return frame('log-quotient-law', 'Subtracting logarithms divides the numbers', 'Two rows of bars drawn to scale, with lengths equal to base 2 logarithms. The top bar is the whole of log 40, about 5.32. Below, the same length is split into a bar for log 5, about 2.32, and what is left, labelled log 8, which is 3. So log 40 minus log 5 equals log of 40 over 5.', body, { height: 350 });
}

function logPowerLaw() {
  const unit = 200;
  const l5 = Math.log10(5);
  const body = text(260, 36, 'lengths are the logarithms', { cls: 'small' })
    + bars(60, 50, unit, [{ length: l5, text: 'log 5' }, { length: l5, text: 'log 5', fill: 'var(--paper)' }, { length: l5, text: 'log 5' }])
    + text(260, 160, 'three of them end to end', { cls: 'small' })
    + bars(180, 50, unit, [{ length: 3 * l5, text: 'log (5\u00b3) = 3 log 5', cls: 'alt' }])
    + text(260, 290, 'log 5 + log 5 + log 5 = 3 log 5', { cls: 'alt' })
    + text(260, 326, 'the power comes down to the front', { cls: 'small' });
  return frame('log-power-law', 'A power comes down in front of the logarithm', 'Two rows of bars drawn to scale with lengths equal to base 10 logarithms. The top row has three equal bars, each labelled log 5, side by side. Below, a single bar as long as the three together is labelled log of 5 cubed, which is 3 times log 5. Raising to the power 3 multiplies the logarithm by 3.', body, { height: 350 });
}

// Drawn without outlined labels: no clear position exists, and a line touching a label is the smaller fault.
function logExpInverse() {
  const p = plainEqual({ xmin: -4, xmax: 7, cy: 1.5, xstep: 1, ystep: 1 });
  p.line(-4, -4, 7, 7, { cls: 'guide' });
  p.curve(Math.exp);
  p.curve(Math.log, { from: 0.01, cls: 'curve-b' });
  p.point(0, 1, { label: '(0, 1)', dx: -10, dy: -12, anchor: 'end' }).point(1, 0, { label: '(1, 0)', dx: 14, dy: 56, anchor: 'start' });
  p.point(1, E, { label: '(1, e)', dx: 14, dy: -4, anchor: 'start' }).point(E, 1, { label: '(e, 1)', dx: 14, dy: 28, anchor: 'start' });
  p.text(-3.9, 0.75, 'y = e^x', { cls: 'alt', anchor: 'start' }).text(5.6, 2.2, 'y = ln x', { anchor: 'middle' });
  return p.svg(opts('log-exp-inverse', 'Logarithm and exponential undo each other', 'The curves y equals e to the x (solid) and y equals ln x (dashed), with the dotted line y equals x between them. Each curve is the mirror image of the other in that line: the points (0, 1) and (1, 0) swap, and so do (1, e) and (e, 1). Taking a logarithm undoes raising to a power.'));
}

function linearising() {
  // 440 wide, so that the power in y = a x^n stays readable in the pop-up.
  const p = graph({ xmin: -1, xmax: 2.4, ymin: -1, ymax: 5.5, xstep: 1, ystep: 2, xlabel: 'log x', ylabel: 'log y', width: 440, height: 440, right: 84, origin: false });
  const f = (x) => 2 * x + Math.log10(3);
  p.curve(f);
  p.point(0, Math.log10(3)).text(0, Math.log10(3), 'log a', { cls: 'small', anchor: 'end', dx: -14, dy: -2 });
  p.line(0.8, f(0.8), 1.8, f(0.8), { cls: 'guide' }).line(1.8, f(0.8), 1.8, f(1.8), { cls: 'guide' });
  p.text(1.3, f(0.8), 'across 1', { cls: 'small', dy: 30 }).text(1.8, (f(0.8) + f(1.8)) / 2, 'up n', { cls: 'small', anchor: 'start', dx: 12 });
  p.text(0.15, 4.9, 'y = a x^n', { cls: 'alt big', anchor: 'start' });
  return p.svg(opts('linearising', 'Logs turn a power law into a straight line', 'A graph with log x across and log y up. The relation y equals a times x to the power n, for example y equals 3 x squared, becomes a straight line. Its gradient is n, shown by a dashed step of 1 across and n up, and it crosses the vertical axis at log a, which is marked.'));
}

function initialValue() {
  const p = graph({ xmin: -0.5, xmax: 5, ymin: -100, ymax: 800, xstep: 1, ystep: 200, xlabel: 't', ylabel: 'N' });
  p.curve((t) => 100 * 1.5 ** t, { from: 0 });
  p.point(0, 100, { label: 'start: 100', dx: 14, dy: -48, anchor: 'start' });
  p.text(1.6, 600, 'N = 100 \u00d7 1.5^t', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('initial-value', 'The initial value', 'The graph of N equals 100 times 1.5 to the power t, for t from 0 upwards. It starts at the marked point (0, 100), where it meets the vertical axis: that height, 100, is the initial value. The curve then rises faster and faster.'));
}

function rateConstant() {
  const p = graph({ xmin: -0.5, xmax: 6, ymin: -20, ymax: 320, xstep: 1, ystep: 100, xlabel: 't', ylabel: 'P' });
  p.curve((t) => 50 * Math.exp(0.3 * t), { from: 0 });
  p.curve((t) => 50 * Math.exp(-0.3 * t), { from: 0, cls: 'curve-b' });
  p.point(0, 50, {});
  p.text(2.6, 215, 'k = 0.3: growth', { cls: 'alt', anchor: 'end' });
  p.text(3.6, 62, 'k = \u22120.3: decay', { anchor: 'start', dy: 0 });
  return p.svg(opts('rate-constant', 'The rate constant sets growth or decay', 'Two curves from the same starting point (0, 50). The solid curve, P equals 50 e to the 0.3t, has a positive rate constant k equal to 0.3 and rises faster and faster. The dashed curve, P equals 50 e to the minus 0.3t, has k equal to minus 0.3 and falls towards the axis.'));
}

function limitingValue() {
  const p = graph({ xmin: -1, xmax: 10, ymin: -10, ymax: 110, xstep: 2, ystep: 20, xlabel: 't', ylabel: 'P' });
  p.line(0, 20, 10, 20, { cls: 'curve-b' }); // from the y-axis, so that it does not run through the 20 there
  p.curve((t) => 20 + 80 * Math.exp(-0.5 * t), { from: 0 });
  p.text(9.8, 7, 'limiting value 20', { cls: 'alt', anchor: 'end' });
  // Set larger than the other words, so that the small raised power can still be read on a phone.
  p.raw(text(p.X(9.9), p.Y(92), 'P = 20 + 80e^(-0.5t)', { cls: 'alt', anchor: 'end', size: 34 }));
  return p.svg(opts('limiting-value', 'A limiting value', 'The curve P equals 20 plus 80 e to the minus 0.5t. It starts at 100 and falls, getting closer and closer to a dashed horizontal line at 20 without ever touching it. That level, 20, is the limiting value.'));
}

function logArgument() {
  const p = graph({ xmin: -2, xmax: 4, ymin: -4, ymax: 3, xstep: 1, ystep: 1 });
  const a = -2 / 3;
  p.vline(a);
  p.curve((x) => Math.log(3 * x + 2), { from: a + 0.0005, samples: 600 });
  p.line(a, 0, 4, 0, { cls: 'curve' });
  p.point(a, 0, { open: true, label: 'x = \u22122/3', dx: -10, dy: 60, anchor: 'end' });
  p.text(0.8, -2.2, 'argument 3x + 2', { cls: 'alt small', anchor: 'start' }).text(0.8, -3.0, 'must be > 0', { cls: 'alt small', anchor: 'start' });
  p.text(1.5, 0.8, 'y = ln(3x + 2)', { cls: 'alt', anchor: 'start' });
  return p.svg(opts('log-argument', 'The argument of a logarithm must be positive', 'The graph of y equals ln of 3x plus 2. A dashed vertical line at x equals minus 2 over 3 is where the argument 3x plus 2 equals 0. The curve exists only to the right of this line, where the argument is positive, and plunges downwards as it approaches the line. The part of the x-axis where the curve exists is drawn thick, starting at an open circle.'));
}

function takingLogs() {
  // 440 wide, so that the power in y = 3^x stays readable in the pop-up. y = 20 is named on its line, not on the axis.
  const p = graph({ xmin: -1, xmax: 4, ymin: -4, ymax: 40, xstep: 1, ystep: 10, width: 440, height: 400, bottom: 90, origin: false, ytickFormat: (v) => (v === 20 ? '' : String(v)) });
  const x = Math.log(20) / Math.log(3);
  p.curve((t) => 3 ** t);
  p.hline(20, { cls: 'curve-b' });
  p.line(x, 0, x, 20, { cls: 'guide' });
  // the drop line carries on below the axis, to the value it gives
  p.raw(`<line class="guide" x1="${p.X(x).toFixed(2)}" y1="${p.Y(0).toFixed(2)}" x2="${p.X(x).toFixed(2)}" y2="${(p.Y(0) + 44).toFixed(2)}"/>`);
  p.point(x, 20, { label: '', dx: 0 });
  p.text(x, 0, 'x = ln 20 / ln 3', { cls: 'alt small', anchor: 'middle', dy: 66 });
  p.text(0.25, 20, 'y = 20', { cls: 'small', anchor: 'start', dy: -12 });
  p.text(2.6, 30, 'y = 3^x', { cls: 'alt big', anchor: 'end' });
  return p.svg(opts('taking-logs', 'Solving 3 to the x equals 20', 'The curve y equals 3 to the power x and the dashed horizontal line y equals 20. They cross at a marked point, and a dotted line drops from it to the x-axis. Taking logarithms of both sides gives the x value at the crossing: x equals ln 20 over ln 3.'));
}

export const FIGS = {
  'base-number': baseNumber(),
  'common-logarithm': commonLogarithm(),
  'log-product-law': logProductLaw(),
  'log-quotient-law': logQuotientLaw(),
  'log-power-law': logPowerLaw(),
  'log-exp-inverse': logExpInverse(),
  linearising: linearising(),
  'initial-value': initialValue(),
  'rate-constant': rateConstant(),
  'limiting-value': limitingValue(),
  'log-argument': logArgument(),
  'taking-logs': takingLogs(),
};
