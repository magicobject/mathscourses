// Builds the plain-text emails the Worker sends. Nothing a visitor typed ever goes in the subject, "from" or "to";
// the body holds only the fields the spec lists. No HTML, no reply-to, no cc, no bcc, no custom headers.
import { FEEDBACK_FROM_ADDRESS, SITE_ORIGIN } from './limits.mjs';
import { defangLinks, toSingleLine } from './text.ts';
import type { FeedbackBody } from './validate.ts';
import type { OutgoingEmail, PageEntry, Rating, Role } from './types.ts';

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

export function buildFeedbackEmail(body: FeedbackBody, page: PageEntry, recipient: string, receivedAt: Date): OutgoingEmail {
  const box = (heading: string, text: string): string => `${heading}\n${text.trim() === '' ? '(nothing written)' : defangLinks(text.trim())}`;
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

export type CapAlertKind = 'notes' | 'ratings';

/** The once-a-day "cap reached" alert. It carries no note, path or count: only that the cap was hit. */
export function buildCapAlertEmail(kind: CapAlertKind, recipient: string, utcDay: string): OutgoingEmail {
  const subject = kind === 'notes' ? 'Page feedback: note limit reached' : 'Page ratings: daily limit reached';
  const what = kind === 'notes'
    ? 'The limit on feedback notes was reached, so new notes are being refused until it resets.'
    : 'The daily limit on page ratings was reached, so new ratings are not being counted until tomorrow (UTC).';
  return {
    from: FEEDBACK_FROM_ADDRESS,
    to: recipient,
    subject,
    text: `${what}\nDay (UTC): ${utcDay}\nThis is the only alert you will get for it today.\n`,
  };
}

/** True if the text is one plain address with no spaces, line breaks, commas or angle brackets. */
export function looksLikeSingleAddress(address: string | undefined): address is string {
  return typeof address === 'string' && /^[^\s@,;<>"']+@[^\s@,;<>"']+\.[^\s@,;<>"']+$/.test(address);
}
