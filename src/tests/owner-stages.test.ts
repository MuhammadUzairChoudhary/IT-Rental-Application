import { editLock, ownerMoney, ownerStage } from '../features/owner/stages';
import { clockOf } from '../features/rentals/view';
import { mockRentals } from '../mocks/data';
import type { Rental } from '../types/rental';

const now = new Date(2026, 5, 10);
const rental = (over: Partial<Rental>): Rental => ({
  ...mockRentals[0]!,
  startDate: '2026-06-05',
  endDate: '2026-06-12',
  dueDate: '2026-06-12',
  rentalCharge: 1000,
  fees: 100,
  depositHold: 5000,
  lateFeePerDay: 200,
  acceptedTermsSnapshot: null,
  ...over,
});

describe('owner stages', () => {
  it('follows a rental from the request to the deposit', () => {
    const stages = (['request_sent', 'confirmed', 'active', 'returned', 'checked', 'completed'] as const).map((status) =>
      ownerStage(rental({ status }), now),
    );
    expect(stages).toEqual(['review', 'handover', 'out', 'inspect', 'release', 'completed']);
  });

  it('tells apart due today, overdue, countered and declined', () => {
    expect(ownerStage(rental({ status: 'active', dueDate: '2026-06-10' }), now)).toBe('dueToday');
    expect(ownerStage(rental({ status: 'active', dueDate: '2026-06-08' }), now)).toBe('overdue');
    expect(ownerStage(rental({ status: 'request_sent', acceptedTermsSnapshot: { counterOfferPerDay: 1 } }), now)).toBe('countered');
    expect(ownerStage(rental({ status: 'cancelled', acceptedTermsSnapshot: { declinedByShop: true } }), now)).toBe('declined');
  });

  it('takes late and damage fees out of the deposit', () => {
    expect(ownerMoney(rental({ status: 'active', dueDate: '2026-06-08' }), now)).toMatchObject({ late: 400, refund: 4600 });
    expect(
      ownerMoney(rental({ status: 'checked', acceptedTermsSnapshot: { lateFee: 400, damageFee: 9000 } }), now).refund,
    ).toBe(0);
  });

  it('puts what the renter asked for first, and notices an early return', () => {
    expect(ownerStage(rental({ status: 'active', acceptedTermsSnapshot: { buyRequested: true } }), now)).toBe('buy');
    expect(ownerStage(rental({ status: 'active', acceptedTermsSnapshot: { extendDays: 2 } }), now)).toBe('extension');
    expect(ownerStage(rental({ status: 'returned', acceptedTermsSnapshot: { returnedAt: '2026-06-10' } }), now)).toBe('early');
    expect(ownerStage(rental({ status: 'returned', acceptedTermsSnapshot: { returnedAt: '2026-06-12' } }), now)).toBe('inspect');
  });

  it('reads pickup and return times', () => {
    expect(clockOf('10:00 - 13:00', 'start')).toBe('10:00 AM');
    expect(clockOf('2026-06-05 17:00 - 19:00', 'end')).toBe('7:00 PM');
    expect(clockOf(null, 'end')).toBeNull();
  });
});

describe('editLock', () => {
  const on = (status: string) => ({ listingId: 'l1', status }) as never;

  it('waits for a rental to complete, even with other requests in the queue', () => {
    expect(editLock([on('request_sent'), on('active')], 'l1')).toEqual({ kind: 'rented' });
    expect(editLock([on('checked')], 'l1')).toEqual({ kind: 'rented' });
  });

  it('asks for pending requests to be declined', () => {
    expect(editLock([on('request_sent'), on('request_sent')], 'l1')).toEqual({ kind: 'requested', count: 2 });
  });

  it('is open when nothing is pending', () => {
    expect(editLock([on('completed'), on('cancelled'), on('converted_to_purchase')], 'l1')).toBeNull();
    expect(editLock([on('active')], 'l2')).toBeNull();
  });
});
