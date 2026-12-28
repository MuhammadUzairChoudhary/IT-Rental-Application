import { paymentsOf, totalOf } from '../features/account/payments';
import { mockRentals } from '../mocks/data';
import type { Rental } from '../types/rental';

const rental = (status: Rental['status'], renterId: string, ownerId: string): Rental => ({
  ...mockRentals[0]!,
  status,
  renterId,
  ownerId,
  rentalCharge: 1000,
  fees: 100,
  depositHold: 5000,
});

describe('paymentsOf', () => {
  it('owes a renter their deposit back and asks them for the rent', () => {
    const p = paymentsOf([rental('active', 'me', 'shop')], 'me');
    expect(totalOf(p.receivables)).toBe(5000);
    expect(totalOf(p.payables)).toBe(1100);
  });

  it('shows the owner the rent coming in, then received', () => {
    expect(totalOf(paymentsOf([rental('active', 'them', 'me')], 'me').receivables)).toBe(1000);
    expect(paymentsOf([rental('completed', 'them', 'me')], 'me').completed[0]?.status).toBe('Received');
  });

  it('counts nothing for requests, cancellations or other people’s rentals', () => {
    const p = paymentsOf([rental('request_sent', 'me', 'shop'), rental('cancelled', 'me', 'shop'), rental('active', 'a', 'b')], 'me');
    expect([...p.receivables, ...p.payables, ...p.completed]).toEqual([]);
  });
});
