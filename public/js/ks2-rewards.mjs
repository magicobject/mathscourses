// KS2 course: the sticker panel on a mission page, and the sticker collection and filled-in map on the hub (backlog 15).
// Hand-maintained. It runs when ks2.mjs imports it. All of it lives in this browser (ks2-stickers.mjs): nothing is sent
// anywhere, there are no streaks, timers or surprise rewards, and "Start again" clears it.
import { make } from './ks-ui.mjs';
import {
  loadStickers, awardSticker, clearEverything, loadFinishedQuestions, isMissionFinished, stickerSvg, confetti,
  loadRibbons, awardRibbon, fillingStickerSvg, sparkle,
} from './ks2-stickers.mjs';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
// For going deeper: never needed for the sticker.
const EXTRA_SECTIONS = 'section[data-challenge], section[data-push], section[data-pictures]';
const yearOf = (el) => Number(/ks2-y([3-6])/.exec(el?.className ?? '')?.[1] ?? 3);

// ---------- a mission page: "Your sticker" under the I can list, and the moment of winning it ----------
function missionSticker(page) {
  const missionId = page.dataset.topic ?? '';
  const ican = page.querySelector('ul.ican');
  if (!ican || !/^y[3-6]-/.test(missionId)) return;
  const year = yearOf(page);
  const title = page.querySelector('h1')?.textContent.trim() ?? missionId;
  const panel = make('div', { class: 'ks2-sticker-panel' });
  ican.after(panel);

  // The Challenge and "Push it!" sections are for going deeper, so a child who skips them still finishes the mission.
  const requiredIds = () => [...page.querySelectorAll('.q[data-qid]')]
    .filter((q) => !q.closest(EXTRA_SECTIONS))
    .map((q) => q.dataset.qid);
  const remaining = () => {
    const finished = loadFinishedQuestions();
    return requiredIds().filter((id) => !finished[id]).length;
  };

  // The parts of the mission: every section with a question the sticker needs. One slice of the sticker is coloured in for
  // each part finished (owner, 30 Dec 2026), so the reward is seen coming, and a slice never empties.
  const parts = () => {
    const finished = loadFinishedQuestions();
    const required = new Set(requiredIds());
    const sections = [...page.querySelectorAll('section')]
      .map((section) => [...section.querySelectorAll('.q[data-qid]')].map((q) => q.dataset.qid).filter((id) => required.has(id)))
      .filter((ids) => ids.length > 0);
    return { partCount: sections.length, partsDone: sections.filter((ids) => ids.every((id) => finished[id])).length };
  };
  const partWords = () => { const { partsDone, partCount } = parts(); return `${partsDone} of ${partCount} parts coloured in.${ribbonWords()}`; };
  const ribbonWords = () => (hasRibbon() ? ' You have the Challenge ribbon.' : '');
  const hasRibbon = () => loadRibbons().includes(missionId);
  const filling = () => fillingStickerSvg({ missionId, year, ...parts(), ribbon: hasRibbon() });
  const wonSticker = (options) => stickerSvg({ missionId, year, title, ribbon: hasRibbon(), ...options });

  // The same sticker at the top of the page, so a child sees what they are working towards before starting.
  const heroSticker = make('div', { class: 'ks2-hero-sticker' });
  page.querySelector('.ks2-mission-hero [data-topic-progress]')?.after(heroSticker);

  // Years 3 and 4 (ages 7 to 9): count down one part at a time, not the whole mission (decision, 1 Dec 2026, after the
  // tester saw "33 left" on a fresh page). A part is a section with its own heading; the Challenge never counts.
  const youngProgress = () => {
    const finished = loadFinishedQuestions();
    const required = new Set(requiredIds());
    for (const section of page.querySelectorAll('section')) {
      const left = [...section.querySelectorAll('.q[data-qid]')].filter((q) => required.has(q.dataset.qid) && !finished[q.dataset.qid]).length;
      if (left === 0) continue;
      const partName = section.querySelector('h2')?.textContent.trim() ?? 'this part';
      return `Finish the mission to win this sticker. The Challenge is extra. Next: "${partName}", ${plural(left, 'question', 'questions')} to go.`;
    }
    return 'You have finished every part. Answer any question again to collect your sticker.'; // finished before stickers existed
  };

  const draw = () => {
    const owned = loadStickers().includes(missionId);
    const content = [make('h3', { text: 'Your sticker' })];
    if (owned) {
      content.push(
        make('div', { class: 'ks2-sticker-row' }, wonSticker(), make('p', { text: `You finished this mission and won its sticker.${ribbonWords()}` })),
        make('p', {}, make('a', { href: 'index.html#my-stickers', text: 'See all my stickers' })),
      );
    } else {
      content.push(make('div', { class: 'ks2-sticker-row' }, filling(), make('p', { text: partWords() })), make('p', { text: year <= 4 ? youngProgress() : `Finish every question except the Challenge to win this sticker. ${remaining()} left.` }));
    }
    panel.classList.toggle('is-earned', owned);
    panel.replaceChildren(...content);
    heroSticker.replaceChildren(owned ? wonSticker({ named: false }) : filling(), make('p', { text: owned ? `You have this sticker.${ribbonWords()}` : `Your sticker: ${partWords()}` }));
  };

  // "Part finished!" (book.mjs) gets the sticker with its new slice beside the words.
  const addStickerToPartEndings = () => {
    for (const ending of page.querySelectorAll('.set-done:not(.ks2-part-done)')) {
      ending.classList.add('ks2-part-done');
      if (ending.closest(EXTRA_SECTIONS)) continue; // the Challenge and "Push it!" colour in no slice
      ending.prepend(loadStickers().includes(missionId) ? wonSticker({ named: false }) : filling());
    }
  };

  const win = (afterQuestion) => {
    if (!awardSticker(missionId)) return;
    draw();
    if (afterQuestion) celebrate(afterQuestion, hasRibbon() ? 'Mission done! You won a sticker, and it has your Challenge ribbon.' : 'Mission done! You won a sticker. The Challenge is extra, if you want it.');
  };

  const challengeIds = [...page.querySelectorAll('section[data-challenge] .q[data-qid]')].map((q) => q.dataset.qid);
  const winRibbon = (afterQuestion) => {
    if (!isMissionFinished(challengeIds, loadFinishedQuestions()) || !awardRibbon(missionId)) return;
    draw();
    if (afterQuestion) celebrate(afterQuestion, loadStickers().includes(missionId) ? 'Challenge done! Your sticker now has a ribbon.' : 'Challenge done! You won a ribbon for this sticker. Finish the mission to win the sticker too.');
  };

  function celebrate(afterQuestion, message) {
    // A message directly under the "Well done" line, before the worked answer (so it is where the child is looking), with
    // confetti when motion is allowed. Reduced motion: no confetti, the same message. It is filled a moment after it is added
    // so a screen reader announces it.
    const banner = make('div', { class: 'ks2-earned', role: 'status' });
    (afterQuestion.querySelector(':scope > .q-feedback') ?? afterQuestion).after(banner);
    window.setTimeout(() => {
      const link = make('a', { href: '#', text: 'See my sticker' });
      link.addEventListener('click', (event) => {
        event.preventDefault();
        panel.setAttribute('tabindex', '-1');
        panel.focus();
      });
      banner.append(loadStickers().includes(missionId) ? wonSticker({ named: false }) : filling(), make('p', { text: message }), link);
      banner.scrollIntoView({ block: 'center', behavior: 'instant' }); // instant: the page's smooth scrolling would leave it off-screen for a moment
    }, 60);
    confetti(page);
  }

  // Finished earlier (before stickers existed, or on another visit): give it quietly, with no fuss.
  if (isMissionFinished(requiredIds(), loadFinishedQuestions())) awardSticker(missionId);
  if (isMissionFinished(challengeIds, loadFinishedQuestions())) awardRibbon(missionId);
  draw();
  addStickerToPartEndings();
  page.addEventListener('mc-part-done', addStickerToPartEndings);
  // book.mjs saves a question as done just after it announces mc-solved, so look one tick later.
  page.addEventListener('mc-solved', (event) => {
    const question = event.target instanceof Element ? event.target.closest('.q') : null;
    if (question) sparkle(question);
    window.setTimeout(() => {
      winRibbon(question);
      if (isMissionFinished(requiredIds(), loadFinishedQuestions())) win(question);
      else draw();
    }, 0);
  });
}

// ---------- the hub: finished missions fill with colour, "My stickers", and "Start again" ----------
function hubStickers(hub) {
  const earned = new Set(loadStickers());
  const ribbons = new Set(loadRibbons());
  const cards = [...hub.querySelectorAll('.ks2-card.live')];
  const details = new Map(cards.map((card) => [card.dataset.mission, {
    title: card.querySelector('h3')?.textContent.trim() ?? card.dataset.mission,
    year: yearOf(card.closest('.ks2-year')),
  }]));
  for (const card of cards) {
    const { title, year } = details.get(card.dataset.mission);
    if (!earned.has(card.dataset.mission)) continue;
    card.classList.add('is-finished');
    card.querySelector('.ks2-kid')?.before(make('p', { class: 'ks2-finished' }, make('span', { 'aria-hidden': 'true', text: '✓ ' }), ribbons.has(card.dataset.mission) ? 'Finished, with a Challenge ribbon' : 'Finished'));
    card.prepend(make('span', { class: 'ks2-card-sticker' }, stickerSvg({ missionId: card.dataset.mission, year, title, named: false, ribbon: ribbons.has(card.dataset.mission) })));
  }
  const mine = [...earned].filter((id) => details.has(id));
  const list = make('ul', { class: 'ks2-sticker-list' }, ...mine.map((id) => {
    const { title, year } = details.get(id);
    return make('li', { class: `ks2-y${year}` }, stickerSvg({ missionId: id, year, title, ribbon: ribbons.has(id) }), make('span', { class: 'ks2-sticker-name', 'aria-hidden': 'true', text: title }));
  }));
  const summary = mine.length
    ? `You have ${plural(mine.length, 'sticker', 'stickers')}. Finish a mission to win another.`
    : 'You have no stickers yet. Finish a mission to win your first one.';
  // "Start again" is a two-step inside the page (no pop-up): the button, then a question with Yes and No, focus on No.
  const resetButton = make('button', { type: 'button', class: 'ks2-reset', text: 'Clear my stickers and answers' });
  const sure = make('div', { class: 'ks2-reset-sure', role: 'group', 'aria-labelledby': 'ks2-reset-question', hidden: '' });
  const yes = make('button', { type: 'button', class: 'ks2-reset ks2-reset-yes', text: 'Yes, delete them' });
  const no = make('button', { type: 'button', class: 'ks2-reset ks2-reset-no', text: 'No, keep them' });
  sure.append(make('p', { id: 'ks2-reset-question', text: 'Delete all your stickers and answers on this device? You cannot get them back.' }), make('div', { class: 'ks2-reset-row' }, yes, no));
  resetButton.addEventListener('click', () => { resetButton.hidden = true; sure.hidden = false; no.focus(); });
  no.addEventListener('click', () => { sure.hidden = true; resetButton.hidden = false; resetButton.focus(); });
  yes.addEventListener('click', () => { clearEverything(); window.location.reload(); });
  const section = make('section', { class: 'ks2-stickers', id: 'my-stickers', 'aria-labelledby': 'my-stickers-title' },
    make('h2', { id: 'my-stickers-title', text: 'My stickers' }),
    make('p', { class: 'ks2-sticker-count', text: summary }),
    mine.length ? list : null,
    make('p', { class: 'ks2-reset-note', text: 'This only changes this device. A grown-up may want to do this.' }),
    resetButton, sure);
  // The collection sits under the last year, and the year jump list gets a link to it.
  const years = [...hub.querySelectorAll('.ks2-year')];
  years.at(-1)?.after(section);
  hub.querySelector('nav[aria-label="Jump to a year"] ul')?.append(make('li', {}, make('a', { href: '#my-stickers', text: 'My stickers' })));
  years[0]?.before(make('section', { class: 'ks2-map-hint' }, make('p', { text: 'Finish a mission to colour in its card.' })));
}

const topicPage = document.querySelector('main.ks2[data-book-page="topic"]');
if (topicPage) missionSticker(topicPage);
const hubPage = document.querySelector('main.ks2[data-book-page="hub"]');
if (hubPage) hubStickers(hubPage);
