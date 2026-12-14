import type { GearCategory } from './gear';
import type { GearCondition } from './gear';

export type ListingSortOption =
  | 'recommended'
  | 'lowest_price'
  | 'lowest_deposit'
  | 'highest_rated'
  | 'fastest_response'
  | 'most_rented'
  | 'recently_added';

export interface ListingSearchInput {
  query?: string;
  category?: GearCategory;
  condition?: GearCondition[];
  startDate?: string;
  endDate?: string;
  minimumDailyPriceMinor?: number;
  maximumDailyPriceMinor?: number;
  maximumDepositMinor?: number;
  availableToBuy?: boolean;
  verifiedShopsOnly?: boolean;
  sort?: ListingSortOption;
  page?: number;
  limit?: number;
  [key: string]: unknown;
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
