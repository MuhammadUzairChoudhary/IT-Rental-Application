/**
 * The dummy data of supabase/seed_dummy.sql, for the app running on its own (no server):
 * dummy.json is added to the sample data the first time the app asks for it.
 * The signed-in sample user ('user-1') plays the tester. Dates are relative to today.
 */
import type { Listing } from '../types/listing';
import type { Rental } from '../types/rental';
import type { Message } from '../types/message';
import data from './dummy.json';
import {
  mockListingCoordinates,
  mockListings,
  mockProfiles,
  mockReviews,
  mockRules,
  mockSavedIds,
} from './data';
import { packedPhoto } from './photos';

const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();
const person = (id: string) => mockProfiles.find((p) => p.id === id)!;
const CITIES: [string, number, number][] = [
  ['Islamabad', 33.71, 73.06],
  ['Rawalpindi', 33.6, 73.05],
  ['Lahore', 31.52, 74.35],
  ['Karachi', 24.86, 67.02],
  ['Peshawar', 34.0, 71.49],
];

let loaded: { rentals: Rental[]; messages: Message[]; archived: string[] } | null = null;

export function loadDummyData() {
  if (loaded) return loaded;

  const listings = new Map<number, Listing>();
  for (const d of data.listings) {
    const id = `dummy-listing-${d.n}`;
    const created = ago((d.n % 40) * 1440);
    const listing = {
      id,
      gearItemId: `dummy-gear-${d.n}`,
      ownerId: d.owner,
      dailyPrice: d.daily,
      depositAmount: d.deposit,
      salePrice: d.sale,
      damageFeeFixed: Math.max(d.daily * 3, 100000),
      pickupArea: d.area,
      availabilityStatus: d.availability,
      minRentalDuration: 1,
      policies: ['Bring your CNIC at pickup', 'Return in the same condition'],
      publishedStatus: d.published,
      stock: d.stock,
      creditPercent: 100,
      creditWindowDays: 7,
      creditPercentAfterWindow: 50,
      createdAt: created,
      updatedAt: created,
      deletedAt: null,
      owner: person(d.owner),
      gearItem: {
        id: `dummy-gear-${d.n}`,
        ownerId: d.owner,
        category: d.category,
        name: d.name,
        brand: d.brand,
        model: d.model,
        description: d.about,
        specifications: d.specs,
        condition: d.condition,
        serialNumber: null,
        replacementValue: Math.max(d.sale ?? 0, d.deposit, d.daily * 30),
        includedComponents: ['Charger or power cable', 'Carry case'],
        status: 'available',
        createdAt: created,
        updatedAt: created,
        deletedAt: null,
      },
      images: d.photos.map((storagePath, i) => ({
        id: `${id}-img-${i}`,
        listingId: id,
        storagePath,
        sortOrder: i,
        imageType: i === 0 ? 'primary' : 'gallery',
        createdAt: created,
      })),
    } as unknown as Listing;
    listings.set(d.n, listing);
    mockListings.push(listing);
    const city = CITIES.find(([name]) => d.area.includes(name)) ?? CITIES[0]!;
    mockListingCoordinates[id] = { lat: city[1] + (d.n % 7) * 0.004, lng: city[2] + (d.n % 5) * 0.004 };
  }

  const rentals: Rental[] = data.rentals.map((d) => ({
    id: `dummy-rental-${d.n}`,
    listingId: `dummy-listing-${d.listing}`,
    renterId: d.renter,
    ownerId: d.owner,
    startDate: day(d.start),
    endDate: day(d.end),
    dueDate: day(d.end),
    pickupWindow: '10:00 - 13:00',
    returnWindow: '17:00 - 20:00',
    intendedUse: d.use,
    quantity: d.quantity,
    rentalCharge: d.charge,
    fees: Math.floor(d.charge / 10),
    depositHold: d.deposit,
    lateFeePerDay: d.lateFee,
    status: d.status as Rental['status'],
    rentToOwnCreditApplied: d.status === 'converted_to_purchase' ? d.charge : 0,
    convertedToPurchaseAt: d.status === 'converted_to_purchase' ? ago(0) : null,
    // A sample that came back early needs the day it did.
    acceptedTermsSnapshot: (d.snapshot?.earlyReturn
      ? { returnedAt: ago(d.age * 1440) }
      : d.snapshot) as Rental['acceptedTermsSnapshot'],
    createdAt: ago(d.age * 1440),
    updatedAt: ago(d.age * 1440),
    listing: listings.get(d.listing)!,
    renter: person(d.renter),
    owner: person(d.owner),
  }));

  const messages: Message[] = data.messages.map((d) => ({
    id: `dummy-msg-${d.n}`,
    rentalId: `dummy-rental-${d.rental}`,
    senderId: d.sender,
    body: d.body,
    messageType: d.type as Message['messageType'],
    readAt: d.read ? ago(d.minutes) : null,
    createdAt: ago(d.minutes),
  }));

  for (const d of data.reviews) {
    mockReviews.push({
      id: `dummy-review-${d.n}`,
      rentalId: `dummy-rental-${d.rental}`,
      listingId: `dummy-listing-${d.listing}`,
      reviewerId: d.reviewer,
      reviewedUserId: d.reviewed,
      rating: { overall: d.stars, communication: d.stars, reliability: d.stars, equipmentCondition: d.stars },
      feedback: d.text,
      createdAt: ago(1440),
      updatedAt: ago(1440),
    });
  }

  // Nothing is fetched from other websites: photos come with the app, and people
  // without a packed picture show their initials.
  for (const listing of mockListings) {
    for (const image of listing.images ?? []) image.storagePath = packedPhoto(image.storagePath);
  }
  for (const profile of mockProfiles) profile.avatarUrl = null;

  mockSavedIds.splice(0, mockSavedIds.length, ...data.saved.map((n) => `dummy-listing-${n}`));
  // The server has no such rule, and with it half of these states would block the tester.
  mockRules.antiSublet = false;

  loaded = { rentals, messages, archived: data.archived.map((n) => `dummy-rental-${n}`) };
  return loaded;
}
