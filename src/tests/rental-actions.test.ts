import { rentalSortRank } from '../utils/rentalActions';
import { MockProfilesRepository } from '../repositories/ProfilesRepository';
import { MockRentalsRepository } from '../repositories/RentalsRepository';

describe('rentalSortRank', () => {
  it('sorts open requests before finished rentals', () => {
    expect(rentalSortRank('request_sent')).toBeLessThan(rentalSortRank('active'));
    expect(rentalSortRank('active')).toBeLessThan(rentalSortRank('completed'));
  });
});

describe('shop profile and rental updates (sample data)', () => {
  it('creates a shop and marks the member as an owner', async () => {
    const repo = new MockProfilesRepository();
    expect(await repo.getShopProfile('user-2')).toBeNull();
    const saved = await repo.saveShopProfile('user-1', {
      shopName: 'New Name',
      area: null,
      address: null,
      contactPhone: null,
      whatsappNumber: null,
      openingHours: null,
    });
    expect(saved.shopName).toBe('New Name');
    expect((await repo.getShopProfile('user-1'))?.verified).toBe(true);
  });

  it('moves a rental forward', async () => {
    const repo = new MockRentalsRepository();
    const updated = await repo.updateRental('rental-1', { status: 'active' });
    expect(updated.status).toBe('active');
  });
});
