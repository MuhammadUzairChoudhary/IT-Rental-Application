import { API_CONFIG } from '../constants/api';
import { camelizeKeys } from '../utils/camelize';
import { db, defined, imageUrl, LISTING_SELECT, toListing, unwrap } from './supabase/shared';
import type {
  AvailabilityStatus,
  Listing,
  ListingImage,
  ListingMapItem,
  ListingSaveInput,
} from '../types/listing';
import type { GearItem } from '../types/gear';
import type { ListingSearchInput } from '../types/search';
import { mockListings, mockProfiles, mockRentals, mockRules, mockSavedIds } from '../mocks/data';
import { getActiveRenterIds } from '../utils/rentalConflict';
import { searchListingsIn } from '../utils/listingSearch';

export interface ListingsRepository {
  getFeaturedListings(): Promise<Listing[]>;
  searchListings(input: ListingSearchInput): Promise<Listing[]>;
  getListingById(id: string): Promise<Listing | null>;
  getMapListings(input: ListingSearchInput): Promise<ListingMapItem[]>;
  getListingsByOwner(ownerId: string): Promise<Listing[]>;
  /** Every listing of this shop, drafts and unavailable ones included. */
  getOwnerListings(ownerId: string): Promise<Listing[]>;
  createListing(ownerId: string, input: ListingSaveInput): Promise<Listing>;
  updateListing(id: string, input: ListingSaveInput): Promise<Listing>;
  setListingAvailability(id: string, availability: AvailabilityStatus): Promise<Listing>;
  /** Saves one photo (a local file) on a listing. The first photo is the cover. */
  addListingImage(listingId: string, fileUri: string, sortOrder: number): Promise<ListingImage>;
  removeListingImage(listingId: string, imageId: string): Promise<void>;
  getSavedListings(userId: string): Promise<Listing[]>;
  setSaved(userId: string, listingId: string, saved: boolean): Promise<void>;
}

export class MockListingsRepository implements ListingsRepository {
  /**
   * Anti-sub-letting rule: while a member is actively renting gear, their own
   * listings are hidden from browse surfaces so they can't rent out gear they
   * are also holding. Owner management views (account, owner centre) still
   * show their catalog via getListingsByOwner.
   */
  private excludeActiveRenters(listings: Listing[]): Listing[] {
    const hiddenOwnerIds = getActiveRenterIds(mockRentals);
    if (!mockRules.antiSublet || hiddenOwnerIds.size === 0) return listings;
    return listings.filter((l) => !hiddenOwnerIds.has(l.ownerId));
  }

  async getFeaturedListings(): Promise<Listing[]> {
    return this.excludeActiveRenters(
      mockListings.filter(
        (l) => l.publishedStatus === 'published' && l.availabilityStatus === 'available',
      ),
    );
  }

  async searchListings(input: ListingSearchInput): Promise<Listing[]> {
    return searchListingsIn(this.excludeActiveRenters(mockListings), input);
  }

  async getListingById(id: string): Promise<Listing | null> {
    return mockListings.find((l) => l.id === id) ?? null;
  }

  async getListingsByOwner(ownerId: string): Promise<Listing[]> {
    return mockListings.filter(
      (l) => l.ownerId === ownerId && l.publishedStatus === 'published' && l.deletedAt === null,
    );
  }

  async getOwnerListings(ownerId: string): Promise<Listing[]> {
    return mockListings
      .filter((l) => l.ownerId === ownerId && l.deletedAt === null)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createListing(ownerId: string, input: ListingSaveInput): Promise<Listing> {
    const now = new Date().toISOString();
    const stamp = Date.now();
    const gearItem: GearItem = {
      id: `gear-${stamp}`,
      ownerId,
      ...input.gear,
      brand: input.gear.brand ?? null,
      model: input.gear.model ?? null,
      specifications: input.gear.specifications ?? null,
      serialNumber: input.gear.serialNumber ?? null,
      includedComponents: input.gear.includedComponents ?? null,
      status: 'available',
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    const listing: Listing = {
      id: `listing-${stamp}`,
      gearItemId: gearItem.id,
      ownerId,
      ...input.listing,
      salePrice: input.listing.salePrice ?? null,
      pickupArea: input.listing.pickupArea ?? null,
      availabilityStatus: 'available',
      minRentalDuration: input.listing.minRentalDuration ?? 1,
      policies: input.listing.policies ?? null,
      publishedStatus: input.listing.publishedStatus ?? 'draft',
      creditPercent: input.listing.creditPercent ?? 100,
      creditWindowDays: input.listing.creditWindowDays ?? 7,
      creditPercentAfterWindow: input.listing.creditPercentAfterWindow ?? 50,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      gearItem,
      owner: mockProfiles.find((p) => p.id === ownerId),
      images: [],
    };
    mockListings.push(listing);
    return listing;
  }

  private replaceListing(id: string, change: (existing: Listing) => Listing): Listing {
    const index = mockListings.findIndex((l) => l.id === id);
    const existing = mockListings[index];
    if (!existing) throw new Error(`Listing ${id} not found`);
    const updated = change(existing);
    mockListings[index] = updated;
    return updated;
  }

  async updateListing(id: string, input: ListingSaveInput): Promise<Listing> {
    const now = new Date().toISOString();
    return this.replaceListing(id, (existing) => ({
      ...existing,
      ...input.listing,
      salePrice: input.listing.salePrice ?? null,
      pickupArea: input.listing.pickupArea ?? null,
      minRentalDuration: input.listing.minRentalDuration ?? existing.minRentalDuration,
      policies: input.listing.policies ?? existing.policies,
      publishedStatus: input.listing.publishedStatus ?? existing.publishedStatus,
      creditPercent: input.listing.creditPercent ?? existing.creditPercent,
      creditWindowDays: input.listing.creditWindowDays ?? existing.creditWindowDays,
      creditPercentAfterWindow:
        input.listing.creditPercentAfterWindow ?? existing.creditPercentAfterWindow,
      updatedAt: now,
      gearItem: existing.gearItem && {
        ...existing.gearItem,
        ...input.gear,
        brand: input.gear.brand ?? null,
        model: input.gear.model ?? null,
        specifications: input.gear.specifications ?? null,
        includedComponents: input.gear.includedComponents ?? null,
        updatedAt: now,
      },
    }));
  }

  async setListingAvailability(id: string, availability: AvailabilityStatus): Promise<Listing> {
    return this.replaceListing(id, (existing) => ({
      ...existing,
      availabilityStatus: availability,
      updatedAt: new Date().toISOString(),
    }));
  }

  async addListingImage(listingId: string, fileUri: string, sortOrder: number): Promise<ListingImage> {
    const image: ListingImage = {
      id: `img-${Date.now()}-${sortOrder}`,
      listingId,
      storagePath: fileUri,
      sortOrder,
      imageType: sortOrder === 0 ? 'primary' : 'gallery',
      createdAt: new Date().toISOString(),
    };
    this.replaceListing(listingId, (existing) => ({
      ...existing,
      images: [...(existing.images ?? []), image],
    }));
    return image;
  }

  async removeListingImage(listingId: string, imageId: string): Promise<void> {
    this.replaceListing(listingId, (existing) => ({
      ...existing,
      images: (existing.images ?? []).filter((i) => i.id !== imageId),
    }));
  }

  async setSaved(_userId: string, listingId: string, saved: boolean): Promise<void> {
    const at = mockSavedIds.indexOf(listingId);
    if (saved && at < 0) mockSavedIds.push(listingId);
    if (!saved && at >= 0) mockSavedIds.splice(at, 1);
  }

  async getSavedListings(_userId: string): Promise<Listing[]> {
    // Deterministic mock wishlist.
    // Saved is a browse surface too — hide listings of actively-renting owners.
    return this.excludeActiveRenters(
      mockListings.filter((l) => mockSavedIds.includes(l.id)),
    );
  }

  async getMapListings(input: ListingSearchInput): Promise<ListingMapItem[]> {
    const results = await this.searchListings(input);
    return results.map((l) => ({
      id: `${l.id}-map`,
      listingId: l.id,
      title: l.gearItem?.name ?? 'Unknown',
      dailyPrice: l.dailyPrice,
      salePrice: l.salePrice,
      category: l.gearItem?.category ?? 'other',
      shopName: l.owner?.fullName ?? 'Unknown Shop',
    }));
  }
}

export class SupabaseListingsRepository implements ListingsRepository {
  private async fetchPublished(): Promise<Listing[]> {
    const rows = unwrap(
      await db()
        .from('listings')
        .select(LISTING_SELECT)
        .eq('published_status', 'published')
        .is('deleted_at', null)
        .order('created_at', { ascending: false }),
    );
    return (rows ?? []).map(toListing);
  }

  async getFeaturedListings(): Promise<Listing[]> {
    return (await this.fetchPublished()).filter((l) => l.availabilityStatus === 'available');
  }

  async searchListings(input: ListingSearchInput): Promise<Listing[]> {
    return searchListingsIn(await this.fetchPublished(), input);
  }

  async getListingById(id: string): Promise<Listing | null> {
    const row = unwrap(
      await db().from('listings').select(LISTING_SELECT).eq('id', id).is('deleted_at', null).maybeSingle(),
    );
    return row ? toListing(row) : null;
  }

  async getMapListings(input: ListingSearchInput): Promise<ListingMapItem[]> {
    const results = await this.searchListings(input);
    return results.map((l) => ({
      id: `${l.id}-map`,
      listingId: l.id,
      title: l.gearItem?.name ?? 'Unknown',
      dailyPrice: l.dailyPrice,
      salePrice: l.salePrice,
      category: l.gearItem?.category ?? 'other',
      shopName: l.owner?.fullName ?? 'Unknown Shop',
    }));
  }

  async getListingsByOwner(ownerId: string): Promise<Listing[]> {
    return (await this.fetchPublished()).filter((l) => l.ownerId === ownerId);
  }

  async getOwnerListings(ownerId: string): Promise<Listing[]> {
    const rows = unwrap(
      await db()
        .from('listings')
        .select(LISTING_SELECT)
        .eq('owner_id', ownerId)
        .is('deleted_at', null)
        .order('created_at', { ascending: false }),
    );
    return (rows ?? []).map(toListing);
  }

  async createListing(ownerId: string, input: ListingSaveInput): Promise<Listing> {
    const gear = unwrap(
      await db()
        .from('gear_items')
        .insert({ owner_id: ownerId, ...gearColumns(input) })
        .select('id')
        .single(),
    ) as { id: string };

    const created = await db()
      .from('listings')
      .insert({ gear_item_id: gear.id, owner_id: ownerId, ...listingColumns(input) })
      .select('id')
      .single();
    if (created.error) {
      // Do not leave an orphaned item behind.
      await db().from('gear_items').delete().eq('id', gear.id);
      throw new Error(created.error.message);
    }
    const listing = await this.getListingById((created.data as { id: string }).id);
    if (!listing) throw new Error('The listing was saved but could not be loaded');
    return listing;
  }

  async updateListing(id: string, input: ListingSaveInput): Promise<Listing> {
    const existing = await this.getListingById(id);
    if (!existing) throw new Error(`Listing ${id} not found`);
    unwrap(await db().from('gear_items').update(gearColumns(input)).eq('id', existing.gearItemId));
    unwrap(await db().from('listings').update(listingColumns(input)).eq('id', id));
    const listing = await this.getListingById(id);
    if (!listing) throw new Error(`Listing ${id} not found`);
    return listing;
  }

  async setListingAvailability(id: string, availability: AvailabilityStatus): Promise<Listing> {
    unwrap(await db().from('listings').update({ availability_status: availability }).eq('id', id));
    const listing = await this.getListingById(id);
    if (!listing) throw new Error(`Listing ${id} not found`);
    return listing;
  }

  async addListingImage(listingId: string, fileUri: string, sortOrder: number): Promise<ListingImage> {
    const listing = await this.getListingById(listingId);
    if (!listing) throw new Error(`Listing ${listingId} not found`);

    // Read the picked file and upload it under <shop id>/<listing id>/.
    const blob = await (await fetch(fileUri)).blob();
    const extension = blob.type === 'image/png' ? 'png' : 'jpg';
    const path = `${listing.ownerId}/${listingId}/${Date.now()}-${sortOrder}.${extension}`;
    unwrap(
      await db()
        .storage.from(API_CONFIG.STORAGE.LISTING_IMAGES)
        .upload(path, blob, { contentType: blob.type || 'image/jpeg' }),
    );

    const row = unwrap(
      await db()
        .from('listing_images')
        .insert({
          listing_id: listingId,
          storage_path: path,
          sort_order: sortOrder,
          image_type: sortOrder === 0 ? 'primary' : 'gallery',
        })
        .select('*')
        .single(),
    );
    const image = camelizeKeys<ListingImage>(row);
    return { ...image, storagePath: imageUrl(image.storagePath) };
  }

  async removeListingImage(_listingId: string, imageId: string): Promise<void> {
    unwrap(await db().from('listing_images').delete().eq('id', imageId));
  }

  async setSaved(userId: string, listingId: string, saved: boolean): Promise<void> {
    if (saved) {
      unwrap(await db().from('saved_listings').upsert({ user_id: userId, listing_id: listingId }));
    } else {
      unwrap(await db().from('saved_listings').delete().eq('user_id', userId).eq('listing_id', listingId));
    }
  }

  async getSavedListings(userId: string): Promise<Listing[]> {
    const rows = unwrap(
      await db()
        .from('saved_listings')
        .select(`saved_at, listing:listings(${LISTING_SELECT})`)
        .eq('user_id', userId)
        .order('saved_at', { ascending: false }),
    );
    return ((rows ?? []) as unknown as { listing: unknown }[])
      .map((r) => r.listing)
      .filter(Boolean)
      .map(toListing);
  }
}

function gearColumns({ gear }: ListingSaveInput) {
  return {
    category: gear.category,
    name: gear.name,
    brand: gear.brand ?? null,
    model: gear.model ?? null,
    description: gear.description,
    specifications: gear.specifications ?? null,
    condition: gear.condition,
    serial_number: gear.serialNumber ?? null,
    replacement_value: gear.replacementValue,
    included_components: gear.includedComponents ?? null,
  };
}

function listingColumns({ listing }: ListingSaveInput) {
  return defined({
    daily_price: listing.dailyPrice,
    deposit_amount: listing.depositAmount,
    sale_price: listing.salePrice ?? null,
    damage_fee_fixed: listing.damageFeeFixed,
    stock: listing.stock,
    pickup_area: listing.pickupArea ?? null,
    min_rental_duration: listing.minRentalDuration,
    policies: listing.policies,
    published_status: listing.publishedStatus,
    credit_percent: listing.creditPercent,
    credit_window_days: listing.creditWindowDays,
    credit_percent_after_window: listing.creditPercentAfterWindow,
  });
}
