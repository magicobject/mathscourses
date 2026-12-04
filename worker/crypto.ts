// Signed tickets and the per-address key, both made with HMAC-SHA256 from Web Crypto (no runtime dependencies).
import { TICKET_MAX_AGE_MS, TICKET_MIN_AGE_MS } from './limits.mjs';

const encoder = new TextEncoder();

async function importHmacKey(secret: string, usages: readonly ('sign' | 'verify')[]): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [...usages]);
}

function toHex(bytes: ArrayBuffer): string {
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> | undefined {
  if (!/^(?:[0-9a-f]{2})+$/.test(hex)) return undefined;
  const bytes = new Uint8Array(new ArrayBuffer(hex.length / 2));
  for (let index = 0; index < bytes.length; index++) bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16);
  return bytes;
}

/**
 * The key the rate limiter counts under: an HMAC of the UTC date and the sender's address. The address itself is
 * never stored, logged or emailed, and the same address gets a different key on a different UTC day.
 */
export async function makeAddressKey(ipHashKey: string, utcDate: string, address: string): Promise<string> {
  const key = await importHmacKey(ipHashKey, ['sign']);
  return toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(`${utcDate}|${addressBucket(address)}`)));
}

const TICKET_PREFIX = 'v1';

/** A ticket records only when it was made. It is signed, and tied to no person. */
export async function issueTicket(ticketKey: string, nowMs: number): Promise<string> {
  const key = await importHmacKey(ticketKey, ['sign']);
  const body = `${TICKET_PREFIX}.${nowMs}`;
  return `${body}.${toHex(await crypto.subtle.sign('HMAC', key, encoder.encode(body)))}`;
}

/**
 * ok: usable. tooFresh: under 3 seconds old (not our script). tooOld: over 2 hours old (the page fetches a new one).
 * invalid: wrong shape or signature, or made in the future.
 */
export type TicketCheck = 'ok' | 'tooFresh' | 'tooOld' | 'invalid';

export async function checkTicket(
  ticket: string,
  currentKey: string,
  previousKey: string | undefined,
  nowMs: number,
): Promise<TicketCheck> {
  const match = /^v1\.(\d{1,15})\.([0-9a-f]{64})$/.exec(ticket);
  if (!match) return 'invalid';
  const issuedMs = Number(match[1]);
  const signature = fromHex(match[2] ?? '');
  if (signature === undefined) return 'invalid';
  const signedBody = encoder.encode(`${TICKET_PREFIX}.${issuedMs}`);

  const keys = previousKey === undefined ? [currentKey] : [currentKey, previousKey];
  let signatureIsGood = false;
  for (const secret of keys) {
    // crypto.subtle.verify compares in constant time.
    if (await crypto.subtle.verify('HMAC', await importHmacKey(secret, ['verify']), signature, signedBody)) signatureIsGood = true;
  }
  if (!signatureIsGood) return 'invalid';

  const ageMs = nowMs - issuedMs;
  if (ageMs < 0) return 'invalid';
  if (ageMs < TICKET_MIN_AGE_MS) return 'tooFresh';
  if (ageMs > TICKET_MAX_AGE_MS) return 'tooOld';
  return 'ok';
}

/**
 * The part of an address that identifies one household or site: an IPv4 address as it is, an IPv4-mapped IPv6 address
 * as the IPv4 address inside it, and any other IPv6 address as its /64 (the first four groups), because one customer
 * usually holds a whole /64. Text that is not an address is returned unchanged.
 */
export function addressBucket(address: string): string {
  const text = address.trim().toLowerCase();
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(text)) return text;
  const mapped = /^(?:0{0,4}:){0,5}:?ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(text);
  if (mapped?.[1]) return mapped[1];
  if (!/^[0-9a-f:.]+$/.test(text) || !text.includes(':')) return text;
  const [head = '', tail, ...extra] = text.split('::');
  if (extra.length > 0) return text;
  const groupsOf = (part: string): string[] => (part === '' ? [] : part.split(':'));
  const headGroups = groupsOf(head);
  const tailGroups = tail === undefined ? [] : groupsOf(tail);
  const missing = 8 - headGroups.length - tailGroups.length;
  if (tail === undefined ? headGroups.length !== 8 : missing < 1) return text;
  const groups = tail === undefined ? headGroups : [...headGroups, ...Array<string>(missing).fill('0'), ...tailGroups];
  if (groups.some((group) => !/^[0-9a-f]{1,4}$/.test(group))) return text;
  return `${groups.slice(0, 4).map((group) => group.padStart(4, '0')).join(':')}::/64`;
}
