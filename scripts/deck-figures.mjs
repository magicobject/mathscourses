// The pages' own SVG diagrams as PNG pictures for the lesson slides. The pages style them from public/css/book.css, which a
// picture does not load, so the rules that name a drawing class are copied into each SVG with their variables filled in.

import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { unzlibSync } from 'fflate';
import { plainText } from './book-lib.mjs';

// The pages' font, and a maths font for the root signs and small figures it does not have.
const FONTS = [
  ...['latin', 'latin-ext', 'greek'].flatMap((set) => [400, 700].map((weight) => ['source-sans-3', `source-sans-3-${set}-${weight}-normal.woff`])),
  ['noto-sans-math', 'noto-sans-math-math-400-normal.woff'],
];
// Pixels to a unit of the viewBox: enough for a diagram that fills a projected slide, within a size that keeps the file small.
const PIXELS_PER_UNIT = 4;
const MOST_PIXELS = 1800;
const MARGIN = 6;
// "Not drawn to scale" sits in a far corner of a page's drawing, which would hold the crop wide open. It becomes a caption.
const SCALE_NOTE = /<text\b[^>]*>\s*((?:Sketch, )?[Nn]ot (?:drawn )?to scale)\s*<\/text>/;

/**
 * Where the drawn pixels of an SVG lie, a pixel to a unit. The renderer's own bounding boxes miss shapes inside moved
 * groups and count a viewBox's origin twice, either of which cuts labels off a diagram, so the picture itself is read.
 */
export function inkBounds(svg, options) {
  const { pixels, width, height } = new Resvg(svg, options).render();
  let [left, top, right, bottom] = [width, height, 0, 0];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!pixels[(y * width + x) * 4 + 3]) continue;
      if (x < left) left = x;
      if (x >= right) right = x + 1;
      if (y < top) top = y;
      bottom = y + 1;
    }
  }
  return right ? { left, top, right, bottom } : null;
}

/** The same drawing with its viewBox shrunk to what is drawn, so no slide space goes on a page's margins. */
export function cropped(svg, options) {
  const open = /<svg\b[^>]*>/.exec(svg)?.[0];
  const box = /\sviewBox="([^"]*)"/.exec(open ?? '')?.[1].trim().split(/[\s,]+/).map(Number);
  if (!box) return { svg, width: 360 };
  const sized = (tag, viewBox) => tag.replace(/\s(?:width|height)="[^"]*"/g, '').replace(/\sviewBox="[^"]*"/, ` viewBox="${viewBox.join(' ')}" width="${viewBox[2]}" height="${viewBox[3]}"`);
  const whole = svg.replace(open, sized(open, [box[0], box[1], Math.ceil(box[2]), Math.ceil(box[3])]));
  const ink = inkBounds(whole, options);
  if (!ink) return { svg: whole, width: box[2] };
  const left = Math.max(0, ink.left - MARGIN);
  const top = Math.max(0, ink.top - MARGIN);
  // Whole units, so the picture is the page's drawing sample for sample.
  const width = Math.min(Math.ceil(box[2]), ink.right + MARGIN) - left;
  const height = Math.min(Math.ceil(box[3]), ink.bottom + MARGIN) - top;
  return { svg: svg.replace(open, sized(open, [box[0] + left, box[1] + top, width, height])), width };
}

/** A WOFF 1 font as the plain TrueType/OpenType file the renderer reads. */
export function woffToSfnt(woff) {
  const view = new DataView(woff.buffer, woff.byteOffset, woff.byteLength);
  const count = view.getUint16(12);
  const tables = Array.from({ length: count }, (_, i) => {
    const at = 44 + i * 20;
    const offset = view.getUint32(at + 4);
    const packed = view.getUint32(at + 8);
    const length = view.getUint32(at + 12);
    const bytes = woff.subarray(offset, offset + packed);
    return { tag: view.getUint32(at), checksum: view.getUint32(at + 16), data: packed < length ? unzlibSync(bytes) : bytes };
  });
  const padded = (n) => (n + 3) & ~3;
  const out = new Uint8Array(12 + 16 * count + tables.reduce((n, t) => n + padded(t.data.length), 0));
  const o = new DataView(out.buffer);
  const log = Math.floor(Math.log2(count));
  o.setUint32(0, view.getUint32(4));
  o.setUint16(4, count);
  o.setUint16(6, 2 ** log * 16);
  o.setUint16(8, log);
  o.setUint16(10, count * 16 - 2 ** log * 16);
  let offset = 12 + 16 * count;
  tables.forEach((t, i) => {
    o.setUint32(12 + i * 16, t.tag);
    o.setUint32(16 + i * 16, t.checksum);
    o.setUint32(20 + i * 16, offset);
    o.setUint32(24 + i * 16, t.data.length);
    out.set(t.data, offset);
    offset += padded(t.data.length);
  });
  return out;
}

/** The rules of a style sheet that draw figures, with variables resolved and the `font` shorthand written out. */
export function figureCss(css) {
  const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const variables = new Map();
  for (const [, body] of plain.matchAll(/:root\s*\{([^}]*)\}/g)) {
    for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) if (!variables.has(name)) variables.set(name, value.trim());
  }
  const resolve = (value) => value.replace(/var\((--[\w-]+)(?:,\s*([^()]*))?\)/g, (_, name, fallback) => resolve(variables.get(name) ?? fallback ?? '#0f2440'));
  // Rules inside @media blocks are for screens and printers of particular kinds, not for a picture.
  const topLevel = plain.replace(/@[\w-]+[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
  const rules = [];
  for (const [, selectors, body] of topLevel.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const kept = selectors.split(',').map((s) => s.trim().replace(/^(\.qfig|\.figure)\s+(?=\.)/, ''))
      .filter((s) => /-svg|\.svg-t|\.flipfig|\.fl-|\.qfig \.tri|^\.tri/.test(s) && !/[:[>+~]/.test(s))
      .map((s) => s.replace(/^\.flipfig\s+/, ''));
    if (!kept.length) continue;
    const declarations = resolve(body).replace(/(^|;)\s*font\s*:\s*(\d{3})\s+(\d+px)\s+([^;]+)/g, '$1font-weight:$2;font-size:$3;font-family:$4').trim();
    rules.push(`${kept.join(',')}{${declarations}}`);
  }
  return { css: rules.join('\n'), resolve };
}

/** A tag that names an attribute twice keeps the first, as a browser does; a picture's XML would refuse it. */
export const firstOfEachAttribute = (svg) => svg.replace(/<[a-zA-Z][^<>]*>/g, (tag) => {
  const seen = new Set();
  return tag.replace(/\s([\w:-]+)="[^"]*"/g, (attribute, name) => (seen.has(name) ? '' : (seen.add(name), attribute)));
});

/** A renderer: `render(svgSource)` gives { png, width, height, units, alt, caption }, once per distinct figure. */
export function figureRenderer(root) {
  const require = createRequire(join(root, 'package.json'));
  // The renderer takes font files by path, and the packages ship only web fonts.
  const unpacked = mkdtempSync(join(tmpdir(), 'deck-fonts-'));
  const fontFiles = FONTS.map(([family, name]) => {
    const file = join(unpacked, name.replace('.woff', '.ttf'));
    writeFileSync(file, woffToSfnt(readFileSync(join(require.resolve(`@fontsource/${family}/package.json`), '..', 'files', name))));
    return file;
  });
  const { css, resolve } = figureCss(['style.css', 'book.css'].map((name) => readFileSync(join(root, 'public/css', name), 'utf8')).join('\n'));
  const done = new Map();
  /** A page's SVG made ready to draw on its own: { drawing, fonts, note }. */
  function prepare(source) {
    const note = SCALE_NOTE.exec(source)?.[1] ?? '';
    const drawing = resolve(firstOfEachAttribute(source.replace(SCALE_NOTE, '')))
      .replace(/<svg\b(?![^>]*\sxmlns=)/, '<svg xmlns="http://www.w3.org/2000/svg"')
      .replace(/<svg\b[^>]*>/, (open) => `${open}<style>svg{font-family:'Source Sans 3';fill:#000}\n${css}</style>`)
      // The pages' entities are HTML's; a picture is XML, which knows only five.
      .replace(/&(?!amp;|lt;|gt;|quot;|apos;|#)([a-zA-Z0-9]+);/g, (entity) => `&#${plainText(entity).codePointAt(0) ?? 32};`);
    return { drawing, fonts: { loadSystemFonts: false, fontFiles, defaultFontFamily: 'Source Sans 3' }, note };
  }
  function render(source) {
    if (done.has(source)) return done.get(source);
    const alt = plainText(/<title[^>]*>([\s\S]*?)<\/title>/.exec(source)?.[1] ?? 'Diagram');
    const { drawing, fonts, note } = prepare(source);
    const { svg, width: units } = cropped(drawing, { font: fonts });
    const rendered = new Resvg(svg, {
      fitTo: { mode: 'width', value: Math.round(Math.min(units * PIXELS_PER_UNIT, MOST_PIXELS)) },
      background: 'white',
      font: fonts,
    }).render();
    const figure = { png: new Uint8Array(rendered.asPng()), width: rendered.width, height: rendered.height, units, alt, caption: note && note.charAt(0).toUpperCase() + note.slice(1) };
    done.set(source, figure);
    return figure;
  }
  // For a test that compares a crop with the whole drawing without making every picture.
  render.prepare = prepare;
  return render;
}
