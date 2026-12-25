// Fills the two tokens of the Big Ideas hub (src/pages/big-ideas/index.html) from the one list of pages
// (src/pages/big-ideas/pages.mjs): {big-ideas-map} (the six big ideas, each with its pages or "coming soon") and
// {big-ideas-by-age} (the pages grouped for a parent choosing by age). A new page is therefore one entry in the list.
import { markPushSection } from './book-build-lib.mjs';
import { AGE_BANDS, BIG_IDEAS, BIG_IDEAS_PAGES } from '../src/pages/big-ideas/pages.mjs';

const TOKENS = ['{big-ideas-overview}', '{big-ideas-map}', '{big-ideas-by-age}'];

/** The words the hub's search looks through for a page, safe inside a double-quoted attribute. */
function searchWords(page, ideaName) {
  return [page.title.replace(/ \| Maths Courses$/, ''), page.navLabel, page.question, page.description, ideaName, `ages ${page.ages}`].join(' ').replaceAll('"', '&quot;');
}

/** One page as a card: its picture, then its link, its age guide and its question. */
function pageRow(page, ideaName) {
  return `<li class="bi-page" data-band="${page.band}" data-search="${searchWords(page, ideaName)}">
          <span style="flex:none;" aria-hidden="true">${page.pictureSvg}</span>
          <span><a href="${page.id}.html"><b>${page.title.replace(/ \| Maths Courses$/, '')}</b></a><br><span class="lvl-tag">Ages ${page.ages}</span><br>${page.question}</span>
        </li>`;
}

/** The six ideas near the top of the hub: each one explained in a sentence, and a link down to its pages. */
export function renderIdeaOverview(pages = BIG_IDEAS_PAGES, ideas = BIG_IDEAS) {
  const cards = ideas.map((idea) => {
    const count = pages.filter((page) => page.idea === idea.id).length;
    return `<li><a href="#idea-${idea.id}">${idea.name}</a><br>${idea.blurb} <span class="bi-idea-count">${count === 0 ? 'Coming soon.' : `${count} ${count === 1 ? 'page' : 'pages'}.`}</span></li>`;
  });
  return `<ul class="bi-grid bi-overview">\n      ${cards.join('\n      ')}\n    </ul>`;
}

/**
 * The six ideas, each with its pages as a grid of cards. An idea with no page yet says so, so the plan is visible and
 * nothing is promised.
 */
export function renderIdeaMap(pages = BIG_IDEAS_PAGES, ideas = BIG_IDEAS) {
  const blocks = ideas.map((idea) => {
    const ideaPages = pages.filter((page) => page.idea === idea.id);
    const body = ideaPages.length
      ? `<ul class="bi-grid">\n        ${ideaPages.map((page) => pageRow(page, idea.name)).join('\n        ')}\n      </ul>`
      : '<p><em>Coming soon.</em></p>';
    return `<div class="bi-idea" id="idea-${idea.id}">
      <h3>${idea.name}</h3>
      <p>${idea.blurb}</p>
      ${body}
    </div>`;
  });
  return blocks.join('\n    ');
}

/** The pages grouped by the age band they suit: a guide for a parent, never a limit. A band with no page is left out. */
export function renderByAge(pages = BIG_IDEAS_PAGES, bands = AGE_BANDS) {
  return bands
    .map((band) => {
      const bandPages = pages.filter((page) => page.band === band.id);
      if (!bandPages.length) return '';
      const items = bandPages.map((page) => `<li><a href="${page.id}.html">${page.title.replace(/ \| Maths Courses$/, '')}</a></li>`).join('\n        ');
      return `<details class="card">\n    <summary>${band.name} (${band.ages}): <span style="white-space:nowrap;">${bandPages.length} pages</span></summary>\n    <p>${band.note}</p>\n    <ul>\n        ${items}\n    </ul>\n    </details>`;
    })
    .filter(Boolean)
    .join('\n    ');
}

/**
 * The "Keep exploring" block at the foot of a page: the page's own `next` entries in pages.mjs, each a link, the age
 * guide and one plain sentence on why that page follows. A `next` id that is not a page fails the build.
 */
export function renderKeepExploring(pageId, pages = BIG_IDEAS_PAGES) {
  const page = pages.find((candidate) => candidate.id === pageId);
  if (!page) throw new Error(`Big Ideas: no page ${pageId}`);
  const items = (page.next ?? []).map((entry) => {
    const target = pages.find((candidate) => candidate.id === entry.id);
    if (!target) throw new Error(`Big Ideas: ${pageId} says next is ${entry.id}, which is not a page`);
    return `<li><a href="${target.id}.html"><b>${target.title.replace(/ \| Maths Courses$/, '')}</b></a> (ages ${target.ages}). ${entry.why}</li>`;
  });
  if (!items.length) throw new Error(`Big Ideas: ${pageId} has no next pages`);
  return `<h3>Keep exploring</h3>\n    <ul>\n      ${items.join('\n      ')}\n    </ul>`;
}

/**
 * The source of a strand page with its tokens filled: the hub's map and age list, or a page's "Keep exploring" block.
 * A page's optional "Push it!" section is marked as in the course books.
 */
export function fillBigIdeasHub(content, slug = 'big-ideas/index') {
  if (slug === 'big-ideas/what-do-you-like' || slug === 'big-ideas/true-or-legend') return content; // filled after the courses are built (build-big-ideas-doors.mjs)
  if (slug !== 'big-ideas/index') {
    const filled = content.replace('{big-ideas-next}', () => renderKeepExploring(slug.replace(/^big-ideas\//, '')));
    if (filled.includes('{big-ideas-next}')) throw new Error(`Big Ideas ${slug}: {big-ideas-next} was not filled`);
    return markPushSection(filled, `Big Ideas ${slug}`);
  }
  const filled = content.replace('{big-ideas-overview}', () => renderIdeaOverview()).replace('{big-ideas-map}', () => renderIdeaMap()).replace('{big-ideas-by-age}', () => renderByAge());
  for (const token of TOKENS) if (filled.includes(token)) throw new Error(`Big Ideas hub: ${token} was not filled`);
  return filled;
}
