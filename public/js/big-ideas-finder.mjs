// The search and age filter on the Big Ideas hub. It only hides cards already on the page: nothing is sent or stored.

/** The words of a piece of text, in lower case, without accents or surrounding punctuation. */
const wordsOf = (text) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().split(/[^\p{L}\p{N}.]+/u).map((word) => word.replace(/^\.+|\.+$/g, '')).filter(Boolean);

/** True when every word typed begins some word of the page's search text. Nothing typed matches everything. */
export function matchesSearch(searchText, query) {
  const words = wordsOf(searchText);
  return wordsOf(query).every((term) => words.some((word) => word.startsWith(term)));
}

function mountFinder(box) {
  box.innerHTML = `<div class="bi-box bi-finder">
    <div><label for="bi-search">Search the Big Ideas</label><input id="bi-search" type="search" autocomplete="off" placeholder="Try binary"></div>
    <div><label for="bi-band">Age</label><select id="bi-band"><option value="">All ages</option><option value="younger">About 5 to 8</option><option value="middle">About 8 to 11</option><option value="older">About 10 and up</option></select></div>
    <p class="bi-says" role="status"></p>
  </div>`;
  const search = box.querySelector('#bi-search');
  const band = box.querySelector('#bi-band');
  const says = box.querySelector('[role="status"]');
  const blocks = [...document.querySelectorAll('.bi-idea')];
  const update = () => {
    const filtering = search.value.trim() !== '' || band.value !== '';
    let shown = 0;
    for (const block of blocks) {
      let shownInBlock = 0;
      for (const card of block.querySelectorAll('.bi-page')) {
        const matches = (band.value === '' || card.dataset.band === band.value) && matchesSearch(card.dataset.search, search.value);
        card.hidden = !matches;
        if (matches) shownInBlock += 1;
      }
      block.hidden = filtering && shownInBlock === 0;
      shown += shownInBlock;
    }
    if (!filtering) says.textContent = '';
    else if (shown === 0) says.textContent = 'No pages match. Try another word or all ages.';
    else says.textContent = shown === 1 ? '1 page matches.' : `${shown} pages match.`;
  };
  search.addEventListener('input', update);
  band.addEventListener('change', update);
  // A link to a big idea must land on it, so following one clears a filter that could be hiding it.
  for (const link of document.querySelectorAll('.bi-overview a')) {
    link.addEventListener('click', () => {
      search.value = '';
      band.value = '';
      update();
    });
  }
  update();
}

if (typeof document !== 'undefined') {
  for (const box of document.querySelectorAll('[data-bi="finder"]')) mountFinder(box);
}
