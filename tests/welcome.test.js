import { afterEach, expect, it, vi } from 'vitest';
import { isFirstVisit, rememberVisit } from '../src/lib/welcome.js';

afterEach(() => vi.unstubAllGlobals());

it('welcomes a visitor only once', () => {
  const stored = new Map();
  vi.stubGlobal('localStorage', { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) });
  expect(isFirstVisit()).toBe(true);
  rememberVisit();
  expect(isFirstVisit()).toBe(false);
});

it('does not break when storage is blocked', () => {
  vi.stubGlobal('localStorage', undefined);
  expect(rememberVisit).not.toThrow();
  expect(isFirstVisit()).toBe(true);
});
