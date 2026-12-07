// Builds the plain-text emails the Worker sends. Nothing a visitor typed ever goes in the subject, "from" or "to";
// the body holds only the fields the spec lists. No HTML, no reply-to, no cc, no bcc, no custom headers.
import { CONTACT_FROM_ADDRESS, CONTACT_TOPIC_LABELS, FEEDBACK_FROM_ADDRESS, SITE_ORIGIN } from './limits.mjs';
import { defangLinks, toSingleLine } from './text.ts';
import type { ContactBody, FeedbackBody } from './validate.ts';
import type { ContactTopic, OutgoingEmail, PageEntry, Rating, Role } from './types.ts';

export const TYPED_BY_VISITOR_WARNING = 'Typed by an anonymous visitor. Links are not checked.';

export function roleWording(role: Role): string {
  switch (role) {
    case 'student': return 'Student';
    case 'parent': return 'Parent';
    case 'teacher': return 'Teacher';
    case 'rather-not-say': return 'Rather not say';
    default: return assertNever(role);
  }
}

export function ratingWording(rating: Rating): string {
  switch (rating) {
    case 'happy': return 'Happy';
    case 'not-sure': return 'Not sure';
    case 'unhappy': return 'Unhappy';
    default: return assertNever(rating);
  }
}

function assertNever(value: never): never {
  throw new Error(`Unhandled value: ${String(value)}`);
}

/** The time a note arrived, cut back to the hour (UTC) so an email cannot be matched to a moment: "2026-12-03 10:00". */
function receivedToTheHour(receivedAt: Date): string {
  return `${receivedAt.toISOString().slice(0, 13).replace('T', ' ')}:00 UTC`;
}

/** The link in an email: the site's address plus a path that was checked against the build's list. */
export function pageLink(page: PageEntry): string {
  return `${SITE_ORIGIN}${page.path}`;
}

/** Each line a visitor typed starts with "> ", so it can never pass for the email's own lines (security review N3, 7 Dec 2026). */
function quoteTypedLines(text: string): string {
  return defangLinks(text.trim()).split(/\r\n|\r|\n/).map((line) => `> ${line}`).join('\n');
}

export function buildFeedbackEmail(body: FeedbackBody, page: PageEntry, recipient: string, receivedAt: Date): OutgoingEmail {
  const box = (heading: string, text: string): string => `${heading}\n${text.trim() === '' ? '(nothing written)' : quoteTypedLines(text)}`;
  const lines = [
    TYPED_BY_VISITOR_WARNING,
    '',
    `Course: ${toSingleLine(page.course)}`,
    `Page: ${toSingleLine(page.title)}`,
    `Link: ${pageLink(page)}`,
    `Role: ${roleWording(body.role)}`,
    ...(body.rating === undefined ? [] : [`Rating: ${ratingWording(body.rating)}`]),
    `Received: ${receivedToTheHour(receivedAt)}`,
    '',
    box('What do you like about this page?', body.liked),
    '',
    box('Is anything wrong, confusing or broken?', body.problem),
    '',
    box('How could we make it better?', body.improve),
    '',
  ];
  return {
    from: FEEDBACK_FROM_ADDRESS,
    to: recipient,
    subject: `Feedback: ${toSingleLine(page.title)}`,
    text: lines.join('\n'),
  };
}

export const CONTACT_TYPED_BY_VISITOR_WARNING = 'Typed by an anonymous visitor. Links are not checked. The reply address was not checked either: it may not belong to the sender.';

/** The subject of a contact email: fixed text for each topic, so nothing the visitor typed is ever in it. */
export function contactSubject(topic: ContactTopic): string {
  switch (topic) {
    case 'privacy': return 'Contact page: privacy or information request';
    case 'site': return 'Contact page: problem with the site';
    case 'other': return 'Contact page: message';
    default: return assertNever(topic);
  }
}

/**
 * The email for one contact message. It is exactly { from, to, subject, text }: no reply-to, cc, bcc or headers.
 * The reply address, if any, appears only in the text, under a label that says the visitor typed it and it was not
 * checked. `recipient` must come from the CONTACT_TO secret and from nowhere else.
 */
export function buildContactEmail(body: ContactBody, recipient: string, receivedAt: Date): OutgoingEmail {
  const lines = [
    CONTACT_TYPED_BY_VISITOR_WARNING,
    '',
    `Topic: ${CONTACT_TOPIC_LABELS[body.topic]}`,
    `Reply address (typed by the visitor, not checked): ${body.replyAddress ?? '(none given)'}`,
    `Received: ${receivedToTheHour(receivedAt)}`,
    '',
    'Message (each line the visitor typed starts with "> ", so it can never pass for the lines above):',
    ...defangLinks(body.message.trim()).split(/\r\n|\r|\n/).map((line) => `> ${line}`),
    '',
  ];
  return { from: CONTACT_FROM_ADDRESS, to: recipient, subject: contactSubject(body.topic), text: lines.join('\n') };
}

export type CapAlertKind = 'notes' | 'ratings' | 'contact';

/** The once-a-day "cap reached" alert. It carries no note, path or count: only that the cap was hit. */
export function buildCapAlertEmail(kind: CapAlertKind, recipient: string, utcDay: string): OutgoingEmail {
  const text = (what: string): string => `${what}\nDay (UTC): ${utcDay}\nThis is the only alert you will get for it today.\n`;
  switch (kind) {
    case 'notes':
      return {
        from: FEEDBACK_FROM_ADDRESS,
        to: recipient,
        subject: 'Page feedback: note limit reached',
        text: text('The limit on feedback notes was reached, so new notes are being refused until it resets.'),
      };
    case 'ratings':
      return {
        from: FEEDBACK_FROM_ADDRESS,
        to: recipient,
        subject: 'Page ratings: daily limit reached',
        text: text('The daily limit on page ratings was reached, so new ratings are not being counted until tomorrow (UTC).'),
      };
    case 'contact':
      return {
        from: CONTACT_FROM_ADDRESS,
        to: recipient,
        subject: 'Contact page: message limit reached',
        text: text('The limit on contact page messages was reached, so new messages are being refused until it resets.'),
      };
    default:
      return assertNever(kind);
  }
}

/** True if the text is one plain address with no spaces, line breaks, commas or angle brackets. */
export function looksLikeSingleAddress(address: string | undefined): address is string {
  return typeof address === 'string' && /^[^\s@,;<>"']+@[^\s@,;<>"']+\.[^\s@,;<>"']+$/.test(address);
}
