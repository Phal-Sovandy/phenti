import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { filterPlaces } from '../src/lib/filterPlaces.js';
import { SAVED_KEY, loadSaved } from '../src/lib/savedPlaces.js';
import { useMapStore } from '../src/store/useMapStore.js';

let stored;

beforeEach(() => {
  stored = {};
  vi.stubGlobal('localStorage', {
    getItem: (key) => stored[key] ?? null,
    setItem: (key, value) => {
      stored[key] = value;
    },
  });
  useMapStore.setState({ savedIds: [], category: 'all' });
});

afterEach(() => vi.unstubAllGlobals());

const toggle = (id) => useMapStore.getState().toggleSaved(id);

describe('saved places', () => {
  it('stores a bookmark and removes it again', () => {
    toggle('angkor-wat');
    toggle('koh-ker');
    expect(loadSaved()).toEqual(['angkor-wat', 'koh-ker']);
    toggle('angkor-wat');
    expect(loadSaved()).toEqual(['koh-ker']);
    expect(filterPlaces('saved', loadSaved()).map(({ id }) => id)).toEqual(['koh-ker']);
  });

  it('goes back to all places when the last bookmark is removed', () => {
    toggle('koh-ker');
    useMapStore.getState().setCategory('saved');
    toggle('koh-ker');
    expect(useMapStore.getState().category).toBe('all');
  });

  it.each(['{broken', '"text"', 'null', '{}'])('ignores damaged storage: %s', (text) => {
    stored[SAVED_KEY] = text;
    expect(loadSaved()).toEqual([]);
  });

  it('leaves out unknown and repeated places', () => {
    stored[SAVED_KEY] = '["koh-ker","atlantis","koh-ker",3]';
    expect(loadSaved()).toEqual(['koh-ker']);
  });

  it('still works when storage is blocked', () => {
    vi.stubGlobal('localStorage', undefined);
    toggle('koh-ker');
    expect(useMapStore.getState().savedIds).toEqual(['koh-ker']);
    expect(loadSaved()).toEqual([]);
  });
});
