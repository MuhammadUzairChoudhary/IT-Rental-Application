import type { Listing } from '../types/listing';
import type { Rental } from '../types/rental';

export type ListingState = 'available' | 'rented' | 'draft' | 'unlisted';

/** How a listing shows to its shop. `out` is its rentals that are with a renter now. */
export function listingState(listing: Listing, out: Rental[]): ListingState {
  if (listing.publishedStatus !== 'published') return 'draft';
  if (out.length > 0) return 'rented';
  return listing.availabilityStatus === 'unavailable' ? 'unlisted' : 'available';
}

/** "Rs. 15k" where the amount is in round hundreds of thousands of rupees, else in full. */
export function shortAmount(paisa: number): string {
  const rupees = Math.round(paisa / 100);
  if (rupees >= 1000 && rupees % 100 === 0) return `Rs. ${rupees / 1000}k`;
  return `Rs. ${rupees.toLocaleString('en-US')}`;
}
