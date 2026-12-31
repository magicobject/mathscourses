// The KS1 answer types (docs/ks1-plan.md section 5, "New answer machinery"): three ways to answer that are not a typed number.
//  - property: many answers are right. The page says what makes one valid (a rule) and the child builds with a tool; any build that
//    fits is accepted, and the ones found so far are counted ("You have 4 of 7.").
//  - claim: "Is it true?" The child picks Yes, every time / Some of the time / No, not once, then picks one example that shows it.
//    Both are choices from a short list, never typed.
//  - build: one state is right. The child sets a tool to it and the page marks what the tool holds.
// A property or build question reads the state of the tool in the same question through the tool's own data attributes
// (data-count, data-first and data-second, data-total, data-landed ...): no tool is changed to feed a question.
// Marking is in pure functions at the top (unit tested, no DOM). The question is a `.ks1-q`, not a `.q`, so the shared question
// engine (book.mjs) never touches it; it uses the same feedback classes, fires the same `mc-solved` event and so the stage's stars,
// sparkle and chime work unchanged. Nothing is typed, kept or sent: what has been found lives in the page until it is closed.
//
// Markup (every attribute is checked; a mistake throws, so a misspelt one can never quietly mark wrongly):
//   <div class="ks1-q" data-ks1-answer="property" data-reads="first,second" data-rule="sum:6" data-find="all">
//   <div class="ks1-q" data-ks1-answer="build"    data-reads="rows,columns" data-target="3|4">
//   <div class="ks1-q" data-ks1-answer="claim"    data-verdict="yes|no|depends"> with <ul class="ks1-examples"><li data-fits="true">...</li></ul>
// A property question reads whole numbers only (a build may read any attribute, such as data-balance or data-landed).
// Inside: a .qtext, a .manip tool (property and build), an optional ol.ladder (clues), ul.wrong (author's messages) and .solution.

export const ANSWER_TYPES = Object.freeze(['property', 'claim', 'build']);
export const VERDICTS = Object.freeze(['yes', 'depends', 'no']);
export const MAX_READS = 3;
export const MAX_TOTAL = 100;

/** The words on the three claim buttons (word list: listed words only; the plan's "Yes, always / No, here's one that isn't / It depends"). */
export const VERDICT_WORDS = Object.freeze({ yes: 'Yes, every time', depends: 'Some of the time', no: 'No, not once' });

/** Year 1 has two buttons, not three: a claim is true every time, or it is not (owner decision, 31 Dec 2026). The
 *  question carries data-choices="yes-no", its verdict is yes or no, and there are no examples to pick. */
export const YES_NO_WORDS = Object.freeze({ yes: 'Yes', no: 'No' });
export const YES_NO_QUESTION = 'Yes or no?';

/** Every sentence this module says to a child, in one place so a test can lint each one. */
export const WORDS = Object.freeze({
  claimQuestion: 'What do you think?',
  exampleQuestion: 'Pick one that shows it.',
  check: 'Check',
  clue: 'Clue',
  anotherClue: 'Another clue',
  noMoreClues: 'No more clues',
  noAnswerYet: 'Make your answer first.',
  chooseFirst: 'Choose one first.',
  wellDone: 'Well done!',
  rightAnswer: 'Well done! That is right.',
  haveAnotherGo: 'Have another go.',
  lookAtEach: 'Look at each one.',
  lookAtWhatYouMade: 'Look at what you made.',
  thatOneAlready: 'You have that one. Try another.',
  verdictRightPickExample: 'Now pick one that shows it.',
  verdictRightWrongExample: 'Your answer is right. Pick another one.',
  youHave: 'You have:',
  duckKnow: 'Say what you know.',
  duckFriend: 'Or tell a friend.',
});

/** "You have 4 of 7." */
export const foundWords = (found, total) => `You have ${found} of ${total}.`;
/** "Well done! You have all 7." */
export const foundAllWords = (total) => `Well done! You have all ${total}.`;
/** "Those make 7, not 6." (the sum rule's own hint) */
export const sumWords = (made, needed) => `Those make ${made}, not ${needed}.`;

// ---- reading a question's markup ----------------------------------------------------------------------------------------

const NAME = /^[a-z][a-z0-9-]*$/;
const parseNames = (text, what) => {
  const names = String(text ?? '').split(',').map((name) => name.trim());
  if (names.length < 1 || names.length > MAX_READS || names.some((name) => !NAME.test(name))) throw new Error(`${what}: data-reads must name 1 to ${MAX_READS} tool attributes such as "first,second"`);
  return names;
};
const isCount = (text) => /^\d+$/.test(text) && Number(text) <= MAX_TOTAL;

/**
 * The rule for a property question: "sum:6" (every way for the read numbers to make 6, counting 2 + 4 and 4 + 2 as two ways, as the
 * plan's "4 of 7 found" for 6 does) or "list:0,6;1,5" (the page lists every valid answer).
 * @param {string} text @param {number} arity how many numbers are read
 * @returns {string[]} every valid key, in order, each key its numbers joined by ","
 */
export function parseRule(text, arity) {
  const [kind, rest = ''] = String(text ?? '').split(/:(.*)/s);
  if (kind === 'sum') {
    if (!isCount(rest)) throw new Error(`rule "${text}": a sum is a whole number from 0 to ${MAX_TOTAL}`);
    const total = Number(rest);
    const keys = [];
    const walk = (prefix, left) => {
      if (prefix.length === arity - 1) { keys.push([...prefix, left].join(',')); return; }
      for (let part = 0; part <= left; part += 1) walk([...prefix, part], left - part);
    };
    walk([], total);
    return keys;
  }
  if (kind === 'list') {
    const keys = rest.split(';').map((key) => key.trim().split(',').map((part) => part.trim()).join(','));
    for (const key of keys) {
      const parts = key.split(',');
      if (parts.length !== arity || !parts.every(isCount)) throw new Error(`rule "${text}": each answer needs ${arity} whole numbers from 0 to ${MAX_TOTAL}`);
    }
    if (new Set(keys).size !== keys.length) throw new Error(`rule "${text}": an answer is listed twice`);
    return keys;
  }
  throw new Error(`rule "${text}": a rule is "sum:N" or "list:a,b;c,d"`);
}

/**
 * Reads and checks a question's data attributes into a plain description. Throws on anything unknown or missing.
 * @param {Record<string, string | undefined>} data the element's dataset
 */
export function readConfig(data) {
  const type = data.ks1Answer;
  if (!ANSWER_TYPES.includes(type)) throw new Error(`data-ks1-answer="${type}" must be one of ${ANSWER_TYPES.join(', ')}`);
  if (type === 'claim') {
    if (!VERDICTS.includes(data.verdict)) throw new Error(`data-verdict="${data.verdict}" must be one of ${VERDICTS.join(', ')}`);
    if (data.choices !== undefined && data.choices !== 'yes-no') throw new Error(`data-choices="${data.choices}" must be yes-no, or left out`);
    const yesNo = data.choices === 'yes-no';
    if (yesNo && data.verdict === 'depends') throw new Error('a yes-no claim is yes or no, never depends');
    return { type, verdict: data.verdict, yesNo };
  }
  const reads = parseNames(data.reads, type);
  if (type === 'build') {
    const target = String(data.target ?? '').split('|');
    if (data.target === undefined || target.length !== reads.length) throw new Error(`build: data-target needs ${reads.length} value(s) joined by "|"`);
    return { type, reads, target: target.map((value) => value.trim()) };
  }
  const valid = parseRule(data.rule, reads.length);
  const find = data.find ?? 'any';
  if (find !== 'any' && find !== 'all') throw new Error(`data-find="${find}" must be any or all`);
  return { type, reads, valid, find, sumTotal: String(data.rule).startsWith('sum:') ? Number(String(data.rule).slice(4)) : null };
}

// ---- marking (pure) -----------------------------------------------------------------------------------------------------

/** The numbers a tool holds, or null while any attribute is missing or not a whole number. @param {(name: string) => string | null} read */
export function readNumbers(names, read) {
  const numbers = [];
  for (const name of names) {
    const text = read(name);
    if (text === null || !/^\d+$/.test(text.trim())) return null;
    numbers.push(Number(text));
  }
  return numbers;
}

/**
 * Marks one Check of a property question.
 * @param {{ valid: string[], find: 'any' | 'all', sumTotal: number | null }} config
 * @param {number[] | null} numbers what the tool holds now
 * @param {ReadonlySet<string>} found keys found so far (not changed)
 * @returns {{ result: 'empty' | 'wrong' | 'again' | 'new' | 'solved', key?: string, made?: number, found: Set<string> }}
 */
export function markProperty(config, numbers, found) {
  if (numbers === null) return { result: 'empty', found: new Set(found) };
  const key = numbers.join(',');
  if (!config.valid.includes(key)) return { result: 'wrong', key, made: numbers.reduce((a, b) => a + b, 0), found: new Set(found) };
  if (found.has(key)) return { result: 'again', key, found: new Set(found) };
  const next = new Set(found).add(key);
  const isDone = config.find === 'any' || next.size === config.valid.length;
  return { result: isDone ? 'solved' : 'new', key, found: next };
}

/** Marks a build: what the tool holds must equal the target exactly. @param {string[] | null} held @param {string[]} target */
export function markBuild(target, held) {
  if (held === null) return { result: 'empty' };
  return { result: held.length === target.length && held.every((value, at) => value.trim() === target[at]) ? 'solved' : 'wrong', key: held.join('|') };
}

/**
 * Marks a claim. The verdict must match. Then one example must be picked: for Yes, one the claim fits; for No, one it does not fit;
 * for Some of the time, any (each is a real case of the claim, and the claim is sometimes true and sometimes not).
 * @param {{ verdict: string }} config @param {string | null} chosenVerdict
 * @param {{ fits: boolean }[]} examples @param {number | null} chosenExample index into examples
 */
export function markClaim(config, chosenVerdict, examples, chosenExample) {
  if (chosenVerdict === null) return { result: 'empty' };
  if (chosenVerdict !== config.verdict) return { result: 'wrong-verdict' };
  if (examples.length === 0) return { result: 'solved' };
  if (chosenExample === null) return { result: 'needs-example' };
  const example = examples[chosenExample];
  if (!example) return { result: 'needs-example' };
  const isShowing = config.verdict === 'depends' || (config.verdict === 'yes' ? example.fits : !example.fits);
  return { result: isShowing ? 'solved' : 'wrong-example' };
}

// ---- the page --------------------------------------------------------------------------------------------------------------

let nextId = 0;

const DUCK_PICTURE = '<svg class="ks1-duck" viewBox="0 0 64 56" width="56" height="49" aria-hidden="true" focusable="false">'
  + '<path class="ks1-duck-body" d="M5 27 Q11 34 19 31 Q27 28 35 31 L49 33 Q59 37 57 45 Q54 53 38 53 L23 53 Q7 52 6 40 Z"/>'
  + '<circle class="ks1-duck-body" cx="41" cy="20" r="12"/>'
  + '<path class="ks1-duck-beak" d="M51 17 Q60 16 62 21 Q58 26 51 24 Z"/>'
  + '<circle class="ks1-duck-eye" cx="44" cy="16" r="2.3"/></svg>';

/** @param {Document} doc */
export function initAnswers(doc) {
  const questions = [...doc.querySelectorAll('.ks1-q[data-ks1-answer]')];
  for (const question of questions) setUp(doc, question);
  return questions.length;
}

function setUp(doc, question) {
  const config = readConfig(question.dataset);
  nextId += 1;
  const id = `ks1q${nextId}`;
  const make = (tag, className, text) => { const node = doc.createElement(tag); if (className) node.className = className; if (text !== undefined) node.textContent = text; return node; };
  const tool = config.type === 'claim' ? null : question.querySelector('[data-manip]');
  if (config.type !== 'claim' && !tool) throw new Error(`${id}: a ${config.type} question needs a tool ([data-manip]) inside it`);
  const feedback = make('p', 'q-feedback');
  feedback.setAttribute('role', 'status');
  const check = make('button', 'ks1-switch ks1-q-check', WORDS.check);
  check.type = 'button';
  const row = make('div', 'ks1-q-row');
  row.append(check);
  let found = new Set();
  let solved = false;

  // Clues: the ladder's rungs show one at a time. The page's last rung is the author's ("tell the duck").
  const rungs = [...question.querySelectorAll(':scope > .ladder > li')];
  let shown = 0;
  rungs.forEach((rung) => { rung.hidden = true; });
  // "Tell the duck" needs a duck on the screen: a plain drawing shows beside that clue (decorative; the words say it all).
  for (const rung of rungs) {
    if (!/^\s*tell the duck/i.test(rung.textContent)) continue;
    rung.classList.add('ks1-duck-clue');
    // The authored words, then two spoken prompts (no typing at this age: the child talks to the duck or a friend).
    const words = doc.createElement('div');
    words.className = 'ks1-duck-words';
    words.append(...rung.childNodes);
    for (const line of [WORDS.duckKnow, WORDS.duckFriend]) { const prompt = doc.createElement('p'); prompt.textContent = line; words.append(prompt); }
    rung.append(words);
    rung.insertAdjacentHTML('afterbegin', DUCK_PICTURE);
  }
  let clue = null;
  if (rungs.length) {
    clue = make('button', 'ks1-switch ks1-q-clue', WORDS.clue);
    clue.type = 'button';
    clue.addEventListener('click', () => {
      rungs[shown].hidden = false;
      rungs[shown].tabIndex = -1;
      rungs[shown].focus({ preventScroll: true }); // the clue is read out, and focus never falls to the top of the page
      shown += 1;
      clue.textContent = shown >= rungs.length ? WORDS.noMoreClues : WORDS.anotherClue;
      if (shown >= rungs.length) clue.disabled = true;
    });
    row.append(clue);
  }
  const solution = question.querySelector(':scope > .solution');
  if (solution) solution.hidden = true;

  const say = (kind, text) => {
    feedback.className = 'q-feedback';
    feedback.textContent = '';
    setTimeout(() => { feedback.className = kind ? `q-feedback ${kind}` : 'q-feedback'; feedback.textContent = text; }, 40);
  };
  const authorMessage = (key) => {
    const item = [...question.querySelectorAll(':scope > ul.wrong > li')].find((li) => (li.dataset.if ?? '').split(';').map((part) => part.trim()).includes(key));
    return item ? item.textContent.trim() : '';
  };
  const finish = (message) => {
    solved = true;
    question.classList.add('q-correct');
    feedback.tabIndex = -1;
    feedback.focus({ preventScroll: true }); // before the focused button is disabled, so focus stays on the page
    check.disabled = true;
    if (clue) clue.disabled = true;
    question.querySelectorAll('input').forEach((input) => { input.disabled = true; });
    if (solution) solution.hidden = false;
    say('ok', message);
    question.dispatchEvent(new CustomEvent('mc-solved', { bubbles: true }));
  };

  let foundLine = null;
  const lead = []; // what comes before the buttons: a claim's choices
  let marker = () => {};
  if (config.type === 'claim') {
    const examples = [...question.querySelectorAll(':scope > ul.ks1-examples > li')].map((li) => ({ text: li.textContent.trim(), fits: li.dataset.fits === 'true' }));
    const group = (legendText, name, options) => {
      const set = make('fieldset', 'ks1-q-choices');
      set.append(make('legend', '', legendText));
      options.forEach((option, at) => {
        const label = make('label', 'ks1-q-choice');
        const input = make('input');
        input.type = 'radio'; input.name = `${id}-${name}`; input.value = String(at);
        label.append(input, make('span', '', option));
        set.append(label);
      });
      return set;
    };
    const verdicts = config.yesNo ? Object.keys(YES_NO_WORDS) : VERDICTS;
    const verdictWords = config.yesNo ? YES_NO_WORDS : VERDICT_WORDS;
    const verdictGroup = group(config.yesNo ? YES_NO_QUESTION : WORDS.claimQuestion, 'verdict', verdicts.map((verdict) => verdictWords[verdict]));
    if (config.yesNo) verdictGroup.classList.add('ks1-q-yes-no');
    const exampleGroup = examples.length ? group(WORDS.exampleQuestion, 'example', examples.map((example) => example.text)) : null;
    question.querySelector(':scope > ul.ks1-examples')?.remove();
    lead.push(verdictGroup, ...(exampleGroup ? [exampleGroup] : []));
    const picked = (name) => { const input = question.querySelector(`input[name="${id}-${name}"]:checked`); return input ? Number(input.value) : null; };
    marker = () => {
      const verdictAt = picked('verdict');
      const outcome = markClaim(config, verdictAt === null ? null : verdicts[verdictAt], examples, picked('example'));
      switch (outcome.result) {
        case 'empty': return say('', WORDS.chooseFirst);
        case 'wrong-verdict': return say('oops', `${WORDS.haveAnotherGo} ${authorMessage(verdicts[verdictAt]) || WORDS.lookAtEach}`);
        case 'needs-example': return say('nearly', WORDS.verdictRightPickExample);
        case 'wrong-example': return say('nearly', WORDS.verdictRightWrongExample);
        default: return finish(WORDS.rightAnswer);
      }
    };
  } else {
    const read = (name) => tool.getAttribute(`data-${name}`);
    // A tool's starting state is not an answer: until the child has used the tool, Check asks for one.
    let touched = false;
    new MutationObserver(() => { touched = true; }).observe(tool, { attributes: true, attributeFilter: config.reads.map((name) => `data-${name}`) });
    const held = () => config.reads.map(read);
    if (config.type === 'property') {
      foundLine = make('p', 'ks1-q-found');
      foundLine.hidden = true;
      marker = () => {
        if (!touched) return say('', WORDS.noAnswerYet);
        const outcome = markProperty(config, readNumbers(config.reads, read), found);
        found = outcome.found;
        const total = config.valid.length;
        if (outcome.result !== 'empty' && outcome.result !== 'wrong') {
          foundLine.hidden = false;
          foundLine.textContent = `${WORDS.youHave} ${[...found].map((key) => key.split(',').join(config.sumTotal === null ? ' and ' : ' add ')).join(', ')}`;
        }
        switch (outcome.result) {
          case 'empty': return say('', WORDS.noAnswerYet);
          case 'again': return say('', WORDS.thatOneAlready);
          case 'new': return say('ok', `${WORDS.wellDone} ${foundWords(found.size, total)}`);
          case 'wrong': return say('oops', `${WORDS.haveAnotherGo} ${authorMessage(outcome.key) || (config.sumTotal !== null && config.reads.length > 1 ? sumWords(outcome.made, config.sumTotal) : WORDS.lookAtWhatYouMade)}`);
          default: return finish(config.find === 'all' ? foundAllWords(total) : WORDS.rightAnswer);
        }
      };
    } else {
      marker = () => {
        if (!touched) return say('', WORDS.noAnswerYet);
        const values = held();
        const outcome = markBuild(config.target, values.some((value) => value === null) ? null : values);
        if (outcome.result === 'empty') return say('', WORDS.noAnswerYet);
        if (outcome.result === 'wrong') return say('oops', `${WORDS.haveAnotherGo} ${authorMessage(outcome.key) || WORDS.lookAtWhatYouMade}`);
        return finish(WORDS.rightAnswer);
      };
    }
  }

  check.addEventListener('click', () => { if (!solved) marker(); });
  const after = question.querySelector(':scope > .ladder') ?? solution;
  const placed = [...lead, row, ...(foundLine ? [foundLine] : []), feedback];
  if (after) after.before(...placed); else question.append(...placed);
  question.classList.add('ks1-q-ready');
}

if (typeof document !== 'undefined') initAnswers(document);
