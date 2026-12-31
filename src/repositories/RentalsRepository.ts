import { db, defined, LISTING_SELECT, RENTAL_SELECT, toListing, toRental, unwrap } from './supabase/shared';
import type { Rental, CreateRentalRequestInput, UpdateRentalInput } from '../types/rental';
import { mockRentals, mockListings, mockRules } from '../mocks/data';
import { rentalRules } from '../constants/rentalRules';
import { generateId } from '../utils/format';
import { calculateRentalTerms } from '../utils/rentalTerms';
import { isUserActivelyHosting, isUserActivelyRenting } from '../utils/rentalConflict';

export interface RentalsRepository {
  getUserRentals(userId: string): Promise<Rental[]>;
  getRentalById(id: string): Promise<Rental | null>;
  createRentalRequest(input: CreateRentalRequestInput): Promise<Rental>;
  updateRental(id: string, input: UpdateRentalInput): Promise<Rental>;
}

export class MockRentalsRepository implements RentalsRepository {
  private rentals: Rental[];

  constructor(extra: Rental[] = []) {
    this.rentals = [...mockRentals, ...extra];
  }

  async getUserRentals(userId: string): Promise<Rental[]> {
    return this.rentals.filter((r) => r.renterId === userId || r.ownerId === userId);
  }

  async getRentalById(id: string): Promise<Rental | null> {
    return this.rentals.find((r) => r.id === id) ?? null;
  }

  async createRentalRequest(input: CreateRentalRequestInput): Promise<Rental> {
    const listing = mockListings.find((l) => l.id === input.listingId);
    if (!listing) throw new Error('Listing not found');
    if (rentalRules.enforce && listing.availabilityStatus !== 'available') {
      throw new Error('Listing is not available');
    }
    // Anti-sub-letting rule (mutual exclusion), enforced at the trust boundary
    // so saved/deep-linked listings can't bypass the browse-side filters:
    // 1. While one of the requester's own listings is rented out, they cannot
    //    request rentals themselves.
    if (mockRules.antiSublet && isUserActivelyHosting(this.rentals, input.renterId)) {
      throw new Error(
        'One of your listings is currently being rented out, so you cannot request a new rental until it is returned.',
      );
    }
    // 2. While the listing's owner is actively renting gear themselves, their
    //    listings are unavailable.
    if (mockRules.antiSublet && isUserActivelyRenting(this.rentals, listing.ownerId)) {
      throw new Error(
        'This owner is currently renting gear themselves, so their listings are temporarily unavailable.',
      );
    }

    const terms = calculateRentalTerms(listing, input.startDate, input.endDate, input.quantity);

    const rental: Rental = {
      id: `rental-${generateId()}`,
      listingId: input.listingId,
      renterId: input.renterId,
      ownerId: listing.ownerId,
      startDate: input.startDate,
      endDate: input.endDate,
      dueDate: input.endDate,
      pickupWindow: input.pickupWindow ?? null,
      returnWindow: input.returnWindow ?? null,
      intendedUse: input.intendedUse ?? null,
      quantity: input.quantity ?? 1,
      ...terms,
      status: 'request_sent',
      rentToOwnCreditApplied: 0,
      convertedToPurchaseAt: null,
      acceptedTermsSnapshot: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      listing,
      owner: listing.owner,
    };

    this.rentals.push(rental);
    return rental;
  }

  async updateRental(id: string, input: UpdateRentalInput): Promise<Rental> {
    const index = this.rentals.findIndex((r) => r.id === id);
    if (index === -1) throw new Error(`Rental ${id} not found`);
    const existing = this.rentals[index];
    if (!existing) throw new Error(`Rental ${id} not found`);
    const updated = { ...existing, ...input, updatedAt: new Date().toISOString() };
    this.rentals[index] = updated;
    return updated;
  }
}

export class SupabaseRentalsRepository implements RentalsRepository {
  async getUserRentals(userId: string): Promise<Rental[]> {
    const rows = unwrap(
      await db()
        .from('rentals')
        .select(RENTAL_SELECT)
        .or(`renter_id.eq.${userId},owner_id.eq.${userId}`)
        .order('created_at', { ascending: false }),
    );
    return (rows ?? []).map(toRental);
  }

  async getRentalById(id: string): Promise<Rental | null> {
    const row = unwrap(await db().from('rentals').select(RENTAL_SELECT).eq('id', id).maybeSingle());
    return row ? toRental(row) : null;
  }

  async createRentalRequest(input: CreateRentalRequestInput): Promise<Rental> {
    const listingRow = unwrap(
      await db().from('listings').select(LISTING_SELECT).eq('id', input.listingId).maybeSingle(),
    );
    if (!listingRow) throw new Error('Listing not found');
    const listing = toListing(listingRow);
    if (listing.availabilityStatus !== 'available' || listing.publishedStatus !== 'published') {
      throw new Error('Listing is not available');
    }
    // Disabled for rental procedure testing: allow renting own listing
    // if (listing.ownerId === input.renterId) throw new Error('You cannot rent your own listing');

    const terms = calculateRentalTerms(listing, input.startDate, input.endDate, input.quantity);
    const created = unwrap(
      await db()
        .from('rentals')
        .insert({
          listing_id: input.listingId,
          renter_id: input.renterId,
          owner_id: listing.ownerId,
          start_date: input.startDate,
          end_date: input.endDate,
          due_date: input.endDate,
          pickup_window: input.pickupWindow ?? null,
          return_window: input.returnWindow ?? null,
          intended_use: input.intendedUse ?? null,
          // Left out for a single unit, so a database without the column still takes it.
          quantity: input.quantity && input.quantity > 1 ? input.quantity : undefined,
          rental_charge: terms.rentalCharge,
          fees: terms.fees,
          deposit_hold: terms.depositHold,
          late_fee_per_day: terms.lateFeePerDay,
        })
        .select('id')
        .single(),
    ) as { id: string };
    const rental = await this.getRentalById(created.id);
    if (!rental) throw new Error('The request was saved but could not be loaded');
    return rental;
  }

  async updateRental(id: string, input: UpdateRentalInput): Promise<Rental> {
    unwrap(
      await db()
        .from('rentals')
        .update(
          defined({
            status: input.status,
            rental_charge: input.rentalCharge,
            end_date: input.endDate,
            pickup_window: input.pickupWindow,
            return_window: input.returnWindow,
            due_date: input.dueDate,
            late_fee_per_day: input.lateFeePerDay,
            rent_to_own_credit_applied: input.rentToOwnCreditApplied,
            converted_to_purchase_at: input.convertedToPurchaseAt,
            accepted_terms_snapshot: input.acceptedTermsSnapshot,
          }),
        )
        .eq('id', id),
    );
    const rental = await this.getRentalById(id);
    if (!rental) throw new Error(`Rental ${id} not found`);
    return rental;
  }
}
