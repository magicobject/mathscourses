// "Tell us about this page": the quick rating (three faces) and the fuller form. Markup: templates/feedback.html.
// The section is hidden until every handler below is attached (spec 3.1, AC59), so with JavaScript off nothing shows.
// Nothing here runs on page load except attaching handlers: the first request happens on a click or the first keystroke.
// The one thing kept on this device is the rating you chose, under one key (spec AC65). Nothing else is stored.
// Before a note is posted it is checked by the personal-details screen (worker/personal-details.mjs, copied to
// js/personal-details.mjs by the build, the same file the Worker uses). A note that looks as if it holds personal
// details is not sent: the pupil is asked to take them out, and their words stay where they are.

const section = document.querySelector('[data-page-feedback]');
if (section instanceof HTMLElement) void start(section);

async function start(root) {
  // The screen is loaded first and the form stays hidden without it, so a note can never skip the check.
  let screen;
  try {
    screen = await import(new URL(root.dataset.screenSrc ?? '', document.baseURI).href);
  } catch {
    return;
  }
  const pagePath = root.dataset.pagePath ?? '';
  const maxCodePoints = Number(root.dataset.max);
  const waitMs = Number(root.dataset.waitMs);
  const storageKey = root.dataset.storageKey ?? '';
  const RATING_WORDS = { happy: 'Happy', 'not-sure': 'Not sure', unhappy: 'Unhappy' };

  const byId = (id) => root.querySelector(`#${id}`);
  const faces = [...root.querySelectorAll('.pf-face')];
  const ratingMessage = byId('pf-rating-message');
  const moreButton = byId('pf-more');
  const details = byId('pf-details');
  const body = byId('pf-body');
  const boxes = [...root.querySelectorAll('textarea[data-box]')];
  const roleSelect = byId('pf-role');
  const trapInput = byId('pf-reference');
  const errorLine = byId('pf-error');
  const statusLine = byId('pf-status');
  const sendButton = byId('pf-send');
  const chosenLine = byId('pf-chosen');
  const chosenText = byId('pf-chosen-text');
  const chosenRemove = byId('pf-chosen-remove');

  // ---- what this device remembers: page path -> rating, under one key, and nothing else ----
  function readRemembered() {
    const remembered = Object.create(null);
    try {
      const parsed = JSON.parse(window.localStorage.getItem(storageKey) ?? 'null');
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        for (const [path, rating] of Object.entries(parsed).slice(0, 2000)) {
          if (typeof path === 'string' && typeof rating === 'string' && Object.hasOwn(RATING_WORDS, rating)) remembered[path] = rating;
        }
      }
    } catch {
      // No storage, or a value that is not valid JSON: carry on as if nothing was remembered.
    }
    return remembered;
  }
  function remember(rating) {
    try {
      const remembered = readRemembered();
      remembered[pagePath] = rating;
      window.localStorage.setItem(storageKey, JSON.stringify(remembered));
    } catch {
      // Storage is a courtesy only.
    }
  }

  // ---- the quick rating ----
  let ratingChosenInThisView = null; // only a rating chosen in this page view travels with a note (spec R15)
  let ratingRequestIsRunning = false;

  function showPressed(rating) {
    for (const face of faces) face.setAttribute('aria-pressed', String(face.dataset.rating === rating));
  }
  function showChosenInForm() {
    const isShown = ratingChosenInThisView !== null;
    chosenLine.hidden = !isShown;
    chosenText.textContent = isShown ? `Your rating: ${RATING_WORDS[ratingChosenInThisView]} (sent with your note)` : '';
  }
  async function postRating(rating) {
    try {
      const response = await fetch('/api/rating', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pagePath, rating }),
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
      });
      const reply = await response.json();
      return response.ok && reply.status === 'counted';
    } catch {
      return false;
    }
  }
  async function onFace(face) {
    const rating = face.dataset.rating ?? '';
    const earlier = readRemembered()[pagePath];
    moreButton.hidden = false;
    if (earlier) {
      showPressed(earlier);
      ratingMessage.textContent = 'You have already rated this page.';
      return;
    }
    if (ratingRequestIsRunning) return;
    ratingRequestIsRunning = true;
    ratingChosenInThisView = rating;
    showChosenInForm();
    showPressed(rating);
    const wasCounted = await postRating(rating);
    ratingRequestIsRunning = false;
    if (wasCounted) {
      remember(rating);
      ratingMessage.textContent = 'Thanks, your rating was counted.';
    } else {
      showPressed(null);
      ratingMessage.textContent = "Your rating didn't count this time.";
    }
  }
  for (const face of faces) face.addEventListener('click', () => { void onFace(face); });
  moreButton.addEventListener('click', () => {
    details.open = true;
    moreButton.hidden = true;
    boxes[0]?.focus();
  });
  chosenRemove.addEventListener('click', () => {
    ratingChosenInThisView = null;
    showChosenInForm();
  });

  // ---- the fuller form ----
  const codePointCount = (text) => [...text.normalize('NFC')].length;
  let ticketRequest = null; // fetched on the first keystroke, never on page load
  let ticket = null; // { value, receivedAtMs }
  let ticketRouteIsPaused = false;
  let isSending = false;

  async function fetchTicket() {
    try {
      const response = await fetch('/api/feedback/ticket', { cache: 'no-store', referrerPolicy: 'no-referrer' });
      const reply = await response.json();
      ticket = response.ok && typeof reply.ticket === 'string' ? { value: reply.ticket, receivedAtMs: performance.now() } : null;
      ticketRouteIsPaused = response.status === 503 && reply.status === 'paused';
    } catch {
      ticket = null;
    }
  }
  function ensureTicketRequested() {
    if (ticketRequest === null) ticketRequest = fetchTicket();
    return ticketRequest;
  }
  /** Waits until the ticket is old enough by this page's own clock, so the server never sees a too-fresh one. */
  async function readyTicket() {
    await ensureTicketRequested();
    if (ticket === null) {
      ticketRequest = null; // the first request failed: ask once more
      await ensureTicketRequested();
    }
    if (ticket === null) return null;
    const remainingMs = waitMs - (performance.now() - ticket.receivedAtMs);
    if (remainingMs > 0) await new Promise((resolve) => setTimeout(resolve, remainingMs));
    return ticket.value;
  }

  function updateCount(box) {
    const count = byId(`${box.id}-count`);
    const size = codePointCount(box.value);
    count.textContent = `${size} of ${maxCodePoints}`;
    count.classList.toggle('pf-over', size > maxCodePoints);
  }
  for (const box of boxes) {
    box.addEventListener('input', () => {
      void ensureTicketRequested();
      updateCount(box);
      errorLine.textContent = '';
      box.removeAttribute('aria-invalid');
    });
  }

  function showError(message, boxToFocus) {
    errorLine.textContent = message;
    if (boxToFocus) {
      boxToFocus.setAttribute('aria-invalid', 'true');
      boxToFocus.setAttribute('aria-describedby', `${boxToFocus.id}-count pf-error`);
      boxToFocus.focus();
    }
  }

  function noteBody(currentTicket) {
    const [liked, problem, improve] = boxes.map((box) => box.value);
    const note = { ticket: currentTicket, pagePath, role: roleSelect.value, liked, problem, improve, reference: trapInput.value };
    return ratingChosenInThisView === null ? note : { ...note, rating: ratingChosenInThisView };
  }

  /** One of 'sent', 'rate-limited', 'paused', 'expired', 'personal-details', 'error'. */
  async function postNote() {
    const currentTicket = await readyTicket();
    if (currentTicket === null) return ticketRouteIsPaused ? 'paused' : 'error';
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteBody(currentTicket)),
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
      });
      if (response.ok) return 'sent';
      if (response.status === 409) return 'expired';
      if (response.status === 429) return 'rate-limited';
      if (response.status === 422) return 'personal-details';
      const reply = await response.json().catch(() => ({}));
      return response.status === 503 && reply.status === 'paused' ? 'paused' : 'error';
    } catch {
      return 'error';
    }
  }
  async function sendWithOneRetry() {
    let outcome = await postNote();
    if (outcome === 'expired') {
      // The ticket was too old: fetch a new one, wait until it is old enough, and send once more.
      ticket = null;
      ticketRequest = null;
      outcome = await postNote();
    }
    return outcome === 'expired' ? 'error' : outcome;
  }

  const FAILURE_MESSAGES = {
    'rate-limited': 'Please wait a moment and try again. Your words are still here.',
    paused: 'Notes are not available yet. Please try again later.',
    error: "Sorry, that didn't send. Your words are still here, please try again in a minute.",
  };

  function showThanks() {
    const thanks = document.createElement('p');
    thanks.className = 'pf-thanks';
    thanks.tabIndex = -1;
    thanks.setAttribute('role', 'status');
    thanks.textContent = 'Thank you. Your note has been sent.';
    body.replaceChildren(thanks);
    thanks.focus();
  }

  async function onSend() {
    if (isSending) return;
    errorLine.textContent = '';
    statusLine.textContent = '';
    if (boxes.every((box) => box.value.trim() === '')) {
      showError('Please write something in at least one box.', boxes[0]);
      return;
    }
    const tooLong = boxes.find((box) => codePointCount(box.value) > maxCodePoints);
    if (tooLong) {
      showError(`That answer is too long. Please keep it under ${maxCodePoints} characters.`, tooLong);
      return;
    }
    const personalDetails = screen.findPersonalDetailsInAny(boxes.map((box) => box.value));
    if (personalDetails !== null) {
      showError(screen.personalDetailsMessage(personalDetails.kind), boxes[personalDetails.index]);
      return;
    }
    isSending = true;
    sendButton.disabled = true;
    sendButton.textContent = 'Sending...';
    statusLine.textContent = 'Sending...';
    const outcome = await sendWithOneRetry();
    isSending = false;
    if (outcome === 'sent') {
      showThanks();
      return;
    }
    sendButton.disabled = false;
    sendButton.textContent = 'Send';
    statusLine.textContent = '';
    if (outcome === 'personal-details') {
      showError(screen.PERSONAL_DETAILS_FALLBACK_MESSAGE, boxes[0]);
      return;
    }
    statusLine.textContent = FAILURE_MESSAGES[outcome];
  }
  // A button, not a form submit: pressing Enter can never post the note into the address bar (spec AC59).
  sendButton.addEventListener('click', () => { void onSend(); });

  // ---- everything is attached: now show it ----
  // A remembered rating is not shown as pressed here: it is only revealed after the pupil clicks a face.
  root.hidden = false;
}
