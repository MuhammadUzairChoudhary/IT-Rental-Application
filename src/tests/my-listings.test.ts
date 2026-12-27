import { listingState, shortAmount } from '../utils/myListings';
import type { Listing } from '../types/listing';
import type { Rental } from '../types/rental';

const listing = (over: Partial<Listing>) =>
  ({ publishedStatus: 'published', availabilityStatus: 'available', ...over }) as Listing;

describe('my listings', () => {
  it('says whether a listing is a draft, out on rent, unlisted or available', () => {
    expect(listingState(listing({ publishedStatus: 'draft' }), [])).toBe('draft');
    expect(listingState(listing({ availabilityStatus: 'booked' }), [{} as Rental])).toBe('rented');
    expect(listingState(listing({ availabilityStatus: 'unavailable' }), [])).toBe('unlisted');
    expect(listingState(listing({}), [])).toBe('available');
  });

  it('shortens only amounts that stay exact', () => {
    expect(shortAmount(1500000)).toBe('Rs. 15k');
    expect(shortAmount(250000)).toBe('Rs. 2.5k');
    expect(shortAmount(123400)).toBe('Rs. 1,234');
  });
});
