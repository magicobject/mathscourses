// The contact page's form (/contact.html). Markup: src/pages/contact.html. The section is hidden until every handler
// below is attached, so with JavaScript off nothing shows (the page's <noscript> says what to do instead).
// Nothing here runs on page load except attaching handlers: the first request happens on the first keystroke.
// Nothing at all is stored on this device. There is no form element, only a plain button, so pressing Enter in a box can
// never post it. Before anything is posted the message is checked by the personal-details screen and the reply address
// by the strict reply-address check: the very same files the Worker uses (copied to js/ by the build).

const section = document.querySelector('[data-contact-form]');
if (section instanceof HTMLElement) void start(section);

async function start(root) {
  // Both checks are loaded first and the form stays hidden without them, so a message can never skip them.
  let screen;
  let replyCheck;
  try {
    [screen, replyCheck] = await Promise.all([
      import(new URL(root.dataset.screenSrc ?? '', document.baseURI).href),
      import(new URL(root.dataset.replySrc ?? '', document.baseURI).href),
    ]);
  } catch {
    return;
  }
  const maxCodePoints = Number(root.dataset.max);
  const waitMs = Number(root.dataset.waitMs);

  const byId = (id) => root.querySelector(`#${id}`);
  const body = byId('cf-body');
  const topicSelect = byId('cf-topic');
  const messageBox = byId('cf-message');
  const messageCount = byId('cf-message-count');
  const replyBox = byId('cf-reply');
  const trapInput = byId('cf-reference');
  const errorLine = byId('cf-error');
  const statusLine = byId('cf-status');
  const sendButton = byId('cf-send');

  const ELSEWHERE = 'You do not have to use this form: a request about your own information can be made in any way you like.';
  const MESSAGES = {
    chooseTopic: 'Please choose what this is about.',
    writeSomething: 'Please write a message.',
    tooLong: `That message is too long. Please keep it under ${maxCodePoints} characters.`,
    badReplyAddress: 'That email address does not look right. Please check it, or leave the box empty.',
    emailInMessage: 'Please put your email address only in the email box.',
    somethingPersonal: "It looks like there's something personal in your message. Please take it out and press Send again.",
  };
  const FAILURE_MESSAGES = {
    'rate-limited': 'Please wait a moment and try again. Your words are still here.',
    paused: `Messages cannot be sent just now. Please try again later. ${ELSEWHERE}`,
    error: `Sorry, that didn't send. Your words are still here, please try again in a minute, or later. ${ELSEWHERE}`,
  };

  const codePointCount = (text) => [...text.normalize('NFC')].length;
  let ticketRequest = null; // fetched on the first keystroke, never on page load
  let ticket = null; // { value, receivedAtMs }
  let ticketRouteIsPaused = false;
  let isSending = false;

  async function fetchTicket() {
    try {
      const response = await fetch('/api/contact/ticket', { cache: 'no-store', referrerPolicy: 'no-referrer' });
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

  function updateCount() {
    const size = codePointCount(messageBox.value);
    messageCount.textContent = `${size} of ${maxCodePoints}`;
    messageCount.classList.toggle('pf-over', size > maxCodePoints);
  }
  function clearInvalid() {
    errorLine.textContent = '';
    for (const field of [topicSelect, messageBox, replyBox]) {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
    messageBox.setAttribute('aria-describedby', 'cf-message-count');
  }
  messageBox.addEventListener('input', () => {
    void ensureTicketRequested();
    updateCount();
    clearInvalid();
  });
  for (const field of [topicSelect, replyBox]) {
    field.addEventListener('input', () => {
      void ensureTicketRequested();
      clearInvalid();
    });
  }

  function showError(message, fieldToFocus) {
    errorLine.textContent = message;
    fieldToFocus.setAttribute('aria-invalid', 'true');
    fieldToFocus.setAttribute('aria-describedby', fieldToFocus === messageBox ? 'cf-message-count cf-error' : 'cf-error');
    fieldToFocus.focus();
  }

  /** The reply address is left out of the request altogether when the box is empty. */
  function messageBody(currentTicket) {
    const message = { ticket: currentTicket, topic: topicSelect.value, message: messageBox.value, reference: trapInput.value };
    const replyAddress = replyBox.value.trim();
    return replyAddress === '' ? message : { ...message, replyAddress };
  }

  /** One of 'sent', 'rate-limited', 'paused', 'expired', 'personal-details', 'bad-reply-address', 'error'. */
  async function postMessage() {
    const currentTicket = await readyTicket();
    if (currentTicket === null) return ticketRouteIsPaused ? 'paused' : 'error';
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(messageBody(currentTicket)),
        cache: 'no-store',
        referrerPolicy: 'no-referrer',
      });
      if (response.ok) return 'sent';
      if (response.status === 409) return 'expired';
      if (response.status === 429) return 'rate-limited';
      if (response.status === 422) return 'personal-details';
      const reply = await response.json().catch(() => ({}));
      if (response.status === 400 && reply.status === 'bad-reply-address') return 'bad-reply-address';
      return response.status === 503 && reply.status === 'paused' ? 'paused' : 'error';
    } catch {
      return 'error';
    }
  }
  async function sendWithOneRetry() {
    let outcome = await postMessage();
    if (outcome === 'expired') {
      // The ticket was too old: fetch a new one, wait until it is old enough, and send once more.
      ticket = null;
      ticketRequest = null;
      outcome = await postMessage();
    }
    return outcome === 'expired' ? 'error' : outcome;
  }

  function showThanks() {
    const thanks = document.createElement('p');
    thanks.className = 'pf-thanks';
    thanks.tabIndex = -1;
    thanks.setAttribute('role', 'status');
    thanks.textContent = 'Thank you. Your message has been sent.';
    body.replaceChildren(thanks);
    thanks.focus();
  }

  async function onSend() {
    if (isSending) return;
    clearInvalid();
    statusLine.textContent = '';
    if (topicSelect.value === '') {
      showError(MESSAGES.chooseTopic, topicSelect);
      return;
    }
    if (messageBox.value.trim() === '') {
      showError(MESSAGES.writeSomething, messageBox);
      return;
    }
    if (codePointCount(messageBox.value) > maxCodePoints) {
      showError(MESSAGES.tooLong, messageBox);
      return;
    }
    const replyAddress = replyBox.value.trim();
    if (replyAddress !== '' && !replyCheck.isValidReplyAddress(replyAddress)) {
      showError(MESSAGES.badReplyAddress, replyBox);
      return;
    }
    const personalDetails = screen.findPersonalDetails(messageBox.value);
    if (personalDetails !== null) {
      showError(personalDetails === 'email' ? MESSAGES.emailInMessage : MESSAGES.somethingPersonal, messageBox);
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
      showError(MESSAGES.somethingPersonal, messageBox);
      return;
    }
    if (outcome === 'bad-reply-address') {
      showError(MESSAGES.badReplyAddress, replyBox);
      return;
    }
    statusLine.textContent = FAILURE_MESSAGES[outcome];
  }
  // A button, not a form submit: pressing Enter can never post the message into the address bar.
  sendButton.addEventListener('click', () => { void onSend(); });

  // ---- everything is attached: now show it ----
  root.hidden = false;
}
