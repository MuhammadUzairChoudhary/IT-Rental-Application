import type { Listing } from './listing';
import type { Profile } from './profile';

export type RentalStatus =
  | 'request_sent'
  | 'confirmed'
  | 'picked_up'
  | 'active'
  | 'returned'
  | 'checked'
  | 'completed'
  | 'cancelled'
  | 'overdue'
  | 'converted_to_purchase';

export type RentalStatusLabel =
  | 'Request sent'
  | 'Confirmed'
  | 'Picked up'
  | 'Active'
  | 'Returned'
  | 'Checked'
  | 'Complete'
  | 'Cancelled'
  | 'Overdue'
  | 'Converted to purchase';

export const RENTAL_STATUS_LABELS: Record<RentalStatus, RentalStatusLabel> = {
  request_sent: 'Request sent',
  confirmed: 'Confirmed',
  picked_up: 'Picked up',
  active: 'Active',
  returned: 'Returned',
  checked: 'Checked',
  completed: 'Complete',
  cancelled: 'Cancelled',
  overdue: 'Overdue',
  converted_to_purchase: 'Converted to purchase',
};

export type RentalStatusVariant = 'pending' | 'info' | 'warning' | 'success' | 'error' | 'neutral';

export const RENTAL_STATUS_VARIANTS: Record<RentalStatus, RentalStatusVariant> = {
  request_sent: 'pending',
  confirmed: 'info',
  picked_up: 'info',
  active: 'success',
  returned: 'warning',
  checked: 'info',
  completed: 'success',
  cancelled: 'error',
  overdue: 'warning',
  converted_to_purchase: 'success',
};

export const RENTAL_STATUS_ORDER: RentalStatus[] = [
  'request_sent',
  'confirmed',
  'picked_up',
  'active',
  'returned',
  'checked',
  'completed',
  'cancelled',
  'overdue',
  'converted_to_purchase',
];

export function getRentalStatusLabel(status: RentalStatus): RentalStatusLabel {
  return RENTAL_STATUS_LABELS[status];
}

export function getRentalStatusVariant(status: RentalStatus): RentalStatusVariant {
  return RENTAL_STATUS_VARIANTS[status];
}

export interface Rental {
  id: string;
  listingId: string;
  renterId: string;
  ownerId: string;
  startDate: string;
  endDate: string;
  dueDate: string | null;
  pickupWindow: string | null;
  returnWindow: string | null;
  intendedUse: string | null;
  quantity?: number;
  rentalCharge: number;
  fees: number;
  depositHold: number;
  lateFeePerDay: number | null;
  status: RentalStatus;
  rentToOwnCreditApplied: number;
  convertedToPurchaseAt: string | null;
  acceptedTermsSnapshot: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;

  listing?: Listing;
  renter?: Profile;
  owner?: Profile;
}

export interface CreateRentalRequestInput {
  listingId: string;
  startDate: string;
  endDate: string;
  intendedUse?: string;
  pickupWindow?: string;
  returnWindow?: string;
  renterId: string;
  quantity?: number;
}

export type UpdateRentalInput = Partial<
  Pick<
    Rental,
    | 'status'
    | 'rentalCharge'
    | 'endDate'
    | 'pickupWindow'
    | 'returnWindow'
    | 'dueDate'
    | 'lateFeePerDay'
    | 'rentToOwnCreditApplied'
    | 'convertedToPurchaseAt'
    | 'acceptedTermsSnapshot'
  >
>;
