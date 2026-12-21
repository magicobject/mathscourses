// The Big Ideas interactive pieces (docs/big-ideas-plan.md, Stage 3): a square builder for the odd-numbers page and a
// number maker for the biggest-prime page. Each is an addition to a page that already makes its point in words and a
// picture: without JavaScript the page still works. Nothing is stored, sent or timed. All text is set with textContent.

import {
  MAX_SQUARE_LAYERS,
  NUMBER_MAKER_PRIMES,
  describeEuclidNumber,
  describeProductStep,
  describeSquare,
  euclidNumber,
  factorsAsProduct,
  joinWithAnd,
  layerOfSquare,
} from './big-ideas-logic.mjs';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
/** The same five pale colours as the figure on the odd-numbers page; neighbouring layers never share one. */
const LAYER_COLOURS = Object.freeze(['#ffe3cc', '#d6f5df', '#d8e8ff', '#efdfff', '#ffe9a8']);
const SQUARE_SIZE = 30;
const SQUARE_MARGIN = 8;

function element(tagName, attributes = {}, text = '') {
  const created = document.createElement(tagName);
  for (const [name, value] of Object.entries(attributes)) created.setAttribute(name, value);
  if (text) created.textContent = text;
  return created;
}

function svgElement(tagName, attributes = {}, text = '') {
  const created = document.createElementNS(SVG_NAMESPACE, tagName);
  for (const [name, value] of Object.entries(attributes)) created.setAttribute(name, String(value));
  if (text) created.textContent = text;
  return created;
}

/** Draws the square of `layerCount` layers into the svg, replacing what was there. */
function drawSquare(svg, layerCount) {
  const side = SQUARE_MARGIN * 2 + SQUARE_SIZE * MAX_SQUARE_LAYERS;
  svg.setAttribute('viewBox', `0 0 ${side} ${side}`);
  svg.replaceChildren();
  for (let rowIndex = 0; rowIndex < layerCount; rowIndex += 1) {
    for (let columnIndex = 0; columnIndex < layerCount; columnIndex += 1) {
      const layer = layerOfSquare(rowIndex, columnIndex);
      const x = SQUARE_MARGIN + columnIndex * SQUARE_SIZE;
      const y = SQUARE_MARGIN + rowIndex * SQUARE_SIZE;
      svg.append(
        svgElement('rect', { x, y, width: SQUARE_SIZE, height: SQUARE_SIZE, fill: LAYER_COLOURS[(layer - 1) % LAYER_COLOURS.length], stroke: '#1d1b2e', 'stroke-width': 1 }),
        svgElement('text', { x: x + SQUARE_SIZE / 2, y: y + SQUARE_SIZE / 2 + 5.5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: '#1d1b2e' }, String(layer)),
      );
    }
  }
}

/** Ids must be unique on a page, so each piece takes a number from here. */
let pieceCounter = 0;
const nextPieceId = () => {
  pieceCounter += 1;
  return `bi-piece-${pieceCounter}`;
};

/**
 * The square builder: a slider for the number of layers, the square it makes, and the sum in words. The sentence is the
 * one live region (it is filled in before it is attached, so loading the page announces nothing); the slider carries its
 * value as aria-valuetext, and the picture has a fixed label because screen readers do not announce a changed label.
 */
export function mountSquareBuilder(container) {
  const sliderId = `${nextPieceId()}-layers`;
  const label = element('label', { for: sliderId }, 'How many layers?');
  const layerCount = element('span', { class: 'bi-count', 'aria-hidden': 'true' });
  const slider = element('input', { type: 'range', id: sliderId, min: 1, max: MAX_SQUARE_LAYERS, step: 1, value: 3 });
  const svg = svgElement('svg', {
    role: 'img',
    width: SQUARE_MARGIN * 2 + SQUARE_SIZE * MAX_SQUARE_LAYERS,
    height: SQUARE_MARGIN * 2 + SQUARE_SIZE * MAX_SQUARE_LAYERS,
    class: 'bi-square-svg',
    'aria-label': 'A square built from L-shaped layers. Each small square shows the number of its layer. The sentence below gives the total.',
  });
  const says = element('p', { class: 'bi-says', role: 'status' });
  const render = () => {
    const layers = Number(slider.value);
    drawSquare(svg, layers);
    layerCount.textContent = String(layers);
    slider.setAttribute('aria-valuetext', `${layers} ${layers === 1 ? 'layer' : 'layers'}`);
    says.textContent = describeSquare(layers);
  };
  render();
  slider.addEventListener('input', render);
  const controls = element('div', { class: 'bi-controls' });
  controls.append(label, layerCount, slider);
  container.replaceChildren(controls, svg, says);
}

/**
 * The number maker: tick primes, see their product plus 1, and the prime factors that are not on the list. The steps are
 * plain content that is rewritten on each change; one separate status line speaks the whole result once per change.
 */
export function mountNumberMaker(container) {
  const pieceId = nextPieceId();
  const fieldset = element('fieldset', { class: 'bi-primes' });
  fieldset.append(element('legend', {}, 'Tick the primes for your list'));
  const checkboxes = NUMBER_MAKER_PRIMES.map((prime) => {
    const checkbox = element('input', { type: 'checkbox', id: `${pieceId}-prime-${prime}`, value: prime });
    checkbox.checked = prime <= 5;
    const choice = element('label', { class: 'bi-prime' });
    choice.append(checkbox, element('span', {}, String(prime)));
    fieldset.append(choice);
    return checkbox;
  });
  const steps = element('ol', { class: 'bi-steps' });
  const status = element('p', { class: 'bi-sr-only', role: 'status', 'aria-atomic': 'true' });
  const render = (announce) => {
    const chosen = checkboxes.filter((checkbox) => checkbox.checked).map((checkbox) => Number(checkbox.value));
    steps.replaceChildren();
    if (announce) status.textContent = describeEuclidNumber(chosen);
    if (chosen.length === 0) {
      steps.append(element('li', {}, describeEuclidNumber(chosen)));
      return;
    }
    const { product, euclid, factors, newPrimeFactors, isPrime } = euclidNumber(chosen);
    steps.append(
      element('li', {}, describeProductStep(chosen)),
      element('li', {}, `Add 1: ${product} + 1 = ${euclid}.`),
      element('li', {}, isPrime ? `${euclid} is itself a prime.` : `Break it into primes: ${euclid} = ${factorsAsProduct(factors)}.`),
      element('li', { class: 'bi-result' }, `Not on your list: ${joinWithAnd(newPrimeFactors)}.`),
    );
  };
  fieldset.addEventListener('change', () => render(true));
  render(false);
  container.replaceChildren(fieldset, steps, status);
}

const MOUNTS = { 'square-builder': mountSquareBuilder, 'number-maker': mountNumberMaker };

/** Finds every `[data-bi]` placeholder on the page and mounts the piece it names; an unknown name is left as it is. */
export function mountAll(root = document) {
  for (const container of root.querySelectorAll('[data-bi]')) {
    const mount = MOUNTS[container.getAttribute('data-bi')];
    if (mount) mount(container);
  }
}

if (typeof document !== 'undefined') mountAll();
