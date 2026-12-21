import rows from './fixtures/postgrest-rows.json';
import { camelizeKeys } from '../utils/camelize';
import { toListing, toRental, imageUrl } from '../repositories/supabase/shared';

jest.mock('../services/supabase', () => ({
  getSupabaseClient: () => ({
    storage: {
      from: (bucket: string) => ({
        getPublicUrl: (path: string) => ({ data: { publicUrl: `https://files.test/${bucket}/${path}` } }),
      }),
    },
  }),
}));

describe('camelizeKeys', () => {
  it('converts nested column names but leaves JSON columns alone', () => {
    const out = camelizeKeys<{ gearItem: { specifications: Record<string, string>; replacementValue: number } }>({
      gear_item: { specifications: { screen_size: '14', cpu_name: 'i5' }, replacement_value: 5 },
    });
    expect(out.gearItem.replacementValue).toBe(5);
    expect(out.gearItem.specifications).toEqual({ screen_size: '14', cpu_name: 'i5' });
  });
});

describe('database rows -> app objects', () => {
  it('maps a listing with its item, shop owner and photos', () => {
    const listing = toListing(rows.listing);
    expect(listing.dailyPrice).toBe(250000);
    expect(listing.salePrice).toBe(8500000);
    expect(listing.creditPercentAfterWindow).toBe(50);
    expect(listing.gearItem?.category).toBe('laptops');
    expect(listing.gearItem?.replacementValue).toBe(8500000);
    expect(listing.owner?.fullName).toBe('Ahmed Raza');
    expect(listing.owner?.isOwner).toBe(true);
    expect(listing.images?.length).toBe(2);
    expect(listing.images?.[0]?.sortOrder).toBe(0);
    expect(listing.images?.[0]?.storagePath).toMatch(/^https:\/\//);
  });

  it('maps a rental with its listing, renter and shop', () => {
    const rental = toRental(rows.rental);
    expect(rental.status).toBe('confirmed');
    expect(rental.renterId).not.toBe(rental.ownerId);
    expect(rental.startDate).toBe('2026-08-15');
    expect(rental.depositHold).toBe(8500000);
    expect(rental.listing?.gearItem?.name).toBe('Dell Latitude 5430');
    expect(rental.listing?.images?.length).toBeGreaterThan(0);
    expect(rental.renter?.fullName).toBe('Sara Malik');
    expect(rental.owner?.fullName).toBe('Ahmed Raza');
  });

  it('turns stored photo paths into public URLs and leaves full URLs alone', () => {
    expect(imageUrl('shop-1/laptop.jpg')).toBe('https://files.test/listing-images/shop-1/laptop.jpg');
    expect(imageUrl('https://example.com/a.jpg')).toBe('https://example.com/a.jpg');
  });
});
