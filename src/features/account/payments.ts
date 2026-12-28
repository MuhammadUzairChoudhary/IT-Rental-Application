/** What the user is owed, owes and has settled, worked out from their rentals. */
import type { Rental } from '../../types/rental';
import { shortDate } from '../rentals/view';

export type PaymentTab = 'receivables' | 'payables' | 'completed';
export type PaymentStatus = 'Deposit back' | 'Pending' | 'To pay' | 'Refunded' | 'Paid' | 'Received';

export interface PaymentEntry {
  key: string;
  rentalId: string;
  title: string;
  note: string;
  amount: number;
  status: PaymentStatus;
}

export function paymentsOf(rentals: Rental[], userId: string): Record<PaymentTab, PaymentEntry[]> {
  const out: Record<PaymentTab, PaymentEntry[]> = { receivables: [], payables: [], completed: [] };
  for (const r of rentals) {
    // Nothing is owed until the shop says yes.
    if (r.status === 'request_sent' || r.status === 'cancelled') continue;
    const renting = r.renterId === userId;
    if (!renting && r.ownerId !== userId) continue;
    const item = r.listing?.gearItem?.name ?? 'Equipment';
    const shop = r.owner?.fullName ?? 'the shop';
    const renter = r.renter?.fullName.split(' ')[0] ?? 'a renter';
    const due = shortDate(r.dueDate ?? r.endDate);
    const fee = r.rentalCharge + r.fees;
    const add = (tab: PaymentTab, kind: string, note: string, amount: number, status: PaymentStatus) => {
      if (amount > 0) out[tab].push({ key: `${r.id}-${tab}-${kind}`, rentalId: r.id, title: `${item} · ${kind}`, note, amount, status });
    };
    const done = r.status === 'completed' || r.status === 'converted_to_purchase';

    if (renting && done) {
      add('completed', 'Deposit', `${due} · From ${shop}`, r.depositHold, 'Refunded');
      add('completed', 'Rental fee', `${due} · To ${shop}`, fee, 'Paid');
    } else if (renting && r.status === 'confirmed') {
      add('payables', 'Rent', `Due ${shortDate(r.startDate)} · To ${shop}`, fee, 'To pay');
      add('payables', 'Deposit', `Due ${shortDate(r.startDate)} · To ${shop}`, r.depositHold, 'To pay');
    } else if (renting) {
      add('receivables', 'Deposit', `Due ${due} · From ${shop}`, r.depositHold, 'Deposit back');
      add('payables', 'Rent', `Due ${due} · To ${shop}`, fee, 'To pay');
    } else if (done) {
      add('completed', 'Rental fee', `${due} · From ${renter}`, r.rentalCharge, 'Received');
    } else {
      add('receivables', 'Rent', `Rented by ${renter} · Due ${due}`, r.rentalCharge, 'Pending');
    }
  }
  return out;
}

export const totalOf = (entries: PaymentEntry[]) => entries.reduce((sum, e) => sum + e.amount, 0);
