import type { RentalStatus } from '../types/rental';

export interface ShopAction {
  label: string;
  to: RentalStatus;
  variant: 'primary' | 'secondary' | 'destructive';
}

/** What a shop can do next on a rental, by its current status. */
export function getShopActions(status: RentalStatus): ShopAction[] {
  switch (status) {
    case 'request_sent':
      return [
        { label: 'Accept request', to: 'confirmed', variant: 'primary' },
        { label: 'Decline', to: 'cancelled', variant: 'destructive' },
      ];
    case 'confirmed':
      return [
        { label: 'Hand over to renter', to: 'active', variant: 'primary' },
        { label: 'Cancel rental', to: 'cancelled', variant: 'destructive' },
      ];
    case 'active':
    case 'overdue':
      return [{ label: 'Mark as returned', to: 'returned', variant: 'primary' }];
    case 'returned':
      return [{ label: 'Mark as checked', to: 'checked', variant: 'primary' }];
    case 'checked':
      return [{ label: 'Complete and release deposit', to: 'completed', variant: 'primary' }];
    default:
      return [];
  }
}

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
