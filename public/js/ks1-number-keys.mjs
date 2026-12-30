// KS1 number buttons (docs/ks1-recommendations.md R14; owner, 29 Dec 2026). Typing is hard at 5: a phone keyboard covers
// half the screen and the child has to find the box first. Every typed answer in the course is a whole number, so a
// question with an answer box gets big buttons to tap instead:
//   - every answer (and every slip the mission has words for) is 10 or less: the numbers 0 to 10, one tap;
//   - 20 or less: the numbers 0 to 20, one tap;
//   - bigger: the digits 0 to 9 and "Rub out", tapped in order, as on a number pad.
// The box stays: it shows the number, a keyboard can still type in it, and Check works as before. On a touch screen it
// no longer opens the phone's keyboard (inputmode="none").

const WHOLE = /^\d+$/;

/**
 * Which buttons a question gets.
 * @param {string[]} answers the right answers @param {string[]} slips the wrong answers the mission has words for
 * @returns {{ kind: 'pick' | 'digits', keys: number[] } | null} null when an answer is not a whole number
 */
export function keyPlan(answers, slips = []) {
  if (answers.length === 0 || !answers.every((answer) => WHOLE.test(answer))) return null;
  const biggest = Math.max(...[...answers, ...slips.filter((slip) => WHOLE.test(slip))].map(Number));
  if (biggest <= 10) return { kind: 'pick', keys: Array.from({ length: 11 }, (_, n) => n) };
  if (biggest <= 20) return { kind: 'pick', keys: Array.from({ length: 21 }, (_, n) => n) };
  return { kind: 'digits', keys: [1, 2, 3, 4, 5, 6, 7, 8, 9, 0] };
}

/** The box after a digit is tapped: at most three digits, and no number starts with a spare 0. */
export function withDigit(value, digit) {
  const digits = value.replace(/\D/g, '');
  if (digits.length >= 3) return digits;
  return digits === '0' ? String(digit) : `${digits}${digit}`;
}

/** The box after "Rub out". */
export function rubbedOut(value) {
  return value.replace(/\D/g, '').slice(0, -1);
}

const splitList = (text) => (text ?? '').split(';').map((part) => part.trim()).filter(Boolean);

function addKeys(question) {
  const form = question.querySelector(':scope > .q-form');
  const input = form?.querySelector('.q-input');
  if (!form || !input || question.querySelector(':scope > .ks1-keys')) return;
  const slips = [...question.querySelectorAll(':scope > .wrong > li')].flatMap((li) => splitList(li.dataset.if));
  const plan = keyPlan(splitList(question.dataset.answers), slips);
  if (!plan) return;
  const doc = question.ownerDocument;
  const group = doc.createElement('div');
  group.className = `ks1-keys ks1-keys-${plan.kind}`;
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Number buttons');
  const setValue = (value) => {
    if (input.readOnly) return;
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const keys = plan.keys.map((number) => {
    const key = doc.createElement('button');
    key.type = 'button';
    key.className = 'ks1-key';
    key.textContent = String(number);
    if (plan.kind === 'pick') key.setAttribute('aria-pressed', 'false');
    key.addEventListener('click', () => setValue(plan.kind === 'pick' ? String(number) : withDigit(input.value, number)));
    return key;
  });
  group.append(...keys);
  if (plan.kind === 'digits') {
    const rub = doc.createElement('button');
    rub.type = 'button';
    rub.className = 'ks1-key ks1-key-rub';
    rub.textContent = 'Rub out';
    rub.addEventListener('click', () => setValue(rubbedOut(input.value)));
    group.append(rub);
    keys.push(rub);
  }
  const show = () => {
    const isLocked = input.readOnly;
    for (const key of keys) {
      key.disabled = isLocked;
      if (plan.kind === 'pick') key.setAttribute('aria-pressed', String(key.textContent === input.value.trim()));
    }
  };
  input.addEventListener('input', show);
  // The engine locks the box when the answer is right, and empties it on "start again": follow both.
  new MutationObserver(show).observe(input, { attributes: true, attributeFilter: ['readonly'] });
  new MutationObserver(show).observe(question, { attributes: true, attributeFilter: ['class'] });
  input.setAttribute('inputmode', 'none');
  form.before(group);
  show();
}

export function initNumberKeys(doc) {
  for (const question of doc.querySelectorAll('main.ks1 .q[data-mode="value"]')) addKeys(question);
}

if (typeof document !== 'undefined') initNumberKeys(document);
