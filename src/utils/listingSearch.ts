import { findType, typeIdOf } from '../constants/catalog';
import type { Listing } from '../types/listing';
import type { ListingSearchInput } from '../types/search';

function applySorting(listings: Listing[], sort?: string): Listing[] {
  const sorted = [...listings];
  switch (sort) {
    case 'lowest_price':
      sorted.sort((a, b) => a.dailyPrice - b.dailyPrice);
      break;
    case 'lowest_deposit':
      sorted.sort((a, b) => a.depositAmount - b.depositAmount);
      break;
    case 'highest_rated':
      sorted.sort((a, b) => (b.owner?.ratingAverage ?? 0) - (a.owner?.ratingAverage ?? 0));
      break;
    case 'most_rented':
      sorted.sort((a, b) => (b.owner?.ratingCount ?? 0) - (a.owner?.ratingCount ?? 0));
      break;
    case 'recently_added':
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'recommended':
    default:
      sorted.sort((a, b) => (b.owner?.ratingAverage ?? 0) - (a.owner?.ratingAverage ?? 0));
      break;
  }
  return sorted;
}

/** Search, filter, sort and page a list of published listings. Used by both data sources. */
export function searchListingsIn(listings: Listing[], input: ListingSearchInput): Listing[] {
  let results = listings.filter((l) => l.publishedStatus === 'published');

  if (input.query) {
    const q = input.query.toLowerCase();
    results = results.filter(
      (l) =>
        l.gearItem?.name.toLowerCase().includes(q) ||
        l.gearItem?.description.toLowerCase().includes(q) ||
        l.gearItem?.brand?.toLowerCase().includes(q) ||
        l.gearItem?.model?.toLowerCase().includes(q) ||
        findType(typeIdOf(l.gearItem))?.type.label.toLowerCase().includes(q),
    );
  }
  if (input.category) {
    // Either one equipment type, or a whole category of them.
    results = results.filter((l) => {
      const type = typeIdOf(l.gearItem);
      return type === input.category || findType(type)?.category.id === input.category;
    });
  }
  if (input.startDate && input.endDate) {
    results = results.filter((l) => l.availabilityStatus === 'available');
  }
  if (input.minimumDailyPriceMinor !== undefined) {
    results = results.filter((l) => l.dailyPrice >= Number(input.minimumDailyPriceMinor));
  }
  if (input.maximumDailyPriceMinor !== undefined) {
    results = results.filter((l) => l.dailyPrice <= Number(input.maximumDailyPriceMinor));
  }
  if (input.maximumDepositMinor !== undefined) {
    results = results.filter((l) => l.depositAmount <= Number(input.maximumDepositMinor));
  }
  if (input.verifiedOwnersOnly) {
    results = results.filter((l) => l.owner?.verificationStatus === 'verified');
  }
  if (input.minimumRating !== undefined) {
    results = results.filter((l) => (l.owner?.ratingAverage ?? 0) >= Number(input.minimumRating));
  }
  if (input.condition && input.condition.length > 0) {
    results = results.filter(
      (l) => l.gearItem?.condition && input.condition!.includes(l.gearItem.condition),
    );
  }

  results = applySorting(results, input.sort);

  const page = input.page ?? 0;
  const limit = input.limit ?? 20;
  return results.slice(page * limit, (page + 1) * limit);
}
