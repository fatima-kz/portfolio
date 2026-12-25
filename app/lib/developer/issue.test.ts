import { describe, expect, it } from 'vitest';
import {
  isFactoryMode,
  isValidSession,
  issueFromMessage,
  safeEqual,
  sessionToken,
} from './issue';

describe('issueFromMessage', () => {
  it('uses the first line as the title and the whole message as the body', () => {
    const { title, body } = issueFromMessage('Fix the navbar\nIt overlaps the hero on mobile.');
    expect(title).toBe('Fix the navbar');
    expect(body).toContain('It overlaps the hero on mobile.');
    expect(body).toContain('Sent from the developer page.');
  });

  it('cuts a long first line at a word', () => {
    const long = 'Make the projects section show a live preview of each project when you hover over it please';
    const { title } = issueFromMessage(long);
    expect(title.length).toBeLessThanOrEqual(81);
    expect(title.endsWith('…')).toBe(true);
    expect(long.startsWith(title.slice(0, -1))).toBe(true);
  });

  it('trims and normalises line endings', () => {
    expect(issueFromMessage('  hello\r\nthere  ').title).toBe('hello');
  });

  it('refuses an empty message', () => {
    expect(() => issueFromMessage('   \n ')).toThrow();
  });
});

describe('sessions', () => {
  it('accepts the token made from the password', () => {
    expect(isValidSession(sessionToken('pw'), 'pw')).toBe(true);
  });

  it('rejects a wrong token, a missing cookie and a missing password', () => {
    expect(isValidSession(sessionToken('other'), 'pw')).toBe(false);
    expect(isValidSession(undefined, 'pw')).toBe(false);
    expect(isValidSession(sessionToken('pw'), undefined)).toBe(false);
  });

  it('compares strings of different lengths safely', () => {
    expect(safeEqual('a', 'ab')).toBe(false);
    expect(safeEqual('ab', 'ab')).toBe(true);
  });
});

describe('isFactoryMode', () => {
  it('knows the three modes', () => {
    expect(['none', 'explore', 'implement'].every(isFactoryMode)).toBe(true);
    expect(isFactoryMode('review')).toBe(false);
  });
});
