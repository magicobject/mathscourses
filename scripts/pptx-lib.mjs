// A small PowerPoint (.pptx) writer for the lesson slides: titles, paragraphs, pictures and speaker notes, nothing else.
// The bytes depend only on the input (fixed dates, no ids from the clock), so a rebuild changes nothing that did not change.

import { strToU8, zipSync } from 'fflate';

export const SLIDE = Object.freeze({ width: 12192000, height: 6858000 });
const EMU_PER_PT = 12700;
const NAVY = '0F2440';

const xml = (text) => String(text)
  .replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PML = 'application/vnd.openxmlformats-officedocument.presentationml';

/** "x^2" and "10^(n+1)" as [{ text, sup }] runs, so powers print raised. */
export function runsOf(text) {
  const runs = [];
  let last = 0;
  for (const m of String(text).matchAll(/\^(\([^()]*\)|[\u2212-]?(?:\d+|[a-z]))|_\{([^{}]*)\}/g)) {
    if (m.index > last) runs.push({ text: text.slice(last, m.index), sup: false });
    runs.push(m[1] === undefined ? { text: m[2], sup: false, sub: true } : { text: m[1].replace(/^\((.*)\)$/, '$1'), sup: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) runs.push({ text: text.slice(last), sup: false });
  return runs;
}

const runXml = (run, { size, bold, color }) => `<a:r><a:rPr lang="en-GB" sz="${size * 100}"${bold ? ' b="1"' : ''}${run.sup ? ' baseline="30000"' : ''}${run.sub ? ' baseline="-25000"' : ''} dirty="0"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill></a:rPr><a:t>${xml(run.text)}</a:t></a:r>`;

/** One paragraph: { text, size, bold, color, bullet, label } (label is a bold lead-in such as "A"). */
function paragraphXml({ text, size = 24, bold = false, color = NAVY, bullet = false, label = '' }) {
  const indent = bullet ? ' marL="342900" indent="-342900"' : ' marL="0" indent="0"';
  const mark = bullet ? '<a:buChar char="&#8226;"/>' : '<a:buNone/>';
  const lead = label ? runXml({ text: `${label}  `, sup: false }, { size, bold: true, color }) : '';
  return `<a:p><a:pPr${indent}><a:spcBef><a:spcPts val="${Math.round(size * 40)}"/></a:spcBef>${mark}</a:pPr>${lead}${runsOf(text).map((r) => runXml(r, { size, bold, color })).join('')}</a:p>`;
}

/** The largest size (points) at which the paragraphs fit a box of this size in EMU: a cautious estimate from their length. */
export function fitSize(paragraphs, { width, height }, sizes = [28, 24, 22, 20, 18, 16, 14, 12]) {
  const fits = (size) => {
    const perLine = Math.max(8, Math.floor(width / EMU_PER_PT / (size * 0.52)));
    const lines = paragraphs.reduce((n, p) => n + Math.max(1, Math.ceil((p.text.length + (p.label?.length ?? 0) + 2) / perLine)), 0);
    return (lines * size * 1.2 + paragraphs.length * size * 0.4) * EMU_PER_PT <= height;
  };
  return sizes.find(fits) ?? sizes.at(-1);
}

const boxXml = (id, name, { x, y, width, height }, body, anchor = 't') => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${width}" cy="${height}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr wrap="square" anchor="${anchor}"><a:normAutofit/></a:bodyPr><a:lstStyle/>${body}</p:txBody></p:sp>`;

const titleXml = (title) => `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr><a:normAutofit/></a:bodyPr><a:lstStyle/><a:p>${runsOf(title).map((r) => runXml(r, { size: title.length > 55 ? 26 : 32, bold: true, color: NAVY })).join('')}</a:p></p:txBody></p:sp>`;

const pictureXml = (id, rel, alt, { x, y, width, height }) => `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="Diagram ${id}" descr="${xml(alt)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rel}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${width}" cy="${height}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;

const BODY = Object.freeze({ x: 609600, y: 1524000, width: 10972800, height: 4876800 });
const PICTURE_AREA = Object.freeze({ x: 7315200, y: 1600200, width: 4267200, height: 4572000 });

/** Where a picture of this pixel size goes: centred in the right-hand column, no more than twice as tall as it is drawn. */
function place({ width, height }) {
  const scale = Math.min(PICTURE_AREA.width / width, PICTURE_AREA.height / height);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);
  return { x: PICTURE_AREA.x + Math.round((PICTURE_AREA.width - w) / 2), y: PICTURE_AREA.y, width: w, height: h };
}

const ROW_HEIGHT = 420000;

/** A native table, its first row bold, with its caption as the name a screen reader gets. */
function tableXml(id, { caption, rows }, { x, y, width }) {
  const columns = Math.max(...rows.map((r) => r.length));
  const size = columns > 6 || rows.length > 6 ? 14 : 18;
  // The first column usually holds the row's name, so it is twice as wide as the others.
  const unit = Math.floor(width / (columns + 1));
  const widths = Array.from({ length: columns }, (_, i) => (i === 0 ? unit * 2 : unit));
  const line = (side) => `<a:${side} w="12700"><a:solidFill><a:srgbClr val="${NAVY}"/></a:solidFill></a:${side}>`;
  const cell = (value, bold) => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr algn="ctr"/>${runsOf(value).map((r) => runXml(r, { size, bold, color: NAVY })).join('')}</a:p></a:txBody><a:tcPr marL="45720" marR="45720" anchor="ctr">${['lnL', 'lnR', 'lnT', 'lnB'].map(line).join('')}<a:noFill/></a:tcPr></a:tc>`;
  const body = rows.map((row, r) => `<a:tr h="${ROW_HEIGHT}">${widths.map((_, i) => cell(row[i] ?? '', r === 0 || i === 0)).join('')}</a:tr>`).join('');
  return `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="Table" descr="${xml(caption)}"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${width}" cy="${rows.length * ROW_HEIGHT}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1"/><a:tblGrid>${widths.map((w) => `<a:gridCol w="${w}"/>`).join('')}</a:tblGrid>${body}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
}

const tree = (shapes) => `<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${shapes}</p:spTree></p:cSld>`;

function slideXml(slide, imageRel) {
  const paragraphs = slide.body ?? [];
  const column = slide.image ? { ...BODY, width: PICTURE_AREA.x - BODY.x - 228600 } : BODY;
  // A table goes under the text, which gets whatever height is left (at least a third of the slide's body).
  const tableHeight = slide.table ? Math.min(slide.table.rows.length * ROW_HEIGHT + 152400, Math.round((BODY.height * 2) / 3)) : 0;
  const box = { ...column, height: BODY.height - tableHeight };
  const size = fitSize(paragraphs, box);
  const text = paragraphs.length ? boxXml(3, 'Text', box, paragraphs.map((p) => paragraphXml({ size, ...p })).join('')) : '';
  const picture = slide.image ? pictureXml(4, imageRel, slide.image.alt, place(slide.image)) : '';
  const table = slide.table ? tableXml(5, slide.table, { x: column.x, y: box.y + box.height + 76200, width: column.width }) : '';
  return `${HEAD}<p:sld ${NS}>${tree(titleXml(slide.title) + text + table + picture)}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
}

const notesXml = (notes) => `${HEAD}<p:notes ${NS}>${tree(`<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide image"/><p:cNvSpPr/><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr/></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes"/><p:cNvSpPr/><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${notes.map((line) => `<a:p>${runsOf(line).map((r) => runXml(r, { size: 12, color: '000000' })).join('')}</a:p>`).join('')}</p:txBody></p:sp>`)}</p:notes>`;

const relsXml = (rels) => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.map(([id, type, target]) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`).join('')}</Relationships>`;

const CLR_MAP = 'bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"';

function themeXml() {
  const colour = (name, value) => `<a:${name}><a:srgbClr val="${value}"/></a:${name}>`;
  const colours = [['dk1', '000000'], ['lt1', 'FFFFFF'], ['dk2', NAVY], ['lt2', 'F7F4EC'], ['accent1', NAVY], ['accent2', 'C9A227'], ['accent3', '1E7A46'], ['accent4', 'AD1F5C'], ['accent5', '6B3FA0'], ['accent6', 'B45309'], ['hlink', '0B5CAD'], ['folHlink', '6B3FA0']];
  const font = '<a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/>';
  const fill = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
  const line = `<a:ln w="9525">${fill}</a:ln>`;
  const effect = '<a:effectStyle><a:effectLst/></a:effectStyle>';
  return `${HEAD}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Lesson"><a:themeElements><a:clrScheme name="Lesson">${colours.map(([n, v]) => colour(n, v)).join('')}</a:clrScheme><a:fontScheme name="Lesson"><a:majorFont>${font}</a:majorFont><a:minorFont>${font}</a:minorFont></a:fontScheme><a:fmtScheme name="Lesson"><a:fillStyleLst>${fill.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${line.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${effect.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${fill.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`;
}

const placeholder = (id, name, ph, { x, y, width, height }) => `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr/><p:nvPr><p:ph ${ph}/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${width}" cy="${height}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="en-GB"/></a:p></p:txBody></p:sp>`;
const TITLE_BOX = { x: 609600, y: 274638, width: 10972800, height: 1143000 };

function fixedParts() {
  return {
    'ppt/theme/theme1.xml': themeXml(),
    'ppt/theme/theme2.xml': themeXml(),
    'ppt/slideMasters/slideMaster1.xml': `${HEAD}<p:sldMaster ${NS}>${tree(placeholder(2, 'Title', 'type="title"', TITLE_BOX) + placeholder(3, 'Text', 'type="body" idx="1"', BODY))}<p:clrMap ${CLR_MAP}/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`,
    'ppt/slideMasters/_rels/slideMaster1.xml.rels': relsXml([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']]),
    'ppt/slideLayouts/slideLayout1.xml': `${HEAD}<p:sldLayout ${NS} type="obj">${tree(placeholder(2, 'Title', 'type="title"', TITLE_BOX))}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`,
    'ppt/slideLayouts/_rels/slideLayout1.xml.rels': relsXml([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']]),
    'ppt/notesMasters/notesMaster1.xml': `${HEAD}<p:notesMaster ${NS}>${tree(placeholder(2, 'Slide image', 'type="sldImg"', { x: 381000, y: 685800, width: 6096000, height: 3429000 }) + placeholder(3, 'Notes', 'type="body" idx="1"', { x: 685800, y: 4343400, width: 5486400, height: 4114800 }))}<p:clrMap ${CLR_MAP}/></p:notesMaster>`,
    'ppt/notesMasters/_rels/notesMaster1.xml.rels': relsXml([['rId1', 'theme', '../theme/theme2.xml']]),
  };
}

const ZIP_DATE = new Date(Date.UTC(2020, 0, 1, 12));

/**
 * A .pptx file.
 * @param {{ title: string, slides: { title: string, body?: object[], notes?: string[], image?: { png: Uint8Array, width: number, height: number, alt: string } }[] }} deck
 * @returns {Uint8Array}
 */
export function writePptx({ title, slides }) {
  const parts = fixedParts();
  const media = new Map();
  const overrides = [
    ['ppt/presentation.xml', `${PML}.presentation.main+xml`],
    ['ppt/slideMasters/slideMaster1.xml', `${PML}.slideMaster+xml`],
    ['ppt/slideLayouts/slideLayout1.xml', `${PML}.slideLayout+xml`],
    ['ppt/notesMasters/notesMaster1.xml', `${PML}.notesMaster+xml`],
    ['ppt/theme/theme1.xml', 'application/vnd.openxmlformats-officedocument.theme+xml'],
    ['ppt/theme/theme2.xml', 'application/vnd.openxmlformats-officedocument.theme+xml'],
    ['docProps/core.xml', 'application/vnd.openxmlformats-package.core-properties+xml'],
    ['docProps/app.xml', 'application/vnd.openxmlformats-officedocument.extended-properties+xml'],
  ];

  slides.forEach((slide, i) => {
    const n = i + 1;
    const rels = [['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml']];
    if (slide.image) {
      if (!media.has(slide.image.png)) media.set(slide.image.png, `image${media.size + 1}.png`);
      rels.push(['rId2', 'image', `../media/${media.get(slide.image.png)}`]);
    }
    if (slide.notes?.length) {
      rels.push(['rId3', 'notesSlide', `../notesSlides/notesSlide${n}.xml`]);
      parts[`ppt/notesSlides/notesSlide${n}.xml`] = notesXml(slide.notes);
      parts[`ppt/notesSlides/_rels/notesSlide${n}.xml.rels`] = relsXml([['rId1', 'notesMaster', '../notesMasters/notesMaster1.xml'], ['rId2', 'slide', `../slides/slide${n}.xml`]]);
      overrides.push([`ppt/notesSlides/notesSlide${n}.xml`, `${PML}.notesSlide+xml`]);
    }
    parts[`ppt/slides/slide${n}.xml`] = slideXml(slide, 'rId2');
    parts[`ppt/slides/_rels/slide${n}.xml.rels`] = relsXml(rels);
    overrides.push([`ppt/slides/slide${n}.xml`, `${PML}.slide+xml`]);
  });

  parts['ppt/presentation.xml'] = `${HEAD}<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId2"/></p:notesMasterIdLst><p:sldIdLst>${slides.map((_, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 4}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${SLIDE.width}" cy="${SLIDE.height}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`;
  parts['ppt/_rels/presentation.xml.rels'] = relsXml([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'notesMaster', 'notesMasters/notesMaster1.xml'], ['rId3', 'theme', 'theme/theme1.xml'], ...slides.map((_, i) => [`rId${i + 4}`, 'slide', `slides/slide${i + 1}.xml`])]);
  parts['docProps/core.xml'] = `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${xml(title)}</dc:title><dc:creator>Maths Courses</dc:creator><cp:lastModifiedBy>Maths Courses</cp:lastModifiedBy></cp:coreProperties>`;
  parts['docProps/app.xml'] = `${HEAD}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Maths Courses</Application></Properties>`;
  parts['_rels/.rels'] = `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="${REL}/extended-properties" Target="docProps/app.xml"/></Relationships>`;
  parts['[Content_Types].xml'] = `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${overrides.map(([part, type]) => `<Override PartName="/${part}" ContentType="${type}"/>`).join('')}</Types>`;

  const files = {};
  for (const name of Object.keys(parts).sort()) files[name] = strToU8(parts[name]);
  for (const [png, name] of media) files[`ppt/media/${name}`] = [png, { level: 0 }];
  return zipSync(files, { mtime: ZIP_DATE, level: 6 });
}
