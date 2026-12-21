import type { SupabaseClient } from '@supabase/supabase-js';
import { API_CONFIG } from '../../constants/api';
import { getSupabaseClient } from '../../services/supabase';
import { camelizeKeys } from '../../utils/camelize';
import type { Listing, ListingImage } from '../../types/listing';
import type { Rental } from '../../types/rental';
import type { Profile } from '../../types/profile';

// Embedded rows, named by the foreign keys created in the migration.
export const LISTING_SELECT =
  '*, gear_item:gear_items(*), owner:profiles!listings_owner_id_fkey(*), images:listing_images(*)';
export const RENTAL_SELECT =
  `*, listing:listings!rentals_listing_id_fkey(${LISTING_SELECT}), ` +
  'renter:profiles!rentals_renter_id_fkey(*), owner:profiles!rentals_owner_id_fkey(*)';

// The project has no generated database types, so tables are untyped here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db = () => getSupabaseClient() as unknown as SupabaseClient<any, 'public', any>;

/** Throws a readable error when a Supabase call fails; otherwise returns its data. */
export function unwrap<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

/** Drops undefined values so database defaults apply. */
export function defined<T extends Record<string, unknown>>(row: T): Partial<T> {
  return Object.fromEntries(Object.entries(row).filter(([, v]) => v !== undefined)) as Partial<T>;
}

/** Stored paths become public URLs; full URLs are left alone. */
export function imageUrl(storagePath: string): string {
  if (/^https?:\/\//.test(storagePath)) return storagePath;
  return db().storage.from(API_CONFIG.STORAGE.LISTING_IMAGES).getPublicUrl(storagePath).data
    .publicUrl;
}

function withUrls(images: ListingImage[] | undefined): ListingImage[] {
  return [...(images ?? [])]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((image) => ({ ...image, storagePath: imageUrl(image.storagePath) }));
}

export function toListing(row: unknown): Listing {
  const listing = camelizeKeys<Listing>(row);
  return { ...listing, images: withUrls(listing.images) };
}

export function toRental(row: unknown): Rental {
  const rental = camelizeKeys<Rental>(row);
  return { ...rental, listing: rental.listing && toListing(row && (row as { listing: unknown }).listing) };
}

export function toProfile(row: unknown): Profile {
  return camelizeKeys<Profile>(row);
}
