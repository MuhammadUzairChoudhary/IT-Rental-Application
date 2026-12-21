import { getShopActions, rentalSortRank } from '../utils/rentalActions';
import { MockProfilesRepository } from '../repositories/ProfilesRepository';
import { MockRentalsRepository } from '../repositories/RentalsRepository';

describe('getShopActions', () => {
  it('lets a shop accept or decline a new request', () => {
    expect(getShopActions('request_sent').map((a) => a.to)).toEqual(['confirmed', 'cancelled']);
  });

  it('walks a rental through the shop-side steps', () => {
    expect(getShopActions('confirmed')[0]?.to).toBe('active');
    expect(getShopActions('active')[0]?.to).toBe('returned');
    expect(getShopActions('overdue')[0]?.to).toBe('returned');
    expect(getShopActions('returned')[0]?.to).toBe('checked');
    expect(getShopActions('checked')[0]?.to).toBe('completed');
  });

  it('offers nothing once a rental is finished', () => {
    expect(getShopActions('completed')).toEqual([]);
    expect(getShopActions('cancelled')).toEqual([]);
    expect(getShopActions('converted_to_purchase')).toEqual([]);
  });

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
