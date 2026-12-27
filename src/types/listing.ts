import type { GearItem, GearItemCreateInput } from './gear';
import type { Profile } from './profile';
import type { ListingSortOption } from './search';
import type { GearCondition } from './gear';

export type AvailabilityStatus = 'available' | 'unavailable' | 'booked';
export type PublishedStatus = 'draft' | 'published' | 'archived';
export type ImageType = 'primary' | 'gallery' | 'condition';

export interface ListingImage {
  id: string;
  listingId: string;
  storagePath: string;
  sortOrder: number;
  imageType: ImageType;
  createdAt: string;
}

export interface Listing {
  id: string;
  gearItemId: string;
  ownerId: string;
  dailyPrice: number;
  depositAmount: number;
  /** Identical units the shop has; one when not said. */
  stock?: number;
  salePrice: number | null;
  damageFeeFixed: number;
  pickupArea: string | null;
  availabilityStatus: AvailabilityStatus;
  minRentalDuration: number;
  policies: string[] | null;
  publishedStatus: PublishedStatus;
  creditPercent: number;
  creditWindowDays: number;
  creditPercentAfterWindow: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;

  // Joined relations
  gearItem?: GearItem;
  owner?: Profile;
  images?: ListingImage[];
}

export interface ListingMapItem {
  id: string;
  listingId: string;
  title: string;
  dailyPrice: number;
  salePrice: number | null;
  category: string;
  shopName: string;
}

export type ListingCreateInput = Pick<
  Listing,
  'gearItemId' | 'dailyPrice' | 'depositAmount' | 'salePrice' | 'damageFeeFixed'
> &
  Partial<
    Pick<
      Listing,
      | 'stock'
      | 'pickupArea'
      | 'minRentalDuration'
      | 'policies'
      | 'publishedStatus'
      | 'creditPercent'
      | 'creditWindowDays'
      | 'creditPercentAfterWindow'
    >
  >;

export type ListingUpdateInput = Partial<
  Pick<
    Listing,
    | 'dailyPrice'
    | 'depositAmount'
    | 'salePrice'
    | 'damageFeeFixed'
    | 'stock'
    | 'pickupArea'
    | 'availabilityStatus'
    | 'minRentalDuration'
    | 'policies'
    | 'publishedStatus'
    | 'creditPercent'
    | 'creditWindowDays'
    | 'creditPercentAfterWindow'
  >
>;

/** What the shop's add/edit form saves: the item plus its listing terms. */
export interface ListingSaveInput {
  gear: GearItemCreateInput;
  listing: Omit<ListingCreateInput, 'gearItemId'>;
}

export interface SavedListing {
  userId: string;
  listingId: string;
  savedAt: string;
}
