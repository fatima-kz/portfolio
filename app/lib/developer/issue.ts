import { createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'developer_session';

/** What the factory should do with a new issue. */
export type FactoryMode = 'none' | 'explore' | 'implement';

export const FACTORY_LABELS: Record<FactoryMode, string[]> = {
  none: [],
  explore: ['agent:explore'],
  implement: ['agent:implement'],
};

const TITLE_MAX = 80;

/**
 * Turns one chat message into an issue. The first line is the title, cut at
 * a word near 80 characters; the whole message is the body.
 */
export function issueFromMessage(message: string): { title: string; body: string } {
  const text = message.replace(/\r\n/g, '\n').trim();
  if (!text) throw new Error('The message is empty.');

  const firstLine = text.split('\n')[0].trim();
  let title = firstLine;
  if (title.length > TITLE_MAX) {
    const cut = title.slice(0, TITLE_MAX);
    const space = cut.lastIndexOf(' ');
    title = `${(space > TITLE_MAX / 2 ? cut.slice(0, space) : cut).trimEnd()}…`;
  }

  return { title, body: `${text}\n\n---\n_Sent from the developer page._` };
}

export function isFactoryMode(value: unknown): value is FactoryMode {
  return value === 'none' || value === 'explore' || value === 'implement';
}

/** The session cookie's value: an HMAC of a fixed string, keyed by the password. */
export function sessionToken(password: string): string {
  return createHmac('sha256', password).update('developer-session-v1').digest('hex');
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function isValidSession(cookie: string | undefined, password: string | undefined): boolean {
  if (!cookie || !password) return false;
  return safeEqual(cookie, sessionToken(password));
}
