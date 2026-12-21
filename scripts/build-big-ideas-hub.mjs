// Fills the two tokens of the Big Ideas hub (src/pages/big-ideas/index.html) from the one list of pages
// (src/pages/big-ideas/pages.mjs): {big-ideas-map} (the six big ideas, each with its pages or "coming soon") and
// {big-ideas-by-age} (the pages grouped for a parent choosing by age). A new page is therefore one entry in the list.
import { AGE_BANDS, BIG_IDEAS, BIG_IDEAS_PAGES } from '../src/pages/big-ideas/pages.mjs';

const TOKENS = ['{big-ideas-map}', '{big-ideas-by-age}'];

/** One page as a row: its picture, then its link, its age guide and its question. */
function pageRow(page) {
  return `<li class="bi-page" style="display:flex;gap:14px;align-items:flex-start;margin:0 0 14px;">
          <span style="flex:none;" aria-hidden="true">${page.pictureSvg}</span>
          <span><a href="${page.id}.html"><b>${page.title.replace(/ \| Maths Courses$/, '')}</b></a><br><span class="lvl-tag">Ages ${page.ages}</span><br>${page.question}</span>
        </li>`;
}

/** The six big ideas as cards. An idea with no page yet says so, so the plan is visible and nothing is promised. */
export function renderIdeaMap(pages = BIG_IDEAS_PAGES, ideas = BIG_IDEAS) {
  const cards = ideas.map((idea) => {
    const ideaPages = pages.filter((page) => page.idea === idea.id);
    const body = ideaPages.length
      ? `<ul style="list-style:none;padding:0;margin:12px 0 0;">\n        ${ideaPages.map(pageRow).join('\n        ')}\n      </ul>`
      : '<p style="margin:12px 0 0;"><em>Coming soon.</em></p>';
    return `<div class="card">
      <h3>${idea.name}</h3>
      <p>${idea.blurb}</p>
      ${body}
    </div>`;
  });
  return `<div class="grid grid-3">\n    ${cards.join('\n    ')}\n    </div>`;
}

/** The pages grouped by the age band they suit: a guide for a parent, never a limit. A band with no page is left out. */
export function renderByAge(pages = BIG_IDEAS_PAGES, bands = AGE_BANDS) {
  return bands
    .map((band) => {
      const bandPages = pages.filter((page) => page.band === band.id);
      if (!bandPages.length) return '';
      const items = bandPages.map((page) => `<li><a href="${page.id}.html">${page.title.replace(/ \| Maths Courses$/, '')}</a></li>`).join('\n        ');
      return `<h3>${band.name} (${band.ages})</h3>\n    <p>${band.note}</p>\n    <ul>\n        ${items}\n    </ul>`;
    })
    .filter(Boolean)
    .join('\n    ');
}

/** The hub's source with its tokens filled. A token left over fails the build. */
export function fillBigIdeasHub(content) {
  const filled = content.replace('{big-ideas-map}', () => renderIdeaMap()).replace('{big-ideas-by-age}', () => renderByAge());
  for (const token of TOKENS) if (filled.includes(token)) throw new Error(`Big Ideas hub: ${token} was not filled`);
  return filled;
}
