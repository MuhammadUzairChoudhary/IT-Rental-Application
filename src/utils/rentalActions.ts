import type { RentalStatus } from '../types/rental';

/** Open requests and rentals in progress come first, finished ones last. */
export function rentalSortRank(status: RentalStatus): number {
  switch (status) {
    case 'request_sent':
      return 0;
    case 'overdue':
      return 1;
    case 'returned':
    case 'checked':
      return 2;
    case 'confirmed':
    case 'active':
    case 'picked_up':
      return 3;
    default:
      return 4;
  }
}
