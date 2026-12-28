import { beforeEach, describe, expect, it } from 'vitest';
import { PLACES } from '../src/data/places.js';
import { ALL_PROVINCES } from '../src/data/provinces.js';
import { PROVINCES, filterPlaces } from '../src/lib/filterPlaces.js';
import { useMapStore } from '../src/store/useMapStore.js';

const ids = (places) => places.map(({ id }) => id);
const state = () => useMapStore.getState();

beforeEach(() => useMapStore.setState({ category: 'all', province: 'all', selectedId: null, savedIds: [] }));

describe('province filter', () => {
  it('puts every place in exactly one province', () => {
    expect(PROVINCES.flatMap((name) => ids(filterPlaces('all', [], name))).sort()).toEqual(ids(PLACES).sort());
  });

  it('spells the provinces as the suggestion form does', () => {
    expect(PROVINCES.filter((name) => !ALL_PROVINCES.includes(name))).toEqual([]);
  });

  it('works together with a category and with saved places', () => {
    const temples = filterPlaces('temple', [], 'Siem Reap');
    expect(temples.length).toBeGreaterThan(0);
    expect(temples.every((place) => place.category === 'temple' && place.province === 'Siem Reap')).toBe(true);
    expect(ids(filterPlaces('saved', ['angkor-wat', 'koh-ker'], 'Siem Reap'))).toEqual(['angkor-wat']);
  });

  it('goes back to all categories when the province has none of the chosen one', () => {
    state().setCategory('coast');
    state().setProvince('Siem Reap');
    expect(state().category).toBe('all');
    state().setCategory('temple');
    state().setProvince('Preah Vihear');
    expect(state().category).toBe('temple');
  });

  it('closes an open place only when it is in another province', () => {
    state().selectPlace('angkor-wat');
    state().setProvince('Siem Reap');
    expect(state().selectedId).toBe('angkor-wat');
    state().setProvince('Kep');
    expect(state().selectedId).toBe(null);
  });

  it('leaves the saved filter when the last bookmark in the province is removed', () => {
    useMapStore.setState({ savedIds: ['koh-ker'], category: 'saved', province: 'Siem Reap' });
    state().setSaved(['koh-ker']);
    expect(state()).toMatchObject({ category: 'all', province: 'Siem Reap' });
  });
});
