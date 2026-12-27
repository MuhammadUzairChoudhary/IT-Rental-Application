import { loadDummyData } from '../mocks/dummy';
import { mockListings, mockSavedIds } from '../mocks/data';
import { RENTAL_STATUS_ORDER } from '../types/rental';

describe('dummy data', () => {
  const dummy = loadDummyData();

  it('has at least 50 listings with owners and photos', () => {
    const added = mockListings.filter((l) => l.id.startsWith('dummy-'));
    expect(added.length).toBeGreaterThanOrEqual(50);
    for (const l of added) {
      expect(l.owner).toBeDefined();
      expect(l.images?.length).toBeGreaterThan(0);
    }
    expect(mockSavedIds.every((id) => mockListings.some((l) => l.id === id))).toBe(true);
  });

  it('shows the tester every rental state', () => {
    const states = new Set(dummy.rentals.map((r) => r.status));
    for (const status of RENTAL_STATUS_ORDER) expect(states).toContain(status);
    for (const r of dummy.rentals) expect([r.listing, r.renter, r.owner].every(Boolean)).toBe(true);
    expect(dummy.messages.some((m) => m.readAt === null && m.senderId !== 'user-1')).toBe(true);
  });

  it('takes no photo from another website', () => {
    const addresses = mockListings.flatMap((l) => (l.images ?? []).map((i) => i.storagePath));
    expect(addresses.filter((a) => a.includes('unsplash.com'))).toEqual([]);
  });

  it('loads once', () => {
    const count = mockListings.length;
    expect(loadDummyData()).toBe(dummy);
    expect(mockListings.length).toBe(count);
  });
});
