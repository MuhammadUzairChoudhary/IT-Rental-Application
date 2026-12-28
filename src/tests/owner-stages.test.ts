import { ownerMoney, ownerStage } from '../features/owner/stages';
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
});
